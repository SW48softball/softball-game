/* ==== v518 script 48 ==== */
try{
window.__ldp&&__ldp(91)
}catch(e){ console.error("[js/home-screen.js #48]",e); }
/* ==== v518 script 49: DW 2026-11-23: home screen and game modes ==== */
try{
/* DW 2026-11-23: home screen and game modes */
(function(){
const LS=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){ return null; } };
const MODES={online:'Play vs a real opponent over the internet', cpu:'Play vs the computer', cpuhit:'Play vs the computer, but hit for both teams', both:'Play both teams yourself'};
/* ---------- game modes ---------- */
const M=window.__MODE={ mode:LS('sbMode')||'', side:LS('sbUserSide')||'vis', cpuSide:false,
  userBats(){ return (S.half?1:0)===(this.side==='home'?1:0); },
  cpuBats(){ return this.mode==='cpu' && !this.userBats(); },
  cpuFields(){ return (this.mode==='cpu' && this.userBats()) || this.mode==='cpuhit'; } };
M.cpuSide = M.mode==='cpu' || M.mode==='cpuhit';
/* kppitch 2026-12-29 (DW: "if the user is not playing himself ... have both the current keys and the keypad be the keys"): the keypad pitches too, laid out like Q W E / A S D / Z X C, 0 = waste pitch.
   Only where nobody at this keyboard swings with it: the computer bats, or the pitching sandbox. "Play both teams yourself" keeps the keypad for swinging. The top row numbers never pitch. */
window.__kpPitch=()=>!!window.__psbOn || (!window.__derbyOn && !window.__bpOn && !window.__drillOn && M.cpuBats());
function setBtn(id,txt,v){ const b=document.getElementById(id); if(b){ b.textContent=txt+(v?'on':'off'); b.setAttribute('aria-pressed',v); } }
function applyMode(){ if(!M.mode || M.mode==='online' || window.__derbyOn || window.__bpOn || window.__psbOn) return;   /* psbnoauto: the sandbox is for DW to pitch */ let ap, ad;
  if(M.mode==='both'){ ap=false; ad=false; } else if(M.mode==='cpuhit'){ ap=true; ad=true; } else { const ub=M.userBats(); ap=ub; ad=ub; }
  if(AUTOPITCH!==ap){ AUTOPITCH=ap; setBtn('btnAutoPitch','Computer pitches: ',ap); }
  if(window.__autoDef!==ad){ window.__autoDef=ad; setBtn('btnAutoDef','Computer plays defense: ',ad); }
  const chip=document.getElementById('modeChip'); if(chip){ const t=M.mode==='cpu'?(M.userBats()?'You bat · computer pitches and fields':'You pitch and field · computer bats'):MODES[M.mode]; if(chip.textContent!==t) chip.textContent=t; } }
__every(()=>{ try{ applyMode(); }catch(e){} },250);
if(M.mode && M.mode!=='online' && !window.__derbyOn && !window.__bpOn) setTimeout(()=>{ const c=document.createElement('div'); c.id='modeChip'; document.body.appendChild(c); try{ applyMode(); }catch(e){} },500);
/* the human can't pitch or swing for the computer's side */
const _sel=selectTarget, _auto=autoPick, _swing=swingKey; let cpuPitching=false, cpuSwinging=false;
autoPick=function(){ cpuPitching=true; setTimeout(()=>cpuPitching=false,0); return _auto.apply(this,arguments); };
selectTarget=function(z){ if(M.cpuFields() && !cpuPitching && !window.__psbOn) return; return _sel.apply(this,arguments); };
/* swingKey: the computer-side guard is in the fold2 swing key below */

/* ---------- computer batter (mode 2, when the computer's team is up) ---------- */
let seen=null, plan=null;
function pickSwing(b){ const pw=(b.power||60)/99, R=Math.random(); let w={line:30, gap:16, power:6+30*pw, hole:10, keep:8, cut:8, pull:7};
  try{ if(HR_LIMIT && (S.hrs|0)>=HR_LIMIT){ w.keep+=60; w.power=0; w.cut=2; } }catch(e){}
  if((S.strikes|0)>=2){ w.line+=10; w.hole+=8; w.power*=0.6; }
  const tot=Object.values(w).reduce((a,c)=>a+c,0); let x=R*tot; for(const [k,v] of Object.entries(w)){ if((x-=v)<0) return k; } return 'line'; }
function cpuBatTick(){ if(!M.cpuBats() || !ball || ball.done || !pendingResult || ball===seen || (ball.flight && pendingResult.flight!==ball.flight)) return; seen=ball; plan=null;
  const r=pendingResult.result||{}, b=curBatter()||{}, eye=(b.eye||60)/99, bat=(b.bat||60)/99, st=S.strikes|0, bl=S.balls|0;
  let p; if(typeof wayOff==='function' && wayOff(r)) p=0.01;
  else if(r.isStrike) p=Math.min(0.98,(st>=2?0.95:0.78+0.12*eye) - (bl===3&&st<2?0.4:0));
  else p=Math.max(0.03,(0.34-0.26*eye)+(st>=2?0.15:0)-(bl===3?0.15:0));
  if(Math.random()>=p) return;
  const at=ball.t0+pendingResult.flight.tFront*1000, SPq=window.__SPR||{}, insIn=-(r.offsetIn||0)*HAND(), sd=18+42*(1-bat), err=-insIn*(SPq.loc??4)+gauss()*sd;   /* DW 2026-11-25: the computer was hitting badly */
  plan={ball, t:at-SWING_CONTACT_MS+err, type:pickSwing(b)}; const pl=plan; setTimeout(()=>{ if(plan===pl) cpuBatFire(); }, Math.max(0,plan.t-performance.now())); }   /* a timer, not the next frame, so a slow frame doesn't make him late */
function cpuBatFire(){ if(!plan) return; if(plan.ball!==ball || !M.cpuBats()){ plan=null; return; }
  if(performance.now()>=plan.t){ const t=plan.type; plan=null; cpuSwinging=true; window.__cpuSw=true; try{ swingKey(t); }finally{ cpuSwinging=false; window.__cpuSw=false; } } }

/* ---------- computer lead baserunner (mode 2) ---------- */
let lastLead=null;
function ballTimeTo(P,B,F){ const now=P.now||0, sp=f=>F.armSpeed(f||{});
  if(P.ballFly){ const q=P.ballFly, to=q.to||[0,0], left=Math.max(0,q.t0+q.dur-now), d=Math.hypot(to[0]-B[0],to[1]-B[1]); return d<8?left:left+0.45+d/sp(q.of||P.fielder); }
  if(P.held && P.held.f){ const h=P.held.f; return 0.45+Math.hypot(h.x-B[0],h.y-B[1])/sp(h); }
  if(P.catch && P.fielder){ const c=P.catch; return Math.max(0,c.t-now)+0.55+Math.hypot(c.x-B[0],c.y-B[1])/sp(P.fielder); }
  return 0; }
function cpuRunTick(){ const F=window.__F3DI; if(!F) return; const P=F.P, K=F.RUNK; if(!M.cpuBats() || !P || !P.runners || P.passive && !P.foulLive){ lastLead=null; return; }
  const r=F.leadRunner(P); if(!r){ K.up=false; return; }
  if(r!==lastLead){ lastLead=r; K.up=false; K.down=false; return; }   /* let go for a frame so the new lead runner takes the key */
  if(F.flyUp(P) && F.runOuts()<2){ K.up=false; return; }   /* fly ball in the air: the game's own tag-up rules */
  if(P.flyBack){ K.up=false; return; }
  const nb=Math.floor(r.s+1e-6), N=nb+1;
  if(N<=4 && r.cpuN===N && r.cpuGo && N-r.s>0.08){ K.up=true; return; }   /* committed: keep running to N */
  const tgt=(N-r.s<=0.08)?N+1:(r.s-nb<=0.08?N:null);   /* nearly at N: go on past it? standing on (or just off) a base: go for the next one? */
  if(tgt===null || tgt>4){ K.up=false; return; }
  const B=F.BASEXY[tgt]; if(!B){ K.up=false; return; }
  const fps=18+10*(r.speed||75)/99, tRun=(tgt-r.s)*F.BASE_FT/fps+(tgt>N?0.35:0.15), tBall=ballTimeTo(P,B,F);
  const outs=F.runOuts(), margin=(outs>=2?0.15:0.4)+(tgt===4&&outs<2?0.15:0);
  const go=!!(tBall && tRun+margin<tBall); r.cpuN=tgt; r.cpuGo=go; K.up=go; }
(function loop(){ try{ cpuBatTick(); cpuBatFire(); cpuRunTick(); }catch(e){ console.error('cpu',e); } requestAnimationFrame(loop); })();

/* ---------- innings (DW 2026-11-23: choice 1 to 9) ---------- */
function innN(){ const n=parseInt(LS('sbInnings'))||7; return Math.max(1,Math.min(9,n)); }
gameFinal=function(){ if(window.__derbyOn||window.__bpOn) return false; const N=innN(), v=teamRuns(0), h=teamRuns(1); return (S.half===1 && S.inning>=N && h>v) || (S.half===0 && S.inning>N && h!==v) || rrFinal(); };

/* ---------- Home Run Derby (DW 2026-11-23) ----------
   DW later the same day: no fielders (the pitcher stays), no game stats, no outs, no base running. The batter stays in for all his pitches.
   Derby stats are kept apart from games: home runs, strikes hit, takes, average home run distance. The box sits lower right for a righty,
   lower left for a lefty. At the end: "The Home Run Derby Champion is X". */
function derbyLeader(d){ const b=dbRank(d.list)[0]; return b?b.name+' '+(b.hr|0):''; }
const DBN=(()=>{ const m=/[?&]dbn=(\d+)/.exec(location.search); return m?+m[1]:10; })(); window.__DBN=DBN;   /* 10 pitches a hitter (?dbn= only for tests) */
const DB={ on:!!window.__derbyOn, st:null, cur:null, swung:null, wait:0, strike:null, contact:null }; window.__DB=DB;
/* lobbyderby 2026-12-16: a saved derby written by the lobby's game (mp=1), or an old unmarked one while the lobby still holds the player's own keys */
window.__lobbyDerby=function(d){ try{ return !!d && (d.mp===1 || (d.mp==null && !!LS('sbLobbyKeep'))); }catch(e){ return false; } };
function dbSave(){ try{ if(DB.st) DB.st.mp=/[?&]mp=1/.test(location.search)?1:0; }catch(e){} try{ const F=window.FIELD3D, Wd=F&&F.wind, X=F&&F.WEATHER; if(DB.st && Wd && !DB.__windHold && F3D.ready) DB.st.wind={mph:Wd.mph, dir:Wd.dir, tMph:Wd.tMph, tDir:Wd.tDir, mode:Wd.mode, mean:Wd.mean, base:Wd.base, shift:isFinite(Wd.next), temp:X&&X.temp, hum:X&&X.hum, day:X&&X.day}; }catch(e){} LS('sbDerbyState',JSON.stringify(DB.st)); }   /* dbwind 2026-12-07 */
window.__dbWindRestore=function(w){ if(!w) return; DB.__windHold=true; const put=()=>{ try{ const F=window.FIELD3D, Wd=F&&F.wind, X=F&&F.WEATHER; if(!Wd) return;
    Wd.mph=w.mph; Wd.dir=w.dir; Wd.tMph=w.tMph!=null?w.tMph:w.mph; Wd.tDir=w.tDir!=null?w.tDir:w.dir; if(w.mode) Wd.mode=w.mode; Wd.mean=w.mean; if(w.base) Wd.base=w.base;
    Wd.next=w.shift?performance.now()/1000+8+Math.random()*14:Infinity; if(X && !/[?&]mp=1/.test(location.search)){ if(w.temp!=null) X.temp=w.temp; if(w.hum!=null) X.hum=w.hum; if(w.day!=null) X.day=w.day; } }catch(e){} };   /* wxreload 2026-12-29 (DW): in the lobby the weather always comes from the event, never from the saved derby. It was saved before the field was ready (70 F, 40%), so a page that loaded again mid-turn played in that instead of the event's heat */
  put(); [300,1000,2500,5000,8000,10000].forEach(ms=>setTimeout(put,ms)); setTimeout(()=>{ DB.__windHold=false; },10500); };
function dbRoundName(d,r){ const n=d.plan.length; return n===1?'':r===n-1?'Finals':'Round '+(r+1); }
const dbAvg=q=>(q.hr|0)?Math.round((q.hd|0)/(q.hr|0)):0;
const dbPct=(a,b)=>b?Math.round(100*a/b)+'%':'-';
function dbRank(list){ return [...list].sort((a,c)=>(c.hr|0)-(a.hr|0)||(c.long|0)-(a.long|0)||dbAvg(c)-dbAvg(a)); }   /* ties: longest home run, then average distance */
function dbNew(n){ return {name:n, hr:0, sw:0, tk:0, tkAll:0, sws:0, sws_k:0, hd:0, long:0}; }   /* sws = swings, sws_k = swings at strikes */
function dbLefty(){ try{ return HITTER.hand>0; }catch(e){ return false; } }
function dbHud(){ let h=$('derbyHud'); if(!h){ h=document.createElement('div'); h.id='derbyHud'; document.body.appendChild(h); dbDrag(h); } const d=DB.st, p=d.list[d.i]||{};
  h.classList.toggle('lefty', dbLefty()); dbPlace(h); const rn=dbRoundName(d,d.round), y=v=>'<b>'+v+'</b>';
  h.innerHTML='<h3>HOME RUN DERBY'+(rn?' · '+rn.toUpperCase():'')+'</h3>'
   +(d.over?'<div class="now">Final</div>':'<div class="now">'+p.name+'</div><div><span class="big">'+(p.hr|0)+'</span> HR · '+Math.max(0,DBN-(p.sw|0))+' pitches left · '+Math.max(0,2-(p.tk|0))+' free takes left</div>'
     +'<div class="dbWind" style="margin:2px 0;color:#cfe6ff">'+(()=>{ try{ const e=document.getElementById('windChip'); return e?e.innerHTML:''; }catch(_){ return ''; } })()+'</div>'+'<div class="st">Strikes hit '+y(dbPct(p.sws_k|0,p.sws|0))+' ('+(p.sws_k|0)+' of '+(p.sws|0)+' swings) · Takes '+y(p.tkAll|0)+'<br>Avg HR '+y(dbAvg(p)?dbAvg(p)+' ft':'-')+' · Longest '+y(p.long?p.long+' ft':'-')+'</div>')
   +'<table><tr class="hd"><td></td><td>HR</td><td>Avg</td></tr>'+d.list.map((q,k)=>{ const done=(q.sw|0)>=DBN||k<d.i||d.over, cur=k===d.i&&!d.over;
      return '<tr class="'+(cur?'cur':(done?'done':''))+'"><td>'+(k+1)+'. '+q.name+'</td><td>'+(done||cur?(q.hr|0):'-')+'</td><td>'+(dbAvg(q)?dbAvg(q):'')+'</td></tr>'; }).join('')
   +dbOut(d).map(o=>'<tr class="out"><td>'+o.q.name+' <span>out '+o.lab+'</span></td><td>'+(o.q.hr|0)+'</td><td>'+(dbAvg(o.q)?dbAvg(o.q):'')+'</td></tr>').join('')+'</table>'
   +'<div class="dbBtns"><button type="button" id="dbPick">Pick up balls</button></div>';
  const pk=h.querySelector('#dbPick'); if(pk) pk.onclick=e=>{ e.stopPropagation(); try{ F3D.call('clearHrBalls'); }catch(_){} };
  try{ window.__redrawBug && window.__redrawBug(); }catch(e){} }
/* DW 2026-11-23: the derby box can be dragged. Where you drop it is remembered separately for righties and lefties (double-click puts it back) */
/* hitters already knocked out, newest round first, each with the round he went out in (DW 2026-11-23: the leaderboard lists every hitter) */
function dbOut(d){ const now=new Set(d.list.map(q=>q.name)), seen=new Set(), out=[]; for(let r=d.past.length-1;r>=0;r--) for(const q of dbRank(d.past[r].list)) if(!now.has(q.name) && !seen.has(q.name)){ seen.add(q.name); out.push({q, lab:d.past[r].label}); } return out; }
function dbXYKey(){ return 'sbDerbyXY'+(dbLefty()?'L':'R'); }
/* keepspot 2026-12-26 (DW): a box moved for a righty is there for a lefty too, until he moves it for lefties as well (and the other way round) */
function dbPlace(h){ if(h.__dr) return;   /* boxkeep 2026-12-28 (DW: "why doesn't it save where I move the boxes"): the score used to pull the box back to its old place while it was being dragged */ const rd=k=>{ try{ const v=JSON.parse(LS(k)||'null'); return v&&v[0]!=null?v:null; }catch(e){ return null; } }, xy=rd(dbXYKey())||rd('sbDerbyXYL')||rd('sbDerbyXYR'); if(!xy){ h.style.left=h.style.top=h.style.right=h.style.bottom=''; return; }
  const w=h.offsetWidth||300, hh=h.offsetHeight||200, x=Math.max(0,Math.min(innerWidth-w,xy[0]*innerWidth)), y=Math.max(0,Math.min(innerHeight-hh,xy[1]*innerHeight)); h.style.left=x+'px'; h.style.top=y+'px'; h.style.right='auto'; h.style.bottom='auto'; }
window.__dbPlace=dbPlace;
function dbDrag(h){ let dr=null; h.addEventListener('pointerdown',e=>{ if(e.target.closest('button')) return; const r=h.getBoundingClientRect(); dr=h.__dr={dx:e.clientX-r.left, dy:e.clientY-r.top, x:e.clientX, y:e.clientY, mv:0}; h.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
  h.addEventListener('pointermove',e=>{ if(!dr||(!dr.mv&&Math.hypot(e.clientX-dr.x,e.clientY-dr.y)<5)) return; dr.mv=1; const w=h.offsetWidth, hh=h.offsetHeight, x=Math.max(0,Math.min(innerWidth-w,e.clientX-dr.dx)), y=Math.max(0,Math.min(innerHeight-hh,e.clientY-dr.dy)); h.style.left=x+'px'; h.style.top=y+'px'; h.style.right='auto'; h.style.bottom='auto'; });
  const end=()=>{ if(!dr) return; const mv=dr.mv; dr=h.__dr=null; if(!mv||!h.style.left) return;   /* a plain click is not a move. boxkeep: opening the box low on the screen pushes it up to fit, and the next click saved that as its new place */ LS(dbXYKey(),JSON.stringify([parseFloat(h.style.left)/innerWidth, parseFloat(h.style.top)/innerHeight])); };
  h.addEventListener('pointerup',end); h.addEventListener('pointercancel',end); h.addEventListener('dblclick',e=>{ const t=document.elementFromPoint(e.clientX,e.clientY); if(t&&t.closest('h3,button')) return;   /* the box holds the mouse, so e.target is always the whole box */    /* boxkeep: two quick clicks on the title shrink and open it, they don't send it home */ LS('sbDerbyXYL',null); LS('sbDerbyXYR',null); dbPlace(h); });
  if(window.ResizeObserver) new ResizeObserver(()=>{ if(!dr) dbPlace(h); }).observe(h);   /* keepspot: it was placed before its text was in, so it could hang off the screen */
  addEventListener('resize',()=>dbPlace(h)); }
/* the sign on top of the video board shows the derby instead of a game score */
window.__derbyBug=function(c,bf){ const g=c.getContext('2d'), W=c.width, H=c.height, d=DB.st; g.fillStyle='#05070a'; g.fillRect(0,0,W,H); g.textBaseline='middle';
  const p=d&&d.list[d.i], rn=d?dbRoundName(d,d.round):''; g.fillStyle='#ff4d5a'; g.textAlign='left'; g.font=bf(Math.round(H*0.42),800); g.fillText('HR DERBY'+(rn?' · '+rn.toUpperCase():''),H*0.25,H*0.52);
  if(!d) return; const lead=dbRank(d.list)[0]; g.textAlign='center'; g.fillStyle='#fff'; g.font=bf(Math.round(H*0.42),800);
  g.fillText(d.over?((window.__dcMode?'FINAL: ':'CHAMPION: ')+(lead?lead.name.toUpperCase():'')):(p?p.name.toUpperCase():''),W*0.56,H*0.52);
  if(!d.over && p){ g.textAlign='right'; g.fillStyle='#ff4d5a'; g.font=bf(Math.round(H*0.62),800); g.fillText(String(p.hr|0),W-H*0.95,H*0.54); g.fillStyle='#fff'; g.font=bf(Math.round(H*0.3),700); g.fillText('HR',W-H*0.3,H*0.56); } };
function dbPlayer(n){ for(const t of TEAMS){ const p=(t.lineup0||[]).find(x=>x.name===n)||t.lineup.find(x=>x.name===n); if(p) return p; } return (window.__GUESTS||[]).find(x=>x.name===n)||null; }
window.__derbySetup=function(){ if(!DB.on || DB.setup) return; DB.setup=true; let names=[]; try{ names=JSON.parse(LS('sbDerbyPlayers')||'[]'); }catch(e){} const ps=names.map(dbPlayer).filter(Boolean);
  if(!ps.length){ DB.on=false; window.__derbyOn=false; LS('sbGameType','game'); return; }
  try{ DB.st=JSON.parse(LS('sbDerbyState')||'null'); }catch(e){}
  /* oldturn 2027-01-02 (Bubba85: every round and hit-off began with the same 8 homers, 2 pitches left): his iPhone had stopped saving in the middle of an earlier derby, so every new turn read that old derby
     again. A phone's turn page knows its own turn from sessionStorage (sbPhTurn); if the saved turn (sbTurnB) is another one, this browser's saved derby is old and is not used. Computers: playing.fresh in lobby/lobby.js. */
  try{ if(/[?&]mpTop=1/.test(location.search)){ const T=JSON.parse(sessionStorage.getItem('sbPhTurn')||'null'); if(T && T.key && !T.hitnow && !T.mac){ const a=String((JSON.parse(LS('sbTurnB')||'null')||{}).k||'').split('/'), b=String(T.key).split('/');
    if(a.length!==b.length || !a.every((v,i)=>v===b[i] || (b.length>3 && i===3 && Math.abs((+v||0)-(+b[3]||0))<15000))){ window.__oldTurn=1; DB.st=null; } } } }catch(e){}
  try{ const mp=/[?&]mp=1/.test(location.search); if(!mp && window.__lobbyDerby(DB.st)) DB.st=null; if(!mp && DB.st && DB.st.over) DB.st=null; }catch(e){}   /* oldcard 2026-12-16 (DW): a finished derby is never reopened on a fresh load; the home screen shows (its stats stay in All derbies) */   /* lobbyderby 2026-12-16 (DW): the game link never shows or resumes a derby played in the lobby (same browser storage) */
  const cut2=parseInt(LS('sbDerbyCut2'))||0, cutF=parseInt(LS('sbDerbyCutF'))||0, plan=[ps.length]; if(cut2>0 && cut2<ps.length) plan.push(cut2); if(cutF>0 && cutF<plan[plan.length-1]) plan.push(cutF);
  if(!DB.st || !DB.st.all || DB.st.all.join('|')!==ps.map(p=>p.name).join('|')) DB.st={i:0, over:false, round:0, plan, all:ps.map(p=>p.name), past:[], list:ps.map(p=>dbNew(p.name))};
  else if(DB.st.wind && !DB.st.over) window.__dbWindRestore(DB.st.wind);   /* dbwind 2026-12-07: a restarted derby keeps its wind */
  ps.splice(0,ps.length,...DB.st.list.map(q=>dbPlayer(q.name)));
  TEAMS[0].lineup=ps; LINEUP.splice(0,LINEUP.length,...ps); S.half=0; S.order=DB.st.i; S.outs=0; S.bases=[null,null,null,null]; S.balls=1; S.strikes=1; HR_LIMIT=0;
  window.__intro={done:true}; M.mode='cpuhit'; M.cpuSide=true; dbSave(); setTimeout(()=>{ try{ setUpBatter(false); dbHud(); if(DB.st.over){ window.__dbQuiet=performance.now()+4500; dbEnd(); } }catch(e){} },50); };   /* endquiet 2026-12-10: a finished derby reopened is not announced again */
/* fold1 2026-12-14: one announcer gate instead of 8 stacked ANN.say wrappers. Same checks, same order (outermost first). */
window.__dbCallRe=/^(Knuckleball|Spinner|Ball|High|Low|Inside|Outside|Heavy|Short|Too fast|Called strike|Strike|Deep strike|Swing and a miss|He swings and misses|Swung on|He came up empty)/i;   /* realpitch: the game's pitch calls */
{ const core=ANN.say, dbFilter=function(t){ if(window.__dbReal && typeof t==='string' && window.__dbCallRe && window.__dbCallRe.test(t)) return true; if(typeof t==='string' && /last pitch|full count|ball three|ball three|strike two|strike two|strike one|\b[0-3]-[0-2]\b|count|walk|strikes? out|swing and a miss/i.test(t)) return; if(typeof t==='string' && DB.saidAt && performance.now()-DB.saidAt<6000 && /home run|gone|goodbye|over the fence|cleared|point|feet/i.test(t) && !/now up|champion|round|final|tiebreak|sudden/i.test(t)) return; if(typeof t==='string' && !/home run|gone|goodbye|over the fence|cleared|moneyball|bonus|now up|tiebreak|sudden death|champion|round|final|wins|tied|keeps hitting|keeps swinging|derby|chance|point|pitch/i.test(t)) return; return true; };
  const muted=()=>{ try{ return !!(ANN.__wuMute && ANN.__wuMute()); }catch(e){ return false; } };   /* derby warm-up swing (derby-tools) */
  const raw=function(t){ if(muted()) return;
    try{ if(DRILL.on) return; }catch(e){}   /* defense drill: silent */
    try{ if(BP.on && !BP.say) return; }catch(e){}   /* BP: only the calls */
    if(window.__dbQuiet && performance.now()<window.__dbQuiet) return;   /* endquiet: a finished derby reopened */
    return core.apply(this,arguments); };
  ANN.say=function(t,cut){ if(muted()) return;
    if(window.__psbOn && !/^(Ball|High|Low|Inside|Outside|Heavy|Short|Too fast|Knuckleball|Spinner|Called strike|Strike)/.test(String(t||''))) return;   /* pitching sandbox: the calls only */
    if(ANN.__onSay) try{ ANN.__onSay(t); }catch(e){}   /* Record 10 at-bats log */
    if(DB.on){ if(DB.noCut && performance.now()<DB.noCut) cut=false; if(!dbFilter(t)) return; return raw.call(this,t,cut); }   /* derby: home runs and the derby only */
    return raw.apply(this,arguments); };
  if(DB.on) ANN.__raw=raw; }
if(DB.on) window.__derbySetup();
/* DW 2026-11-23: hitting-direction sliders for derby tests (saved as sbSprayTune; the game uses the same values) */
const SPR_DEF={free:45, deg:65, noise:4, loc:4};   /* nopull 2026-12-13 */   /* DW 2026-11-23: pull%/oppo% no longer move the ball; it goes where the timing sends it */
window.__SPR=Object.assign({},SPR_DEF); try{ Object.assign(window.__SPR, JSON.parse(LS('sbSprayTune')||'{}')||{}); }catch(e){} delete window.__SPR.pull; delete window.__SPR.oppo; if(window.__SPR.deg===45){ window.__SPR.deg=65; LS('sbSprayTune',JSON.stringify(window.__SPR)); }   /* DW 2026-11-23: still too hard to pull or push */
/* fold2 2026-12-14: one batted ball layer instead of 3 (hitting direction note, derby boost, BP contact), in the old order */
{ const _bb2=battedBall; battedBall=function(res,dMs){ const r=_bb2.apply(this,arguments); try{ window.__lastSw={dMs, spray:r&&r.spray, hand:HAND(), mis:r&&r.mishit, lt:window.__lastTiming, strike:!!(res&&res.isStrike)}; sprShow(); }catch(e){}
    try{ if(DB.on){ DB.contact=ball; if(r && r.la>=18 && r.la<=42 && r.ev>=80){ r.ev+=2.4; r.derbyBoost=true; } } }catch(e){}   /* derby home run try: about 10 ft more carry */
    /* pitchheight 2026-12-21 (DW, v771): HR derby only, a medium strike (peak 8 to 9 ft) is the ideal pitch. [launch degrees, mph] by swing (7/9 = pull or push power by the hitter's hand). A flat strike comes off lower and a touch slower; a high one comes off higher but is harder to square up. Clean hits only; a perfect swing never drops into a grounder. */
    try{ if(DB.on && r && !r.mishit && r.la>=8 && res && res.isStrike){ const H=window.__PHGT||(window.__PHGT={flat:{d:[-3,-1],push:[-4,-1],gap:[-2,-1]},high:{d:[2,-4],power:[3,-2],pullP:[2,-5],push:[2,-5]}}), pk=res.peakHeight, C=pk<8?H.flat:pk>9?H.high:null, sw=swingType==='ppL'||swingType==='ppR'?((swingType==='ppL'?-1:1)===HAND()?'pullP':'push'):swingType, h=C&&(C[sw]||C.d); if(h){ r.la=Math.max(8,r.la+h[0]); r.ev+=h[1]; } } }catch(e){}
    try{ if(BP.on){ BP.contact=ball; BP.hitStrike=!!(res&&res.isStrike); } }catch(e){}
    return r; }; }
function sprArea(sp,hand){ if(sp==null) return ''; const a=Math.abs(sp); if(a>45) return 'foul'; const pull=sp*hand>0, side=pull?'pull side':'opposite field'; return a<12?'up the middle':a>=34?side+', down the line':side+', gap'; }
function sprShow(){ const el=$('sprBox'); if(!el) return; const S=window.__SPR, mid=Math.round(12/S.deg*100), line=Math.round(34/S.deg*100);
  el.querySelector('.sprAreas').innerHTML='For a middle strike: <b>up to 15 ms</b> either way = up the middle, <b>15 to 45 ms early</b> (still good timing) = pull side into the gap, 45 to 150 ms early = gap to the line, more than 150 ms early = foul. Late more than '+mid+' ms = <b>opposite field</b>, more than <b>'+line+' ms</b> late = toward the line.';
  const L=window.__lastSw; el.querySelector('.sprLast').innerHTML=L?'Last swing: <b>'+(L.lt?L.lt.lbl[0].toUpperCase()+L.lt.lbl.slice(1)+'</b> for '+(L.strike?(Math.abs(L.lt.ins)<=ZONE_HALF_W_IN/3?'a middle strike':L.lt.ins>0?'an inside strike':'an outside strike'):'a ball')+' · <b>':'<b>')+Math.abs(Math.round(L.lt?L.lt.d:L.dMs))+' ms '+((L.lt?L.lt.d:L.dMs)<0?'early':'late')+'</b> → '+sprArea(L.spray,L.hand)+' ('+Math.round(Math.abs(L.spray))+'°'+(L.mis?', '+L.mis:'')+')':'Last swing: -'; }
setTimeout(()=>{ const el=document.createElement('div'); el.id='sprBox'; el.style.display=LS('sbSprShow')?'':'none';
  const rows=[['free','Square-up window (each way)',0,120,5,v=>v+' ms','Early or late by less than this still counts as on time for how hard it is hit.'],
    ['deg','Early/late turns the ball',10,90,1,v=>v+'° per 0.1 s','Early = pull, late = push. Bigger = the same timing goes farther toward the lines.'],
    ['noise','Random spread',0,15,0.5,v=>'± '+v+'°','How far a ball can stray from where the timing sends it.'],
    ['loc','Inside/outside changes the timing',0,8,0.5,v=>v+' ms per inch','An inside strike wants an earlier swing (pull), an outside strike a later one (backside). Perfect timing is judged for that pitch.']];
  el.innerHTML='<div class="sprHd"><b>HITTING DIRECTION</b><button type="button" class="sprMin">–</button></div><div class="sprBody">'+rows.map(r=>'<label title="'+r[6]+'"><span>'+r[1]+' <i data-v="'+r[0]+'"></i></span><input type="range" data-k="'+r[0]+'" min="'+r[2]+'" max="'+r[3]+'" step="'+r[4]+'"></label>').join('')
   +'<div class="sprAreas"></div><div class="sprLast"></div><button type="button" class="sprReset">Reset to normal</button></div>';
  document.body.appendChild(el); const fmt={}; rows.forEach(r=>fmt[r[0]]=r[5]);
  const sync=()=>{ el.querySelectorAll('input[data-k]').forEach(i=>{ i.value=window.__SPR[i.dataset.k]; el.querySelector('i[data-v="'+i.dataset.k+'"]').textContent=fmt[i.dataset.k](window.__SPR[i.dataset.k]); }); sprShow(); };
  el.querySelectorAll('input[data-k]').forEach(i=>i.addEventListener('input',()=>{ window.__SPR[i.dataset.k]=+i.value; LS('sbSprayTune',JSON.stringify(window.__SPR)); sync(); }));
  el.querySelectorAll('input,button').forEach(x=>{ x.addEventListener('keydown',e=>e.stopPropagation()); x.addEventListener('keyup',e=>e.stopPropagation()); });
  el.querySelector('.sprReset').onclick=()=>{ window.__SPR=Object.assign({},SPR_DEF); LS('sbSprayTune',null); sync(); };
  el.querySelector('.sprMin').onclick=()=>{ el.classList.toggle('min'); LS('sbSprMin',el.classList.contains('min')?'1':null); };
  if(LS('sbSprMin')) el.classList.add('min'); sync();
  /* DW 2026-11-23: drag it by its title bar; where you drop it is remembered (double-click the title puts it back) */
  const hd=el.querySelector('.sprHd'), put=()=>{ let xy=null; try{ xy=JSON.parse(LS('sbSprXY')||'null'); }catch(e){} if(xy){ el.style.left=Math.max(0,Math.min(innerWidth-el.offsetWidth,xy[0]*innerWidth))+'px'; el.style.top=Math.max(0,Math.min(innerHeight-40,xy[1]*innerHeight))+'px'; } else { el.style.left=el.style.top=''; } };
  let dr=null; hd.style.cursor='move'; hd.style.touchAction='none';
  hd.addEventListener('pointerdown',e=>{ if(e.target.closest('button')) return; const r=el.getBoundingClientRect(); dr={dx:e.clientX-r.left, dy:e.clientY-r.top}; hd.setPointerCapture(e.pointerId); e.preventDefault(); });
  hd.addEventListener('pointermove',e=>{ if(!dr) return; el.style.left=Math.max(0,Math.min(innerWidth-el.offsetWidth,e.clientX-dr.dx))+'px'; el.style.top=Math.max(0,Math.min(innerHeight-40,e.clientY-dr.dy))+'px'; });
  const end=()=>{ if(!dr) return; dr=null; LS('sbSprXY',JSON.stringify([parseFloat(el.style.left)/innerWidth, parseFloat(el.style.top)/innerHeight])); };
  hd.addEventListener('pointerup',end); hd.addEventListener('pointercancel',end); hd.addEventListener('dblclick',()=>{ LS('sbSprXY',null); put(); }); addEventListener('resize',put); put(); },300);

if(DB.on||window.__bpOn) (function resSetup(){ const fr=$('field3d'), sr=fr&&fr.shadowRoot, rs=sr&&sr.getElementById('result'); if(!rs){ setTimeout(resSetup,500); return; } { const sty=document.createElement('style'); sty.textContent='#result{top:'+(window.__bpOn?'88%':'30%')+';background:rgba(5,9,14,.82);border:1px solid rgba(255,255,255,.18);border-radius:10px;padding:8px 16px 9px;cursor:move;touch-action:none;user-select:none;text-shadow:none}#result.show{pointer-events:auto}'; sr.appendChild(sty);   /* DW 2026-11-23: lower, on a dark plate, draggable (it lives inside the park view) */ const K0=window.__bpOn?'sbBpResXY':'sbDerbyResXY', K=()=>window.__spotK?__spotK(K0):K0 /* spotkeep 2026-12-28 */, put=()=>{ let xy=null; try{ xy=JSON.parse(LS(K())||'null'); }catch(e){} if(xy&&xy[0]!=null&&xy[1]!=null){ rs.style.left=(xy[0]*innerWidth)+'px'; rs.style.top=(xy[1]*innerHeight)+'px'; } else { rs.style.left=rs.style.top=''; } };
    let dr=null; rs.addEventListener('pointerdown',e=>{ const r=rs.getBoundingClientRect(); dr={dx:e.clientX-(r.left+r.width/2), dy:e.clientY-(r.top+r.height/2)}; rs.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
    rs.addEventListener('pointermove',e=>{ if(!dr) return; rs.style.left=Math.max(40,Math.min(innerWidth-40,e.clientX-dr.dx))+'px'; rs.style.top=Math.max(30,Math.min(innerHeight-30,e.clientY-dr.dy))+'px'; });
    const end=()=>{ if(!dr) return; dr=null; if(!isFinite(parseFloat(rs.style.left))) return;   /* a tap is not a move: it saved [null,null], the top left corner */ LS(K(),JSON.stringify([parseFloat(rs.style.left)/innerWidth, parseFloat(rs.style.top)/innerHeight])); };
    rs.addEventListener('pointerup',end); rs.addEventListener('pointercancel',end); rs.addEventListener('dblclick',()=>{ LS(K(),null); put(); }); addEventListener('resize',put); put(); } })();
/* the L-screen on the pitching view: same spot as in the park (6 ft in front of the rubber, arm side open) */
window.__drawLS=function(g,pj){ const Z=window.__PARK==='pap'?32:44, x0=0.0, xu=5.35, x1=7.0, hl=3.5, H=7, P=(x,y)=>pj((window.__pitLefty?-x:x)+(window.__pitDX||0),y,Z), s=P(xu,0).s;
  const out=[[x0,0],[x1,0],[x1,hl],[xu,hl],[xu,H],[x0,H]].map(([x,y])=>P(x,y)), path=()=>{ g.beginPath(); out.forEach((q,k)=>k?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y)); g.closePath(); };
  const P3=(x,y,z)=>pj((window.__pitLefty?-x:x)+(window.__pitDX||0),y,z), tub=(a,b,w,col)=>{ g.strokeStyle=col; g.lineWidth=Math.max(1,s*w); g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.stroke(); };
  g.save(); g.lineCap='round';   /* DW 2026-12-05: real stand legs */
  { const a=P3(x0-0.5,0,Z-1.4), b=P3(x1+0.5,0,Z+3.0); g.fillStyle='rgba(0,0,0,.22)'; g.beginPath(); g.ellipse((a.x+b.x)/2,(a.y+b.y)/2+s*0.03,Math.abs(b.x-a.x)/2,Math.max(2,s*0.18),0,0,7); g.fill(); }
  tub(P3(x0,0.08,Z+2.4),P3(x1,0.08,Z+2.4),0.12,'#8e161b');
  for(const sx of [x0,x1]){ const top=sx===x0?H:hl, bh=Math.min(3.2,top-0.3);
    tub(P3(sx,0.08,Z),P3(sx,0.08,Z+2.9),0.15,'#a81a20'); tub(P3(sx,bh,Z+0.05),P3(sx,0.1,Z+2.6),0.12,'#a81a20');
    const c=P3(sx,0.08,Z+2.95); g.fillStyle='#111'; g.beginPath(); g.arc(c.x,c.y,Math.max(1.5,s*0.11),0,7); g.fill(); }
  g.restore();
  g.save(); path(); g.fillStyle='rgba(18,18,20,.28)'; g.fill(); g.clip();
  g.strokeStyle='rgba(10,10,12,.55)'; g.lineWidth=Math.max(0.6,s*0.03); g.beginPath(); for(let x=x0;x<=x1+1e-6;x+=0.25){ const p=P(x,0), q=P(x,H); g.moveTo(p.x,p.y); g.lineTo(q.x,q.y); } for(let y=0;y<=H+1e-6;y+=0.25){ const p=P(x0,y), q=P(x1,y); g.moveTo(p.x,p.y); g.lineTo(q.x,q.y); } g.stroke(); g.restore();
  g.save(); g.strokeStyle='#c41e26'; g.lineJoin='round'; g.lineWidth=Math.max(2,s*0.15); path(); const m0=P(x0,hl), m1=P(xu,hl); g.moveTo(m0.x,m0.y); g.lineTo(m1.x,m1.y); g.stroke(); g.restore();
  g.save(); g.lineCap='round'; for(const sx of [x0,x1]){ const a=P3(sx,0.08,Z), b=P3(sx,0.08,Z-1.4); g.strokeStyle='#c41e26'; g.lineWidth=Math.max(2,s*0.15); g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.stroke();
    g.fillStyle='#111'; g.beginPath(); g.ellipse(b.x,b.y,Math.max(2,s*0.12),Math.max(1.5,s*0.09),0,0,7); g.fill(); } g.restore();
  /* hefty 2026-12-18 (DW): when Josh "Too Hefty" Miron pitches, his Too Hefty softball (DW's photo, media/champ-ads.js) 3 ft across in the middle of the lower net. Not mirrored for lefties. */
  try{ window.__heftyOn=(typeof rpName==='function' && typeof fldTeam==='function' && rpName(fldTeam())==='Josh Miron');
    if(window.__heftyOn){ let im=window.__heftyImg; if(!im && window.__MEDIA && __MEDIA.chad_hefty){ im=window.__heftyImg=new Image(); im.src=__MEDIA.chad_hefty; }
      if(im && im.complete && im.naturalWidth){ const d=3.0, a=P(3.5-d/2,0.25), b=P(3.5+d/2,0.25+d); g.drawImage(im,Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(b.x-a.x),Math.abs(b.y-a.y)); } } }catch(e){} };   /* the page's own call may have run before this script loaded */
/* realpitch 2026-12-19 (DW, idea from Hanaenae): Hit Now practice can have Real pitching: the picked pitcher works the hitter like in a game
   (his own ratings, his knuckleballs, balls and strikes, walks and strikeouts), and a Pitcher fakes box. The lobby sets sbPracReal / sbPracFakes. */
window.__dbReal=!!(DB.on && /[?&]evname=Hit(%20|\+)Now(&|$)/.test(location.search) && LS('sbPracReal')==='1');
window.__dbFakes=!!(DB.on && /[?&]evname=Hit(%20|\+)Now(&|$)/.test(location.search) && LS('sbPracFakes')==='1');
if(DB.on){ const _kr=knuckleRate; knuckleRate=function(){ return (DB.on&&!window.__dbReal)?0:_kr.apply(this,arguments); };   /* a tumbler every time */
  const _ap=autoPick; autoPick=function(){ const z=_ap.apply(this,arguments); if(!DB.on||window.__dbReal) return z; try{ const _m=(typeof windSelect!=='undefined'&&windSelect.value!=='calm'&&typeof F3D!=='undefined'&&F3D.mph)?F3D.mph:0; if(_m<1e9) return 2; if(window.__strikeT){ let best=2, bp=window.__strikeT(2,S.control); for(let k=1;k<=9;k++){ const p=window.__strikeT(k,S.control); if(p>bp+1e-9){ bp=p; best=k; } } return best; } }catch(e){} return 2; };   /* derbypit 2026-12-06: down the middle unless strong wind (15+ mph, DW), then the best strike % */    /* down the middle; his normal misses still happen */
  /* dbmix 2026-12-17 (DW): derby pitches are all kinds of strikes (middle, inside, outside, high, low), not the same pitch every time.
     Ball/strike odds stay those of a pitch down the middle; Hit Now practice throws only strikes. window.__dbMixOff = old behaviour. */
  const _ap3=autoPick; autoPick=function(){ const z=_ap3.apply(this,arguments); if(!DB.on||window.__dbMixOff||window.__dbReal) return z;
    const r=Math.random(); return r<0.22?2 : r<0.42?1 : r<0.62?3 : r<0.70?5 : r<0.78?8 : [4,6,7,9][Math.floor(Math.random()*4)]; };
  window.__dbHitNow=/[?&]evname=Hit(%20|\+)Now/.test(location.search);
  window.__dbOnLoad=f=>{ if(document.readyState==='complete') setTimeout(f,60); else addEventListener('load',()=>setTimeout(f,60)); };
  __dbOnLoad(()=>{ const T=window.__strikeT; if(!T||T.__mix) return;
    window.__strikeT=function(z,c){ if(DB.on && !window.__dbMixOff && !window.__dbReal && z>=1 && z<=9) return window.__dbHitNow ? 1 : T(2,c); return T(z,c); }; window.__strikeT.__mix=1; });
  /* dbmix: a top derby pitcher used to put every strike on the same 9 spots (same depth, same height per row). In the derby a strike now
     lands anywhere in the strike area, at any legal height for its row; balls keep their natural misses. */
  __dbOnLoad(()=>{ const R=resolvePitch; if(R.__mix) return;
    resolvePitch=function(t){ const r=R.apply(this,arguments); try{ if(!DB.on||window.__dbMixOff||window.__dbReal||!(t>=1&&t<=9)||!r||!r.isStrike||r.touch) return r;
      const row=ZONE_ROW[t], lo=row==='low'?7.1:row==='high'?9.2:8.0, hi=row==='low'?8.1:row==='high'?9.9:9.3, sideAim=r.offsetIn;
      for(let i=0;i<40;i++){ const off=Math.max(-11,Math.min(11, sideAim + (Math.random()-0.5)*9)), back=PLATE_BACK_IN+ZONE_DEEP_IN, re=rearEdgeIn(off);
        const dep=re+1.5+Math.random()*Math.max(1,back-re-3), pk=lo+Math.random()*(hi-lo);
        if(Math.abs(zoneU(off,dep))>0.97 || !(dep>re && dep<=back) || (Math.abs(off)<=8.5 && dep>=0 && dep<=re)) continue;
        r.offsetIn=off; r.depthIn=dep; r.peakHeight=pk; r.rise=pk-RELEASE_HEIGHT_FT; r.mph = r.rise<=6.5 ? 25+Math.random()*2 : 22+Math.random()*2; break; }
    }catch(e){} return r; }; resolvePitch.__mix=1; });
  /* derby contact + home run try boost: see fold2 batted ball */
  const _ar=applyRunners; applyRunners=function(res){ try{ if(DB.on && window.__tmOut) window.__tmOut(!!(res && res.hr)); }catch(e){} try{ if(DB.on && DB.st && !DB.st.over && res && res.hr){ const q=DB.st.list.find(x=>x.name===(curBatter()||{}).name); if(q){ q.hr=(q.hr|0)+1;
      /* lastfeet 2026-12-23 (Twilliams): the feet used to be added 0.3 s after the home run. On the last pitch the lobby had already saved the finished score, so that homer counted 0 ft. Now both are added together. */
      const add=ft=>{ if(ft>0){ q.hd=(q.hd|0)+ft; q.long=Math.max(q.long|0,ft); } }, ft0=Math.round(+res.dist||0); add(ft0);
      setTimeout(()=>{ try{ if(!(ft0>0)){ const m=/HOME RUN[^0-9]*(\d{3}) ft/i.exec($('log').textContent||''); if(m) add(+m[1]); } dbSave(); dbHud(); }catch(e){} },300); } } }catch(e){}
    return _ar.apply(this,arguments); };   /* the home run goes to the hitter who hit it */
  /* derby swing mark: see fold2 swing key */
  /* the batter stays in the box: no outs, no runners, no next hitter until his pitches are used */
  const _nbt=newBatter; newBatter=function(){ if(!DB.on) return _nbt.apply(this,arguments); S.paText=null; S.balls=1; S.strikes=1; S.outs=0; S.bases=[null,null,null,null]; S.paPitches=0; S.lastResult=null; try{ renderCount(); }catch(e){} setTimeout(()=>{ try{ const lg=$('log'); if(lg && /New batter up/.test(lg.innerHTML)) lg.innerHTML=lg.innerHTML.replace(/\s*New batter up\.?/g,''); }catch(e){} },0); };
  if(window.__dbReal){ const _wbR=walkBatter; walkBatter=function(){ try{ const q=DB.st&&DB.st.list[DB.st.i]; if(q) q.bbR=(q.bbR|0)+1; }catch(e){} return _wbR.apply(this,arguments); };
    const _ksR=strikeoutStat; strikeoutStat=function(){ try{ const q=DB.st&&DB.st.list[DB.st.i]; if(q) q.kR=(q.kR|0)+1; }catch(e){} return _ksR.apply(this,arguments); }; }   /* realpitch */
  __every(()=>{ try{ dbTick(); }catch(e){ console.error('derby',e); } },150); }
/* ---------- Batting Practice (DW 2026-11-23) ----------
   "Pick any player from any team and then pick a defense to play against and you just hit." Real pitching (he works you like a game) or BP pitching
   (Strike-Mid every pitch). Each ball gets one call (Flyout, Popout, Foul out, Ground out, Single, Double, Triple, Home run and how far), then straight
   back to the plate for the next pitch. No scoreboard, no other announcing. Stats add up for the session; Quit BP offers to save them. */
const BP={ on:!!window.__bpOn, st:null, cur:null, swung:null, contact:null, strike:null, idle:0, say:false };
function bpNew(){ return {name:'', def:'', real:false, pitches:0, takes:0, swings:0, swk:0, miss:0, fouls:0, ab:0, h:0, bb:0, k:0, b1:0, b2:0, b3:0, hr:0, go:0, fo:0, po:0, lo:0, fl:0, o1:0, hd:0, long:0, last:'', t0:Date.now()}; }
function bpLine(q){ const ab=q.ab|0, tb=(q.b1|0)+2*(q.b2|0)+3*(q.b3|0)+4*(q.hr|0), avg=ab?q.h/ab:NaN, slg=ab?tb/ab:NaN, pa=ab+(q.bb|0), obp=pa?((q.h|0)+(q.bb|0))/pa:NaN;   /* DW 2026-11-23: walks count in BP */
  const f3=v=>isFinite(v)?v.toFixed(3).replace(/^0(?=\.)/,''):'-'; return {avg:f3(avg), obp:f3(obp), slg:f3(slg), rp7:(ab&&pa&&obp<1)?(7*slg/(1-obp)).toFixed(1):'-', tb}; }
function bpSaveCur(){ if(BP.st) LS('sbBpCur',JSON.stringify(BP.st)); }
function bpLefty(){ try{ return HITTER.hand>0; }catch(e){ return false; } }
function bpHud(){ if(!BP.on||!BP.st) return; let h=$('bpHud'); if(!h){ h=document.createElement('div'); h.id='bpHud'; h.className='bpBox'; document.body.appendChild(h); dbDrag(h); }
  h.classList.toggle('lefty', bpLefty()); dbPlace(h); const q=BP.st, L=bpLine(q), y=v=>'<b>'+v+'</b>';
  h.innerHTML='<h3>BATTING PRACTICE</h3><div class="now">'+q.name+'</div><div class="sub">vs '+q.def+' defense · '+(q.real?'real pitching':'BP pitching (Strike-Mid)')+'</div>'
   +'<div class="big3"><span><i>AVG</i>'+L.avg+'</span><span><i>OB%</i>'+L.obp+'</span><span><i>SLG</i>'+L.slg+'</span><span><i>RP7</i>'+L.rp7+'</span></div>'
   +'<table class="bpT"><tr><th>OB</th><th>PA</th><th>H</th><th>1B</th><th>2B</th><th>3B</th><th>HR</th><th>BB</th><th>K</th></tr><tr>'+[(q.h|0)+(q.bb|0),(q.ab|0)+(q.bb|0),q.h|0,q.b1|0,q.b2|0,q.b3|0,q.hr|0,q.bb|0,q.k|0].map(v=>'<td>'+v+'</td>').join('')+'</tr></table>'
   +(()=>{ const g=(t,hd,vals)=>'<div class="bpG"><div class="gh">'+t+'</div><table class="bpT"><tr>'+hd.map(x=>'<th>'+x+'</th>').join('')+'</tr><tr>'+vals.map(v=>'<td>'+v+'</td>').join('')+'</tr></table></div>';
     return g('CONTACT',['Strikes hit','Of swings','AVG strikes','AVG balls'],[q.swings?Math.round(100*(q.swk|0)/q.swings)+'%':'-',(q.swk|0)+'/'+(q.swings|0),bpAvg(q.hS,q.abS),bpAvg(q.hB,q.abB)])
       +g('OUTS',['Ground','Fly','Pop','Line','Foul'],[(q.go|0)+(q.o1|0),q.fo|0,q.po|0,q.lo|0,q.fl|0])
       +g('PITCHES',['Count','Pitches','Swings','Misses','Fouls','Takes'],[(S.balls|0)+'-'+(S.strikes|0),q.pitches|0,q.swings|0,q.miss|0,q.fouls|0,q.takes|0])
       +g('POWER',['Avg HR','Longest'],[q.hr?Math.round(q.hd/q.hr)+' ft':'-',q.long?q.long+' ft':'-']); })()
   +'<div class="last">'+(q.last?'Last: <b>'+q.last+'</b>':'')+'</div>'
   +'<div class="dbBtns"><button type="button" id="bpReset" title="Start this BP session over: all stats back to zero">Reset BP</button><button type="button" id="bpQuit">Quit BP</button></div>';
  h.querySelector('#bpQuit').onclick=e=>{ e.stopPropagation(); bpQuit(); }; { const rb=h.querySelector('#bpReset'); if(BP.rsArm && Date.now()<BP.rsArm){ rb.textContent='Press again to reset'; rb.style.background='#c8102e'; } rb.onclick=e=>{ e.stopPropagation(); e.currentTarget.blur(); if(!(BP.rsArm && Date.now()<BP.rsArm)){ BP.rsArm=Date.now()+3000; bpHud(); setTimeout(()=>{ if(BP.rsArm && Date.now()>=BP.rsArm){ BP.rsArm=0; bpHud(); } },3100); return; } BP.rsArm=0; const o=BP.st, q=bpNew(); q.name=o.name; q.def=o.def; q.real=o.real; BP.st=q; BP.cur=null; BP.swung=null; BP.contact=null; BP.strike=null; S.balls=1; S.strikes=1; S.paPitches=0; try{ renderCount(); }catch(_){} bpSaveCur(); bpHud(); try{ log('Batting practice reset. Stats start over.'); }catch(_){} }; } }   /* bpreset 2026-12-07 */
function bpAvg(h,ab){ ab=ab|0; return ab?((h|0)/ab).toFixed(3).replace(/^0(?=\.)/,''):'-'; }
function bpCareer(){ try{ return JSON.parse(LS('sbBpStats')||'{}')||{}; }catch(e){ return {}; } }
const BPK=['pitches','takes','swings','swk','miss','fouls','ab','h','bb','k','abS','hS','abB','hB','b1','b2','b3','hr','go','fo','po','lo','fl','o1','hd'];
function bpQuit(){ const q=BP.st; if(!q) return; let w=$('teamPick'); if(w) w.remove(); w=document.createElement('div'); w.id='teamPick'; w.className='home';
  const C=bpCareer()[q.name], L=bpLine(q), cl=C?bpLine(C):null, td='<td style="text-align:right;padding:3px 6px">';
  const row=(lab,o,l)=>'<tr style="border-top:1px solid #24364a"><td style="padding:4px">'+lab+'</td>'+td+((o.ab|0)+(o.bb|0))+'</td>'+td+o.ab+'</td>'+td+o.h+'</td>'+td+o.b2+'</td>'+td+o.b3+'</td>'+td+o.hr+'</td>'+td+(o.bb|0)+'</td>'+td+(o.k|0)+'</td>'+td+l.avg+'</td>'+td+l.obp+'</td>'+td+l.slg+'</td>'+td+'<b style="color:#ff4d5a">'+l.rp7+'</b></td>'+td+(o.swings?Math.round(100*(o.swk|0)/o.swings)+'%':'-')+'</td>'+td+bpAvg(o.hS,o.abS)+'</td>'+td+bpAvg(o.hB,o.abB)+'</td>'+td+(o.hr?Math.round(o.hd/o.hr)+' ft':'-')+'</td>'+td+(o.long?o.long+' ft':'-')+'</td></tr>';
  const th='<tr style="color:#9fc3e8;font:600 13px Inter,system-ui,sans-serif"><td></td>'+['PA','AB','H','2B','3B','HR','BB','K','AVG','OB%','SLG','RP7','Strikes hit','AVG strikes','AVG balls','Avg HR','Longest'].map(x=>td+x+'</td>').join('')+'</tr>';
  w.innerHTML='<div class="hsCard"><h1>Batting Practice</h1><div class="dbChamp">'+q.name+'</div><div class="hsSub">vs '+q.def+' defense · '+(q.real?'real pitching':'BP pitching')+' · '+q.pitches+' pitches, '+q.swings+' swings, '+q.miss+' misses, '+q.fouls+' fouls, '+q.takes+' takes</div>'
   +'<table style="width:100%;font:500 15px Inter,system-ui,sans-serif;border-collapse:collapse">'+th+row('This session',q,L)+(C?row('Saved BP total',C,cl):'')+'</table>'
   +'<div class="hsNote">Outs this session: ground out '+(q.go+(q.o1|0))+', fly out '+q.fo+', pop out '+q.po+', line out '+q.lo+', foul out '+q.fl+'. BP stats are kept apart from game stats. RP7 = 7 × SLG ÷ (1 − OBP); OBP = (hits + walks) ÷ (at bats + walks).</div>'
   +'<div class="hsGo"><button type="button" id="bpSave">Save BP stats</button><button type="button" class="sec" id="bpNoSave">Don\'t save</button><button type="button" class="sec" id="bpBack">Keep hitting</button></div></div>';
  document.body.appendChild(w); for(const ev of ['keydown','keyup','keypress']) w.addEventListener(ev,x=>x.stopPropagation());
  const done=()=>{ LS('sbBpCur',null); BP.st=null; if(window.__phBp){ window.__phBp(); return; } showHome('quit'); };
  w.querySelector('#bpSave').onclick=()=>{ const all=bpCareer(), c=all[q.name]=all[q.name]||{sessions:0, long:0}; for(const k of BPK) c[k]=(c[k]|0)+(q[k]|0); c.long=Math.max(c.long|0,q.long|0); c.sessions++; c.lastAt=Date.now(); LS('sbBpStats',JSON.stringify(all)); done(); };
  w.querySelector('#bpNoSave').onclick=done; w.querySelector('#bpBack').onclick=()=>w.remove(); }
/* bpdef 2026-12-28 (DW): Dan Smith plays defense in batting practice (all his fielders are made in 3D) unless another team is picked. A new key, so the old saved picks don't count */
window.__bpSetup=function(){ if(!BP.on||BP.setup) return; BP.setup=true; const p=dbPlayer(LS('sbBpBatter')||''), D=window.__bpDefTeam();
  if(!p){ BP.on=false; window.__bpOn=false; LS('sbGameType','game'); return; }
  try{ BP.st=JSON.parse(LS('sbBpCur')||'null'); }catch(e){} if(!BP.st||BP.st.name!==p.name||!BP.st.t0) BP.st=Object.assign(bpNew(),{name:p.name}); BP.st.def=D.name;   /* a session in progress keeps its stats */ BP.st.real=LS('sbBpPitch')==='real';
  S.half=D===TEAMS[0]?1:0; batTeam().lineup=[p]; applySides(); S.order=0; S.outs=0; S.bases=[null,null,null,null]; S.balls=1; S.strikes=1; S.hrs=0; HR_LIMIT=0;
  window.__intro={done:true}; M.mode='cpuhit'; M.cpuSide=true; AUTOPITCH=false; window.__autoDef=true; bpSaveCur();
  setTimeout(()=>{ try{ setUpBatter(false); renderCount(); bpHud(); }catch(e){ console.error('bp',e); } },50); };
if(BP.on){ window.__bpSetup();
  const _kr=knuckleRate; knuckleRate=function(){ return (BP.on&&BP.st&&!BP.st.real)?0:_kr.apply(this,arguments); };   /* BP pitching: a tumbler */
  const _ap=autoPick; autoPick=function(){ const z=_ap.apply(this,arguments); return (BP.on&&BP.st&&!BP.st.real)?2:z; };   /* BP pitching: Strike-Mid every pitch (his normal misses still happen) */
  /* BP swing mark: see fold2 swing key */
  /* BP contact: see fold2 batted ball */
  /* BP announcer gate: see fold1 */
  const _wb=walkBatter; walkBatter=function(){ if(!BP.on) return _wb.apply(this,arguments); bpPA('bb','Walk','Ball three, walk.'); };
  const _ks=strikeoutStat; strikeoutStat=function(){ if(!BP.on) return _ks.apply(this,arguments); bpPA('k','Strikeout','Strikeout.'); };
  const _nb=newBatter; newBatter=function(){ if(!BP.on) return _nb.apply(this,arguments); S.paText=null; S.balls=1; S.strikes=1; S.outs=0; S.bases=[null,null,null,null]; S.paPitches=0; try{ renderCount(); }catch(e){} };
  const _fp=finishPlay; finishPlay=function(res,bb){ if(!BP.on) return _fp.apply(this,arguments);
    S.batted=null; S.battedPos=null; S.playing=false; ball=null; try{ bpRecord(res||{},bb||{}); }catch(e){ console.error('bp',e); }
    S.paText=null; S.outs=0; S.bases=[null,null,null,null]; if(!BP.keepCount){ S.balls=1; S.strikes=1; S.paPitches=0; } BP.keepCount=false; try{ renderCount(); }catch(e){} bpHud(); };
  __every(()=>{ try{ bpTick(); }catch(e){ console.error('bp',e); } },100); }
function bpPA(k,txt,say){ const q=BP.st; if(!q) return; q[k]=(q[k]|0)+1; q.last=txt; BP.paDone=true; setTimeout(()=>{ BP.say=true; try{ ANN.say(say, true); }catch(e){} BP.say=false; },60); bpSaveCur(); bpHud(); }
function bpCallOf(res){ if(res.bp) return res.bp; if(res.foulCatch) return {call:'FOUL OUT',out:1}; if(res.foul) return {call:'FOUL BALL',foul:1}; if(res.hr) return {call:'HOME RUN',hr:1,dist:res.dist};
  if(res.caught) return {call:'FLY OUT',out:1}; if(res.outAt1st) return {call:'GROUND OUT',out:1}; if(res.grd) return {call:'DOUBLE',tb:2}; return {call:'SINGLE',tb:1}; }
function bpRecord(res,bb){ const c=bpCallOf(res), q=BP.st; if(!q) return; const nice=c.call.charAt(0)+c.call.slice(1).toLowerCase();
  if(c.foul && (S.strikes|0)>=2){ c.foul=0; c.out=1; c.call='FOUL OUT'; }
  if(c.foul){ q.fouls++; q.last='Foul ball'; BP.keepCount=true; S.strikes=(S.strikes|0)+1; BP.say=true; try{ ANN.say('Foul.', true); }catch(e){} BP.say=false; }
  else { q.ab++; const onK=!!BP.hitStrike; if(onK) q.abS=(q.abS|0)+1; else q.abB=(q.abB|0)+1; if(!c.out){ if(onK) q.hS=(q.hS|0)+1; else q.hB=(q.hB|0)+1; } if(c.out){ const k={'GROUND OUT':'go','OUT AT 1ST':'o1','FLY OUT':'fo','POP OUT':'po','LINE OUT':'lo','FOUL OUT':'fl'}[c.call]||'go'; q[k]=(q[k]|0)+1; }
    else { q.h++; const tb=c.hr?4:(c.tb|0)||1; q[['','b1','b2','b3','hr'][tb]]++; if(c.hr){ const ft=c.dist|0; q.hd+=ft; q.long=Math.max(q.long|0,ft); } }
    q.last=c.hr?'Home run, '+(c.dist|0)+' ft':nice+(c.sub?' ('+c.sub+')':'');
    BP.say=true; try{ ANN.say(c.hr?'Home run, '+(c.dist|0)+' feet.':nice+'.', true); }catch(e){} BP.say=false; }
  BP.counted=BP.cur; bpSaveCur(); bpHud(); }
function bpTick(){ if(!BP.on||!BP.st) return; window.__autoDef=true; AUTOPITCH=false;
  if(ball && ball!==BP.cur && !ball.done){ BP.cur=ball; BP.strike=null; }
  if(BP.cur && BP.strike===null && ball===BP.cur && pendingResult && pendingResult.flight===ball.flight) BP.strike=!!(pendingResult.result||{}).isStrike;
  const busy=!PB.ok || batMissing() || S.pitchInFlight || S.playing || ball || window.__playLive || document.hidden || document.querySelector('.intro,.playball,#teamPick,header.open,#recView') || window.__paused || window.__pbWarm || ($('boxWrap') && !$('boxWrap').hidden);
  if(busy){ BP.idle=0; return; }
  if(LINEUP.length!==1 || (curBatter()||{}).name!==BP.st.name){ BP.setup=false; window.__bpSetup(); return; }   /* DW 2026-11-23: a game lineup showed up in BP: put the BP hitter back */
  { const tb=$('teamBox'); if(tb && tb.style.display!=='none') tb.style.display='none'; }
  if(BP.cur){ const q=BP.st, sw=BP.swung===BP.cur, hit=BP.contact===BP.cur; q.pitches++;
    if(sw||hit){ q.swings++; if(BP.strike) q.swk++; if(!hit){ q.miss++; q.last='Swing and miss'; } } else { q.takes++; q.last='Took '+(BP.strike?'a strike':'a ball'); }
    BP.cur=null; BP.swung=null; BP.contact=null; BP.strike=null; S.outs=0; S.bases=[null,null,null,null]; try{ renderCount(); }catch(e){} bpSaveCur(); bpHud(); }
  if(!BP.idle){ BP.idle=performance.now(); return; } if(performance.now()-BP.idle<1300) return; BP.idle=0;   /* bppause 2026-12-28 (DW: "pause a little longer between pitches"): 1.3 s, was 0.3 */
  try{ selectTarget(autoPick()); }catch(e){ console.error('bp pitch',e); } }

/* ===== DW 2026-11-25: Infield drill. Rapid-fire grounders at one infielder (slow rollers to lasers, at him / glove side / backhand).
   He plays them with the normal engine and throws to 1st by himself. Live sliders tune how fielders move (drill only). ===== */
const DRILL={on:false, last:null, next:0, n:0, log:[], busyAt:0};
const DR_TYPES=[['roll','Slow roller',25,35,-12,-7],['slow','Slow grounder',40,55,-7,-3],['med','Medium grounder',60,75,-5,-1],['hard','Hard grounder',80,95,-4,0],['laser','Laser',100,112,-3,1]];
const DR_DIRS=[['at','Right at him'],['glove','Glove side'],['back','Backhand'],['fglove','Far glove side'],['fback','Far backhand']];
const DR_SL=[['react','Reaction time',0.5,1.5,0.05,1,'x'],['accel','Acceleration',0.5,1.6,0.05,1,'x'],['speed','Top speed (vs Range)',0.7,1.3,0.02,1,'x'],['reach','Glove reach',0.6,1.6,0.05,1,'x'],['dive','Dive reach',0.5,1.6,0.05,1,'x'],['run','Runner speed',20,99,1,50,''],['arm','Throw speed',0.6,1.3,0.02,1,'x']];
function drSet(){ const D0={react:1,accel:1,speed:1,reach:1,dive:1,run:50,arm:1}; try{ const o=JSON.parse(LS('sbDrill')||'null'); if(o){ o.tune=Object.assign({},D0,o.tune||{}); return o; } }catch(e){} return {auto:0, pos:'3B', types:{roll:1,slow:1,med:1,hard:1,laser:1}, dirs:{at:1,glove:1,back:1,fglove:1,fback:1}, every:4, slow:false, tune:D0}; }
function drSave(o){ LS('sbDrill',JSON.stringify(o)); }
function drApply(o){ const T=o.tune; window.__dT={react:T.react,speed:T.speed,dive:T.dive,arm:T.arm}; window.__drillRun=T.run; try{ window.__dTapply&&window.__dTapply({accel:T.accel,reach:T.reach}); }catch(e){} window.__slowMo=o.slow?0.35:1; }
function drPanel(){ let w=$('drillPanel'); if(w) return w; const o=drSet(); w=document.createElement('div'); w.id='drillPanel';
  w.style.cssText="position:fixed;right:10px;top:60px;z-index:70;width:300px;max-height:calc(100vh - 80px);overflow:auto;background:rgba(8,14,22,.92);border:1px solid #2c4560;border-radius:10px;padding:10px 12px;color:#e8eef5;font:500 13px/1.35 Inter,system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.5)";
  const ck=(grp,k,lab,on)=>'<label style="display:block"><input type="checkbox" data-g="'+grp+'" data-k="'+k+'"'+(on?' checked':'')+'> '+lab+'</label>';
  w.innerHTML='<div style="font:700 18px \'Barlow Condensed\',system-ui,sans-serif;letter-spacing:.06em;color:#ff4d5a">INFIELD DRILL</div>'
   +'<div style="margin:6px 0">Fielder <select id="drPos">'+['3B','SS','MI','2B','1B','P'].map(p=>'<option'+(p===o.pos?' selected':'')+'>'+p+'</option>').join('')+'</select> &nbsp;Every <select id="drEvery">'+[2,3,4,5,6,8].map(n=>'<option value="'+n+'"'+(n==o.every?' selected':'')+'>'+n+' s</option>').join('')+'</select></div>'
   +'<div style="display:flex;gap:14px"><div><b>Balls</b>'+DR_TYPES.map(t=>ck('types',t[0],t[1]+' <small style="color:#9fb3c8">'+t[2]+'-'+t[3]+'</small>',o.types[t[0]])).join('')+'</div>'
   +'<div><b>Where</b>'+DR_DIRS.map(d=>ck('dirs',d[0],d[1],o.dirs[d[0]])).join('')+'<label style="display:block;margin-top:6px"><input type="checkbox" id="drSlow"'+(o.slow?' checked':'')+'> Slow motion</label><label style="display:block" title="Off: you throw with W A D S X (2nd, 3rd, 1st, pitcher, home). On: he throws to 1st by himself"><input type="checkbox" id="drAuto"'+(o.auto?' checked':'')+'> Computer throws</label></div></div>'
   +'<div style="display:flex;gap:6px;margin:8px 0;flex-wrap:wrap"><button type="button" id="drGo">Start</button><button type="button" id="drOne">One ball</button><button type="button" id="drRep">Repeat last</button><button type="button" id="drPause">Pause (Space)</button><button type="button" id="drClose">Close</button></div>'+'<details><summary style="cursor:pointer"><b>Fielder ratings (this session only)</b></summary><div id="drRat"></div><button type="button" id="drRatReset" style="margin-top:6px">Reset to real ratings</button></details>'
   +'<details open><summary style="cursor:pointer"><b>Movement (drill only)</b></summary>'+DR_SL.map(q=>'<label style="display:block;margin-top:4px">'+q[1]+' <b id="drv_'+q[0]+'">'+o.tune[q[0]]+q[6]+'</b><input type="range" style="width:100%" data-t="'+q[0]+'" min="'+q[2]+'" max="'+q[3]+'" step="'+q[4]+'" value="'+o.tune[q[0]]+'"></label>').join('')
   +'<div style="display:flex;gap:6px;margin-top:6px"><button type="button" id="drCopy">Copy settings</button><button type="button" id="drReset">Reset</button></div><div id="drCopied" style="color:#9fe39f;font-size:12px"></div></details>'
   +'<div style="margin-top:8px"><b>Results</b> <span id="drTally" style="color:#9fb3c8"></span></div><div id="drLog" style="font-size:12px"></div>';
  document.body.appendChild(w); for(const ev of ['keydown','keyup','keypress']) w.addEventListener(ev,x=>{ if((x.code==='Space'||x.key===' ') && !/^(INPUT|SELECT|TEXTAREA)$/.test(x.target.tagName||'') || (x.code==='Space' && x.target.type==='range')){ x.preventDefault(); x.stopPropagation(); if(x.type==='keydown' && !x.repeat) drPauseToggle(); return; } x.stopPropagation(); });
  $('drPause').onclick=e=>{ e.target.blur(); drPauseToggle(); }; drRatUI(); $('drPos').addEventListener('change',()=>setTimeout(drRatUI,0)); $('drRatReset').onclick=()=>{ DRILL.rOv={}; try{ sendDefense(); }catch(e){} setTimeout(drRatUI,50); };
  const save=()=>{ const n=drSet(); n.pos=$('drPos').value; n.every=+$('drEvery').value; n.slow=$('drSlow').checked; n.auto=$('drAuto').checked?1:0; for(const c of w.querySelectorAll('input[data-g]')) n[c.dataset.g][c.dataset.k]=c.checked?1:0; for(const r of w.querySelectorAll('input[data-t]')){ n.tune[r.dataset.t]=+r.value; $('drv_'+r.dataset.t).textContent=(+r.value)+(r.dataset.t==='run'?'':'x'); } drSave(n); if(DRILL.on) drApply(n); };
  w.addEventListener('change',save); w.addEventListener('input',save);
  $('drGo').onclick=()=>{ if(DRILL.on) drStop(); else drStart(); };
  $('drOne').onclick=()=>{ drStart(true); drFire(); };
  $('drRep').onclick=()=>{ if(!DRILL.last) return; drStart(true); drFire(DRILL.last); };
  $('drClose').onclick=()=>{ drStop(); w.remove(); };
  $('drCopy').onclick=()=>{ const o=drSet(), T=o.tune, txt='Infield drill settings: reaction '+T.react+'x, acceleration '+T.accel+'x, top speed '+T.speed+'x, glove reach '+T.reach+'x, dive reach '+T.dive+'x, throw speed '+T.arm+'x, runner speed '+T.run+'.'; try{ navigator.clipboard.writeText(txt); }catch(e){} $('drCopied').textContent='Copied: '+txt; };
  $('drReset').onclick=()=>{ const o=drSet(); o.tune={react:1,accel:1,speed:1,reach:1,dive:1,run:50,arm:1}; drSave(o); w.remove(); drPanel(); if(DRILL.on) drApply(o); };
  return w; }

const DR_RAT=[['field','Range / fielding'],['firstStep','First step'],['hands','Hands'],['diving','Diving'],['arm','Arm'],['throwAcc','Throw accuracy']];
function drLevel(v){ return 30-Math.max(0,Math.min(29,Math.round((99-(v??50))/(98/29)))); }
function drPauseToggle(){ try{ const on=!window.__paused; window.__setPaused(on); const b=$('drPause'); if(b) b.textContent=on?'Resume (Space)':'Pause (Space)'; }catch(e){ console.error('drill pause',e); } }
function drRatApply(){ const ov=DRILL.rOv||{}; for(const p in ov){ const r=window.__fldR&&window.__fldR(p); if(r) Object.assign(r,ov[p]); } }
function drRatUI(){ const box=$('drRat'); if(!box) return; const pos=$('drPos').value, r=(window.__fldR&&window.__fldR(pos))||{}; DRILL.rOv=DRILL.rOv||{}; const ov=DRILL.rOv[pos]||{};
  box.innerHTML='<div style="color:#9fb3c8;font-size:12px">'+pos+(r.name?' · '+r.name:'')+'. 99 = level 30 (Elite+). Changes last until you reset, leave the drill or reload; they are never saved to the roster.</div>'+DR_RAT.map(([k,l])=>{ const v=Math.round(ov[k]??r[k]??(k==='field'?(r.range??50):50)); return '<label style="display:block;margin-top:4px">'+l+' <b id="drr_'+k+'">'+v+' (level '+drLevel(v)+')</b><input type="range" style="width:100%" data-r="'+k+'" min="1" max="99" step="1" value="'+v+'"></label>'; }).join('');
  box.oninput=e=>{ const k=e.target.dataset.r; if(!k) return; e.stopPropagation(); const v=+e.target.value; (DRILL.rOv[pos]=DRILL.rOv[pos]||{})[k]=v; $('drr_'+k).textContent=v+' (level '+drLevel(v)+')'; drRatApply(); }; box.onchange=e=>e.stopPropagation(); }
function drStart(paused){ const o=drSet(); if(!DRILL.on){ DRILL.on=true; window.__drillOn=true; DRILL.keep={outs:S.outs, bases:(S.bases||[]).slice(), balls:S.balls, strikes:S.strikes}; DRILL.save={ad:window.__autoDef, ap:AUTOPITCH}; DRILL.n=0; DRILL.log=[]; DRILL.tally={out:0,safe:0,err:0,through:0}; }
  DRILL.auto=!paused; DRILL.next=performance.now()+600; drApply(o); S.outs=0; S.bases=[null,null,null,null]; try{ renderCount(); }catch(e){} const b=$('drGo'); if(b) b.textContent=DRILL.auto?'Stop':'Start'; }
function drStop(){ if(!DRILL.on) return; if(DRILL.rOv && Object.keys(DRILL.rOv).length){ DRILL.rOv={}; try{ sendDefense(); }catch(e){} } if(window.__paused) try{ window.__setPaused(false,true); }catch(e){} DRILL.on=false; DRILL.auto=false; window.__drillOn=false; window.__dT=null; window.__slowMo=1; try{ window.__dTapply&&window.__dTapply(null); }catch(e){} if(DRILL.save){ window.__autoDef=DRILL.save.ad; AUTOPITCH=DRILL.save.ap; } if(DRILL.keep){ Object.assign(S,DRILL.keep); DRILL.keep=null; try{ renderCount(); }catch(e){} } const b=$('drGo'); if(b) b.textContent='Start'; if(!FIELD_VIEW && !S.playing){ $('field3d').classList.remove('show'); F3D.call('setActive', false); } }
function drPick(){ const o=drSet(), T=DR_TYPES.filter(t=>o.types[t[0]]), D=DR_DIRS.filter(d=>o.dirs[d[0]]); const t=(T.length?T:DR_TYPES)[Math.floor(Math.random()*(T.length||5))], d=(D.length?D:DR_DIRS)[Math.floor(Math.random()*(D.length||3))];
  const sp=(window.__alignSpot&&window.__alignSpot(o.pos))||{'3B':[-55,69],'SS':[-42,118],'MI':[8,127],'2B':[40,114],'1B':[55,69],'P':[0,window.__PARK==='pap'?38:50]}[o.pos], R=Math.hypot(sp[0],sp[1]), a0=Math.atan2(sp[0],sp[1])*180/Math.PI;
  const far=d[0][0]==='f'; let lat=d[0]==='at'?(Math.random()*4-2):(/glove/.test(d[0])?1:-1)*(far?22+Math.random()*12:10+Math.random()*10);   /* DW 2026-11-25: make them move: 10-20 ft, far 22-34 ft */   /* feet across at his depth: glove side = his left */
  if(o.pos==='P') lat=d[0]==='at'?(Math.random()*2-1):(/glove/.test(d[0])?1:-1)*(far?4+Math.random()*3:1.5+Math.random()*2.5);   /* DW 2026-11-25: back at the pitcher (glove side = his left) */
  const ev=Math.round(t[2]+Math.random()*(t[3]-t[2])), la=o.pos==='P'?Math.round(-4+Math.random()*16):Math.round(t[4]+Math.random()*(t[5]-t[4])), spray=Math.max(-44,Math.min(44,a0+lat/R*180/Math.PI));
  return {type:t[0], tname:t[1], dir:d[0], dname:d[1], lat:Math.round(lat), ev, la, spray:Math.round(spray*10)/10, pos:o.pos}; }
function drFire(again){ if(!DRILL.on || S.playing || ball || S.pitchInFlight || !F3D.ready) return false; const q=again||drPick(); DRILL.last=q; DRILL.cur=q; DRILL.n++; window.__drillInfo=null;
  S.outs=0; S.bases=[null,null,null,null]; window.__drillAuto=!!drSet().auto; AUTOPITCH=false; drRatApply();
  const bb={ev:q.ev, la:q.la, spray:q.spray, q:1, spin:0, cut:0, knuckle:0, mishit:null, swing:'Drill'}; showField3D(bb); return true; }
function drRecord(res){ const q=DRILL.cur, I=window.__drillInfo||{}; if(!q) return; DRILL.cur=null; const nm=p=>String((NAME&&NAME[p])||p||'').replace(/ \(.*\)/,'');
  let play; if(I.kind==='OF') play='Got through to '+I.pos; else if(I.pos && I.pos!==q.pos) play=I.pos+' took it'; else play=I.how==='diving stop'||I.dove?'Diving stop':'Clean';
  if(I.diveMiss) play='Dove, missed'+(I.pos?', '+I.pos+' got it':'');
  if(I.bob==='body') play='Hit the pitcher and bounced away'; else if(I.bob==='ricochet') play='Off his glove, ricocheted away'; else if(I.bob==='whiff') play='Whiffed, it rolled on by'; else if(I.bob) play+=' · bobble ('+I.bob+')'; if(I.wild) play+=' · wild throw'; const err=(I.e||[]).length>0; if(err) play+=' · ERROR';
  const tm=(I.b1T!=null?'ball at 1st '+I.b1T.toFixed(2)+'s':'no throw to 1st')+(I.t1B!=null?', runner '+I.t1B.toFixed(2)+'s':'');
  const out=res&&res.outAt1st?'OUT':(I.res||(res&&res.safeAt1st?'SAFE':'')); const T=DRILL.tally; if(err) T.err++; if(I.kind==='OF') T.through++; if(out==='OUT') T.out++; else if(out==='SAFE') T.safe++;
  const line='<div style="border-top:1px solid #24364a;padding:3px 0"><b>#'+DRILL.n+'</b> '+q.tname+' '+q.ev+' mph, '+q.dname.toLowerCase()+'<br><span style="color:'+(out==='OUT'?'#9fe39f':'#ffb3a8')+'">'+(out||'-')+'</span> · '+play+'<br><span style="color:#9fb3c8">'+tm+'</span></div>';
  DRILL.log.unshift(line); DRILL.log=DRILL.log.slice(0,12); const L=$('drLog'); if(L) L.innerHTML=DRILL.log.join(''); const ta=$('drTally'); if(ta) ta.textContent=DRILL.n+' balls: '+T.out+' out, '+T.safe+' safe, '+T.err+' errors'+(T.through?', '+T.through+' through':'');
  const hl=$('hudPitch'); if(hl) hl.textContent='Drill #'+DRILL.n+': '+(out||'-')+' · '+play; }
{ const _sg=saveGame; saveGame=function(){ if(DRILL.on) return; return _sg.apply(this,arguments); }; const _st=selectTarget; selectTarget=function(){ if(DRILL.on) return; return _st.apply(this,arguments); };   /* W A S D X are throws in the drill, never a pitch */
  { let go=null; try{ go=sessionStorage.getItem('sbDrillGo'); sessionStorage.removeItem('sbDrillGo'); }catch(e){}   /* picked on the start screen */
    if(go){ const AUTOPITCH0=AUTOPITCH, t0=performance.now(), tk=setInterval(()=>{ try{ for(const b of document.querySelectorAll('button')) if(/^Skip/.test(b.textContent) && b.offsetParent) b.click();
        AUTOPITCH=false; if(!F3D.ready || !PB.ok || S.pitchInFlight || S.playing || ball || window.__playLive || document.querySelector('.intro,.playball,#teamPick') || window.__homeHold){ if(performance.now()-t0>60000) clearInterval(tk); return; }
        clearInterval(tk); if(go==='drill'){ drPanel(); drStart(); } else { const ap=AUTOPITCH0; setPractice_(true); const k2=setInterval(()=>{ if(window.FIELD3D && FIELD3D.practiceOn && FIELD3D.practiceOn()) AUTOPITCH=false; else { clearInterval(k2); AUTOPITCH=ap; } },300); } }catch(e){ console.error('drill go',e); } },400); } }
  const _fp=finishPlay; finishPlay=function(res,bb){ if(!DRILL.on || !bb || bb.swing!=='Drill') return _fp.apply(this,arguments);
    S.batted=null; S.battedPos=null; S.playing=false; ball=null; try{ drRecord(res); }catch(e){ console.error('drill',e); } S.outs=0; S.bases=[null,null,null,null]; try{ renderCount(); }catch(e){} DRILL.next=performance.now()+((window.__drillInfo&&window.__drillInfo.b1T!=null)?400:drSet().every*1000); };   /* caught at 1st: the next one right away */
  /* drill announcer gate: see fold1 */
  __every(()=>{ try{ { const pb=$('drPause'); if(pb){ const t=window.__paused?'Resume (Space)':'Pause (Space)'; if(pb.textContent!==t) pb.textContent=t; } } if(!DRILL.on) return; window.__drillAuto=!!drSet().auto; AUTOPITCH=false; if(F3D.ready && !$('field3d').classList.contains('show')){ $('field3d').classList.add('show'); F3D.call('setActive', true); } if(!DRILL.auto) return; if(document.hidden || window.__paused || document.querySelector('header.open')) return; if(performance.now()<DRILL.next) return; if(!drFire()) DRILL.next=performance.now()+300; }catch(e){ console.error('drill',e); } },150);
  setTimeout(()=>{ const b=$('btnDrill'); if(b) b.onclick=e=>{ e.target.blur(); e.stopPropagation(); try{ const h=document.querySelector('header'); h.classList.remove('open'); }catch(_){} if($('drillPanel')){ drStop(); $('drillPanel').remove(); } else drPanel(); }; },0); }
function bpSummary(){ try{ const q=JSON.parse(LS('sbBpCur')||'null'); if(q && q.name){ const L=bpLine(q); return q.name+' vs '+q.def+' defense · '+q.ab+' AB, '+q.h+' H, '+q.hr+' HR, '+(q.bb|0)+' BB · AVG '+L.avg+', OBP '+L.obp+', RP7 '+L.rp7; } }catch(e){} return null; }
window.rp7Of=function(x){ const pa=x.PA|0, ab=(x.AB|0)||Math.max(0,pa-(x.BB|0)); if(!pa||!ab) return ''; const ob=((x.OB!=null?x.OB:(x.H|0)+(x.BB|0))|0)/pa; if(ob>=1) return ''; const slg=((x['1B']|0)+2*(x['2B']|0)+3*(x['3B']|0)+4*(x.HR|0))/ab; return (7*slg/(1-ob)).toFixed(1); };   /* DW 2026-11-23 */
function dbNext(){ const d=DB.st; d.i++; if(d.i>=d.list.length){
    if(d.round<d.plan.length-1){ d.past.push({label:dbRoundName(d,d.round), list:d.list}); const adv=dbRank(d.list).slice(0,d.plan[d.round+1]).map(q=>q.name);
      const keep=d.list.filter(q=>adv.includes(q.name)).reverse();   /* fewest home runs hits first, like the real derby */
      keep.sort((a,c)=>(a.hr|0)-(c.hr|0)||(a.long|0)-(c.long|0)); d.round++; d.i=0; d.list=keep.map(q=>dbNew(q.name));
      const ps=d.list.map(q=>dbPlayer(q.name)); TEAMS[0].lineup=ps; LINEUP.splice(0,LINEUP.length,...ps); S.order=0; S.balls=1; S.strikes=1; setUpBatter(false); dbSave(); dbHud();
      const rn=dbRoundName(d,d.round); try{ ANN.say(rn+'! '+d.list.map(q=>q.name).join(', ')+'.', true); }catch(e){} dbCard(rn.toUpperCase(), d.list.map(q=>q.name).join(' · '), 4500); return; }
    d.over=true; dbSave(); dbHud(); dbEnd(); return; }
  S.order=d.i; S.balls=1; S.strikes=1; setUpBatter(false); dbSave(); setTimeout(dbHud,60); const p=d.list[d.i]; try{ ANN.say('Now up, '+(window.__hitName?window.__hitName(p.name):p.name)+'.', true); }catch(e){}
  dbCard('NOW UP', p.name, 2600); }
function dbCard(a,b,ms){ const c=document.createElement('div'); c.id='teamPick'; c.style.cssText='position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:80;background:rgba(8,14,22,.9);border:2px solid #ff4d5a;border-radius:12px;padding:12px 30px;text-align:center;font-family:"Barlow Condensed",system-ui,sans-serif;color:#fff;pointer-events:none';
  c.innerHTML='<div style="font-size:18px;letter-spacing:.1em;color:#ff4d5a">'+a+'</div><div style="font-size:40px;font-weight:700">'+b+'</div>'; document.body.appendChild(c); DB.wait=performance.now()+ms; setTimeout(()=>c.remove(),ms); }
/* derby stats, kept apart from game stats: every finished derby adds to sbDerbyStats */
function dbCareer(){ try{ return JSON.parse(LS('sbDerbyStats')||'{}')||{}; }catch(e){ return {}; } }
function dbAddCareer(d,champs){ if(d.counted) return; const C=dbCareer(), seen={};
  for(const R of d.past.concat([{list:d.list}])) for(const q of R.list){ const c=C[q.name]=C[q.name]||{derbies:0, wins:0, rounds:0, hr:0, pitches:0, tkAll:0, hd:0, long:0};
    if(!seen[q.name]){ seen[q.name]=1; c.derbies++; } c.rounds++; c.hr+=q.hr|0; c.pitches+=q.sw|0; c.tkAll+=q.tkAll|0; c.sws=(c.sws|0)+(q.sws|0); c.sws_k=(c.sws_k|0)+(q.sws_k|0); c.hd+=q.hd|0; c.long=Math.max(c.long,q.long|0); }
  for(const n of champs) if(C[n]) C[n].wins++; LS('sbDerbyStats',JSON.stringify(C)); d.counted=true; dbSave(); }
function dbEnd(){ const d=DB.st, rk=dbRank(d.list), top=rk[0], champs=rk.filter(q=>(q.hr|0)===(top.hr|0)&&(q.long|0)===(top.long|0)&&dbAvg(q)===dbAvg(top)).map(q=>q.name);
  dbAddCareer(d,champs); const C=dbCareer(), title=champs.length>1?'The Home Run Derby Champions are '+champs.join(' and '):'The Home Run Derby Champion is '+champs[0];
  let w=$('teamPick'); if(w) w.remove(); w=document.createElement('div'); w.id='teamPick'; w.className='home';
  const th='<tr style="color:#9fc3e8;font:600 13px Inter,system-ui,sans-serif"><td></td><td></td><td style="text-align:right">HR</td><td style="text-align:right">Strikes hit</td><td style="text-align:right">Takes</td><td style="text-align:right">Avg HR</td><td style="text-align:right">Longest</td></tr>';
  const row=(q,k,hi)=>'<tr style="border-top:1px solid #24364a'+(hi?';color:#ff4d5a':'')+'"><td style="padding:5px">'+(k+1)+'</td><td>'+q.name+'</td><td style="text-align:right">'+(q.hr|0)+'</td><td style="text-align:right">'+dbPct(q.sws_k|0,q.sws|0)+'</td><td style="text-align:right">'+(q.tkAll|0)+'</td><td style="text-align:right">'+(dbAvg(q)?dbAvg(q)+' ft':'-')+'</td><td style="text-align:right">'+(q.long?q.long+' ft':'-')+'</td></tr>';
  const rounds=[{label:dbRoundName(d,d.round),list:d.list}].concat([...d.past].reverse());
  const car=Object.entries(C).map(([n,c])=>({name:n,...c})).sort((a,c)=>c.hr-a.hr||c.wins-a.wins);
  w.innerHTML='<div class="hsCard"><h1>Home Run Derby</h1><div class="dbChamp">'+title+'!</div>'
   +'<div class="hsSub">'+champs.map(n=>{ const q=d.list.find(x=>x.name===n)||{}; return n+': '+(q.hr|0)+' home run'+((q.hr|0)===1?'':'s')+(q.long?', longest '+q.long+' ft':''); }).join(' · ')+(champs.length===1&&rk[1]&&(rk[1].hr|0)===(top.hr|0)?' (longest home run breaks the tie)':'')+'</div>'
   +'<table style="width:100%;font:500 15px Inter,system-ui,sans-serif;border-collapse:collapse">'+rounds.map(R=>(R.label?'<tr><td colspan="7" style="padding:10px 5px 3px;color:#9fc3e8;font:700 16px Barlow Condensed,system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase">'+R.label+'</td></tr>':'')+th+dbRank(R.list).map((q,k)=>row(q,k,champs.includes(q.name)&&R.list===d.list)).join('')).join('')+'</table>'
   +'<details style="margin-top:12px"><summary style="cursor:pointer;color:#9fc3e8;font:700 16px Barlow Condensed,system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase">All derbies (derby stats only, not game stats)</summary>'
   +'<table style="width:100%;font:500 14px Inter,system-ui,sans-serif;border-collapse:collapse;margin-top:6px"><tr style="color:#9fc3e8;font-size:12.5px"><td>Hitter</td><td style="text-align:right">Derbies</td><td style="text-align:right">Titles</td><td style="text-align:right">HR</td><td style="text-align:right">Pitches</td><td style="text-align:right">Strikes hit</td><td style="text-align:right">Takes</td><td style="text-align:right">Avg HR</td><td style="text-align:right">Longest</td></tr>'
   +car.map(c=>'<tr style="border-top:1px solid #24364a"><td style="padding:4px 0">'+c.name+'</td><td style="text-align:right">'+c.derbies+'</td><td style="text-align:right">'+c.wins+'</td><td style="text-align:right">'+c.hr+'</td><td style="text-align:right">'+c.pitches+'</td><td style="text-align:right">'+dbPct(c.sws_k|0,c.sws|0)+'</td><td style="text-align:right">'+c.tkAll+'</td><td style="text-align:right">'+(c.hr?Math.round(c.hd/c.hr)+' ft':'-')+'</td><td style="text-align:right">'+(c.long?c.long+' ft':'-')+'</td></tr>').join('')+'</table></details>'
   +'<div class="hsGo"><button type="button" id="dbAgain">New derby</button><button type="button" class="sec" id="dbGame">Play a game</button></div></div>';
  document.body.appendChild(w); if(/[?&]mp=1/.test(location.search)){ const g=w.querySelector('.hsGo');   /* backlobby 2026-12-29 (DW: "person got stuck on this screen"): this card covers the top bar with Close game, so it needs its own way back */
      g.querySelectorAll('button').forEach(b=>b.style.display='none'); g.style.cssText='position:sticky;bottom:-20px;margin:14px -22px -20px;padding:12px 22px 16px;background:#0e1620;justify-content:center;border-top:1px solid #2d4258';
      const b=document.createElement('button'); b.type='button'; b.id='dbLobby'; b.textContent='Back to lobby'; let gone=false;
      const out=e=>{ e.preventDefault(); e.stopPropagation(); if(gone) return; gone=true; setTimeout(()=>{ gone=false; },3000); const x=document.getElementById('exitBtn'); if(x) x.click(); else location.replace('lobby/'); };
      b.onclick=out; b.onpointerup=out; g.appendChild(b); } w.querySelector('#dbAgain').onclick=()=>showHome('new'); w.querySelector('#dbGame').onclick=()=>{ LS('sbGameType','game'); showHome('new'); };
  try{ window.__redrawBug && window.__redrawBug(); }catch(e){} try{ ANN.say(title+'!', true); }catch(e){} }
function dbTick(){ const d=DB.st; if(!DB.on||!d||d.over) return; window.__autoDef=true; AUTOPITCH=performance.now()>DB.wait && !window.__lbHold && !window.__pbTurn;
  if(ball && ball!==DB.cur && !ball.done){ DB.cur=ball; DB.strike=null; DB.contact=null; }
  if(DB.cur && DB.strike===null && ball===DB.cur && pendingResult && pendingResult.flight===ball.flight) DB.strike=!!(pendingResult.result||{}).isStrike;
  if(!DB.cur || ball || S.pitchInFlight || S.playing || window.__playLive){ DB.idle=0; return; }
  if(!DB.idle){ DB.idle=performance.now(); return; } if(performance.now()-DB.idle<1200) return; DB.idle=0;   /* the pitch (and any hit) has really finished */
  const p=d.list[d.i], swung=DB.swung===DB.cur, hitIt=DB.contact===DB.cur; DB.cur=null; DB.swung=null;
  if(swung || hitIt){ p.sws=(p.sws|0)+1; if(DB.strike) p.sws_k=(p.sws_k|0)+1; } DB.strike=null; DB.contact=null;   /* DW 2026-11-23: strikes swung at / all swings */
  if(swung || hitIt || window.__dbReal) p.sw=(p.sw|0)+1; else { p.tkAll=(p.tkAll|0)+1; if((p.tk|0)>=2) p.sw=(p.sw|0)+1; else p.tk=(p.tk|0)+1; }
  S.outs=0; S.bases=[null,null,null,null]; if(!window.__dbReal){ S.balls=1; S.strikes=1; } S.hrs=0; if(S.order!==d.i){ S.order=d.i; setUpBatter(false); } try{ renderCount(); }catch(e){}
  dbSave(); dbHud(); if((p.sw|0)>=DBN){ dbCard(p.name, (p.hr|0)+' HOME RUN'+((p.hr|0)===1?'':'S'), 2800); setTimeout(dbNext,2900); DB.wait=performance.now()+6000; } }

/* ---------- home screen ---------- */
function savedSummary(){ let g=null; try{ g=JSON.parse(LS('sbGameSave1')||'null'); }catch(e){} if(!g||g.v!==1) return null;   /* the game save; a derby has its own (sbDerbySave1) */
  const started=(g.inning||1)>1||g.half||g.outs||g.order||g.runs||Object.values(g.box||{}).some(x=>x&&x.PA); if(!started) return null;
  const h=g.half?1:0, vr=h?((g.other||{}).runs|0):(g.runs|0), hr=h?(g.runs|0):((g.other||{}).runs|0);
  let park=''; try{ park=$('selPark').selectedOptions[0].textContent.split(' (LF')[0]; }catch(e){}
  const md=MODES[LS('sbMode')]||'';
  return TEAMS[0].name+' '+vr+', '+TEAMS[1].name+' '+hr+' · '+(h?'Bottom':'Top')+' of the '+innLabel(g.inning||1).toLowerCase()+', '+(g.outs|0)+' out'+(park?' · '+park:'')+(md?' · '+md:''); }
function derbySummary(){ try{ const d=JSON.parse(LS('sbDerbyState')||'null'); if(d && !d.over && d.list && !(window.__lobbyDerby(d) && !/[?&]mp=1/.test(location.search))){ const p=d.list[d.i]||{}, rn=dbRoundName(d,d.round); return (rn?rn+' · ':'')+(p.name||'')+' up, '+Math.max(0,DBN-(p.sw|0))+' pitches left · leader '+derbyLeader(d); } }catch(e){} return null; }
function showHome(start){ if(/[?&]mp=1/.test(location.search)) return;   /* DW 12-19 (WW): in a lobby turn the new-game screen (pick the pitcher...) never opens */
  let w=$('teamPick'); if(w) w.remove(); const D=document, esc=t=>String(t==null?'':t).replace(/[<&>"]/g,'');
  const sum=savedSummary(), dsum=derbySummary(), onD=!!window.__derbyOn&&!!dsum, bsum=bpSummary(), onB=!!window.__bpOn&&!!bsum, names=TEAMS.map(t=>t.name).sort();
  const parks=[...$('selPark').options].map(o=>'<option value="'+esc(o.value)+'">'+esc(o.textContent)+'</option>').join('');
  const dirs=[...windSelect.options].filter(o=>!/city|random/.test(o.value)).map(o=>'<option value="'+o.value+'">'+esc(o.textContent)+'</option>').join('');
  const hrl=$('selHrLimit')?$('selHrLimit').innerHTML:'';
  const opt=(name,val,title,sub,on,dis)=>'<label class="hsOpt'+(on?' on':'')+(dis?' dis':'')+'"><input type="radio" name="'+name+'" value="'+val+'"'+(on?' checked':'')+'><span>'+title+(sub?'<small>'+sub+'</small>':'')+'</span></label>';
  const curMode=LS('sbMode')||'cpu', gt=LS('sbGameType')||'derby', dSel=(()=>{ try{ return JSON.parse(LS('sbDerbyPlayers')||'[]'); }catch(e){ return []; } })();
  window.__TOP_HIT=['Travis Clark','Kyle Pearson','Tyler Ervine','John Radich','Daniel Cayton','Joseph Capparelli','Mason Farmer','Bradley Jones','Joe Bennett','Everett Williams','Johnathon Williams','Phil Matte','Steele Lewis','Ryan Honeycutt','Austyn Dawe','Buddy Wolf'];   /* DW 2026-12-16: top 16 by in-game derby HR chance, bold in the picker (same list as lobby TOP_HIT) */
  const plList=TEAMS.filter(t=>!t.more).concat((()=>{ const G=window.__GUESTS||[], gr=[...new Set(G.map(p=>p.grp).filter(Boolean))]; return gr.map(n=>({name:n, lineup:G.filter(p=>p.grp===n||(p.also||[]).includes(n))})).concat([{name:'Other players', lineup:G.filter(p=>!p.grp && !TEAMS.some(t=>t.name===p.teamName) && !TEAMS.some(t=>(t.lineup0||t.lineup||[]).some(q=>q.name===p.name)))}].filter(t=>t.lineup.length)); })()).map(t=>'<h5>'+esc((TEAMS.includes(t)&&!/^\d{4} /.test(t.name)?'2026 ':'')+t.name)+'</h5>'+(t.lineup0||t.lineup).concat(TEAMS.includes(t)?(window.__GUESTS||[]).filter(g=>g.teamName===t.name&&!(t.lineup0||t.lineup).some(q=>q.name===g.name)):[]).map(p=>'<label'+''+'><input type="checkbox" class="hsDP" value="'+esc(p.name)+'"'+(dSel.includes(p.name)?' checked':'')+'> '+esc(p.name)+' <small style="opacity:.6;font-weight:700">'+((()=>{ try{ const k=rwKey(p.name); return k&&window.__RW[k]?!!window.__RW[k].lefty:!!p.lefty; }catch(e){ return !!p.lefty; } })()?'L':'R')+'</small></label>').join('')).join('');
  w=D.createElement('div'); w.id='teamPick'; w.className='home';
  w.innerHTML='<div class="hsCard"><h1>Softball</h1><div class="hsSub">Pick how you want to play. <b class="kPulse" style="color:#ff3340">Press K any time for the controls.</b></div>'
   +'<div class="hsStep"><b>Start</b><div class="hsOpts">'+opt('hsStart','new','Start a new game','Pick the mode, teams, field and wind',(!sum&&!dsum&&!bsum)||start==='new')+opt('hsStart','resume','Resume game',sum?esc(sum):'No game in progress',!!sum&&start!=='new'&&!onD&&!onB,!sum)+(dsum?opt('hsStart','resumeDerby','Resume Home Run Derby',esc(dsum),onD&&start!=='new',false):'')+(bsum?opt('hsStart','resumeBp','Resume Batting Practice',esc(bsum),onB&&start!=='new',false):'')+'</div></div>'
   +'<div id="hsNew"><div class="hsStep"><b>Game, derby, practice or pitching</b><div class="hsOpts">'+opt('hsType','game','Game','A full game between two teams',gt!=='derby'&&gt!=='bp')+opt('hsType','derby','Home Run Derby','Pick the hitters and how many make round 2 and the finals',gt==='derby')+opt('hsType','bp','Batting Practice','Pick any hitter and a defense, and hit as long as you want',gt==='bp')+opt('hsType','drill','Infield drill','Rapid-fire grounders at one infielder: watch his plays and tune how fielders move',false)+opt('hsType','defpr','Defense practice','Run a fielder around with the arrow keys and throw with W A D S X',false)+opt('hsType','psb','Pitching sandbox','Rapid fire: pick any pitcher and throw pitch after pitch at his ratings, with a batter standing in',LS('sbPsb')==='1')+'</div></div>'+'<div id="hsPsb" class="hsStep"><b>Pitching sandbox</b><label class="hsRow"><span>Pitcher</span><select id="hsPsbP">'+Object.keys(window.__RP||{}).sort().map(n=>'<option>'+esc(n)+'</option>').join('')+'</select></label><label class="hsRow"><span>Batter</span><select id="hsPsbB">'+(()=>{ const G=window.__GUESTS||[], gT=g=>{ const n=String(g.teamName||g.team||''); return g.grp?-1:TEAMS.findIndex(t=>n===t.name||n.indexOf(t.name+' ')===0||n.indexOf(t.name+'/')===0); }; return TEAMS.map((t,i)=>({name:t.name, lineup:(t.lineup0||t.lineup).concat(G.filter(g=>gT(g)===i && !(t.lineup0||t.lineup).some(p=>p.name===g.name)))})).concat([{name:'Other players',lineup:G.filter(g=>gT(g)<0)}]); })().map(t=>'<optgroup label="'+esc(t.name)+'">'+(t.lineup0||t.lineup).map(p=>'<option>'+esc(p.name)+'</option>').join('')+'</optgroup>').join('')+'</select></label>'+'<div class="hsNote">Pitch with Q W E / A S D / Z X C (F = waste pitch) or the keypad, 7 8 9 / 4 5 6 / 1 2 3 (0 = waste pitch). The batter never swings: every pitch is called, the count runs like a game (starts 1-1), and the tally keeps strikes, balls, walks and strikeouts. No fakes, so the next pitch is ready right away. Your pitcher and batter are remembered.</div></div>'
   +'<div class="hsStep"><b>1. Field and ball</b><label class="hsRow"><span>Field</span><select id="hsPark">'+parks+'</select></label><label class="hsRow"><span>Ball</span><select id="hsBall">'+window.__ballOpts()+'</select></label></div>'
   +'<div id="hsBP" class="hsStep"><b>Batting practice</b><label class="hsRow"><span>Team</span><select id="hsBpTeam">'+TEAMS.map((t,i)=>'<option value="'+i+'">'+esc(t.name)+'</option>').join('')+'<option value="g">Other players</option></select></label><label class="hsRow"><span>Hitter</span><select id="hsBpBat"></select></label><label class="hsRow"><span>Defense</span><select id="hsBpDef">'+names.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select></label>'
     +'<div class="hsOpts" style="margin-top:6px">'+opt('hsBpP','bp','BP pitching','Strike-Mid every pitch, a tumbler, with his normal misses',LS('sbBpPitch')!=='real')+opt('hsBpP','real','Real pitching','The pitcher works you like in a game, trying to get you out',LS('sbBpPitch')==='real')+'</div>'
     +'<div class="hsNote">Take or swing at any pitch; every at bat starts 1-1 like a game, so a walk or a strikeout can happen. Each ball gets one call (fly out, pop out, foul out, ground out, single, double, triple, home run and how far), then the next pitch comes right away. No scoreboard. His stats, with RP7, add up until you press Quit BP.</div></div>'
   +'<div id="hsDerby" class="hsStep"><b>Derby hitters</b><div><button type="button" class="hsSmall" id="hsAll">All</button><button type="button" class="hsSmall" id="hsNone">None</button><span class="hsNote" id="hsDN"></span></div><div class="hsPl">'+plList+'</div><label class="hsRow"><span>Make round 2</span><select id="hsCut2"></select></label><label class="hsRow"><span>Make the finals</span><select id="hsCutF"></select></label><div class="hsNote">They hit in the order you tick them. Each hitter gets 12 pitches; he can take 2 without losing one. The pitcher throws a tumbler down the middle every time, with his normal misses. Home run attempts carry 10 ft farther.</div></div>'
   +'<div id="hsGameOnly"><div class="hsStep"><b>2. Mode</b><div class="hsOpts">'
     +opt('hsMode','online','1) Play vs a real opponent over the internet','Coming next: needs the game server',curMode==='online')
     +opt('hsMode','cpu','2) Play vs the computer','You bat for your team, then pitch and field against the computer',curMode==='cpu')
     +opt('hsMode','cpuhit','3) Play vs the computer, but hit for both teams','The computer pitches and fields for both sides',curMode==='cpuhit')
     +opt('hsMode','both','4) Play both teams yourself','You pitch, hit, field and run for both sides',curMode==='both')+'</div>'
     +'<div id="hsOnline" class="hsNote hide">Online play needs a small game server (your OVHcloud server can host it). One player makes a game and gets a code, the other joins with it, and one game decides every pitch and play while the other device shows the same thing. This screen is ready for it; the server part is the next step.</div>'
     +'<label class="hsRow" id="hsSideRow"><span>Your team</span><select id="hsSide"><option value="vis">Visitors</option><option value="home">Home</option></select></label></div>'
   +'<div class="hsStep"><b>3. Teams</b><label class="hsRow"><span>Visitors</span><select id="hsVis">'+names.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select></label><label class="hsRow"><span>Home</span><select id="hsHome"></select></label><button type="button" id="hsLineups" class="hsLuBtn">Lineups and positions</button></div></div>'
   +'<div class="hsStep"><b>4. Wind</b><div class="hsOpts">'+opt('hsWind','real','Real wind','Typical wind for the field\'s city on the game date; it can shift during the game',true)+opt('hsWind','pick','Pick the wind','Choose direction, speed and how much it changes',false)+opt('hsWind','rand','Random wind','A random direction and speed (0 to 20 mph), picked when you press Play',false)+'</div>'
     +'<label class="hsRow" id="hsDateRow"><span>Game date</span><input type="date" id="hsDate"></label>'
     +'<div id="hsPickBox" class="hide"><label class="hsRow"><span>Direction</span><select id="hsDir">'+dirs+'</select></label><label class="hsRow"><span>Speed</span><input type="range" id="hsMph" min="0" max="20" value="10"> <b id="hsMphV">10</b> mph</label><label class="hsRow"><span>Changes</span><input type="range" id="hsChg" min="0" max="100" value="30"> <b id="hsChgV">30</b>%</label></div></div>'
   +'<div class="hsStep" id="hsRules"><b>5. Rules</b><label class="hsRow"><span>Innings</span><select id="hsInn">'+[1,2,3,4,5,6,7,8,9].map(n=>'<option value="'+n+'">'+n+'</option>').join('')+'</select></label><label class="hsRow"><span>Home run limit</span><select id="hsHr">'+hrl+'</select></label><label class="hsRow"><span>Pitcher fakes</span><select id="hsFakes"><option value="1">On: 0 to 3 fakes a pitch</option><option value="0">Off</option></select></label></div></div>'
   +'<div class="hsGo"><button id="hsPlay" type="button">Play ball</button>'+(start==='menu'||start==='new'?'<button id="hsCancel" class="sec" type="button">Back to the game</button>':'')+'<span id="hsWhy" class="hsNote"></span></div></div>';
  D.body.appendChild(w); for(const ev of ['keydown','keyup','keypress']) w.addEventListener(ev,x=>{ if(x.key==='Enter'&&x.type==='keydown'&&!/SELECT/.test(x.target.tagName)) w.querySelector('#hsPlay').click(); x.stopPropagation(); });
  const q=s=>w.querySelector(s), val=n=>{ const e=w.querySelector('input[name='+n+']:checked'); return e?e.value:''; };
  q('#hsVis').value=TEAMS[0].name; q('#hsPark').value=PARK_ID; q('#hsBall').value=ballKind(); window.__ballMark(q('#hsBall'),PARK_ID); if(window.__ballPick) __ballPick(q('#hsBall'));   /* ballpick 2026-12-24 (DW): a little picture left of every ball name */ q('#hsPark').addEventListener('change',()=>{ const pk=q('#hsPark').value; q('#hsBall').value=ballDefault(pk); window.__ballMark(q('#hsBall'),pk); if(pk==='grif'){ try{ const r=document.querySelector('input[name=hsType]:checked'), t=r?r.value:(q('#hsType')||{}).value; if(t==='derby'){ const a=new Audio('sounds/announcer/lobby/lg_grif.mp3'); a.volume=0.8; a.play().catch(()=>{ try{ speechSynthesis.speak(new SpeechSynthesisUtterance('Remember, Griffith is built for lefties!')); }catch(e){} }); } }catch(e){} } });   /* DW 12-19: Griffith is built for lefties */ q('#hsSide').value=LS('sbUserSide')||'vis'; q('#hsHr').value=String(HR_LIMIT); q('#hsInn').value=String(innN()); q('#hsFakes').value=(LS('sbFakes')==='1')?'1':'0';
  /* DW 2026-12-25: a hitter on two teams (guest `also`) has two boxes: they tick together and he counts once */
  w.addEventListener('change',e=>{ const x=e.target; if(x.classList&&x.classList.contains('hsDP')) w.querySelectorAll('.hsDP').forEach(o=>{ if(o!==x&&o.value===x.value) o.checked=x.checked; }); },true);
  let order=dSel.slice(); w.querySelectorAll('.hsDP').forEach(c=>c.addEventListener('change',()=>{ order=order.filter(n=>n!==c.value); if(c.checked) order.push(c.value); }));
  q('#hsAll').onclick=()=>{ w.querySelectorAll('.hsDP').forEach(c=>{ if(!c.checked){ c.checked=true; if(!order.includes(c.value)) order.push(c.value); } }); sync(); };
  q('#hsNone').onclick=()=>{ w.querySelectorAll('.hsDP').forEach(c=>c.checked=false); order=[]; sync(); };
  q('#hsDate').value=$('wxDate').value||'2026-06-15'; { const bb=LS('sbBpBatter'), bd=LS('sbBpDef2'), tS=q('#hsBpTeam'), gTeam=g=>{ const n=String(g.teamName||g.team||''); return g.grp?-1:TEAMS.findIndex(t=>n===t.name||n.indexOf(t.name+' ')===0||n.indexOf(t.name+'/')===0); }, fill=()=>{ const G=window.__GUESTS||[], t=tS.value==='g'?{lineup:G.filter(g=>gTeam(g)<0)}:(TEAMS[+tS.value]||TEAMS[0]), ti0=TEAMS.indexOf(t), L=(t.lineup0||t.lineup).concat(ti0<0?[]:G.filter(g=>gTeam(g)===ti0 && !(t.lineup0||t.lineup).some(p=>p.name===g.name)));   /* bpteams 2026-12-11 */ q('#hsBpBat').innerHTML=L.map(p=>'<option value="'+esc(p.name)+'">'+esc(p.name)+'</option>').join(''); };
    let ti=bb?TEAMS.findIndex(t=>(t.lineup0||t.lineup).some(p=>p.name===bb)):-1; const gb=(window.__GUESTS||[]).find(p=>p.name===bb); if(ti<0 && gb) ti=gTeam(gb); tS.value=(ti<0 && gb)?'g':String(Math.max(0,ti)); fill(); tS.addEventListener('change',fill);
    if(bb && [...q('#hsBpBat').options].some(o=>o.value===bb)) q('#hsBpBat').value=bb; q('#hsBpDef').value=names.includes(bd)?bd:'Dan Smith'; }
  const real=windSelect.value==='city'||windSelect.value==='random'; if(!real){ w.querySelector('input[name=hsWind][value=pick]').checked=true; q('#hsDir').value=windSelect.value; q('#hsMph').value=$('windRange').value; q('#hsChg').value=$('wxChange').value; }
  const homes=()=>{ const v=q('#hsVis').value, cur=q('#hsHome').value, rest=names.filter(n=>n!==v); q('#hsHome').innerHTML=rest.map(n=>'<option>'+esc(n)+'</option>').join(''); q('#hsHome').value=rest.includes(cur)?cur:(rest.includes(TEAMS[1].name)?TEAMS[1].name:rest[0]); };
  homes(); q('#hsVis').onchange=homes; q('#hsLineups').onclick=()=>window.lineupEditor(w, q('#hsVis').value); q('#hsCut2').addEventListener('change',e=>e.target.dataset.u=1); q('#hsCutF').addEventListener('change',e=>e.target.dataset.u=1);
  const sync=()=>{ w.querySelectorAll('.hsOpt').forEach(l=>l.classList.toggle('on',l.querySelector('input').checked));
    const nw=val('hsStart')==='new', dby=val('hsType')==='derby', bpm=val('hsType')==='bp', md=dby?'derby':bpm?'bp':val('hsMode'), wp=val('hsWind')==='pick', nP=new Set([...w.querySelectorAll('.hsDP:checked')].map(c=>c.value)).size;
    const c2=q('#hsCut2'), cF=q('#hsCutF'), o2=(c2.dataset.u?c2.value:'')||LS('sbDerbyCut2')||'4', oF=(cF.dataset.u?cF.value:'')||LS('sbDerbyCutF')||'2';
    c2.innerHTML='<option value="0">No round 2</option>'+Array.from({length:Math.max(0,nP-2)},(_,k)=>k+2).map(n=>'<option value="'+n+'">Top '+n+'</option>').join(''); c2.value=[...c2.options].some(o=>o.value===o2)?o2:(c2.options.length>1?String(Math.min(4,nP-1)):'0');
    const top=+c2.value||nP; cF.innerHTML='<option value="0">No finals</option>'+Array.from({length:Math.max(0,top-2)},(_,k)=>k+2).map(n=>'<option value="'+n+'">Top '+n+'</option>').join(''); cF.value=[...cF.options].some(o=>o.value===oF)?oF:(cF.options.length>1?'2':'0');
    q('#hsDerby').classList.toggle('hide',!dby); q('#hsBP').classList.toggle('hide',!bpm); { q('#hsPsb').classList.toggle('hide',val('hsType')!=='psb'); const dd=/^(drill|defpr|psb)$/.test(val('hsType')); q('#hsGameOnly').classList.toggle('hide',dby||bpm||dd); q('#hsRules').classList.toggle('hide',dby||bpm||dd); } q('#hsDN').textContent=nP+' picked';
    q('#hsNew').classList.toggle('hide',!nw); q('#hsOnline').classList.toggle('hide',md!=='online'); q('#hsSideRow').classList.toggle('hide',md!=='cpu');
    q('#hsPickBox').classList.toggle('hide',!wp); q('#hsDateRow').classList.toggle('hide',val('hsWind')!=='real');
    q('#hsMphV').textContent=q('#hsMph').value; q('#hsChgV').textContent=q('#hsChg').value;
    const off=nw&&(md==='online'||(dby&&!nP)); q('#hsPlay').disabled=off; q('#hsWhy').textContent=!off?'':dby?'Tick at least one hitter.':'Online play is not ready yet. Pick 2, 3 or 4 to play now.'; q('#hsPlay').textContent=nw?'Play ball':val('hsStart')==='resumeDerby'?'Resume derby':val('hsStart')==='resumeBp'?'Resume batting practice':'Resume game'; };
  { const pp=LS('sbPsbPitcher'), pb=LS('sbPsbBatter'); if(pp && [...q('#hsPsbP').options].some(o=>o.value===pp)) q('#hsPsbP').value=pp; if(pb && [...q('#hsPsbB').options].some(o=>o.value===pb)) q('#hsPsbB').value=pb; }
  w.addEventListener('change',sync); w.addEventListener('input',sync); sync();

  /* DW 2026-12-02: pictures of what you picked: field, ball, teams, and a flag for the wind */
  { const WD={calm:null,outL:-35,outLC:-22,outC:0,outRC:22,outR:35,inL:145,inLC:158,inC:180,inRC:-158,inR:-145,lr:90,rl:-90};
    const ballCv=document.createElement('canvas'); ballCv.width=ballCv.height=144; ballCv.style.width=ballCv.style.height='72px';
    const drawBall=()=>{ const g=ballCv.getContext('2d'), B=window.BALL_SPIN; g.clearRect(0,0,144,144);
      if(B && B.complete && B.naturalWidth){ g.drawImage(B,0,0,128,128,-10,-10,164,164);   /* one frame of the 6x6 spin sheet (the real ball from DW's video) */ }
      else { g.fillStyle='#e8f04a'; g.beginPath(); g.arc(72,72,66,0,7); g.fill(); } };
    const flagSvg=(a,mph)=>{ const calm=a==null||mph<0.5, L=Math.min(46,16+mph*1.7), r=(a||0);
      return '<svg width="120" height="92" viewBox="0 0 120 92"><path d="M60 88 L14 42 Q60 -10 106 42 Z" fill="#1d5c2e" stroke="#3a8a4c" stroke-width="1.5"/><path d="M60 88 L42 70 L60 52 L78 70 Z" fill="#a8743f"/>'
        +'<circle cx="60" cy="46" r="2.5" fill="#ddd"/>'
        +(calm?'<line x1="60" y1="46" x2="60" y2="14" stroke="#eee" stroke-width="2.5"/><path d="M60 14 L66 16 L64 34 L60 32 Z" fill="#ff3340"/>'
          :'<g transform="translate(60 46) rotate('+r+')"><line x1="0" y1="0" x2="0" y2="'+(-L)+'" stroke="#ff3340" stroke-width="3"/><path d="M0 '+(-L-12)+' L-8 '+(-L+2)+' L8 '+(-L+2)+' Z" fill="#ff3340"/></g>'
          +'<line x1="60" y1="46" x2="60" y2="12" stroke="#eee" stroke-width="2.5"/><path d="M60 12 L'+(60+(r>=0?1:-1)*Math.round(10+mph))+' '+(18+Math.round(Math.max(0,8-mph)))+' L60 24 Z" fill="#ff3340"/>')   /* the pennant streams toward the side the wind blows to; the arrow shows exactly where */
        +'</svg>'; };
    const PB_=window.__PARKS_BASE||'';
    const upd=()=>{ const pk=q('#hsPark').value, pn=(q('#hsPark').selectedOptions[0]||{}).textContent||'', bk=q('#hsBall').value, bn=(BALLS[bk]||{}).name||'';
      const g=val('hsType')||'game', game=!/^(derby|bp|drill|defpr|psb)$/.test(g), vis=q('#hsVis').value, hom=q('#hsHome').value;
      let a=null, mph=0, wt='';
      const dome=(()=>{ try{ return !!CITY_WX[PARK_CITY[String(pk).replace(/Real$/,'').replace(/\d+$/,'')]||'viera'].roof; }catch(e){ return false; } })();   /* dome 2026-12-20 (DW): Houston and Toronto have the roof closed: the wind choices are locked */
      w.querySelectorAll('input[name=hsWind],#hsDir,#hsMph,#hsChg,#hsDate').forEach(el=>{ el.disabled=dome; });
      if(dome){ wt=(CITY_WX[PARK_CITY[String(pk).replace(/Real$/,'').replace(/\d+$/,'')]]||{}).city+': no wind, 72\u00b0F, 60% humidity'; }
      else if(val('hsWind')==='rand'){ wt='Random wind (picked when you press Play)'; } else if(val('hsWind')==='pick'){ const d=q('#hsDir').value; a=WD[d]; mph=a==null?0:+q('#hsMph').value; wt=a==null?'No wind':(q('#hsDir').selectedOptions[0]||{}).textContent+', '+mph+' mph'; }
      else { try{ const id=String(pk).replace(/Real$/,'').replace(/\d+$/,''), C=CITY_WX[PARK_CITY[id]||'viera'], m=Math.max(0,Math.min(11,(parseInt((q('#hsDate').value||'2026-06-15').split('-')[1],10)||6)-1));
          if(C.roof){ wt=C.city+': no wind'; } else { mph=Math.round(C.mph[m]*(/^night/.test(pk)?0.8:1)); a=C.from[m]+180-C.brg; a=((a%360)+540)%360-180; wt='Real wind: about '+mph+' mph, usually '+windWords(a); } }catch(e){ wt='Real wind'; } }
      const logo=n=>(typeof teamLogoKey==='function'&&teamLogoKey(n))?teamLogoImg(n,'64px').replace('margin-right:.4em;',''):'<span class="mono">'+n.split(' ').map(w=>w[0]).join('').slice(0,3).toUpperCase()+'</span>';
      const spot=(sel,id)=>{ const row=q(sel).closest('label'); let e=row.querySelector('#'+id); if(!e){ e=document.createElement('span'); e.id=id; e.className='hsInl'; row.appendChild(e); } return e; };
      spot('#hsPark','hsFldPic').innerHTML='<img class="fld" alt="" src="'+PB_+'parks/pics/'+pk+'_field.jpg'+((window.__PICV||{})[pk]?'?v='+window.__PICV[pk]:'')+'" onerror="this.onerror=null;this.src=\''+PB_+'parks/pics/'+pk+'_plate.jpg\'">';
      { const bw=q('#hsBall').parentNode; if(bw.className==='bpWrap'){ bw.style.maxWidth='calc(100% - 200px)'; bw.style.flex='0 1 auto'; } q('#hsBall').style.setProperty('max-width',bw.className==='bpWrap'?'100%':'calc(100% - 200px)','important'); q('#hsBall').style.setProperty('min-width','0','important'); q('#hsBall').closest('label').style.flexWrap='nowrap'; const e=spot('#hsBall','hsBallPic'); if(!e.contains(ballCv)) e.appendChild(ballCv); ballCv.style.width=ballCv.style.height='52px'; drawBall(); }
      spot('#hsVis','hsVisLogo').innerHTML=logo(vis); spot('#hsHome','hsHomeLogo').innerHTML=logo(hom);
      { const st=q('#hsDateRow').parentNode; let e=st.querySelector('#hsWindPic'); if(!e){ e=document.createElement('div'); e.id='hsWindPic'; e.className='hsWindPic'; st.insertBefore(e,q('#hsDateRow')); } e.innerHTML=flagSvg(a,mph)+'<span>'+wt+'</span>'; } };
    let tq=0; const later=()=>{ clearTimeout(tq); tq=setTimeout(upd,30); }; w.addEventListener('change',later); w.addEventListener('input',later); upd(); setTimeout(upd,1500); }
  w.querySelectorAll('.hsOpt.dis input').forEach(i=>i.disabled=true);
  if(q('#hsCancel')) q('#hsCancel').onclick=()=>{ w.remove(); };
  q('#hsPlay').onclick=()=>{ if(q('#hsPlay').disabled) return;
    const sv=val('hsStart'); if(sv!=='new'){ LS('sbPsb',null); const want=sv==='resumeDerby'?'derby':sv==='resumeBp'?'bp':'game', cur=window.__derbyOn?'derby':window.__bpOn?'bp':'game'; if(want!==cur){ LS('sbGameType',want); try{ sessionStorage.setItem('sbHomeGo','1'); }catch(e){} (window.__ldGo?__ldGo():location.reload()); return; } w.remove(); release(); return; }   /* switching between the game and the derby reloads; each keeps its own save */
    if(val('hsType')==='psb'){ LS('sbPsb','1'); LS('sbPsbPitcher',q('#hsPsbP').value); LS('sbPsbBatter',q('#hsPsbB').value); } else LS('sbPsb',null);
    if(/^(drill|defpr|psb)$/.test(val('hsType'))){ LS('sbGameType','game'); LS('sbPark',q('#hsPark').value); { const bv=q('#hsBall').value; try{ if(bv===ballDefault(q('#hsPark').value)) localStorage.removeItem('sbBall'); else localStorage.setItem('sbBall',bv); }catch(e){} }   /* the game in progress is kept as it is */
      if(val('hsWind')==='rand'){ const D=['inL','inLC','inC','inRC','inR','rl','lr','outL','outLC','outC','outRC','outR']; q('#hsDir').value=D[Math.floor(Math.random()*D.length)]; q('#hsMph').value=String(window.__rndWindMph()); }   /* wind13 2026-12-08: Random wind = a picked wind chosen at random */
  if(val('hsWind')==='real'){ LS('sbWind','city'); LS('sbWxDate',q('#hsDate').value); } else { LS('sbWind',q('#hsDir').value); LS('sbWindPick',q('#hsDir').value); try{ sessionStorage.setItem('sbHomeWind',JSON.stringify({mph:+q('#hsMph').value,chg:+q('#hsChg').value})); }catch(e){} }
      try{ sessionStorage.setItem('sbHomeGo','1'); if(val('hsType')!=='psb') sessionStorage.setItem('sbDrillGo',val('hsType')); }catch(e){} (window.__ldGo?__ldGo():location.reload()); return; }
    const dby=val('hsType')==='derby', bpm=val('hsType')==='bp'; LS('sbGameType',dby?'derby':bpm?'bp':'game'); if(dby) LS('sbDerbyState',null);
    if(bpm){ LS('sbBpBatter',q('#hsBpBat').value); LS('sbBpDef2',q('#hsBpDef').value); LS('sbBpPitch',val('hsBpP')||'bp'); LS('sbBpCur',null); LS('sbBpSave1',null); }
    if(dby){ const ticked=[...new Set([...w.querySelectorAll('.hsDP:checked')].map(c=>c.value))]; order=order.filter(n=>ticked.includes(n)).concat(ticked.filter(n=>!order.includes(n))); LS('sbDerbyPlayers',JSON.stringify(window.__capDbOrder||order)); LS('sbDbMac',null); LS('sbDerbyCut2',window.__capDbOrder?'0':q('#hsCut2').value); LS('sbDerbyCutF',window.__capDbOrder?'0':q('#hsCutF').value); }
    LS('sbInnings',q('#hsInn').value); { const fv=q('#hsFakes').value; LS('sbFakes',fv); try{ FAKES_ON=fv==='1'; $('btnFakes').textContent=FAKES_ON?'Fakes: on':'Fakes: off'; }catch(e){} }
    const vis=(dby||bpm)?TEAMS[0].name:q('#hsVis').value, hom=(dby||bpm)?TEAMS[1].name:q('#hsHome').value;
    if(vis!==TEAMS[0].name || hom!==TEAMS[1].name || (TEAMS.bpSwap && !dby && !bpm)) window.teamsPick(vis,hom);
    LS('sbPark',q('#hsPark').value); { const bv=q('#hsBall').value; try{ if(bv===ballDefault(q('#hsPark').value)) localStorage.removeItem('sbBall'); else localStorage.setItem('sbBall',bv); }catch(e){} } if(!dby&&!bpm) LS('sbMode',val('hsMode')); LS('sbUserSide',q('#hsSide').value); LS('sbHrLimit',q('#hsHr').value); LS('sbResume','on');
    if(val('hsWind')==='rand'){ const D=['inL','inLC','inC','inRC','inR','rl','lr','outL','outLC','outC','outRC','outR']; q('#hsDir').value=D[Math.floor(Math.random()*D.length)]; q('#hsMph').value=String(window.__rndWindMph()); }   /* wind13 2026-12-08: Random wind = a picked wind chosen at random */
  if(val('hsWind')==='real'){ LS('sbWind','city'); LS('sbWxDate',q('#hsDate').value); }
    else { LS('sbWind',q('#hsDir').value); LS('sbWindPick',q('#hsDir').value); try{ sessionStorage.setItem('sbHomeWind',JSON.stringify({mph:+q('#hsMph').value,chg:+q('#hsChg').value})); }catch(e){} }
    try{ sessionStorage.setItem('sbHomeGo','1'); }catch(e){}
    if(dby) LS('sbDerbySave1',null); else if(bpm){} else { try{ if(!window.__derbyOn && !window.__bpOn && !S.pitchInFlight&&!S.playing) newGame(); }catch(e){} LS('sbGameSave1',null); }   /* a new derby never wipes the game in progress */
    (window.__ldGo?__ldGo():location.reload()); };
  setTimeout(()=>{ try{ q('#hsPlay').focus(); }catch(e){} },50); }
function release(){ if(!window.__homeHold) return; window.__homeHold=false; PB.timer=null; if(window.__homeIntro){ window.__homeIntro=0; if(!window.__derbyOn && !window.__bpOn) try{ introStart(); }catch(e){ console.error('intro',e); window.__intro={done:true}; } } }

/* DW 2026-11-24: press K in any mode for every key and what it does (K or Esc closes it) */
(function(){
  const sec=(t,rows)=>'<div class="kgSec"><h4>'+t+'</h4><table>'+rows.map(r=>'<tr><td class="kgK">'+r[0].split(' ').map(k=>k==='/'||k==='or'?'<i>'+k+'</i>':'<kbd>'+k+'</kbd>').join('')+'</td><td>'+r[1]+'</td></tr>').join('')+'</table></div>';
  function html(){ const L=(()=>{ try{ return HITTER.hand>0; }catch(e){ return false; } })(), IN=L?'outside':'inside', OUT=L?'inside':'outside';
    const DBK=!!window.__derbyOn;   /* DW 12-21, v774: 0, 2, 3 and 6 are not derby keys */
    const KP=!!window.__psbOn||(M.mode==='cpu'&&!DBK&&!window.__bpOn), kp=(k,n)=>KP?k+' or '+n:k;   /* kppitch 2026-12-29 */
    const PKY=window.__padKeys, nb=t=>t.split(' / ').map(x=>x.replace(/ /g,'\u00a0')).join(' / '), pn=i=>nb(PKY.name(i)), pb=(id,m)=>nb(PKY.btn(id,m));   /* padkeys 2026-12-30: the buttons as the player set them */
    const N789=!!(window.__NSW||window.__PURE);   /* keys789 2026-12-25: the new swing and Perfect Swing use only 7, 8 and 9 */
    return '<div class="kgCard"><div class="kgHd"><b>KEYS</b><span>Press K or Esc to close</span></div><div class="kgCols">'
     +sec('Pitching (when you pitch'+(KP?', letters or keypad':'')+')',[[kp('Q',7),'High, '+IN+' (to a righty: inside)'],[kp('W',8),'High, middle'],[kp('E',9),'High, '+OUT+' (to a righty: outside)'],[kp('A',4),'Strike, '+IN],[kp('S',5),'Strike, down the middle'],[kp('D',6),'Strike, '+OUT],[kp('Z',1),'Low, '+IN],[kp('X',2),'Low, middle'],[kp('C',3),'Low, '+OUT],[kp('F',0),'Waste pitch (way off on purpose)']])
     +sec('Hitting (number row or keypad)',[...(DBK?[]:[['0','Line drive']]),...(N789?[]:[['4','Cut/Backspin Power (perfect = right on time, half the window: off a little = pop-up, grounder or liner)']]),...(DBK?[]:[['2','Hit a hole'],['3','Keep it in the park']]),['8',N789?'Middle power: for a middle pitch (perfect = right on time)':'Middle power (perfect = right on time; 7, 8 and 9 sit in one row)'],...(N789?[]:[['5',(DBK?'Gap and Go Power':'Gap and Go')+' (perfect = 15 ms early to the pull gap or 15 ms late to the other gap)']]),...(DBK?[]:[['6','Pull/push for hit (down the line)']]),['7',(N789?'Righty: pull an inside pitch to left field (perfect 30 ms early) · Lefty: push an outside pitch to left field (perfect 30 ms late)':'Righty: pull power to left field (perfect 30 ms early) · Lefty: push power to left field (perfect 30 ms late)')],['9',(N789?'Righty: push an outside pitch to right field (perfect 30 ms late) · Lefty: pull an inside pitch to right field (perfect 30 ms early)':'Righty: push power to right field (perfect 30 ms late) · Lefty: pull power to right field (perfect 30 ms early)')],['nothing','Take the pitch: just don\'t swing']])
     +sec('Running (after the ball is hit)',[['↑ or 8','Hold: lead runner runs to the next base'],['↓ or 2','Hold: lead runner goes back. Quick tap: runners behind him go back'],['← → or 4 6','Slide into the base he is heading for']])
     +sec('Fielding (when you are on defense)',[['W','Throw to 2nd'],['A','Throw to 3rd'],['D','Throw to 1st'],['S','Throw to the pitcher'],['X','Throw home'],['nothing','The fielder holds the ball']])
     +sec('Game controller, HR Derby',[[pb('ppL','d'),'Power to left field (key 7)'],[pb('power','d'),'Middle power (key 8)'],[pb('ppR','d'),'Power to right field (key 9)'],...(N789?[]:[[pb('gap','d'),'Gap and Go Power (key 5)'],[pb('cut','d'),'Cut/Backspin Power (key 4)']]),[pb('scores','d'),'Scores and standings'],[pb('pause','d'),'Pause, then the menus'],[pb('keys','d'),'This list'],['Menu','Controller buttons: pick your own']])
     +sec('Game controller, menus',[['Stick / D-pad','Move the gold box (left / right changes a drop-down)'],[pn(0),'Pick'],[pn(1),'Back / close'],[pn(4)+' / '+pn(5),'Jump to the next section'],['R-stick','Scroll']])
     +sec('Game controller, full game',[[pb('line','g'),'Swing: line drive'],[pb('power','g'),'Swing: middle power'],[pb('hole','g'),'Swing: hit a hole'],[pb('gap','g'),'Swing: Gap and Go'],[pb('cut','g'),'Swing: Cut/Backspin Power'],[pb('hit','g'),'Swing: pull / push for hit'],[pb('keep','g'),'Swing: keep it in the park'],[pb('ppL','g'),'Swing: left field power'],[pb('ppR','g'),'Swing: right field power'],[pb('pitch','g'),'Pitch to where the left stick or D-pad points (center = down the middle)'],[pb('waste','g'),'Waste pitch'],
       [pb('home','g'),'In a play: throw home'],[pb('first','g'),'In a play: throw to 1st'],[pb('third','g'),'In a play: throw to 3rd'],[pb('second','g'),'In a play: throw to 2nd'],[pb('pit','g'),'In a play: throw to the pitcher'],['Stick / D-pad','In a play: up = run, down = go back, left / right = slide'],[pb('pause','g'),'Pause'],[pb('keys','g'),'This list']])
     +sec('Special keys',[['K','This list of keys'],['Space','Pause / resume'],['B','Box score'],['V','Zoom view on or off'],['M','Speed meter'],['Esc','Close a box, or leave the field view']]
        .concat(window.__owner?[['- =','Defense practice: fielder\'s Arm down / up'],['[ ]','Defense practice: fielder\'s Range down / up'],['R','Defense practice: reset the fielders']]:[]))
     +'</div></div>'; }
  function toggle(on){ let w=document.getElementById('keyGuide'); if(on===undefined) on=!w; if(!on){ if(w) w.remove(); return; }
    w=document.createElement('div'); w.id='keyGuide'; w.innerHTML=html(); w.onclick=()=>toggle(false); document.body.appendChild(w); }
  addEventListener('keydown',e=>{ const tg=(e.target&&e.target.tagName)||''; if(/INPUT|SELECT|TEXTAREA/.test(tg) || e.ctrlKey||e.altKey||e.metaKey) return;
    if(e.code==='KeyK' && !e.repeat){ toggle(); e.preventDefault(); e.stopImmediatePropagation(); }
    else if(e.key==='Escape' && document.getElementById('keyGuide')){ toggle(false); e.stopImmediatePropagation(); } },true);
  window.__keyGuide=toggle; })();
/* ball_choice_2026-11-24 */
/* ballsoon 2026-12-24 (DW): the 11 inch and 16 inch balls show greyed out until they are live (window.BALLS_SOON in index.html) */
window.__ballOpts=function(){ const B=window.BALLS_SOON||{first:[],last:[]}, so=l=>l.map(x=>'<option value="'+x[0]+'" disabled>'+x[1]+'</option>').join(''); return so(B.first)+Object.keys(BALLS).filter(k=>k!=='usa'||Date.now()>=Date.UTC(2026,11,30,16)||window.__PARK==='wds').map(k=>'<option value="'+k+'">'+BALLS[k].name+'</option>').join('')+so(B.last); };
window.__ballMark=function(sel,pk){ const d=ballDefault(pk); [...sel.options].forEach(o=>{ if(!BALLS[o.value]){ o.disabled=true; return; }   /* ballsoon: not live yet */ o.hidden=o.disabled=!!(window.ballOK&&!ballOK(o.value,pk));   /* softballs 2026-12-23 (DW): no Launch 650 or Evil ball on softball fields */ o.textContent=String(BALLS[o.value].name).replace(/\s*\(.*\)\s*$/,'')+(window.ballSpec&&ballSpec(BALLS[o.value])?' ('+ballSpec(BALLS[o.value])+')':'');   /* ballspec 2026-12-20 (DW): COR + compression in the picker */   /* ballname 2026-12-18 (DW): just the ball's name */ }); };
(function(){ const sortSel=sel=>{ if(!sel||sel.__sorted) return; const v=sel.value; [...sel.options].sort((a,b)=>a.textContent.localeCompare(b.textContent,undefined,{sensitivity:'base'})).forEach(o=>sel.appendChild(o)); sel.value=v; sel.__sorted=1; };
  sortSel(document.getElementById('selPark'));
  let n=0; (function fs(){ try{ const f=document.getElementById('field3d'), r=f&&f.shadowRoot; const sp=r&&r.getElementById('selPark'); if(sp) sortSel(sp); else if(n++<40) setTimeout(fs,500); }catch(e){} })();
  { const r=document.getElementById('bshPct'), v=document.getElementById('bshVal'); if(r){ const show=()=>{ v.textContent=r.value+'%'; }; r.value=Math.round((window.__ballShK??0.6)*100); show();
      r.addEventListener('input',()=>{ window.__ballShK=(+r.value)/100; show(); try{ localStorage.setItem('sbBallShadowPct',r.value); }catch(e){} }); } }
  { const pm=document.getElementById('selPitchMark'); if(pm){ pm.value=window.__pitchMark; pm.addEventListener('change',()=>{ window.__pitchMark=pm.value; try{ localStorage.setItem('sbPitchMark',pm.value); }catch(e){} }); } }
  const sb=document.getElementById('selBall'); if(sb){ sb.innerHTML=window.__ballOpts(); window.__ballMark(sb,PARK_ID); sb.value=ballKind(); if(window.__ballPick) __ballPick(sb);
    sb.onchange=e=>{ try{ saveGame(); }catch(_){} try{ const v=e.target.value; if(v===ballDefault(PARK_ID)) localStorage.removeItem('sbBall'); else localStorage.setItem('sbBall',v); sessionStorage.setItem('sbHomeGo','1'); }catch(_){} location.reload(); }; }
  /* a new field starts with that field's ball */
  const spk=document.getElementById('selPark'); if(spk) spk.addEventListener('change',()=>{ try{ localStorage.removeItem('sbBall'); }catch(e){} });
})();
window.showHome=showHome;
/* fold2 2026-12-14: one swing key instead of 5 stacked layers. Order kept (outermost first): pitching sandbox takes every pitch,
   BP and derby swing marks, the computer-side guard, the core swing, then the timing hold below. */
{ const _skL=function(){ try{ if(BP.on && ball && !ball.done) BP.swung=ball; }catch(e){} try{ if(DB.on && ball && !ball.done) DB.swung=ball; }catch(e){}
    if(M.cpuBats() && !cpuSwinging) return; return _swing.apply(this,arguments); };
  swingKey=function(type){ if(window.__psbOn) return; const r=_skL.apply(this,arguments); try{ const p=pendingResult; if(ball && !ball.done && !ball.hit && p && p.flight && S.swung){ const front=ball.t0+p.flight.tFront*1000, at=(swingAt!==null?swingAt:performance.now())+SWING_CONTACT_MS, d=at-front, win=HIT.missTimingMs*((SWINGS[type||'line']||SWINGS.line).win);
      if(d>0 && d<=win && !(typeof wayOff==='function' && wayOff(p.result))){ const b=ball; b.holdT=p.flight.tFront; setTimeout(()=>{ if(!b.hit) b.holdT=null; }, d+400); } } }catch(e){} return r; }; }   /* DW 2026-11-23 */
/* DW 2026-11-23 'We still need more pitches short and long': twice the short/deep misses, and more front/back-edge pitches */
try{ EDGE_DEPTH.far=1.0; EDGE_DEPTH.base=0.15; }catch(e){}
setTimeout(function hd(){ try{ const ov=$('btnOvl'); if(!ov){ setTimeout(hd,500); return; } if($('btnHitDir')) return; const b=document.createElement('button'); b.id='btnHitDir'; b.type='button'; b.className=ov.className;
  const show=()=>{ const el=$('sprBox'), on=!!LS('sbSprShow'); if(el) el.style.display=on?'':'none'; b.textContent=on?'Hide hitting direction':'Hitting direction'; };
  b.onclick=e=>{ LS('sbSprShow',LS('sbSprShow')?null:'1'); show(); e.target.blur(); }; ov.after(b); show();
  const sm=[...document.querySelectorAll('details.mgrp>summary')].find(x=>/Sliders/i.test(x.textContent)); if(sm) sm.parentElement.classList.add('ownerOnly'); }catch(e){ console.error('hitdir',e); } },900);
pickTeams=function(){ showHome('new'); };   /* New game (Menu and the end-of-game box score) opens the home screen */
setTimeout(()=>{ try{ const ng=$('btnNewGame'); if(ng && !$('btnHome')){ const b=document.createElement('button'); b.id='btnHome'; b.type='button'; b.className=ng.className; b.textContent='Home screen'; b.title='Back to the opening screen: resume, or start a new game with a different mode, teams, field or wind'; b.onclick=e=>{ e.target.blur(); showHome('menu'); }; ng.after(b); } }catch(e){} },600);
/* a picked wind from the home screen: speed and changes go on after the page loads */
try{ const pw=JSON.parse(sessionStorage.getItem('sbHomeWind')||'null'); if(pw){ sessionStorage.removeItem('sbHomeWind'); setTimeout(()=>{ try{ const wr=$('windRange'), wc=$('wxChange'); wr.value=pw.mph; wr.dispatchEvent(new Event('input')); wc.value=pw.chg; wc.dispatchEvent(new Event('input')); }catch(e){} },300); } }catch(e){}
/* derby2_2026-11-24 (DW 2026-11-24): Home Run Derby options.
   - Points: a home run = 1 point. Moneyball option: one pitch per hitter is the moneyball; a home run on it = 2 points.
   - Champions bonus option (Champ Stadium only): hit the left field flags or the center field wall = +1;
     clear the center field wall or the flags = +2.
   - Same pitches option (on by default): every hitter in a round gets the same pitches, in a different order.
   - Pitches per hitter (12 by default).
   - Formats: Rounds (the old cuts), Bracket (4, 8, 16, 32 or 64; head to head, byes for missing seeds), Teams (2, 4, 8 or 10 hitters a side).
   - Every tie that decides something: 3 swings each, then sudden death (1 swing each) until it is settled.
   - The box, the sign and the Champions scoreboard show the hitter, pitches left of the total, points, exit speed, launch angle and his longest. */
(function(){
if(typeof DB==='undefined') return;
const LSg=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, LSs=(k,v)=>{ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k,String(v)); }catch(e){} };
const rngOf=a=>()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const shuffle=(arr,r)=>{ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const CF_NAMES=["the clock tower","the clock","the scoreboard","the batter's eye","the video board"];
const isCh=()=>/^cs/.test(window.PARK_ID||(typeof PARK_ID!=='undefined'?PARK_ID:''));
window.__dbBonusOn=()=>{ const d=DB.st; return !!(DB.on && d && d.bonus && isCh()); };
/* ctstar 2026-12-23 (DW): "an asterisk every time they go over the clock tower". p.ct = home runs over the Champions clock tower this turn (the lobby shows one * each).
   Counts with the bonus option on or off, once per flight. flUp = the flight up to its first bounce inside the park (same cut as the bonus). */
const flUp=fl=>{ let S=fl.samples; const fR=window.__fenceR; for(let i=3;i<S.length;i++){ const q=S[i], r=Math.hypot(q.x,q.y), a=Math.atan2(q.x,q.y)*180/Math.PI; let R=380; try{ if(fR) R=fR(Math.max(-45,Math.min(45,a))); }catch(e){} if(q.h<=0.6 && r<R){ S=S.slice(0,i+1); break; } } return S; };
const overCT=fl=>{ try{ return !!(fl && fl.hr && !fl.foul && !fl.chStop && fl.samples && isCh() && window.__chCleared && window.__chCleared(flUp(fl).map(q=>[q.x,q.y,q.h]))==='the clock tower'); }catch(e){ return false; } };
const ctMark=(p,fl)=>{ if(p && fl && !fl.__ct && overCT(fl)){ fl.__ct=1; p.ct=(p.ct|0)+1; } }; window.__ctMark=ctMark;
/* bonflags 2026-12-23 (DW): "2 for over the wall, 1 for hitting wall, 1 for hitting the sponsor flags in LF and 2 for going over the sponsor flags in left field". A flag pole counts as the flags. */
const BON_NAMES=CF_NAMES.concat(["the flags","a flag pole"]);
/* the Champions bonus for one batted ball: called from the park with the flight */
window.__dbChBonus=function(fl){ try{ if(!window.__dbBonusOn() || !fl || !fl.samples || !window.__chCleared) return null;
  /* flybonus 2026-12-19 (DW2/DW): a fly ball that landed in the outfield and BOUNCED up into the scoreboard got "Off the scoreboard" +1.
     Only a ball that reaches the wall in the air counts: home runs and wall hits only, and only the flight up to its first bounce inside the park. */
  if(fl.foul || !(fl.hr || fl.wall)) return null;
  const hT=fl.landed&&fl.landed.hillT;   /* bonflags: a homer that lands on the hill and then rolls into a flag pole is no bonus, only the flight counts */
  const S=fl.chStop?fl.samples:flUp(fl).filter(q=>hT==null||q.t<=hT);
  const cl=BON_NAMES.includes(fl.chStop)?null:window.__chCleared(S.map(q=>[q.x,q.y,q.h])), ht=fl.chStop?null:(window.__chHit?window.__chHit(S):null), hn=fl.chStop||(ht&&ht.name);   /* chbonus4 2026-12-17 (kingworm/DW): a ball stopped by the wall has its path cut AT the wall, so re-checking it missed ~half the hits; use the stop the flight already found */
  /* chbonus3 2026-12-16 (DW): the middle scoreboard (its clock tower included), the video board and the batter's eye, and since bonflags the left field sponsor flags: 1 for hitting any part, 2 for going over */
  if(cl && BON_NAMES.includes(cl)) return {pts:2, what:'over '+cl};
  /* nohelmers 2026-12-09: no bonus for clearing Helmer's Wall (DW) */
  if(hn && BON_NAMES.includes(hn)) return {pts:1, what:'off '+hn};
  /* chbonus6 2026-12-18 (DW): the regular outfield fence is NOT a bonus; only the wall above it (scoreboard, clock tower, batter's eye, video board). v605's fence rule removed */
  return null; }catch(e){ return null; } };

/* every player by name, from the club rosters (the derby rewrites the first lineup, so look them up here) */
const ALLP={}, POOL=[];
TEAMS.forEach((t,ti)=>{ const names=[]; const add=v=>{ if(v && v.name && !ALLP[v.name]){ ALLP[v.name]=v; } if(v && v.name && !names.includes(v.name)) names.push(v.name); };
  (t.lineup0||(ti>0?t.lineup:[])||[]).forEach(add); Object.keys(t.roster||{}).filter(k=>k[0]!=='_').forEach(k=>add(t.roster[k])); POOL[ti]=names; });
const _dp=dbPlayer; dbPlayer=function(n){ return ALLP[n]||_dp(n); };
const N0=()=>{ const m=/[?&]dbn=(\d+)/.exec(location.search); return m?+m[1]:(+LSg('sbDbN')||8); };
/* formats 2026-12-20 (DW): 10 Outs (sbDbOuts = outs left; any swing that isn't a homer is an out) and Timed (sbDbTimed = seconds on the clock). Set by the lobby for each turn; hit-offs never use them. */
window.__dcMode=/[?&]evname=Daily(%20|\+| )Challenge/.test(location.search);
const DBX={ outs:()=>DB.on?(+LSg('sbDbOuts')||0):0, timed:()=>DB.on?(+LSg('sbDbTimed')||0):0 }; window.__DBX=DBX;
const dbOutsOf=q=>Math.max(0,(q.sw|0)-(q.hr|0));
function dbLim(d,q){ if(!q.lim){ const o=DBX.outs(); if(o) return (q.hr|0)+o+(q.ext|0); if(DBX.timed()) return q.tOver?(q.sw|0):9999; } return (q.lim||d.N||N0())+(q.ext|0); } window.__dbLim=dbLim;   /* hrcalls 2026-12-19 */   /* ext: bonus pitches earned by a home run on the last ball (DW 2026-11-24) */
const ptsL=d=>(d.money||d.bonus)?'PTS':'HR';
/* distchal 2026-12-21 (DW): 10 Pitch Total Distance (set by the lobby): the box shows his total home run feet instead of points (Avg HR distance is already below) */
const dbDist=()=>DB.on && LSg('sbDbDist')==='1'; window.__dbDist=dbDist;
/* longball 2026-12-27 (DW): Longest Ball (set by the lobby): only his farthest fair ball counts (p.far), homer or not */
const dbLong=()=>DB.on && LSg('sbDbLong')==='1', dbFar=fl=>dbLong()&&window.__flProj?window.__flProj(fl):window.__flDist?window.__flDist(fl):0, dbFarOf=q=>Math.max(q.far|0,q.long|0); window.__lbOn=dbLong;
const dbHd=q=>Math.round(q.hd||0);
const P=q=>(q.pts!=null?q.pts:(q.hr|0))|0;
dbRank=function(list){ return [...list].sort((a,c)=>P(c)-P(a)||(c.long|0)-(a.long|0)||dbAvg(c)-dbAvg(a)); };
const _rn=dbRoundName; dbRoundName=function(d,r){ if(d && d.tb) return d.tb.level>1?'Sudden death':'Tiebreaker'; if(d && d.rname) return d.rname; return _rn(d,r); };
const brName=n=>n<=2?'Finals':n===4?'Semifinals':n===8?'Quarterfinals':'Round of '+n;
function newQ(d,n,lim){ const q=dbNew(n); q.pts=0; q.pn=0; if(lim) q.lim=lim; const N=dbLim(d,q);
  q.ord=d.same&&!lim?(netSet()||[]).length?netSet().map((x,k)=>k):shuffle([...Array(N).keys()],(+LSg('sbDbSeed'))?rngOf(+LSg('sbDbSeed')+7):Math.random):null; q.mi=d.money&&!lim?Math.floor(Math.random()*N):-1; return q; }
/* samepitch 2026-12-21 (DW: "I had same pitches for everyone checked"): online every player's game rolled its own pitches. The lobby now sends this turn's pitch list
   (sbDbSet: the round's shared pitches, already in this player's own order); past its end, pitches are random as before. */
const netSet=()=>{ try{ const a=JSON.parse(LSg('sbDbSet')||'null'); return Array.isArray(a)?a:null; }catch(e){ return null; } };
function newSet(d){ const ns=netSet(); delete d.net; if(ns&&ns.length){ d.net=1; d.set=ns; d.setMoney=0; return; } const sd=+LSg('sbDbSeed')||0, R=sd?rngOf(sd):Math.random;   /* formats 2026-12-20: Daily Challenge = the same pitches for everyone that day */ d.set=Array.from({length:d.N},()=>Math.floor(R()*2e9)); d.setMoney=Math.floor(R()*d.N); }
function setLineup(d){ const ps=d.list.map(q=>dbPlayer(q.name)).filter(Boolean); TEAMS[0].lineup=ps; LINEUP.splice(0,LINEUP.length,...ps); S.order=d.i; S.balls=1; S.strikes=1; try{ setUpBatter(false); }catch(e){} }
function startList(d,names,lim){ try{ if(window.__tgReset) window.__tgReset(); }catch(e){} d.list=names.map(n=>newQ(d,n,lim)); d.i=0; if(!lim) newSet(d); setLineup(d); dbSave(); dbHud(); }
const pitchesTo=(d,q)=>q.pn|0;
function isMoney(d,q,idx){ if(!d.money||q.lim) return false; return (q.sw|0)===(d.N||N0())-1; }   /* DW 2026-11-24: the LAST counted pitch (10th of 10); free takes don't move it */   /* DW 2026-11-24: the moneyball is the last pitch (12th of 12) */
/* goldhand 2026-12-24: is the pitch he is about to throw the moneyball? (never a warm-up) */
window.__dbMoneyNext=function(){ const d=DB.st; if(!DB.on||!d||!d.money||d.over||!d.list) return false; if(!window.__GOLDHAND) goldHand(); const q=d.list[d.i]; return !!(q && isMoney(d,q) && !(window.__wuActive && window.__wuActive())); };
/* DW 2026-11-24: in the derby the announcer only talks home runs and the derby itself: no "ground rule double", no "ground ball to second" */

/* standard bracket order: 1 v 16, 8 v 9, ... so the top two seeds can only meet in the final */
function seedOrder(n){ let o=[1]; while(o.length<n){ const m=o.length*2+1; o=o.flatMap(s=>[s,m-s]); } return o; }
/* ---- Compass bracket (DW 2026-12-03): 4, 8, 16, 32 or 64. Everyone starts in East; losers drop into new brackets so every hitter keeps hitting for a place.
   East round 1 losers -> West, East round 2 -> North, East round 3 -> Northeast; West round 1 -> South, West round 2 -> Northwest; North round 1 -> Southeast; South round 1 -> Southwest.
   Each matchup is head to head (the same pitches, points, tiebreakers as the bracket). Every matchup that is ready hits in the same round: side brackets first, East last. */
var CP_KIDS={E:['W','N','NE'], W:['S','NW'], N:['SE'], S:['SW']};
var CP_N={E:'East', W:'West', N:'North', S:'South', NE:'Northeast', NW:'Northwest', SE:'Southeast', SW:'Southwest'};
var CP_ORD=['E','W','N','S','NE','NW','SE','SW'], CP_PLACE=['E','NE','N','SE','W','NW','S','SW'], CP_BYE='~BYE';
/* DW 2026-12-04: say who won each matchup and where the loser goes */
function cpDrop(d,m){ const kid=(CP_KIDS[m.br]||[])[m.rd-1]; return kid && d.cp.m.some(x=>x.br===kid)?kid:null; }
function cpResult(d,m,w,l,sw,sl){ const max=Math.max(...d.cp.m.filter(x=>x.br===m.br).map(x=>x.rd)), fin=m.rd===max, kid=cpDrop(d,m), tb=sw==null;
  const sc=tb?' in the tiebreaker':', '+sw+' to '+sl, champ=fin && m.br==='E';
  const pl=cpPL(d)[m.br]||{a:0}, E=m.br==='E';
  const wtxt=w+(champ?' wins the derby':fin?' takes '+ordinal(pl.a)+' place':' wins')+sc+(!fin?(tb?'':',')+(E?' and moves on in the winners bracket':' and moves on'):'')+'!';
  const ltxt=champ?l+' is the runner-up.':fin?l+' takes '+ordinal(pl.a+1)+'.':kid?(E?l+' drops to the losers bracket.':l+' drops to play for '+cpRange(d,kid)+'.'):l+' is done.';
  return {say:wtxt+(ltxt?' '+ltxt:''), a:(champ?'DERBY CHAMPION':fin?ordinal(pl.a).toUpperCase()+' PLACE':'WINNER · '+cpRound(d,m).toUpperCase()),
    b:cpLine(w+(tb?' (tiebreaker)':' '+sw+' – '+sl+' <span style="opacity:.6">'+l+'</span>'))+(ltxt?'<div style="font-size:22px;font-weight:600;color:#ff5a66;margin-top:2px">'+ltxt.replace(/\.$/,'')+'</div>':'')}; }
function cpPairDone(d){ if(!d || d.fmt!=='compass' || d.tb || !d.cp || d.i%2!==1) return null; const a=d.list[d.i-1], b=d.list[d.i]; if(!a || !b) return null;
  const m=(d.cpWave||[]).map(id=>d.cp.m[id]).find(m=>(m.A===a.name&&m.B===b.name)||(m.A===b.name&&m.B===a.name)); if(!m) return null; const pa=P(a), pb=P(b);
  if(pa===pb) return {say:a.name+' and '+b.name+' are tied at '+pa+'. Tiebreaker!', a:'TIED · '+cpRound(d,m).toUpperCase(), b:cpLine(a.name+' '+pa+' – '+pb+' '+b.name)+'<div style="font-size:22px;font-weight:600;color:#ff5a66;margin-top:2px">Tiebreaker next</div>'};
  return pa>pb?cpResult(d,m,a.name,b.name,pa,pb):cpResult(d,m,b.name,a.name,pb,pa); }
function cpLine(t){ return '<div style="white-space:nowrap;font-size:30px;line-height:1.25">'+t+'</div>'; }
function cpTbPairs(groups){ return groups.filter(g=>g.tied && g.tied.length).map(g=>g.tied.slice()); }
function cpInit(d){ const all=d.all.slice(); let size=4; while(size<all.length && size<64) size*=2;
  const cp={size, seeds:all.slice(0,size), m:[]}; const mk=(br,rd,a,b)=>{ const m={id:cp.m.length, br, rd, a, b, A:null, B:null, w:null}; cp.m.push(m); return m; };
  const se=(srcs,br)=>{ const losers=[]; let cur=srcs, rd=1; while(cur.length>1){ const nx=[], L=[]; for(let i=0;i<cur.length;i+=2){ const m=mk(br,rd,cur[i],cur[i+1]); nx.push({m:m.id,t:'W'}); L.push({m:m.id,t:'L'}); } losers.push(L); cur=nx; rd++; } return losers; };
  const build=(srcs,br)=>{ const L=se(srcs,br); (CP_KIDS[br]||[]).forEach((kid,i)=>{ if(L[i] && L[i].length>=2) build(L[i],kid); }); };
  build(seedOrder(size).map(s=>({e:s-1})),'E'); d.cp=cp; d.size=size; d.plan=[size]; d.round=0; d.cpN=0; cpWave(d,true); }
function cpVal(d,s){ const cp=d.cp; if(s.e!=null) return s.e<cp.seeds.length?cp.seeds[s.e]:CP_BYE; const m=cp.m[s.m]; if(m.w==null) return null; return s.t==='W'?(m.w===0?m.A:m.B):(m.w===0?m.B:m.A); }
function cpResolve(d){ let ch=true; while(ch){ ch=false; for(const m of d.cp.m){ if(m.w!=null) continue; const A=cpVal(d,m.a), B=cpVal(d,m.b); if(A!==m.A || B!==m.B){ m.A=A; m.B=B; ch=true; }
    if(A==null || B==null) continue; if(A===CP_BYE || B===CP_BYE){ m.w=A===CP_BYE?1:0; m.bye=true; ch=true; } } } }
function cpReady(d){ cpResolve(d); const PL=cpPL(d), pa=m=>(PL[m.br]||{a:0}).a; return d.cp.m.filter(m=>m.w==null && m.A && m.B && m.A!==CP_BYE && m.B!==CP_BYE).sort((x,y)=>(x.br==='E')-(y.br==='E') || pa(y)-pa(x) || x.rd-y.rd || x.id-y.id); }
function cpPL(d){ const cp=d.cp; if(cp._pl && cp._pl.n===cp.m.length) return cp._pl.p; const has=b=>cp.m.some(m=>m.br===b), out={}; let at=1;
  for(const b of CP_PLACE){ if(!has(b)) continue; const ms=cp.m.filter(m=>m.br===b), max=Math.max(...ms.map(m=>m.rd)); let f=1;
    for(let r=1;r<=max;r++){ const kid=(CP_KIDS[b]||[])[r-1]; if(!(kid && has(kid))) f+=ms.filter(m=>m.rd===r).length; } out[b]={a:at, z:at+f-1}; at+=f; }
  const reach=b=>Math.max(out[b].z,...(CP_KIDS[b]||[]).filter(k=>out[k]).map(reach)); for(const b in out) out[b].r=reach(b); cp._pl={n:cp.m.length, p:out}; return out; }
function cpRange(d,b){ const p=cpPL(d)[b]; return !p?'':p.r>p.a?ordinal(p.a)+' to '+ordinal(p.r):ordinal(p.a); }
function cpStage(d,m){ const max=Math.max(...d.cp.m.filter(x=>x.br===m.br).map(x=>x.rd)), left=max-m.rd; return left===0?'Final':left===1?'Semifinals':left===2?'Quarterfinals':'Round of '+(2**(left+1)); }
function cpRound(d,m){ const st=cpStage(d,m); if(m.br==='E') return st==='Final'?'Championship':'Winners bracket '+st; const p=cpPL(d)[m.br];
  return st==='Final' && p?ordinal(p.a)+' place game':st+' for '+cpRange(d,m.br); }
function cpSeed(d,n){ return d.cp.seeds.indexOf(n)+1; }
function cpCall(d,m){ let g=null; try{ g=window.__cpGN?window.__cpGN(d)[m.id]:null; }catch(e){} const h=cpSeed(d,m.A)<cpSeed(d,m.B)?[m.B,m.A]:[m.A,m.B];
  return (g?'Game '+g+'. ':'')+cpRound(d,m)+'. '+h[0]+' against '+h[1]+'.'; }
function cpWave(d,first){ let R=null;
  if(!(d.cpQ && d.cpQ.length)){ R=cpReady(d);
    if(!R.length){ const fin=d.cp.m.filter(m=>m.br==='E').pop(); const champ=fin&&fin.w!=null?(fin.w===0?fin.A:fin.B):null; d.cpWave=[]; d.cpQ=[]; d.rname='Compass bracket'; return finish(d,[champ]); }
    d.cpQ=R.map(m=>m.id); d.cpN=(d.cpN|0)+1; if(!first) d.round++; d.plan.push(R.length*2); }
  const m=d.cp.m[d.cpQ.shift()]; d.cpWave=[m.id]; d.rname=cpRound(d,m);   /* DW 2026-12-04: one matchup at a time, so a tie is settled right away */
  startList(d,cpSeed(d,m.A)<cpSeed(d,m.B)?[m.B,m.A]:[m.A,m.B]); if(!R){ if(!window.__cpQuick) try{ ANN.say(cpCall(d,m), false); }catch(e){} return; }
  if(!window.__cpQuick) setTimeout(()=>{ try{ if(DB.on && DB.st===d && !d.over && !document.querySelector('#teamPick.home')) window.__cpOpen && window.__cpOpen(); }catch(e){} }, first?2500:700);   /* the draw at the start, then the bracket after each round's card */
  if(first){ if(!window.__cpQuick) try{ ANN.say(cpCall(d,m), false); }catch(e){} return; }
  const vs=R.map(m=>m.A+' vs '+m.B), show=vs.slice(0,6).map(cpLine).join('')+(vs.length>6?cpLine('<span style="font-size:22px;opacity:.75">and '+(vs.length-6)+' more (see the bracket)</span>'):'');
  try{ ANN.say('Round '+d.cpN+'! '+(R.length===1?cpCall(d,m):R.length+' matchups. '+cpCall(d,m)), true); }catch(e){} dbCard('ROUND '+d.cpN, show, 5000); }
function cpAdvance(d,groups){ const last=d.past[d.past.length-1]; const q=n=>(last.list.find(x=>x.name===n)||{});
  for(const g of groups){ const m=d.cp.m[g.mid]; if(!m) continue; const w=g.adv[0]; m.w=w===m.B?1:0; const a=q(m.A), b=q(m.B); m.sc=[P(a),P(b)]; m.lg=[a.long|0,b.long|0]; if(m.sc[0]===m.sc[1]) m.tb=1; }
  const tbs=groups.map(g=>d.cp.m[g.mid]).filter(m=>m && m.tb).map(m=>cpResult(d,m,m.w===0?m.A:m.B,m.w===0?m.B:m.A,null,null));
  if(tbs.length && !window.__cpQuick){ try{ ANN.say(tbs.map(r=>r.say).join(' '), true); }catch(e){} dbCard(tbs.length===1?tbs[0].a:'TIEBREAKERS', tbs.map(r=>r.b).join(''), 4200); DB.wait=performance.now()+1e9; setTimeout(()=>{ DB.wait=performance.now()+600; cpWave(d,false); },4300); return; }
  cpWave(d,false); }
/* order of finish: East first, then by the bracket a hitter finished in (East, Northeast, North, Southeast, West, Northwest, South, Southwest) and how far he got */
function cpOrder(d){ const cp=d.cp; if(!cp) return []; const st={}; cp.seeds.forEach(n=>st[n]={W:0,L:0,pts:0,last:null,lost:null});
  for(const m of cp.m){ if(m.w==null || m.bye) continue; [m.A,m.B].forEach((n,k)=>{ const s=st[n]; if(!s) return; s.pts+=(m.sc||[])[k]|0; if(m.w===k) s.W++; else { s.L++; s.lost=m; } s.last=m; }); }
  const rows=cp.seeds.map(n=>{ const s=st[n], m=s.last; if(!m) return {n, s, key:[-99,0]}; const max=Math.max(...cp.m.filter(x=>x.br===m.br).map(x=>x.rd)), won=m.w===(m.A===n?0:1);
    return {n, s, br:m.br, key:[-CP_PLACE.indexOf(m.br), won && m.rd===max?99:m.rd], won:won && m.rd===max}; });
  const cmp=(a,b)=>(b.key[0]-a.key[0])||(b.key[1]-a.key[1]); rows.sort(cmp);
  let place=1; rows.forEach((r,k)=>{ if(k>0 && cmp(rows[k-1],r)!==0) place=k+1; r.place=place; });
  const pend=new Set(); cp.m.forEach(m=>{ if(m.w==null){ if(m.A && m.A!==CP_BYE) pend.add(m.A); if(m.B && m.B!==CP_BYE) pend.add(m.B); } });
  rows.forEach(r=>{ const n=rows.filter(x=>x.place===r.place).length, l=r.s.lost, alive=!d.over && (pend.has(r.n) || (r.s.last==null));
    r.label=alive?'Alive':(n>1?'T-':'')+ordinal(r.place);
    r.out=alive?'Still hitting':(r.br==='E'&&r.won)?'Champion':r.won?'Won the '+cpRound(d,r.s.last):l?'Lost to '+(l.w===0?l.A:l.B)+' · '+cpRound(d,l):''; });
  return rows; }
function ordinal(n){ const s=['th','st','nd','rd'], v=n%100; return n+(s[(v-20)%10]||s[v]||s[0]); }
window.__cpApi={pairDone:cpPairDone, round:cpRound, order:cpOrder, N:CP_N, ORD:CP_ORD, BYE:CP_BYE, seed:cpSeed, ready:cpReady, stage:cpStage, range:cpRange};

function initFmt(d){ d.fmt=LSg('sbDbFmt')||'rounds'; d.N=N0(); d.same=LSg('sbDbSame')!=='0'; d.extra=LSg('sbDbExtra')==='1'; d.money=!d.extra && LSg('sbDbMoney')==='1'; d.bonus=LSg('sbDbBonus')==='1' || /^tgt/.test(window.PARK_ID||(typeof PARK_ID!=='undefined'?PARK_ID:'')); 
  if(DBX.outs()||DBX.timed()){ d.extra=false; d.money=false; } if(DBX.timed()) d.bonus=false;   /* formats 2026-12-20 */
  if(d.fmt==='compass' && (d.all||[]).length<3) d.fmt='bracket';
  if(d.fmt==='compass'){ d.rname=null; cpInit(d); return; }
  if(d.fmt==='bracket' && (d.all||[]).length<2) d.fmt='rounds';
  if(d.fmt==='bracket'){ const all=d.all.slice(); let size=all.length<=2?2:4; while(size<all.length && size<64) size*=2;   /* DW 2026-11-24: the bracket fits the hitters picked (8 picked = 8, 5 picked = 8 with byes) */
    const seeds=all.slice(0,size), so=seedOrder(size), pairs=[]; for(let k=0;k<size;k+=2){ const a=seeds[so[k]-1]||null, b=seeds[so[k+1]-1]||null; pairs.push([a,b]); }
    d.size=size; d.pairs=pairs; d.rname=brName(size); d.plan=[size]; d.round=0; const names=[]; for(const [a,b] of pairs){ if(a&&b){ names.push(b,a); } } startList(d,names); return; }
  if(d.fmt==='teams'){ const n=+LSg('sbDbTm')||4, picked=d.all;
    d.teams=TEAMS.slice(0,2).map((t,ti)=>{ const pool=POOL[ti]||[], mine=picked.filter(x=>pool.includes(x)); const mem=mine.concat(pool.filter(x=>!mine.includes(x))).slice(0,n); return {name:t.name, mem}; });
    const names=[]; for(let k=0;k<n;k++) for(const t of d.teams) if(t.mem[k]) names.push(t.mem[k]); d.rname='Team derby'; d.plan=[names.length]; d.round=0; startList(d,names); return; }
  d.rname=null; d.list.forEach((q,k)=>{ d.list[k]=Object.assign(newQ(d,q.name),{}); }); newSet(d); setLineup(d); dbSave(); }

/* DW 2026-12-02: the derby's own pitcher (righty or lefty) */
function dbPitcher(){ try{ const pn=LSg('sbDbPitcher')||'', ok=pn && window.__RP && window.__RP[pn]; RPX.sel[TEAMS[1].name]=ok?pn:''; RPX.sel[TEAMS[0].name]=ok?pn:'';
    window.__pitLefty=!!(ok && (window.__RP[pn][0]||{}).lefty); if(ok) rpWarm(); }catch(e){ console.error('dbPitcher',e); } }
window.__PRATE={"Josh Miron": ["D", "D"], "Austyn Dawe": ["AA-", "A"], "Faron Fry": ["Watch List", "A"], "Jeremy Fry": ["AA", "B"], "Mason Farmer": ["Watch List+", "Major"], "Jerry Williams": ["Major-", "Watch List"], "Travis Clark": ["Elite", "Elite"], "Brad Reckart": ["AA", "Major"], "Kyle Center": ["Major", "Major"], "Justin Mucciarelli": ["Elite", "Elite"], "Andy Purcell": ["Major", "Elite+"], "Jacob Zachmann": ["D", "D"], "Brian Therkildsen": ["A", "A"], "Corey Miller": ["A", "A"], "Daniel Kirkwood": ["Watch List", "Watch List"], "David Bare": ["B", "B"], "Gavin Lambright": ["A+", "A"], "Ian Heizer": ["D", "D"], "Kyle Harmon": ["B", "B"], "Kyle Johnson": ["AA", "AA"], "Mateo Pacheco": ["A+", "B+"], "Mitch Carriger": ["Watch List+", "Watch List"], "Ryan McClanahan": ["Watch List+", "Major-"], "Shawn Jones": ["Watch List+", "Watch List"], "Spenser Washington": ["A", "A"]};
window.__dbRate=function(){ if(!DB.on) return; try{ const pn=rpName(fldTeam()); let R=pn&&window.__PRATE[pn]; if(!R && pn){ const p=window.rpPitcherFor(fldTeam()), A=p&&p.abil; if(A&&A.Control) R=[A.Control,A.Experience]; } const fp=(R && TIERS.indexOf(R[0])>=0) ? {name:pn, control:R[0], accuracy:TV_[R[0]]??85, experience:TV_[R[1]]??TV_[R[0]]??85} : fldTeam().roster._pitcher; applyPitcher(fp); window.__dbPitRate=fp; }catch(e){ console.error('dbRate',e); } };
if(DB.on){ const _as=applySides; applySides=function(){ const r=_as.apply(this,arguments); try{ window.__dbRate(); }catch(e){} return r; }; }
if(DB.on){ dbPitcher(); window.__dbRate(); setTimeout(window.__dbRate,600); setTimeout(window.__dbRate,2500); }   /* DW 2026-12-05: derby pitchers use their own ratings */
const _setup=window.__derbySetup; window.__derbySetup=function(){ const r=_setup.apply(this,arguments); try{ const d=DB.st; if(DB.on && d && (!d.fmt || (!d.over && !(d.list||[]).length))){ d.fmt=null; initFmt(d); } if(DB.on && d) setTimeout(()=>{ try{ dbHud(); }catch(e){} },120); }catch(e){ console.error('derby2',e); } return r; };
if(DB.on && DB.st && (!DB.st.fmt || (!DB.st.over && !(DB.st.list||[]).length))){ try{ DB.st.fmt=null; initFmt(DB.st); }catch(e){ console.error('derby2',e); } }

/* the same pitches: the pitch (where it goes, its arc, his misses) comes from the round's pitch list, in this hitter's own order */
/* mooch 2026-12-23: which shared pitch is next (null when the pitches are not shared), so a pitcher's trick pitch falls on the same pitch for everyone */
window.__dbNextPitch=function(){ const d=DB.st; if(!DB.on || !d || d.over || !d.same || !d.set || !d.set.length) return null; const q=d.list[d.i]; if(!q || q.lim || !q.ord) return null;
  if(d.net && window.__wuActive && window.__wuActive() && !(window.__wuLive && window.__wuLive())) return {warm:1};
  const idx=pitchesTo(d,q); return (d.net || idx<dbLim(d,q)) && d.set[q.ord[idx]]!=null ? {k:q.ord[idx], s:d.set[0]|0} : null; };
const _tp=throwPitch; throwPitch=function(){ const d=DB.st; if(!DB.on || !d || d.over || S.pitchInFlight || S.playing) return _tp.apply(this,arguments);
  const q=d.list[d.i]; if(!q) return _tp.apply(this,arguments); const idx=pitchesTo(d,q), N=dbLim(d,q), money=isMoney(d,q,idx);
  let seed=null; if(d.same && !q.lim && q.ord && (d.net||idx<N) && d.set) seed=d.set[q.ord[idx]];
  /* samepitch 2026-12-21: his spot, and how the pitcher treats this hitter, used to be rolled outside the shared list, so even a shared pitch came out different.
     With the lobby's list both come from the list too. Warm-ups are the last two on it (the same for everyone, never the first real pitch). */
  const net=!!d.net && d.same && !q.lim, wu=!!(net && window.__wuActive && window.__wuActive() && !(window.__wuLive && window.__wuLive())), sb=S.batter, sp=S.paPitches;
  if(wu) seed=d.set[d.set.length-1-(q.wu|0)];
  const mr=Math.random; if(seed!=null) Math.random=rngOf(seed);
  let r; try{ if(net && seed!=null){ S.batter=75; S.paPitches=0; if(!window.__rpWatch) S.target=autoPick(); } r=_tp.apply(this,arguments); } finally { Math.random=mr; S.batter=sb; if(net) S.paPitches=sp+1; }
  if(S.pitchInFlight){ q.pn=idx+1; DB.moneyNow=money; window.__goldBall=!!money; if(money){ try{ ANN.say('Here comes the moneyball!', true); }catch(e){} } dbHud(); }
  return r; };
const _ar=applyRunners; applyRunners=function(res){ try{ if(DB.on && res && res.hr) DB.hrNow=true; }catch(e){} return _ar.apply(this,arguments); };

/* hrscore 2026-12-10 */ window.__dbMg=function(p,d){ try{ return ''; const o=window.__dbOpp; if(!o||o.pts==null) return ''; const df=P(p)-(o.pts|0), K=Math.max(0,dbLim(d,p)-(p.sw|0));
  return ' '+(df>0?"He's up by "+df+',':df<0?"He's down by "+(-df)+',':"It's all tied,")+' '+(K===0?'with no swings left.':K===1?'with one swing left.':'with '+K+' swings left.'); }catch(e){ return ''; } };
window.__dbPtsLine=function(p,d){ const pn=P(p), ln=String(p.name).replace(/\s+(jr\.?|sr\.?|ii|iii|iv|\(fl\))$/i,'').trim().split(/\s+/).pop(); if(dbLong() && dbFarOf(p)>=300) return 'Yours went '+dbFarOf(p)+' feet.';   /* longball: made of clips Brodie has (he gives no distance under 300) */ if(dbDist()||dbLong()){ const h=p.hr|0; return ln+' has '+h+' home run'+(h===1?'':'s')+'.'; }   /* distchal: the lobby board has the feet */ return ln+' has '+pn+' point'+(pn===1?'':'s')+'.'+window.__dbMg(p,d); };
/* talkhold 2026-12-14 (DW): no next pitch while the announcer is still talking (Brodie clips or browser voice); 8 s cap so a stuck clip can't freeze the game */
let dbTalkAt=0; function dbTalking(){ let t=false; try{ const B=window.__BR; t=!!(B&&B.busy&&B.busy()) || !!(window.speechSynthesis&&(speechSynthesis.speaking||speechSynthesis.pending)) || !!(window.__lbTalk&&window.__lbTalk()); }catch(e){} const n=performance.now(); if(!t){ dbTalkAt=0; return false; } if(!dbTalkAt) dbTalkAt=n; return n-dbTalkAt<8000; }
/* finalpitch 2026-12-21 (DW): with "Last-ball homer keeps him hitting" on, Brodie explains it right before the final pitch, once the last call is over; the pitch waits for him */
const dbFinal=(d,p)=>!!(d&&p&&p.name&&d.extra&&!d.over&&!p.lim&&!p.ext&&!DBX.outs()&&!DBX.timed()&&(p.sw|0)===dbLim(d,p)-1);
/* clinch 2026-12-24 (DW): "you get another pitch and the hitter for sure won the round or advanced just say you won and end the round for that hitter".
   Only on bonus pitches. Lobby turns: the lobby knows the other scores (__lbClinch). A derby in one game: everyone who can still catch him has hit.
   'win', 'adv' (moves on for sure) or ''.
   outswin 2026-12-25 (DW): "hit until number of outs if you are winning and the opponent is done hitting automatically advance the round": in a 10 Outs turn it is asked
   after every pitch and between pitches, not only on a bonus pitch. */
const dbFF=p=>{ try{ return !!(p&&!p.lim&&!dbDist()&&!dbLong()&&window.__lbFF&&window.__lbFF()); }catch(e){ return false; } };   /* noshow 2026-12-30 (DW): he faces somebody who never started: his first home run wins it, in every kind of turn */
function dbClinch(d,p){ try{ const ff=dbFF(p); if(!d||!p||d.over||!(d.extra||DBX.outs()||ff)||p.lim||(DBX.timed()&&!ff)||dbDist()||dbLong()) return ''; if(window.__lbClinch) return window.__lbClinch(p)||''; if(/[?&]mp=1/.test(location.search)||d.macRound||d.tb||d.list.length<2) return '';
  const L=d.list, me=P(p), at=n=>L.findIndex(q=>q.name===n), open=n=>{ const k=at(n); return k>d.i || (k>=0 && P(L[k])>=me); };   /* still to hit, or a tie at least */
  if(d.fmt==='teams'){ const T=d.teams.findIndex(t=>t.mem.includes(p.name)), tot=t=>t.mem.reduce((s,n)=>s+P(L[at(n)]||{}),0); return T>=0 && d.teams.every((t,k)=>k===T || (t.mem.every(n=>at(n)<d.i) && tot(t)<tot(d.teams[T])))?'win':''; }
  let c=L.map(q=>q.name), k=1, r='win';
  if(d.fmt==='compass') c=(d.cpWave||[]).map(id=>[d.cp.m[id].A,d.cp.m[id].B]).find(a=>a.includes(p.name))||[];
  else if(d.fmt==='bracket') c=(d.pairs||[]).find(a=>a.includes(p.name))||[];
  else if(d.round<d.plan.length-1){ k=d.plan[d.round+1]|0; r='adv'; }
  c=c.filter(n=>n&&n!==p.name&&at(n)>=0); return c.length && c.filter(open).length<k?r:''; }catch(e){ console.error('clinch',e); return ''; } }
function dbClinchEnd(d,p,how){ DB.clinchP=p; if(p.tEnd) p.tOver=1; DB.noCut=performance.now()+7000; DB.saidAt=performance.now(); try{ (ANN.__raw||ANN.say).call(ANN,how==='adv'?"You're moving on! No more swings needed.":'You won! No more swings needed.',false); }catch(e){}
  dbCard(how==='adv'?'MOVING ON':'YOU WON', p.name, 2500); DB.wait=performance.now()+1e9; dbSave(); dbHud(); setTimeout(()=>{ try{ if(DB.st===d && !d.over && d.list[d.i]===p){ DB.wait=performance.now()+2500; dbNext(); } }catch(e){ console.error('clinch end',e); } },2600); }
/* the last one who could catch him finished while he was waiting for his bonus pitch */
function dbClinchHold(d){ const p=d.list&&d.list[d.i]; const oW=!!(p&&!p.lim&&DB.clinchP!==p&&(DBX.outs()||dbFF(p))&&(p.sw|0)>0&&(p.sw|0)<dbLim(d,p)); if(!p||!p.name||!(oW||(p.ext&&(p.sw|0)===dbLim(d,p)-1))||DB.cur||ball||S.pitchInFlight||S.playing||window.__playLive||window.__paused) return false;
  const how=dbClinch(d,p); if(!how) return false; if(!oW) p.ext--; dbClinchEnd(d,p,how); return true; }
function dbFinalSay(d){ const p=d.list&&d.list[d.i]; if(!dbFinal(d,p)||p.fpSaid||dbClinch(d,p)) return false; if((window.__wuActive&&window.__wuActive())||(window.__wuLive&&window.__wuLive())) return false;   /* one-pitch hit-off: warm-up swings first */
  const n=performance.now(); if(DB.cur||ball||S.pitchInFlight||S.playing||window.__playLive||window.__lbHold||window.__pbTurn||window.__paused||window.__dbIntro||n<DB.wait||n<(DB.fpAt||0)||dbTalking()) return true;
  p.fpSaid=1; dbSave(); DB.wait=n+1200;   /* DW 12-21: voice only, no banner over the pitch */
  try{ ANN.say('Final pitch! Hit it out, and you keep hitting until you make an out!', false); }catch(e){} return true; }
/* lastball 2026-12-30 (David: "if the pitcher pitches before time runs out then the result counts"): the lobby's turn clock (lobby.js, phoneturn.js) asks here if a pitch is
   still being played or counted before it ends a turn, and sets __lbTimeUp so no new one is thrown. Timed rounds always did this themselves (tick, below) */
window.__pitchLive=()=>{ try{ return !!((typeof ball!=='undefined' && ball) || S.pitchInFlight || S.playing || window.__playLive || DB.cur); }catch(e){ return false; } };
dbTick=function(){ const d=DB.st; if(!DB.on||!d||d.over) return; window.__autoDef=true; const fpHold=dbClinchHold(d)||dbFinalSay(d)||!!window.__lbTimeUp; AUTOPITCH=!fpHold && performance.now()>DB.wait && !(DB.cur && !ball) && (DBX.timed()?window.__tmGo&&window.__tmGo():!dbTalking()) && !window.__lbHold && !window.__pbTurn;   /* DW 2026-12-02: count the last pitch before the next one */   /* formats 2026-12-20: Timed = what Brodie says never slows the next pitch */
  if(ball && ball!==DB.cur && !ball.done){ DB.cur=ball; DB.strike=null; DB.contact=null; DB.hrNow=false; DB.seen=null; DB.land0=DB.landFor; }
  dbFresh();
  if(DB.cur && DB.strike===null && ball===DB.cur && pendingResult && pendingResult.flight===ball.flight) DB.strike=!!(pendingResult.result||{}).isStrike;
  if(!DB.cur || ball || S.pitchInFlight || S.playing || window.__playLive){ DB.idle=0; return; }
  if(!DB.idle){ DB.idle=performance.now(); return; } if(performance.now()-DB.idle<150) return;   /* DW 2026-11-24: keep moving */ DB.idle=0;
  const p=d.list[d.i], swung=DB.swung===DB.cur, hitIt=DB.contact===DB.cur; DB.cur=null; DB.swung=null; if(!p) return;
  if(swung || hitIt){ p.sws=(p.sws|0)+1; if(DB.strike) p.sws_k=(p.sws_k|0)+1; } DB.strike=null; DB.contact=null;
  if(swung || hitIt || window.__dbReal) p.sw=(p.sw|0)+1; else { p.tkAll=(p.tkAll|0)+1; if(p.ext){} else if((p.tk|0)>=2) p.sw=(p.sw|0)+1; else p.tk=(p.tk|0)+1; }   /* a take on a bonus pitch costs nothing */
  const hrWas=!!DB.hrNow; let g=0; const said=[]; const fl=hitIt?window.__lastFl:null; if(fl && !fl.foul) p.far=Math.max(p.far|0, dbFar(fl)|0);   /* farhit 2026-12-24 (DW): his farthest fair ball, homer or not; it breaks the last hit-off tie */ const live=!!DB.liveDone; DB.liveDone=false;
  if(DB.hrNow && !live){ g+=DB.moneyNow?2:1; if(DB.moneyNow) p.mb=(p.mb|0)+1; /* moneyquiet 2026-12-07 */ }   /* mbcol 2026-12-20 (DW): moneyball home runs counted for the $ column */
  if(fl && hrWas) ctMark(p,fl);   /* ctstar: only if the landing call didn't */
  if(fl){ p.lev=fl.ev|0; p.lla=Math.round(fl.la); const b=(!live)?window.__dbChBonus(fl):null; if(b){ g+=b.pts; p.bon=(p.bon|0)+b.pts; said.push(b.wall?'Bonus point!':(b.pts>1?b.pts+' bonus points, ':'Bonus point, ')+b.what+'!'); }   /* chbonus5: a wall hit (not a home run) scores here if the landing call didn't */ else if(hrWas&&!live&&(function(){ try{ return /^cs/.test(window.PARK_ID||(typeof PARK_ID!=='undefined'?PARK_ID:'')) && window.__chCleared && fl.samples && window.__chCleared(fl.samples.map(q=>[q.x,q.y,q.h]))==="Helmer's Wall"; }catch(e){ return false; } })()) said.push("Over Helmer's Wall!"); }   /* helmcall 2026-12-10 */
  DB.hrNow=false; DB.moneyNow=false; p.pts=(p.pts|0)+g; if(said.length) setTimeout(()=>{ try{ ANN.say(said.join(' '), false); }catch(e){} },900);   /* hrfinish: queued, never cuts the call */
  DB.fpAt=performance.now()+(said.length?2900:hrWas?1200:400);   /* finalpitch: after the bonus and points lines */
  S.outs=0; S.bases=[null,null,null,null]; if(!window.__dbReal){ S.balls=1; S.strikes=1; } S.hrs=0; if(S.order!==d.i){ S.order=d.i; setUpBatter(false); } try{ renderCount(); }catch(e){}
  dbSave(); dbHud(); setTimeout(()=>{ try{ dbHud(); }catch(e){} },400);
  if((DBX.outs()||dbFF(p)) && !p.lim && (p.sw|0)<dbLim(d,p)){ const how=dbClinch(d,p); if(how){ DB.noPtsFl=null; dbClinchEnd(d,p,how); return; } }   /* outswin: ahead and nobody can catch him: no more outs needed */
  const noPts=!!(DB.noPtsFl && performance.now()-(DB.noPtsT||0)<20000) || said.length>0; DB.noPtsFl=null;   /* nopts 2026-12-14 */
  if(hrWas && !noPts && !dbDist() && !dbLong() && (p.sw|0)<dbLim(d,p) && !(d.extra && !p.lim && (p.sw|0)>=dbLim(d,p))){ const pn=P(p), line=pn+' point'+(pn===1?'':'s')+'.';   /* DW 2026-12-10: just the total, no name */ setTimeout(()=>{ try{ if(DB.st===d && !d.over){ DB.saidAt=performance.now(); (ANN.__raw||ANN.say).call(ANN,line,false); } }catch(e){} }, said.length?2600:900); }   /* hrfinish 2026-12-14 (DW): the points wait for the home run call to finish, never cut it off */   /* hrscore 2026-12-10 */
  if(d.extra && !p.lim && hrWas && (p.sw|0)>=dbLim(d,p)){ const how=dbClinch(d,p); if(how){ dbClinchEnd(d,p,how); return; }   /* clinch: no bonus pitch when he has already won */
    p.ext=(p.ext|0)+1; dbSave(); dbHud(); setTimeout(()=>{ try{ ANN.say('Home run on his last ball! He keeps swinging until he makes an out.', true); }catch(e){} },1800); dbCard('BONUS PITCH', p.name, 1800); return; }   /* DW 2026-11-24 */
  if((p.sw|0)>=dbLim(d,p)){ const pn=P(p), ln=String(p.name).replace(/\s+(jr\.?|sr\.?|ii|iii|iv|\(fl\))$/i,'').trim().split(/\s+/).pop(); DB.noCut=performance.now()+7000; DB.saidAt=performance.now(); (ANN.__raw||ANN.say).call(ANN,window.__dbPtsLine?window.__dbPtsLine(p,d):(ln+' has '+pn+' point'+(pn===1?'':'s')+'.'),false);   /* hrfinish 2026-12-14 */   /* hrscore 2026-12-10 */ DB.wait=performance.now()+2500; setTimeout(dbNext,350); } };   /* DW 2026-12-04 */

/* turnguard 2026-12-22 (DW: "someone could exploit it as a cheat"): the count was saved only after a pitch was over, so reloading while the ball was in the air
   (graphics menu, F5) gave that pitch back. Lobby turns now keep the pitch being thrown in sbTurnG: swung or not, and the home run as soon as the flight is known.
   A reload counts it as it was going to end. sbTurnB = this turn's key (the lobby sets it), sbTurnC = takes / warm-ups carried into a reopened turn. Same tgRes in lobby/lobby.js. */
(function(){ if(!DB.on || !/[?&]mp=1/.test(location.search) || /[?&]evname=Hit(%20|\+)Now(&|$)/.test(location.search)) return;
  const J=k=>{ try{ return JSON.parse(LSg(k)||'null'); }catch(e){ return null; } }, K=()=>(J('sbTurnB')||{}).k||'', cur=()=>{ const d=DB.st; return d&&!d.over&&d.list?d.list[d.i]:null; };
  const tgRes=(p,e)=>{ if(e.w){ p.wu=Math.max(p.wu|0,(e.wu|0)+1); return p; } p.pn=e.pn; p.pts=(p.pts|0)+(e.pts|0);
    if(e.sg){ p.sw=(p.sw|0)+1; p.sws=(p.sws|0)+1; if(e.hr){ p.hr=(p.hr|0)+1; p.hd=(p.hd|0)+(e.ft|0); p.long=Math.max(p.long|0,e.ft|0); if(e.m) p.mb=(p.mb|0)+1; if(e.ct) p.ct=(p.ct|0)+1; } if(e.fd) p.far=Math.max(p.far|0,e.fd|0); }
    else { p.tkAll=(p.tkAll|0)+1; if(p.ext){} else if((p.tk|0)>=2) p.sw=(p.sw|0)+1; else p.tk=(p.tk|0)+1; }
    return p; };
  const at=p=>[p.sw|0,p.tkAll|0,p.wu|0].join(), sig=p=>[at(p),p.hr|0,p.pts|0,p.hd|0,p.ext|0,p.mb|0,p.ct|0].join();
  let E=null, who=null, snap='', last='', fl0=null, bl=null;
  const put=()=>{ const k=K(); if(!k||!who||window.__lbStaleTurn) return; LSs('sbTurnG','{"k":'+JSON.stringify(k)+',"h":'+JSON.stringify(who.name)+',"p":'+snap+',"e":'+JSON.stringify(E)+'}'); };
  /* back after a reload: the pitch that was in the air counts; or a reopened turn keeps its used takes and warm-ups */
  if(!window.__oldTurn) try{ const p=cur(), g=J('sbTurnG'), c=J('sbTurnC'), k=K(), d=DB.st;
    if(p && k && g && g.k===k && g.h===p.name && g.e && g.e.at===at(p)){ tgRes(p,g.e); LSs('sbTurnG',null);
      if((p.sw|0)>=dbLim(d,p)){ if(d.extra && !p.lim && g.e.hr) p.ext=(p.ext|0)+1; else { DB.wait=performance.now()+1e9; setTimeout(()=>{ try{ if(DB.st===d && !d.over) dbNext(); }catch(e){ console.error('turnguard end',e); } },2500); } }
      dbSave(); }
    else if(p && k && c && c.k===k && at(p)==='0,0,0'){ if(c.p && c.p.name===p.name){ const o=p.ord; Object.assign(p,c.p); p.ord=o; } else { p.tk=c.tk|0; p.wu=c.wu|0; } dbSave(); }
    LSs('sbTurnC',null);
    /* clockhold 2026-12-29 (Dustincruise23: "it glitched out then glitched me back in" in a Timed final): a page that loads again mid-turn gets the clock it had, not the clock minus the
       20 seconds the loading took. sbTurnL = {k turn, h hitter, l ms left, p ms left at the last pitch}, kept by the Timed clock below; the pitch he had in the air still costs its 5 seconds,
       so leaving never wins time. The clock starts again with his next pitch. lobby/lobby.js reads the same line (tgClock). */
    const L=J('sbTurnL'), q=cur(); if(q && q.tEnd && !q.tOver && k && L && L.k===k && L.h===q.name && DBX.timed()>0){ const l=Math.min(L.l, L.p-5000); if(l>0){ q.tL=l; delete q.tEnd; } else q.tEnd=Date.now(); dbSave(); }
    }catch(e){ console.error('turnguard load',e); }
  const _tp=throwPitch; throwPitch=function(){ const was=S.pitchInFlight, p=cur(), w=!!(p && window.__wuActive && window.__wuActive() && !(window.__wuLive && window.__wuLive())), a=p&&at(p), s=p&&JSON.stringify(p), r=_tp.apply(this,arguments);
    try{ if(p && !was && S.pitchInFlight){ E={at:a, w:w?1:0, wu:p.wu|0, pn:p.pn|0, m:DB.moneyNow?1:0}; who=p; snap=s; fl0=window.__lastFl; bl=null; put(); } }catch(e){} return r; };
  setInterval(()=>{ try{ const p=cur(); if(!p){ E=null; who=null; return; }
    if(E && (p!==who || at(p)!==E.at)) E=null;
    if(E){ if(typeof ball!=='undefined' && ball) bl=ball;
      if(!E.sg && bl && (DB.swung===bl || DB.contact===bl)){ E.sg=1; put(); }
      const fl=window.__lastFl; if(E.sg && !E.w && fl && fl!==fl0){ fl0=fl; delete E.hr; delete E.ft; delete E.pts; delete E.ct; delete E.fd; if(!fl.foul) E.fd=dbFar(fl)|0;   /* the newest flight wins: Perfect Swing tries a few before the real one */ const bo=(fl.hr||fl.wall)&&!window.__tgOn?window.__dbChBonus(fl):null;
        if(fl.hr){ E.hr=1; if(overCT(fl)) E.ct=1; E.ft=(window.__flDist&&window.__flDist(fl))|0; E.pts=window.__tgOn?(fl.tg?fl.tg.pts|0:0):(E.m?2:1)+(bo?bo.pts:0); } else if(bo) E.pts=bo.pts; put(); }
      return; }
    const s=sig(p); if(p!==who || s!==last){ who=p; last=s; snap=JSON.stringify(p); put(); } }catch(e){} },40); })();

/* formats 2026-12-20 (DW): Timed rounds, MLB style. Brodie says "Start now!" and the clock runs; a pitch about every 4 s, no field screen (the ball's flight
   is worked out right away and counts where it lands), Brodie says only "Homer!", "Twenty seconds left!", "Ten seconds left!", 5-4-3-2-1 (DNGRZ, DW 2026-12-22; was every number from 20) and "Time!". Nothing he says holds a pitch.
   (noplus30, DW 2026-12-26: a ball over the Champions clock tower no longer adds 30 seconds; the clock only runs down.) The clock sits in the derby box, away from the pitch. */
(function(){ const T={said:0, lastP:-1e9, busy:0}, PACE=4000;
  const KS=['tm_start','tm_homer','tm_homer2','tm_time','tm_left20','tm_left10'].concat(Array.from({length:5},(_,i)=>'tm_cd_'+(i+1)));
  const on=()=>DB.on && DBX.timed()>0, cur=()=>{ const d=DB.st; return d&&!d.over&&d.list?d.list[d.i]:null; };
  function say(k){ try{ const B=window.__BR; if(!B||!B.picked()) return; if(B.addKeys) B.addKeys(KS); B.load(k).then(b=>{ try{ const a=window.__sbAudio&&window.__sbAudio(); if(!b||!a) return; if(a.state==='suspended') a.resume(); const s=a.createBufferSource(), g=a.createGain(); g.__sndCat='ann'; s.buffer=b; s.connect(g); g.connect(a.destination);
        /* the numbers and "Time!" play right on the clock; every other line waits for the one before it */
        const now=performance.now(), w=/^tm_(cd_|time)/.test(k)?0:Math.max(0,T.busy-now); T.busy=Math.max(T.busy,now+w+b.duration*1000+60); s.start(a.currentTime+w/1000); }catch(e){} }); }catch(e){} }
  function warm(){ try{ const B=window.__BR; if(B&&B.picked()){ if(B.addKeys) B.addKeys(KS); KS.forEach(k=>B.load(k)); } }catch(e){} }   /* clips ready before the clock needs them */
  /* the clock itself pops at 20, 10 and each of the last 5 (computer box and phone box); nothing covers the pitch */
  function pop(big){ try{ [document.getElementById('dbClkN'),document.getElementById('phLeft')].forEach(e=>{ if(!e||!e.animate) return; const n=e.id==='dbClkN'; if(n){ e.style.display='inline-block'; e.style.transformOrigin='0 60%'; } e.animate([{transform:'scale(1)'},{transform:'scale('+(n?big:1.1)+')',offset:0.25},{transform:'scale(1)'}],{duration:700,easing:'ease-out'}); }); }catch(e){} }
  window.__tmSay=say;
  const mmss=ms=>{ const s=Math.max(0,Math.ceil(ms/1000)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  window.__tmTxt=()=>{ const p=cur(), all=(p&&p.tL)||DBX.timed()*1000; return mmss(p&&p.tEnd?Math.min(all,p.tEnd-Date.now()):all); };
  window.__tmTl=()=>{ const p=cur(); return !on()||!p||p.lim||DB.st.tb?null:Math.max(0,p.tEnd?p.tEnd-Date.now():p.tL||DBX.timed()*1000)/1000; };   /* clockhold: seconds left, also before the first pitch: the score row says so too (without it a second drop gave the full clock back) */
  let lk=0; const keepL=(p,thrown)=>{ const n=performance.now(); if(!p.tEnd||p.tOver||window.__rpWatch||window.__lbStaleTurn||(!thrown&&n-lk<250)) return; lk=n; const l=p.tEnd-Date.now(); if(thrown||T.pl==null) T.pl=l;
    try{ const k=(JSON.parse(LSg('sbTurnB')||'null')||{}).k; if(k) LSs('sbTurnL',JSON.stringify({k,h:p.name,l,p:T.pl})); }catch(e){} };
  window.__tmGo=()=>{ const p=cur(); if(!p||p.lim) return true; if(p.tEnd?Date.now()>=p.tEnd:T.arm!==p) return false; return performance.now()-T.lastP>=PACE; };
  const _tpT=throwPitch; throwPitch=function(){ const was=S.pitchInFlight, r=_tpT.apply(this,arguments); try{ if(!was && S.pitchInFlight){ window.__pitchAt=Date.now(); if(on()){ T.lastP=performance.now();
      /* firstpitch 2026-12-29 (Big uncle: "sometimes the clock starts before the pitcher pitches"): the clock starts when the first pitch leaves the pitcher's hand. It used to start as soon as the
         page was up, and when the last game files came in slowly it ran behind the loading screen (his 10:37 PM turn on Dec 28 lost 14 of its 120 seconds). The lobby's turn clock reads __pitchAt */
      const d=DB.st, p=cur(); if(p && !p.lim && !d.tb && !p.tEnd && !window.__rpWatch){ p.tEnd=Date.now()+Math.max(0,Math.min(3000,((ball&&ball.t0)||0)-performance.now()))+(p.tL||DBX.timed()*1000); T.said=0; dbSave(); } if(p && !p.lim && !d.tb) keepL(p,true); } } }catch(e){} return r; };
  window.__pitchAt=0;
  /* no field screen: the flight is worked out at once (same fences, walls and screens as the 3D park) */
  const _sf=showField3D; showField3D=function(bb){ if(!on() && !window.__bpWin) return _sf.apply(this,arguments);   /* bpwin 2026-12-31: the small batting practice window never shows the field either */
    let res=null; try{ const F=window.FIELD3D; if(F && F.quick) { const A=[window.__PURE,window.__NSW].find(q=>q&&q.armed), o={spin:bb.spin||0,cut:bb.cut||0,carry:bb.carry,hand:HAND(),knuckle:bb.knuckle||0};
        /* timedseed 2026-12-30 (DW2, Maimonides: a 3 ms push went foul): a swing already worked out as a home run flies with that same luck here too, as on the field screen. This used to draw new luck, and near the line that could slice it foul */
        if(A){ A.armed=false; Object.assign(o,{seed:A.seed,gustT0:0,wMph:0,wDir:0}); } res=F.quick(bb.ev,bb.la,bb.spray,o); } }catch(e){ console.error('tm quick',e); }
    if(!res) res={hr:false, foul:Math.abs(bb.spray)>45, wall:false, dist:0};
    const hr=!!(res.hr && !res.foul); res={hr, foul:!!res.foul, wall:false, dist:res.dist|0, caught:!hr && !res.foul, caughtBy:'', fl:res.fl};
    try{ const p=cur(); if(hr && p){ if(!window.__bpWin) say((res.dist|0)>=420?'tm_homer2':'tm_homer');
        const fl=res.fl; ctMark(p,fl); } }catch(e){ console.error('tm hr',e); }
    delete res.fl; S.playing=false; finishPlay(res,bb); };
  function tick(){ if(!on()) return; window.__wuOff=true; const d=DB.st, p=cur(); if(!p||p.lim||d.tb) return;
    const el=document.getElementById('dbClkN');
    if(!p.tEnd){ if(el) el.textContent=window.__tmTxt(); if(T.arm===p || window.__rpWatch) return; const n=performance.now(); let up=false; try{ up=PB.ok && !window.__paused && !document.hidden && !document.getElementById('ldBar'); }catch(e){}
      if(!up){ T.up=0; return; } if(!T.up) T.up=n;   /* a phone that never draws smoothly starts after 25 s anyway */
      if(window.__lbHold || window.__pbTurn || n<DB.wait || !((window.__gameReady && window.__gameReady()) || n-T.up>25000)) return;
      T.arm=p; T.lastP=n-PACE+1200; warm(); say('tm_start'); return; }
    keepL(p); const ms=p.tEnd-Date.now(), s=Math.ceil(ms/1000);
    if(el){ el.textContent=window.__tmTxt(); const ln=el.parentNode; if(ln) ln.classList.toggle('low',s<=20); }
    const al=ms<=0||s>20?0:s>10?20:s>5?10:s;   /* 20, 10, then 5 4 3 2 1 */
    if(al!==T.said){ T.said=al; if(al>5){ if(s>=al-1){ say('tm_left'+al); pop(1.35); } } else if(al){ say('tm_cd_'+al); pop(1.35); } }   /* a turn picked up again at 0:15 does not say 20 */
    if(ms<=0 && !p.tOver){ if((typeof ball!=='undefined' && ball) || S.pitchInFlight || S.playing || window.__playLive || DB.cur) return;
      p.tOver=1; say('tm_time'); dbSave(); try{ dbHud(); }catch(e){} DB.wait=performance.now()+1e9; setTimeout(()=>{ try{ if(DB.st===d && !d.over) dbNext(); }catch(e){ console.error('tm end',e); } },1500); } }
  if(window.__every) window.__every(tick,100); else setInterval(tick,100);
  if(DB.on){ const st=document.createElement('style'); st.textContent='#derbyHud .dbClk{font-size:20px;margin:2px 0}#derbyHud .dbClk b{font-size:34px;letter-spacing:1px;color:#ffd13a;font-variant-numeric:tabular-nums}#derbyHud .dbClk.low b{color:#ff4d5a}'; document.head.appendChild(st); }
  /* everything else the announcer would say is skipped in Timed rounds */
  if(DB.on){ const _say=ANN.say; ANN.say=function(){ if(DBX.timed()) return; return _say.apply(this,arguments); }; if(ANN.__raw){ const _raw=ANN.__raw; ANN.__raw=function(){ if(DBX.timed()) return; return _raw.apply(this,arguments); }; } }
})();

/* ---- what happens when everyone in the current list has hit ---- */
dbNext=function(){ const d=DB.st; DB.lastTxt=''; d.i++; try{ if(window.__tgReset && d.i<d.list.length) window.__tgReset(); }catch(e){}   /* tsmash: every hitter gets a full set of targets */ if(d.i<d.list.length){ S.order=d.i; S.balls=1; S.strikes=1; setUpBatter(false); dbSave(); setTimeout(dbHud,60); const p=d.list[d.i]; try{ ANN.say('Now up, '+(window.__hitName?window.__hitName(p.name):p.name)+'.', true); }catch(e){} dbCard(d.tb?(d.tb.level>1?'SUDDEN DEATH':'TIEBREAKER'):'NOW UP', p.name, 2600); return; }
  if(d.tb) return tbDone(d);
  if(d.macRound){ d.past.push({label:'Macenko Challenge', list:d.list}); return resolve(d,[{cands:d.list.map(q=>q.name),k:1}],'mac'); }
  d.past.push({label:dbRoundName(d,d.round)||'Derby', list:d.list});
  const byName=n=>d.list.find(q=>q.name===n);
  if(d.fmt==='compass') return resolve(d,(d.cpWave||[]).map(id=>({cands:[d.cp.m[id].A,d.cp.m[id].B],k:1,mid:id})),'compass');
  if(d.fmt==='bracket'){ const groups=d.pairs.map(([a,b])=>(a&&b)?{cands:[a,b],k:1}:{cands:[a||b].filter(Boolean),k:1}); return resolve(d,groups,'pairs'); }
  if(d.fmt==='teams'){ const tot=d.teams.map(t=>t.mem.reduce((s,n)=>s+P(byName(n)||{}),0)); d.teamTot=tot;
    if(tot[0]!==tot[1]) return finish(d,[d.teams[tot[0]>tot[1]?0:1].name],true);
    const tops=d.teams.map(t=>dbRank(t.mem.map(byName).filter(Boolean))[0].name); try{ ANN.say('The teams are tied! Their top hitters break it.', true); }catch(e){}
    return resolve(d,[{cands:tops,k:1}],'team'); }
  if(d.round<d.plan.length-1) return resolve(d,[{cands:d.list.map(q=>q.name),k:d.plan[d.round+1]}],'cut');
  return resolve(d,[{cands:d.list.map(q=>q.name),k:1}],'final'); };

function resolve(d,groups,kind){ const sc=n=>P(d.past[d.past.length-1].list.find(q=>q.name===n)||{});
  for(const g of groups){ const s=[...g.cands].sort((a,b)=>sc(b)-sc(a)); if(s.length<=g.k){ g.adv=s; g.tied=null; continue; }
    const thr=sc(s[g.k-1]), above=s.filter(n=>sc(n)>thr), tied=s.filter(n=>sc(n)===thr);
    if(above.length+tied.length===g.k){ g.adv=above.concat(tied); g.tied=null; } else { g.adv=above; g.tied=tied; g.spots=g.k-above.length; } }
  if(groups.some(g=>g.tied)){ d.tb={level:1, kind, groups}; const names=groups.flatMap(g=>g.tied||[]);
    if(kind==='compass'){ const pr=cpTbPairs(groups); try{ ANN.say((pr.length>1?'Tiebreakers, head to head! ':'Tiebreaker! ')+pr.map(p=>p.join(' against ')).join('. ')+'. Three swings each.', true); }catch(e){} dbCard(pr.length>1?'TIEBREAKERS · HEAD TO HEAD · 3 SWINGS':'TIEBREAKER · 3 SWINGS', pr.map(p=>cpLine(p.join(' vs '))).join(''), 4500); }
    else { try{ ANN.say('Tiebreaker! Three swings each: '+names.join(', ')+'.', true); }catch(e){} dbCard('TIEBREAKER · 3 SWINGS', names.join(' · '), 4500); } startList(d,names,3); return; }
  advance(d,kind,groups); }
function tbDone(d){ const T=d.tb, sc=n=>P(d.list.find(q=>q.name===n)||{}), lg=n=>((d.list.find(q=>q.name===n)||{}).long|0);
  d.tbPast=(d.tbPast||[]).concat([{label:dbRoundName(d,d.round), of:(function(){ try{ return d.macRound?'Macenko Challenge':(d.rname||_rn(d,d.round)); }catch(e){ return ''; } })(), list:d.list}]);
  for(const g of T.groups){ if(!g.tied) continue; const s=[...g.tied].sort((a,b)=>sc(b)-sc(a)||(T.level>=11?lg(b)-lg(a):0)); const thr=sc(s[g.spots-1]);
    const above=s.filter(n=>sc(n)>thr), tied=s.filter(n=>sc(n)===thr);
    if(T.level>=11){ g.adv=g.adv.concat(s.slice(0,g.spots)); g.tied=null; continue; }   /* tb11 2026-12-07: after 11 hit-offs in all (3-swing + ten 1-swing), the longest home run */
    if(above.length+tied.length===g.spots){ g.adv=g.adv.concat(above,tied); g.tied=null; } else { g.adv=g.adv.concat(above); g.tied=tied; g.spots-=above.length; } }
  if(T.groups.some(g=>g.tied)){ T.level++; const names=T.groups.flatMap(g=>g.tied||[]); try{ ANN.say('Still tied! Sudden death: one swing each.', true); }catch(e){} dbCard('SUDDEN DEATH · 1 SWING', T.kind==='compass'?cpTbPairs(T.groups).map(p=>cpLine(p.join(' vs '))).join(''):names.join(' · '), 4000); startList(d,names,1); return; }
  d.tb=null; advance(d,T.kind,T.groups); }
function advance(d,kind,groups){ const last=d.past[d.past.length-1];
  if(kind==='compass') return cpAdvance(d,groups);
  if(kind==='mac'){ const R=d.past.pop(); d.macRes={list:R.list, win:groups[0].adv[0]}; d.macRound=0; d.rname=d.macRname; d.list=(d.past[d.past.length-1]||R).list; return finish(d,d.derbyChamp); }
  if(kind==='final') return finish(d,[groups[0].adv[0]]);
  if(kind==='team'){ const w=groups[0].adv[0], t=d.teams.find(t=>t.mem.includes(w)); return finish(d,[t?t.name:w],true); }
  if(kind==='cut'){ const adv=groups[0].adv, old=last.list; const keep=adv.map(n=>old.find(q=>q.name===n)).sort((a,c)=>P(a)-P(c)||(a.long|0)-(c.long|0));   /* fewest first, like the real derby */
    d.round++; const rn=_rn(d,d.round); startList(d,keep.map(q=>q.name)); try{ const av=window.__dbAdv&&window.__dbAdv(d); ANN.say(rn+'! '+d.list.map(q=>q.name).join(', ')+'.'+(av?' '+av.say:''), true); }catch(e){}   /* advline 2026-12-16 */ dbCard(rn.toUpperCase(), d.list.map(q=>q.name).join(' · '), 4500); return; }
  if(kind==='pairs'){ const win=groups.map(g=>g.adv[0]).filter(Boolean); if(win.length<=1) return finish(d,win);
    const pairs=[]; for(let k=0;k<win.length;k+=2) pairs.push([win[k],win[k+1]||null]); d.pairs=pairs; d.round++; d.plan.push(win.length); d.rname=brName(win.length);
    const names=[]; for(const [a,b] of pairs){ if(a&&b){ const sa=d.all.indexOf(a), sb=d.all.indexOf(b); if(sa<sb) names.push(b,a); else names.push(a,b); } }   /* the lower seed hits first */
    startList(d,names); try{ ANN.say(d.rname+'! '+pairs.map(p=>p.filter(Boolean).join(' against ')).join('. ')+'.', true); }catch(e){} dbCard(d.rname.toUpperCase(), pairs.map(p=>p.filter(Boolean).join(' vs ')).join(' · '), 5000); return; } }
function finish(d,champs,team){ 
  d.champ=champs; d.champTeam=!!team; d.over=true; dbSave(); dbHud(); dbEnd(); }

/* the end card: the champion(s) come from the derby itself (tiebreakers included) */
const _end=dbEnd; dbEnd=function(){ const d=DB.st; if(!d.champ){ return _end.apply(this,arguments); }
  const all=d.past.map(R=>R.list).concat([d.list]).flat(), saveList=d.list, saveP=d.past;
  const champ=d.champ[0], fin=[...d.past].reverse().find(R=>R.list.some(q=>q.name===champ)), cq=fin&&fin.list.find(q=>q.name===champ);
  if(!d.champTeam){ const others=(fin?fin.list:d.list).filter(q=>q.name!==champ); d.list=[cq||dbNew(champ)].concat(others); if(fin && fin!==d.past[d.past.length-1]) {} }
  const rk0=dbRank; if(!d.champTeam) dbRank=list=>{ const r=rk0(list); const i=r.findIndex(q=>q.name===champ); if(i>0 && list===d.list){ r.unshift(r.splice(i,1)[0]); } return r; };
  if(!d.champTeam && fin) d.past=saveP.filter(R=>R!==fin);   /* the champion's round is shown once, as the top table */
  const SECS=[d.list].concat([...d.past].reverse().map(R=>R.list));
  try{ dbAddCareer(d,d.champ); }catch(e){}   /* the real champion(s) get the win, not whoever had the most home runs in the last round */
  const _sv=ANN.say; ANN.say=function(){};   /* said once, below */
  try{ _end.apply(this,arguments); } finally { ANN.say=_sv; dbRank=rk0; d.list=saveList; d.past=saveP; }
  try{ const w=document.querySelector('#teamPick.home')||$('teamPick'); const ch=w&&w.querySelector('.dbChamp'); if(ch){ ch.textContent=d.champTeam?(champ+' wins the team Home Run Derby!'+(d.teamTot?' ('+d.teamTot.join(' to ')+')':'')):('The Home Run Derby Champion is '+champ+'!'); }
    if(w){ const sub=w.querySelector('.hsSub'); if(sub && !d.champTeam && cq) sub.textContent=champ+': '+P(cq)+' '+(ptsL(d)==='PTS'?'point':'home run')+(P(cq)===1?'':'s')+(cq.long?', longest '+cq.long+' ft':'');
      if(d.champTeam && d.teams){ const sub2=w.querySelector('.hsSub'); if(sub2) sub2.innerHTML=d.teams.map((t,i)=>t.name+' '+((d.teamTot||[])[i]|0)).join(' · '); }
      if(ptsL(d)==='PTS'){ const all=d.past.map(R=>R.list).concat([d.list]).flat(); const T=w.querySelectorAll('table')[0]; let si=-1; if(T) T.querySelectorAll('tr').forEach(tr=>{ const c=tr.children; if(c.length!==7) return; const td=document.createElement('td'); td.style.textAlign='right'; if(/^HR$/.test((c[2].textContent||'').trim())){ td.textContent='PTS'; si++; } else { const nm=(window.__hitterRaw||String)((c[1].textContent||'').trim()), q=((SECS[si]||[]).find(x=>x.name===nm))||all.find(x=>x.name===nm); td.textContent=q?String(P(q)):''; } c[2].after(td); }); } } }catch(e){}
  try{ const M=d.macRes, w=document.querySelector('#teamPick.home')||$('teamPick'), ch=w&&w.querySelector('.dbChamp'); if(M && ch){ const a=M.list.find(q=>q.name!=='Mike Macenko')||{}, m=M.list.find(q=>q.name==='Mike Macenko')||{}, el=document.createElement('div');
      el.style.cssText='font:700 22px Barlow Condensed,system-ui,sans-serif;color:#ff3340;margin:2px 0 6px;letter-spacing:.02em';
      el.textContent='Macenko Challenge: '+a.name+' '+P(a)+', Mike Macenko '+P(m)+(M.win==='Mike Macenko'?' · Macenko wins!':' · '+M.win+' beats Macenko!'); ch.after(el); } }catch(e){}
  try{ const w=document.querySelector('#teamPick.home')||$('teamPick'), ch=w&&w.querySelector('.dbChamp'); if(ch && (d.tbPast||[]).length){ const box=document.createElement('div'); box.style.cssText='font:600 17px Barlow Condensed,system-ui,sans-serif;color:#ffd166;margin:2px 0 8px;letter-spacing:.02em;line-height:1.35';
      box.innerHTML=d.tbPast.map(T=>'<div>'+String(T.label||'Tiebreaker').replace(/[<>&]/g,'')+(T.of?' ('+String(T.of).replace(/[<>&]/g,'')+')':'')+': '+[...T.list].sort((a,b)=>P(b)-P(a)).map(q=>String(q.name).replace(/[<>&]/g,'')+' '+P(q)).join(', ')+'</div>').join(''); (w.querySelector('.hsSub')||ch).after(box); } }catch(e){}   /* DW 2026-12-05: show the hit-offs */
  try{ const w=document.querySelector('#teamPick.home')||$('teamPick'), TB=d.tbPast||[]; if(w && TB.length){ /* hitoffCol: DW 2026-12-05 */
      const key=x=>String(x||'').trim().toLowerCase(), T0=w.querySelectorAll('table')[0]; let sec=null;
      if(T0) T0.querySelectorAll('tr').forEach(tr=>{ const c=tr.children; if(c.length<=2){ if(c[0]) c[0].colSpan=(c[0].colSpan|0)+1; sec=TB.filter(t=>key(t.of)===key(tr.textContent)).pop()||null; return; }
        const td=document.createElement(c[0].tagName); td.style.textAlign='right';
        if([...c].some(x=>/^HR$/.test((x.textContent||'').trim()))){ td.textContent=sec?'Hit-off':''; td.style.color='#ffd166'; }
        else if(sec){ const nm=(window.__hitterRaw||String)((c[1].textContent||'').trim()), q=sec.list.find(x=>x.name===nm); td.textContent=q?String(P(q)):''; td.style.color='#ffd166'; td.style.fontWeight='700'; }
        c[c.length-1].after(td); });
      const last=TB[TB.length-1], sub=w.querySelector('.hsSub');
      if(sub && last && !d.champTeam){ const L=[...last.list].sort((a,b)=>P(b)-P(a)); if(L[0] && L[0].name===champ) sub.textContent+=' · won the hit-off '+L.map(q=>P(q)).join(' to '); } } }catch(e){}
  /* DW 12-20: the Daily Challenge never names a "Home Run Derby Champion": the card shows his score, and the lobby's Brodie says his place */
  const DCM=/[?&]evname=Daily(%20|\+| )Challenge/.test(location.search);
  if(DCM){ try{ const w=document.querySelector('#teamPick.home')||$('teamPick'); const ch=w&&w.querySelector('.dbChamp'), h1=w&&w.querySelector('h1'); if(h1) h1.textContent='Daily Challenge';
      if(ch) ch.textContent='Your shot: '+P(cq||d.list[0]||{})+' '+(ptsL(d)==='PTS'?'points':'home runs')+'. Your place shows in the lobby.'; }catch(e){} }
  else try{ ANN.say(d.champTeam?(champ+' wins the team Home Run Derby!'):('The Home Run Derby Champion is '+champ+'!'), true); }catch(e){}
  try{ const M=d.macRes; if(M) setTimeout(()=>{ try{ ANN.say(M.win==='Mike Macenko'?'And in the Macenko Challenge, Mike Macenko wins it!':'And '+M.win+' beats the great Mike Macenko!', true); }catch(e){} },3500); }catch(e){} };

/* boxnow 2026-12-31 (DW: "The information in ms box doesn't update right away"): a pitch is counted only when its play is over (dbTick), up to 10 s after the swing, and the home run stood there 4 s after its point.
   dbSeen = the same numbers as they are shown: the pitch is used at the swing, the home run and its feet count as the ball lands, together with the points. Only for showing: scores, limits and saves still use p itself.
   10 Outs waits for the landing, or the box would take an out away from a homer that is still in the air. */
const dbSeen=p=>{ const c=DB.cur, L=DB.seen&&DB.seen.p===p&&c?DB.seen:null, o={sw:p.sw|0,hr:p.hr|0,hd:p.hd||0,far:p.far|0,long:p.long|0}; if(!c||c.__wu) return o;
  if(L){ o.hr=Math.max(o.hr,L.hr); o.hd=Math.max(o.hd,L.hd); o.far=Math.max(o.far,L.far); }
  const hit=DB.contact===c, used=hit||DB.swung===c&&S.contactDone; if(used&&!(DBX.outs()&&!p.lim&&hit&&DB.landFor===DB.land0&&!DB.hrNow)) o.sw++; return o; }; window.__dbSeen=dbSeen;
window.__hrSeen=()=>!!(DB.cur&&!DB.cur.__wu&&DB.seen&&DB.st&&DB.st.list[DB.st.i]===DB.seen.p&&DB.seen.hr>(DB.seen.p.hr|0));   /* the homer that just landed is not counted yet (MY SWINGS) */
let seenK=''; function dbFresh(){ const d=DB.st, p=d&&!d.over&&d.list[d.i]; if(!p) return; const s=dbSeen(p), k=[d.i,s.sw,s.hr,s.hd,s.far].join(); if(k!==seenK){ const was=seenK; seenK=k; if(was) dbHud(); } } window.__dbFresh=dbFresh;

/* DW 2026-11-24: the call and the points as the ball lands (not after the play), the same result the scoring uses */
window.__dbLand=function(fl,b){ try{ const d=DB.st; if(!DB.on||!d||d.over||!fl) return; const p=d.list[d.i]; if(!p) return;
  if(DB.landFor===fl) return; DB.landFor=fl; p.lev=fl.ev|0; p.lla=Math.round(fl.la);
  const lgP=dbLong()&&!fl.hr&&!fl.foul?dbFar(fl)|0:0, dist=lgP?lgP:b&&b.dist?b.dist:(window.__flDist&&!fl.foul?window.__flDist(fl):(fl.landed?Math.round(fl.landed.dist):0));   /* distchal 2026-12-21: off the wall = how far out it got (same number the total adds and the live counter shows), not where it bounced back to */
  if(!fl.foul) DB.seen={p,hr:(p.hr|0)+(fl.hr&&!DB.hrNow?1:0),hd:(p.hd|0)+(fl.hr&&!DB.hrNow?dist:0),far:dbFar(fl)|0};   /* boxnow */
  if(fl.foul){ DB.lastTxt='Foul'; dbHud(); try{ dbSay(['Foul.','Foul ball.','That one hooked foul.'][Math.floor(Math.random()*3)]); }catch(e){} return; }   /* dbwindfoul */
  if(fl.hr && window.__tgOn){ const T=fl.tg, g=T?T.pts:0; p.pts=(p.pts|0)+g; DB.liveDone=true; DB.noPtsFl=fl; DB.noPtsT=performance.now();   /* tsmash 2026-12-19 (DW): Target Smash scores only the targets it knocks down; every word is a Brodie clip (js/brphrases.js tg_*) */
    const nm=T?T.what.replace(/^the /,''):'';
    dbSay(T?((T.key==='@box'?'The mystery box!':'Down goes '+T.what+'!')+' '+(T.base!=null?T.base:g)+' points!'+(T.clear?' All the targets are down! Plus one hundred!':'')):'Home run, but no target.');
    DB.lastTxt=T?('SMASH! '+nm+' +'+g):'Home run · no target'; dbHud(); return; }
  ctMark(p,fl);   /* ctstar */
  if(fl.hr){ const bo=window.__dbChBonus(fl), g=(DB.moneyNow?2:1)+(bo?bo.pts:0); p.pts=(p.pts|0)+g; if(DB.moneyNow) p.mb=(p.mb|0)+1; if(bo) p.bon=(p.bon|0)+bo.pts; DB.liveDone=true;
    const ob=fl.chStop||(fl.boardHit?'the video board':fl.eyeHit?"the batter's eye":null); DB.noPtsFl=(ob||bo)?fl:null; DB.noPtsT=performance.now();   /* nopts 2026-12-14 (DW): off/over something = no points line */ const deck=(!ob && /^(the upper deck|the Crawford Boxes)$/.test(fl.goneIn||''))?fl.goneIn:null;   /* hou3 2026-12-19 (DW): "Into the upper deck!" */ const parts=[pickHR()+(ob&&sayOb(ob)?' Off '+ob+'!':deck?' Into '+deck+'!':'')+(dist?(ob?' Projected ':' ')+dist+' feet.':'')]; if(bo && !(ob && bo.what==='off '+ob)) parts.push(bo.what.charAt(0).toUpperCase()+bo.what.slice(1)+'!');   /* onecall 2026-12-18 (DW): never "off the clock tower" twice; onecall2: and "Bonus point!" only once (bonuscall below says it) */ else if((function(){ try{ return /^cs/.test(window.PARK_ID||(typeof PARK_ID!=='undefined'?PARK_ID:'')) && window.__chCleared && fl.samples && window.__chCleared(fl.samples.map(q=>[q.x,q.y,q.h]))==="Helmer's Wall"; }catch(e){ return false; } })()){ parts.push("Over Helmer's Wall!"); DB.noPtsFl=fl; DB.noPtsT=performance.now(); }   /* helmcall 2026-12-10 */   /* moneyquiet 2026-12-07: no moneyball / points shout */ if(bo) parts.push(bo.pts===2?(DB.moneyNow?'Four-pointer!':'Three-pointer!'):bo.pts>1?(['','','Two','Three','Four'][bo.pts]||bo.pts)+' bonus points!':'Bonus point!');   /* hrcalls 2026-12-19 (DW): over the Champ wall = 3-pointer, moneyball over it = 4-pointer */   /* bonuscall 2026-12-07 */
    dbSay(parts.join(' ')); DB.lastTxt='HOME RUN '+(dist?(ob?'projected ':'')+dist+' ft':'')+(g>1?' · +'+g:''); }
  else { const w=fl.wall?'Off the wall':(fl.la<10?'Ground ball':fl.la>=45?'High fly':'Fly ball'); DB.lastTxt=w+(dist?(lgP && window.__flDist(fl)!==lgP?' projected ':' ')+dist+' ft':'');
    const bw=fl.wall?window.__dbChBonus(fl):null; if(bw){ p.pts=(p.pts|0)+bw.pts; p.bon=(p.bon|0)+bw.pts; DB.liveDone=true; DB.lastTxt='Off the center field wall · +1'; dbSay('Bonus point!'); }
    else if(fl.wall && fl.wallAt && fl.wallAt.sign){ const sg=fl.wallAt.sign; DB.lastTxt='Off '+sg+(dist?' '+dist+' ft':''); dbSay('Hit '+sg+'!'); } }   /* tok3 2026-12-21 (DW): "hit the Softball Center banner" */   /* chbonus5 2026-12-18 (DW): +1 off the center field wall */
  dbHud(); }catch(e){ console.error('dbLand',e); } };
/* treesay 2026-12-29 (DW: "Don't always say off a tree, just once in awhile"): about 1 tree homer in 6, never two running; everything else a homer hits is still named */
let treeSaid=false; const sayOb=ob=>{ if(!/ tree$/.test(ob)) return true; return treeSaid=!treeSaid && Math.random()<0.2; };
const pickHR=()=>{ const a=['Home run!','Gone!','Goodbye!','That ball is gone!']; return a[Math.floor(Math.random()*a.length)]; };
function dbSay(t){ DB.saidAt=performance.now(); try{ if(window.__banCall) t=__banCall(t);   /* bancall 2026-12-29 */ if(!t) return;   /* banonce 2026-12-30 */ (ANN.__raw||ANN.say).call(ANN,t,true); }catch(e){} }

/* ---- the box ---- */
const dbTeamOf=n=>{ try{ const t=TEAMS.find(t=>(t.lineup0||t.lineup||[]).some(x=>x&&x.name===n)); return t?t.name:''; }catch(e){ return ''; } };
const fmtLast=q=>q.lev?(q.lev+' mph · '+q.lla+'°'):'-';
dbHud=function(){ let h=$('derbyHud'); if(!h){ h=document.createElement('div'); h.id='derbyHud'; document.body.appendChild(h); dbDrag(h); } const d=DB.st; if(!d) return; const p=d.list[d.i]||{};
  h.classList.toggle('lefty', dbLefty()); dbPlace(h); const rn=dbRoundName(d,d.round), y=v=>'<b>'+v+'</b>', L=ptsL(d), N=dbLim(d,p), s=dbSeen(p) /* boxnow */, left=Math.max(0,N-s.sw);
  const moneyNext=!d.over && p.name && isMoney(d,p,pitchesTo(d,p));
  let html=window.__frOn?'<h3>HOME RUN DERBY · <span class="frGold">FINAL ROUND</span></h3>':'<h3>HOME RUN DERBY'+(rn?' · '+rn.toUpperCase():'')+'</h3>';   /* finalround 2026-12-20 */
  if(d.over) html+='<div class="now">Final'+(d.champ?': '+d.champ[0]:'')+'</div>';
  else { const seen=(p.sws|0)   /* strpct 2026-12-05: swings only */, tm=dbTeamOf(p.name);
    const hn=N>=999||(function(){ try{ return /^hit now$/i.test(new URLSearchParams(location.search).get('evname')||''); }catch(e){ return false; } })();   /* hitnowbox 2026-12-13 */
    html+='<div class="now">'+p.name+(tm?' <span class="tm">· '+tm+'</span>':'')+'</div>'
    +(dbLong()?'<div class="ln dbPts">Longest ball: <span class="dbPtsN">'+dbFarOf(s)+' ft</span> <span class="sub">('+s.hr+' HR)</span></div>':dbDist()?'<div class="ln dbPts">Total: <span class="dbPtsN">'+dbHd(s).toLocaleString()+' ft</span> <span class="sub">('+s.hr+' HR)</span></div>'
      :'<div class="ln dbPts">Points: <span class="dbPtsN">'+P(p)+'</span>'+(L==='PTS'?' <span class="sub">('+s.hr+' HR'+(p.bon?', '+p.bon+' bonus':'')+')</span>':'')+'</div>')   /* ptsup 2026-12-14 (DW): Points right under the hitter, standing out */
    +(hn?'<div class="ln">Home runs: '+y(s.hr+' of '+s.sw+' pitches')+' <span class="sub">('+(s.sw?Math.round(100*s.hr/s.sw):0)+'%)</span></div>':'')
    +(DBX.timed()&&!p.lim?'<div class="ln dbClk">Clock: <b id="dbClkN">'+(window.__tmTxt?window.__tmTxt():'')+'</b></div>':DBX.outs()&&!p.lim?'<div class="ln">Outs: '+y(Math.min(DBX.outs(),dbOutsOf(s))+' of '+DBX.outs())+' <span class="sub">·</span> '+y(Math.max(0,DBX.outs()-dbOutsOf(s))+' left')+' <span class="sub">('+s.sw+' pitch'+(s.sw===1?'':'es')+')</span></div>':'<div class="ln">Pitches: '+y(N>=999?s.sw:s.sw+' of '+N)+(p.lim?' swings':'')+(N<999&&!p.lim?' <span class="sub">·</span> '+y(left+' left'):'')+'</div>')   /* formats 2026-12-20 */   /* pleft 2026-12-15 (DW): always the total and what's left; only endless Hit Now (999) shows just the count */
    +(window.__dbReal?'<div class="ln">Count: '+y(CB()+'-'+CS())+' <span class="sub">· Walks '+(p.bbR|0)+' · Strikeouts '+(p.kR|0)+'</span></div>':'<div class="ln">Takes: '+y(Math.min(2,p.tk|0)+' of 2')+'</div>')
    +(DB.lastTxt?'<div class="ln lastr" style="margin-top:7px">'+DB.lastTxt+(p.lev?' <span class="sub">'+p.lev+' mph · '+p.lla+'°</span>':'')+'</div>':'')   /* boxorder 2026-12-19 (DW): name, points, pitches, takes, small gap, then the distance */
    +'<div class="ln">Strikes hit: '+y(seen?Math.round(100*(p.sws_k|0)/seen)+'%':'-')+' <span class="sub">('+(p.sws_k|0)+' of '+seen+' swings)</span></div>'
    +'<div class="ln">Avg HR distance: '+y(dbAvg(p)?dbAvg(p)+' ft':'-')+'</div>'
    +(moneyNext?'<div class="dbMoney">MONEYBALL NEXT: a home run is worth 2</div>':'')
    +(p.ext?'<div class="dbMoney">BONUS PITCH: keeps hitting until he makes an out</div>':'')
    +'<div class="st sub">Longest '+(dbLong()?'HR ':'')+(p.long?p.long+' ft':'-')+'</div>'; }
  if(d.fmt==='teams' && d.teams){ const tot=d.teams.map(t=>t.mem.reduce((s,n)=>{ const q=d.list.find(x=>x.name===n)||(d.past[0]&&d.past[0].list.find(x=>x.name===n)); return s+(q?P(q):0); },0)); html+='<div class="dbTeams">'+d.teams.map((t,i)=>t.name+' <b>'+tot[i]+'</b>').join(' · ')+'</div>'; }
  html+='<table><tr class="hd"><td></td>'+(L==='PTS'?'<td>HR</td>':'')+'<td>'+L+'</td><td>Long</td></tr>';
  const lb=(d.fmt||'rounds')==='rounds' && !d.tb, ord=d.list.map((q,k)=>({q,k}));   /* dblead 2026-12-07: rounds = points leaderboard */
  if(lb){ const hit=o=>o.k<=d.i||d.over||(o.q.sw|0)>0; ord.sort((A,B)=>{ const ha=hit(A), hb=hit(B); if(ha!==hb) return ha?-1:1; if(!ha) return A.k-B.k; return (P(B.q)-P(A.q))||((B.q.long|0)-(A.q.long|0))||((B.q.hr|0)-(A.q.hr|0))||(A.k-B.k); }); }
  ord.forEach(({q,k},pos)=>{ const done=(q.sw|0)>=dbLim(d,q)||k<d.i||d.over, cur=k===d.i&&!d.over; if(((d.fmt==='bracket'&&!d.tb)||d.fmt==='compass') && k%2===0 && k>0) html+='<tr class="sep"><td colspan="4"></td></tr>';
    html+='<tr class="'+(cur?'cur':(done?'done':''))+'"><td>'+((lb?pos:k)+1)+'. '+q.name+(dbTeamOf(q.name)?' <span>'+dbTeamOf(q.name)+'</span>':'')+(((d.fmt==='bracket'&&!d.tb)||d.fmt==='compass')?' <span>('+(d.all.indexOf(q.name)+1)+')</span>':'')+'</td>'+(L==='PTS'?'<td>'+(done||cur?(q.hr|0):'-')+'</td>':'')+'<td>'+(done||cur?P(q):'-')+'</td><td>'+(q.long?q.long:'')+'</td></tr>'; });
  html+=dbOut(d).map(o=>'<tr class="out"><td>'+o.q.name+' <span>out '+o.lab+'</span></td>'+(L==='PTS'?'<td>'+(o.q.hr|0)+'</td>':'')+'<td>'+P(o.q)+'</td><td>'+(o.q.long?o.q.long:'')+'</td></tr>').join('')+'</table>'
   +'<div class="dbBtns"><button type="button" id="dbPick">Pick up balls</button></div>';
  h.innerHTML=html; const pk=h.querySelector('#dbPick'); if(pk) pk.onclick=e=>{ e.stopPropagation(); try{ F3D.call('clearHrBalls'); }catch(_){} };
  try{ window.__redrawBug && window.__redrawBug(); }catch(e){} };
{ const st=document.createElement('style'); st.textContent='#derbyHud .dbMoney{margin:3px 0;padding:2px 8px;border-radius:6px;background:#1e7a3a;color:#fff;font:700 13px Inter,system-ui,sans-serif;display:inline-block}#derbyHud .dbTeams{margin:4px 0;font:600 14px Inter,system-ui,sans-serif}#derbyHud .dbTeams b{color:#ff4d5a}#derbyHud tr.sep td{height:4px;border-top:1px solid rgba(255,255,255,.25)}#derbyHud td span{opacity:.6;font-size:11px}#derbyHud{width:320px!important}#derbyHud .ln{font:500 15px Inter,system-ui,sans-serif;line-height:1.5}#derbyHud .ln .big{font-size:24px}#derbyHud .ln b{color:#ff4d5a}#derbyHud .sub{opacity:.7;font-size:12px}#derbyHud .lastr{color:#7fe0ff;font-weight:700}#derbyHud .now .tm{font:600 15px Inter,system-ui,sans-serif;opacity:.8}'; document.head.appendChild(st); }

/* ---- the sign over the video board ---- */
window.__derbyBug=function(c,bf){ const g=c.getContext('2d'), W=c.width, H=c.height, d=DB.st; g.fillStyle='#05070a'; g.fillRect(0,0,W,H); g.textBaseline='middle';
  const p=d&&d.list[d.i], rn=d?dbRoundName(d,d.round):''; g.fillStyle='#ff4d5a'; g.textAlign='left'; g.font=bf(Math.round(H*0.42),800); g.fillText('HR DERBY'+(rn?' · '+rn.toUpperCase():''),H*0.25,H*0.52);
  if(!d) return; g.textAlign='center'; g.fillStyle='#fff'; g.font=bf(Math.round(H*0.42),800);
  g.fillText(d.over?((window.__dcMode?'FINAL: ':'CHAMPION: ')+String(d.champ?d.champ[0]:(dbRank(d.list)[0]||{}).name||'').toUpperCase()):(p?p.name.toUpperCase()+'  ·  '+(!p.lim&&DBX.outs()?Math.max(0,DBX.outs()-dbOutsOf(p))+' OUTS LEFT':!p.lim&&DBX.timed()?(window.__tmTxt?window.__tmTxt():''):Math.max(0,dbLim(d,p)-(p.sw|0))+' OF '+dbLim(d,p)+' LEFT'):''),W*0.56,H*0.52);
  if(!d.over && p){ g.textAlign='right'; g.fillStyle='#ff4d5a'; g.font=bf(Math.round(H*0.62),800); g.fillText(String(P(p)),W-H*1.25,H*0.54); g.fillStyle='#fff'; g.font=bf(Math.round(H*0.3),700); g.fillText(ptsL(d),W-H*0.3,H*0.56); if(ptsL(d)==='PTS'){ g.fillStyle='#ff4d5a'; g.font=bf(Math.round(H*0.62),800); g.fillText(String(p.hr|0),W-H*3.1,H*0.54); g.fillStyle='#fff'; g.font=bf(Math.round(H*0.3),700); g.fillText('HR',W-H*2.3,H*0.56); } } };

/* ---- the Champions scoreboard: hitter, pitches left of the total, points, exit speed, launch angle, longest ---- */
window.__dbBoard=function(){ const d=DB.st; if(!DB.on||!d) return null; const p=d.list[d.i]||{}; const N=dbLim(d,p);
  const xo=!p.lim&&DBX.outs(), xt=!p.lim&&DBX.timed();   /* formats 2026-12-20 */
  return {n:d.over?((window.__dcMode?'FINAL ':'CHAMP ')+String(d.champ?d.champ[0]:'')):String(p.name||''), lab:xo?'OUTS LEFT':xt?'CLOCK':'', left:xo?Math.max(0,xo-dbOutsOf(p)):xt?(window.__tmTxt?window.__tmTxt():''):Math.max(0,N-(p.sw|0)), tot:xo?xo:xt?0:N, pts:P(p), hr:p.hr|0, ev:p.lev||'', la:p.lev?p.lla:'', long:p.long||'', L:ptsL(d), over:!!d.over}; };

/* DW 2026-12-02: same pitcher or pick another, at each new derby batter */
(function(){ if(!DB.on) return;
const G=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
function apply(pn){ try{ const ok=pn && window.__RP && window.__RP[pn]; try{ if(pn) localStorage.setItem('sbDbPitcher',pn); else localStorage.removeItem('sbDbPitcher'); }catch(e){}
  RPX.sel[TEAMS[1].name]=ok?pn:''; RPX.sel[TEAMS[0].name]=ok?pn:''; window.__pitLefty=!!(ok && (window.__RP[pn][0]||{}).lefty); if(ok) rpWarm(); try{ window.__dbRate&&window.__dbRate(); }catch(_){} }catch(e){ console.error('dbPit',e); } }
function ask(){ const d=DB.st; if(!d || d.over || d.tb || !d.list || !d.list[d.i]) return; let w=document.getElementById('dbPitAsk'); if(w) w.remove();
  const cur=G('sbDbPitcher')||'', nm=n=>n?n+((window.__RP[n]&&(window.__RP[n][0]||{}).lefty)?' (lefty)':''):'Game pitcher (Travis Clark)';
  w=document.createElement('div'); w.id='dbPitAsk';
  w.style.cssText='position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:9500;background:rgba(10,16,28,.94);border:2px solid #ff4d5a;border-radius:12px;padding:12px 16px;color:#fff;font:600 16px "Barlow Condensed",system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;max-width:94vw;box-shadow:0 6px 24px rgba(0,0,0,.5)';
  const opts=[''].concat(Object.keys(window.__RP||{}).sort()).map(n=>'<option value="'+n.replace(/"/g,'')+'"'+(n===cur?' selected':'')+'>'+nm(n)+'</option>').join('');
  w.innerHTML='<span style="width:100%;text-align:center;color:#ff4d5a;letter-spacing:.06em">PITCHER FOR '+String(d.list[d.i].name).toUpperCase()+'</span>'
    +'<button type="button" id="dbPitSame" style="font:700 16px inherit;padding:7px 16px;border-radius:8px;border:0;background:#ff3340;color:#fff;cursor:pointer">Same pitcher</button>'
    +'<span>or</span><select id="dbPitSel" style="font:600 15px system-ui,sans-serif;padding:6px;border-radius:7px">'+opts+'</select>';
  document.body.appendChild(w); w.querySelector('#dbPitSame').title=nm(cur);
  const sameB=w.querySelector('#dbPitSame'), selB=w.querySelector('#dbPitSel'); sameB.textContent='Same pitcher (Enter)'; { const t=document.createElement('span'); t.style.cssText='width:100%;text-align:center;color:#cfe6ff;font:600 14px system-ui,sans-serif'; t.textContent='Press Enter to keep the same pitcher'; w.appendChild(t); }
  try{ setTimeout(()=>{ if(document.body.contains(w)) sameB.focus({preventScroll:true}); },30); }catch(e){}
  const onKey=e=>{ if(!document.body.contains(w)){ removeEventListener('keydown',onKey,true); return; } if(e.key!=='Enter' && e.code!=='NumpadEnter') return;
    e.preventDefault(); e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation(); removeEventListener('keydown',onKey,true);
    if(document.activeElement===selB && selB.value!==cur) apply(selB.value); done(); };
  addEventListener('keydown',onKey,true);
  for(const ev of ['keydown','keyup','keypress']) w.addEventListener(ev,e=>{ e.stopPropagation(); });
  const hold=setInterval(()=>{ DB.wait=Math.max(DB.wait||0,performance.now()+1200); },200);
  function done(){ clearInterval(hold); w.remove(); DB.wait=performance.now()+900; }
  w.querySelector('#dbPitSame').onclick=e=>{ e.target.blur(); done(); };
  w.querySelector('#dbPitSel').onchange=e=>{ apply(e.target.value); e.target.blur(); done(); }; }
const _n=dbNext; dbNext=function(){ const r=_n.apply(this,arguments); try{ setTimeout(ask,400); }catch(e){} return r; };
window.__dbPitAsk=ask; })();
/* DW 2026-12-02: clickable names in the derby panel */
(function(){ if(!DB.on) return;
  const st=document.createElement('style'); st.textContent='#derbyHud .dbNm,#ctBox .dbNm{cursor:pointer;text-decoration:underline dotted rgba(255,255,255,.55);text-underline-offset:3px}#derbyHud .dbNm:hover{color:#6fb4ff}'; document.head.appendChild(st);
  const names=()=>{ const d=DB.st||{}, set=new Set(d.all||[]); (d.list||[]).forEach(q=>set.add(q.name)); (d.past||[]).forEach(r=>(r.list||[]).forEach(q=>set.add(q.name))); return [...set].filter(Boolean).sort((a,b)=>b.length-a.length); };
  function mark(h){ const N=names(); if(!N.length) return; const re=new RegExp('('+N.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g');
    const tw=document.createTreeWalker(h,NodeFilter.SHOW_TEXT), list=[]; while(tw.nextNode()) list.push(tw.currentNode);
    for(const t of list){ if(t.parentElement && t.parentElement.closest('.dbNm,button')) continue; const v=t.nodeValue; re.lastIndex=0; if(!re.test(v)) continue; re.lastIndex=0;
      const fr=document.createDocumentFragment(); let k=0, m; while((m=re.exec(v))){ if(m.index>k) fr.appendChild(document.createTextNode(v.slice(k,m.index))); const sp=document.createElement('span'); sp.className='dbNm'; sp.dataset.n=m[1]; sp.textContent=m[1]; sp.title='Open '+m[1]+"'s ratings (pauses the derby)"; fr.appendChild(sp); k=m.index+m[1].length; }
      if(k<v.length) fr.appendChild(document.createTextNode(v.slice(k))); t.parentNode.replaceChild(fr,t); } }
  const _h=dbHud; dbHud=function(){ const r=_h.apply(this,arguments); try{ const h=$('derbyHud'); if(h) mark(h); }catch(e){ console.error('dbNames',e); } return r; };
  let down=null; const go=n=>{ try{ if(!window.__paused && window.__setPaused) window.__setPaused(true); }catch(_){} try{ openPlayer(n); }catch(err){ console.error('openPlayer',err); } };
  addEventListener('pointerdown',e=>{ const sp=e.target.closest && e.target.closest('#derbyHud .dbNm,#ctBox .dbNm'); down=sp?{n:sp.dataset.n,x:e.clientX,y:e.clientY}:null; },true);
  addEventListener('pointerup',e=>{ const d=down; down=null; if(d && Math.hypot(e.clientX-d.x,e.clientY-d.y)<6) setTimeout(()=>go(d.n),0); },true);   /* the panel can be dragged, so a click is a press and release in place */
  try{ dbHud(); }catch(e){}
})();
/* ---- home screen options ---- */
function dbOpts(){ const wrap=$('hsDerby'); if(!wrap || wrap.querySelector('#hsDbFmt')) return; const cutF=$('hsCutF'); const anchor=cutF&&cutF.closest('label'); if(!anchor) return;
  const sel=(id,label,opts,val)=>'<label class="hsRow" id="'+id+'Row"><span>'+label+'</span><select id="'+id+'">'+opts.map(([v,t])=>'<option value="'+v+'"'+(String(v)===String(val)?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';
  const chk=(id,label,on,title)=>'<label class="hsRow" id="'+id+'Row" title="'+title+'"><span>'+label+'</span><input type="checkbox" id="'+id+'"'+(on?' checked':'')+' style="width:auto;min-width:0"></label>';
  const box=document.createElement('div'); box.id='hsDbOpts';
  box.innerHTML=sel('hsDbFmt','Format',[['rounds','Rounds (top hitters move on)'],['bracket','Bracket (head to head)'],['compass','Compass bracket (losers drop to new brackets, everyone keeps hitting)'],['teams','Teams (Dan Smith vs Resmondo)']],LSg('sbDbFmt')||'rounds')
   +sel('hsDbBr','Bracket size',[[2,'2 hitters (straight to the final)'],[4,'4 hitters'],[8,'8 hitters'],[16,'16 hitters'],[32,'32 hitters'],[64,'64 hitters']],LSg('sbDbBr')||8)
   +sel('hsDbTm','Hitters per team',[[2,'2'],[4,'4'],[8,'8'],[10,'10']],LSg('sbDbTm')||4)
   +sel('hsDbPit','Pitcher',[['','Game pitcher (Travis Clark)']].concat(Object.keys(window.__RP||{}).sort().map(n=>[n.replace(/"/g,''), n+((window.__RP[n][0]||{}).lefty?' (lefty)':'')])),LSg('sbDbPitcher')||'')
   +sel('hsDbN','Pitches per hitter',[[4,'4'],[5,'5'],[8,'8'],[10,'10'],[12,'12'],[15,'15'],[20,'20']],LSg('sbDbN')||8)
   +chk('hsDbSame','Same pitches for everyone',LSg('sbDbSame')!=='0','Every hitter in a round gets the same pitches, just not in the same order')
   +chk('hsDbExtra','Last-ball homer keeps him hitting',LSg('sbDbExtra')==='1','Hit a home run on your last ball and you get another pitch, and another, until you make an out. Moneyball is off when this is on')
   +chk('hsDbMoney','Moneyball (worth 2)',LSg('sbDbMoney')==='1','One pitch to each hitter is the moneyball: a home run on it is worth 2 points')
   +chk('hsDbBonus','Champ Stadium bonus points',LSg('sbDbBonus')==='1','Champ Stadium only: hit the wall above the center field fence (scoreboard, clock tower, batter\'s eye, video board) or the sponsor flags in left field = 1 point; clear them = 2 points. The regular fence is no bonus');
  anchor.after(box);
  const note=wrap.querySelector('.hsNote:last-of-type'); const fixNote=()=>{ const n=$('hsDbN').value; wrap.querySelectorAll('.hsNote').forEach(x=>{ x.innerHTML=x.innerHTML.replace(/Each hitter gets \d+ pitches/,'Each hitter gets '+n+' pitches'); }); };
  const sync=()=>{ const f=$('hsDbFmt').value; $('hsDbBrRow').classList.toggle('hide',f!=='bracket'&&f!=='compass'); $('hsDbTmRow').classList.toggle('hide',f!=='teams');
    for(const id of ['hsCut2','hsCutF']){ const l=$(id)&&$(id).closest('label'); if(l) l.classList.toggle('hide',f!=='rounds'); }
    LSs('sbDbFmt',f); LSs('sbDbBr',$('hsDbBr').value); LSs('sbDbTm',$('hsDbTm').value); LSs('sbDbN',$('hsDbN').value); LSs('sbDbPitcher',$('hsDbPit').value||null); LSs('sbDbSame',$('hsDbSame').checked?'1':'0'); LSs('sbDbMoney',$('hsDbMoney').checked?'1':'0'); LSs('sbDbExtra',$('hsDbExtra').checked?'1':'0'); $('hsDbMoneyRow').style.opacity=$('hsDbExtra').checked?'.45':''; { const pk=($('hsPark')&&$('hsPark').value)||''; $('hsDbBonusRow').classList.toggle('hide',!/^cs/.test(pk)); } LSs('sbDbBonus',$('hsDbBonus').checked?'1':'0'); fixNote(); };
  box.addEventListener('change',e=>{ if(e.target.id==='hsDbExtra' && e.target.checked) $('hsDbMoney').checked=false; if(e.target.id==='hsDbMoney' && e.target.checked) $('hsDbExtra').checked=false; }, true);
  const fitBr=()=>{ const n=new Set([...wrap.querySelectorAll('.hsDP:checked')].map(c=>c.value)).size; let z=n<=2?2:4; while(z<n && z<64) z*=2; if($('hsDbBr')){ $('hsDbBr').value=String(z); LSs('sbDbBr',String(z)); } }; wrap.addEventListener('change',e=>{ if(e.target.classList&&e.target.classList.contains('hsDP')) fitBr(); }); wrap.addEventListener('click',e=>{ if(e.target.id==='hsAll'||e.target.id==='hsNone') setTimeout(fitBr,0); }); fitBr(); box.addEventListener('change',sync); box.addEventListener('input',sync); if($('hsPark')) $('hsPark').addEventListener('change',sync); sync(); }
const _sh=showHome; showHome=function(){ const r=_sh.apply(this,arguments); try{ dbOpts(); }catch(e){ console.error('derby2',e); } return r; };
setTimeout(()=>{ try{ dbOpts(); }catch(e){} },0); setTimeout(()=>{ try{ dbOpts(); }catch(e){} },800);
})();

/* DW 2026-12-03: Compass bracket view for the Home Run Derby, in the look of DW's wrestling game brackets (dark panels, gold winners, amber lines).
   Opens from the derby box ("Brackets" button) and from the end card. Every name opens his player card. The derby pauses while it is open. */
(function(){
if(typeof DB==='undefined') return;
const st=document.createElement('style'); st.textContent=`
#cpView{position:fixed;inset:0;z-index:9800;background:rgba(4,8,14,.8);display:flex;align-items:flex-start;justify-content:center;padding:max(10px,env(safe-area-inset-top)) 10px 10px;overflow:hidden;
 --cpBg:#0a1426;--cpPanel:#101e38;--cpPanel2:#16284a;--cpPanel3:#1f3560;--cpLine:#2b4475;--cpFg:#fff;--cpMuted:#a9bfe6;--cpGold:#ffffff;--cpRed:#e8202f;--cpBlue:#2f6fe4;font-family:Inter,"Segoe UI",system-ui,sans-serif;color:var(--cpFg)}
#cpView .cpCard{width:min(1500px,100%);max-height:calc(100vh - 20px);display:flex;flex-direction:column;gap:10px;background:var(--cpBg);background-image:radial-gradient(1200px 500px at 50% -160px,#1c3f86 0%,transparent 70%),radial-gradient(600px 400px at 0% 100%,#3a0d14 0%,transparent 70%);border:2px solid var(--cpBlue);border-top:5px solid var(--cpRed);border-radius:14px;padding:12px 16px 14px;box-shadow:0 20px 60px rgba(0,0,0,.6)}
#cpView .cpTop{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap}
#cpView .cpEye{font:700 13px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--cpRed)}
#cpView h2{margin:0;font:800 30px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase}
#cpView .cpBtn{display:inline-flex;align-items:center;gap:6px;background:var(--cpPanel2);border:1px solid var(--cpLine);border-radius:7px;padding:6px 12px;font:700 16px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--cpFg);cursor:pointer;min-height:34px}
#cpView .cpBtn:hover{border-color:var(--cpMuted)}
#cpView .cpPanel{background:var(--cpPanel);border:1px solid var(--cpLine);border-radius:8px;padding:10px 14px}
#cpView .cpProg{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;font-size:14px;padding:7px 14px}
#cpView .cpBar{height:6px;border-radius:3px;background:var(--cpPanel3);overflow:hidden;flex:1 1 160px;max-width:360px}#cpView .cpBar i{display:block;height:100%;background:linear-gradient(90deg,var(--cpRed),var(--cpBlue))}
#cpView .cpSeg{display:inline-flex;border:1px solid var(--cpLine);border-radius:8px;overflow:hidden;align-self:flex-start}
#cpView .cpSeg button{background:var(--cpPanel2);border:0;border-right:1px solid var(--cpLine);padding:8px 16px;cursor:pointer;font:700 16px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--cpFg);min-height:38px}
#cpView .cpSeg button:last-child{border-right:0}#cpView .cpSeg button[aria-pressed="true"]{background:var(--cpRed);color:#fff}
#cpView .cpSub{font-size:13px;color:var(--cpMuted)}
#cpView .cpScroll{overflow:auto;min-height:0;flex:1}#cpView .cpCard>*:not(.cpScroll){flex:none}
#cpView .cpGrid{display:grid;grid-template-columns:minmax(0,470px) minmax(0,1fr);gap:14px;align-items:start}#cpView .cpSide{position:sticky;top:0}#cpView .cpSide table.fin{font-size:13px}#cpView .cpSide table.fin td{padding:4px 5px}#cpView .cpSide table.fin th{padding:4px 5px}
@media (max-width:1100px){#cpView .cpGrid{grid-template-columns:1fr}#cpView .cpSide{position:static}}
#cpView .cpSec{margin:0 0 18px}#cpView .cpSec+.cpSec{border-top:1px solid var(--cpLine);padding-top:12px}
#cpView .cpSecH{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:4px}
#cpView .cpSecH b{font:800 22px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#fff;border-left:5px solid var(--cpRed);padding-left:8px}
#cpView .cpSecH .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--cpRed);box-shadow:0 0 8px var(--cpRed)}
#cpView .bk{display:flex;gap:28px;overflow-x:auto;overflow-y:hidden;padding:4px 2px 10px;align-items:stretch;position:relative}
#cpView .bcol{display:flex;flex-direction:column;min-width:236px;max-width:250px;flex:none;position:relative;z-index:1}
#cpView .bh{font:800 13px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--cpRed);text-align:center;margin-bottom:8px}
#cpView .bms{display:flex;flex-direction:column;justify-content:space-around;gap:12px;flex:1}
#cpView .bm{background:var(--cpPanel);border:1px solid var(--cpLine);border-radius:9px;overflow:hidden;position:relative}
#cpView .bm.ready{border-color:var(--cpBlue);box-shadow:0 0 0 1px var(--cpBlue),0 0 14px rgba(47,111,228,.45)}
#cpView .bm.now{border-color:var(--cpRed);box-shadow:0 0 0 2px var(--cpRed),0 0 18px rgba(255,51,64,.45)}
#cpView .bm.isbye{opacity:.5}
#cpView .bm .gno{font:700 10px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#9fb6e0;background:rgba(47,111,228,.18);padding:1px 8px;border-bottom:1px solid var(--cpLine)}
#cpView .bm .bs .sd{color:#ff5a66;font-weight:700;width:24px}
#cpView .bs{display:flex;align-items:center;gap:7px;padding:4px 8px;min-height:34px;font-size:14px}
#cpView .bs+.bs{border-top:1px solid var(--cpLine)}
#cpView .bs .sd{font:500 11px "JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;color:var(--cpMuted);width:20px;text-align:right;flex:none}
#cpView .bs .bg{width:22px;height:22px;border-radius:5px;flex:none;display:flex;align-items:center;justify-content:center;overflow:hidden;font:800 9px "Barlow Condensed",system-ui,sans-serif;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}
#cpView .bs .bg img{height:20px!important;width:auto!important;margin:0!important}
#cpView .bs .nm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
#cpView .bs .sc{font:700 13px "JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;color:var(--cpMuted)}
#cpView .bs.win{background:linear-gradient(90deg,rgba(47,111,228,.55),rgba(47,111,228,.12))}#cpView .bs.win .nm,#cpView .bs.win .nm .pname-g{color:#fff;font-weight:800}#cpView .bs.win .sc{color:#fff}
#cpView .bs.lose .nm{color:var(--cpMuted);text-decoration:line-through;text-decoration-color:rgba(232,32,47,.8)}
#cpView .bs.bye .nm,#cpView .bs.tbd .nm{color:var(--cpMuted);font-style:italic;font-weight:400}
#cpView .bs.up .nm::after{content:" ● up";color:var(--cpRed);font-size:11px;font-weight:800}
#cpView .bm .tbn{font-size:10.5px;color:var(--cpMuted);padding:1px 8px 3px;text-align:right}
#cpView .pl{background:transparent;border:0}
#cpView .pl .pr{display:flex;align-items:center;gap:8px;padding:6px 4px;border-bottom:2px solid var(--cpLine);min-height:34px;font-size:14px}
#cpView .pl .pr .pt{font:800 14px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--cpMuted);width:74px;flex:none}
#cpView .pl .pr.p1{border-bottom-color:var(--cpRed)}#cpView .pl .pr.p1 .pt{color:var(--cpRed)}#cpView .pl .pr.p1 .pn{color:#fff;font-weight:800}
#cpView .pl .pr .pn{font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#cpView .pl .pr .pn.tbd{color:var(--cpMuted);font-weight:400;font-style:italic}
#cpView svg.blines{position:absolute;top:0;left:0;pointer-events:none;z-index:0;overflow:visible}
#cpView svg.blines path{fill:none;stroke:#3a4c66;stroke-width:2;stroke-linejoin:round}#cpView svg.blines path.adv{stroke:#5b93ff;stroke-width:2.6}
#cpView .tchamp{display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap;padding:10px;border-radius:12px;border:2px solid var(--cpRed);background:radial-gradient(100% 120% at 50% 0%,rgba(47,111,228,.45),var(--cpPanel) 70%);text-align:center}
#cpView .tchamp .tn{font:900 26px "Barlow Condensed",system-ui,sans-serif}
#cpView table.fin{width:100%;border-collapse:collapse;font-size:14px}#cpView table.fin th{font:700 12px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--cpMuted);text-align:left;padding:4px 8px;border-bottom:1px solid var(--cpLine)}
#cpView table.fin td{padding:5px 8px;border-bottom:1px solid #1a2738}#cpView table.fin td.num{font-family:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;text-align:right}
#cpView table.fin tr.gold td{background:rgba(47,111,228,.3)}#cpView table.fin tr.gold b{color:#fff}
#cpView .fbg{display:inline-flex;vertical-align:middle;margin-right:6px}
body.cpOpen #pauseBanner{display:none!important}
#derbyHud .cpNow{margin:2px 0 4px;font:600 13px Inter,system-ui,sans-serif;color:#8fb4ff}
#derbyHud #cpOpen,.cpEndBtn{background:#e8202f!important;color:#fff!important;border-color:#e8202f!important;font-weight:700}
@media (max-width:600px){#cpView .bcol{min-width:190px}#cpView h2{font-size:22px}}`;
document.head.appendChild(st);
const A=()=>window.__cpApi, esc=t=>String(t==null?'':t).replace(/[<&>"]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[c]));
const isCp=()=>{ const d=DB.st; return !!(d && d.fmt==='compass' && d.cp); };
const nm=n=>'<span class="pname-g" data-name="'+esc(n)+'" title="Player card">'+esc(n)+'</span>';
let tab=null, wasPaused=false;
function curName(){ const d=DB.st; if(!d || d.over) return null; const p=d.list&&d.list[d.i]; return p?p.name:null; }
function liveScore(n){ const d=DB.st; const q=(d.list||[]).find(x=>x.name===n); if(!q) return null; const P=q.pts!=null?q.pts:(q.hr|0); return ((q.sw|0)>0||P)?P:null; }
/* team badge: the team's logo where the game has one, else its initials on a team colour */
const TMC={};
function teamOf(n){ if(TMC[n]!==undefined) return TMC[n]; let t=''; try{ for(const T of TEAMS){ const all=(T.lineup0||[]).concat(Object.values(T.roster||{})); if(all.some(p=>p&&p.name===n)){ t=T.name; break; } } if(!t){ const g=(window.__GUESTS||[]).find(p=>p&&p.name===n); if(g) t=g.grp||''; } }catch(e){} return TMC[n]=t; }
function badge(n){ const t=teamOf(n); let img=''; try{ if(t && typeof teamLogoImg==='function') img=teamLogoImg(t,'20px'); }catch(e){}
  if(img) return '<span class="bg" title="'+esc(t)+'" style="background:#0d1826">'+img+'</span>';
  const ini=(t||'?').replace(/^\d{4}\s+/,'').split(/[\s\-']+/).filter(Boolean).map(w=>w[0]).join('').slice(0,3).toUpperCase()||'?'; let h=0; for(const c of t) h=(h*31+c.charCodeAt(0))%360;
  return '<span class="bg" title="'+esc(t||'Player')+'" style="background:hsl('+h+',55%,34%)">'+esc(ini)+'</span>'; }
function cpGameNos(d){ const cp=d.cp; if(cp._gn && cp._gn.n===cp.m.length) return cp._gn.g; const g={}; let n=0;
  const fd={cp:{size:cp.size, seeds:cp.seeds, m:cp.m.map(m=>({id:m.id, br:m.br, rd:m.rd, a:m.a, b:m.b, A:null, B:null, w:null}))}};
  for(let k=0;k<200;k++){ const R=A().ready(fd); if(!R.length) break; R.forEach(m=>{ g[m.id]=++n; m.w=0; }); }
  cp._gn={n:cp.m.length, g}; return g; }
function box(d,m){ const api=A(), GN=cpGameNos(d), src=k=>k===0?m.a:m.b, lt=k=>{ const s=src(k); return s.m!=null && s.t==='L' && GN[s.m]?'L'+GN[s.m]:''; }, wave=(d.cpWave||[]).includes(m.id), done=m.w!=null, cur=curName(), now=wave && (m.A===cur||m.B===cur);
  const side=(n,k)=>{ if(n==null) return '<div class="bs tbd"><span class="sd">'+lt(k)+'</span><span class="nm">'+(lt(k)?'Loser of game '+GN[src(k).m]:'TBD')+'</span></div>';
    if(n===api.BYE) return '<div class="bs bye"><span class="sd"></span><span class="nm">Bye</span></div>';
    const win=done && m.w===k, lose=done && m.w!==k, sc=done&&!m.bye&&m.sc?m.sc[k]:(wave?liveScore(n):null);
    return '<div class="bs '+(win?'win':lose?'lose':'')+(now&&n===cur?' up':'')+'"><span class="sd">'+lt(k)+'</span>'+badge(n)+'<span class="nm">'+nm(n)+(sc!=null?' <span class="sc">('+sc+')</span>':'')+'</span></div>'; };
  return '<div class="bm '+(wave&&!done?'ready':'')+(now?' now':'')+(m.bye?' isbye':'')+'" data-m="'+m.id+'">'+(GN[m.id]?'<div class="gno">Game '+GN[m.id]+'</div>':'')+side(m.A,0)+side(m.B,1)+(m.tb?'<div class="tbn">won the tiebreaker</div>':'')+'</div>'; }
const FROM={E:'Everyone starts here', W:'Lost in East round 1', N:'Lost in East round 2', NE:'Lost in East round 3', S:'Lost in West round 1', NW:'Lost in West round 2', SE:'Lost in North round 1', SW:'Lost in South round 1'};
const KIDS={E:['W','N','NE'], W:['S','NW'], N:['SE'], S:['SW']}, PLACE=['E','NE','N','SE','W','NW','S','SW'];
/* the places each bracket plays for, like DW's sheet: East 1st-2nd, then each drop bracket below it in place order */
function places(d){ const cp=d.cp, has=b=>cp.m.some(m=>m.br===b), out={}; let at=1;
  for(const b of PLACE){ if(!has(b)) continue; const ms=cp.m.filter(m=>m.br===b), max=Math.max(...ms.map(m=>m.rd)); let f=1;
    for(let r=1;r<=max;r++){ const kid=(KIDS[b]||[])[r-1]; if(!(kid && has(kid))) f+=ms.filter(m=>m.rd===r).length; }
    out[b]={a:at, z:at+f-1}; at+=f; } return out; }
const ord=n=>{ const s=['th','st','nd','rd'], v=n%100; return n+(s[(v-20)%10]||s[v]||s[0]); };
function lines(d,bk){ bk.querySelector('svg.blines')?.remove(); const base=bk.getBoundingClientRect(), br=bk.dataset.br;
  const pos=sel=>{ const el=bk.querySelector(sel); if(!el) return null; const r=el.getBoundingClientRect(); return {l:r.left-base.left+bk.scrollLeft, r:r.right-base.left+bk.scrollLeft, y:r.top-base.top+bk.scrollTop+r.height/2}; };
  let p=''; for(const m of d.cp.m){ if(m.br!==br) continue; const to=pos('.bm[data-m="'+m.id+'"]'); if(!to) continue;
    [[0,m.a],[1,m.b]].forEach(([k,s])=>{ if(s.m==null) return; const sm=d.cp.m[s.m]; if(sm.br!==m.br) return; const fr=pos('.bm[data-m="'+sm.id+'"]'); if(!fr) return; const v=k===0?m.A:m.B, adv=sm.w!=null && v!=null && v!==A().BYE;
      const ty=to.y+(k===0?-9:9), mx=fr.r+Math.max(10,(to.l-fr.r)/2); p+='<path d="M'+fr.r+' '+fr.y+' H'+mx+' V'+ty+' H'+to.l+'" class="'+(adv?'adv':'')+'"/>'; }); }
  const fin=d.cp.m.filter(m=>m.br===br).pop(), fr=fin&&pos('.bm[data-m="'+fin.id+'"]'), to=pos('.pl');
  if(fr && to) p+='<path d="M'+fr.r+' '+fr.y+' H'+to.l+'" class="'+(fin.w!=null?'adv':'')+'"/>';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('class','blines'); svg.setAttribute('width',bk.scrollWidth); svg.setAttribute('height',bk.scrollHeight); svg.innerHTML=p; bk.prepend(svg); }
/* derby totals for each hitter so far (tiebreak swings left out): home runs, pitches, strikes hit, points */
function totals(d){ const T={}, seen=new Set(), add=L=>{ if(!L || seen.has(L)) return; seen.add(L); for(const q of L){ const t=T[q.name]=T[q.name]||{hr:0,sw:0,sk:0,seen:0,pts:0}; t.hr+=q.hr|0; t.sw+=q.sw|0; t.sk+=q.sws_k|0; t.seen+=(q.sws|0); t.pts+=(q.pts!=null?q.pts:(q.hr|0))|0; } };
  (d.past||[]).forEach(R=>{ if(R.label!=='Macenko Challenge') add(R.list); }); if(!d.over && !d.tb) add(d.list); return T; }
const pct=(a,b)=>b?Math.round(100*a/b)+'%':'-';
function finTable(d,side){ const rows=A().order(d), T=totals(d), L=(d.money||d.bonus)?'Pts':'Pts', PL=places(d);
  const reach=b=>Math.max(PL[b]?PL[b].z:0,...(KIDS[b]||[]).filter(k=>PL[k]).map(reach));
  rows.forEach(r=>{ r.k=r.place; if(r.label!=='Alive') return; r.k=0; const m=d.cp.m.find(m=>m.w==null&&(m.A===r.n||m.B===r.n)); if(m && m.br!=='E'){ const p=PL[m.br], z=reach(m.br), rg=p?(z>p.a?ord(p.a)+'–'+ord(z):ord(p.a)):''; r.k=p?p.a:999; r.label=rg||'-'; r.out='Playing for '+rg; } });
  const T0=n=>(T[n]||{}).pts|0; rows.sort((x,y)=>x.k-y.k || T0(y.n)-T0(x.n));
  return '<div class="cpPanel"'+(side?' style="padding:8px 10px"':'')+'>'+(side?'<div class="cpEye" style="margin-bottom:4px">Standings so far</div>':'')+'<table class="fin"><tr><th>Place</th><th>Hitter</th><th style="text-align:right">W-L</th><th style="text-align:right">HR</th><th style="text-align:right" title="Home runs per pitch">HR%</th><th style="text-align:right" title="Strikes hit, of pitches swung at">Str%</th><th style="text-align:right">'+L+'</th>'+(side?'':'<th>How it ended</th>')+'</tr>'
   +rows.map(r=>{ const t=T[r.n]||{hr:0,sw:0,sk:0,seen:0,pts:0}; return '<tr class="'+(r.place===1&&d.over?'gold':'')+'"><td><b>'+r.label+'</b></td><td><span class="fbg bs" style="padding:0;min-height:0">'+badge(r.n)+'</span><b>'+nm(r.n)+'</b>'+'</td><td class="num">'+r.s.W+'-'+r.s.L+'</td><td class="num">'+t.hr+'</td><td class="num">'+pct(t.hr,t.sw)+'</td><td class="num">'+pct(t.sk,t.seen)+'</td><td class="num"><b>'+t.pts+'</b></td>'+(side?'':'<td class="cpSub">'+esc(r.out)+'</td>')+'</tr>'; }).join('')+'</table></div>'; }
function section(d,b,P){ const api=A(), cp=d.cp, ms=cp.m.filter(m=>m.br===b), rds=[...new Set(ms.map(m=>m.rd))].sort((x,y)=>x-y), fin=ms[ms.length-1], live=(d.cpWave||[]).some(id=>cp.m[id].br===b) && !d.over;
  const w=fin&&fin.w!=null&&!fin.bye?(fin.w===0?fin.A:fin.B):fin&&fin.bye?(fin.w===0?fin.A:fin.B):null, l=fin&&fin.w!=null&&!fin.bye?(fin.w===0?fin.B:fin.A):null, pl=P[b];
  const rng=pl.z>pl.a?ord(pl.a)+' – '+ord(pl.z)+' place':ord(pl.a)+' place';
  return '<div class="cpSec"><div class="cpSecH"><b>'+rng+'</b><span class="cpSub">'+esc(b==='E'?'Winners bracket · everyone starts here':(()=>{ for(const p in KIDS){ const r=KIDS[p].indexOf(b); if(r>=0) return 'Losers bracket · lost in '+(p==='E'?'winners bracket round '+(r+1):'round '+(r+1)+' of the '+api.range(d,p)+' bracket'); } return 'Losers bracket'; })())+'</span>'+(live?'<span class="dot" title="Hitting now"></span>':'')+'</div>'
   +'<div class="bk" data-br="'+b+'">'+rds.map(rd=>'<div class="bcol"><div class="bh">'+esc(api.stage(d,ms.find(m=>m.rd===rd)))+'</div><div class="bms">'+ms.filter(m=>m.rd===rd).map(m=>box(d,m)).join('')+'</div></div>').join('')
   +'<div class="bcol" style="min-width:210px"><div class="bh">'+(pl.z>pl.a+1?ord(pl.a)+' & '+ord(pl.a+1):'Places')+'</div><div class="bms"><div class="pl"><div class="pr p1"><span class="pt">'+ord(pl.a)+' place</span>'+(w&&w!==api.BYE?'<span class="pn">'+nm(w)+'</span>':'<span class="pn tbd">TBD</span>')+'</div><div class="pr"><span class="pt">'+ord(pl.a+1)+' place</span>'+(l&&l!==api.BYE?'<span class="pn">'+nm(l)+'</span>':'<span class="pn tbd">TBD</span>')+'</div></div></div></div>'
   +'</div></div>'; }
function render(){ const w=document.getElementById('cpView'), d=DB.st; if(!w || !isCp()) return; const api=A(), cp=d.cp; if(tab!=='SUM') tab='BR';
  const P=places(d), brs=PLACE.filter(b=>P[b]);
  const real=cp.m.filter(m=>!m.bye), tot=real.length, dn=real.filter(m=>m.w!=null).length;
  const champ=d.over&&d.champ?d.champ[0]:null, cur=curName(), N=d.N||12, mac=d.macRes;
  const body=tab==='SUM'?finTable(d):'<div class="cpGrid"><div class="cpSide">'+finTable(d,true)+'</div><div class="cpMain">'+brs.map(b=>section(d,b,P)).join('')+'</div></div>';
  w.innerHTML='<div class="cpCard"><div class="cpTop"><div><div class="cpEye">Compass bracket · '+cp.seeds.length+' hitters · '+N+' pitches each'+((d.money||d.bonus)?' · points':'')+'</div><h2>Home Run Derby</h2></div><button type="button" class="cpBtn" id="cpClose">Close ✕</button></div>'
   +(champ?'<div class="tchamp"><div><div class="cpEye">Derby champion</div><div class="tn">🏆 '+nm(champ)+'</div>'+(mac?'<div class="cpSub">Macenko Challenge: '+esc(mac.win===champ?champ+' beat Mike Macenko':'Mike Macenko won')+'</div>':'')+'</div></div>':'')
   +'<div class="cpPanel cpProg"><span><b>'+dn+'</b> of <b>'+tot+'</b> matchups hit'+(cur?' · now up: <b>'+nm(cur)+'</b>'+(d.rname?' <span class="cpSub">('+esc(d.rname)+')</span>':''):'')+'</span><span class="cpBar"><i style="width:'+(tot?Math.round(100*dn/tot):0)+'%"></i></span></div>'
   +'<div class="cpSeg" id="cpTabs"><button type="button" data-v="BR" aria-pressed="'+(tab!=='SUM')+'">Bracket</button><button type="button" data-v="SUM" aria-pressed="'+(tab==='SUM')+'">🏆 '+(d.over?'Final results':'Results so far')+'</button></div>'
   +'<div class="cpScroll" id="cpScroll">'+body+'</div>'
   +'<div class="cpSub"><b style="color:#fff">Press Enter or click outside to close.</b> Blue = won the matchup · red line = lost · blue box = hitting this round · red box = hitting now. Tap a name for his player card. Lose and you drop to the bracket below that plays for the next places, so everyone keeps hitting.</div></div>';
  w.querySelector('#cpClose').onclick=close; w.querySelector('#cpTabs').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; tab=b.dataset.v; render(); };
  requestAnimationFrame(()=>{ w.querySelectorAll('.bk').forEach(bk=>lines(d,bk)); const n=w.querySelector('.bm.now')||w.querySelector('.bm.ready'); if(n && tab!=='SUM') n.scrollIntoView({block:'center',inline:'center'}); }); }
function open(){ if(!isCp()) return; let w=document.getElementById('cpView'); if(!w){ w=document.createElement('div'); w.id='cpView'; document.body.appendChild(w);
    w.addEventListener('click',e=>{ if(e.target===w) close(); }); for(const ev of ['keydown','keyup','keypress']) w.addEventListener(ev,e=>{ e.stopPropagation(); }); }
  document.body.classList.add('cpOpen'); tab=DB.st.over?'SUM':'BR'; wasPaused=!!window.__paused; try{ if(!wasPaused && window.__setPaused && !DB.st.over){ window.__setPaused(true); try{ speechSynthesis.resume(); }catch(_){} } }catch(e){} render(); }
function close(){ const w=document.getElementById('cpView'); if(w) w.remove(); document.body.classList.remove('cpOpen'); try{ if(!wasPaused && window.__setPaused) window.__setPaused(false); }catch(e){} }
addEventListener('keydown',e=>{ if((e.key==='Escape'||e.key==='Enter'||e.code==='NumpadEnter') && document.getElementById('cpView')){ e.preventDefault(); e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation(); close(); } },true);
addEventListener('resize',()=>{ const w=document.getElementById('cpView'); if(w && isCp()) w.querySelectorAll('.bk').forEach(bk=>lines(DB.st,bk)); });
const _nx=dbNext; dbNext=function(){ const d=DB.st, self=this; let r=null; try{ if(d && !d.over && d.fmt==='compass') r=A().pairDone(d); }catch(e){ console.error('compass result',e); }
  if(!r || window.__cpQuick) return _nx.apply(self,arguments);
  try{ ANN.say(r.say, false); }catch(e){} const key=d.cpN, res=_nx.apply(self,arguments);   /* DW 2026-12-04: the next hitter right away, the result on a card */
  try{ const d2=DB.st; if(d2 && !d2.over && !d2.tb && d2.cpN===key){ document.querySelectorAll('#teamPick:not(.home)').forEach(x=>{ if(/^NOW UP/.test(x.innerText||'')) x.remove(); }); const nx=d2.list[d2.i];
    dbCard(r.a, r.b+(nx?'<div style="font-size:18px;font-weight:600;color:#9fc3e8;margin-top:4px">Now up: '+esc(nx.name)+'</div>':''), 3500); } }catch(e){ console.error('compass result card',e); }
  return res; };
window.__cpOpen=open; window.__cpGN=cpGameNos; window.__cpNext=()=>dbNext();   /* test hook */
/* nobody is "out" in a compass draw */
const _o=dbOut; dbOut=function(d){ return d&&d.fmt==='compass'?[]:_o.apply(this,arguments); };
/* the derby box: this matchup, only the nearby rows (64 hitters is a long list), a Brackets button */
const _h=dbHud; dbHud=function(){ const r=_h.apply(this,arguments); try{ const h=document.getElementById('derbyHud'), d=DB.st; if(!h || !isCp()) return r;
    if(!d.over && d.tb){ const p=d.list[d.i], o=p&&d.list[d.i^1], m=p&&(d.cpWave||[]).map(id=>d.cp.m[id]).find(m=>m.A===p.name||m.B===p.name);
      if(p && o && m){ const el=document.createElement('div'); el.className='cpNow'; el.innerHTML=(d.tb.level>1?'Sudden death':'Tiebreaker')+' · '+esc(A().round(d,m))+' · vs '+nm(o.name)+'<br><span style="opacity:.75;font-weight:500">Head to head: only these two scores count against each other</span>'; const nw=h.querySelector('.now'); if(nw) nw.after(el); } }
    if(!d.over && !d.tb){ const p=d.list[d.i], m=p&&(d.cpWave||[]).map(id=>d.cp.m[id]).find(m=>m.A===p.name||m.B===p.name);
      if(m){ const opp=m.A===p.name?m.B:m.A, el=document.createElement('div'); el.className='cpNow'; el.innerHTML=esc(A().round(d,m))+' · vs '+nm(opp); const nw=h.querySelector('.now'); if(nw) nw.after(el); } }
    const rows=[...h.querySelectorAll('table tr')].filter(tr=>!tr.classList.contains('hd') && !tr.classList.contains('sep') && !tr.classList.contains('out'));
    if(rows.length>12){ const ci=Math.max(0,rows.findIndex(tr=>tr.classList.contains('cur'))), lo=Math.max(0,(ci-(ci%2))-4), hi=lo+11; let hid=0;
      rows.forEach((tr,k)=>{ if(k<lo||k>hi){ tr.style.display='none'; hid++; } }); h.querySelectorAll('table tr.sep').forEach(s=>{ const nx=s.nextElementSibling; if(nx && nx.style.display==='none') s.style.display='none'; });
      const t=h.querySelector('table'); if(t && hid){ const tr=document.createElement('tr'); tr.innerHTML='<td colspan="4" style="opacity:.65;font-size:12px">+ '+hid+' more this round (Brackets shows them all)</td>'; t.appendChild(tr); } }
    const bt=h.querySelector('.dbBtns'); if(bt && !bt.querySelector('#cpOpen')){ const b=document.createElement('button'); b.type='button'; b.id='cpOpen'; b.textContent='Brackets'; b.onclick=e=>{ e.stopPropagation(); open(); }; bt.prepend(b); }
    if(document.getElementById('cpView')) render(); }catch(e){ console.error('compass hud',e); } return r; };
/* the end card: placings instead of the round-by-round tables, and a button for the brackets */
const _e=dbEnd; dbEnd=function(){ const r=_e.apply(this,arguments); try{ if(!isCp()) return r; const w=document.querySelector('#teamPick.home'); if(!w) return r; const d=DB.st;
    const T=w.querySelector('table'); const wrap=document.createElement('div'); wrap.innerHTML='<div style="font:700 16px Barlow Condensed,system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#9fc3e8;margin:10px 0 4px">Compass bracket placings</div>'
      +'<table style="width:100%;font:500 15px Inter,system-ui,sans-serif;border-collapse:collapse"><tr style="color:#9fc3e8;font:600 13px Inter,system-ui,sans-serif"><td>Place</td><td>Hitter</td><td style="text-align:right">W-L</td><td style="text-align:right">'+((d.money||d.bonus)?'Pts':'HR')+'</td><td style="padding-left:10px">How it ended</td></tr>'
      +A().order(d).map(x=>'<tr style="border-top:1px solid #24364a'+(x.place===1?';color:#ff4d5a':'')+'"><td style="padding:5px">'+x.label+'</td><td>'+esc(x.n)+'</td><td style="text-align:right">'+x.s.W+'-'+x.s.L+'</td><td style="text-align:right">'+x.s.pts+'</td><td style="padding-left:10px;opacity:.8;font-size:13px">'+esc(x.out)+'</td></tr>').join('')+'</table>';
    if(T) T.replaceWith(wrap); { const c=A().order(d)[0], sub=w.querySelector('.hsSub'); if(c && sub) sub.textContent=c.n+': '+c.s.W+'-'+c.s.L+' in the compass bracket, '+c.s.pts+' '+((d.money||d.bonus)?'points':'home runs')+' in all'; } const go=w.querySelector('.hsGo'); if(go){ const b=document.createElement('button'); b.type='button'; b.className='cpEndBtn'; b.textContent='See the brackets'; b.onclick=()=>open(); go.prepend(b); } }catch(e){ console.error('compass end',e); } return r; };
try{ if(DB.on && isCp()) dbHud(); }catch(e){}
})();

{ const st=document.createElement('style'); st.textContent='#derbyHud{max-height:50vh;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}'; document.head.appendChild(st); }   /* hudscroll 2026-12-16 (DW): the derby stats box never gets taller than half the screen; it scrolls inside */
/* advline 2026-12-16 (DW): the derby box and the announcer say which ball is used and how many make the next round */
try{ const q=new URLSearchParams(location.search).get('adv'); if(q && !window.__lbAdv) window.__lbAdv=JSON.parse(q); }catch(e){}   /* lobby 122: phones pass the lobby's line as ?adv= */
window.__dbAdv=function(d){ try{ if(!d||d.over) return null; { const L=window.__lbAdv; if(L && typeof L==='object' && L.none) return null; if(L && typeof L==='object' && L.txt) return {txt:String(L.txt), say:String(L.say||'')}; }   /* lobby turns: the lobby knows the event's cut */ const f=d.fmt||'rounds';
  if(f==='bracket'||f==='compass') return {txt:'Winner of each matchup moves on', say:'In this derby, the winner of each matchup moves on.'};
  if(f==='teams') return null;
  const pl=d.plan||[]; if(!(d.round<pl.length-1)) return null; const n=pl[d.round+1]|0; if(n<1) return null; const fin=d.round+1===pl.length-1, W=['','one','two','three','four','five','six'];
  return {txt:'Top '+n+' make '+(fin?'the finals':'round '+(d.round+2)), say:(n===1?'The top hitter makes ':'The top '+n+' make ')+(fin?'the finals':'round '+(W[d.round+2]||(d.round+2)))+'.'}; }catch(e){ return null; } };
/* once in an online event: true the first time a line (K) is asked for in this event, and always outside one */
const evOnce=K=>{ let k=''; try{ k=String(window.__lbSet||'').split('/')[0]; if(!k){ const T=JSON.parse(sessionStorage.getItem('sbPhTurn')||'null'); k=String((T&&T.key)||'').split('/')[0]; } }catch(e){}
  if(!k) return true; try{ if(localStorage.getItem(K+k)) return false; localStorage.setItem(K+k,'1'); }catch(e){} return true; };
window.__dbBallSay=function(){ try{ const B=window.ballP&&window.ballP(); if(!B||!B.name) return '';
    /* ballonce 2026-12-20 (DW: "I only want to hear what ball once"): in an online event each turn loads a new game, so remember the event and say the ball only on his first turn in it */
    if(!evOnce('sbBallSaid_')) return ''; const nm=String(B.name).replace(/\s*\(.*\)\s*$/,'').replace(/ ball$/,''); return B.cor?'This derby uses the '+nm+' ball. '+String(B.cor).replace('.','')+' core, '+B.comp+' compression.':'This derby uses the '+nm+' ball.';   /* ballspec 2026-12-20 (DW): Brodie says the COR and compression too (one clip, ballspec_<ball>) */ }catch(e){ return ''; } };
{ const _hAdv=dbHud; dbHud=function(){ const r=_hAdv.apply(this,arguments); try{ const h=document.getElementById('derbyHud'), a=window.__dbAdv(DB.st); if(h){ let el=h.querySelector('.dbAdv'); if(a){ if(!el){ el=document.createElement('div'); el.className='dbAdv'; el.style.cssText='margin:2px 0;color:#ffd23f;font-weight:700'; const w=h.querySelector('.dbWind'), t=h.querySelector('h3'); if(w) w.after(el); else if(t) t.after(el); else h.prepend(el); } el.textContent=a.txt; } else if(el) el.remove(); } }catch(e){} return r; }; }
{ let seen=0; const lbStale=()=>{ try{ const P=window.parent; return P!==window && typeof P.__lbKey==='function' && window.__lbSet!==P.__lbKey(); }catch(e){ return false; } };
  __every(()=>{ try{ const d=DB.st; if(!DB.on||!d||d.annAdv||d.over) return; if(d.round!==0||d.i!==0||(d.list[0]&&(d.list[0].sw|0)>0)){ d.annAdv=1; return; }
    const pb=document.querySelector('.playball'), busy=window.__paused || (window.__annQuiet && window.__annQuiet()) /* still loading: the line would be dropped, and it is said only once now */ || document.querySelector('#teamPick.home') || (pb && pb.offsetParent!==null) || (window.__lbTalk && window.__lbTalk()) || (window.speechSynthesis && speechSynthesis.speaking) || (window.__BR && ((window.__BR.busy && window.__BR.busy()) || (window.__BR.deaf && window.__BR.deaf()))) || window.__lbHold || lbStale();   /* oneVoice 12-18: wait for the lobby's Brodie; fix 12-18: in a lobby turn wait until the lobby has handed over THIS turn's cut line */
    if(busy){ seen=0; return; } if(++seen<3) return; d.annAdv=1; try{ dbSave(); }catch(e){}
    const a=window.__dbAdv(d), adv=a&&/winner of each matchup moves on/.test(a.say)&&!evOnce('sbAdvSaid_')?'':a?a.say:'',   /* advonce 2027-01-01 (DW: "we already heard it"): once per event; "The top 8 make round two" changes every round and stays */
      t=[window.__dbBallSay(), adv].filter(Boolean).join(' '); if(t) ANN.say(t,false); }catch(e){ console.error('advline',e); } },500); }   /* said once when a new derby starts */
if(window.__homeHold) showHome('load');
})();

}catch(e){ console.error("[js/home-screen.js #49]",e); }
/* ==== derbyonly2 2026-12-17 (DW: a player got into a full Resmondo vs Dan Smith game): while the launch is derby-only, players never reach the game's
   home screen (New game, "Play a game" on the derby end card, Menu > Home screen). The lobby's game closes instead; a page opened by itself goes to the lobby. ==== */
try{ (function(){ var own=false; try{ own=localStorage.getItem('sbOwner')==='1' || location.pathname.indexOf('/phonetest/')>=0; }catch(e){} if(own) return;
  window.__derbyOnly=true;
  function out(){ try{ var c=window.parent&&window.parent!==window&&window.parent.document.getElementById('closeGame'); if(c){ c.click(); return; } }catch(e){} try{ location.replace(/\/phonetest\//.test(location.pathname)?'../lobby/':'lobby/'); }catch(e){} }
  var _h=showHome; showHome=function(){ out(); }; window.showHome=showHome; try{ pickTeams=function(){ out(); }; }catch(e){}
  setInterval(function(){ try{ ['dbGame','btnNewGame','btnHome'].forEach(function(id){ var e=document.getElementById(id); if(e && e.style.display!=='none') e.style.display='none'; }); }catch(e){} },500);
})(); }catch(e){ console.error('derbyonly2',e); }
