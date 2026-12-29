/* DW 2026-12-22: Perfect Swing (Hit Now and Perfect Swing events; moderators test it first). The check box is in the lobby's Hit Now window; an event gets it with "My Hitter" under How players get hitters.
   - Right swing for the strike (inside 7, middle 8, outside 9 for a righty; lefties mirrored) within 32 ms (39 until DW's change of 12-29) = always a home run; closer to 0 ms = farther.
     Every ms over 32 misses a home run by one more foot (33 ms = 1 ft short, 50 ms = 18 ft short). 51 to 70 ms = line drives, 71 and up = popups and grounders, any swing, toward the side of the swing and the timing (DW 12-29).
     Not played at Colt, Griffith or the Polo Grounds (lobby.js PNO). Papa Magoo's keeps the rules from before 12-29 (DW: "Always leave out pap magoos").
   - Wrong swing (one off) = a home run only within 10 ms. Bad swing (pull on an outside strike, push on an inside one) = never (DW 12-22 7:36 PM).
   - No wind. The hitter is the user's own (Build My Hitter, js/pure-hitter.js): height, weight and muscles are looks only.
   - Swings are counted here and kept in localStorage sbPureQ2; the lobby adds them to users/<uid>/timing/pure2 (DW 12-22 7:42 PM: everyone starts over with the new home run rule; the old counts stay in timing/pure, not shown). They never go in the regular Hit Now totals. */
