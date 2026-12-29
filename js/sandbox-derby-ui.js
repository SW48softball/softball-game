/* ==== v518 script 66 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/sandbox-derby-ui.js #66]",e); }
/* ==== v518 script 67: DW 2026-12-02: Pitching sandbox (rapid fire) ==== */
try{
/* DW 2026-12-02: Pitching sandbox (rapid fire) */
(function(){ let on=false; try{ on=localStorage.getItem('sbPsb')==='1' && (localStorage.getItem('sbGameType')||'game')==='game'; }catch(e){} window.__psbOn=on; if(!on) return;
  /* psblobby 2026-12-28 (DW: "make the pitching sandbox available to me only in the lobby"): opened from the lobby (?psb=1), both quit buttons go back there: a computer closes this tab, a phone goes to the lobby page */
  if(/[?&]psb=1/.test(location.search)) window.__psbBack=function(){ try{ localStorage.removeItem('sbPsb'); }catch(e){} try{ if(window.opener) window.close(); }catch(e){} setTimeout(function(){ location.replace('lobby/'); },250); };
  const P=localStorage.getItem('sbPsbPitcher')||'', B=localStorage.getItem('sbPsbBatter')||'';
  const T={n:0,k:0,b:0,bb:0,so:0,hbp:0}, logs=[]; let cur=null, lastCount='', abs=0;
  const findP=n=>{ for(const t of TEAMS.concat([{lineup:window.__GUESTS||[]}])){ const p=(t.all||t.lineup0||t.lineup||[]).find(x=>x.name===n); if(p) return p; } return null; };
  { const _sg=saveGame; saveGame=function(){ if(window.__psbOn) return; return _sg.apply(this,arguments); };
    /* he takes every pitch: see fold2 swing key */
    /* the calls only: see fold1 announcer gate */ }   /* ballcalls 2026-12-04: the calls only */
  const setup=()=>{ try{ FAKES_ON=false; }catch(e){} const bp=findP(B);
    for(const t of TEAMS.slice(0,2)) RPX.sel[t.name]=P;   /* just for this session, not saved */
    if(bp){ const bt=batTeam(); bt.__psbKeep=bt.__psbKeep||bt.lineup.slice(); bt.lineup.splice(0,bt.lineup.length,bp); }
    S.order=0; S.outs=0; S.bases=[null,null,null,null]; S.balls=1; S.strikes=1; try{ applySides(); setUpBatter(false); renderCount(); }catch(e){ console.error('psb',e); } };
  const panel=()=>{ let el=document.getElementById('psbPanel'); if(!el){ el=document.createElement('div'); el.id='psbPanel'; el.style.cssText='position:fixed;left:10px;top:64px;z-index:60;width:250px;font:500 13px/1.4 Inter,system-ui,sans-serif;color:#eef3f1;background:rgba(10,16,26,.88);border:2px solid #2c5fb8;border-radius:10px;padding:9px 11px';
      document.body.appendChild(el); }
    const pr=window.rpPitcherFor?window.rpPitcherFor(fldTeam()):null, A=(pr&&pr.abil)||{}, pct=x=>T.n?Math.round(100*x/T.n)+'%':'-';
    /* psbsteady 2026-12-28 (DW: "this box blinks on every pitch"): the whole box was rebuilt after every pitch, so its settings were gone for up to 0.3 s and it shrank and grew. Now it is built once, only a line that changed is
       written, and the pitch list has a fixed height, so nothing below it moves. */
    if(!el.querySelector('#psbReset')){ el.innerHTML='<div style="font:800 17px Barlow Condensed,system-ui,sans-serif;letter-spacing:.06em;color:#ff3340">PITCHING SANDBOX</div>'
      +'<div data-r="pit"></div><div data-r="bat"></div><div id="psbCount" style="margin-top:3px;min-height:1.4em;font:700 16px Barlow Condensed,system-ui,sans-serif;letter-spacing:.04em"></div>'
      +'<div data-r="tot" style="margin-top:5px;font-size:15px;min-height:2.8em"></div><div data-r="abs"></div><div data-r="log" style="margin-top:4px;height:100px;max-height:100px;overflow:auto;font-size:12px;opacity:.9"></div>'
      +'<div style="margin-top:7px;display:flex;gap:6px"><button id="psbReset" style="flex:1;font:600 13px Inter,system-ui;border:0;border-radius:6px;padding:5px;background:#1f4fa8;color:#fff;cursor:pointer">Reset tally</button><button id="psbQuit" style="flex:1;font:600 13px Inter,system-ui;border:0;border-radius:6px;padding:5px;background:#ff3340;color:#fff;cursor:pointer">Quit sandbox</button></div>';
      el.querySelector('#psbReset').onclick=e=>{ e.target.blur(); Object.keys(T).forEach(k=>T[k]=0); logs.length=0; abs=0; panel(); };
      el.querySelector('#psbQuit').onclick=()=>{ if(window.__psbBack){ window.__psbBack(); return; } try{ localStorage.removeItem('sbPsb'); }catch(e){} location.reload(); }; }
    const put=(r,h)=>{ const d=el.querySelector('[data-r="'+r+'"]'); if(d && d.__h!==h){ d.__h=h; d.innerHTML=h; } };
    put('pit','<b>'+(window.__psbP||P||'Pitcher')+'</b>'+(A.Control?' · Control '+A.Control+(A.Experience?', Exp '+A.Experience:''):'')); put('bat','Batter: '+(B||'-')+' (takes every pitch)');
    put('tot','<b>'+T.n+'</b> pitches · <b style="color:#ff5a63">'+T.k+'</b> strikes ('+pct(T.k)+') · <b style="color:#5b97ff">'+T.b+'</b> balls'); put('abs',abs+' batters: '+T.bb+' walks, '+T.so+' strikeouts'); put('log',logs.join('')); };
  const t0=performance.now(); const go=setInterval(()=>{ try{ for(const b of document.querySelectorAll('button')) if(/^Skip/.test(b.textContent) && b.offsetParent) b.click();
      if(typeof PB==='undefined' || !PB.ok || document.querySelector('.intro,.playball,#teamPick') || window.__homeHold){ if(performance.now()-t0>60000) clearInterval(go); return; }
      clearInterval(go); setup(); panel();
      __every(()=>{ try{ if(!window.__psbOn) return; AUTOPITCH=false; window.__autoDef=true; try{ const c=document.getElementById('modeChip'); if(c) c.textContent='Pitching sandbox: you pitch, he takes'; }catch(e){}
        if(ball && ball!==cur && pendingResult && pendingResult.flight===ball.flight){ cur=ball; const r=pendingResult.result||{}; T.n++; if(r.isStrike) T.k++; else T.b++;
          logs.unshift('<div style="border-top:1px solid #24364a">#'+T.n+' '+(r.isStrike?'<b style="color:#ff5a63">Strike</b>':'<b style="color:#5b97ff">Ball</b>')+(r.gotAway?' · got away: '+r.gotAway:'')+' · apex '+(r.peakHeight||0).toFixed(1)+' ft</div>'); logs.length=Math.min(logs.length,30); panel(); }
        if(!S.pitchInFlight && !S.playing && !ball && !window.__playLive){ const occ=S.bases.some(x=>x), cnt=(S.balls|0)+'-'+(S.strikes|0);
          if(occ){ T.bb++; abs++; } else if((S.outs|0)>0){ T.so++; abs++; }
          if(occ || (S.outs|0)>0 || S.order!==0){ S.outs=0; S.bases=[null,null,null,null]; S.order=0; S.balls=1; S.strikes=1; try{ setUpBatter(false); renderCount(); }catch(e){} panel(); } lastCount=cnt; } }catch(e){ console.error('psb tick',e); } },150); }catch(e){ console.error('psb go',e); } },400);
})();

}catch(e){ console.error("[js/sandbox-derby-ui.js #67]",e); }
/* ==== v518 script 68 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/sandbox-derby-ui.js #68]",e); }
/* ==== v518 script 69: DW 2026-12-02: every button looks pushed when clicked or tapped ==== */
try{
/* DW 2026-12-02: every button looks pushed when clicked or tapped */
(function(){ var st=document.createElement('style');
st.textContent='button:not(:disabled):active,button.btnPress,.btn:active,[role=button]:active{translate:0 3px;filter:brightness(.72) saturate(1.15)!important;box-shadow:inset 0 4px 9px rgba(0,0,0,.6)!important;transition:none!important}';
document.head.appendChild(st);
var hit=function(e){ var b=e.target&&e.target.closest&&e.target.closest('button,[role=button]'); if(!b||b.disabled) return; b.classList.add('btnPress'); clearTimeout(b.__bp); b.__bp=setTimeout(function(){ b.classList.remove('btnPress'); },160); };
document.addEventListener('pointerdown',hit,true); document.addEventListener('touchstart',function(){},{passive:true});
document.addEventListener('click',function(e){ if(e.detail===0) hit(e); },true);   /* Enter / Space presses too */
/* DW 2026-12-02: Play ball shows the loading screen at once, then reloads */
window.__ldGo=function(){ try{ if(!document.getElementById('ldBar2')){ var d=document.createElement('div'); d.id='ldBar2';
  d.style.cssText='position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0b1320 radial-gradient(ellipse at 50% 35%,#1d3047 0%,#0b1320 75%);color:#e8eef5;font:600 17px system-ui,sans-serif';
  d.innerHTML='<div style="font:800 36px system-ui,sans-serif;letter-spacing:.03em;color:#fff;text-align:center">DW&#39;s Slowpitch <b style="color:#ff3340">27</b></div><div style="width:min(440px,80vw);height:16px;border-radius:8px;background:#16233a;overflow:hidden;border:2px solid #2c5fb8"><i style="display:block;height:100%;width:2%;background:linear-gradient(90deg,#3f82ff,#ff3340)"></i></div><div style="font-variant-numeric:tabular-nums">Loading 0%</div>';
  document.body.appendChild(d); } }catch(e){}
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ setTimeout(function(){ location.reload(); },20); }); }); };
})();
}catch(e){ console.error("[js/sandbox-derby-ui.js #69]",e); }
/* ==== v518 script 70 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/sandbox-derby-ui.js #70]",e); }
/* ==== v518 script 71: DW 2026-12-02: derby crowd ==== */
try{
/* DW 2026-12-02: derby crowd */
(function(){ if(!window.__derbyOn && !window.__bpOn) return; const B=(window.__PARKS_BASE||'')+'sounds/crowd/'   /* bpcheer 2026-12-17 (DW): batting practice gets the home run cheer too (no crowd loop) */, pick=a=>a[Math.floor(Math.random()*a.length)];
  const MED=['cheer_med_1','cheer_med_2'], BIG=['cheer_big_1','cheer_big_2','cheer_big_3'], DER=['derby_cheer_1','derby_cheer_2','derby_cheer_3','derby_cheer_4','derby_cheer_5','derby_cheer_6'];
  const loop=new Audio(B+'crowd_loop.mp3?v=340'); loop.loop=true; const LV=()=>window.__frOn?0.5:0.32;   /* finalround 2026-12-20 (DW): a louder crowd in the final round */ loop.volume=LV(); window.__dbCrowdLoop=loop; window.__dbCrowdLV=LV; loop.preload='auto'; let on=false;
  window.__dbLive=window.__dbLive||(()=>!document.querySelector('#teamPick.home')&&!document.getElementById('capWrap')&&!document.getElementById('capTour')&&!document.getElementById('capStart'));
  const go=()=>{ if(on||!window.__derbyOn||!window.__dbLive()) return; on=true; loop.play().catch(()=>{ on=false; }); }; __every(go,700);
  ['pointerdown','keydown','touchstart'].forEach(ev=>window.addEventListener(ev,go,{capture:true}));
  setTimeout(go,500);   /* the Play Ball press usually lets it start at once */
  __every(()=>{ try{ const hush=document.hidden || window.__paused; if(hush && !loop.paused) loop.pause(); else if(!hush && on && loop.paused) loop.play().catch(()=>{}); }catch(e){} },500);
  let lastFly=0; window.__dbCheerFly=(d,ms)=>{ if(performance.now()-lastFly<4000) return; lastFly=performance.now(); setTimeout(()=>cheer(d),ms); };
  const cheer=d=>{ try{ const n='crowd_cheer',   /* DW 2026-12-02: for now the crowd cheer for every home run */ a=new Audio(B+n+'.mp3'); a.volume=window.__frOn?1:(d<400?0.75:0.95); a.play().catch(()=>{});
      if(window.__frOn) try{ const a2=new Audio(B+'cheer_big_1.mp3'); a2.volume=0.8; setTimeout(()=>a2.play().catch(()=>{}),250); }catch(e){}   /* finalround: a second cheer on top */
      loop.volume=0.2; setTimeout(()=>{ loop.volume=LV(); },4000); }catch(e){} };
  window.__dbCheer=cheer;
  const _ar=applyRunners; applyRunners=function(res){ try{ if((window.__derbyOn||window.__bpOn) && res && res.hr && !res.foul && !(window.__lastFl && window.__lastFl.__cheer) && performance.now()-lastFly>8000){ lastFly=performance.now(); cheer(res.dist|0); } }catch(e){} return _ar.apply(this,arguments); };
})();

}catch(e){ console.error("[js/sandbox-derby-ui.js #71]",e); }
/* ==== v518 script 72 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/sandbox-derby-ui.js #72]",e); }
/* ==== v518 script 73: DW 2026-12-02: derby music + Music / Crowd on-off ==== */
try{
/* DW 2026-12-02: derby music + Music / Crowd on-off */
(function(){
  const LSg=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, LSs=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
  let musicOn=LSg('sbMusic')==='1', crowdOn=LSg('sbCrowd')!=='0';
  /* crowd gate: anything from sounds/crowd/ stays quiet while Crowd is off */
  const crowdEls=new Set(), isCrowd=el=>/sounds\/crowd\//.test(el.currentSrc||el.src||'');
  const _play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){ try{ if(isCrowd(this)){ crowdEls.add(this); if(!crowdOn){ try{ this.pause(); }catch(e){} return Promise.resolve(); } } }catch(e){} return _play.apply(this,arguments); };
  window.__crowdOn=()=>crowdOn;
  if(!window.__derbyOn) return;
  /* music */
  const B=(window.__PARKS_BASE||'')+'sounds/music/', V_UP=0.30, V_DUCK=0.07, V_END=0.42;
  const LIST=['rally_climb','bleacher_boogie','stretch_waltz','stomp_clap','moonshot_funk','bleacher_polka','clap_riff'];
  /* nojingle 2026-12-07: DW removed Jingle Bells */
  let bag=[], last='', started=false, vol=0, wasOver=false;
  const next=()=>{ if(!bag.length){ bag=LIST.slice().sort(()=>Math.random()-0.5); if(bag[0]===last) bag.push(bag.shift()); } return bag.shift(); };
  const mu=new Audio(); mu.preload='auto'; mu.volume=0;
  const load=n=>{ last=n; mu.src=B+n+'.mp3?v=339'; };
  mu.addEventListener('ended',()=>{ load(next()); if(musicOn) mu.play().catch(()=>{}); });
  mu.addEventListener('error',()=>{ setTimeout(()=>{ load(next()); if(musicOn && started) mu.play().catch(()=>{}); },1500); });
  load('grand_slam_fanfare');   /* the derby opens with a fanfare */
  window.__dbLive=window.__dbLive||(()=>!document.querySelector('#teamPick.home')&&!document.getElementById('capWrap')&&!document.getElementById('capTour')&&!document.getElementById('capStart'));
  const go=()=>{ if(started || !musicOn || !window.__dbLive()) return; started=true; mu.play().catch(()=>{ started=false; }); }; __every(go,700);
  ['pointerdown','keydown','touchstart'].forEach(ev=>window.addEventListener(ev,go,{capture:true}));
  setTimeout(go,600);
  const hitterUp=()=>{ const D=window.__DB, d=D&&D.st; if(!d || d.over || !d.list) return false; const p=d.list[d.i]; if(!p) return false;
    if(performance.now()<(D.wait||0)) return false;   /* NOW UP / home run total cards = between hitters */
    return ((p.sw|0)+(p.tkAll|0))>0; };
  setInterval(()=>{ try{
      const D=window.__DB, over=!!(D&&D.st&&D.st.over);
      if(over && !wasOver && musicOn){ load('grand_slam_fanfare'); mu.play().catch(()=>{}); }   /* champion */
      wasOver=over;
      const hush=document.hidden || window.__paused || !musicOn || !window.__derbyOn;
      const want=hush?0:over?V_END:hitterUp()?V_DUCK:V_UP;
      vol+=Math.max(-0.03,Math.min(0.03,want-vol)); if(Math.abs(want-vol)<0.004) vol=want; mu.volume=Math.max(0,Math.min(1,vol));
      if(hush && vol<=0.001 && !mu.paused) mu.pause(); else if(!hush && started && mu.paused && mu.src) mu.play().catch(()=>{});
    }catch(e){} },50);
  /* buttons */
  const show=()=>{ const m=document.getElementById('btnMusic'), c=document.getElementById('btnCrowd'); if(!m||!c) return;
    m.style.display=''; c.style.display='';
    m.textContent='Music: '+(musicOn?'on':'off'); m.classList.toggle('hot',musicOn); m.setAttribute('aria-pressed',musicOn);
    c.textContent='Crowd: '+(crowdOn?'on':'off'); c.classList.toggle('hot',crowdOn); c.setAttribute('aria-pressed',crowdOn); };
  const wire=()=>{ const m=document.getElementById('btnMusic'), c=document.getElementById('btnCrowd'); if(!m||!c) return setTimeout(wire,300);
    m.onclick=e=>{ musicOn=!musicOn; LSs('sbMusic',musicOn?'1':'0'); if(musicOn){ started=false; go(); } show(); e.currentTarget.blur(); };
    c.onclick=e=>{ crowdOn=!crowdOn; LSs('sbCrowd',crowdOn?'1':'0'); if(!crowdOn) crowdEls.forEach(a=>{ try{ a.pause(); }catch(_){} }); show(); e.currentTarget.blur(); };
    show(); };
  wire();
  window.__dbMusic={ el:mu, list:LIST, up:hitterUp, vol:()=>vol, on:()=>musicOn };   /* test hook */
})();

}catch(e){ console.error("[js/sandbox-derby-ui.js #73]",e); }
/* ==== v518 script 74 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/sandbox-derby-ui.js #74]",e); }
/* ==== v518 script 75: DW 2026-12-03: every player name opens his player card ==== */
try{
/* DW 2026-12-03: every player name opens his player card */
(function(){
  const st=document.createElement('style'); st.textContent='.pname-g{cursor:pointer;text-decoration:underline dotted currentColor;text-decoration-thickness:1px;text-underline-offset:3px;pointer-events:auto}.pname-g:hover{color:#6fb4ff}.pcard-wrap{z-index:10050!important}'; document.head.appendChild(st);
  const esc=n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  function names(){ const S=new Set(); try{ for(const t of TEAMS){ for(const p of (t.lineup||[]).concat(t.lineup0||[],Object.values(t.roster||{}))) if(p&&p.name) S.add(p.name); } }catch(e){} try{ for(const p of (window.__GUESTS||[])) if(p&&p.name) S.add(p.name); }catch(e){} return [...S].filter(n=>n.length>4 && /\s/.test(n)).sort((a,b)=>b.length-a.length); }
  let RE=null, key='';
  function re(){ const N=names(), k=N.length+'|'+(N[0]||''); if(k!==key){ key=k; RE=N.length?new RegExp('(^|[^A-Za-z])('+N.map(esc).join('|')+')(?![A-Za-z])','g'):null; } return RE; }
  const SKIP='script,style,textarea,input,select,option,button,a,.pname,.pname-g,.dbNm,.pcard,[contenteditable],svg,canvas,#dbPitAsk';
  function mark(root){ const r=re(); if(!r || !root || !root.isConnected) return;
    if(root.nodeType===3){ root=root.parentElement; if(!root) return; }
    if(root.nodeType!==1 || root.closest(SKIP)) return;
    const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:t=>{ const p=t.parentElement; return (!p || p.closest(SKIP) || !/[A-Za-z]{3}/.test(t.nodeValue))?2:1; }}), L=[];
    while(tw.nextNode()) L.push(tw.currentNode);
    for(const t of L){ const v=t.nodeValue; r.lastIndex=0; if(!r.test(v)) continue; r.lastIndex=0;
      const fr=document.createDocumentFragment(); let k=0, m;
      while((m=r.exec(v))){ const a=m.index+m[1].length; if(a>k) fr.appendChild(document.createTextNode(v.slice(k,a))); const sp=document.createElement('span'); sp.className='pname-g'; const tl=/^\u00a0(23|OG)\b/.exec(v.slice(a+m[2].length)), nm=tl&&m[2]==='Kyle Pearson'&&tl[1]==='OG'?'Kyle Pearson (FL)':m[2];   /* the 23 / OG js/hitter-names.js already put there: it adds it again to the new words ("Kyle Pearson 23 23") */ sp.dataset.name=nm; sp.title='Player card'; sp.textContent=nm; fr.appendChild(sp); k=a+m[2].length+(tl&&m[2]==='Kyle Pearson'?tl[0].length:0); r.lastIndex=k; }
      if(k<v.length) fr.appendChild(document.createTextNode(v.slice(k)));
      try{ t.parentNode.replaceChild(fr,t); }catch(e){} } }
  let Q=new Set(), timer=0;
  const run=()=>{ timer=0; const q=[...Q]; Q.clear(); try{ for(const n of q) mark(n); }catch(e){ console.warn('pname',e); } };
  const later=()=>{ if(!timer) timer=setTimeout(()=>{ (window.requestIdleCallback||setTimeout)(run,{timeout:400}); },250); };
  new MutationObserver(ms=>{ for(const m of ms){ const t=m.type==='characterData'?m.target.parentElement:m.target; if(t && !(t.closest && t.closest('.pname-g'))) Q.add(t); } if(Q.size) later(); })
    .observe(document.body,{childList:true,subtree:true,characterData:true});
  setTimeout(()=>{ Q.add(document.body); later(); },1500);
  const open=n=>{ try{ openPlayer(n); }catch(e){ console.warn('openPlayer',e); } };
  for(const ev of ['pointerdown','mousedown']) document.addEventListener(ev,e=>{ if(e.target.closest && e.target.closest('.pname-g')) e.stopPropagation(); },true);
  document.addEventListener('click',e=>{ const t=e.target.closest && e.target.closest('.pname-g'); if(!t) return; e.preventDefault(); e.stopPropagation(); open(t.dataset.name); },true);
  addEventListener('message',e=>{ const d=e.data; if(d && d.type==='sbOpenPlayer' && d.name) open(String(d.name)); });
  window.__openPlayerCard=open;
})();

}catch(e){ console.error("[js/sandbox-derby-ui.js #75]",e); }
/* ==== v518 script 76 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/sandbox-derby-ui.js #76]",e); }
/* ==== v518 script 77: DW 2026-12-04: phonetic spellings for the announcer ==== */
try{
/* DW 2026-12-04: phonetic spellings for the announcer */
(function(){
  const KEY='sbPhonetic'; const DEF={"Jason Matusik": "Jason Muhtoosik", "Drew Irvine": "Drew Ervin", "Misael Tavarez": "Miss-eye-el Tuh-varez", "Mike Macenko": "Mike Muh-senk-o", "Tyler Ervine": "Tyler Irvine", "F Quincy Latimore II": "Quincy Latimore", "Erik Nevoso": "Erik Navoso", "Filip Cabell-Washington": "Filip Washington", "Jerry Williams": "Sport Williams", "Johnathon Williams": "John Williams", "Nicholas Guillen": "Neeco Guillen", "William Harris": "Bishop Harris", "Carlos Abrigo": "Carlos uhbreego", "Chris Anninos": "Chris uhnninos", "John Radich": "John Rad-itch", "Patrick Center": "Kyle Center", "Phil Matte": "Phil Mat", "AC03": "AC oh three"};   /* saynames2 2026-12-10: DW's list, for everyone */ let MAP={}; try{ MAP=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){} for(const k in DEF) if(!(k in MAP)) MAP[k]=DEF[k];
  const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(MAP)); }catch(e){} RE=null; };
  const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  let RE=null, PAIRS=[];
  function build(){ const full=[], word={};
    for(const [n,p] of Object.entries(MAP)){ const ph=String(p||'').trim(); if(!ph) continue; full.push([n,ph]);
      const a=n.split(/\s+/), b=ph.split(/\s+/); if(a.length===b.length) a.forEach((w,i)=>{ if(w.toLowerCase()!==b[i].toLowerCase() && w.length>2) word[w]=b[i]; }); }
    full.sort((x,y)=>y[0].length-x[0].length);
    PAIRS=full.concat(Object.entries(word).sort((x,y)=>y[0].length-x[0].length));
    RE=PAIRS.length?new RegExp('\\b('+PAIRS.map(q=>esc(q[0])).join('|')+')\\b','gi'):null; }
  function fix(t){ if(typeof t!=='string') return t; if(RE===null) build(); if(!RE) return t; return t.replace(RE,m=>{ const q=PAIRS.find(q=>q[0].toLowerCase()===m.toLowerCase()); return q?q[1]:m; }); }
  window.__sayFix=fix;
  try{ const O=window.SpeechSynthesisUtterance; if(O && !O.__ph){ const P=class extends O{ constructor(t){ super(fix(t)); try{ this.__orig=t; }catch(e){} } };   /* saynames2: Brodie reads the line as written */ P.__ph=true; window.SpeechSynthesisUtterance=P; } }catch(e){ console.warn('phonetic',e); }
  function players(){ const out=[]; const seen=new Set(); try{ for(const t of TEAMS){ const L=(t.lineup0||t.lineup||[]).concat(Object.values(t.roster||{})); const g=[]; for(const p of L) if(p&&p.name&&!seen.has(p.name)){ seen.add(p.name); g.push(p.name); } if(g.length) out.push(['2026 '+t.name,g.sort()]); } }catch(e){}
    try{ const G=window.__GUESTS||[], gr=[...new Set(G.map(p=>p.grp||'Other players'))]; for(const n of gr){ const g=G.filter(p=>(p.grp||'Other players')===n && !seen.has(p.name)).map(p=>p.name); g.forEach(x=>seen.add(x)); if(g.length) out.push([n,g.sort()]); } }catch(e){}
    return out; }
  function speak(t){ try{ if(!window.speechSynthesis) return; speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); if(window.ANN&&ANN.voice) u.voice=ANN.voice; else try{ if(ANN.voice) u.voice=ANN.voice; }catch(e){} u.rate=1.05; speechSynthesis.speak(u); }catch(e){} }
  let wrap=null;
  function open(){ if(wrap){ wrap.remove(); wrap=null; }
    wrap=document.createElement('div'); wrap.className='pcard-wrap'; wrap.id='sayNamesWrap';
    const h=s=>String(s).replace(/[<&>"]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[c]));
    wrap.innerHTML='<div class="pcard" style="max-width:760px"><button type="button" class="snClose" style="position:absolute;right:14px;top:12px;background:#1d2633;color:#fff;border:1px solid #ff4d5a;border-radius:8px;padding:6px 12px;cursor:pointer">Close ✕</button>'
      +'<h2>Say names</h2><div style="color:#9fb0c3;margin:6px 0 4px">Type how the announcer should say a name, spelled the way it sounds (for example <i>Muh-SEN-ko</i>). Leave it empty to use the real name. ▶ plays it. Saved on this computer.</div>'+'<!-- saynamesx 2026-12-10 --><div style="margin:6px 0"><button type="button" class="snCopy" style="background:#ff4d5a;color:#fff;border:0;border-radius:8px;padding:7px 14px;font-weight:700;cursor:pointer">Copy my list for everyone</button> <span class="snCopyMsg" style="color:#9fe39f;margin-left:6px"></span><textarea class="snCopyTxt" readonly style="display:none;width:100%;height:90px;margin-top:6px;background:#0c1118;color:#e8edf3;border:1px solid #2a3442;border-radius:8px;font:12px monospace"></textarea></div>'
      +'<input type="search" class="snFind" placeholder="Find a player" style="width:100%;margin:8px 0;padding:8px 10px;border-radius:8px;border:1px solid #2a3442;background:#0c1118;color:#e8edf3;font:15px system-ui,sans-serif">'
      +players().map(([team,L])=>'<h3>'+h(team)+'</h3>'+L.map(n=>'<div class="snRow" data-n="'+h(n)+'" style="display:grid;grid-template-columns:minmax(120px,1fr) minmax(140px,1.3fr) auto;gap:8px;align-items:center;padding:3px 0"><span>'+h(n)+'</span><input type="text" value="'+h(MAP[n]||'')+'" placeholder="'+h(n)+'" style="padding:6px 8px;border-radius:7px;border:1px solid #2a3442;background:#0c1118;color:#e8edf3;font:14px system-ui,sans-serif"><button type="button" class="snPlay" title="Hear it" style="background:#ff3340;color:#fff;border:0;border-radius:7px;padding:6px 10px;cursor:pointer">▶</button></div>').join('')).join('')
      +'</div>';
    document.body.appendChild(wrap);
    for(const ev of ['keydown','keyup','keypress']) wrap.addEventListener(ev,e=>{ if(e.key==='Escape'&&ev==='keydown'){ close(); } e.stopPropagation(); });
    wrap.addEventListener('click',e=>{ if(e.target===wrap||e.target.closest('.snClose')){ close(); return; } if(e.target.closest('.snCopy')){ const t=JSON.stringify(MAP), ta=wrap.querySelector('.snCopyTxt'), m=wrap.querySelector('.snCopyMsg'); ta.value=t; ta.style.display='block'; ta.select(); let ok=false; try{ navigator.clipboard.writeText(t).then(()=>{ m.textContent='Copied. Paste it to Claude.'; },()=>{ m.textContent='Select the text below and copy it.'; }); ok=true; }catch(_){} if(!ok){ try{ document.execCommand('copy'); m.textContent='Copied. Paste it to Claude.'; }catch(_){ m.textContent='Select the text below and copy it.'; } } e.stopPropagation(); return; } const b=e.target.closest('.snPlay'); if(b){ const r=b.closest('.snRow'), v=r.querySelector('input').value.trim(); speak(v||r.dataset.n); } e.stopPropagation(); });
    wrap.addEventListener('input',e=>{ const r=e.target.closest('.snRow'); if(r){ const v=e.target.value.trim(); if(v) MAP[r.dataset.n]=v; else delete MAP[r.dataset.n]; save(); return; }
      if(e.target.classList.contains('snFind')){ const q=e.target.value.trim().toLowerCase(); wrap.querySelectorAll('.snRow').forEach(r=>{ r.style.display=!q||r.dataset.n.toLowerCase().includes(q)?'':'none'; }); } });
    setTimeout(()=>{ try{ wrap.querySelector('.snFind').focus(); }catch(e){} },50); }
  function close(){ if(wrap){ wrap.remove(); wrap=null; } }
  const btn=document.getElementById('btnSayNames'); if(btn) btn.addEventListener('click',e=>{ e.stopPropagation(); e.currentTarget.blur(); open(); });
  window.__openSayNames=open;
})();

}catch(e){ console.error("[js/sandbox-derby-ui.js #77]",e); }
/* ==== v518 script 78: gfxtop 2026-12-05: top-bar copy of the Batter screen drawing choice ==== */
try{
/* gfxtop 2026-12-05: top-bar copy of the Batter screen drawing choice */
(function(){
  function add(){ const fb=document.getElementById('btnFlight'), menu=document.getElementById('selGfx'); if(!fb || !menu){ setTimeout(add,400); return; } if(document.getElementById('selGfxTop')) return;
    const st=document.createElement('style'); st.textContent='#gfxTopWrap{display:inline-flex;align-items:center;gap:6px;margin-left:6px}#gfxTopWrap span{font:600 13px system-ui,sans-serif;color:#c9d4e3}#selGfxTop{background:#13203a;color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:8px;padding:6px 8px;font:600 14px system-ui,sans-serif;cursor:pointer}';
    document.head.appendChild(st);
    const w=document.createElement('span'); w.id='gfxTopWrap'; w.title=(document.getElementById('gfxWrap')||{}).title||'How the batter screen is drawn';
    const l=document.createElement('span'); l.textContent='Drawing'; const sel=document.createElement('select'); sel.id='selGfxTop';
    const cur=(window.__gfx&&window.__gfx.mode)||'classic', nm={gpu:'GPU',classic:'Classic',phone:'Phone/iPad'};
    for(const [v,t] of [['auto','Auto ('+nm[cur]+')'],['gpu','GPU'],['classic','Classic'],['phone','Phone/iPad']]){ const o=document.createElement('option'); o.value=v; o.textContent=t; sel.appendChild(o); }
    sel.value=menu.value;
    sel.addEventListener('keydown',e=>e.stopPropagation());
    sel.addEventListener('change',()=>{ menu.value=sel.value; menu.dispatchEvent(new Event('change')); });   /* same as the Menu choice: saves the game and reloads */
    w.appendChild(l); w.appendChild(sel); fb.after(w); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',add); else add();
})();
}catch(e){ console.error("[js/sandbox-derby-ui.js #78]",e); }
/* ==== v518 script 79: lobbybtn 2026-12-02 ==== */
try{
/* lobbybtn 2026-12-02 */
(function(){ if(/[?&]mp=1/.test(location.search)) return;
  var css=document.createElement('style'); css.textContent='#hsLobbyBtn{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;margin:4px 0 14px;padding:12px 16px;border-radius:12px;border:2px solid #ff4d5a;background:linear-gradient(90deg,rgba(255,77,90,.18),rgba(255,77,90,.05));color:#fff;text-decoration:none;font-family:"Barlow Condensed",system-ui,sans-serif;cursor:pointer}#hsLobbyBtn b{font-size:24px;color:#ff4d5a;letter-spacing:.02em}#hsLobbyBtn span{font:14px Inter,system-ui,sans-serif;color:#c9d6e6}#hsLobbyBtn i{font-style:normal;font-size:30px}#hsLobbyBtn:hover{background:rgba(255,77,90,.25)}';
  document.head.appendChild(css);
  function add(){ var c=document.querySelector('.hsCard'); if(!c || c.querySelector('#hsLobbyBtn')) return;
    var a=document.createElement('a'); a.id='hsLobbyBtn'; a.href='lobby/';
    a.innerHTML='<i>🌐</i><div><b>Online Lobby</b><br><span>Home Run Derby against real people: join an event or make your own</span></div>';
    a.addEventListener('keydown',function(e){ e.stopPropagation(); });
    var h=c.querySelector('h1'); if(h) h.after(a); else c.prepend(a); }
  new MutationObserver(add).observe(document.documentElement,{childList:true,subtree:true}); add(); })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #79]",e); }
/* ==== v518 script 80: (removed 2026-12-14, DW: no phone/iPad install tip until phones work) ==== */
/* ==== v518 script 81: (removed 2026-12-27, DW: no update messages on the load screen) ==== */
/* ==== v518 script 82: f11tip 2026-12-04 ==== */
try{
/* f11tip 2026-12-04 */
(function(){ function show(){ try{ if(matchMedia('(pointer:coarse)').matches && !matchMedia('(pointer:fine)').matches) return;  }catch(e){}
  const t=document.createElement('div'); t.id='f11Tip'; t.innerHTML='F11 for full screen mode &nbsp;&middot;&nbsp; Space bar to pause game &nbsp;&middot;&nbsp; K for all the keys &nbsp;&middot;&nbsp; Drag the stats and info boxes anywhere';
  t.style.cssText='position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:20000;background:#e0283a;color:#fff;font:700 18px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.04em;padding:12px 22px;border-radius:10px;border:2px solid #fff;box-shadow:0 6px 24px rgba(0,0,0,.5);cursor:pointer;transition:opacity .6s';
  const bye=()=>{ t.style.opacity='0'; setTimeout(()=>t.remove(),700); removeEventListener('resize',rs); };
  const rs=()=>{ if((screen.height-innerHeight)<4) bye(); };
  t.onclick=bye; addEventListener('resize',rs); document.body.appendChild(t); setTimeout(bye,8000); }
  if(document.readyState==='complete') setTimeout(show,300); else addEventListener('load',()=>setTimeout(show,300)); })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #82]",e); }
/* ==== v518 script 83: dbwindfoul: keep the wind line in the derby box current ==== */
try{
/* dbwindfoul: keep the wind line in the derby box current */__every(()=>{ try{ const h=document.querySelector('#derbyHud .dbWind'), e=document.getElementById('windChip'); if(h&&e&&h.innerHTML!==e.innerHTML) h.innerHTML=e.innerHTML; }catch(_){} },700);
}catch(e){ console.error("[js/sandbox-derby-ui.js #83]",e); }
/* ==== v518 script 84: windstay 2026-12-04 ==== */
try{
/* windstay 2026-12-04 */
(function(){ let raf=0; function upd(){ raf=0; try{ const st=document.getElementById('stage'); if(!st) return; const r=st.getBoundingClientRect(), off=Math.max(0,Math.min(-r.top, r.height-80));
  for(const el of [document.getElementById('windChip'), st.querySelector('.hud')]) if(el&&st.contains(el)){ const v=off?Math.round(off)+'px':''; if(el.style.marginTop!==v) el.style.marginTop=v; } }catch(e){} }
  const q=()=>{ if(!raf) raf=requestAnimationFrame(upd); }; addEventListener('scroll',q,{passive:true}); addEventListener('resize',q); __every(upd,1000); q(); })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #84]",e); }
/* ==== v518 script 85: fenwood 2026-12-04: version check ==== */
try{
/* fenwood 2026-12-04: version check. DW 2026-12-27: updates are offered only in the lobby, so the game shows no update message anywhere.
   The lobby's game (mp=1) is downloaded fresh for every turn, so it needs no check. The full game / Batting Practice page (DW, moderators) still
   swaps an old copy for the new one, once, while it loads and without a message. */
(function(){ if(!/^https?:/.test(location.protocol) || /[?&]mp=1/.test(location.search)) return; const MINE=+('v=1050'.slice(2));
  try{ if(sessionStorage.getItem('sbVerTry')==String(MINE)) return; }catch(e){ return; }
  fetch(location.pathname+'?vc='+Date.now(),{cache:'no-store', headers:{Range:'bytes=0-16383'}   /* only the top 16 KB (holds the version) */}).then(r=>r.text()).then(t=>{ const m=/'v=(\d+)'\.slice\(2\)/.exec(t), live=m?+m[1]:0; if(!(live>MINE)) return;
    sessionStorage.setItem('sbVerTry',String(MINE)); const u=new URL(location.href); u.searchParams.set('v',live); location.replace(u.toString()); }).catch(()=>{}); })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #85]",e); }
/* ==== v518 script 86: offfield 2026-12-04: the home screen field list ignores greyed fields too ==== */
try{
/* offfield 2026-12-04: the home screen field list ignores greyed fields too */
(function(){ let last=null; document.addEventListener('focusin',e=>{ if(e.target&&e.target.id==='hsPark') last=e.target.value; },true);
  document.addEventListener('change',e=>{ const t=e.target; if(t&&t.id==='hsPark' && (window.__OFF_FIELDS||[]).includes(t.value)){ e.stopImmediatePropagation(); if(last) t.value=last; } },true); })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #86]",e); }
/* ==== v518 script 87: dragall 2026-12-04 ==== */
try{
/* dragall 2026-12-04 */
(function(){ const IDS=['psbPanel','drillPanel','sprBox'];
  function mk(h){ if(h.__drg) return; h.__drg=true; const key='sbXY_'+h.id; let dr=null;
    try{ const v=JSON.parse(localStorage.getItem(key)||'null'); if(v){ const cs=getComputedStyle(h); if(cs.position!=='fixed'&&cs.position!=='absolute') h.style.position='fixed'; h.style.left=Math.round(v[0]*innerWidth)+'px'; h.style.top=Math.round(v[1]*innerHeight)+'px'; h.style.right='auto'; h.style.bottom='auto'; h.style.transform='none'; } }catch(e){}
    h.style.cursor='move'; h.style.touchAction='none';
    h.addEventListener('pointerdown',e=>{ if(e.target.closest('button,select,input,textarea,a,label,.pname,.pname-g')) return; const r=h.getBoundingClientRect(); const cs=getComputedStyle(h);
      if(cs.position!=='fixed'){ h.style.position='fixed'; } h.style.left=r.left+'px'; h.style.top=r.top+'px'; h.style.right='auto'; h.style.bottom='auto'; h.style.transform='none'; h.style.margin='0';
      dr={dx:e.clientX-r.left, dy:e.clientY-r.top}; try{ h.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); e.stopPropagation(); });
    h.addEventListener('pointermove',e=>{ if(!dr) return; const x=Math.max(0,Math.min(innerWidth-h.offsetWidth,e.clientX-dr.dx)), y=Math.max(0,Math.min(innerHeight-h.offsetHeight,e.clientY-dr.dy)); h.style.left=x+'px'; h.style.top=y+'px'; });
    const end=()=>{ if(!dr) return; dr=null; try{ localStorage.setItem(key,JSON.stringify([parseFloat(h.style.left)/innerWidth, parseFloat(h.style.top)/innerHeight])); }catch(e){} };
    h.addEventListener('pointerup',end); h.addEventListener('pointercancel',end); }
  const scan=()=>{ for(const id of IDS){ const h=document.getElementById(id); if(h) mk(h); } };
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true}); scan(); })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #87]",e); }
/* ==== v518 script 88: keyovl 2026-12-04 ==== */
try{
/* keyovl 2026-12-04 */
(function(){ const st=document.createElement('style');
  st.textContent='.board{display:none!important}'
   +'.kOv{position:fixed;z-index:58;padding:7px;border-radius:10px;background:rgba(8,14,24,.28);border:1px solid rgba(255,255,255,.22);color:#fff;font:600 12px/1.1 Inter,system-ui,sans-serif;cursor:move;touch-action:none;user-select:none;text-shadow:0 1px 3px #000,0 0 6px #000}'
   +'.kOv .kh{font:800 13px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.1em;margin:0 0 5px 2px;opacity:.9}'
   +'.kOv .kg{display:grid;grid-template-columns:repeat(3,72px);gap:5px}'
   +'.kOv button{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;padding:6px 2px;border-radius:7px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.28);font:600 11px/1.15 Inter,system-ui,sans-serif;color:#fff;text-shadow:inherit}'
   +'.kOv button b{display:block;font:800 19px/1 "Barlow Condensed",system-ui,sans-serif;margin-bottom:2px}'
   +'.kOv button:hover{background:rgba(255,255,255,.2)} .kOv button.wide{grid-column:1/4}'
   +'.kOv.kSplit{display:contents}.kSplit .kg{position:fixed;z-index:58;bottom:calc(env(safe-area-inset-bottom,0px) + 94px);display:flex;flex-direction:column;gap:9px;cursor:default}'
   +'.kSplit .kL{left:calc(env(safe-area-inset-left,0px) + 10px)}.kSplit .kR{right:calc(env(safe-area-inset-right,0px) + 10px)}'
   +'.kSplit button{width:124px;min-height:84px;padding:7px 3px;background:rgba(8,14,24,.42);border:1px solid rgba(255,255,255,.4);border-radius:12px;font-size:14px;display:flex;flex-direction:column;justify-content:center}'
   +'.kSplit:not(.kPick) .kL{bottom:calc(env(safe-area-inset-bottom,0px) + 4px)}.kSplit:not(.kPick) .kR{transform:translateY(47px)}'   /* keysdown 2026-12-21 (DW): left keys down one key, right keys down one and a half */
   +'html.kSide #phHud{right:calc(env(safe-area-inset-right,0px) + 146px)!important}html.kSide #wuTag, html.kSide #ctBox{margin-left:56px}'
   +'.kSplit button b{font-size:32px}'   /* bigkeys 2026-12-21 (DW: make the side keys bigger) */
   +'.kPick .kL{gap:6px}.kPick .kL button{width:100px;min-height:50px;padding:4px 3px;font-size:12px}.kPick .kL button b{font-size:22px}'
   +'.kPick .kL button.on{background:rgba(255,214,0,.88);border-color:#fff;color:#0b1320;text-shadow:none}'
   +'.kPick .kR{top:50%!important;bottom:auto!important;transform:translateY(-50%)}.kPick .kGo{width:132px;height:132px;min-height:0;border-radius:50%;background:rgba(200,16,46,.78);border:2px solid #fff;font:800 28px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.06em;align-items:center}'
   +'.kPick .kGo small{display:block;font:600 11px/1.15 Inter,system-ui,sans-serif;letter-spacing:0;margin-top:5px;max-width:110px;text-align:center}'
   +'';
  st.textContent+='html:not(.phoneUI):has(.stage:not(.popout) #field3d.show) #keyOv.kSw{display:none}';   /* padul: gone while the full field shows */
  document.head.appendChild(st);
  const mode=()=>window.__psbOn?'pitch':(window.__bpOn||window.__derbyOn)?'swing':'';
  let el=null, kind='', side='', dr=null;
  const KY=()=>kind==='swing'&&!window.__PURE&&!document.documentElement.classList.contains('phoneUI')?'sbXY_keyOv2_':'sbXY_keyOv_';   /* padul 2026-12-28: a new place on computers, so everyone starts there; the old spot (lower left, where the boxes are now) is kept, not used */
  const hand=()=>{ try{ return HAND(); }catch(e){ return -1; } }, spk=k=>window.__spotK?__spotK(k):k;   /* spotkeep 2026-12-28: phones keep a spot for tall and one for sideways */
  /* thumbkeys 2026-12-21 (DW: "3 swing keys on one side and 3 on the other, so they can use two hands while holding it"): phones can pick
     Menu > Graphics > "Swing keys: Thumbs". Left edge = 7 LF power, 8 middle power, 4 cut; right edge = 9 RF power (push for a righty), 5 gap (DW 12-21 layout).
     The two columns are fixed to the screen edges, so they never drag. Computers and the normal pad are unchanged. */
  /* pickswing 2026-12-21 (DW): third choice "Pick + Swing": 7, 8, 9, 4, 5 down the left edge pick the swing type (it stays lit until
     another is picked, remembered in sbPickSwing); the big SWING button on the right swings that type, timed by the tap. */
  const SPLIT_L=['ppL','power','cut'], SPLIT_R=['ppR','gap'], PICK=['ppL','power','ppR','cut','gap'];
  const split=k=>{ try{ if(k!=='swing' || !document.documentElement.classList.contains('phoneUI')) return 0; const mk=window.__MK&&window.__MK.mode(); if(mk!=null) return mk; const v=localStorage.getItem('sbSplitKeys'); return v==='1'?1:v==='2'?2:0; }catch(e){ return 0; } };
  function build(k){ if(el) el.remove(); kind=k; side='';
    el=document.createElement('div'); el.className='kOv'+(k==='swing'?' kSw':''); el.id='keyOv'; const sp=split(k); el.__split=sp;
    let src=[...document.querySelectorAll(k==='pitch'?'.board .zb[data-z]':'.board .zb.sw')];
    if(sp===3){ const by={}; src.forEach(o=>{ by[o.dataset.s]=o; }); window.__MK.fill(el,by); document.body.appendChild(el); window.__MK.place(); return; }   /* move-keys 2026-12-23: 7, 8, 9 as movable buttons (js/move-keys.js) */
    if(sp){ const by={}; src.forEach(o=>{ by[o.dataset.s]=o; }); el.classList.add('kSplit'); if(sp===2) el.classList.add('kPick'); el.innerHTML='<div class="kL kg"></div><div class="kR kg"></div>';
      const mk=(g,o,s)=>{ const bt=document.createElement('button'); bt.type='button'; bt.dataset.s=s; g.appendChild(bt); return bt; };
      if(sp===1){ [[SPLIT_L,'.kL'],[SPLIT_R,'.kR']].forEach(([ks,c])=>{ const g=el.querySelector(c); ks.forEach(s=>{ const o=by[s]; if(!o) return; const bt=mk(g,o,s); bt.__src=o;
          bt.onclick=e=>{ e.stopPropagation(); o.click(); bt.blur(); }; }); }); }
      else { const gL=el.querySelector('.kL'), gR=el.querySelector('.kR'); let cur='power'; try{ const v=localStorage.getItem('sbPickSwing'); if(v && by[v] && PICK.includes(v)) cur=v; }catch(e){}
        const go=mk(gR,null,'go'); go.className='kGo'; go.__fixed=1; go.innerHTML='SWING<small></small>';
        const pick=s=>{ cur=s; try{ localStorage.setItem('sbPickSwing',s); }catch(e){} go.__src=by[s]; for(const b of gL.querySelectorAll('button')) b.classList.toggle('on',b.dataset.s===s);
          const lb=by[s]&&by[s].textContent.replace(/^\s*\d\s*/,'').trim(); go.querySelector('small').textContent=lb||''; };
        PICK.forEach(s=>{ const o=by[s]; if(!o) return; const bt=mk(gL,o,s); bt.__lab=o; bt.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); pick(s); }); bt.onclick=e=>{ e.stopPropagation(); pick(s); bt.blur(); }; });
        go.onclick=e=>{ e.stopPropagation(); if(go.__src) go.__src.click(); go.blur(); }; pick(cur); el.__pick=pick; }
      document.body.appendChild(el); return; }
    el.innerHTML='<div class="kh">'+(k==='pitch'?'PITCH CALL':'SWING')+'</div><div class="kg"></div>';
    const g=el.querySelector('.kg');
    src.forEach(o=>{ const bt=document.createElement('button'); bt.type='button'; bt.__src=o; if(o.dataset&&o.dataset.s) bt.dataset.s=o.dataset.s;   /* keypad2 2026-12-07 */ if(o.classList.contains('waste')) bt.classList.add('wide');
      bt.onclick=e=>{ e.stopPropagation(); o.click(); bt.blur(); }; g.appendChild(bt); });
    el.addEventListener('pointerdown',e=>{ if(e.target.closest('button')) return; const r=el.getBoundingClientRect(); dr={dx:e.clientX-r.left,dy:e.clientY-r.top}; try{ el.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); e.stopPropagation(); });
    el.addEventListener('pointermove',e=>{ if(!dr) return; el.style.left=Math.max(0,Math.min(innerWidth-el.offsetWidth,e.clientX-dr.dx))+'px'; el.style.top=Math.max(0,Math.min(innerHeight-el.offsetHeight,e.clientY-dr.dy))+'px'; });
    const end=()=>{ if(!dr) return; dr=null; try{ const v=JSON.stringify([parseFloat(el.style.left)/innerWidth,parseFloat(el.style.top)/innerHeight,(parseFloat(el.style.top)+el.offsetHeight)/innerHeight]); localStorage.setItem(spk(KY()+kind+side),v); if(kind==='swing') localStorage.setItem(spk(KY()+kind+(side==='L'?'R':'L')),v); }catch(e){} };   /* paddrag 2026-12-19: a moved SWING pad stays put for lefty and righty hitters alike */
    el.addEventListener('pointerup',end); el.addEventListener('pointercancel',end);
    el.addEventListener('dblclick',e=>{ const t=document.elementFromPoint(e.clientX,e.clientY); if(t&&t.closest('button')) return; try{ for(const q of ['L','R']) localStorage.removeItem(spk(KY()+kind+q)); }catch(_){} place(); });   /* padul: like the other boxes, a double-click puts it back */
    document.body.appendChild(el); }
  function place(){ const sd=hand()>0?'L':'R'; if(el.__split){ side=sd; return; } if(!el.offsetHeight && side===sd && el.style.top) return;   /* padjump 2026-12-23: hidden (the field view is up) = leave it where it is. It was placed with a guessed height, so after every hit it came back too high and dropped a third of a second later, under the thumb */   /* righty stands on the left of the plate from behind it, so the keys go right */
    let v=null; try{ v=JSON.parse(localStorage.getItem(spk(KY()+kind+sd))||'null'); }catch(e){}
    /* padfit 2026-12-22 (DW): the swing pad is shorter now, so a pad kept in the lower half is held by its bottom edge (v[2]). Spots saved with the old tall pad (265 px): near the bottom on a computer = back to the normal spot. */
    if(v && v[2]==null && kind==='swing' && window.__derbyOn){ const b=v[1]+265/innerHeight, K='sbXY_keyOv_'+kind; if(b>0.65 && !document.documentElement.classList.contains('phoneUI')) v=null; else v[2]=Math.min(1,b);
      try{ for(const q of ['L','R']) if(v) localStorage.setItem(spk(K+q),JSON.stringify(v)); else localStorage.removeItem(spk(K+q)); }catch(e){} }
    el.__ph=el.offsetHeight;
    if(v){ el.style.left=Math.round(Math.max(0,Math.min(innerWidth-(el.offsetWidth||220),v[0]*innerWidth)))+'px'; el.style.top=Math.round(v[2]>0.5?Math.max(0,v[2]*innerHeight-el.offsetHeight):v[1]*innerHeight)+'px'; }
    else { const r=document.getElementById('stage').getBoundingClientRect(), w=el.offsetWidth||220, h=el.offsetHeight||200;
      const x=(sd==='R'&&kind!=='swing')?r.right-w-Math.max(10,r.width*0.025):r.left+Math.max(10,r.width*0.025);
      const UL=kind==='swing'&&!window.__PURE&&!document.documentElement.classList.contains('phoneUI');   /* padul 2026-12-28 (DW: "On computers lets default this to the upper left and it disappears when full field"): under the PITCH line */
      const y=UL?r.top+46:kind==='swing'?Math.max(r.top+8,Math.min(r.bottom,innerHeight)-h-10):Math.max(r.top+8,Math.min(innerHeight-h-8, r.top+r.height*0.52-h/2));   /* layout 2026-12-10: swing buttons lower left (DW) */
      let yy=document.documentElement.classList.contains('kUp')?r.bottom+14:y; for(const id of ['derbyHud','bpHud','psbPanel','drillPanel'].concat(UL?['nswBox']:[])){ const o=document.getElementById(id); if(!o) continue; const q=o.getBoundingClientRect(); if(!q.width) continue;   /* stay clear of the stat boxes */
        if(x<q.right && x+w>q.left && yy<q.bottom && yy+h>q.top){ yy=(q.top-h-8>=r.top+4)?q.top-h-8:q.bottom+8; } }
      let xx=x; if(kind==='swing' && window.__PURE && !document.documentElement.classList.contains('phoneUI')){   /* sides 2026-12-22 (DW): Perfect Swing: the pad sits right above the Home Run Derby box and moves with it when that box shrinks */
        const o=document.getElementById('derbyHud'), q=o&&o.getBoundingClientRect(); if(q&&q.width){ xx=Math.min(q.left,innerWidth-w-8); yy=q.top-h-8; if(yy<r.top+4){ yy=q.bottom+8; if(yy+h>innerHeight-4){ xx=Math.max(8,q.left-w-8); yy=Math.min(q.bottom,innerHeight-8)-h; } } }
        else { xx=Math.min(r.right,innerWidth)-w-14; yy=Math.min(r.bottom,innerHeight)-h-10; } }
      el.style.left=Math.round(xx)+'px'; el.style.top=Math.round(Math.max(0,yy))+'px'; }
    side=sd; }
  addEventListener('resize',()=>{ try{ if(el&&el.isConnected&&!dr) place(); }catch(e){} });   /* keepspot 2026-12-26 */
  function tick(){ try{ const k=mode();
      if(!k){ if(el){ el.remove(); el=null; kind=''; } return; }
      if(k!==kind || !el || !el.isConnected || (el.__split||0)!==split(k)) build(k);
      { const R0=document.documentElement, on=el.__split===1; if(R0.classList.contains('kSide')!==on) R0.classList.toggle('kSide',on); }   /* keysdown: Side buttons sit low, so the boxes beside them step aside */
      const sd=hand()>0?'L':'R'; if(sd!==side || (!dr && el.offsetHeight && el.offsetHeight!==el.__ph) || (!dr && !localStorage.getItem(spk(KY()+kind+sd)))) place();
      if(el.__split===1){ const L=el.querySelector('.kL'), Rk=el.querySelector('.kR'); if(L&&Rk){ const t=Math.round(L.getBoundingClientRect().top)+'px'; if(Rk.style.top!==t){ Rk.style.top=t; Rk.style.bottom='auto'; } } }   /* thumbkeys: the right column starts level with the left one */
      for(const bt of el.querySelectorAll('button')){ if(bt.__fixed) continue; const o=bt.__src||bt.__lab; if(!o) continue; const h=o.innerHTML; if(bt.__h!==h){ bt.__h=h; bt.innerHTML=h; } }
      const stg=document.getElementById('stage'); el.style.display=(document.querySelector('.intro,.playball,#teamPick') || window.__homeHold)?'none':'';
      const pc=document.getElementById('psbCount'); if(pc && typeof S!=='undefined'){ const t='Count '+CB()+'-'+CS()+' · '+(S.outs|0)+' out'+((S.outs|0)===1?'':'s'); if(pc.textContent!==t) pc.textContent=t; }
    }catch(e){} }
  __every(tick,300); addEventListener('resize',()=>{ side=''; }); })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #88]",e); }
/* ==== v518 script 89: psbfix 2026-12-04 ==== */
try{
/* psbfix 2026-12-04 */
(function(){ if(!window.__psbOn) return; const MAP={KeyQ:4,KeyW:5,KeyE:6,KeyA:1,KeyS:2,KeyD:3,KeyZ:7,KeyX:8,KeyC:9,KeyF:10,Numpad7:4,Numpad8:5,Numpad9:6,Numpad4:1,Numpad5:2,Numpad6:3,Numpad1:7,Numpad2:8,Numpad3:9,Numpad0:10};   /* kppitch 2026-12-29: letters or keypad */
  const why=()=>{ const r=[]; try{ if(!PB.ok) r.push('park still loading'); if(window.__paused) r.push('game paused (press Space)'); if(S.pitchInFlight) r.push('pitch in flight'); if(S.playing) r.push('hit view open'); if(window.__playLive) r.push('play still live'); if(gameFinal()) r.push('game over'); if(document.querySelector('.intro,.playball,#teamPick')) r.push('start screen open'); }catch(e){ r.push(String(e&&e.message||e)); } return r; };
  const say=t=>{ let d=document.getElementById('psbWhy'); const p=document.getElementById('psbPanel'); if(!p) return; if(!d||!p.contains(d)){ d=document.createElement('div'); d.id='psbWhy'; d.style.cssText='margin-top:5px;color:#ffd24a;font-size:12px'; p.appendChild(d); } d.textContent=t; d.style.display=t?'':'none'; };
  let quiet=0;
  __every(()=>{ try{
      /* a play or hit view hanging on with no ball in the air for 3 s: let the next pitch go */
      if(!S.pitchInFlight && (typeof ball==='undefined'||!ball) && (S.playing||window.__playLive)){ if(++quiet>10){ try{ if(S.playing){ const fv=document.getElementById('field3d'); if(fv) fv.classList.remove('show'); S.playing=false; } window.__playLive=false; }catch(e){} quiet=0; } } else quiet=0;
    }catch(e){} },300);
  addEventListener('keydown',e=>{ const z=MAP[e.code]; if(!z || e.ctrlKey||e.altKey||e.metaKey) return; const t=e.target; if(t && (/^(INPUT|TEXTAREA)$/.test(t.tagName)||t.isContentEditable)) return;
    if(t && t.tagName==='SELECT'){ try{ t.blur(); }catch(_){} }
    e.preventDefault(); e.stopImmediatePropagation();
    try{ if(!S.pitchInFlight && !S.playing && !window.__playLive) selectTarget(z); }catch(err){ console.error('psb key',err); }
    setTimeout(()=>{ try{ if(!S.pitchInFlight && !(typeof ball!=='undefined'&&ball)){ const r=why(); say(r.length?'Pitch not thrown: '+r.join(', '):'Pitch not thrown (no reason found), please send DW a screenshot'); } else say(''); }catch(_){} },250); },true);
})();

}catch(e){ console.error("[js/sandbox-derby-ui.js #89]",e); }
/* ==== v518 script 90: wastenear 2026-12-04: a waste pitch is never a strike ==== */
try{
/* wastenear 2026-12-04: a waste pitch is never a strike */
/* folded into the fold3 pitch layer (count00 script below) */

}catch(e){ console.error("[js/sandbox-derby-ui.js #90]",e); }
/* ==== v518 script 91: wastelook 2026-12-05: a good pitcher's waste looks closer, but every waste is clearly a ball ==== */
try{
/* wastelook 2026-12-05: a good pitcher's waste looks closer, but every waste is clearly a ball */
/* folded into the fold3 pitch layer (count00 script below) */

}catch(e){ console.error("[js/sandbox-derby-ui.js #91]",e); }
/* ==== v518 script 92: pitsize 2026-12-04 ==== */
try{
/* pitsize 2026-12-04 */
(function(){ const C=new Map();
  /* pitsize2 2026-12-25 (DW: "make sure they are the right size on the mound"): a filmed pitcher is scaled by [his standing height in his own pictures (px, helmet to sole), his real height in inches
     from the player sheet; 72 where the sheet has none], the same in width and height, because the film already has his real build. The old rule read the tallest frame, so a raised arm made a man too
     small (Jeremy Fry, Clark) and a crouch made him too big (Pacheco). Mucciarelli and Purcell keep the old rule (DW approved their size).
     2026-12-26 (DW: "Dawe as a pitcher doesn't seem big enough", "Is therkildsen pitcher big enough, he is a big guy"): Dawe 75 -> 80, so he looks 6'3" in his set stance with a helmet on (he never stands straight in his film);
     Therkildsen 72 -> 79: DW says he is 6'6" 255; 79 makes his tallest frame 6'6" plus the helmet, the same rule as Dawe. Faron Fry 75 -> 78 (DW: "might be a little short?"), 6'3" by that rule. Corey Miller 72 -> 78: he told DW 6'2" 210. Josh Miron 70 -> 75 (DW: "needs to be bigger he is 6' 1"). */
  const REAL={p09_C0121:[324,72],p32_C1207:[320,78],p48_C2622:[342,70],p36_C1396:[334,67],p39_C1662:[324,72],p35_C1366:[357,70],p34_C1323:[339,78],miron:[322,75],p37_C1408:[325,74],p27_C0970:[342,79],p20_C0612:[316,78],p43_C2230:[325,72],p18_C0547:[324,72],p17_C0522:[350,71],p28_C0993:[352,72],p22_C0739:[324,72],p44_C2237:[328,70],p38_C1465:[345,70],p16_C0397:[338,70],p12_C0184:[329,69],p30_C1165:[314,71],p14_C0194:[345,69],p49_C2957:[360,80]};
  window.__pitK=function(clip,fr){ try{ const rs=clip&&REAL[clip.id]; if(rs){ const k=rs[1]*0.97/12*PITCHER_SPRITE_PX_PER_FT/rs[0]; return [k,k]; } const t=fldTeam(), n=rpName(t)||''; const id=(clip&&clip.id)||'gen', key=n+'|'+id; if(C.has(key)) return C.get(key);
      const F=fr||(clip&&clip.fr)||(typeof META!=='undefined'&&META.pitcher); if(!F||!F.length) return [1,1];
      let p=null; for(const T of TEAMS.concat([{all:window.__GUESTS||[]}])){ p=(T.all||T.lineup||[]).find(x=>x.name===n); if(p) break; }
      const z=window.__pbSize?window.__pbSize(p||{name:n}):{h:72,w:205}, h=z.h||72, w=z.w||Math.round(205*Math.pow(h/72,2));
      const tallIn=((clip&&clip.hh)||Math.max(...F.map(f=>f[3])))/PITCHER_SPRITE_PX_PER_FT*12, ky=Math.max(0.8,Math.min(1.45,(h*0.97)/tallIn));
      const kx=ky*Math.max(0.92,Math.min(1.12,Math.sqrt(w/(205*Math.pow(h/72,2)))));
      const r=[kx,ky]; C.set(key,r); return r; }catch(e){ return [1,1]; } };
})();

}catch(e){ console.error("[js/sandbox-derby-ui.js #92]",e); }
/* ==== v518 script 93: psbhud 2026-12-04 ==== */
try{
/* psbhud 2026-12-04 */
(function(){ if(!window.__psbOn) return; let el=null;
  __every(()=>{ try{ const st=document.getElementById('stage'); if(!st || typeof S==='undefined') return;
      if(!el){ el=document.createElement('div'); el.id='psbBig'; el.style.cssText='position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:31;pointer-events:none;display:flex;gap:18px;padding:6px 18px;border-radius:10px;background:rgba(6,10,18,.45);border:1px solid rgba(255,255,255,.25);color:#fff;font:800 26px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.06em;text-shadow:0 2px 4px #000'; st.appendChild(el); }
      const h='<span>BALLS <b style="color:#5b97ff">'+CB()+'</b></span><span>STRIKES <b style="color:#ff5a63">'+CS()+'</b></span><span>OUTS <b style="color:#ffd24a">'+(S.outs|0)+'</b></span>';
      if(el.__h!==h){ el.__h=h; el.innerHTML=h; }
      const p=document.getElementById('psbPanel'); if(p){ const r=p.getBoundingClientRect(); let x=r.left, y=r.top; const mx=innerWidth-r.width, my=innerHeight-Math.min(r.height,innerHeight);
        if(x<0||x>mx||y<0||y>my){ x=Math.max(0,Math.min(mx,x)); y=Math.max(0,Math.min(my,y)); p.style.left=x+'px'; p.style.top=y+'px'; p.style.right='auto'; p.style.transform='none'; } }
    }catch(e){} },300); })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #93]",e); }
/* ==== v518 script 94: count00 2026-12-04: strike zone by class, Accuracy slider gone ==== */
try{
/* count00 2026-12-04: strike zone by class, Accuracy slider gone */
(function(){ const grp=v=>{ try{ let i=0,d=1e9; TIERS.forEach((t,k)=>{ const q=Math.abs(TIER_VALUE[t]-v); if(q<d){ d=q; i=k; } }); return String(TIERS[i]).replace(/[+-]$/,''); }catch(e){ return ''; } };
  const G=()=>{ try{ const L=[]; for(const t of TIERS){ const g=String(t).replace(/[+-]$/,''); if(!L.includes(g)) L.push(g); } return L; }catch(e){ return []; } };
  /* eyectl 2026-12-04 */ window.__zoneTouch=function(){ let pg=-1, bg=-1; try{ pg=S.tierIdx|0; const b=curBatter(); bg=tierOf(b.eye!=null?b.eye:b.bat); }catch(e){}   /* lower index = better level */ if(pg<0||bg<0) return (S.strikes|0)<=1;
    if(pg<bg) return true;   /* higher-class pitcher vs lower batter: touching counts on both strikes */
    if(pg>bg) return false;  /* higher-class batter: fully in for both */
    return (S.strikes|0)<=1; };  /* same class: touching counts on the 1st strike only */
  /* fold3 2026-12-14: one layer for wastenear + wastelook + count00 (same order, same random draws) */
  const _rp=resolvePitch; resolvePitch=function(t,controlValue,accuracy,experience,batterValue){
    if(t===10){ let r=null; for(let i=0;i<40;i++){ r=_rp.apply(this,arguments); if(!r.isStrike) break; }   /* wastenear: never a strike */
      /* wastelook: a good pitcher's waste looks closer, every waste clearly a ball */
    const q=Math.max(0,Math.min(1,((controlValue==null?65:controlValue)-1)/98)), w=1-q, R=Math.random, side=R()<0.5?-1:1;
    const kinds=['wide','wide','deep','short','high','flat'], k=kinds[Math.floor(R()*kinds.length)];
    let rise=5.0+(R()-0.5)*1.4, off=-ZONE_CENTER_X_IN+(R()-0.5)*6, depth=PLATE_BACK_IN+ZONE_DEEP_IN/2+(R()-0.5)*10, mph=25+R()*2;
    if(k==='wide')  off=-ZONE_CENTER_X_IN+side*(ZONE_HALF_W_IN+3+w*12+R()*(2+5*w));          /* Elite+ 3-5 in off the plate's reach, Rec- 15-22 in */
    if(k==='deep')  depth=PLATE_BACK_IN+ZONE_DEEP_IN+5+w*18+R()*(3+6*w);                    /* past the back of the mat */
    if(k==='short') depth=-(4+w*16+R()*(3+6*w));                                             /* lands in front of the plate */
    if(k==='high'){ rise=(STRIKE_MAX_APEX_FT+0.5+w*2+R()*(0.4+0.8*w))-RELEASE_HEIGHT_FT; mph=22+R()*2; }   /* apex 10.5 ft up to about 13 ft */
    if(k==='flat'){ rise=(STRIKE_MIN_APEX_FT-0.6-w*1.6-R()*(0.3+0.6*w))-RELEASE_HEIGHT_FT; mph=29+w*3+R()*1.5; }   /* too flat and fast */
    let tries=0; const strikeish=()=>Math.abs(zoneU(off,depth))<=1.15 && depth>rearEdgeIn(off)-3 && depth<=PLATE_BACK_IN+ZONE_DEEP_IN+3 && RELEASE_HEIGHT_FT+rise>=STRIKE_MIN_APEX_FT-0.4 && RELEASE_HEIGHT_FT+rise<=STRIKE_MAX_APEX_FT+0.4;
    while(strikeish() && tries++<4) off+=side*3;   /* safety: never near a strike */
    r.rise=rise; r.peakHeight=RELEASE_HEIGHT_FT+rise; r.offsetIn=off; r.depthIn=Math.max(-24,Math.min(60,depth)); r.mph=mph;
    r.hitPlate=Math.abs(off)<=8.5 && r.depthIn>=0 && r.depthIn<=rearEdgeIn(off); r.isStrike=false; r.wasteKind=k;
      return r; }
    const r=_rp.apply(this,arguments);
    try{ if(t!==10 && !r.isStrike && !r.hitPlate && r.peakHeight>=STRIKE_MIN_APEX_FT && r.peakHeight<=STRIKE_MAX_APEX_FT && window.__zoneTouch(controlValue,batterValue==null?controlValue:batterValue)){
        const u=Math.abs(zoneU(r.offsetIn,r.depthIn)), crossed=r.depthIn>rearEdgeIn(r.offsetIn), deepOK=r.depthIn<=PLATE_BACK_IN+ZONE_DEEP_IN+1.9;
        if(u<=1+1.9/ZONE_HALF_W_IN && crossed && deepOK){ r.isStrike=true; r.touch=true; } } }catch(e){}
    return r; };
  const hide=()=>{ const a=document.getElementById('accRange'); if(!a) return setTimeout(hide,500); const row=a.closest('.rate')||a.parentElement; if(row) row.style.display='none'; }; hide(); })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #94]",e); }
/* ==== v518 script 95: psbpick 2026-12-04 ==== */
try{
/* psbpick 2026-12-04 */
(function(){ if(!window.__psbOn) return; let box=null; const OV={c:null,e:null};
  const sel=(id,label,opts,val)=>'<label style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px">'+label+' <select id="'+id+'" style="max-width:150px;font:500 12px Inter,system-ui;background:#0c1422;color:#eef3f1;border:1px solid #2c5fb8;border-radius:5px;padding:2px">'+opts.map(o=>'<option value="'+o[0]+'"'+(String(o[0])===String(val)?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>';
  function build(){ const W=[...windSelect.options].map(o=>[o.value,o.textContent]); const M=[]; for(let m=0;m<=20;m+=2) M.push([m,m+' mph']);
    const pn=(window.__psbP||localStorage.getItem('sbPsbPitcher')||''); const PS=Object.keys(window.__RP||{}).sort().map(n=>[n,n]);
    const T=[['','From his card']].concat(TIERS.map(t=>[t,t]));
    box=document.createElement('div'); box.id='psbPick'; box.style.cssText='margin-top:7px;border-top:1px solid #24364a;padding-top:5px;font-size:12px';
    box.innerHTML='<div style="font:800 13px Barlow Condensed,system-ui,sans-serif;letter-spacing:.08em;color:#9fc3e8">SANDBOX SETTINGS</div>'
      +sel('pkWind','Wind',W,windSelect.value)+sel('pkMph','Wind speed',M,Math.round(windRange.value/2)*2)+sel('pkPit','Pitcher',PS,pn)
      +sel('pkCtl','Control',T,OV.c||'')+sel('pkExp','Experience',T,OV.e||'')+'<div style="opacity:.7;margin-top:3px">Rating changes last for this session only.</div>';
    for(const ev of ['keydown','keyup']) box.addEventListener(ev,e=>e.stopPropagation());
    box.addEventListener('change',e=>{ const t=e.target; try{
      if(t.id==='pkWind'){ windSelect.value=t.value; applyWind(); }
      if(t.id==='pkMph'){ windRange.value=t.value; if(windSelect.value==='city'||windSelect.value==='calm'){ windSelect.value='lr'; box.querySelector('#pkWind').value='lr'; } applyWind(); }
      if(t.id==='pkPit'){ window.__psbP=t.value; try{ localStorage.setItem('sbPsbPitcher',t.value); }catch(_){} for(const tm of TEAMS.slice(0,2)) RPX.sel[tm.name]=t.value; RPX.last={}; rpWarm(); OV.c=null; OV.e=null; box.querySelector('#pkCtl').value=''; box.querySelector('#pkExp').value=''; applySides(); try{ renderCount(); }catch(_){} }
      if(t.id==='pkCtl'){ OV.c=t.value||null; if(!OV.c) applySides(); }
      if(t.id==='pkExp'){ OV.e=t.value||null; if(!OV.e) applySides(); }
      apply(); }catch(err){ console.error('psbpick',err); } t.blur(); });
    return box; }
  function apply(){ try{ if(OV.c){ const v=TIER_VALUE[OV.c]; if(S.control!==v){ tierSelect.value=TIERS.indexOf(OV.c); updateControlDisplay(); S.accuracy=v; } }
      if(OV.e){ const v=TIER_VALUE[OV.e]; if(S.experience!==v){ S.experience=v; } } }catch(e){} }
  __every(()=>{ try{ const p=document.getElementById('psbPanel'); if(!p) return; if(!box) build(); if(!p.contains(box)){ const btns=p.querySelector('#psbReset'); const row=btns&&btns.parentElement; if(row) p.insertBefore(box,row); else p.appendChild(box); }
      const ws=box.querySelector('#pkWind'); if(ws && document.activeElement!==ws && ws.value!==windSelect.value) ws.value=windSelect.value;
      apply(); }catch(e){} },300);
})();

}catch(e){ console.error("[js/sandbox-derby-ui.js #95]",e); }
/* ==== v518 script 96: wind13 2026-12-08 ==== */
try{
/* wind13 2026-12-08 */ window.__rndWindMph=function(){ const r=Math.random(), b=r<0.4?0:r<0.7?1:r<0.9?2:3; return b===0?Math.floor(Math.random()*6):5*b+1+Math.floor(Math.random()*5); };
}catch(e){ console.error("[js/sandbox-derby-ui.js #96]",e); }
/* ==== v518 script 97: ballhide 2026-12-09 ==== */
try{
/* ballhide 2026-12-09 */ (function(){ var HIDE=67, AFTER=40;
 function inst(){ if(typeof batterCell!=='function'||typeof drawBall!=='function'||typeof drawBallShadow!=='function'){ setTimeout(inst,50); return; }
  var key=null, vc=null;
  var _bc=batterCell; batterCell=function(now){
    if(batterMode==='swing' && key!==batterSwingStart){ key=batterSwingStart; vc=null; try{ var miss=false; try{ miss=!!wayOff(pendingResult); }catch(e){} if(!miss && ball && !ball.done) vc=batterSwingStart+SWING_CONTACT_MS-(typeof swingEarly==='number'?swingEarly:0); }catch(e){} }
    return _bc(now); };
  function hide(){ if(vc==null) return false; var n=performance.now(); return n>=vc-HIDE && n<vc+AFTER; }
  var _db=drawBall; drawBall=function(){ try{ if((window.__steerP===1||window.__steerP===2) && hide()) return; }catch(e){} return _db.apply(this,arguments); };
  var _ds=drawBallShadow; drawBallShadow=function(){ try{ if(hide()) return; }catch(e){} return _ds.apply(this,arguments); };
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',inst); else inst(); })();
}catch(e){ console.error("[js/sandbox-derby-ui.js #97]",e); }
/* ==== v518 script 98: photosx 2026-12-04 ==== */
try{
/* photosx 2026-12-04 */
/* lazy2 2026-12-14: one small file per player, loaded when he comes up (window.__photoNeed), not all 2.6 MB at start */
(function(){ const asked={};
  window.__photoGot=function(name,main,xs){ try{ if(main && !PHOTOS_BUILTIN[name]) PHOTOS_BUILTIN[name]=main; if(xs && xs.length) (window.__PHOTOS_XX=window.__PHOTOS_XX||{})[name]=xs; try{ lastCardName=null; sendCard(); }catch(e){} }catch(e){ console.warn('photos',e); } };
  window.__photoNeed=function(name){ try{ const I=window.__PHOTO_IDX||{}, slug=I[name]; if(!slug || asked[name]) return; asked[name]=1; const p='players/photos/'+slug+'.js';
    const s=document.createElement('script'); s.src=(window.__PARKS_BASE||'')+p+window.__AV(p); s.async=true; s.onerror=()=>console.warn('board photo missing: '+p); document.head.appendChild(s); }catch(e){} };
})();

}catch(e){ console.error("[js/sandbox-derby-ui.js #98]",e); }
/* ==== v518 script 99: strikepct 2026-12-04 ==== */
try{
/* strikepct 2026-12-04 */
(function(){ if(!window.__psbOn) return; const P={}; let at=0;
  function calc(){ const keep={d:PITCH_WIND.depth,s:PITCH_WIND.side,wx:PITCH_WIND.wx,ed:window.__edgeDepth};
    for(let z=1;z<=10;z++){ if(window.__strikeT && z<10){ P[z]=Math.round(100*window.__strikeT(z,S.control)); continue; } let k=0; const N=500; for(let i=0;i<N;i++){ try{ if(resolvePitch(z,S.control,S.accuracy,S.experience,S.batter).isStrike) k++; }catch(e){} } P[z]=Math.round(100*k/N); }
    PITCH_WIND.depth=keep.d; PITCH_WIND.side=keep.s; PITCH_WIND.wx=keep.wx; window.__edgeDepth=keep.ed; }
  __every(()=>{ try{ const ov=document.getElementById('keyOv'); if(!ov) return;
      if(!S.pitchInFlight && !ball && performance.now()-at>2000){ at=performance.now(); calc(); }
      for(const bt of ov.querySelectorAll('button')){ const z=bt.__src&&Number(bt.__src.dataset.z); if(!z||P[z]==null) continue; let sp=bt.querySelector('.kp');
        if(!sp){ sp=document.createElement('span'); sp.className='kp'; sp.style.cssText='display:block;font:800 13px "Barlow Condensed",system-ui,sans-serif;color:#ffd24a;margin-top:2px'; bt.appendChild(sp); }
        const t=P[z]+'% strike'; if(sp.textContent!==t) sp.textContent=t; } }catch(e){} },300); })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #99]",e); }
/* ==== v518 script 100: strikecal 2026-12-04 tables ==== */
try{
/* strikecal 2026-12-04 tables */
window.__PSC={"ks": [0.026, 0.08, 0.12, 0.147, 0.171, 0.209, 0.243, 0.283, 0.297, 0.321, 0.335, 0.357, 0.364, 0.378, 0.388, 0.396, 0.407, 0.415, 0.426, 0.43, 0.439, 0.443, 0.453, 0.456, 0.464, 0.463, 0.466, 0.466, 0.469, 0.471], "cw": [0.296, 0.298, 0.304, 0.318, 0.314, 0.317, 0.306, 0.308, 0.294, 0.304, 0.323, 0.345, 0.347, 0.355, 0.357, 0.366, 0.372, 0.376, 0.388, 0.38, 0.411, 0.392, 0.433, 0.462, 0.511, 0.47, 0.517, 0.562, 0.65, 0.633], "g": [0.598, 0.6, 0.6, 0.608, 0.58, 0.545, 0.513, 0.521, 0.537, 0.537, 0.537, 0.541, 0.557, 0.568, 0.576, 0.584, 0.592, 0.608, 0.623, 0.635, 0.639, 0.662, 0.666, 0.67, 0.662, 0.713, 0.713, 0.732, 0.724, 0.762]};
(function(){ const idx=v=>{ let i=0,d=1e9; TIERS.forEach((t,k)=>{ const q=Math.abs(TIER_VALUE[t]-v); if(q<d){ d=q; i=k; } }); return i; };
  window.__pscK=v=>{ const T=window.__PSC; return T&&T.ks?T.ks[idx(v)]:1; }; window.__pscW=v=>{ const T=window.__PSC; return T&&T.cw?T.cw[idx(v)]:0.4; }; window.__pscG=v=>{ const T=window.__PSC; return T&&T.g?T.g[idx(v)]:0; }; })();

}catch(e){ console.error("[js/sandbox-derby-ui.js #100]",e); }
/* ==== v518 script 101: DW 2026-12-04: game controller support. Each button presses one of the game's own keys. ==== */
try{
/* DW 2026-12-04: game controller support. Each button presses one of the game's own keys. */
(function(){ if(window.__gamepadOn) return; window.__gamepadOn=true;
  const KC={W:'KeyW',A:'KeyA',S:'KeyS',D:'KeyD',X:'KeyX',Q:'KeyQ',E:'KeyE',Z:'KeyZ',C:'KeyC',F:'KeyF',K:'KeyK',' ':'Space',Enter:'Enter',
            ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight'};
  const code=k=>KC[k]||(/^\d$/.test(k)?'Digit'+k:k), keyOf=k=>/^[A-Z]$/.test(k)?k.toLowerCase():k;
  function send(type,k){ const t=document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)?document.activeElement:(document.body||document);
    t.dispatchEvent(new KeyboardEvent(type,{key:keyOf(k), code:code(k), bubbles:true, cancelable:true})); }
  const tap=k=>{ send('keydown',k); send('keyup',k); }, held={};
  function hold(k,on){ if(!!held[k]===on) return; held[k]=on; send(on?'keydown':'keyup',k); }
  const SWING={0:'0',1:'8',2:'2',3:'5',4:'4',5:'6',6:'3'};   /* key4cut: LB = Cut/Backspin Power, now key 4 */   /* key8 2026-12-17: B = Middle power, now key 8 */   /* A B X Y LB RB LT */
  /* padderby 2026-12-18 (DW: "Do we need to change buttons for the controller?"): the derby has no line drive (0) or pull/push for hit (6),
     so there A = Power to LF (7) and RB = Power to RF (9); everything else stays */
  const SWING_DB={0:'5',1:'9',2:'7',3:'8',4:'4',5:'4'};   /* padmap2 2026-12-21 (DW OK): the four buttons sit like the field: X left, Y middle, B right, A gap; LB or RB cut. Hit a hole and Keep it in are gone in the derby */
  const THROW={0:'X',1:'D',2:'A',3:'W',4:'S'};               /* A=home B=1st X=3rd Y=2nd LB=pitcher (a diamond) */
  let toast=null;
  function say(t){ try{ if(toast) toast.remove(); toast=document.createElement('div'); toast.textContent=t;
    toast.style.cssText='position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:99998;background:rgba(10,20,38,.92);color:#fff;border:2px solid #2f6fe4;border-radius:10px;padding:8px 18px;font:600 16px Inter,system-ui,sans-serif;pointer-events:none';
    document.body.appendChild(toast); const me=toast; setTimeout(()=>me.remove(),3500); }catch(e){} }
  addEventListener('gamepadconnected',e=>say('Controller connected: press Start for the menus'));
  addEventListener('gamepaddisconnected',()=>say('Controller disconnected'));
  /* padnav 2026-12-21: js/padnav.js reads the controller every 4 ms and gives the moment of the press, so swings are timed to the press, not the picture frame */
  function read(P){ const b=P.b, down=P.down, ax=P.ax, ay=P.ay, up=b[12]||ay<-0.5, dn=b[13]||ay>0.5, lf=b[14]||ax<-0.5, rt=b[15]||ax>0.5; window.__pressTs=P.at; try{ act(down,up,dn,lf,rt); } finally{ window.__pressTs=0; } }
  function act(down,up,dn,lf,rt){
    if(down(9)) tap(' ');
    if(window.__derbyOn){ if(down(8)) tap('S'); if(down(11)) tap('K'); } else if(down(8)) tap('K');   /* padmap2: Back = scores and standings in the derby; the key list moves to a right stick press */
    if(document.getElementById('cpView')){ if(down(0)||down(1)) tap('Enter'); return; }   /* the bracket view: A or B closes it */
    if(window.__playLive){   /* a play is on: throws and running */
      for(const i in THROW) if(down(+i)) tap(THROW[i]);
      hold('ArrowUp',up && !dn); hold('ArrowDown',dn && !up);
      hold('ArrowLeft',lf && !rt); hold('ArrowRight',rt && !lf); return; }
    ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].forEach(k=>hold(k,false));
    const SW=window.__derbyOn?SWING_DB:SWING; for(const i in SW) if(down(+i)){ tap(SW[i]); padUse(true); }
    if(down(7)&&!window.__derbyOn){ const row=up?0:dn?2:1, col=lf?0:rt?2:1; tap([['Q','W','E'],['A','S','D'],['Z','X','C']][row][col]); }   /* aim + RT = pitch */
    if(down(11)&&!window.__derbyOn) tap('F'); }
  /* the button map and the SWING keypad share the bottom left: the keypad steps aside once he swings with the controller, and is back with the first mouse move, key or touch */
  let padU=false; function padUse(on){ if(padU===on) return; padU=on; document.documentElement.classList.toggle('padUse',on); }
  { const st=document.createElement('style'); st.textContent='html.padUse #keyOv{visibility:hidden!important}'; document.head.appendChild(st); }
  ['mousemove','pointerdown','keydown'].forEach(t=>addEventListener(t,e=>{ if(padU && e.isTrusted) padUse(false); },true));
  if(window.__pad) window.__pad.on(read);
  /* padmap 2026-12-18 (DW: "do the controller players get a button map on the screen like the keypad does?"): while a controller is connected,
     a small button map shows bottom left with what each button swings right now (derby or game, righty or lefty names) */
  const BTN=['A','B','X','Y','LB','RB','LT'], ORD=[2,3,1,0,4], COL={A:'#3fb950',B:'#e5534b',X:'#4f8cff',Y:'#e3b341'};
  const nameOf=k=>{ try{ for(const v of Object.values(SWINGS)) if(String(v.key)===String(k)) return v.name; }catch(e){} return 'key '+k; };
  let last='';
  __every(()=>{ try{ let g=null; try{ g=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean)[0]:null; }catch(e){}
      if(window.__padTest) g=g||{};
      let el=document.getElementById('padMap'); const fv=document.querySelector('#field3d.show'), show=!!g && !fv && !window.__playLive;
      if(!show){ if(el) el.style.display='none'; return; }
      const DBY=!!window.__derbyOn, SW=DBY?SWING_DB:SWING, rows=(DBY?ORD:BTN.map((b,i)=>i)).map(i=>'<div><b style="background:'+(COL[BTN[i]]||'#2a3442')+'">'+(DBY&&i===4?'LB / RB':BTN[i])+'</b>'+(DBY&&i===2?'Left field: ':DBY&&i===1?'Right field: ':'')+nameOf(SW[i])+'</div>').join('')
        +(window.__derbyOn?'':'<div><b>RT</b>Pitch (aim with the stick)</div>')+'<div class="pmF">'+(DBY?'Start = pause + menus · Back = scores':'Start = pause + menus · Back = all keys')+'</div>';
      if(!el){ el=document.createElement('div'); el.id='padMap'; el.style.cssText='position:fixed;left:10px;bottom:10px;z-index:60;background:rgba(8,14,24,.86);border:1px solid #3b4a5e;border-radius:10px;padding:7px 10px;color:#fff;font:600 13px Inter,system-ui,sans-serif;pointer-events:none;line-height:1.5';
        const st=document.createElement('style'); st.textContent='#padMap b{display:inline-block;min-width:26px;margin-right:7px;padding:0 4px;border-radius:9px;text-align:center;color:#fff;font-weight:800;font-size:12px}#padMap .pmF{color:#9fb0c4;font-size:11px;margin-top:3px}#padMap .pmT{color:#ffd24a;font-size:12px;margin-bottom:2px}'; document.head.appendChild(st); document.body.appendChild(el); }
      const h='<div class="pmT">🎮 CONTROLLER</div>'+rows; if(h!==last){ last=h; el.innerHTML=h; } el.style.display='block'; }catch(e){} },500);
})();
}catch(e){ console.error("[js/sandbox-derby-ui.js #101]",e); }
/* ==== v518 script 102: hilopct 2026-12-05: high/low keys hit a set strike % by Control level and wind speed ==== */
try{
/* hilopct 2026-12-05: high/low keys hit a set strike % by Control level and wind speed */
(function(){ const _rp=resolvePitch;
  /* fold3 2026-12-14: the high/low re-roll layer was removed. It only ran without window.__strikeT, and windtable always sets it. */
})();
}catch(e){ console.error("[js/sandbox-derby-ui.js #102]",e); }
/* ==== v518 script 103: windtable 2026-12-05: strike % by key, Control level and wind (DW's numbers), physics re-thrown to match ==== */
try{
/* windtable 2026-12-05: strike % by key, Control level and wind (DW's numbers), physics re-thrown to match */
(function(){ const _rp=resolvePitch, SIDE={1:-1,4:-1,7:-1,2:0,5:0,8:0,3:1,6:1,9:1};
  window.__strikeT=function(z, controlValue){ const ti=(typeof tierOf==='function')?tierOf(controlValue==null?65:controlValue):0, q=ti/29;
    const windy=typeof windSelect!=='undefined'&&windSelect.value!=='calm'&&typeof F3D!=='undefined'&&F3D.mph, m=windy?F3D.mph:0, wd=windy?(F3D.dir||0)*Math.PI/180:0;
    const cross=m*Math.sin(wd), cf=Math.abs(cross)/20, af=Math.abs(m*Math.cos(wd))/20, sd=SIDE[z]||0, dirn=Math.sign(cross);
    const role = sd===0 ? 'mid' : (dirn===0 ? 'none' : (dirn===sd ? 'away' : 'into'));
    const awayF=Math.max(0,1-cf*(0.667+0.268*q));
    if(ZONE_ROW[z]==='high'||ZONE_ROW[z]==='low'){ const base=0.30-0.005*ti; let p=base-0.005*m; if(role==='away') p=Math.min(p, base*awayF); return Math.max(0,p); }
    const base = z===2 ? 0.86-0.36*q : 0.87-0.47*q;
    const cx = role==='away' ? awayF : role==='mid' ? Math.max(0,1-cf*(0.30+0.26*q)) : role==='into' ? Math.max(0,1-cf*(0.30+0.08*q)) : 1;
    const al = Math.max(0, 1-af*(z===2?0.40:0.54));
    return Math.max(0, base*cx*al); };
  resolvePitch=function(t, controlValue){ if(!(t>=1&&t<=9)) return _rp.apply(this,arguments);
    const want=Math.random()<window.__strikeT(t,controlValue); let r=null;
    const clean=x=>!!x.isStrike&&!x.touch;   /* eyeback 2026-12-05: table = clean strikes; a touching pitch is called by Eye vs Control */
    const ST=window.__rpStats||(window.__rpStats={n:0,tries:0,noBall:0,noStrike:0,noStrikeCalm:0}); ST.n++;   /* derbypit 2026-12-06 */
    for(let i=0;i<60;i++){ r=_rp.apply(this,arguments); ST.tries++; if(clean(r)===want) return r; }
    if(want) ST.noStrike++; else ST.noBall++;
    const dby=(typeof DB!=='undefined'&&DB.on);
    if(dby && !want){ const a=[...arguments]; a[0]=10; const w=_rp.apply(this,a); if(!clean(w)){ w.isStrike=false; w.touch=false; return w; } }   /* rolled ball: throw a waste pitch (always a visible miss) */
    if(want){ const ws=windSelect.value; try{ windSelect.value='calm'; for(let i=0;i<60;i++){ r=_rp.apply(this,arguments); if(clean(r)) break; } } finally{ windSelect.value=ws; } }
    if(want && !clean(r)) ST.noStrikeCalm++;
    if(dby) return r;   /* derby: call it as it flies, never a forced call */
    if(want){ r.isStrike=true; r.touch=false; } else if(!r.touch) r.isStrike=false; return r; };
})();
}catch(e){ console.error("[js/sandbox-derby-ui.js #103]",e); }
/* ==== v518 script 104: menudrop 2026-12-05: multi-choice menu buttons shown as dropdowns ==== */
try{
/* menudrop 2026-12-05: multi-choice menu buttons shown as dropdowns */
(function(){ const L=[['btnFollowCam','Camera on hits','Camera: '],['btnShadows','Ball shadow','Ball shadow: '],['btnRateName','Range/Arm shows','Range/Arm shows: ']];
  function setup(){ for(const [id,title,pre] of L){ const b=document.getElementById(id); if(!b||b.__dd) continue; b.__dd=1;
      const opts=[], first=b.textContent.trim(); let t=first; for(let i=0;i<4;i++){ opts.push(t.replace(pre,'')); b.click(); t=b.textContent.trim(); if(t===first) break; }
      while(b.textContent.trim()!==first && opts.length<6) b.click();   /* back where it was */
      const lab=document.createElement('label'); lab.title=b.title||''; lab.append(title+' '); const sel=document.createElement('select');
      for(const o of opts){ const op=document.createElement('option'); op.value=o; op.textContent=o.charAt(0).toUpperCase()+o.slice(1); sel.appendChild(op); }
      lab.appendChild(sel); b.after(lab); b.style.display='none';
      const sync=()=>{ const v=b.textContent.trim().replace(pre,''); if(sel.value!==v) sel.value=v; };
      sel.addEventListener('change',()=>{ for(let i=0;i<opts.length && b.textContent.trim().replace(pre,'')!==sel.value;i++) b.click(); sel.blur(); });
      sync(); __every(sync,700); } }
  if(document.readyState==='complete') setTimeout(setup,300); else addEventListener('load',()=>setTimeout(setup,300));
})();
}catch(e){ console.error("[js/sandbox-derby-ui.js #104]",e); }
/* ==== v518 script 105: noflash 2026-12-05: loading bar over the plate view while the batter's pictures load ==== */
try{
/* noflash 2026-12-05: loading bar over the plate view while the batter's pictures load */
(function(){ let el=null, t0=0;
  __every(()=>{ try{ const w=(performance.now()-(window.__batWaitT||0)<700)?window.__batWait:null; const cv=document.getElementById('cv'); if(!cv) return;
      if(w){ if(!el){ el=document.createElement('div'); el.id='batLoad'; el.style.cssText='position:fixed;z-index:9000;pointer-events:none;background:rgba(10,20,38,.88);color:#fff;border:2px solid #2f6fe4;border-radius:10px;padding:10px 18px;font:600 16px Inter,system-ui,sans-serif;text-align:center;min-width:240px';
          el.innerHTML='<div class="t"></div><div style="margin-top:8px;height:8px;background:#22324a;border-radius:4px;overflow:hidden"><div class="b" style="height:100%;width:0;background:#2f6fe4;transition:width .2s"></div></div>'; document.body.appendChild(el); t0=performance.now(); }
        const r=cv.getBoundingClientRect(); el.style.left=(r.left+r.width/2-130)+'px'; el.style.top=(r.top+r.height*0.45)+'px';
        el.querySelector('.t').textContent=performance.now()-t0>12000?'Still loading '+w+'. No pitches until he is here.':'Loading '+w+'...'; const p=Math.min(95,(performance.now()-t0)/40); el.querySelector('.b').style.width=p+'%'; el.style.display='block'; }
      else if(el){ el.remove(); el=null; } }catch(e){} },250); })();
}catch(e){ console.error("[js/sandbox-derby-ui.js #105]",e); }
/* ==== v518 script 106 ==== */
try{
(()=>{ let tip=null, loading=false, cur=null;
  const css=document.createElement('style'); css.textContent='#dbStance{position:fixed;z-index:99999;pointer-events:none;background:rgba(12,16,28,.92);border:2px solid #3f82ff;border-radius:10px;padding:6px 8px 4px;box-shadow:0 6px 24px rgba(0,0,0,.5);text-align:center;display:none}#dbStance img{display:block;height:260px;width:auto;margin:0 auto}#dbStance div{color:#fff;font:700 13px system-ui,sans-serif;margin-top:3px;white-space:nowrap}'; document.head.appendChild(css);
  const keyOf=n=>{ try{ for(const k in window.__RW) if(window.__RW[k].name===n) return k; }catch(e){} return null; };
  const show=(lab,x,y)=>{ const inp=lab.querySelector('input.hsDP'); if(!inp) return; const k=keyOf(inp.value); if(!k){ hide(); return; }
    if(!window.__STANCE){ if(!loading){ loading=true; const sc=document.createElement('script'); sc.src=(window.__PARKS_BASE||'')+'players/stance_thumbs.js'+window.__AV('players/stance_thumbs.js'); sc.onload=()=>{ if(cur) show(cur.lab,cur.x,cur.y); }; document.head.appendChild(sc); } cur={lab,x,y}; return; }
    const src=window.__STANCE[k]; if(!src){ hide(); return; }
    if(!tip){ tip=document.createElement('div'); tip.id='dbStance'; tip.innerHTML='<img alt=""><div></div>'; document.body.appendChild(tip); }
    const im=tip.querySelector('img'); if(im.getAttribute('src')!==src) im.src=src; im.style.transform=(window.__RW[k]&&window.__RW[k].lefty)?'scaleX(-1)':''; tip.querySelector('div').textContent=inp.value; tip.style.display='block';
    const w=tip.offsetWidth||200, h=tip.offsetHeight||300; let L=x+24, T=y-h/2; if(L+w>innerWidth-8) L=x-24-w; T=Math.max(8,Math.min(innerHeight-h-8,T)); tip.style.left=L+'px'; tip.style.top=T+'px'; };
  const hide=()=>{ cur=null; if(tip) tip.style.display='none'; };
  document.addEventListener('mouseover',e=>{ const lab=e.target.closest && e.target.closest('label'); if(lab && lab.querySelector('input.hsDP')){ cur={lab,x:e.clientX,y:e.clientY}; show(lab,e.clientX,e.clientY); } else if(cur) hide(); },true);
  document.addEventListener('mousemove',e=>{ if(cur && tip && tip.style.display==='block'){ cur.x=e.clientX; cur.y=e.clientY; show(cur.lab,e.clientX,e.clientY); } },true);
  document.addEventListener('click',e=>{ if(!(e.target.closest && e.target.closest('label'))) hide(); },true);
})();
}catch(e){ console.error("[js/sandbox-derby-ui.js #106]",e); }
