/* ==== finalround 2026-12-20 (DW: "yes do all of these"): the final round of an online derby looks and sounds special ====
   On when the lobby marks this turn as the final (localStorage sbFinal {k: lobby turn key, e: event/slot}, same k as sbLobbyRound),
   or with ?final=1 on the URL (previews). Everything is set up ONCE when the round starts (smoothness first):
   1 light towers flare + soft spotlight on home plate   2 gold FINAL ROUND on the board strip and the derby box, gold trim on the wall
   3 Brodie: "Ladies and gentlemen, welcome to the FINAL ROUND!" then "Let's get ready to hit BOMBS!" before the first pitch
   4 louder crowd (js/sandbox-derby-ui.js), camera flashes, phone lights at night parks   5 gold trail on home runs
   6 red, white and blue half-fan bunting on the outfield wall   (7 fireworks for the champion: lobby/lobby.js)
   The 3D pieces go into the park scene before the batter-screen picture is made, so the batter screen shows them at no cost per frame. */
(function(){
  const LS=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, LSs=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
  const Q=new URLSearchParams(location.search);
  function fin(){ try{ return JSON.parse(LS('sbFinal')||'null'); }catch(e){ return null; } }
  function want(){ const q=Q.get('final'); if(q==='1') return true; if(q==='0') return false;
    if(!/[?&]mp=1/.test(location.search)) return false; const f=fin(); return !!(f && f.k && f.k===LS('sbLobbyRound')); }
  window.__frOn=want();
  const css=document.createElement('style');
  css.textContent='#derbyHud .frGold{color:#ffd23f;text-shadow:0 0 8px rgba(255,200,40,.75)}html.frOn #derbyHud{box-shadow:0 0 0 2px rgba(242,194,48,.85),0 0 26px rgba(242,194,48,.35)!important}';
  (document.head||document.documentElement).appendChild(css);
  const mark=()=>{ try{ document.documentElement.classList.toggle('frOn',!!window.__frOn); }catch(e){} }; mark();

  /* ---------- the 3D pieces ---------- */
  let FR=null, built=false;
  const rng=(s=>()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; })(20261220);
  const PTS=[]; for(let i=0;i<90;i++) PTS.push([rng(),rng(),rng(),rng()]);   /* the same stands spots for the 3D view and the batter-screen picture */
  function spots(X,n,off){ const out=[]; for(let i=0;i<n;i++){ const [u,v,w,p]=PTS[(i+off)%PTS.length], a=-43+86*u, r=X.fenceR(a)+28+v*70, h=X.fenceH(a)+7+w*20, ar=a*Math.PI/180, x=r*Math.sin(ar), y=r*Math.cos(ar); if(window.__chGround && window.__chGround(x,y)>0) continue;   /* DW 12-22 ("what are these other things?"): nobody stands on the Champions hill (v782), so no phone lights or flashes hang over it */
    out.push([x, y, h, p*6.283]); } return out; }
  function cv(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
  function dotCanvas(){ const c=cv(64,64), g=c.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.25,'rgba(255,255,255,.85)'); gr.addColorStop(0.6,'rgba(255,255,255,.18)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); return c; }
  function buntingCanvas(){ const W=512, H=300, c=cv(W,H), g=c.getContext('2d'), cx=W/2, rx=W/2-2, ry=H-4;
    const ring=(k0,k1,fill)=>{ g.beginPath(); g.ellipse(cx,0,rx*k1,ry*k1,0,0,Math.PI); if(k0>0) g.ellipse(cx,0,rx*k0,ry*k0,0,Math.PI,0,true); g.closePath(); g.fillStyle=fill; g.fill(); };
    ring(0.80,1.00,'#c8102e'); ring(0.62,0.80,'#f7f4ee'); ring(0.40,0.62,'#1f2f6b');
    /* centre: red and white pleats */
    for(let i=0;i<10;i++){ const a0=Math.PI*i/10, a1=Math.PI*(i+1)/10; g.beginPath(); g.moveTo(cx,0); g.ellipse(cx,0,rx*0.40,ry*0.40,0,a0,a1); g.closePath(); g.fillStyle=i%2?'#f7f4ee':'#c8102e'; g.fill(); }
    /* stars on the blue band */
    g.fillStyle='#fff'; for(let i=0;i<9;i++){ const a=Math.PI*(i+0.5)/9, x=cx+Math.cos(a)*rx*0.51, y=Math.sin(a)*ry*0.51, s=Math.max(5,ry*0.045);
      g.beginPath(); for(let k=0;k<10;k++){ const rr=k%2?s*0.42:s, t=-Math.PI/2+k*Math.PI/5; g.lineTo(x+Math.cos(t)*rr,y+Math.sin(t)*rr); } g.closePath(); g.fill(); }
    /* pleats: soft folds radiating from the top centre */
    g.save(); g.beginPath(); g.ellipse(cx,0,rx,ry,0,0,Math.PI); g.closePath(); g.clip();
    for(let i=0;i<22;i++){ const a0=Math.PI*i/22, a1=Math.PI*(i+1)/22, gr=g.createLinearGradient(cx+Math.cos(a0)*rx,Math.sin(a0)*ry,cx+Math.cos(a1)*rx,Math.sin(a1)*ry);
      gr.addColorStop(0,'rgba(0,0,0,.22)'); gr.addColorStop(0.5,'rgba(255,255,255,.10)'); gr.addColorStop(1,'rgba(0,0,0,.05)');
      g.beginPath(); g.moveTo(cx,0); g.lineTo(cx+Math.cos(a0)*rx*1.1,Math.sin(a0)*ry*1.1); g.lineTo(cx+Math.cos(a1)*rx*1.1,Math.sin(a1)*ry*1.1); g.closePath(); g.fillStyle=gr; g.fill(); }
    g.restore(); g.fillStyle='#d9d4c8'; g.fillRect(4,0,W-8,5);   /* the top hem */
    return c; }
  function goldCanvas(){ const c=cv(8,64), g=c.getContext('2d'), gr=g.createLinearGradient(0,0,0,64); gr.addColorStop(0,'#8a5d0c'); gr.addColorStop(0.3,'#f6d36a'); gr.addColorStop(0.5,'#fff3b8'); gr.addColorStop(0.72,'#e2a92a'); gr.addColorStop(1,'#7a510a'); g.fillStyle=gr; g.fillRect(0,0,8,64); return c; }

  function build(){ const X=window.__F3X; if(!X || FR || !window.__frOn) return false; const T=X.THREE, grp=new T.Group(); grp.name='finalRound'; const tex=c=>{ const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; return t; };
    const F={grp, saved:[], mats:new Map(), disp:[]}; const keep=o=>{ F.disp.push(o); return o; };
    /* 1. light towers flare: every glow sprite in the park gets bigger and brighter */
    X.scene.traverse(o=>{ if(o.isSprite && o.material && o.material.blending===T.AdditiveBlending){ F.saved.push([o,o.scale.clone()]); o.scale.multiplyScalar(1.45); if(!F.mats.has(o.material)){ F.mats.set(o.material,o.material.opacity); o.material.opacity=Math.min(1,o.material.opacity*1.5); } } });
    /* ... and a soft spotlight on home plate */
    { const c=cv(256,256), g=c.getContext('2d'), gr=g.createRadialGradient(128,128,0,128,128,128); gr.addColorStop(0,'rgba(255,246,214,.95)'); gr.addColorStop(0.45,'rgba(255,240,200,.45)'); gr.addColorStop(1,'rgba(255,240,200,0)'); g.fillStyle=gr; g.fillRect(0,0,256,256);
      const m=new T.Mesh(keep(new T.PlaneGeometry(46,46)), keep(new T.MeshBasicMaterial({map:keep(tex(c)), transparent:true, blending:T.AdditiveBlending, depthWrite:false, opacity:X.PARK.day?0.12:0.3, fog:false})));
      m.rotation.x=-Math.PI/2; m.position.copy(X.W(0,1.5,0.25)); m.renderOrder=6; grp.add(m); }
    /* 2. gold trim along the top of the outfield wall */
    { const N=361, pos=new Float32Array(N*2*3), uv=new Float32Array(N*2*2), idx=[];
      for(let i=0;i<N;i++){ const a=-45+90*i/(N-1), ar=a*Math.PI/180, r=X.fenceR(a)-0.3, hT=X.fenceH(a), s=Math.sin(ar), c2=Math.cos(ar);
        const lo=X.W(r*s,r*c2,hT-1.1), hi=X.W(r*s,r*c2,hT+0.08); pos.set([lo.x,lo.y,lo.z,hi.x,hi.y,hi.z],i*6); uv.set([i*2,0,i*2,1],i*4);
        if(i) idx.push((i-1)*2,(i-1)*2+1,i*2, i*2,(i-1)*2+1,i*2+1); }
      const geo=keep(new T.BufferGeometry()); geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('uv',new T.BufferAttribute(uv,2)); geo.setIndex(idx);
      const gt=keep(tex(goldCanvas())); gt.wrapS=T.RepeatWrapping;
      const m=new T.Mesh(geo, keep(new T.MeshBasicMaterial({map:gt, side:T.DoubleSide, fog:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2}))); m.renderOrder=3; grp.add(m); }
    /* 6. bunting: half fans hung on the wall face, under the gold trim */
    { const bt=keep(tex(buntingCanvas())), mat=keep(new T.MeshBasicMaterial({map:bt, transparent:true, alphaTest:0.05, side:T.DoubleSide, fog:false, color:X.PARK.day?0xffffff:0xd8d8d8, polygonOffset:true, polygonOffsetFactor:-3, polygonOffsetUnits:-3}));
      let a=-43; while(a<=43){ const hT=X.fenceH(a), k=Math.max(0.42,Math.min(1,(hT-1.4)/6.2)), w=10*k, h=w*300/512, r=X.fenceR(a)-0.42, ar=a*Math.PI/180;
        const bx=r*Math.sin(ar), clear=Math.max(70,X.EYE_HALF_W||70)+10;   /* DW 12-20: nothing under the batter's eye, the hitter has to see the pitch */
        if(Math.abs(bx)-w/2 < clear){ a+=(w+9)/r*180/Math.PI; continue; }
        const num=(window.__fenceNums||[]).find(([q,pw])=>Math.abs(q-a)*Math.PI/180*r < (w+pw*0.8)/2+1); if(num){ a=Math.max(a+0.1, num[0]+((w+num[1]*0.8)/2+1.2)/r*180/Math.PI); continue; }   /* never over a distance number (Fenway) */
        /* fullbunt 2026-12-22 (DW: "some of the bunting aren't full width"): each fan follows the wall itself. A flat one facing home had one side buried in the wall wherever the wall runs at an angle (Fenway's right field) */
        { const n=12, at=q=>{ const b=Math.max(-45,Math.min(45,q)), t=b*Math.PI/180, R=X.fenceR(b)-0.42; return [R*Math.sin(t),R*Math.cos(t),b]; }, A=[at(a)], step=0.02, L=[0], R=[0]; const pL=[A[0]], pR=[A[0]];
          for(const [P,D,sg] of [[pL,L,-1],[pR,R,1]]) while(D[D.length-1]<w/2 && P.length<600){ const p=P[P.length-1], q=at(a+sg*step*P.length); D.push(D[D.length-1]+Math.max(1e-3,Math.hypot(q[0]-p[0],q[1]-p[1]))); P.push(q); }   /* walk w/2 ft along the wall each way */
          const spot=u=>{ const [P,D]=u<0?[pL,L]:[pR,R], v=Math.abs(u); let i=1; while(i<P.length-1 && D[i]<v) i++; const f=Math.min(1,(v-D[i-1])/(D[i]-D[i-1])), p=P[i-1], q=P[i]; return [p[0]+(q[0]-p[0])*f, p[1]+(q[1]-p[1])*f]; };
          const pos=new Float32Array((n+1)*6), uv=new Float32Array((n+1)*4), idx=[], top=hT-1.15;
          for(let i=0;i<=n;i++){ const [x,y]=spot(-w/2+w*i/n), lo=X.W(x,y,top-h), hi=X.W(x,y,top); pos.set([lo.x,lo.y,lo.z,hi.x,hi.y,hi.z],i*6); uv.set([i/n,0,i/n,1],i*4); if(i) idx.push(i*2-2,i*2,i*2-1, i*2-1,i*2,i*2+1); }
          const geo=keep(new T.BufferGeometry()); geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('uv',new T.BufferAttribute(uv,2)); geo.setIndex(idx); const m=new T.Mesh(geo,mat); m.renderOrder=4; grp.add(m); }
        a+=(w+9)/r*180/Math.PI; } }
    /* 4. phone lights (night parks) and camera flashes in the stands */
    const dot=keep(tex(dotCanvas()));
    if(!X.PARK.day){ const S=spots(X,60,0), pos=new Float32Array(S.length*3); S.forEach((p,i)=>{ const v=X.W(p[0],p[1],p[2]); pos.set([v.x,v.y,v.z],i*3); });
      const geo=keep(new T.BufferGeometry()); geo.setAttribute('position',new T.BufferAttribute(pos,3));
      const pts=new T.Points(geo, keep(new T.PointsMaterial({size:2.6, map:dot, color:0xfff3d6, transparent:true, blending:T.AdditiveBlending, depthWrite:false, fog:false, opacity:0.85})));
      pts.frustumCulled=false; grp.add(pts); F.ph={pts, S, base:pos.slice()}; }
    { const S=spots(X,30,60), n=6, pos=new Float32Array(n*3), col=new Float32Array(n*3); const geo=keep(new T.BufferGeometry()); geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('color',new T.BufferAttribute(col,3));
      const pts=new T.Points(geo, keep(new T.PointsMaterial({size:9, map:dot, vertexColors:true, transparent:true, blending:T.AdditiveBlending, depthWrite:false, fog:false})));
      pts.frustumCulled=false; geo.setDrawRange(0,n); grp.add(pts); F.fl={pts, S, n, slot:Array.from({length:n},()=>({end:0})), next:0}; }
    /* 5. gold trail on home runs: soft gold dots every half foot behind the ball, fading out (small shader, compiled with the park) */
    { const n=240, pos=new Float32Array(n*3), al=new Float32Array(n), geo=keep(new T.BufferGeometry()); geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('aA',new T.BufferAttribute(al,1)); geo.setDrawRange(0,0);
      const mat=keep(new T.ShaderMaterial({ uniforms:{ map:{value:dot}, size:{value:3.0}, scale:{value:400} }, transparent:true, depthWrite:false,
        vertexShader:'attribute float aA; varying float vA; uniform float size; uniform float scale; void main(){ vA=aA; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=max(2.0,size*(0.45+0.55*aA)*scale/-mv.z); gl_Position=projectionMatrix*mv; }',
        fragmentShader:'uniform sampler2D map; varying float vA; void main(){ vec4 t=texture2D(map,gl_PointCoord); vec3 c=mix(vec3(0.95,0.62,0.08),vec3(1.0,0.93,0.6),t.r*t.r); gl_FragColor=vec4(c,t.a*vA); }' }));
      const pts=new T.Points(geo,mat); pts.frustumCulled=false; pts.renderOrder=8; grp.add(pts); F.tr={pts, n, P:[], fl:null, mat}; }
    X.scene.add(grp); FR=F; return true; }
  function unbuild(){ const X=window.__F3X, F=FR; if(!F) return; FR=null; try{ for(const [o,s] of F.saved) o.scale.copy(s); for(const [m,op] of F.mats) m.opacity=op; X.scene.remove(F.grp); F.disp.forEach(o=>{ try{ o.dispose(); }catch(e){} }); }catch(e){} }
  window.__frBuild=function(){ built=true; build(); };
  const refreshBg=()=>{ try{ window.__bgRefresh&&window.__bgRefresh(); }catch(e){} };

  /* every frame of the 3D view (only while it is drawn): sway the phones, pop a flash now and then, lay the gold trail */
  window.__frTick=function(now){ const F=FR; if(!F) return; const X=window.__F3X, t=now/1000;
    if(F.ph){ const a=F.ph.pts.geometry.attributes.position, b=F.ph.base, S=F.ph.S; for(let i=0;i<S.length;i++){ const ph=S[i][3]; a.array[i*3]=b[i*3]+Math.sin(t*1.6+ph)*1.3; a.array[i*3+1]=b[i*3+1]+Math.cos(t*1.1+ph)*0.35; } a.needsUpdate=true; }
    { const L=F.fl, pa=L.pts.geometry.attributes.position, ca=L.pts.geometry.attributes.color;
      if(now>=L.next){ L.next=now+180+Math.random()*700; const s=L.slot.find(q=>q.end<=now); if(s){ const p=L.S[Math.floor(Math.random()*L.S.length)], v=X.W(p[0]+(Math.random()-0.5)*6,p[1],p[2]+Math.random()*3); s.v=v; s.start=now; s.end=now+110; } }
      L.slot.forEach((s,i)=>{ const on=s.end>now, k=on?Math.max(0,1-(now-s.start)/110):0; if(on) pa.array.set([s.v.x,s.v.y,s.v.z],i*3); ca.array.set([k,k,k*0.95],i*3); }); pa.needsUpdate=true; ca.needsUpdate=true; }
    { const R=F.tr, fl=X.flight, b=X.ball, geo=R.pts.geometry;
      if(fl!==R.fl){ R.fl=fl; R.P.length=0; geo.setDrawRange(0,0); }
      if(fl && fl.hr && !fl.foul && b && b.visible){ const p=b.position, l=R.P[R.P.length-1];
        if(!l) R.P.push([p.x,p.y,p.z]); else { const d=Math.hypot(p.x-l[0],p.y-l[1],p.z-l[2]); if(d>0.5 && d<60){ const k=Math.min(40,Math.ceil(d/0.5)); for(let j=1;j<=k;j++) R.P.push([l[0]+(p.x-l[0])*j/k, l[1]+(p.y-l[1])*j/k, l[2]+(p.z-l[2])*j/k]); } else if(d>=60) R.P.push([p.x,p.y,p.z]); }
        if(R.P.length>R.n) R.P.splice(0,R.P.length-R.n);
        const pa=geo.attributes.position, aa=geo.attributes.aA, n=R.P.length; for(let i=0;i<n;i++){ pa.array.set(R.P[i],i*3); aa.array[i]=Math.pow((i+1)/n,1.3)*0.95; } pa.needsUpdate=true; aa.needsUpdate=true; geo.setDrawRange(0,n);
        try{ R.mat.uniforms.scale.value=X.renderer.domElement.height*0.5; }catch(e){} }
      else if(!fl && R.P.length){ R.P.length=0; geo.setDrawRange(0,0); } } };

  /* where the stands' lights land in a batter-screen picture (called by the 3D park while it draws the picture) */
  window.__frProj=function(cam,w,h){ const X=window.__F3X; if(!FR||!X) return null; const T=X.THREE, out={ph:[],fl:[]};
    const pj=(p,arr)=>{ const v=X.W(p[0],p[1],p[2]); v.project(cam); if(v.z<1 && Math.abs(v.x)<1 && Math.abs(v.y)<1) arr.push([Math.round((v.x+1)/2*w), Math.round((1-v.y)/2*h), +(p[3]).toFixed(2)]); };
    if(!X.PARK.day) spots(X,36,0).forEach(p=>pj(p,out.ph)); spots(X,30,60).forEach(p=>pj(p,out.fl)); return out; };
  /* batter screen: small dots drawn over the park picture each frame (a few drawImage calls) */
  let DOT=null, FL={next:0, end:0, p:null};
  window.__frDot=function(g,P,sx,sy){ if(!DOT) DOT=dotCanvas(); const now=performance.now(), t=now/1000; g.save(); g.scale(sx,sy); const k=1/sx;
    if(P.ph && P.ph.length){ g.globalAlpha=0.9; const s=10*k; for(const p of P.ph){ g.drawImage(DOT, p[0]+Math.sin(t*1.6+p[2])*1.6*k-s/2, p[1]-s/2, s, s); } }
    if(P.fl && P.fl.length){ if(now>=FL.next){ FL.next=now+250+Math.random()*900; FL.p=P.fl[Math.floor(Math.random()*P.fl.length)]; FL.end=now+100; }
      if(FL.p && now<FL.end){ const a=(FL.end-now)/100, s=26*k; g.globalAlpha=a; g.drawImage(DOT, FL.p[0]-s/2, FL.p[1]-s/2, s, s); } }
    g.restore(); };

  /* the lobby can mark a kept-open game as the final between turns */
  const on=v=>{ window.__frOn=v; mark(); if(v){ if(built && build()) refreshBg(); } else if(FR){ unbuild(); refreshBg(); }
    try{ if(window.__dbCrowdLoop) window.__dbCrowdLoop.volume=window.__dbCrowdLV(); }catch(e){} try{ if(typeof dbHud==='function' && window.__derbyOn) dbHud(); }catch(e){} };
  (window.__every||((f,ms)=>setInterval(f,ms)))(()=>{ const w=want(); if(w!==window.__frOn) on(w); else if(w && built && !FR && build()) refreshBg(); },1000);

  /* 3. Brodie before the first pitch: "Ladies and gentlemen, welcome to the FINAL ROUND!" then "Let's get ready to hit BOMBS!" (once per player per event) */
  const TXT="Ladies and gentlemen, welcome to the FINAL ROUND! Let's get ready to hit bombs!";
  let saying=false, seenAt=0;
  const sayId=()=>{ const f=fin(); return (f&&f.e)||('test:'+location.search); };
  const WATCH=Q.get('watch')==='1';
  window.__frHold=()=>!!window.__frOn && !WATCH && LS('sbFrSaid')!==sayId();
  const talking=()=>{ try{ const B=window.__BR; return !!(B&&B.busy&&B.busy()) || !!(window.speechSynthesis&&speechSynthesis.speaking) || !!(window.__lbTalk&&window.__lbTalk()); }catch(e){ return false; } };
  let pre=false; const BOMBS='fr_bombs_'+(1+Math.floor(Math.random()*4));   /* DW 12-20: one of 4 takes at random */
  function tick(){ try{ const D=window.__DB; if(!window.__frOn || !window.__derbyOn || !D || !window.__frHold()) return;
      if(!pre && window.__BR){ pre=true; try{ window.__BR.preload(['fr_welcome',BOMBS]); }catch(e){} }
      if(!seenAt) seenAt=Date.now(); if(Date.now()-seenAt>30000 && !window.__paused){ LSs('sbFrSaid',sayId()); return; }   /* never hold the pitcher more than 30 s */
      D.wait=Math.max(D.wait||0, performance.now()+1500); if(saying) return;
      if(!(typeof PB!=='undefined' && PB.ok) || window.__pbTurn || window.__lbHold || document.querySelector('.intro,.playball,#teamPick.home') || document.getElementById('ldBar') || window.__paused || talking()) return;
      saying=true; const done=()=>{ LSs('sbFrSaid',sayId()); saying=false; const D2=window.__DB; if(D2) D2.wait=performance.now()+700; };
      const B=window.__BR; let ann=true; try{ ann=typeof ANN==='undefined' || ANN.on!==false; }catch(e){}
      if(!ann){ done(); return; }
      if(B && B.active && B.active() && B.has('fr_welcome') && B.has(BOMBS)){ B.play(['fr_welcome',BOMBS],{text:TXT, excited:true}); const t0=Date.now(); (function w(){ if((!B.busy() && Date.now()-t0>400) || Date.now()-t0>15000) return done(); setTimeout(w,120); })(); }
      else if(window.__annSay) window.__annSay(TXT).then(done); else done(); }catch(e){ saying=false; } }
  (window.__every||((f,ms)=>setInterval(f,ms)))(tick,150);
})();
