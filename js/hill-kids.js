/* ==== hillkids 2026-12-22 (DW: "for the championship have a bunch of kids and a dog chase the balls that land on the hill by the flags") ====
   Champions Stadium (Built) only, the left field hill with the pennants. Kids and a golden retriever hang out on the grass; when a home run
   is coming down on the hill they take off after it. One kid comes up with the ball and holds it up, or the dog gets there first and runs off with it.
   DW 2026-12-22: "make only half the kids most near it run after it and the others sort of start to then stop" and "only for championship matchups at
   champions": ON only while the lobby marks this turn as a bracket's championship matchup (window.__frOn, js/final-round.js, and sbFinal.m).
   ?kids=1 / ?kids=0 on the address forces it on or off (previews, tests).
   Smoothness: everything is built once with the park (4 shapes + a shadow, 5 draw calls in all) and only moves while the 3D field view is drawn,
   so the batter screen has nothing extra to do. What happens comes from where the ball lands, so a replay shows the same chase. */
(function(){
  const Q=new URLSearchParams(location.search);
  const want=()=>{ const q=Q.get('kids'); return q==='1' ? true : q==='0' ? false : !!window.__frOn && match(); };
  const match=()=>{ try{ return !!(JSON.parse(localStorage.getItem('sbFinal')||'null')||{}).m; }catch(e){ return false; } };   /* a bracket's championship game, not the last round of a rounds derby (DW: "only for championship matchups") */

  const A0=-50, A1=-20.5, D0=4, D1=122, STEP=1/60, HOLD=4, SHOW=1.7;   /* the part of the hill they use (degrees, feet behind the fence); longest wait after the ball lands; how long the winner is shown */
  let X=null, K=null, ready=false, on=false, cur=null, plan=null, simT=0, wall=0;
  const rad=Math.PI/180, clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,k)=>a+(b-a)*k;
  const rng=s=>()=>{ s=(s+0x6D2B79F5)|0; let t=Math.imul(s^(s>>>15),1|s); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; };
  const gnd=(x,y)=>{ try{ return Math.max(0,window.__chGround(x,y)||0); }catch(e){ return 0; } };
  const spot=(a,d)=>{ const r=X.fenceR(a)+1+d; return [r*Math.sin(a*rad), r*Math.cos(a*rad)]; };
  /* keep them on the hill: never through the fence or off the sides */
  function keepOn(o){ const a=Math.atan2(o.x,o.y)/rad, r=Math.hypot(o.x,o.y), a2=clamp(a,A0,A1), rf=X.fenceR(Math.max(-45,a2))+1, r2=clamp(r,rf+D0,rf+D1); if(a2!==a||r2!==r){ o.x=r2*Math.sin(a2*rad); o.y=r2*Math.cos(a2*rad); } }

  /* who they are: angle, feet behind the fence, height, top speed (ft/s), shirt, shorts, skin, hair, style (0 short hair, 1 ponytail, 2 ball cap), sitting */
  const KIDS=[
    [-43,34,4.5,16.5,0xd62128,0x23304f,0xe8b48c,0x5a3a20,2,0],[-41.6,40,3.9,14.5,0xf2c230,0x3a4a78,0xf0c39c,0xc99a4a,1,0],
    [-38.4,28,4.8,17.0,0x2f7de0,0x2c2c30,0x8a5a3a,0x17120f,0,0],[-36.4,46,3.6,13.5,0xf47b20,0x4d5b3a,0xf0c39c,0x9c5a2a,0,1],
    [-35.0,45,4.1,14.5,0xe85fa8,0x5a6aa8,0xd89f78,0x2a1a12,1,1],[-32.4,32,4.6,16.0,0x35b36a,0x23304f,0xc48a62,0x1b1410,2,0],
    [-30.2,50,4.2,15.5,0xf4f4f2,0xb02a30,0x6e452c,0x120d0a,0,0],[-27.6,36,4.7,16.5,0x7a4fc0,0x2c2c30,0xf0c39c,0x6e4524,2,0],
    [-26.4,42,3.8,14.0,0x48c4d8,0xe9e4d8,0xe8b48c,0xd8b060,1,0]];
  const DOG=[-34.0,24], GOLD=0xc98a3c, GOLD2=0xe3b56c;

  /* ---------- shapes: each is ONE instanced mesh shared by everybody ---------- */
  function build(){ X=window.__F3X; if(K || !X || !X.PARK || !X.PARK.champ || typeof window.__chGround!=='function') return; const T=X.THREE, lite=!!(window.__phone||window.__XLITE), list=lite?KIDS.slice(0,6):KIDS;
    const P=(pts,n)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n);
    const limb=P([[0,-0.10],[0.6,-0.07],[0.95,0],[1,0.15],[0.95,0.45],[0.82,0.85],[0.74,1],[0.48,1.07],[0,1.1]],10);      // thick end first
    const torso=P([[0,-0.03],[0.72,-0.02],[0.9,0.06],[0.86,0.3],[0.93,0.6],[1,0.82],[0.8,0.96],[0.42,1.04],[0,1.06]],14);   // hips to shoulders
    const ballG=new T.SphereGeometry(1,16,12), dome=new T.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI*0.56);                // head, hands, shoes / hair, caps
    const n=list.length, grp=new T.Group(), mk=(g,c)=>{ const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:0xffffff,fog:false}),c); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled=false; grp.add(m); m.setColorAt(0,new T.Color(1,1,1)); return m; };
    const sh=new T.InstancedMesh(new T.CircleGeometry(1,16).rotateX(-Math.PI/2), new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.28,depthWrite:false,fog:false}), n+1); sh.frustumCulled=false; sh.renderOrder=1; grp.add(sh);
    K={ T, grp, list, limb:mk(limb,n*15+24), torso:mk(torso,n+2), ball:mk(ballG,n*9+8), dome:mk(dome,n), sh, i:{}, paint:true, m:new T.Matrix4(), c:new T.Color(), who:[], dog:null };
    home(); draw(); X.scene.add(grp); }

  /* the ball's streak would stand in front of them: gone a moment after the ball is down, back for the next hit */
  let streak=true; function trails(v){ if(v===streak) return; streak=v; try{ if(X.trail) X.trail.visible=v; const g=X.scene.getObjectByName('finalRound'); if(g) g.traverse(o=>{ if(o.isPoints && o.material.isShaderMaterial) o.visible=v; }); }catch(e){} }
  function home(){ K.who=K.list.map((k,i)=>{ const [x,y]=spot(k[0],k[1]); return {i, x, y, vx:0, vy:0, sp:0, h:k[2], top:k[3], sit:k[9], run:0, up:0, ph:i*1.7, face:Math.atan2(-x,-y)+((i*37)%11-5)*0.05, jump:0, st:'idle', re:0}; });
    const [x,y]=spot(DOG[0],DOG[1]); K.dog={dog:true, x, y, vx:0, vy:0, sp:0, h:2.1, top:29, run:0, up:0, ph:0, face:Math.atan2(-x,-y)+0.6, jump:0, st:'idle', re:0}; cur=null; plan=null; }

  /* ---------- the chase ---------- */
  function ballAt(t){ const S=plan.S; if(t>=plan.tE) return S[S.length-1]; let i=plan.bi||0; if(S[i].t>t) i=0; while(i<S.length-2 && S[i+1].t<=t) i++; plan.bi=i; const a=S[i], b=S[i+1], u=b.t>a.t?clamp((t-a.t)/(b.t-a.t),0,1):0; return {x:mix(a.x,b.x,u), y:mix(a.y,b.y,u), h:mix(a.h,b.h,u)}; }
  function start(fl){ home(); cur=fl; simT=0; plan=null; const S=fl.samples; if(!fl.hr || fl.foul || !S || S.length<3) return;
    if(!fl.hillRest) return; const E=S[S.length-1], hit=S.find(q=>q.h<=gnd(q.x,q.y)+0.02 && gnd(q.x,q.y)>0.5); if(!hit) return; const tL=hit.t;   /* when it first comes down on the hill */ plan={S, tL, tE:E.t, pick:null, by:null};
    const L=ballAt(tL), r=rng(Math.round(L.x*37)*7919+Math.round(L.y*53)); plan.r=r; plan.L=L; plan.dogWins=r()<0.35; if(window.__hkDog!=null) plan.dogWins=!!window.__hkDog;   /* __hkDog: for testing */ plan.dogDir=r()<0.5?-1:1; plan.say=rng(Math.round(L.x*61)*3571+Math.round(L.y*29)+17)()<1/3; if(window.__hkSay!=null) plan.say=!!window.__hkSay;   /* DW 12-22: 1 time in 3 that the dog gets it, Brodie says so (__hkSay: for testing) */
    /* the half nearest to where it comes down go for it; the others take a few steps, see they won't get there, and pull up to watch */
    const near=K.who.slice().sort((a,b)=>Math.hypot(a.x-L.x,a.y-L.y)-Math.hypot(b.x-L.x,b.y-L.y)), half=Math.ceil(near.length/2);
    near.forEach((w,i)=>{ w.stop=i<half?null:0; w.re=tL-2.3+r()*0.8+(w.sit?0.35:0); if(w.stop!=null){ w.re+=0.25; w.stop=w.re+0.55+r()*0.45; } }); K.dog.re=tL-(plan.dogWins?2.1:1.0);
    if(!(window.__DBX&&window.__DBX.timed&&window.__DBX.timed())) fl.critUntil=Math.max(fl.critUntil||0,tL+HOLD);   /* the hit view waits for them (never on the clock in a Timed derby) */ plan.keep0=fl.critUntil;
    plan.bark=[tL-0.9,tL-0.6]; }
  function go(o,tx,ty,top,dt,stop){ const dx=tx-o.x, dy=ty-o.y, d=Math.hypot(dx,dy), want=d<(stop||0.5)?0:Math.min(top,d*4), ux=d>1e-3?dx/d:0, uy=d>1e-3?dy/d:0, ac=o.dog?60:26, k=Math.min(1,ac*dt/Math.max(1,Math.hypot(ux*want-o.vx,uy*want-o.vy)));
    o.vx+=(ux*want-o.vx)*k; o.vy+=(uy*want-o.vy)*k; }
  function turn(o,a,k){ let d=(a-o.face)%(Math.PI*2); if(d>Math.PI) d-=Math.PI*2; if(d<-Math.PI) d+=Math.PI*2; o.face+=d*k; }
  function sim(t,dt){ const D=K.dog, all=K.who.concat([D]), p=plan, picked=p.pick!=null, B=ballAt(t+(t<p.tL?p.tL-t:0.25)), N=ballAt(t);
    for(const o of all){ const on=t>=o.re; let cheer=0;
      if(!on){ o.vx=o.vy=0; if(t>p.tL-3) turn(o,Math.atan2(N.x-o.x,N.y-o.y),dt*4); }
      else if(o.stop!=null && t>=o.stop){ go(o,o.x,o.y,0,dt,1); const q=picked?p.by:N; if(o.sp<3) turn(o,Math.atan2(q.x-o.x,q.y-o.y),dt*5); }
      else if(!picked){ const gap=t<p.tL?6:0; go(o,B.x,B.y,o.top,dt,gap); }
      else if(p.by===D){ if(o===D){ const a=Math.atan2(o.x,o.y)/rad; if((a<A0+4&&p.dogDir<0)||(a>A1-4&&p.dogDir>0)) p.dogDir*=-1;   /* he takes off along the hill, weaving */
            const q=(a+p.dogDir*5)*rad, R=Math.hypot(p.px,p.py)+Math.sin((t-p.pick)*4)*7; go(o,R*Math.sin(q),R*Math.cos(q),21,dt,0); } else go(o,D.x,D.y,o.top,dt,6); }
      else if(o===p.by){ o.vx*=1-6*dt; o.vy*=1-6*dt; cheer=1; turn(o,Math.atan2(-o.x,-o.y),dt*7); }   /* the winner turns to home plate and holds it up */
      else if(o===D){ const a=(t-p.pick)*3.2+1; go(o,p.by.x+Math.sin(a)*8,p.by.y+Math.cos(a)*8,20,dt,0); }   /* the dog runs circles round the winner */
      else { const d=Math.hypot(o.x-p.by.x,o.y-p.by.y); go(o,p.by.x,p.by.y,o.top,dt,8); if(d<13){ cheer=(o.i%3)?1:0.55; turn(o,Math.atan2(p.by.x-o.x,p.by.y-o.y),dt*6); } }
      for(const q of all) if(q!==o){ const dx=o.x-q.x, dy=o.y-q.y, d=Math.hypot(dx,dy), m=3.4; if(d<m && d>1e-3){ const f=(m-d)*0.5*Math.min(1,dt*14); o.x+=dx/d*f; o.y+=dy/d*f; } }   /* nobody runs through anybody */
      o.x+=o.vx*dt; o.y+=o.vy*dt; keepOn(o); o.sp=Math.hypot(o.vx,o.vy); if(o.sp>1.5) turn(o,Math.atan2(o.vx,o.vy),Math.min(1,dt*12));
      o.ph+=dt*(o.dog?(o.sp*0.62):(o.sp*1.9/o.h*1.35)); o.run+=(clamp(o.sp/(o.dog?14:9),0,1)-o.run)*Math.min(1,dt*10); o.up+=(cheer-o.up)*Math.min(1,dt*9);
      if(on||o.sp>0.5) o.sit=Math.max(0,(o.sit||0)-dt*3.2); o.jump=o.up>0.4?Math.abs(Math.sin((t+(o.i||0)*0.21)*6.2))*0.85*o.up:0; }
    if(!picked && t>p.tL+0.55 && N.h-gnd(N.x,N.y)<2.4){ let best=null, bd=3.4; for(const o of all){ if(o===D ? !p.dogWins : (p.dogWins && t<p.tL+1.8)) continue;   /* the dog's ball: the kids only get it if he is late */ const d=Math.hypot(o.x-N.x,o.y-N.y)-(o===D?0.8:0); if(d<bd){ bd=d; best=o; } }
      if(best){ p.pick=t; p.by=best; p.px=N.x; p.py=N.y; p.bark.push(t+0.35,t+0.62,t+1.15); if(p.keep0!=null) cur.critUntil=t+SHOW; if(best===D && p.say) dogCall(t); } }
    if(t>p.tL && cur.goneT==null) cur.goneT=1e9;   /* DW 12-22: they keep it, so no ball is left lying on the hill once the batter/pitcher screen is back */
    while(p.bark.length && t>=p.bark[0]){ const b=p.bark.shift(); if(t-b<0.3 && !(p.by===D && b>p.pick)) bark(); } }   /* no barking with a ball in his mouth */

  /* ---------- drawing: joints worked out here, then one matrix per part ---------- */
  function seg(M,ax,ay,az,bx,by,bz,r,col,rz){ r*=K.rs; const i=M.__n++, dx=bx-ax, dy=by-ay, dz=bz-az, l=Math.hypot(dx,dy,dz)||1e-4, ux=dx/l, uy=dy/l, uz=dz/l;
    let hx=K.fx, hy=0, hz=K.fz, q=hx*ux+hz*uz; hx-=q*ux; hy-=q*uy; hz-=q*uz; let hl=Math.hypot(hx,hy,hz); if(hl<0.05){ hx=0; hy=1; hz=0; q=uy; hx-=q*ux; hy-=q*uy; hz-=q*uz; hl=Math.hypot(hx,hy,hz)||1; } hx/=hl; hy/=hl; hz/=hl;   // front of the part
    const sx=uy*hz-uz*hy, sy=uz*hx-ux*hz, sz=ux*hy-uy*hx, w=r*(rz||1), e=M.instanceMatrix.array, o=i*16;
    e[o]=sx*w; e[o+1]=sy*w; e[o+2]=sz*w; e[o+3]=0; e[o+4]=dx; e[o+5]=dy; e[o+6]=dz; e[o+7]=0; e[o+8]=hx*r; e[o+9]=hy*r; e[o+10]=hz*r; e[o+11]=0; e[o+12]=ax; e[o+13]=ay; e[o+14]=az; e[o+15]=1; tint(M,i,col); }
  function blob(M,x,y,z,rs,ru,rf,col,tilt){ rs*=K.rs; ru*=K.rs; rf*=K.rs; const i=M.__n++, e=M.instanceMatrix.array, o=i*16, c=Math.cos(tilt||0), s=Math.sin(tilt||0), fx=K.fx, fz=K.fz;   // side, up, front radii; tilt leans the top forward
    e[o]=fz*rs; e[o+1]=0; e[o+2]=-fx*rs; e[o+3]=0; e[o+4]=fx*s*ru; e[o+5]=c*ru; e[o+6]=fz*s*ru; e[o+7]=0; e[o+8]=fx*c*rf; e[o+9]=-s*rf; e[o+10]=fz*c*rf; e[o+11]=0; e[o+12]=x; e[o+13]=y; e[o+14]=z; e[o+15]=1; tint(M,i,col); }
  function tint(M,i,col){ if(K.paint){ K.c.setHex(col); M.setColorAt(i,K.c); } }
  function kid(o){ const k=K.list[o.i], H=o.h*K.S, g=gnd(o.x,o.y), fx=K.fx=Math.sin(o.face), fz=K.fz=-Math.cos(o.face), rx=-fz, rz=fx, R=o.run, st=1-(o.sit||0), sit=1-st, ph=o.ph, up=o.up, idle=(1-R)*(1-up);
    const [ , , , ,shirt,pants,skin,hair,style]=k, U=H/4.4, breathe=Math.sin(wall*1.9+o.i)*0.02*idle, bob=R*Math.abs(Math.cos(ph))*0.16*U+o.jump*K.S;
    const lean=R*0.24-sit*0.12+Math.sin(wall*0.9+o.i*2)*0.03*idle, hip=mix(H*0.47,0.38*U,sit)+bob;
    const at=(f,s,u)=>[o.x+0+fx*f+rx*s, g+u, -o.y+fz*f+rz*s];   // front, right, up (scene axes)
    const hp=[0,0,hip], tl=H*0.29, shF=Math.sin(lean)*tl, shU=hip+Math.cos(lean)*tl;
    { const a=at(0,0,hip-0.08*U), b=at(shF,0,shU+0.03*U); seg(K.torso,...a,...b,0.33*U,shirt,1.34); }
    for(const s of [-1,1]){ const q=ph+(s>0?Math.PI:0), th=mix(Math.sin(q)*0.95*R+0.18*R, 1.42, sit)-up*o.jump*0.3, kn=mix((0.35+0.95*Math.max(0,Math.cos(q)))*R+0.06, 1.75, sit)+up*o.jump*0.9, tL=H*0.235, sL=H*0.225, hs=s*0.17*U;
      const kf=Math.sin(th)*tL, ku=hip-Math.cos(th)*tL, af=kf+Math.sin(th-kn)*sL, au=ku-Math.cos(th-kn)*sL, sp=s*(0.03+0.05*idle)*U;
      const A=at(0,hs,hip), B=at(kf,hs+sp*0.5,ku), C=at(af,hs+sp,Math.max(0.12*U,au)), M1=at(kf*0.8,hs+sp*0.4,mix(hip,ku,0.8));
      seg(K.limb,...A,...B,0.155*U,skin); seg(K.limb,...A,...M1,0.2*U,pants); seg(K.limb,...B,...C,0.115*U,skin);
      const F=at(af+0.11*U,hs+sp,Math.max(0.1*U,au-0.03*U)); blob(K.ball,...F,0.115*U,0.1*U,0.24*U,o.i%2?0xf2f2f0:0x2a2a2e,0);
      /* arms: pump while running, hang when idle, both up when cheering (the winner holds the ball in the right hand) */
      const win=plan&&plan.by===o, wave=Math.sin(wall*9+o.i+s)*0.16, hi=up*(win&&s<0?0.25:1), aS=mix(-Math.sin(q)*1.0*R+0.08+sit*0.75, 2.85, hi), el=mix(1.45*R+0.18+sit*0.35, 0.25, hi), out=(0.10+0.22*hi+wave*hi)*s, uL=H*0.165, fL=H*0.155, ss=s*0.36*U;
      const ef=shF+Math.sin(aS)*uL, eu=shU-0.07*U-Math.cos(aS)*uL+breathe, wf=ef+Math.sin(aS+el*(1-hi*0.7))*fL, wu=eu-Math.cos(aS+el*(1-hi*0.7))*fL, S=at(shF,ss,shU-0.07*U), E=at(ef,ss+out*uL,eu), W=at(wf,ss+out*(uL+fL)-s*0.1*R*U,wu), Sl=at(mix(shF,ef,0.62),ss+out*uL*0.62,mix(shU-0.07*U,eu,0.62));
      seg(K.limb,...S,...E,0.098*U,skin); seg(K.limb,...S,...Sl,0.135*U,shirt); seg(K.limb,...E,...W,0.082*U,skin); blob(K.ball,...W,0.09*U,0.1*U,0.09*U,skin,0); if(s>0) o.hand=[W[0],W[1]+0.2*U,W[2]]; }
    { const nk=at(shF+0.02,0,shU), hF=shF+Math.sin(lean)*0.2*U+0.03*U, hU=shU+H*0.118, hd=at(hF,0,hU), r=H*0.083, tilt=up*-0.25+(plan&&!plan.pick&&R<0.3?-0.2:0);
      seg(K.limb,...nk,...hd,0.1*U,skin); blob(K.ball,...hd,r*0.93,r*1.12,r,skin,tilt);
      for(const s of [-1,1]){ const e=at(hF+r*0.93,s*r*0.36,hU+r*0.12); blob(K.ball,...e,r*0.1,r*0.13,r*0.07,0x1a1410,0); }
      const top=at(hF-r*0.1,0,hU+r*0.12); blob(K.dome,...top,r*1.05,r*1.13,r*1.1,style===2?shirt:hair,-0.38);
      if(style===1){ const a=at(hF-r*0.95,0,hU+r*0.45), b=at(hF-r*(1.35+R*0.9),Math.sin(ph)*0.14*R*U,hU-r*(1.0-R*0.7)); seg(K.limb,...a,...b,r*0.36,hair); }
      else if(style===2){ const a=at(hF+r*0.75,0,hU+r*0.42), b=at(hF+r*1.75,0,hU+r*0.34); seg(K.limb,...a,...b,r*0.17,shirt,4.2); }
      else { const a=at(hF-r*0.5,0,hU+r*0.2), b=at(hF-r*0.66,0,hU-r*0.45); seg(K.limb,...a,...b,r*0.56,hair,1.35); } }
    shade(o.x,o.y,g,0.62*U*(1-0.3*Math.min(1,bob))); }
  function dog(o){ const g=gnd(o.x,o.y), fx=K.fx=Math.sin(o.face), fz=K.fz=-Math.cos(o.face), rx=-fz, rz=fx, R=o.run, ph=o.ph, Z=K.S, at=(f,s,u)=>[o.x+(fx*f+rx*s)*Z, g+u*Z, -o.y+(fz*f+rz*s)*Z];
    const bob=R*(0.18+0.22*Math.sin(ph)), pit=R*0.16*Math.cos(ph), hu=1.62+bob, F=1.0, Bk=-0.95, fu=hu+pit, bu=hu-pit-0.03;
    { const a=at(Bk,0,bu), b=at(F,0,fu); seg(K.limb,...b,...a,0.44,GOLD,0.86); const c=at(F*0.72,0,fu-0.14), d=at(F*1.22,0,fu+0.1); seg(K.limb,...c,...d,0.42,GOLD2,0.8); }
    const pant=Math.sin(wall*11)*0.02*(1-R), hU=fu+0.72-R*0.2+pant, hF=F+0.78; { const a=at(F+0.1,0,fu+0.12), b=at(hF-0.05,0,hU-0.05); seg(K.limb,...a,...b,0.3,GOLD); const h=at(hF,0,hU); blob(K.ball,...h,0.27,0.28,0.33,GOLD,0.1);
      const m0=at(hF+0.18,0,hU-0.07), m1=at(hF+0.62,0,hU-0.14), n=at(hF+0.68,0,hU-0.09); seg(K.limb,...m0,...m1,0.16,GOLD2); blob(K.ball,...n,0.06,0.055,0.05,0x15100e,0); o.hand=at(hF+0.74,0,hU-0.2);
      for(const s of [-1,1]){ const e0=at(hF-0.05,s*0.22,hU+0.16), e1=at(hF-0.1-R*0.2,s*(0.33+0.08*R),hU-0.2+R*0.22*Math.max(0,Math.sin(ph))); seg(K.limb,...e0,...e1,0.12,0xa8692a,0.5+0.2); const y=at(hF+0.26,s*0.14,hU+0.09); blob(K.ball,...y,0.04,0.045,0.035,0x15100e,0); } }
    const legs=[[F*0.86,-1,0],[F*0.86,1,0.55],[Bk*0.92,-1,Math.PI*0.95],[Bk*0.92,1,Math.PI*0.95+0.5]];
    for(const [lf,s,p] of legs){ const q=ph+p, fr=lf>0, th=Math.sin(q)*0.95*R+(fr?0.05:-0.12)*(1-R), kn=(0.25+0.85*Math.max(0,Math.cos(q)))*R*(fr?-1:1)*-1, u0=(fr?fu:bu)-0.2, L1=0.72, L2=0.72, kf=lf+Math.sin(th)*L1, ku=u0-Math.cos(th)*L1, a2=th-kn, pf=kf+Math.sin(a2)*L2, pu=Math.max(0.08,ku-Math.cos(a2)*L2);
      const a=at(lf,s*0.2,u0), b=at(kf,s*0.22,ku), c=at(pf,s*0.22,pu); seg(K.limb,...a,...b,fr?0.17:0.22,GOLD); seg(K.limb,...b,...c,0.11,GOLD2); const w=at(pf+0.07,s*0.22,pu); blob(K.ball,...w,0.1,0.08,0.15,GOLD2,0); }
    { const wag=Math.sin(wall*(o.st==='idle'?9:14))*0.35, a=at(Bk-0.1,0,bu+0.18), b=at(Bk-0.75,wag*0.6,bu+0.42+R*0.05), c=at(Bk-1.25,wag*1.1,bu+0.72-R*0.2); seg(K.limb,...b,...a,0.16,GOLD); seg(K.limb,...b,...c,0.18,GOLD2); }
    { const a=at(F+0.18,0,fu+0.02), b=at(F+0.3,0,fu+0.14); seg(K.limb,...a,...b,0.34,0xc8202e,0.95); }   // red collar
    shade(o.x,o.y,g,1.15*Z); }
  function shade(x,y,g,r){ const e=0.8, gx=(gnd(x+e,y)-gnd(x-e,y))/(2*e), gy=(gnd(x,y+e)-gnd(x,y-e))/(2*e), i=K.sh.__n++, a=K.sh.instanceMatrix.array, o=i*16; a.set([r,gx*r,0,0, 0,1,0,0, 0,-gy*r,r,0, x,g+0.09,-y,1],o); }   // lies on the slope
  /* true size up close (chase and zoom cameras); from home plate, 440 ft away, never under ~17 picture dots for a 4.4 ft kid (the ball has the same kind of rule), at most double size */
  function size(){ try{ const c=X.camera, H=Math.max(200,X.renderer.domElement.clientHeight||600), p=X.W(-215,325,14), px=2*Math.tan((c.fov||45)*rad/2)*c.position.distanceTo(p)/H; return clamp(17*px/4.4,1,2); }catch(e){ return 1.6; } }
  function draw(){ for(const M of [K.limb,K.torso,K.ball,K.dome,K.sh]) M.__n=0; K.S=size(); K.rs=1; for(const o of K.who) kid(o); K.rs=K.S; dog(K.dog);
    for(const M of [K.limb,K.torso,K.ball,K.dome,K.sh]){ M.count=M.__n; M.instanceMatrix.needsUpdate=true; if(K.paint && M.instanceColor) M.instanceColor.needsUpdate=true; } K.paint=false; }

  /* Brodie, after the distance call if he is still on it (never cuts it, never in a Timed derby); once per homer, not again in a replay. The hit view waits for him. */
  function dogCall(t){ try{ const B=window.__BR; if(!B || !B.active() || cur.dogSaid || (window.__DBX&&window.__DBX.timed&&window.__DBX.timed())) return; cur.dogSaid=true; const w=B.busy()?clamp((B.endsAt-performance.now())/1000,0,3):0;
    B.play(['dog_got_it'],{text:'The dog got that one!', prot:true}); if(plan.keep0!=null) cur.critUntil=t+Math.max(SHOW,w+1.9); }catch(e){} }

  /* two quick woofs: a rough voice that drops in pitch through a throat filter, with a breath of noise */
  let nb=null;
  function bark(){ try{ const AC=window.__sbAudio?window.__sbAudio():null; if(!AC || AC.state!=='running') return; const t=AC.currentTime+0.01, p=0.94+Math.random()*0.12, o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(), out=AC.createGain(); out.gain.value=0.3; out.connect(AC.destination);
    o.type='sawtooth'; o.frequency.setValueAtTime(300*p,t); o.frequency.linearRampToValueAtTime(520*p,t+0.03); o.frequency.exponentialRampToValueAtTime(190*p,t+0.16); f.type='bandpass'; f.Q.value=1.6; f.frequency.setValueAtTime(700,t); f.frequency.linearRampToValueAtTime(1250,t+0.04); f.frequency.exponentialRampToValueAtTime(520,t+0.17);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(1,t+0.018); g.gain.exponentialRampToValueAtTime(0.0001,t+0.19); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t+0.2);
    if(!nb || nb.sampleRate!==AC.sampleRate){ nb=AC.createBuffer(1,Math.ceil(AC.sampleRate*0.14),AC.sampleRate); const d=nb.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(AC.sampleRate*0.035)); }
    const s=AC.createBufferSource(), nf=AC.createBiquadFilter(), ng=AC.createGain(); s.buffer=nb; nf.type='bandpass'; nf.frequency.value=1500; nf.Q.value=0.8; ng.gain.value=0.35; s.connect(nf); nf.connect(ng); ng.connect(out); s.start(t); }catch(e){} }

  /* called by the 3D park (js/field3d.js): once when it is built, before every field-view frame, and before a batter-screen picture is made */
  const set=()=>{ on=want(); try{ if(on && ready && !K) build(); }catch(e){ console.error('hillkids',e); ready=false; K=null; } if(K && K.grp.visible!==on){ K.grp.visible=on; if(on){ home(); draw(); } } };
  window.__hkBuild=function(){ ready=true; set(); };
  const clip=()=>{ try{ const B=window.__BR; if(on && B && B.addKeys && !B.buf.dog_got_it){ B.addKeys(['dog_got_it']); B.preload(['dog_got_it']); } }catch(e){} };   /* loaded ahead, between pitches */
  /* a game kept open between turns can become (or stop being) the championship matchup: looked at once a second, never while a ball is in the air */
  (window.__every||((f,ms)=>setInterval(f,ms)))(()=>{ if(ready && want()!==on && !(window.__F3X&&window.__F3X.flight)) set(); if(on && ready) clip(); },1000);
  window.__hkTick=function(now){ if(!K || !on) return; const fl=X.flight; wall=now/1000;
    if(fl){ const t=fl.lastT!=null?fl.lastT:0; if(fl!==cur || t<simT-0.5){ fl.goneT=fl.goneT===1e9?null:fl.goneT; trails(true); start(fl); }
      if(plan && t>plan.tL+0.3) trails(false);
      if(plan){ if(t>plan.tL-3.2){ simT=Math.max(simT,plan.tL-3.2); let n=0; while(simT+STEP<=t && n++<400){ simT+=STEP; sim(simT,STEP); } }
        if(plan.pick!=null){ draw(); const h=plan.by.hand, b=X.ball; if(h && b){ const k=clamp((t-plan.pick)/0.28,0,1), e=k*k*(3-2*k), p=b.position; p.set(mix(p.x,h[0],e),mix(p.y,h[1],e),mix(p.z,h[2],e)); }   /* scooped up, not snapped */ return; } } else simT=t; } else trails(true);
    draw(); };
  /* Follow the ball only: as the ball comes down on the hill the chase camera glides in on the kids (the locked field view is never touched) */
  window.__hkCam=function(){ if(!K || !on || !plan || cur!==X.flight || simT<plan.tL-0.7 || window.__hkNoCam) return null; const o=plan.pick!=null?plan.by:plan.L, r=Math.hypot(o.x,o.y), u=1-38/r, g=gnd(o.x,o.y);
    return [X.W(o.x*u,o.y*u,g+9), X.W(o.x,o.y,g+3)]; };
  window.__hkStill=function(){ if(!K || !on || X.flight) return; home(); draw(); };
  window.__hk=()=>({K,plan,cur,simT});   /* for testing */
})();
