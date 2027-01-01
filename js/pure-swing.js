/* DW 2026-12-22: Perfect Swing (Hit Now and Perfect Swing events; moderators test it first). The check box is in the lobby's Hit Now window; an event gets it with "My Hitter" under How players get hitters.
   - Right swing for the strike (inside 7, middle 8, outside 9 for a righty; lefties mirrored) within 32 ms (39 until DW's change of 12-29) = always a home run; closer to 0 ms = farther.
     Every ms over 32 misses a home run by one more foot (33 ms = 1 ft short, 50 ms = 18 ft short). 51 to 70 ms = line drives, 71 and up = popups and grounders, any swing, toward the side of the swing and the timing (DW 12-29).
     Not played at Colt, Griffith or the Polo Grounds (lobby.js PNO). Papa Magoo's has the same rules as every field (DW 12-30: "Make papa magoos for perfect swing the same").
   - Wrong swing (one off) = a home run only within 10 ms. Bad swing (pull on an outside strike, push on an inside one) = never (DW 12-22 7:36 PM).
   - No wind. The hitter is the user's own (Build My Hitter, js/pure-hitter.js): height, weight and muscles are looks only.
   - Swings are counted here and kept in localStorage sbPureQ3; the lobby adds them to users/<uid>/timing/pure3 (DW 12-30: everyone starts at zero now that its events are open; the old counts stay in timing/pure and timing/pure2, not shown). They never go in the regular Hit Now totals. */
