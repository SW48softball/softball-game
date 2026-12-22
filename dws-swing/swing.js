/* DW's Swing (DW 2026-12-22): DW's own practice rules. NOT part of the game: dws-swing/index.html adds this file to
   Hit Now in DW's own browser only; index.html, js/ and lobby/ never load it.
   - Home run % by swing, strike spot, pitch height and ms off come from DW's sheet ("Melbourne HR % (DW)").
     Each number is what the average of 22 hitters does at Melbourne at night with no wind; hitter, park and wind still count.
     How: the game's own hit is moved by a "quality" q from -1 to 1 (TBL, one per ms). Above 0 = closer to that hitter's best
     exit speed at a 29 degree launch and kept fair; below 0 = lower and a little softer. The flight itself is untouched.
   - Gap and Go Power picks the gap by the pitch: inside = pull gap, outside = other gap; early/late moves it toward the line or center.
   - Cut is a switch (Del), not a swing: 15 points off every %, about 20 ft more carry. */
(function(){
  if(window.__DWS) return;
  const D=window.__DWS={cut:false, log:[], T:window.__DWS_T||null};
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
      const o=D.move(r,D.q(c,t.d,D.cut),best(bv),D.cut), a=Math.abs(t.d); D.bb=o;
      if(Math.abs(o.spray)<=45 && /fouled/.test(t.lbl)) t.lbl=a<=15?'perfect timing':a<=45?'good timing':a<=90?'ok timing':'bad timing';
      if(D.cur){ D.cur.c=D.cut?1:0; D.cur.ev=o.ev; D.cur.la=o.la; D.cur.sp=o.spray; if(Math.abs(o.spray)>45) D.cur.r='F'; }
      return o; }catch(e){ console.warn('dws',e); return r; } };
  D.best=best;
  /* cut switch: Del (or the keypad's Del), the old Cut button, a controller's cut button */
  D.toggle=function(){ D.cut=!D.cut; draw(); };
  const sk0=swingKey; swingKey=function(t){ if(t==='cut'){ if(!D.lastT || performance.now()-D.lastT>250){ D.lastT=performance.now(); D.toggle(); } return; } return sk0.apply(this,arguments); };
  /* the derby's key filter (index.html "dbkeys") runs first and swallows Del with stopImmediatePropagation, so catch it there */
  const isDel=e=>e.code==='Delete'||e.code==='NumpadDecimal', sip=Event.prototype.stopImmediatePropagation;
  KeyboardEvent.prototype.stopImmediatePropagation=function(){ if(isDel(this) && this.type==='keydown' && !this.repeat && D.lastE!==this){ D.lastE=this; D.toggle(); } return sip.call(this); };
  addEventListener('keydown',e=>{ const c=e.code; if(/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')) return;
    if(isDel(e)){ e.preventDefault(); e.stopImmediatePropagation(); }
    else if((c==='Digit4'||c==='Numpad4') && e.isTrusted){ e.preventDefault(); e.stopImmediatePropagation(); } },true);
  const tag=document.createElement('div'); tag.id='dwsTag'; tag.style.cssText="position:fixed;left:36%;bottom:10px;transform:translateX(-50%);z-index:70;pointer-events:none;padding:7px 16px;border-radius:9px;font:800 19px/1 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.04em;color:#fff;box-shadow:0 3px 12px rgba(0,0,0,.5)"; document.body.appendChild(tag);
  function draw(){ tag.textContent=D.cut?"DW'S SWING \u00b7 CUT ON (+20 FT, -15%)":"DW'S SWING \u00b7 CUT OFF (DEL)"; tag.style.background=D.cut?'rgba(200,40,30,.95)':'rgba(20,40,66,.9)';
    document.querySelectorAll('[data-s="cut"]').forEach(b=>{ const v='<b>Del</b>Cut: '+(D.cut?'ON':'off'); if(b.innerHTML!==v){ b.innerHTML=v; b.title='Cut on or off: 15 points off every home run %, about 20 ft farther'; } }); document.querySelectorAll('#touch button[data-key="4"]').forEach(b=>{ if(b.closest('.kg,.row') && !/Stop/.test(b.textContent)){ const v=D.cut?'Cut ON':'Cut off'; if(b.textContent!==v) b.textContent=v; } }); }
  draw(); setInterval(draw,700);
  /* this practice stays out of the regular Hit Now totals; it is kept on its own (index.html saves out()) */
  for(const k of ['__tmQ','__tmB']){ const a=[]; a.push=()=>0; window[k]=a; }
  const me=()=>{ try{ const st=__DB.st; return st.list[st.i|0]||st.list[0]; }catch(e){ return null; } };
  const tr0=window.__tmRecord; window.__tmRecord=function(d,res,reason,b){ setPitch(res); D.cur=null; const r=tr0.apply(this,arguments); try{ if(b&&b.__wu) return r; let dT=d+ins*((window.__SPR||{}).loc??4); dT-=window.__keyPerfect(dT); const l=LOC(W)(ins), p=me();
      D.cur={k:(SWINGS[swingType]||{}).key, d:Math.round(dT), l:res.isStrike?l:l.toLowerCase(), p:Math.round(res.peakHeight*10)/10, ht:HT(res.peakHeight), c:D.cut?1:0, r:reason?'X':'N', ev:0, la:0, sp:0, ft:0, v:D.pick(), v2:l, h:p?p.name:'', hd:p?(p.hd|0):0}; D.log.push(D.cur); }catch(e){ console.warn('dws log',e); } return r; };
  const to0=window.__tmOut; window.__tmOut=function(hr){ const c=D.cur; try{ if(c && hr && c.r!=='H'){ c.r='H'; const go=()=>{ const p=me(); if(p && p.name===c.h && (p.hd|0)>c.hd) c.ft=(p.hd|0)-c.hd; }; go(); setTimeout(go,50); setTimeout(go,1500); } }catch(e){} return to0.apply(this,arguments); };
  /* right / wrong / bad swing for the pitch (DW 12-22): 7 inside, 8 middle, 9 outside; one off = wrong, two off = bad. 5 is right inside and outside, wrong on a middle strike */
  D.pick=function(){ const b=btn(), l=LOC(W)(ins); if(!b) return 0; if(b==='5') return l==='M'?1:0; return Math.abs('789'.indexOf(b)-'IMO'.indexOf(l)); };
  const vd=[['RIGHT SWING','#6dff8a'],['WRONG SWING','#ffd13a'],['BAD SWING','#ff6b5e']], LN={I:'inside',M:'middle',O:'outside'};
  const ct=document.getElementById('ctBox'); if(ct){ const put=()=>{ const c=D.cur; if(!c || ct.querySelector('.dws') || !ct.firstChild) return; const v=vd[c.v], e=document.createElement('div'); e.className='dws'; e.style.cssText='font-size:22px;line-height:1.1;margin-top:3px;color:'+v[1]; e.textContent=v[0]; const n=document.createElement('div'); n.className='l'; n.textContent=c.k+' on '+(c.v2==='M'?'a ':'an ')+LN[c.v2]+' pitch'; e.appendChild(n);
    const h=document.createElement('div'); h.className='l'; h.textContent={L:'LOW',M:'MEDIUM',H:'HIGH'}[c.ht]+' pitch ('+c.p.toFixed(1)+' ft)'; e.appendChild(h);   /* DW 12-22: pitch height, and always the ms (the game says "Right on time" within 15) */
    const m=ct.querySelector('.m'), a=Math.abs(c.d); if(m) m.textContent=a+' ms'+(c.d<0?' early':c.d>0?' late':''); ct.appendChild(e); }; new MutationObserver(put).observe(ct,{childList:true}); }
  D.out=function(){ const p=me(); return {n:D.log.length, tk:p?(p.tkAll|0):0, hr:D.log.filter(e=>e.r==='H').length, park:String(localStorage.getItem('sbPracPark')||''), wind:String(localStorage.getItem('sbPracWind')||'')+' '+String(localStorage.getItem('sbPracMph')||''), ball:String(localStorage.getItem('sbPracBall')||''), hit:p?p.name:'', hand:(()=>{ try{ return HAND(); }catch(e){ return 0; } })(),
    s:D.log.map(e=>[e.k,e.d,e.l,e.p,e.c,e.r,e.ev,e.la,e.sp,e.ft,'RWB'[e.v]].join(',')).join(';')}; };
})();