(function(){
  const ls=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, lset=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
  /* pureev 2026-12-22: also in a Perfect Swing event (the lobby sets sbPureEv = {build} for each turn). A watcher (watch=1) gets the hitter's own hitter, not the rules: the hits come recorded. */
  const HN=/[?&]evname=Hit(%20|\+)Now(&|$)/.test(location.search), WATCH=/[?&]watch=1/.test(location.search); let EV=null; if(!HN&&/[?&]mp=1/.test(location.search)) try{ EV=JSON.parse(ls('sbPureEv')||'null'); }catch(e){}
  if(!window.__derbyOn || !(EV || (HN && ls('sbPracPure')==='1'))) return;
  let who='', build={}; try{ who=(JSON.parse(ls('sbDerbyPlayers')||'[]')[0])||''; build=(EV?EV.build:JSON.parse(ls('sbMyHitter')||'{}'))||{}; }catch(e){} if(!who) return;
  /* freshlook 2026-12-22 (DW asked): once, on DW's own next Perfect Swing load, every box goes back to its first-time spot and size, and Ball flight / Distance to their normal setting. Nobody else's screen is touched. */
  try{ if(who.trim().toLowerCase()==='dw' && !ls('sbFresh1222b')){ lset('sbFresh1222b','1'); for(const k of Object.keys(localStorage)) if(/^sbXY_|^sb[A-Za-z]*XY[LR]?$/.test(k) || ['sbPureMini','sbHudMin','sbSprMin','sbTrail','sbLiveDist'].includes(k)) localStorage.removeItem(k); if(TRAIL_ON) document.getElementById('btnTrail').click(); } }catch(e){}
  const PAP=/^pap/.test(window.__parkId||PARK_ID), WIN=PAP?39:32, WIN1=10, NEAR=50, LINER=70, MX=Math.ceil(WIN/3)*3, lefty=build.hand==='L';
  const P=window.__PURE={bat:String(build.bat||''), WIN, WIN1, log:[], cur:null, streak:0, best:0};

  /* ---- the user's own hitter ---- */
  const R=window.__RW.mine={name:who, lefty, stance:12, from:12, real:39, n:69, contact:45, side:-2/12, meta:[[0,0,1,1,0,0]]};   /* side = 2 inches closer to the plate (DW 12-29) */
  SPR.mine={stance:12, from:12, real:39, n:69, fps:30, sfps:12, load:200, contact:45};   /* = PureHitter.TIMING */
  HITTERS.mineR={sheet:'mine',hand:-1}; HITTERS.mineL={sheet:'mine',hand:1};
  { const s=document.getElementById('hitterSelect'); if(s) for(const v of ['mineR','mineL']) if(![...s.options].some(o=>o.value===v)) s.add(new Option('My Hitter',v)); }
  const ph=new Promise((ok,no)=>{ const s=document.createElement('script'), p='js/pure-hitter.js'; s.src=p+(window.__AV?window.__AV(p):''); s.onload=ok; s.onerror=()=>no(new Error('pure-hitter.js')); document.head.appendChild(s); });
  const LITE=typeof PHONE_LITE!=='undefined'&&PHONE_LITE||window.__XLITE;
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
    const o={spin:2,cut:0,knuckle:0,la:24+Math.round((w0!=null?1:Math.random()*2)+Math.min(PAP?99:6,Math.abs(d)*.3)),spray:s0,ev:ev0,dist:0}; let re=0, best=null;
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
  /* worked out ahead, one step every 30 ms while nothing is moving (before the pitch), so contact itself costs nothing:
     one for each swing key and each 3 ms of timing; a used one is worked out again */
  P.T={}; const slot=d=>Math.max(-MX,Math.min(MX,Math.round(d/3)*3)), SL=[]; for(let d=0;d<=MX;d+=3) for(const b of ['7','8','9']){ SL.push(b+d); if(d) SL.push(b+(-d)); }
  const mslot=d=>Math.sign(d)*(Math.abs(d)<=38?35:Math.abs(d)<=44?41:47); if(!PAP) for(const d of [35,-35,41,-41,47,-47]) for(const b of ['7','8','9']) SL.push('m'+b+d);
  let job=null; P.ahead=function(){ if(S.pitchInFlight||S.playing||batterMode==='swing') return; const sd=P.seed;
    if(!job){ const k=SL.find(k=>!P.T[k]); if(!k) return; job={k,seed:(Math.random()*4294967296)>>>0,g:k[0]==='m'?edge(+k.slice(2),k[1]):solve(+k.slice(1),k[0])}; }
    P.seed=job.seed; const x=job.g.next(); P.seed=sd; if(x.done){ const v=x.value; if(v) P.T[job.k]={seed:job.seed,ev:v.ev,la:v.la,spray:v.spray,c:v.c,ft:v.ft}; job=null; } };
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
        const v=P.verdict(b,loc()), pure=!!b&&P.goes(v,d), ad=Math.abs(d), o=pure?P.hr(r,d,b):PAP||!b?P.stay(r):ad>NEAR?P.weak(r,d,b):v===0?P.miss(r,d,b):P.stay(r); P.armed=true; if(pure) t.lbl=v?'right on time':'perfect swing'; else if(/fouled/.test(t.lbl)&&Math.abs(o.spray)<=45) t.lbl=''; if(P.cur){ P.cur.p=pure?1:0; if(Math.abs(o.spray)>45) P.cur.r='F'; air(P.cur); } const rc=rec(); if(rc) rc.bb=JSON.parse(JSON.stringify(o)); return o; }catch(e){ console.warn('pure',e); return r; } };
    const h0=FIELD3D.hit; FIELD3D.hit=function(ev,la,spray,opts){ if(P.armed && !(opts&&opts.__rs)){ P.armed=false; const L=window.__RPLOG, q=L&&L[L.length-1]; if(q&&q.ho&&q.bb&&q.bb.ev===ev) Object.assign(q.ho,{seed:P.seed,gustT0:0,wMph:0,wDir:0}); return h0.call(this,ev,la,spray,Object.assign({},opts,{seed:P.seed,gustT0:0,wMph:0,wDir:0})); } return h0.apply(this,arguments); };
    const sk0=swingKey; swingKey=function(t){ if(t==='cut'||t==='gap') return; return sk0.apply(this,arguments); };   /* only 7, 8 and 9 */
    const st=document.createElement('style'); st.textContent='[data-s="cut"],[data-s="gap"],#touch .kg button[data-key="4"],#touch .kg button[data-key="5"]{display:none!important}'; document.head.appendChild(st);
    const hide=()=>document.querySelectorAll('#touch button[data-key="4"],#touch button[data-key="5"]').forEach(b=>{ if(/^(Cut|Gap)/.test(b.textContent.trim())) b.style.setProperty('display','none','important'); }); hide(); setInterval(hide,700);
    for(const k of ['__tmQ','__tmB']){ const a=[]; a.push=()=>0; window[k]=a; }
    const tr0=window.__tmRecord; window.__tmRecord=function(d,res,reason,b){ setPitch(res); P.cur=null; const r=tr0.apply(this,arguments); try{ if(b&&b.__wu) return r; let dT=d+ins*((window.__SPR||{}).loc??4); if(window.__keyPerfect) dT-=window.__keyPerfect(dT);
        const k=btn(), l=loc(); add({k, d:Math.round(dT), l, v:P.verdict(k,l), r:reason?'X':'N', ft:0, hd:me().hd|0}); if(reason) done(P.cur); }catch(e){ console.warn('pure log',e); } return r; };
    const to0=window.__tmOut; window.__tmOut=function(hr){ const c=P.cur; try{ if(c&&!c.fin){ if(hr){ c.r='H'; c.ft=Math.max(0,(me().hd|0)-c.hd)||(window.__lastFl&&window.__flDist?window.__flDist(window.__lastFl):0); } done(c); } }catch(e){} return to0.apply(this,arguments); };
    card(); box(); if(window.__msCard) window.__msCard(box,()=>{ last=''; }); setInterval(()=>{ try{ P.ahead(); }catch(e){} },30);
    if(window.__BR&&__BR.addKeys){ __BR.addKeys(CLIPS); setTimeout(()=>__BR.preload(CLIPS),2500); } };
  const me=()=>{ try{ const s=__DB.st; return s.list[s.i|0]||s.list[0]||{}; }catch(e){ return {}; } };
  const add=c=>{ P.cur=c; P.log.push(c); };

  /* ---- counting ---- */
  const RG=P.RANGES=[['a',10,'0 to 10'],['b',20,'11 to 20'],['g',32,'21 to 32'],['h',50,'33 to 50'],['i',70,'51 to 70'],['j',1e9,'over 70']]   /* c to f were the ranges before 12-29 (21-39, 40-50, 51-75, over 75); kept in the saved counts */, rg=d=>RG.find(r=>Math.abs(d)<=r[1])[0];
  function done(c){ if(c.fin) return; c.fin=1; const h=c.r==='H'; P.streak=h?P.streak+1:0; P.best=Math.max(P.best,P.streak);
    try{ const q=JSON.parse(ls('sbPureQ2')||'{}'), a=(k,n)=>{ q[k]=(q[k]||0)+n; }, d=Math.min(400,Math.abs(c.d)); a('n',1); a('ms',d); a('v'+c.v,1); a('r_'+rg(c.d)+'/n',1); a('rv_'+rg(c.d)+c.v+'/n',1); a('z_'+c.l+'/n',1); if(c.d<0) a('early',1); else if(c.d>0) a('late',1); if(h){ a('h',1); a('ft',c.ft|0); a('r_'+rg(c.d)+'/h',1); a('rv_'+rg(c.d)+c.v+'/h',1); a('z_'+c.l+'/h',1); }
      q.best=Math.max(q.best||0,P.best); q.long=Math.max(q.long||0,c.ft|0); lset('sbPureQ2',JSON.stringify(q)); }catch(e){}
    box(); say(c); }
  /* why it wasn't a home run, in words (the box) and Brodie's voice */
  const LN={I:'inside',M:'middle',O:'outside'}, KN={'7':'Pull power','8':'Middle power','9':'Push power'};
  P.why=c=>{ const a=Math.abs(c.d), t=c.d<0?'early':'late', ok=a<=WIN; if(!c.v) return ok?['PERFECT SWING!','#6dff8a','p']:a<=NEAR?[PAP?'Right swing, just '+t+'!':'Right swing, '+(a-WIN)+' ft short!','#ffd13a','j'+t[0]]:['Right swing, too '+t,'#ffd13a',t[0]];
    if(c.v===1&&a<=WIN1) return ['Wrong swing, but right on time!','#6dff8a','w'+c.l];   /* a home run anyway */
    if(c.v===1&&ok) return ['Wrong swing, needs '+WIN1+' ms or less','#ffd13a','w'+c.l];
    return ok?['On time, '+(c.v>1?'bad':'wrong')+' swing',c.v>1?'#ff6b5e':'#ffd13a','w'+c.l]:[(c.v>1?'Bad':'Wrong')+' swing and '+t,'#ff6b5e','b'+t[0]]; };
  const CLIPS=['pure_je','pure_jl','pure_e','pure_l','pure_wI','pure_wM','pure_wO','pure_be','pure_bl'];
  /* Brodie. inair 2026-12-29 (DW: "say if its the right wrong bad swing etc as the ball is in the air not after"): right at contact, as soon as he has nothing else to say; a home run has his home run call.
     No "three perfect swings in a row" any more: his own "three in a row" already says it (DW 12-29: "that is too much talking") */
  function say(c,fly){ const B=window.__BR; if(!B||!B.active||!B.active()||c.said||c.p||c.r==='H') return; const k='pure_'+P.why(c)[2], t0=performance.now(); if(k==='pure_p') return; c.said=1;
    const go=()=>{ try{ if(!B.buf[k]) return; if(B.busy()){ if(fly&&!c.fin&&performance.now()-t0<2500) setTimeout(go,100); return; } B.play([k]); P.said=(P.said||[]).concat([[k,Math.round(performance.now()-t0),!!c.fin]]); }catch(e){} }; setTimeout(go,150); }
  /* the same on the picture while the ball flies, under the distance counter: in the 3D park's own layer, so it goes away with it */
  let ae=null, ak=0;
  function air(c){ try{ if(!c) return; if(!ae){ const h=document.getElementById('field3d'), R=(h&&h.shadowRoot)||null, st=document.createElement('style'); st.textContent="#pureAir{position:fixed;left:50%;top:calc(7% + 134px);transform:translateX(-50%);z-index:8998;pointer-events:none;display:none;text-align:center;white-space:nowrap;padding:5px 18px 7px;border-radius:10px;background:rgba(5,8,14,.62);color:#fff;font:700 clamp(12px,1.35vw,19px)/1.25 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.03em}#pureAir b{display:block;font-size:1.9em;line-height:1.05}@media (max-height:500px){#pureAir{top:auto;bottom:10px;padding:3px 12px 4px}}"; (R||document.head).appendChild(st); ae=document.createElement('div'); ae.id='pureAir'; (R||document.body).appendChild(ae); }
      const a=Math.abs(c.d), ms=a?a+' ms '+(c.d<0?'early':'late'):'0 ms, perfect', T=c.p?(c.v?['WRONG SWING, RIGHT ON TIME!','#6dff8a']:['PERFECT SWING!','#6dff8a']):[['RIGHT SWING','#6dff8a'],['WRONG SWING','#ffd13a'],['BAD SWING','#ff6b5e']][c.v];
      ae.innerHTML='<b style="color:'+T[1]+'">'+T[0]+'</b>'+ms+' \u00b7 '+KN[c.k||'8']+' on '+(c.l==='M'?'a middle':'an '+LN[c.l])+' pitch'+(c.v&&!c.p?'<br>It wanted '+KN[FIT[c.l]].toLowerCase():''); ae.style.left=ae.style.top=ae.style.bottom=''; ae.style.display='block';
      /* DW 2026-12-29: "should not be in the middle, it should be on the opposite side of the info": across from the ms box, level with it (phones: the ms box goes lower left while the ball flies, so this goes lower right, above HR / PTS / PITCHES) */
      const ct=document.getElementById('ctBox'), q=ct&&ct.getBoundingClientRect(), z=ae.getBoundingClientRect(), W=innerWidth, ph=innerHeight<=500, ok=q&&q.width>0, right=ph?false:ok?(q.left+q.right)/2>W/2:HAND()>0, m=Math.max(10,Math.min(ok&&!ph?(right?W-q.right:q.left):W*.08,W*.1));
      const X=right?m:W-m-z.width, Y=Math.max(8,Math.min(innerHeight-z.height-8,ph?innerHeight-54-z.height:!ok?innerHeight*.45:(q.top+q.bottom-z.height)/2)), k=z.width/(ae.offsetWidth||z.width)||1;
      ae.style.bottom='auto'; ae.style.left=X+'px'; ae.style.top=Y+'px'; const g=ae.getBoundingClientRect(); ae.style.left=(X+(X-g.left)/k)+'px'; ae.style.top=(Y+(Y-g.top)/k)+'px';   /* phones: the park's layer has its own corner and scale */
      clearTimeout(ak); ak=setTimeout(()=>{ ae.style.display='none'; },12000); if(!c.p) say(c,1); }catch(e){ console.warn('pure air',e); } }

  /* the CONTACT box: what the pitch was, which swing it wanted and why it did or didn't go */
  function card(){ const ct=document.getElementById('ctBox'); if(!ct) return void setTimeout(card,300); const put=()=>{ const c=P.cur; if(!c||ct.querySelector('.pure')||!ct.querySelector('.m')) return; const w=P.why(c), e=document.createElement('div'); e.className='pure';
      e.innerHTML='<div style="font-size:21px;line-height:1.1;margin-top:3px;color:'+w[1]+'">'+w[0]+'</div><div class="l">'+KN[c.k||'8']+' on '+(c.l==='M'?'a middle':'an '+LN[c.l])+' pitch</div>'+(c.v?'<div class="l">It wanted '+KN[FIT[c.l]].toLowerCase()+'</div>':'');
      const m=ct.querySelector('.m'), a=Math.abs(c.d), l=ct.querySelector('.l'); if(m){ m.textContent=a?a+' ms '+(c.d<0?'early':'late'):'0 ms, perfect'; m.style.color=P.goes(c.v,a)||c.v>1&&a<=WIN?'#6dff8a':a<=NEAR?'#ffd13a':'#ff6b5e'; } if(l&&!e.contains(l)) l.style.display='none'; ct.appendChild(e); setTimeout(apart,40); setTimeout(apart,250); };
    const apart=()=>{ if(!bx||MS()||ct.style.display==='none') return; const a=ct.getBoundingClientRect(), b=bx.getBoundingClientRect(); if(!a.width||a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom) return; const S=(ct.offsetParent||document.body).getBoundingClientRect(); ct.style.right='auto'; ct.style.left=Math.round((b.left<S.left+S.width/2?b.right+8:b.left-a.width-8)-S.left)+'px'; };   /* the game sometimes puts this box in the upper left: keep it off the stats */
    new MutationObserver(put).observe(ct,{childList:true}); }

  /* stats box for this session */
  const MS=()=>document.documentElement.classList.contains('msBox');   /* computers: under the ms box like MY SWINGS in the regular derby (js/new-swing.js __msCard) */
  let bx=null, last='', mini=ls('sbPureMini')==='1';
  function box(){ if(!bx){ bx=document.createElement('div'); bx.id='pureBox'; bx.title='Your Perfect Swing stats this time. Click to shrink or open. Drag to move.'; drag(bx); bx.ondblclick=e=>{ e.stopPropagation(); if(MS()){ try{ localStorage.removeItem(XYm); }catch(_){} box(); } };   /* back under the ms box */ bx.onclick=e=>{ e.stopPropagation(); if(bx.__moved){ bx.__moved=0; return; } mini=!mini; lset('sbPureMini',mini?'1':'0'); last=''; box(); }; (document.getElementById('stage')||document.body).appendChild(bx);
      const s=document.createElement('style'); s.textContent="#pureBox{position:absolute;left:10px;top:46px;z-index:60;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none;background:rgba(8,14,22,.88);border:2px solid #6dff8a;border-radius:9px;padding:6px 11px 7px;color:#fff;font:700 clamp(11px,1.05vw,16px)/1.28 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap}#pureBox .t{color:#6dff8a;letter-spacing:.06em}#pureBox .r{display:flex;justify-content:space-between;gap:14px}#pureBox .h{color:#9fb4c8;margin-top:3px;border-top:1px solid rgba(255,255,255,.18);padding-top:2px}#pureBox table{width:100%;border-collapse:collapse}#pureBox td{padding:0 0 0 9px;text-align:right}#pureBox td:first-child{padding:0;text-align:left;color:#fff}#pureBox tr:first-child td{padding-top:2px}#pureBox i{font-style:normal;font-size:.72em;opacity:.75;margin-left:3px}#pureBox .z{display:flex;gap:4px;margin-top:2px}#pureBox .z div{flex:1;text-align:center;border-radius:4px;padding:1px 5px;line-height:1.15}html.phoneUI #pureBox{left:auto;right:8px;top:70px;padding:3px 8px 4px;line-height:1.16;font-size:11px}"; document.head.appendChild(s); }
    const L=P.log.filter(c=>c.fin), n=L.length, hr=L.filter(c=>c.r==='H'), pc=(a,b)=>b?Math.round(100*a/b)+'%':'-', row=(a,b,c)=>'<div class="r"><span>'+a+'</span><b'+(c?' style="color:'+c+'"':'')+'>'+b+'</b></div>', av=n?Math.round(L.reduce((a,c)=>a+Math.min(400,Math.abs(c.d)),0)/n):null;
    const ms=MS(); let h=(ms?'<div class="t"><span>PERFECT SWING</span><span class="sp"></span><span class="mn">'+(mini?'▸':'▾')+'</span></div>':'<div class="t">PERFECT SWING '+(mini?'▸':'▾')+'</div>')+(ms&&!mini?'<div class="g">':'')+(ms&&mini?'':row('Home runs',hr.length+' of '+n+(n?' ('+pc(hr.length,n)+')':''))+row('Average off',av==null?'-':av+' ms'));
    if(!mini){ const v=i=>L.filter(c=>c.v===i).length; h+=row('In a row',P.streak+' (best '+P.best+')')+(ms?row('Longest',Math.max(0,...hr.map(c=>c.ft|0))?Math.max(...hr.map(c=>c.ft|0))+' ft':'-')+'</div>':'')+'<div class="r" title="Right, wrong and bad swings for the pitch"><span>Swings</span><span><b style="color:#6dff8a">'+v(0)+' right</b> <b style="color:#ffd13a">'+v(1)+' wrong</b> <b style="color:#ff6b5e">'+v(2)+' bad</b></span></div>';
      /* DW 12-22 7:42 PM: home run % in every ms range, for right, wrong and bad swings; the small number is how many swings */
      const C=['#6dff8a','#ffd13a','#ff6b5e'], cell=q=>q.length?pc(q.filter(c=>c.r==='H').length,q.length)+'<i>'+q.length+'</i>':'-';
      h+='<table class="h" title="Home run % by how many ms off you were, for right, wrong and bad swings. The small number is how many swings."><tr><td>ms off</td>'+['Right','Wrong','Bad'].map((t,i)=>'<td style="color:'+C[i]+'">'+t+'</td>').join('')+'</tr>'+[['a','0-10'],['b','11-20'],['g','21-32'],['h','33-50'],['ij','51+']].map(r=>'<tr><td>'+r[1]+'</td>'+[0,1,2].map(i=>'<td style="color:'+C[i]+'">'+cell(L.filter(c=>c.v===i&&r[0].includes(rg(c.d))))+'</td>').join('')+'</tr>').join('')+'</table>';
      const Z=lefty?'OMI':'IMO'; h+='<div class="z" title="Home run % on inside, middle and outside pitches">'+[...Z].map(z=>{ const q=L.filter(c=>c.l===z), k=q.length?q.filter(c=>c.r==='H').length/q.length:0; return '<div style="background:'+(q.length?'rgba('+Math.round(190-150*k)+','+Math.round(50+110*k)+',60,.85)':'rgba(255,255,255,.1)')+'">'+({I:'In',M:'Mid',O:'Out'})[z]+' '+pc(k,q.length?1:0)+'</div>'; }).join('')+'</div>'; }
    if(h!==last){ last=h; bx.innerHTML=h; } put(); }
  P.box=box;
  /* statspot 2026-12-22 (DW): the stats start lower left and can be dragged anywhere (the spot is remembered). Phones keep their upper right spot until moved. */
  const XY=()=>window.__spotK?__spotK('sbXY_pureBox'):'sbXY_pureBox' /* spotkeep 2026-12-28 */; let dg=null;
  const XYm='sbXY_pureBox2', sg0=()=>document.getElementById('stage')||document.body;
  function put(){ try{ if(dg||!bx) return; const m=MS(), home=m?document.body:sg0(), s=bx.style; if(bx.parentElement!==home){ home.appendChild(bx); s.left=s.top=s.right=s.width=s.display=''; } let v=null; try{ v=JSON.parse(ls(m?XYm:XY())||'null'); }catch(e){} const ok=Array.isArray(v)&&isFinite(v[0])&&isFinite(v[1]);
      if(m){ bx.__under=!ok; const ct=document.getElementById('ctBox'), a=ct.getBoundingClientRect(), up=a.width>0&&ct.style.display!=='none', dp=up?'':'none'; if(s.display!==dp) s.display=dp; if(!up) return; const wd=ok?'':Math.round(a.width)+'px'; if(s.width!==wd) s.width=wd; const w=bx.offsetWidth, h=bx.offsetHeight;
        let x=ok?v[0]*innerWidth:a.left, y=ok?v[1]*innerHeight:a.bottom+6; if(!ok&&y+h>innerHeight) y=a.top-6-h; x=Math.round(Math.max(0,Math.min(innerWidth-w,x)))+'px'; y=Math.round(Math.max(0,Math.min(innerHeight-h,y)))+'px'; if(s.right!=='auto') s.right='auto'; if(s.left!==x) s.left=x; if(s.top!==y) s.top=y; return; }
      const sg=bx.offsetParent; if(!sg) return; const W=sg.clientWidth, H=sg.clientHeight, w=bx.offsetWidth, h=bx.offsetHeight; if(!W||!H||!w) return;
      if(!ok){ if(s.top) s.left=s.top=''; let k=0; const a=bx.getBoundingClientRect(); if(document.documentElement.classList.contains('phoneUI')) for(const b of document.querySelectorAll('.kFree button, .kPick .kGo')){ const q=b.getBoundingClientRect(); if(q.width&&q.left>innerWidth/2&&q.top<a.bottom+4&&q.bottom>a.top) k=Math.max(k,sg.getBoundingClientRect().right-q.left); } const rt=k?Math.round(8+k)+'px':''; if(s.right!==rt) s.right=rt; return; }   /* phones: beside the swing buttons, like MY SWINGS */
      const x=Math.round(Math.max(0,Math.min(W-w,v[0]*W)))+'px', y=Math.round(Math.max(0,Math.min(H-h,v[1]*H)))+'px'; if(s.left!==x||s.top!==y){ s.right='auto'; s.left=x; s.top=y; } }catch(e){} }
  function drag(el){ el.addEventListener('pointerdown',e=>{ if(e.button) return; const r=el.getBoundingClientRect(); dg={x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,on:0}; el.__moved=0; try{ el.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); e.stopPropagation(); });
    el.addEventListener('pointermove',e=>{ if(!dg) return; if(!dg.on && Math.hypot(e.clientX-dg.x,e.clientY-dg.y)<5) return; dg.on=1; const M=MS(), sg=M?null:el.offsetParent, R=M?{left:0,top:0}:sg.getBoundingClientRect(), SW=M?innerWidth:sg.clientWidth, SH=M?innerHeight:sg.clientHeight;
      el.style.right='auto'; el.style.left=Math.max(0,Math.min(SW-el.offsetWidth,e.clientX-dg.dx-R.left))+'px'; el.style.top=Math.max(0,Math.min(SH-el.offsetHeight,e.clientY-dg.dy-R.top))+'px'; });
    const end=()=>{ if(!dg) return; const on=dg.on; dg=null; if(!on) return; el.__moved=1; setTimeout(()=>{ el.__moved=0; },300); const M=MS(), sg=el.offsetParent; lset(M?XYm:XY(),JSON.stringify([parseFloat(el.style.left)/(M?innerWidth:sg.clientWidth),parseFloat(el.style.top)/(M?innerHeight:sg.clientHeight)])); };
    el.addEventListener('pointerup',end); el.addEventListener('pointercancel',end); }
  setInterval(put,300);

  (function wait(){ if(document.readyState==='complete' && window.FIELD3D && FIELD3D.quick && window.__tmRecord && window.__tmOut && typeof __DB!=='undefined' && __DB) return void setTimeout(()=>{ try{ if(!WATCH) install(); P.on=true; }catch(e){ console.error('pure install',e); } },80); setTimeout(wait,100); })();
})();