(function(){
  const ls=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, lset=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
  /* pureev 2026-12-22: also in a Perfect Swing event (the lobby sets sbPureEv = {build} for each turn). A watcher (watch=1) gets the hitter's own hitter, not the rules: the hits come recorded. */
  const HN=/[?&]evname=Hit(%20|\+)Now(&|$)/.test(location.search), WATCH=/[?&]watch=1/.test(location.search)&&!window.__bpWin; let EV=null; if(!HN&&/[?&]mp=1/.test(location.search)) try{ EV=JSON.parse(ls('sbPureEv')||'null'); }catch(e){}
  if(!window.__derbyOn || !(EV || (HN && ls('sbPracPure')==='1'))) return;
  let who='', build={}; try{ who=(JSON.parse(ls('sbDerbyPlayers')||'[]')[0])||''; build=(EV?EV.build:JSON.parse(ls('sbMyHitter')||'{}'))||{}; }catch(e){} if(!who) return;
  /* freshlook 2026-12-22 (DW asked): once, on DW's own next Perfect Swing load, every box goes back to its first-time spot and size, and Ball flight / Distance to their normal setting. Nobody else's screen is touched. */
  try{ if(who.trim().toLowerCase()==='dw' && !ls('sbFresh1222b')){ lset('sbFresh1222b','1'); for(const k of Object.keys(localStorage)) if(/^sbXY_|^sb[A-Za-z]*XY[LR]?$/.test(k) || ['sbPureMini','sbHudMin','sbSprMin','sbTrail','sbLiveDist'].includes(k)) localStorage.removeItem(k); if(TRAIL_ON) document.getElementById('btnTrail').click(); } }catch(e){}
  const WIN=32, WIN1=10, NEAR=50, LINER=70, MX=Math.ceil(WIN/3)*3, lefty=build.hand==='L';
  const P=window.__PURE={bat:String(build.bat||''), WIN, WIN1, log:[], cur:null, streak:0, best:0};

  /* ---- the user's own hitter ---- */
  const spot=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||0));   /* where he stands, from Build My Hitter (inches; LIM in js/pure-hitter.js). Looks only */
  const R=window.__RW.mine={name:who, lefty, stance:12, from:12, real:39, n:69, contact:45, side:-(2+spot(build.in,-6,6))/12, back:spot(build.bk,-30,12)/12, meta:[[0,0,1,1,0,0]]};   /* side = 2 inches closer to the plate (DW 12-29) */
  SPR.mine={stance:12, from:12, real:39, n:69, fps:30, sfps:12, load:200, contact:45};   /* = PureHitter.TIMING */
  HITTERS.mineR={sheet:'mine',hand:-1}; HITTERS.mineL={sheet:'mine',hand:1};
  { const s=document.getElementById('hitterSelect'); if(s) for(const v of ['mineR','mineL']) if(![...s.options].some(o=>o.value===v)) s.add(new Option('My Hitter',v)); }
  const ph=new Promise((ok,no)=>{ const s=document.createElement('script'), p='js/pure-hitter.js'; s.src=p+(window.__AV?window.__AV(p):''); s.onload=ok; s.onerror=()=>no(new Error('pure-hitter.js')); document.head.appendChild(s); });
  const LITE=typeof PHONE_LITE!=='undefined'&&PHONE_LITE||window.__XLITE;
  ph.then(()=>{ const d=PureHitter.spotOf(build.body); R.side-=d.in/12; R.back+=d.bk/12; }).catch(()=>{});   /* his body's regular spot */
  R.bake=function(){ const k=LITE?0.5:1; ph.then(()=>PureHitter.bake(build,{user:who.trim(), scale:k, dim:NIGHT?.86:1, maxW:LITE?2000:4000})).then(b=>{ R.meta=k===1?b.meta:b.meta.map(m=>m.map(v=>v/k)); const c=b.canvas; if(k!==1) c.__s=k; c.src='rw:mine:'+c.width; R.img=c; }).catch(e=>{ console.error('my hitter',e); setTimeout(()=>{ R.ld=0; },1500); }); };
  const inch=Math.round(+build.h||72), lb=Math.round(+build.lb||200), bt=lefty?'L':'R', A='Major', ab={}; ['Power','Line Drive','Gap and Go','Cut/Backspin','Pull/Push','Hit a Hole','Keep It In',"Batter's Eye",'Placement','On Base %','Range','Arm','Error %','Speed','Control','Deception','Experience'].forEach(k=>ab[k]=A);
  window.__GUESTS=(window.__GUESTS||[]).filter(g=>g.name!==who); window.__GUESTS.push({name:who, lefty, speed:75, power:85, eye:85, bat:85, pos:'EH', htIn:inch, wt:lb, grp:'My Hitter', prof:{team:'My Hitter','class':'',first:who.trim(),last:'',ht:Math.floor(inch/12)+"' "+inch%12+'"',wt:String(lb),prv:'',pos1:'',pos2:'',no:String(build.num||''),tourn:'',bats:bt,throws:bt}, abil:ab, teamName:'My Hitter', guest:true});

  /* ---- rules ---- */
  let ins=0, W=10.4/3;
  const loc=()=>ins>W?'I':ins<-W?'O':'M', FIT={I:'7',M:'8',O:'9'}, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const btn=()=>swingType==='power'?'8':swingType==='ppL'||swingType==='ppR'?(((swingType==='ppL'?-1:1)===HAND())?'7':'9'):'';   /* 7 = pull, 9 = push, whatever side he bats */
  const setPitch=res=>{ ins=-res.offsetIn*HAND(); W=(res.tolerance||10.4)/3; };
  P.verdict=(b,l)=>b?Math.abs('789'.indexOf(b)-'IMO'.indexOf(l)):1;   /* 0 right, 1 wrong, 2 bad */
  P.goes=(v,d)=>Math.abs(d)<=(v===0?WIN:v===1?WIN1:-1);   /* is it a home run? */
  const fly=b=>FIELD3D.quick(b.ev,b.la,b.spray,{spin:b.spin,cut:b.cut,hand:HAND(),knuckle:b.knuckle||0,carry:b.carry,seed:P.seed,gustT0:0,wMph:0,wDir:0});
  /* A pure swing's flight for d ms off with key b. Written as a generator so it can be worked out a little at a time (one try each step).
     The swing and the timing pick the direction (like the regular swings: pull and push to their side, early more to the pull side, late more the other way).
     At 0 ms it goes FAR; the farther off, the shorter, and at the last ms that counts (WIN) it just clears the fence in the direction it was hit (DW 12-22), at every field. */
  /* the ball matters for distance only (DW 12-22): 445 ft at 0 ms with the Stadium ball, more or less by the ball's own carry; a pure swing is a home run with any ball */
  const FAR=window.ballKind&&ballKind()==='b16'?296:445+Math.round(((((window.BALLS||{})[window.ballKind?ballKind():'']||{}).carry||1)-1)*430);   /* ball16 2026-12-28 (DW): nobody but Matusik clears 300 ft with the 16 inch ball */
  const near={};   /* the shortest home run in each direction (every 6 degrees), found once */
  function* solve(d,b,w0){ const H=HAND(), s0=w0!=null?w0:Math.round(clamp({'7':H*32,'8':0,'9':-H*32}[b]-H*d*(b==='8'?.3:.2)+gauss()*3,-43,43)), nk=clamp(Math.round(s0/6)*6,-42,42); let n0=0;
    if(w0==null){ if(!near[nk]) near[nk]=(yield* solve(WIN,b,nk)).dist||400; n0=near[nk]; }
    const want=n0+(Math.max(FAR,n0+25)-n0)*(1-Math.min(1,Math.abs(d)/WIN)), ev0=w0!=null?94:Math.round(98+(want-360)*.27);
    const o={spin:2,cut:0,knuckle:0,la:24+Math.round((w0!=null?1:Math.random()*2)+Math.min(6,Math.abs(d)*.3)),spray:s0,ev:ev0,dist:0}; let re=0, best=null;
    for(let i=0;i<(w0!=null?70:90);i++){ yield; const f=fly(o), out=f.hr&&!f.foul;
      if(w0!=null){ if(out){ best=Object.assign({},o,{dist:f.dist}); o.ev-=1; } else { if(best) break; o.ev+=4; if(o.ev>134&&re<4){ o.ev=100; o.spray=s0+[8,-8,16,-16][re++]*(s0>25?-1:1); } } continue; }   /* the shortest one that still goes out */
      if(out){ if(!best||Math.abs(f.dist-want)<Math.abs(best.dist-want)) best=Object.assign({},o,{dist:f.dist}); if(Math.abs(f.dist-want)<=8) break; if(f.dist>want){ const n=o.ev-Math.max(1,Math.round((f.dist-want)/4)); if(best.ev===n||best.low>=n) break; o.ev=n; best.low=n; } else o.ev+=Math.max(1,Math.round((want-f.dist)/4)); continue; }
      if(best) break;   /* any softer does not go out */
      if(re<3?o.ev>=ev0+8:o.ev>=132&&re<9){ o.ev=re<3?ev0:Math.max(ev0,104); if(re>2) o.la=Math.min(o.la,28); o.spray=Math.round(clamp(s0+[6,-6,11,-13,18,-20,27,-30,38][re]*(s0>25?-1:1),-43,43)); re++; }   /* a board, a pole or a very deep fence is in the way: aim more and more to the side instead of hitting it harder */
      else o.ev+=re<3?4:5; }
    return best||o; }
  /* near 2026-12-29 (DW: "every ms over 32 it misses a homer by a foot"): the softest version of a just-clearing home run in this direction (c = the carry where it stops going out) and how many feet of
     distance one unit of carry is worth. A miss by N feet is then the same ball with N feet less carry, so nothing has to be worked out at contact */
  const land=b=>{ const g=FIELD3D.simulate(b.ev,b.la,b.spray,true,0,0,{spin:b.spin,cut:b.cut,hand:HAND(),knuckle:0,carry:b.carry,seed:P.seed,gustT0:0}); return g&&g.landed?g.landed.dist:0; };
  function* edge(d,b){ const o=Object.assign({},yield* solve(d,b)), go=c=>{ const f=fly(Object.assign({},o,{carry:c})); return f.hr&&!f.foul; }; let hi=1, lo=.98; yield; if(!go(1)) return null;
    for(let i=0;i<8&&go(lo);i++){ hi=lo; lo-=.02; yield; } for(let i=0;i<9;i++){ const m=(lo+hi)/2; if(go(m)) hi=m; else lo=m; yield; }
    o.c=lo; const a=land(Object.assign({},o,{carry:lo})); yield; const z=land(Object.assign({},o,{carry:lo-.04})); o.ft=(a-z)/.04; return o.ft>100?o:null; }
  const run=g=>{ let x; do x=g.next(); while(!x.done); return x.value; };
  P.make=(r,d,b)=>Object.assign({},r,{mishit:null},run(solve(d,b)));
  /* worked out ahead, up to 3 ms of work every 30 ms (one step at least; 2026-12-30, before that always one step, so many were not ready in the first swings) while nothing is moving (before the pitch), so contact itself costs nothing:
     one for each swing key and each 3 ms of timing; a used one is worked out again */
  P.T={}; const slot=d=>Math.max(-MX,Math.min(MX,Math.round(d/3)*3)), SL=[]; for(let d=0;d<=MX;d+=3) for(const b of ['7','8','9']){ SL.push(b+d); if(d) SL.push(b+(-d)); }
  const mslot=d=>Math.sign(d)*(Math.abs(d)<=38?35:Math.abs(d)<=44?41:47); for(const d of [35,-35,41,-41,47,-47]) for(const b of ['7','8','9']) SL.push('m'+b+d);
  let job=null; P.ahead=function(){ const t=performance.now(); while(P.step() && performance.now()-t<3); };
  P.step=function(){ if(S.pitchInFlight||S.playing||batterMode==='swing') return; const sd=P.seed;
    if(!job){ const k=SL.find(k=>!P.T[k]); if(!k) return; job={k,seed:(Math.random()*4294967296)>>>0,g:k[0]==='m'?edge(+k.slice(2),k[1]):solve(+k.slice(1),k[0])}; }
    P.seed=job.seed; const x=job.g.next(); P.seed=sd; if(x.done){ const v=x.value; if(v) P.T[job.k]={seed:job.seed,ev:v.ev,la:v.la,spray:v.spray,c:v.c,ft:v.ft}; job=null; } return true; };
  P.hr=function(r,d,b){ let k=b+slot(d); if(!P.T[k]){ const n=Object.keys(P.T).filter(q=>q[0]===b).sort((x,y)=>Math.abs(x.slice(1)-d)-Math.abs(y.slice(1)-d))[0]; if(!n||Math.abs(n.slice(1)-d)>9) return P.make(r,d,b); k=n; }
    const t=P.T[k]; delete P.T[k]; P.seed=t.seed; return Object.assign({},r,{mishit:null,knuckle:0,cut:0,spin:2,ev:t.ev,la:t.la,spray:t.spray}); };
  /* right swing, 33 to 50 ms: out by one foot for every ms over 32 */
  P.miss=function(r,d,b){ const k='m'+b+mslot(d), n=Math.abs(d)-WIN; let t=P.T[k]; if(t) delete P.T[k]; else { const v=run(edge(d,b)); if(!v) return P.stay(r); t=Object.assign(v,{seed:P.seed}); } P.seed=t.seed;
    const o=Object.assign({},r,{mishit:null,knuckle:0,cut:0,spin:2,ev:t.ev,la:t.la,spray:t.spray,carry:t.c-n/t.ft}); for(let i=0;i<8&&fly(o).hr;i++) o.carry-=.004; return o; };
  /* 51 ms and more, any swing: a line drive up to 70 ms, then a popup or a grounder. The swing picks the side, every ms early pulls it more, every ms late pushes it more */
  P.weak=function(r,d,b){ const H=HAND(), a=Math.abs(d), R=(x,y)=>x+Math.random()*(y-x), o=Object.assign({},r,{mishit:null,knuckle:0,cut:0,spin:0,carry:1,spray:Math.round(clamp({'7':H*26,'8':0,'9':-H*26}[b]-H*d*.25+gauss()*4,-43,43))});
    const fair=o=>{ for(let i=0;i<8&&fly(o).foul;i++) o.spray-=Math.sign(o.spray)*3; return o; };
    if(a<=LINER){ o.la=Math.round(R(8,16)); o.ev=Math.round(R(84,102)); return P.stay(fair(o)); }
    if(Math.random()<.5){ o.la=Math.round(R(54,68)); o.ev=Math.round(R(62,80)); return P.stay(fair(o)); } o.la=Math.round(R(-7,2)); o.ev=Math.round(R(58,80)); return fair(o); };
  P.stay=function(r){ const o=Object.assign({},r); if(Math.abs(o.spray)>45||o.la<5||o.ev<75) return o; for(let i=0;i<14;i++){ if(!fly(o).hr) return o; if(i<8) o.ev-=3; else o.la=Math.max(4,o.la-5); } o.la=4; return o; };
  const rec=()=>{ const c=window.__rpCur&&window.__rpCur(); return c&&c.ball===ball?c:null; };   /* what the people watching get to see: the hit as decided here, not the one before */
  const install=()=>{
    const bb0=battedBall; battedBall=function(res,dMs){ setPitch(res); const r=bb0.apply(this,arguments); try{ const t=window.__lastTiming, d=Math.round(t.d), b=btn(); P.seed=(Math.random()*4294967296)>>>0; if(!window.FIELD3D||!FIELD3D.quick) return r;
        const v=P.verdict(b,loc()), pure=!!b&&P.goes(v,d), ad=Math.abs(d), o=pure?P.hr(r,d,b):!b?P.stay(r):ad>NEAR?P.weak(r,d,b):v===0?P.miss(r,d,b):P.stay(r); P.armed=true; if(pure) t.lbl=GD(v,ad)+(v?' timing':' swing'); else if(/fouled/.test(t.lbl)&&Math.abs(o.spray)<=45) t.lbl=''; if(P.cur){ P.cur.p=pure?1:0; if(Math.abs(o.spray)>45) P.cur.r='F'; air(P.cur); } const rc=rec(); if(rc) rc.bb=JSON.parse(JSON.stringify(o)); return o; }catch(e){ console.warn('pure',e); return r; } };
    const h0=FIELD3D.hit; FIELD3D.hit=function(ev,la,spray,opts){ if(P.armed && !(opts&&opts.__rs)){ P.armed=false; const L=window.__RPLOG, q=L&&L[L.length-1]; if(q&&q.ho&&q.bb&&q.bb.ev===ev) Object.assign(q.ho,{seed:P.seed,gustT0:0,wMph:0,wDir:0}); return h0.call(this,ev,la,spray,Object.assign({},opts,{seed:P.seed,gustT0:0,wMph:0,wDir:0})); } return h0.apply(this,arguments); };
    const sk0=swingKey; swingKey=function(t){ if(t==='cut'||t==='gap') return; return sk0.apply(this,arguments); };   /* only 7, 8 and 9 */
    const st=document.createElement('style'); st.textContent='[data-s="cut"],[data-s="gap"],#touch .kg button[data-key="4"],#touch .kg button[data-key="5"]{display:none!important}'; document.head.appendChild(st);
    const hide=()=>document.querySelectorAll('#touch button[data-key="4"],#touch button[data-key="5"]').forEach(b=>{ if(/^(Cut|Gap)/.test(b.textContent.trim())) b.style.setProperty('display','none','important'); }); hide(); setInterval(hide,700);
    for(const k of ['__tmQ','__tmB']){ const a=[]; a.push=()=>0; window[k]=a; }
    const tr0=window.__tmRecord; window.__tmRecord=function(d,res,reason,b){ setPitch(res); P.cur=null; const r=tr0.apply(this,arguments); try{ if(b&&b.__wu) return r; let dT=d+ins*((window.__SPR||{}).loc??4); if(window.__keyPerfect) dT-=window.__keyPerfect(dT);
        const k=btn(), l=loc(); add({k, d:Math.round(dT), l, pk:res.peakHeight, ht:HTM(res.peakHeight), st:!!res.isStrike, v:P.verdict(k,l), r:reason?'X':'N', ft:0, hd:me().hd|0}); if(reason) done(P.cur); }catch(e){ console.warn('pure log',e); } return r; };
    const to0=window.__tmOut; window.__tmOut=function(hr){ const c=P.cur; try{ if(c&&!c.fin){ if(hr){ c.r='H'; c.ft=Math.max(0,(me().hd|0)-c.hd)||(window.__lastFl&&window.__flDist?window.__flDist(window.__lastFl):0); } done(c); } }catch(e){} return to0.apply(this,arguments); };
    card(); if(window.__mySwBox) window.__mySwBox(SW,{log:'sbPureLog',win:WIN,extra}); setInterval(()=>{ try{ P.ahead(); }catch(e){} },30);
    if(window.__BR&&__BR.addKeys){ __BR.addKeys(CLIPS); setTimeout(()=>__BR.preload(CLIPS),2500); } };
  const me=()=>{ try{ const s=__DB.st; return s.list[s.i|0]||s.list[0]||{}; }catch(e){ return {}; } };
  const add=c=>{ P.cur=c; P.log.push(c); };

  /* ---- counting ---- */
  const RG=P.RANGES=[['k',5,'0 to 5'],['l',10,'6 to 10'],['b',20,'11 to 20'],['g',32,'21 to 32'],['h',50,'33 to 50'],['i',70,'51 to 70'],['j',1e9,'over 70']]   /* a was 0 to 10 in one until 12-29 10 PM (DW: table of 0 to 5, 6 to 10, 11 to 32, 33 and above). c to f were the ranges before 12-29 (21-39, 40-50, 51-75, over 75); kept in the saved counts */, rg=d=>RG.find(r=>Math.abs(d)<=r[1])[0];
  function done(c){ if(c.fin) return; c.fin=1; const h=c.r==='H'; P.streak=h?P.streak+1:0; P.best=Math.max(P.best,P.streak);
    try{ const q=JSON.parse(ls('sbPureQ3')||'{}'), a=(k,n)=>{ q[k]=(q[k]||0)+n; }, d=Math.min(400,Math.abs(c.d)); a('n',1); a('ms',d); a('v'+c.v,1); a('r_'+rg(c.d)+'/n',1); a('rv_'+rg(c.d)+c.v+'/n',1); a('z_'+c.l+'/n',1); if(c.d<0) a('early',1); else if(c.d>0) a('late',1); if(h){ a('h',1); a('ft',c.ft|0); a('r_'+rg(c.d)+'/h',1); a('rv_'+rg(c.d)+c.v+'/h',1); a('z_'+c.l+'/h',1); }
      q.best=Math.max(q.best||0,P.best); q.long=Math.max(q.long||0,c.ft|0); lset('sbPureQ3',JSON.stringify(q)); }catch(e){}
    SW.log.push(swing(c)); box(); say(c); }
  /* why it wasn't a home run, in words (the box) and Brodie's voice */
  const LN={I:'inside',M:'middle',O:'outside'}, KN={'7':'Pull power','8':'Middle power','9':'Push power'};
  /* DW 2026-12-29 10:06 PM ET, the same words in both modes: perfect 0-5, great 6-10, good 11-32, average 33-45, ok 46-90, missed 91 and up (before that an 8 ms swing said "perfect swing") */
  const GD=(v,a)=>a<=5?'perfect':a<=10?'great':a<=32?'good':a<=45?'average':a<=90?'ok':'missed';
  const GT=(v,a)=>a<=5?'Perfect timing (0 to 5 ms)':a<=10?'Great timing (6 to 10 ms)':a<=32?'Good timing (11 to 32 ms)':a<=45?'Average timing (33 to 45 ms)':a<=90?'Ok timing (46 to 90 ms)':'Missed (91 ms and up)';
  const HL=c=>{ const a=Math.abs(c.d), g=GD(c.v,a).toUpperCase(); return c.v?['WRONG SWING','BAD SWING'][c.v-1]+(a<=10?', '+g+' TIMING'+(c.p?'!':''):''):a<=32?g+' SWING!':'RIGHT SWING, '+(a<=90?g+' TIMING':g); };
  P.grade=GD; P.head=HL;
  /* which of Brodie's lines: only for swings that are not home runs. "Good timing, but ..." only when the timing word is good or better */
  P.why=c=>{ const a=Math.abs(c.d), t=c.d<0?'e':'l'; return !c.v?(a<=WIN?'p':a<=NEAR?'j'+t:t):a<=32?'w'+c.l:'b'+t; };
  const CLIPS=['pure_je','pure_jl','pure_e','pure_l','pure_wI','pure_wM','pure_wO','pure_be','pure_bl'];
  /* Brodie. inair 2026-12-29 (DW: "say if its the right wrong bad swing etc as the ball is in the air not after"): right at contact, as soon as he has nothing else to say; a home run has his home run call.
     No "three perfect swings in a row" any more: his own "three in a row" already says it (DW 12-29: "that is too much talking") */
  function say(c,fly){ const B=window.__BR; if(!B||!B.active||!B.active()||c.said||c.p||c.r==='H') return; const k='pure_'+P.why(c), t0=performance.now(); if(k==='pure_p') return; c.said=1;
    const go=()=>{ try{ if(!B.buf[k]) return; if(B.busy()){ if(fly&&!c.fin&&performance.now()-t0<2500) setTimeout(go,100); return; } B.play([k]); P.said=(P.said||[]).concat([[k,Math.round(performance.now()-t0),!!c.fin]]); }catch(e){} }; setTimeout(go,150); }
  /* the same on the picture while the ball flies, under the distance counter: in the 3D park's own layer, so it goes away with it */
  let ae=null, ak=0;
  function air(c){ try{ if(!c) return; if(window.__phClean&&window.__phClean.big()){ if(!c.p) say(c,1); return; }   /* a phone held tall: the ms box under the picture says it in big letters while the ball flies */ if(!ae){ const h=document.getElementById('field3d'), R=(h&&h.shadowRoot)||null, st=document.createElement('style'); st.textContent="#pureAir{position:fixed;left:50%;top:calc(7% + 134px);transform:translateX(-50%);z-index:8998;pointer-events:none;display:none;text-align:center;white-space:nowrap;padding:5px 18px 7px;border-radius:10px;background:rgba(5,8,14,.62);color:#fff;font:700 clamp(12px,1.35vw,19px)/1.25 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.03em}#pureAir b{display:block;font-size:1.9em;line-height:1.05}@media (max-height:500px){#pureAir{top:auto;bottom:10px;padding:3px 12px 4px}}"; (R||document.head).appendChild(st); ae=document.createElement('div'); ae.id='pureAir'; (R||document.body).appendChild(ae); }
      const a=Math.abs(c.d), ms=a?a+' ms '+(c.d<0?'early':'late'):'0 ms, perfect', T=[HL(c),c.p?'#6dff8a':['#ffd13a','#ffd13a','#ff6b5e'][c.v]];
      ae.innerHTML='<b style="color:'+T[1]+'">'+T[0]+'</b>'+ms+' \u00b7 '+KN[c.k||'8']+' on '+(c.l==='M'?'a middle':'an '+LN[c.l])+' pitch'+(c.v&&!c.p?'<br>It wanted '+KN[FIT[c.l]].toLowerCase():''); ae.style.left=ae.style.top=ae.style.bottom=''; ae.style.display='block';
      /* DW 2026-12-29: "should not be in the middle, it should be on the opposite side of the info": across from the ms box, level with it (phones: the ms box goes lower left while the ball flies, so this goes lower right, above HR / PTS / PITCHES) */
      const ct=document.getElementById('ctBox'), q=ct&&ct.getBoundingClientRect(), z=ae.getBoundingClientRect(), W=innerWidth, ph=innerHeight<=500, ok=q&&q.width>0, right=ph?false:ok?(q.left+q.right)/2>W/2:HAND()>0, m=Math.max(10,Math.min(ok&&!ph?(right?W-q.right:q.left):W*.08,W*.1));
      const X=right?m:W-m-z.width, Y=Math.max(8,Math.min(innerHeight-z.height-8,ph?innerHeight-54-z.height:!ok?innerHeight*.45:(q.top+q.bottom-z.height)/2)), k=z.width/(ae.offsetWidth||z.width)||1;
      ae.style.bottom='auto'; ae.style.left=X+'px'; ae.style.top=Y+'px'; const g=ae.getBoundingClientRect(); ae.style.left=(X+(X-g.left)/k)+'px'; ae.style.top=(Y+(Y-g.top)/k)+'px';   /* phones: the park's layer has its own corner and scale */
      clearTimeout(ak); ak=setTimeout(()=>{ ae.style.display='none'; },12000); if(!c.p) say(c,1); }catch(e){ console.warn('pure air',e); } }

  /* the ms box says the same things in the same words as in the regular derby (js/new-swing.js); a right swing that just misses also says by how much */
  const HGT={L:'Flat',M:'Medium',H:'High'}, HTM=p=>p<8?'L':p>9?'H':'M', VT=[['RIGHT SWING','#6dff8a'],['WRONG SWING','#ffd13a'],['BAD SWING','#ff6b5e']];
  function card(){ const ct=document.getElementById('ctBox'); if(!ct) return void setTimeout(card,300); const put=()=>{ const c=P.cur; if(!c||!c.k||ct.querySelector('.nsw')||!ct.querySelector('.m')) return; const a=Math.abs(c.d), v=VT[c.v], e=document.createElement('div'), l=t=>{ const n=document.createElement('div'); n.className='l'; n.textContent=t; e.appendChild(n); };
      e.className='nsw'; e.style.cssText='font-size:22px;line-height:1.1;margin-top:3px;color:'+v[1]; e.textContent=c.v||!c.p?v[0]:HL(c); l((window.__swList?window.__swList.btn(swing(c)):c.k)+' on '+(c.l==='M'?'a ':'an ')+LN[c.l]+(c.st?' strike':' pitch')); l(HGT[c.ht]+(c.st?' strike':' pitch')+' ('+c.pk.toFixed(1)+' ft)');
      const g=ct.querySelector('.l'), m=ct.querySelector('.m'); if(g&&!/miss/i.test(g.textContent)) g.style.whiteSpace='pre-line', g.textContent=GT(c.v,a)+(c.r==='F'?', foul':!c.v&&a>WIN&&a<=NEAR?'\n'+(a-WIN)+' ft short':''); m.style.color=a<=10?'#9fe39f':a<=32?'#ffd54a':'#ff6b6b'; m.textContent=a+' ms'+(c.d<0?' early':c.d>0?' late':''); ct.appendChild(e); };
    new MutationObserver(put).observe(ct,{childList:true}); }

  /* DW 2026-12-29 ("change this to this for perfect swing"): the same MY SWINGS box as the regular derby (js/new-swing.js __mySwBox), under the ms box. What only this mode has
     (home run % in every ms range for right, wrong and bad swings, by pitch spot, homers in a row, the longest) is at the top of its "See all" */
  const SW=P.sw={log:[],str:()=>window.__swList?window.__swList.str(SW.log):''};
  const swing=c=>({k:c.k,h:HAND()>0?'L':'R',l:c.l,d:c.d,p:c.pk,ht:c.ht,st:c.st,v:c.v,r:c.r,pf:!c.v&&Math.abs(c.d)<=5?1:0,ft:c.ft|0});
  function extra(){ const L=SW.log, C=['#6dff8a','#ffd13a','#ff8a80'], H=q=>q.filter(e=>e.r==='H').length, cell=q=>q.length?Math.round(100*H(q)/q.length)+'% <span style="color:#a9b8c8;font-weight:500;font-size:12px">('+H(q)+' of '+q.length+')</span>':'-', td='padding:3px 6px;border-top:1px solid rgba(255,255,255,.13);font-weight:700;';
    const tb=(head,rows)=>'<table style="width:100%;border-collapse:collapse;font-size:14px;margin:0 0 8px;font-variant-numeric:tabular-nums"><tr>'+head.map((t,i)=>'<th style="padding:3px 6px;text-align:left;font-size:12px;color:'+(i?C[i-1]:'#a9b8c8')+'">'+t+'</th>').join('')+'</tr>'+rows.map(r=>'<tr><td style="'+td+'">'+r[0]+'</td>'+[0,1,2].map(i=>'<td style="'+td+'color:'+C[i]+'">'+cell(L.filter(e=>e.v===i&&r[1](e)))+'</td>').join('')+'</tr>').join('')+'</table>';
    const far=Math.max(0,...L.map(e=>e.r==='H'?e.ft|0:0));
    return '<div title="Perfect Swing home runs in a row now, your best run, and your longest home run" style="margin:0 0 6px">Homers in a row: <b>'+P.streak+'</b> (best '+P.best+')'+(far?' \u00b7 Longest: <b>'+far+' ft</b>':'')+'</div><div title="Home run % by how many ms off you were and by pitch spot, for right, wrong and bad swings">'
      +tb(['Home run %','Right','Wrong','Bad'],[['0-5 ms',5],['6-10 ms',10],['11-'+WIN+' ms',WIN],[(WIN+1)+'-50 ms',50],['51+ ms',1e9]].map((r,i,A)=>[r[0],e=>Math.abs(e.d)<=r[1]&&(!i||Math.abs(e.d)>A[i-1][1])]).concat([['Inside','I'],['Middle','M'],['Outside','O']].map(r=>[r[0],e=>e.l===r[1]])))+'</div>'; }
  const box=()=>{ if(SW.box) SW.box(); };
  P.box=box;

  (function wait(){ if(document.readyState==='complete' && window.FIELD3D && FIELD3D.quick && window.__tmRecord && window.__tmOut && typeof __DB!=='undefined' && __DB) return void setTimeout(()=>{ try{ if(!WATCH) install(); P.on=true; }catch(e){ console.error('pure install',e); } },80); setTimeout(wait,100); })();
})();
