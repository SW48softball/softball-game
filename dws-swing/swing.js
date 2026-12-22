/* DW's Swing (DW 2026-12-22): DW's own practice rules. NOT part of the game: dws-swing/index.html adds this file to
   Hit Now in DW's own browser only; index.html, js/ and lobby/ never load it.
   - Home run % by swing, strike spot, pitch height and ms off come from DW's sheet ("Melbourne HR % (DW)").
     Each number is what the average of 22 hitters does at Melbourne at night with no wind; hitter, park and wind still count.
     How: the game's own hit is moved by a "quality" q from -1 to 1 (TBL, one per ms). Above 0 = closer to that hitter's best
     exit speed at a 29 degree launch and kept fair; below 0 = lower and a little softer. The flight itself is untouched.
   - Gap and Go Power picks the gap by the pitch: inside = pull gap, outside = other gap; early/late moves it toward the line or center.
   - Wind (DW 12-22): each swing gains or loses points per mph (D.rate): out +3, in -3, cross wind +1.5 with it and -1.5 against it.
     The points are exact: the hit is nudged until it is, or isn't, a home run in the wind that is really blowing.
   - Cut is a switch (Del), not a swing: 15 points off every %, about 20 ft more carry. */
(function(){
  if(window.__DWS) return;
  const D=window.__DWS={EXTRA:false,   /* DW 12-22: Gap and Go Power (5) and cut are out of the test for now; true brings both back */
    cut:false, src:(document.currentScript||{}).src, log:[], T:window.__DWS_T||null};
  const LOC=w=>x=>x>w?'I':x<-w?'O':'M', HT=p=>p<8?'L':p>9?'H':'M';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  let ins=0, W=10.4/3;
  const setPitch=res=>{ ins=-res.offsetIn*HAND(); W=(res.tolerance||10.4)/3; };
  D.setPitch=setPitch;
  /* which row: button as a righty would press it (7 pull, 9 push), strike spot, height */
  const btn=()=>swingType==='power'?'8':swingType==='gap'?'5':swingType==='ppL'||swingType==='ppR'?(((swingType==='ppL'?-1:1)===HAND())?'7':'9'):'';
  D.cell=res=>{ const b=btn(); return b?b+LOC(W)(ins)+HT(res.peakHeight):''; };
  const kp0=window.__keyPerfect;
  window.__keyPerfect=function(d0){ if(swingType==='gap' && LOC(W)(ins)!=='M') return 0; return kp0.apply(this,arguments); };
  /* the hitter's own best exit speed */
  const best=bv=>{ let pw=derbyBasePw(curBatter(),bv); try{ if(window.__dayPow) pw=Math.min(window.__DAYPOW_CAP,pw+window.__dayPow(curBatter().name).add); }catch(e){} return Math.min(122,(TUNE.ev0+TUNE.evK*pw/99)*1.04+6); };
  D.move=function(r,q,evB,cut){   /* r = the game's hit; returns the moved one */
    const o=Object.assign({},r); let la=r.la, ev=r.ev, s=r.spray;
    if(q>0){ la+=(29-la)*q; ev+=Math.max(0,evB-ev)*q; const a=Math.abs(s); if(a>34) s=Math.sign(s)*(a+(34-a)*Math.min(1,q*1.6)); }
    else if(q<0){ if(la>9 && la<=50) la+=(9-la)*-q; ev+=9*q; }
    o.la=Math.round(la*10)/10; o.ev=Math.round(ev); o.spray=Math.round(s);
    if(q>0 && o.mishit && o.la>=14 && o.ev>=85 && Math.abs(o.spray)<=45) o.mishit=null;
    if(cut){ const sp=o.spin||0; o.spin=Math.max(sp,1); o.ev+=Math.round(5.6*Math.min(1,sp)); o.knuckle=0; }   /* about +20 ft: full backspin, and a little exit speed for a ball that already had it */
    return o; };
  D.gapAim=function(r,res,d){ const l=LOC(W)(ins); if(swingType!=='gap' || l==='M' || Math.abs(r.spray)>45 || r.mishit==='foul') return; const H=HAND();
    r.spray=clamp((l==='I'?H:-H)*22 - H*d*0.2 + gauss()*4, -42, 42); };
  const bb0=battedBall;
  D.raw=function(res,dMs,bv){ setPitch(res); const r=bb0.apply(this,arguments), t=window.__lastTiming; D.gapAim(r,res,t?t.d:0); return r; };
  D.q=function(cell,d,cut){ const T=D.T&&D.T[cut?'c':'n'][cell+(d<0?'E':'L')]; if(!T) return 0; const m=Math.max(1,Math.round(Math.abs(d))); if(m>T.length) return -1; const v=T[m-1]; return Array.isArray(v)?(Math.random()<v[1]?v[0]:v[0]-0.04):v; };   /* [q,share] = where many hits turn into home runs at the same q */
  battedBall=function(res,dMs,bv){ const r=D.raw.apply(this,arguments); try{ const t=window.__lastTiming, c=D.cell(res); if(!c||!t) return r;
      const o=D.windHit(r,D.q(c,t.d,D.cut),best(bv),c,t.d), a=Math.abs(t.d); D.bb=o;
      if(Math.abs(o.spray)<=45 && /fouled/.test(t.lbl)) t.lbl=a<=15?'perfect timing':a<=45?'good timing':a<=90?'ok timing':'bad timing';
      if(D.cur){ D.cur.c=D.cut?1:0; D.cur.ev=o.ev; D.cur.la=o.la; D.cur.sp=o.spray; if(Math.abs(o.spray)>45) D.cur.r='F'; }
      return o; }catch(e){ console.warn('dws',e); return r; } };
  D.best=best;
  /* ---- wind (DW 12-22) ---- the sheet's % for a swing at m ms off (same rules as table.js), plus the wind's points */
  const A=(s,m)=>m>89?0:s-70+(m<=70?70-((m-1)>>1):[34,34,32,32,30,30,29,29,28,28,27,26,25,24,23,22,21,20,19][m-71]);
  const B=(s,m)=>m>88?0:Math.round(s*(m<=48?30-((m-1)>>2):10-((m-49)>>2))/30);
  const OFF={M:0,H:-5,L:-10}, FIT={I:'7',M:'8',O:'9'};
  D.pct=(b,l,h,m)=>{ const o=OFF[h]; if(b==='5') return l==='M'?(m>89?0:Math.round((45+o)*A(70,m)/70)):A(70+o,m); return FIT[l]===b?A(85+o,m):B((b!=='8'&&l!=='M'?20:40)+o,m); };
  const wind=()=>{ const w=window.FIELD3D&&FIELD3D.wind; return w&&w.mph>=1?{mph:w.mph,dir:w.dir}:{mph:0,dir:0}; };
  /* points per mph (DW 12-22: every plus has an equal minus): straight out +3 and straight in -3 for every swing; a cross wind gives half (CROSS) to the side it blows toward,
     takes the same half from the side it blows from, and half of that (0.75) to a middle swing by the side of center the ball is hit to (sp = its spray; nothing when comparing swings, before the hit). Angled winds mix the two, never past 3. 7 / 8 / 9 aim left / center / right for a righty, mirrored for a lefty */
  D.CROSS=1.5; const SIDE={'7':-1,'8':0,'9':1};
  D.rate=(b,l,dir,sp)=>{ const a=dir*Math.PI/180, side=b==='5'?(l==='I'?-.5:l==='O'?.5:0):b==='8'&&sp?-HAND()*Math.sign(sp)*.5:SIDE[b]; return clamp(3*Math.cos(a)-HAND()*D.CROSS*Math.sin(a)*side,-3,3); };
  /* free: no floor, for comparing swings. A swing that fits the pitch tops out at 90 (DW 12-22); the wind can lift any other only up to the right swing's no-wind number */
  D.windPct=(b,l,h,m,free,sp)=>{ const p=D.pct(b,l,h,m), w=wind(); if(!w.mph||(p<=0&&!free)||m>89) return p; const v=p+D.rate(b,l,w.dir,sp)*w.mph, top=FIT[l]===b?Math.max(p,90):Math.max(p,A(85+OFF[h],m)); return Math.min(top,free?v:Math.max(0,v)); };
  const isHR=(b,w,o)=>{ if(Math.abs(b.spray)>45||b.la<5||b.ev<55) return false; const f=FIELD3D.simulate(b.ev,b.la,b.spray,false,w.mph,w.dir,Object.assign({spin:b.spin,cut:b.cut,hand:HAND(),knuckle:b.knuckle},o)); return !!(f.hr&&!f.foul); };
  D.windHit=function(r,q,evB,cell,d){ const o0=D.move(r,q,evB,D.cut), w=wind(); D.want=null; if(!w.mph) return o0;
    const b=cell[0], l=cell[1], h=cell[2], m=Math.max(1,Math.round(Math.abs(d))), c=D.cut?15:0, p0=Math.max(0,D.pct(b,l,h,m)-c), p1=Math.max(0,D.windPct(b,l,h,m,false,o0.spray)-c); if(D.cur) D.cur.wp=Math.round(D.rate(b,l,w.dir,o0.spray)*w.mph);
    let want=isHR(o0,{mph:0,dir:0},{seed:7});   /* a home run with no wind? then the wind's points turn some into home runs, or some into outs */
    if(p1>p0 && !want) want=Math.random()<(p1-p0)/(100-p0); else if(p1<p0 && want) want=Math.random()>=(p0-p1)/p0;
    D.want=want; const f=FIELD3D._flag&&FIELD3D._flag(), op={seed:7}; if(f&&f.ts!=null) op.gustT0=f.ts;
    const ok=x=>isHR(x,w,op)===want; if(ok(o0)) return o0; const end=want?1:-1; let hi=D.move(r,end,evB,D.cut);
    if(ok(hi)){ let a=q, z=end; for(let i=0;i<5;i++){ const k=(a+z)/2, x=D.move(r,k,evB,D.cut); if(ok(x)){ z=k; hi=x; } else a=k; } return hi; }
    return D.fix(hi,want,w,op); };
  /* last step: a little exit speed (up to 7 mph more or 10 less); if a strong wind still holds up a ball that should go out, this one flight feels less of it (wk = share of the wind) */
  D.fix=function(b,want,w,op){ const o=Object.assign({},b,{wk:1}); if(isHR(o,w,op)===want) return o; if(want && Math.abs(o.spray)>45) return b; if(want && (o.la<22||o.la>38)) o.la=29;
    for(let i=0;i<(want?7:10);i++){ o.ev+=want?1:-1; if(isHR(o,w,op)===want) return o; }
    if(want) for(const k of [.75,.5,.25,0]){ o.wk=k; if(isHR(o,{mph:w.mph*k,dir:w.dir},op)) return o; }
    return want?b:o; };
  /* the flight uses its own seed and the gust at that instant, so check it once more right there */
  { const h0=FIELD3D.hit; FIELD3D.hit=function(ev,la,spray,opts){ try{ const w=D.want; D.want=null; if(w!=null && !(opts&&opts.__rs)){ const op=Object.assign({},opts), f=FIELD3D._flag(); if(op.seed==null) op.seed=(Math.random()*4294967296)>>>0; if(op.gustT0==null&&f&&f.ts!=null) op.gustT0=f.ts;
      const W1={mph:op.wMph!=null?op.wMph:FIELD3D.wind.mph,dir:op.wDir!=null?op.wDir:FIELD3D.wind.dir}, x=D.fix({ev,la,spray,spin:op.spin,cut:op.cut,knuckle:op.knuckle},w,W1,op); if(D.cur){ D.cur.ev=x.ev; D.cur.la=x.la; } if(x.wk<1){ op.wMph=W1.mph*x.wk; op.wDir=W1.dir; } return h0.call(this,x.ev,x.la,x.spray,op); } }catch(e){ console.warn('dws wind',e); } return h0.apply(this,arguments); }; }
  /* cut switch: Del (or the keypad's Del), the old Cut button, a controller's cut button */
  D.toggle=function(){ if(!D.EXTRA) return; D.cut=!D.cut; draw(); if(D.box) D.box(); };
  const sk0=swingKey; swingKey=function(t){ if(!D.EXTRA && (t==='cut'||t==='gap')) return; if(t==='cut'){ if(!D.lastT || performance.now()-D.lastT>250){ D.lastT=performance.now(); D.toggle(); } return; } return sk0.apply(this,arguments); };
  /* the derby's key filter (index.html "dbkeys") runs first and swallows Del with stopImmediatePropagation, so catch it there */
  const isDel=e=>e.code==='Delete'||e.code==='NumpadDecimal', sip=Event.prototype.stopImmediatePropagation;
  KeyboardEvent.prototype.stopImmediatePropagation=function(){ if(isDel(this) && this.type==='keydown' && !this.repeat && D.lastE!==this){ D.lastE=this; D.toggle(); } return sip.call(this); };
  addEventListener('keydown',e=>{ const c=e.code; if(/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')) return;
    if(isDel(e)){ e.preventDefault(); e.stopImmediatePropagation(); }
    else if((c==='Digit4'||c==='Numpad4') && e.isTrusted){ e.preventDefault(); e.stopImmediatePropagation(); } },true);
  if(!D.EXTRA){ const st=document.createElement('style'); st.textContent='[data-s="cut"],[data-s="gap"],#touch .kg button[data-key="4"],#touch .kg button[data-key="5"]{display:none!important}'; document.head.appendChild(st);
    const hide=()=>document.querySelectorAll('#touch button[data-key="4"],#touch button[data-key="5"]').forEach(b=>{ if(/^(Cut|Gap)/.test(b.textContent.trim())) b.style.setProperty('display','none','important'); }); hide(); setInterval(hide,700); }
  const tag=document.createElement('div'); tag.id='dwsTag'; tag.style.cssText="position:fixed;left:36%;bottom:10px;transform:translateX(-50%);z-index:70;pointer-events:none;padding:7px 16px;border-radius:9px;font:800 19px/1 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.04em;color:#fff;box-shadow:0 3px 12px rgba(0,0,0,.5)"; document.body.appendChild(tag);
  function draw(){ if(!D.EXTRA){ tag.textContent="DW'S SWING"; tag.style.background='rgba(20,40,66,.9)'; return; } tag.textContent=D.cut?"DW'S SWING \u00b7 CUT ON (+20 FT, -15%)":"DW'S SWING \u00b7 CUT OFF (DEL)"; tag.style.background=D.cut?'rgba(200,40,30,.95)':'rgba(20,40,66,.9)';
    document.querySelectorAll('[data-s="cut"]').forEach(b=>{ const v='<b>Del</b>Cut: '+(D.cut?'ON':'off'); if(b.innerHTML!==v){ b.innerHTML=v; b.title='Cut on or off: 15 points off every home run %, about 20 ft farther'; } }); document.querySelectorAll('#touch button[data-key="4"]').forEach(b=>{ if(b.closest('.kg,.row') && !/Stop/.test(b.textContent)){ const v=D.cut?'Cut ON':'Cut off'; if(b.textContent!==v) b.textContent=v; } }); }
  draw(); setInterval(draw,700);
  /* this practice stays out of the regular Hit Now totals; it is kept on its own (index.html saves out()) */
  for(const k of ['__tmQ','__tmB']){ const a=[]; a.push=()=>0; window[k]=a; }
  const me=()=>{ try{ const st=__DB.st; return st.list[st.i|0]||st.list[0]; }catch(e){ return null; } };
  const tr0=window.__tmRecord; window.__tmRecord=function(d,res,reason,b){ setPitch(res); D.cur=null; const r=tr0.apply(this,arguments); try{ if(b&&b.__wu) return r; let dT=d+ins*((window.__SPR||{}).loc??4); dT-=window.__keyPerfect(dT); const l=LOC(W)(ins), p=me();
      D.cur={k:(SWINGS[swingType]||{}).key, d:Math.round(dT), l:res.isStrike?l:l.toLowerCase(), p:Math.round(res.peakHeight*10)/10, ht:HT(res.peakHeight), c:D.cut?1:0, r:reason?'X':'N', ev:0, la:0, sp:0, ft:0, v:D.pick(HT(res.peakHeight)), v2:l, bw:D.byWind, wm:Math.round(wind().mph), wd:Math.round((((wind().dir%360)+540)%360)-180), wp:Math.round(D.rate(btn()||'8',l,wind().dir)*wind().mph), h:p?p.name:'', hd:p?(p.hd|0):0}; D.log.push(D.cur); }catch(e){ console.warn('dws log',e); } return r; };
  const to0=window.__tmOut; window.__tmOut=function(hr){ const c=D.cur; try{ if(c && hr && c.r!=='H'){ c.r='H'; const go=()=>{ const p=me(); if(p && p.name===c.h && (p.hd|0)>c.hd) c.ft=(p.hd|0)-c.hd; }; go(); setTimeout(go,50); setTimeout(go,1500); } }catch(e){} return to0.apply(this,arguments); };
  /* right / wrong / bad swing for the pitch (DW 12-22): 7 inside, 8 middle, 9 outside; one off = wrong, two off = bad. 5 is right inside and outside, wrong on a middle strike */
  /* wind (DW 12-22): the right swing is the one with the highest % in this wind (DW: always the highest, only a tie counts too); one off from it, or the swing that fits the pitch, = wrong; two off = bad, unless the wind makes it better than the middle swing */
  D.pick=function(ht){ const b=btn(), l=LOC(W)(ins); D.byWind=false; if(!b) return 0; if(b==='5') return l==='M'?1:0; const fit=FIT[l];
    const v=['7','8','9'].map(k=>D.windPct(k,l,ht||'M',1,true)), i='789'.indexOf(b), top=Math.max(...v), best=v['789'.indexOf(fit)]>=top-.01?'789'.indexOf(fit):v.indexOf(top);
    if(v[i]>=top-.01){ D.byWind=b!==fit; return 0; } return b===fit?1:Math.abs(i-best)>1&&v[i]<v[1]?2:1; };
  const vd=[['RIGHT SWING','#6dff8a'],['WRONG SWING','#ffd13a'],['BAD SWING','#ff6b5e']], LN={I:'inside',M:'middle',O:'outside'};
  const ct=document.getElementById('ctBox'); if(ct){ const put=()=>{ const c=D.cur; if(!c || ct.querySelector('.dws') || !ct.firstChild) return; const v=vd[c.v], e=document.createElement('div'); e.className='dws'; e.style.cssText='font-size:22px;line-height:1.1;margin-top:3px;color:'+v[1]; e.textContent=v[0]+(c.v===0&&c.bw?' (WIND)':''); const n=document.createElement('div'); n.className='l'; n.textContent=c.k+' on '+(c.v2==='M'?'a ':'an ')+LN[c.v2]+' pitch'; e.appendChild(n);
    const h=document.createElement('div'); h.className='l'; h.textContent={L:'LOW',M:'MEDIUM',H:'HIGH'}[c.ht]+' pitch ('+c.p.toFixed(1)+' ft)'; e.appendChild(h);   /* DW 12-22: pitch height, and always the ms (the game says "Right on time" within 15) */
    if(c.wm){ const g=document.createElement('div'); g.className='l'; g.textContent='Wind '+c.wm+' mph: '+(c.wp?(c.wp>0?'+':'')+c.wp+'%':'no effect'); e.appendChild(g); }
    const m=ct.querySelector('.m'), a=Math.abs(c.d); if(m) m.textContent=a+' ms'+(c.d<0?' early':c.d>0?' late':''); ct.appendChild(e); }; new MutationObserver(put).observe(ct,{childList:true}); }
  /* temporary test box (DW 12-22): this session's right / wrong / bad swings, right %, home run %, average ms off */
  const bx=document.createElement('div'); bx.id='dwsBox'; bx.style.cssText="position:absolute;left:10px;top:46px;z-index:60;pointer-events:none;background:rgba(8,14,22,.88);border:2px solid #ffd13a;border-radius:9px;padding:6px 12px 7px;color:#fff;font:700 clamp(11px,1.15vw,17px)/1.32 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap"; (document.getElementById('stage')||document.body).appendChild(bx);
  let bxH=''; const box=()=>{ const L=D.log, n=L.length, c=v=>L.filter(e=>e.v===v).length, pc=x=>n?Math.round(100*x/n)+'%':'-', hr=L.filter(e=>e.r==='H').length, row=(a,b,col)=>'<div style="display:flex;justify-content:space-between;gap:16px"><span>'+a+'</span><b style="color:'+(col||'#fff')+'">'+b+'</b></div>';
    const h='<div style="color:#ffd13a;letter-spacing:.06em">TEST STATS \u00b7 '+n+' swing'+(n===1?'':'s')+'</div>'+row('Right swings',c(0),vd[0][1])+row('Wrong swings',c(1),vd[1][1])+row('Bad swings',c(2),vd[2][1])+row('Right swing %',pc(c(0)))+row('Home run %',pc(hr)+(n?' ('+hr+')':''))+row('Average ms off',n?Math.round(L.reduce((a,e)=>a+Math.abs(e.d),0)/n):'-');
    const ph=document.documentElement.classList.contains('phoneUI');   /* phones: upper right, off the swing keys, with the cut light inside it */
    tag.style.display=ph?'none':''; if(ph){ bx.style.left='auto'; bx.style.right='8px'; bx.style.top='70px'; bx.style.padding='3px 9px 4px'; bx.style.lineHeight='1.2'; }
    const H=h+(ph?'<div style="text-align:center;border-radius:5px;margin-top:2px;background:'+(D.cut?'#c8281e">CUT ON (+20 ft, -15%)':'#14283f">DW\'S SWING'+(D.EXTRA?' \u00b7 CUT OFF':''))+'</div>':'');
    if(H!==bxH){ bxH=H; bx.innerHTML=H; } }; D.box=box; box(); setInterval(box,500);
  /* Brodie and the wind (DW 12-22): one warning when it is 10 mph or more, and one call each time it has changed 3 mph or more. With "Random wind" picked it shifts every 8 to 12 swings, between pitches; a picked wind holds */
  { const BASE=new URL('brodie/',D.src||document.baseURI).href, BR=window.__BR, F=window.FIELD3D; let warned=false, ref=null, line=null, next=8+Math.floor(Math.random()*5), t0=performance.now();
    const say=k=>{ line=k; if(!BR||BR.buf[k]) return; const a=window.__sbAudio&&window.__sbAudio(); if(!a) return; BR.addKeys([k]); fetch(BASE+k+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(x=>x&&a.decodeAudioData(x,b=>{ BR.buf[k]=b; },()=>0)).catch(()=>0); };
    const kind=()=>{ const a=Math.abs((((F.wind.dir%360)+540)%360)-180); return a<=60?'out':a>=120?'in':'cross'; };
    D.wx=function(){ if(!F||!F.wind) return; const w=Math.round(F.wind.mph);
      if(localStorage.getItem('sbPracWind')==='random' && D.log.length>=next && F.wind.mode && (typeof S==='undefined'||!S.pitchInFlight) && !window.__playLive){ next=D.log.length+8+Math.floor(Math.random()*5); const g=(3+Math.floor(Math.random()*4))*(w<6?1:w>16?-1:Math.random()<.5?-1:1); F.setWind(F.wind.mode==='calm'?'outR':F.wind.mode,Math.max(0,Math.min(20,w+g)),F.wind.dir); return; }
      if(performance.now()-t0<6000) return; if(ref==null) ref=w;
      if(Math.abs(w-ref)>=3){ say('dw_'+(w>ref?'up_':'dn_')+Math.min(w>ref?20:17,w)); ref=w; D.after=!warned&&w>=10; warned=warned||w>=10; }
      else if(!warned && w>=10){ warned=true; say('dw_'+kind()+'_'+(Math.random()<.5?1:2)); }
      if(line && BR && BR.buf[line] && BR.active() && !BR.busy()){ const k=line; line=null; D.said=(D.said||[]).concat(k); BR.play([k]); if(D.after){ D.after=false; say('dw_'+kind()+'_'+(Math.random()<.5?1:2)); } } };
    setInterval(D.wx,500); }
  D.out=function(){ const p=me(); return {n:D.log.length, tk:p?(p.tkAll|0):0, hr:D.log.filter(e=>e.r==='H').length, park:String(localStorage.getItem('sbPracPark')||''), wind:String(localStorage.getItem('sbPracWind')||'')+' '+String(localStorage.getItem('sbPracMph')||''), ball:String(localStorage.getItem('sbPracBall')||''), hit:p?p.name:'', hand:(()=>{ try{ return HAND(); }catch(e){ return 0; } })(),
    s:D.log.map(e=>[e.k,e.d,e.l,e.p,e.c,e.r,e.ev,e.la,e.sp,e.ft,'RWB'[e.v],e.wm,e.wd].join(',')).join(';')}; };
})();
