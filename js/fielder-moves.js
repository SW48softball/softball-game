/* 2026-12-31 (DW: "the defender reaches up and catches the ball which goes inside his glove then he sets himself to throw"):
   the glove goes to the ball. Used by RUN3D.fielder and playBallPos in js/field3d.js.
   - __fielderMoves(R,THREE) adds R.pocket(I) = where the pocket of his glove is, and R.reach(I,o) = both arms and the head on top of whatever he is doing (standing or running).
   - Left-handed throwers are mirrored bodies: everything is worked out on the unmirrored one (I.mir). */
window.__fielderMoves=function(R,T){
const V=()=>new T.Vector3(), Q=()=>new T.Quaternion(), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const A=V(),B=V(),C=V(),D=V(),E=V(),F=V(),X=V(),Y=V(),Z=V(),q1=Q(),q2=Q(),q3=Q(),M=new T.Matrix4();
/* which way his face looks, in the head bone's own axes (measured from the body: feet and spine of the rest pose); NOT its z axis */
const FACE=new T.Vector3(0.74,0.53,-0.42).normalize();
/* DW 2027-01-01 ("back is curved in and his ass is big"): the bought throwing moves bend the lowest joint of the back about 90 degrees forward and the next one back again. The chest keeps
   the way it faces; the bend is shared out evenly over the three back joints, and a back arched more than ARCH degrees turns the hips under him instead (the legs stay as they were) */
const ARCH=6, SB=['Hips','Spine','Spine1','Spine2','LeftUpLeg','RightUpLeg'];
R.rawBack=function(I){ if(I.rb) SB.forEach((n,i)=>I.b[n].quaternion.copy(I.rb[i])); };   /* before the mixer: it writes only what changed */
R.straight=function(I){ const b=I.b; if(SB.some(n=>!b[n])) return; I.rb=SB.map(n=>b[n].quaternion.clone());
  let B=R.backRest; if(!B){ let sk=null; I.inner.traverse(o=>{ if(o.isSkinnedMesh&&!sk) sk=o.skeleton; }); if(!sk) return; const Wm=n=>{ const i=sk.bones.indexOf(b[n]); return i<0?null:sk.boneInverses[i].clone().invert(); }, H=Wm('Hips'); if(!H||SB.some(n=>!Wm(n))||!Wm('Neck')) return; const Hi=H.clone().invert(), at=n=>new T.Vector3().setFromMatrixPosition(Hi.clone().multiply(Wm(n))), rq=n=>{ const q=new T.Quaternion(); Hi.clone().multiply(Wm(n)).decompose(new T.Vector3(),q,new T.Vector3()); return q; };
    B=R.backRest={r:['Spine','Spine1','Spine2'].map(rq), side:at('LeftUpLeg').sub(at('RightUpLeg')).normalize()}; }
  const one=new T.Quaternion(), part=(q,k)=>one.clone().slerp(q,k), C=b.Spine.quaternion.clone().multiply(b.Spine1.quaternion).multiply(b.Spine2.quaternion), D=C.clone().multiply(B.r[2].clone().invert()); if(D.w<0) D.set(-D.x,-D.y,-D.z,-D.w);
  const fl=2*Math.atan2(D.x*B.side.x+D.y*B.side.y+D.z*B.side.z,D.w)*57.3, over=Math.max(0,Math.min(40,-fl-ARCH)); I.arch=-fl;
  if(over>0){ const P=new T.Quaternion().setFromAxisAngle(B.side,-over/57.3), Pi=P.clone().invert(); b.Hips.quaternion.multiply(P); b.LeftUpLeg.quaternion.premultiply(Pi); b.RightUpLeg.quaternion.premultiply(Pi); D.premultiply(Pi); }
  const A=[1/3,2/3,1].map((k,i)=>part(D,k).multiply(B.r[i])); b.Spine.quaternion.copy(A[0]); b.Spine1.quaternion.copy(A[0].clone().invert().multiply(A[1])); b.Spine2.quaternion.copy(A[1].clone().invert().multiply(A[2])); };
/* which way his chest looks, from the front of the figure (radians, + = to his left) */
R.chestYaw=function(I){ const r=I.root, l=r.worldToLocal(I.b.LeftArm.getWorldPosition(V())).sub(r.worldToLocal(I.b.RightArm.getWorldPosition(V()))); return Math.atan2(-l.z,l.x); };
/* DW 2027-01-01 ("the bodies heads arms are all twisted around"): the standing clip is a pitcher's set position, its chest 74 degrees to the side of the way the figure is pointed.
   Under a fly the head, the glove arm and the legs were bent back from that. Here the whole clip is turned so that his chest looks where the figure is pointed */
R.squared=function(I,clip){ const c=clip.clone(), tr=c.tracks.find(t=>/Hips\.quaternion$/.test(t.name)); c.t0=0; if(!tr) return c; const m=new T.AnimationMixer(I.inner), names=Object.keys(I.b).filter(n=>I.b[n]&&I.b[n].quaternion), old=names.map(n=>[I.b[n].quaternion.clone(),I.b[n].position.clone()]);
  const sx=I.root.scale.x; I.root.scale.x=Math.abs(sx); const a=m.clipAction(clip); a.play(); m.update(0); I.root.updateMatrixWorld(true); const y=R.chestYaw(I); const par=I.b.Hips.parent.getWorldQuaternion(Q()), rt=I.root.getWorldQuaternion(Q()), ax=V().set(0,1,0).applyQuaternion(rt).applyQuaternion(par.invert()).normalize(); q1.setFromAxisAngle(ax,-y);
  const v=tr.values; for(let i=0;i<v.length;i+=4){ q2.fromArray(v,i).premultiply(q1); q2.toArray(v,i); } a.stop(); m.uncacheRoot(I.inner); names.forEach((n,i)=>{ I.b[n].quaternion.copy(old[i][0]); I.b[n].position.copy(old[i][1]); }); I.root.scale.x=sx; I.root.updateMatrixWorld(true); return c; };
/* the middle of the glove's pocket, in the world */
R.pocket=function(I,out){ out=out||V(); const g=I.gloveGrp; if(!g) { const h=I.b.LeftHand, m=I.b.LeftHandMiddle1; h.getWorldPosition(out); if(m) out.addScaledVector(m.getWorldPosition(C).sub(out),1.5); return out; }
  g.updateWorldMatrix(true,false); const bx=R.gBox; return g.localToWorld(out.set(0,(bx.max.y-bx.min.y)*0.56,(bx.max.z-bx.min.z)*0.12)); };
const setW=(b,q)=>{ b.parent.getWorldQuaternion(q2); b.quaternion.copy(q2.invert().multiply(q)); b.updateMatrixWorld(true); };
const swing=(b,from,to)=>{ q1.setFromUnitVectors(from.normalize(),to.normalize()); b.getWorldQuaternion(q3); setW(b,q1.multiply(q3)); };
/* shoulder and elbow so that the wrist comes to w (pole = which way the elbow points) */
function arm(I,s,w,pole){ const u=I.b[s+'Arm'], f=I.b[s+'ForeArm'], h=I.b[s+'Hand']; u.getWorldPosition(A); f.getWorldPosition(B); h.getWorldPosition(C); const l1=A.distanceTo(B), l2=B.distanceTo(C);
  D.copy(w).sub(A); const d=clamp(D.length(),Math.abs(l1-l2)*1.05+0.05,(l1+l2)*0.992); D.normalize(); const a=(l1*l1-l2*l2+d*d)/(2*d), r=Math.sqrt(Math.max(0,l1*l1-a*a));
  E.copy(pole).addScaledVector(D,-pole.dot(D)).normalize(); E.multiplyScalar(r).addScaledVector(D,a);   /* the elbow, from the shoulder */
  swing(u,B.clone().sub(A),E.clone()); f.getWorldPosition(B); h.getWorldPosition(C); swing(f,C.clone().sub(B),A.clone().addScaledVector(D,d).sub(B)); }
/* the same for a leg: the ankle comes to w (pole = which way the knee points) */
function legTo(I,s,w,pole){ const u=I.b[s+'UpLeg'], f=I.b[s+'Leg'], h=I.b[s+'Foot']; u.getWorldPosition(A); f.getWorldPosition(B); h.getWorldPosition(C); const l1=A.distanceTo(B), l2=B.distanceTo(C);
  D.copy(w).sub(A); const d=clamp(D.length(),Math.abs(l1-l2)*1.05+0.05,(l1+l2)*0.995); D.normalize(); const a=(l1*l1-l2*l2+d*d)/(2*d), r=Math.sqrt(Math.max(0,l1*l1-a*a));
  E.copy(pole).addScaledVector(D,-pole.dot(D)).normalize(); E.multiplyScalar(r).addScaledVector(D,a); const to=A.clone().addScaledVector(D,d);
  swing(u,B.clone().sub(A),E.clone()); f.getWorldPosition(B); h.getWorldPosition(C); swing(f,C.clone().sub(B),to.sub(B)); }
/* DW 2026-12-31: "he doesn't stand straight up and down he has a slight bend in the knees". down = feet his belt drops, spread = glove foot a bit in front, the other behind (standing only), lean = radians forward */
/* DW 2027-01-01 ("he should never magically slide"): a foot on the ground stays where it is; when his body gets too far from it he picks it up and takes a step.
   Runs last, after every pose. Works on the unmirrored body (lefties), the planted spots are kept in the real world. */
R.feet=function(I,dt,now,off){ const T=THREE, b=I.b, root=I.root, mir=I.mir||1, V=()=>new T.Vector3(); if(!b.LeftUpLeg||!b.LeftLeg||!b.LeftFoot||!b.LeftToeBase) return;
  const S=I.ft||(I.ft={}), rp=root.position; if(off || (S.rp && Math.hypot(rp.x-S.rp[0],rp.z-S.rp[1])>2.5)){ S.L=S.R=null; } S.rp=[rp.x,rp.z]; if(off) return;
  if(this.ank0==null){ const q=V(); this.src.updateMatrixWorld(true); this.ank0=this.src.getObjectByName(b.LeftFoot.name).getWorldPosition(q).y*this.FT; }
  root.scale.x*=mir; root.updateMatrixWorld(true);
  const h=root.rotation.y, ax=V().set(Math.cos(h),0,-Math.sin(h)), sc=root.scale.y, leg=V(), rf=p=>{ if(mir>0) return p; const d=(p.x-rp.x)*ax.x+(p.z-rp.z)*ax.z; p.x-=2*d*ax.x; p.z-=2*d*ax.z; return p; }, rd=p=>{ if(mir>0) return p; const d=p.x*ax.x+p.z*ax.z; p.x-=2*d*ax.x; p.z-=2*d*ax.z; return p; };
  /* how fast he really goes, for where the next step lands */
  if(S.vp && dt>0){ const k=Math.min(1,dt*14); S.vx=(S.vx||0)+((rp.x-S.vp[0])/dt-(S.vx||0))*k; S.vz=(S.vz||0)+((rp.z-S.vp[1])/dt-(S.vz||0))*k; } S.vp=[rp.x,rp.z]; const sp=Math.min(30,Math.hypot(S.vx||0,S.vz||0)), g0=this.ank0*sc, F={};
  for(const s of ['L','R']){ const n=s==='L'?'Left':'Right', A=b[n+'Foot'].getWorldPosition(V()), D=b[n+'ToeBase'].getWorldPosition(V()).sub(A); D.y=0; D.normalize(); F[s]={n,A:rf(A),D:rd(D),up:A.y-g0}; }
  const mx=0.45+0.05*Math.min(8,sp);
  for(const s of ['L','R']){ const q=F[s], o=F[s==='L'?'R':'L']; let st=S[s]; if(!st) st=S[s]={p:q.A.clone(),d:q.D.clone(),on:true,w:0,step:null,ox:0,oz:0,tw:0}; const other=S[s==='L'?'R':'L'];
    const tw=(a,c)=>Math.atan2(a.z*c.x-a.x*c.z,a.x*c.x+a.z*c.z);
    if(st.step){ const u=st.step; u.t+=dt; const e=Math.min(1,u.t/u.dur), k=e*e*(3-2*e), lead=Math.max(0,u.dur-u.t); u.to.set(q.A.x+(S.vx||0)*(lead+u.dur*0.45),0,q.A.z+(S.vz||0)*(lead+u.dur*0.45));
      q.T=V().set(u.from.x+(u.to.x-u.from.x)*k,Math.max(q.A.y,g0)+u.h*(1-Math.pow(2*e-1,4)),u.from.z+(u.to.z-u.from.z)*k); q.tw=u.tw*(1-k); if(e>=1){ st.step=null; st.on=true; st.p.copy(q.T); st.d.copy(q.D); } }
    else { const low=q.up<(st.on?0.34:0.16)*sc; if(low && !st.on){ st.on=true; st.p.set(q.A.x+st.ox,0,q.A.z+st.oz); st.d.copy(q.D); } else if(!low && st.on){ st.on=false; st.ox=st.p.x-q.A.x; st.oz=st.p.z-q.A.z; st.tw=tw(st.d,q.D); }
      if(st.on){ const ex=q.A.x-st.p.x, ez=q.A.z-st.p.z, er=Math.hypot(ex,ez), a=tw(st.d,q.D); q.T=V().set(st.p.x,q.A.y,st.p.z); q.tw=a;
        const behind=sp>1?(ex*(S.vx||0)+ez*(S.vz||0))/sp:er, free=!(other&&other.step)||er>mx*2.4; if(free && ((er>mx && (sp<1||behind>0||er>mx*1.6)) || Math.abs(a)>0.7 || (er>0.14 && sp<0.4 && (st.q=(st.q||0)+dt)>0.5))){ const dur=Math.max(0.13,0.27-0.012*sp); st.q=0; st.step={t:0,dur,from:st.p.clone(),to:V(),h:Math.min(0.42,0.12+0.22*er)*sc,tw:a}; st.on=false; } else if(er<=0.14) st.q=0; }
      else { const k=Math.exp(-dt*11); st.ox*=k; st.oz*=k; st.tw*=k; q.T=V().set(q.A.x+st.ox,q.A.y,q.A.z+st.oz); q.tw=st.tw; } }
  }
  for(const s of ['L','R']) F[s].T.y=Math.max(F[s].T.y,g0);   /* and never under the grass */
  const P=new T.Quaternion(), Q=new T.Quaternion(), K=new T.Quaternion(), turn=(bn,f,t)=>{ Q.setFromUnitVectors(f.normalize(),t.normalize()); bn.parent.getWorldQuaternion(P); bn.getWorldQuaternion(K); Q.multiply(K); bn.quaternion.copy(P.invert().multiply(Q)); bn.updateMatrixWorld(true); };
  for(const s of ['L','R']){ const q=F[s], U=b[q.n+'UpLeg'], L=b[q.n+'Leg'], Fo=b[q.n+'Foot'], t=rf(q.T), f0=Fo.getWorldPosition(V()); if(t.distanceToSquared(f0)<1e-5 && Math.abs(q.tw)<0.01) continue;
    const H=U.getWorldPosition(V()), k0=L.getWorldPosition(V()), fq=Fo.getWorldQuaternion(new T.Quaternion()), l1=k0.distanceTo(H), l2=f0.distanceTo(k0), n=t.clone().sub(H); let d=n.length(); const m=(l1+l2)*0.997; n.divideScalar(d); d=Math.min(m,Math.max(Math.abs(l1-l2)+0.1,d));
    const n0=f0.clone().sub(H).normalize(), pole=k0.clone().sub(H); pole.addScaledVector(n0,-pole.dot(n0)); if(pole.length()<0.05) pole.set(Math.sin(h),0,Math.cos(h)).multiplyScalar(0.2); pole.applyQuaternion(new T.Quaternion().setFromUnitVectors(n0,n)); pole.addScaledVector(n,-pole.dot(n)).normalize();
    const ca=Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))), kn=H.clone().addScaledVector(n,l1*ca).addScaledVector(pole,l1*Math.sqrt(1-ca*ca)), ft=H.clone().addScaledVector(n,d);
    turn(U,k0.clone().sub(H),kn.clone().sub(H)); const k1=L.getWorldPosition(V()); turn(L,Fo.getWorldPosition(V()).sub(k1),ft.sub(k1));
    Q.setFromAxisAngle(V().set(0,1,0),-(mir>0?q.tw:-q.tw)); Q.multiply(fq); Fo.parent.getWorldQuaternion(P); Fo.quaternion.copy(P.invert().multiply(Q)); Fo.updateMatrixWorld(true); }
  root.scale.x*=mir; root.updateMatrixWorld(true); };
/* DW 2027-01-01 ("why when he holds the ball is his hand not behind the ball"): the ball sits on his fingers, they close around it, and the palm is on top of the ball as the arm goes back,
   behind it as it comes up and at the release. dir = toward the base (world), e = seconds from the release (minus = before), k = how much. The mixer writes only what changed, so the raw pose goes back first (R.ungrip) */
const GF=['Index','Middle','Ring','Pinky'], GB=['RightForeArm','RightHand','RightHandThumb1','RightHandThumb2','RightHandThumb3'].concat(...GF.map(n=>[1,2,3].map(i=>'RightHand'+n+i)));
R.ungrip=function(I){ const g=I.gr; if(!g) return; I.gr=null; for(const [b,raw] of g) b.quaternion.copy(raw); };
/* where his palm looks (world, unit), and the middle of a ball in his fingers */
R.palm=function(I,out){ const b=I.b, h=b.RightHand.getWorldPosition(V()), y=b.RightHandMiddle1.getWorldPosition(V()).sub(h).normalize(), x=b.RightHandIndex1.getWorldPosition(V()).sub(b.RightHandPinky1.getWorldPosition(V())); return (out||V()).crossVectors(x,y).multiplyScalar(I.root.scale.x<0?-1:1).normalize(); };
R.inHand=function(I){ const b=I.b, m=b.RightHandMiddle1.getWorldPosition(V()), h=b.RightHand.getWorldPosition(V()), y=m.clone().sub(h), L=y.length(); const q=R.hold; return m.addScaledVector(y.normalize(),q.y*L).addScaledVector(R.palm(I),q.n+0.16*((window.ballP&&ballP().size)||1)); };
R.hold={y:-0.1,n:0.03,c1:0.56,c2:1.17,c3:0.5,sp:0.08,th:0.4,tc:0};
R.grip=function(I,dir,e,k){ const b=I.b, root=I.root, mir=I.mir||1; if(k<=0.01||!b.RightHandIndex1||!b.RightHandPinky1||!b.RightHandMiddle1) return; I.gr=GB.filter(n=>b[n]).map(n=>[b[n],b[n].quaternion.clone()]);
  root.scale.x*=mir; root.updateMatrixWorld(true); const a=root.rotation.y, left=V().set(Math.cos(a),0,-Math.sin(a)), d=dir.clone().setY(0).normalize(); if(mir<0) d.addScaledVector(left,-2*d.dot(left));
  const pos=n=>b[n].getWorldPosition(V()), u=sm(-0.34,-0.12,e), want=V().set(0,-1,0).addScaledVector(d,-0.25).normalize().lerp(d,u).normalize(), tw=(bn,ax,an)=>{ q1.setFromAxisAngle(ax,an); b[bn].getWorldQuaternion(q3); setW(b[bn],q1.clone().multiply(q3)); };
  /* turned around the forearm (half there, the rest at the wrist), at most 100 degrees */
  /* DW 2027-01-01 ("herky jerky"): the turn keeps its side near half a turn and never changes faster than about 690 degrees a second, or the forearm flipped over in one picture */
  const g0=I.gA&&e>I.gA.e&&e-I.gA.e<0.1?I.gA:null, gA=I.gA={e};
  for(const [bn,pt] of [['RightForeArm',0.5],['RightHand',1]]){ const ax=pos('RightHand').sub(pos('RightForeArm')).normalize(), n=R.palm(I), n1=n.clone().addScaledVector(ax,-n.dot(ax)), w1=want.clone().addScaledVector(ax,-want.dot(ax)), m=Math.min(1,w1.length()*1.6)*Math.min(1,n1.length()*2); if(n1.lengthSq()<1e-4||w1.lengthSq()<1e-4) continue; n1.normalize(); w1.normalize();
    let an=Math.atan2(V().crossVectors(n1,w1).dot(ax),n1.dot(w1)); const o=g0&&g0[bn]; if(o!=null&&Math.abs(an)>1.9&&an*o<0) an=-an; an=clamp(an,-1.75,1.75)*m; if(o!=null){ const mx=12*(e-g0.e); an=clamp(an,o-mx,o+mx); } gA[bn]=an; tw(bn,ax,an*pt*k); }
  /* and the wrist gives the rest, at most 45 degrees */
  { const n=R.palm(I), ax=V().crossVectors(n,want), L=ax.length(); if(L>1e-3) tw('RightHand',ax.divideScalar(L),Math.min(0.78,Math.atan2(L,n.dot(want)))*k); }
  /* fingers around the ball, open again just after it leaves */
  const c=k*(1-0.75*sm(0,0.08,e)), x=pos('RightHandIndex1').sub(pos('RightHandPinky1')).normalize(); /* each part of a finger is laid along the ball, whatever the move does with it (the filmed hand opens before the ball is gone) */
  const H=R.hold, pn=R.palm(I), hy=pos('RightHandMiddle1').sub(pos('RightHand')).normalize(), cv=GF.map((n,j)=>[H.c1,H.c2].map(a=>hy.clone().multiplyScalar(Math.cos(a)).addScaledVector(pn,Math.sin(a)).addScaledVector(x,H.sp*(1.5-j)*(mir*root.scale.x<0?-1:1)).normalize()));
  GF.forEach((n,j)=>{ for(const i of [1,2]){ const nm='RightHand'+n+i, nx='RightHand'+n+(i+1); if(!b[nm]||!b[nx]) return; const d0=pos(nx).sub(pos(nm)).normalize(), ax=V().crossVectors(d0,cv[j][i-1]), L=ax.length(); if(L>1e-3) tw(nm,ax.divideScalar(L),Math.atan2(L,d0.dot(cv[j][i-1]))*c); } if(b['RightHand'+n+3]) tw('RightHand'+n+3,x,-H.c3*c*R.curlS); });
  if(H.th&&b.RightHandThumb1){ const y=pos('RightHandMiddle1').sub(pos('RightHand')).normalize(); tw('RightHandThumb1',y,H.th*c); for(const n of ['RightHandThumb2','RightHandThumb3']) if(b[n]&&H.tc) tw(n,y,H.tc*c); }
  root.scale.x*=mir; root.updateMatrixWorld(true); };
R.curlS=1;
R.bend=function(I,down,spread,lean){ const b=I.b, root=I.root, mir=I.mir||1, s=root.scale.y; if(!b.LeftUpLeg||!b.LeftLeg||!b.LeftFoot) return; root.scale.x*=mir; root.updateMatrixWorld(true);
  const h=root.rotation.y, fwd=V().set(Math.sin(h),0,Math.cos(h)), left=V().set(fwd.z,0,-fwd.x), at={}; for(const S of ['Left','Right']){ const ft=b[S+'Foot'], g=S==='Left'?1:-1; at[S]=[ft.getWorldPosition(V()).addScaledVector(fwd,g*0.42*spread*s).addScaledVector(left,g*0.22*spread*s), ft.getWorldQuaternion(Q())]; }
  root.position.y-=down*s; root.updateMatrixWorld(true);
  if(lean && b.Spine){ q1.setFromAxisAngle(left,lean); b.Spine.getWorldQuaternion(q3); setW(b.Spine,q1.clone().multiply(q3)); }
  for(const S of ['Left','Right']){ const g=S==='Left'?1:-1; legTo(I,S,at[S][0],fwd.clone().addScaledVector(left,0.22*g)); setW(b[S+'Foot'],at[S][1]); }
  root.scale.x*=mir; root.updateMatrixWorld(true); };
/* DW 2026-12-31: "momentum to crow hop and throw it". q = 0 at the start of the hop, 1 as the ball leaves his hand. Back foot up and through, off the glove foot, lands on the back foot, strides, throws. The feet stay where they land. dir = where he throws, vel = how he moves (ft/s), W = seconds the hop takes */
R.hop=function(I,q,dir,vel,W){ const b=I.b, root=I.root, mir=I.mir||1, s=root.scale.y; if(!b.LeftUpLeg||!b.LeftLeg||!b.LeftToeBase) return 0; const w=sm(0,0.12,q)*(1-sm(1.25,1.75,q)); if(w<=0) return 0;
  const names=['LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot'], old=names.map(n=>b[n].quaternion.clone()); root.position.y+=0.42*s*Math.max(0,Math.sin(Math.PI*clamp((q-0.27)/0.31,0,1)))-0.16*s*w;
  root.scale.x*=mir; root.updateMatrixWorld(true); const c=root.position, mirror=v=>{ if(mir<0){ const l=V().set(Math.cos(I.h),0,-Math.sin(I.h)); v.addScaledVector(l,-2*v.clone().sub(c).dot(l)); } return v; }, pos=n=>b[n].getWorldPosition(V()), ank=0.34*s;
  const H=I.hp||(I.hp={}), now=S=>mirror(pos(S+'Foot')); if(!H.L){ H.L=now('Left'); H.R=now('Right'); H.L.y=H.R.y=ank; }
  const side=V().set(dir.z,0,-dir.x).multiplyScalar(mir), lead=(tq,f,g)=>{ const v=c.clone().addScaledVector(vel,Math.max(0,tq-q)*W).addScaledVector(dir,f*s).addScaledVector(side,g*s); v.y=ank; return v; };
  const step=(k,a,z,f,g,up)=>{ if(q<=a) return H[k].clone(); const k1=k+'1'; if(!H[k1]||q<z) H[k1]=lead(z,f,g); const u=ease(clamp((q-a)/(z-a),0,1)), v=H[k].clone().lerp(H[k1],u); v.y=ank+up*s*Math.sin(Math.PI*u); return v; };
  const rt=step('R',0.06,0.58,0.15,-0.25,1.0), lf=step('L',0.30,0.90,2.1,0.12,0.55); if(q>1.02){ const u=sm(1.02,1.6,q); rt.addScaledVector(dir,1.6*s*u); rt.y+=0.5*s*Math.sin(Math.PI*Math.min(1,u)); }
  const face=mirror(c.clone().add(V().set(Math.sin(I.h),0,Math.cos(I.h)))).sub(c), dm=mirror(c.clone().add(dir)).sub(c);
  legTo(I,'Left',mirror(lf.clone()),face.clone().multiplyScalar(0.6).add(dm)); legTo(I,'Right',mirror(rt.clone()),face.clone().addScaledVector(dm,0.7*(1-sm(0.45,0.7,q))+0.25));
  const toe=(S,d,y)=>swing(b[S+'Foot'],pos(S+'ToeBase').sub(pos(S+'Foot')),d.clone().setY(0).normalize().setY(y)); toe('Left',dm.clone().addScaledVector(face,0.25),q>0.3&&q<0.88?-0.1:-0.38); toe('Right',face.clone().addScaledVector(dm,0.2),q>0.06&&q<0.56?-0.7:-0.38-0.9*sm(1.0,1.3,q));
  if(w<1) names.forEach((n,j)=>b[n].quaternion.slerpQuaternions(old[j],b[n].quaternion.clone(),w));
  root.scale.x*=mir; root.updateMatrixWorld(true); return w; };
/* DW 2027-01-01 (great plays): the leap at the wall. J = how high his feet come off the grass (ft), e = seconds from the catch; he is highest as the ball gets there.
   He sinks, drives up off the glove-side foot, the other knee comes up, and he lands with bent knees */
R.leapUp=J=>Math.sqrt(2*J/32.2);
R.leap=function(I,J,e){ const b=I.b, root=I.root, mir=I.mir||1, s=root.scale.y, tu=R.leapUp(J); if(!b.LeftUpLeg||!b.LeftLeg||!b.LeftFoot||!b.RightArm) return;
  const load=sm(-tu-0.42,-tu-0.14,e)*(1-sm(-tu-0.13,-tu+0.02,e)), land=sm(tu-0.02,tu+0.10,e)*(1-sm(tu+0.16,tu+0.55,e)), w=Math.max(load,land); if(w>0.01) R.bend(I,0.78*load+0.55*land,0.9*w,0.20*load+0.20*land);
  const air=sm(-tu-0.03,-tu*0.45,e)*(1-sm(tu*0.35,tu,e)), y=Math.abs(e)<tu?J*(1-(e/tu)*(e/tu)):0, arms=sm(-tu-0.25,-tu*0.5,e)*(1-sm(tu,tu+0.3,e));
  root.position.y+=y; root.scale.x*=mir; root.updateMatrixWorld(true); const h=root.rotation.y, fwd=V().set(Math.sin(h),0,Math.cos(h)), left=V().set(fwd.z,0,-fwd.x), pos=n=>b[n].getWorldPosition(V());
  if(air>0.01) for(const [S,up,bk,kn] of [['Left',0.22,0.35,0.1],['Right',1.15,0.25,0.35]]){ const ft=pos(S+'Foot').addScaledVector(fwd,-bk*s*air); ft.y+=up*s*air; legTo(I,S,ft,fwd.clone().addScaledVector(left,S==='Left'?kn:-kn)); if(b[S+'ToeBase']){ const d=pos(S+'ToeBase').sub(pos(S+'Foot')), L=d.length(), t=fwd.clone().multiplyScalar(0.55).setY(-0.85).normalize().multiplyScalar(L); swing(b[S+'Foot'],d.clone(),d.clone().lerp(t,air)); } }
  if(arms>0.01){ const keep=['RightArm','RightForeArm'].map(n=>b[n].quaternion.clone()), sh=pos('RightArm'); arm(I,'Right',sh.addScaledVector(left,-1.15*s).addScaledVector(fwd,0.75*s).setY(sh.y-0.55*s),V().set(0,-1,0).addScaledVector(fwd,-0.6)); ['RightArm','RightForeArm'].forEach((n,i)=>b[n].quaternion.slerpQuaternions(keep[i],b[n].quaternion.clone(),arms)); }
  root.scale.x*=mir; root.updateMatrixWorld(true); };
/* his bare hand to a spot in the world (leaning on top of the wall), k = how much */
R.brace=function(I,at,k){ const b=I.b, root=I.root, mir=I.mir||1; if(k<=0.01||!b.RightArm) return; root.updateMatrixWorld(true); const h=root.rotation.y, left=V().set(Math.cos(h),0,-Math.sin(h)), t=at.clone(); if(mir<0) t.addScaledVector(left,-2*t.clone().sub(root.position).dot(left));
  root.scale.x*=mir; root.updateMatrixWorld(true); const keep=['RightArm','RightForeArm'].map(n=>b[n].quaternion.clone()), sh=b.RightArm.getWorldPosition(V()), L=2.2*root.scale.y; if(t.distanceTo(sh)>L) t.sub(sh).setLength(L).add(sh); arm(I,'Right',t,V().set(0,0.35,0).addScaledVector(left,-1)); ['RightArm','RightForeArm'].forEach((n,i)=>b[n].quaternion.slerpQuaternions(keep[i],b[n].quaternion.clone(),k)); root.scale.x*=mir; root.updateMatrixWorld(true); };
/* DW 2027-01-01 (great plays, from the 2025 defense film): the stretch at the base on a close play. Back foot stays on the bag, a long stride at the throw, back knee almost on the ground.
   bag = the base (world), d = toward the throw, k = how much (0 to 1) */
R.stretch=function(I,bag,d,k){ const b=I.b, root=I.root, mir=I.mir||1, s=root.scale.y; if(k<=0.01||!b.LeftUpLeg||!b.LeftLeg||!b.LeftFoot||!b.Spine) return; const c0=root.position.clone(), hip=bag.clone().addScaledVector(d,2.15*s); root.position.x+=(hip.x-c0.x)*k; root.position.z+=(hip.z-c0.z)*k;
  root.scale.x*=mir; root.updateMatrixWorld(true); const h=root.rotation.y, lf=V().set(Math.cos(h),0,-Math.sin(h)), M1=v=>{ if(mir<0) v.addScaledVector(lf,-2*v.clone().sub(root.position).dot(lf)); return v; }, up=V().set(0,1,0), dm=M1(root.position.clone().add(d)).sub(root.position), side=V().set(dm.z,0,-dm.x), pos=n=>b[n].getWorldPosition(V());
  const at={Left:M1(bag.clone().addScaledVector(d,4.7*s)).addScaledVector(side,0.15*s).setY(0.34*s), Right:M1(bag.clone()).addScaledVector(side,-0.1*s).setY(0.42*s)}, from={Left:pos('LeftFoot'),Right:pos('RightFoot')};
  root.position.y-=1.35*s*k; root.updateMatrixWorld(true); q1.setFromAxisAngle(V().crossVectors(up,dm).normalize(),0.42*k); b.Spine.getWorldQuaternion(q3); setW(b.Spine,q1.clone().multiply(q3));
  for(const S of ['Left','Right']){ const t=from[S].clone().lerp(at[S],k); t.y+=0.35*s*Math.sin(Math.PI*k)*(S==='Left'?1:0); legTo(I,S,t,S==='Left'?dm.clone().addScaledVector(up,0.5):dm.clone().multiplyScalar(0.55).addScaledVector(up,-0.85)); if(b[S+'ToeBase']){ const q=pos(S+'ToeBase').sub(pos(S+'Foot')), L=q.length(), w=S==='Left'?dm.clone().setY(-0.35):dm.clone().multiplyScalar(0.55).setY(-0.8); swing(b[S+'Foot'],q.clone(),q.clone().lerp(w.normalize().multiplyScalar(L),k)); } }
  root.scale.x*=mir; root.updateMatrixWorld(true); };
/* o: to = the ball's spot, from = the way it comes from (both in the world), w = how much (0 to 1), two = the bare hand helps, look = the spot he watches, lw */
/* real movement (2027-01-01, DW: "his glove is on backwards"): the film gives the hand only roughly, so before the catch the pocket is turned to the ball and after it up at his eyes. y = where the fingers point, z = where the pocket looks: [forward, his left, up] */
R.turnGlove=function(I,y,z,k){ const b=I.b, g=I.gloveGrp, root=I.root, mir=I.mir||1; if(!g||!b.LeftHand||k<=0.01) return; root.scale.x*=mir; root.updateMatrixWorld(true);
  const a=root.rotation.y, fwd=V().set(Math.sin(a),0,Math.cos(a)), left=V().set(fwd.z,0,-fwd.x), w=v=>V().addScaledVector(fwd,v[0]).addScaledVector(left,v[1]).addScaledVector(C.set(0,1,0),v[2]).normalize();
  Z.copy(w(z)); Y.copy(w(y)); Y.addScaledVector(Z,-Y.dot(Z)).normalize(); X.crossVectors(Y,Z).normalize(); M.makeBasis(X,Y,Z); const want=Q().setFromRotationMatrix(M).multiply(g.quaternion.clone().invert()), now=b.LeftHand.getWorldQuaternion(Q()); setW(b.LeftHand,now.slerp(want,k)); root.scale.x*=mir; root.updateMatrixWorld(true); };
R.reach=function(I,o){ const b=I.b, mir=I.mir||1, root=I.root; if(!b.LeftArm||!b.LeftForeArm||!b.LeftHand) return 0; root.updateMatrixWorld(true);
  const toL=v=>{ const l=root.worldToLocal(v.clone()); return l; }, tl=o.to&&toL(o.to), fl=o.from&&toL(root.position.clone().add(o.from)), ll=o.look&&toL(o.look);
  root.scale.x*=mir; root.updateMatrixWorld(true); let gap=0;
  const fwd=V().set(Math.sin(root.rotation.y),0,Math.cos(root.rotation.y)), left=V().set(fwd.z,0,-fwd.x), up=V().set(0,1,0);
  if(ll && o.lw>0){ const t=root.localToWorld(ll), n=b.Neck, h=b.Head; if(n&&h){ h.getWorldPosition(A); D.copy(t).sub(A).normalize(); const pitch=clamp(Math.asin(clamp(D.y,-1,1)),-1.1,0.9), hz=Math.atan2(D.dot(left),D.dot(fwd)), wr=x=>Math.atan2(Math.sin(x),Math.cos(x));
      /* his head turns at most about 65 degrees from his chest; for more the back turns along, up to 25. It never jumps from one shoulder to the other */
      let cy=R.chestYaw(I), rel=wr(hz-cy); if(I.hy!=null && Math.abs(rel-I.hy)>Math.PI) rel+=2*Math.PI*Math.sign(I.hy-rel); rel=clamp(rel,-1.55,1.55); const st=7*(o.dt||0.0167); I.hy=I.hy==null?rel:I.hy+clamp(rel-I.hy,-st,st); rel=I.hy;
      if(o.tw && b.Spine1 && b.Spine2 && Math.abs(rel)>0.75){ const k=clamp(rel-0.75*Math.sign(rel),-0.44,0.44)*o.lw; for(const n of ['Spine1','Spine2']){ q1.setFromAxisAngle(up,k/2); b[n].getWorldQuaternion(q3); setW(b[n],q1.clone().multiply(q3)); } cy+=k; rel-=k; }
      const yaw=cy+clamp(rel,-1.13,1.13);
      /* where the face points now */ h.getWorldQuaternion(q3); const f0=X.copy(FACE).applyQuaternion(q3), p0=Math.asin(clamp(f0.y,-1,1)), y0=Math.atan2(f0.dot(left),f0.dot(fwd));
      const dp=clamp(pitch-p0,-1.3,1.3)*o.lw, dy=clamp(wr(yaw-y0),-1.7,1.7)*o.lw; for(const [k,s] of [[n,0.45],[h,0.55]]){ q1.setFromAxisAngle(left,-dp*s); k.getWorldQuaternion(q3); q1.multiply(q3); const q=q1.clone(); q1.setFromAxisAngle(up,dy*s).multiply(q); setW(k,q1); } } }
  if(tl && o.w>0){ const t=root.localToWorld(tl), inc=root.localToWorld(fl).sub(root.position).normalize(), keep={}; for(const s of ['Left','Right']) for(const k of ['Arm','ForeArm','Hand']) keep[s+k]=b[s+k].quaternion.clone();
    const S=b.LeftArm.getWorldPosition(V()), low=clamp((t.y-root.position.y)/(root.scale.y)-2.6,-1,1);   /* over 3.6 ft: fingers up; under 1.6 ft: fingers down */
    /* the pocket looks where the ball comes from, the fingers go up (or down on a low one) */
    /* DW 2027-01-01: a high ball is caught overhand ("a backhand not an underhand", "point forward so we can see the top of the glove"): palm out, fingers up and a touch forward, never a palm turned up to the sky */
    if(low>0.3 && inc.y>0.1){ const k=sm(0.3,0.9,low), el=Math.asin(clamp(inc.y,-1,1)), e1=el+(Math.min(0.14,el*0.2)-el)*k, hz=inc.clone().setY(0).addScaledVector(fwd,0.6).normalize(); inc.copy(hz).multiplyScalar(Math.cos(e1)).setY(Math.sin(e1)); }
    Z.copy(inc); Y.set(0,low>=0?Math.max(0.35,low):Math.min(-0.35,low),0).addScaledVector(fwd,0.15).addScaledVector(left,0.12); Y.addScaledVector(Z,-Y.dot(Z)); if(Y.lengthSq()<0.02) Y.copy(fwd).multiplyScalar(-Math.sign(low||1)).addScaledVector(Z,fwd.dot(Z)); Y.normalize(); X.crossVectors(Y,Z).normalize(); M.makeBasis(X,Y,Z);
    const want=new T.Quaternion().setFromRotationMatrix(M), g=I.gloveGrp; if(g) want.multiply(g.quaternion.clone().invert());   /* the hand that holds the glove that way */
    const place=()=>{ setW(b.LeftHand,want.clone()); const p=R.pocket(I,V()), h=b.LeftHand.getWorldPosition(V()); return p.sub(h); }, off=place(), wr=t.clone().sub(off), pole=V().copy(up).multiplyScalar(-1).addScaledVector(left,0.55).addScaledVector(fwd,0.25);
    gap=Math.max(0,wr.distanceTo(S)-(b.LeftArm.getWorldPosition(V()).distanceTo(b.LeftForeArm.getWorldPosition(V()))+b.LeftForeArm.getWorldPosition(V()).distanceTo(b.LeftHand.getWorldPosition(V())))*0.99);
    arm(I,'Left',wr,pole); setW(b.LeftHand,want.clone());
    if(o.two>0 && b.RightArm){ const side=X.clone().multiplyScalar(X.dot(left)>0?-1:1), rw=t.clone().addScaledVector(side,0.42*root.scale.y).addScaledVector(up,-0.30*root.scale.y).addScaledVector(Z,0.02); pole.copy(up).multiplyScalar(-1).addScaledVector(left,-0.55).addScaledVector(fwd,0.25); arm(I,'Right',rw,pole); }
    for(const s of ['Left','Right']) for(const k of ['Arm','ForeArm','Hand']){ const w=s==='Left'?o.w:o.w*(o.two||0); b[s+k].quaternion.slerpQuaternions(keep[s+k],b[s+k].quaternion.clone(),w); }
  }
  root.scale.x*=mir; root.updateMatrixWorld(true); return gap; };

/* the dive (2026-12-31): one body, bent by numbers over time. e = seconds from the moment the ball gets to the glove.
   Off his feet, flat with the arm out, a short slide, up on his knees with the ball at his chest, one foot under him, standing.
   Each row: when (parts of `up`, his time to get to his feet, after the stop; seconds before it), lean of the body, height of his belt (ft), then hip and knee of the left and the right leg (degrees) */
const K=[[-0.36,18,3.0,10,25,50,70],[-0.24,48,2.75,-5,20,25,60],[-0.10,76,1.7,-8,22,0,40],[0,87,0.72,-4,14,2,30],[0.40,87,0.62,-2,12,4,34],[0.58,55,1.25,45,95,60,105],[0.72,24,1.85,22,100,30,108],[0.86,30,2.15,20,95,92,88],[1.0,24,2.75,20,38,48,55],[1.3,14,3.05,12,24,20,30]];
/* DW 2027-01-01 (great plays): a throw from the knees after the dive. D.kn = seconds from the stop until the ball leaves his hand, D.tg = where he throws (world). Rows in seconds from the stop, K as above */
const KN=q=>[[0,87,0.72,-4,14,2,30],[0.26,87,0.62,-2,12,4,34],[0.44,50,1.35,35,98,48,105],[0.60,12,1.85,6,92,0,86],[q-0.14,2,1.95,4,88,-4,82],[q,20,1.92,16,100,6,88],[q+0.22,42,1.72,38,118,26,104],[q+0.52,18,1.9,55,96,8,92],[q+0.72,30,2.2,20,95,92,88],[q+0.90,24,2.75,20,38,48,55],[q+1.25,14,3.05,12,24,20,30]];
const ease=x=>x*x*(3-2*x), sm=(a,b,x)=>ease(clamp((x-a)/(b-a),0,1));
R.layout=function(I,D,e,ball,sc,real,inc){ const b=I.b, root=I.root, mir=I.mir||1, s=root.scale.y, x=e<0?e:e/D.up; if(x>1.3||!b.LeftUpLeg||!b.Hips) return 0; const w=sm(-0.36,-0.27,e)*(1-sm(D.up*0.92,D.up*1.3,e)); if(w<=0) return 0;
  const kn=e>0&&D.kn||0, tb=kn?KN(kn):K, xt=kn?e:x, xx=kn?e/0.72:x; let i=0; while(i<tb.length-2 && tb[i+1][0]<xt) i++; const a=tb[i], c=tb[i+1], u=ease(clamp((xt-a[0])/(c[0]-a[0]),0,1)), k=a.map((v,j)=>v+(c[j]-v)*u), rad=Math.PI/180;
  const names=['Hips','Spine','Spine1','Spine2','Neck','Head','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot'].filter(n=>b[n]), old=names.map(n=>b[n].quaternion.clone()), p0=root.position.clone(), h=I.h;
  root.scale.x*=mir; root.updateMatrixWorld(true); const hip0=b.Hips.getWorldPosition(V());
  const f=V().set(Math.sin(h),0,Math.cos(h)), up=V().set(0,1,0), left=V().set(f.z,0,-f.x); if(ball && mir<0){ ball=ball.clone(); ball.addScaledVector(left,-2*ball.clone().sub(root.position).dot(left)); }   /* a lefty is worked out as a righty: the ball on the other side too */
  if(mir<0){ if(real){ real=real.clone(); real.addScaledVector(left,-2*real.clone().sub(root.position).dot(left)); } if(inc){ inc=inc.clone(); inc.addScaledVector(left,-2*inc.dot(left)); } }
  const L=k[1]*rad, U=up.clone().multiplyScalar(Math.cos(L)).addScaledVector(f,Math.sin(L)), N=f.clone().multiplyScalar(Math.cos(L)).addScaledVector(up,-Math.sin(L));   /* U = along his back, N = where his chest looks */
  const pos=n=>b[n].getWorldPosition(V()), dir=(n,m,to)=>{ if(b[n]&&b[m]) swing(b[n],pos(m).sub(pos(n)),to.clone()); };
  /* back straight along U, a little arched when he is flat */ const ar=sm(50,87,k[1])*0.22, U2=U.clone().addScaledVector(N,-ar).normalize(), U3=U.clone().addScaledVector(N,-ar*2.2).normalize();
  dir('Hips','Spine',U); dir('Spine',b.Spine1?'Spine1':'Neck',U); if(b.Spine1) dir('Spine1',b.Spine2?'Spine2':'Neck',U2); if(b.Spine2) dir('Spine2','Neck',U2); dir('Neck','Head',U3);
  let tg=null; if(kn&&D.tg){ tg=D.tg.clone().sub(root.position); if(mir<0) tg.addScaledVector(left,-2*tg.dot(left)); tg.setY(0).normalize(); }
  const cock=kn?sm(kn-0.34,kn-0.13,e):0, thr=kn?sm(kn-0.13,kn+0.03,e):0, fol=kn?sm(kn+0.01,kn+0.2,e):0, done=kn?sm(kn+0.3,kn+0.55,e):0;
  if(kn&&b.Spine2){ const tw=(-0.55*cock+1.0*thr+0.2*fol)*(1-done); for(const n of ['Spine1','Spine2']){ q1.setFromAxisAngle(U,tw*0.5); b[n].getWorldQuaternion(q3); setW(b[n],q1.clone().multiply(q3)); } }   /* his shoulders turn back, then through */
  const leg=(S,hp,kn,out)=>{ const q=hp*rad, r=(hp-kn)*rad, th=U.clone().multiplyScalar(-Math.cos(q)).addScaledVector(N,Math.sin(q)).addScaledVector(left,(S==='Left'?1:-1)*out).normalize(), sh=U.clone().multiplyScalar(-Math.cos(r)).addScaledVector(N,Math.sin(r)).normalize(); dir(S+'UpLeg',S+'Leg',th); dir(S+'Leg',S+'Foot',sh);
    /* toes: pointed back while he is flat or kneeling, on the grass when that foot is under him */ if(b[S+'ToeBase']){ const flat=clamp((sh.dot(up)+0.55)/-0.35,0,1), t=sh.clone().multiplyScalar(1-flat).addScaledVector(f,flat).addScaledVector(up,-0.25*flat).addScaledVector(N,0.25*(1-flat)).normalize(); dir(S+'Foot',S+'ToeBase',t); } };
  leg('Left',k[3],k[4],0.10); leg('Right',k[5],k[6],0.16);
  /* belt over his spot, at its height; nothing goes under the grass */ const hp=pos('Hips'); root.position.add(V().set(hip0.x-hp.x,0,hip0.z-hp.z)); root.position.y+=k[2]*s-hp.y; root.updateMatrixWorld(true);
  let lo=9; for(const n of ['LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase','Hips']) if(b[n]){ const y=pos(n).y-(/Toe/.test(n)?0.10:/Foot/.test(n)?0.2:n==='Hips'?0.42:0.2)*s; if(y<lo) lo=y; } if(lo<0){ root.position.y-=lo; root.updateMatrixWorld(true); }
  /* the glove: stretched out for the ball, then in to his chest */ const chest=pos('Neck').addScaledVector(U,-0.75*s).addScaledVector(N,1.05*s), sL=pos('LeftArm'), far=sL.clone().addScaledVector(f,2.6*s); far.y=Math.max(0.35,far.y-0.5);
  const reachTo=ball?ball.clone():far.clone(); if(reachTo.distanceTo(sL)>2.9*s) reachTo.sub(sL).setLength(2.9*s).add(sL); if(e>0) reachTo.addScaledVector(f,Math.min(1.1,1.1*(1-Math.exp(-e*7)))); reachTo.y=Math.max(0.32,reachTo.y); const in1=e>0?sm(0.38,0.66,xx):0, tgt=reachTo.lerp(chest,in1);
  const Yf=f.clone().multiplyScalar(1-in1).addScaledVector(up,0.12+0.8*in1).addScaledVector(left,-0.1-0.5*in1).normalize(), Zf=up.clone().multiplyScalar(0.3).addScaledVector(inc||left,1).lerp(f.clone().multiplyScalar(-0.3).addScaledVector(left,-0.8),in1); Zf.addScaledVector(Yf,-Yf.dot(Zf)).normalize(); X.crossVectors(Yf,Zf).normalize(); M.makeBasis(X,Yf,Zf); const wq=new T.Quaternion().setFromRotationMatrix(M); if(I.gloveGrp) wq.multiply(I.gloveGrp.quaternion.clone().invert());
  setW(b.LeftHand,wq.clone()); const off=R.pocket(I,V()).sub(pos('LeftHand')), pole=up.clone().multiplyScalar(0.5-in1*1.4).addScaledVector(left,0.8); arm(I,'Left',tgt.clone().sub(off),pole); setW(b.LeftHand,wq.clone());
  if(tg&&cock>0){ const ext=cock*(1-thr); if(ext>0.01){ const keep=['LeftArm','LeftForeArm'].map(n=>b[n].quaternion.clone()); arm(I,'Left',pos('LeftArm').addScaledVector(tg,1.7*s).addScaledVector(up,-0.25*s),up.clone().multiplyScalar(-1)); ['LeftArm','LeftForeArm'].forEach((n,j)=>b[n].quaternion.slerpQuaternions(keep[j],b[n].quaternion.clone(),ext)); } }   /* the glove points at the base, then tucks in */
  /* DW 2026-12-31: his head is turned to the ball, and turns to the glove as the ball goes in; then he looks up to throw */
  if(b.Head&&b.Neck){ const at=(real||ball||pos('Head').addScaledVector(f,8)).clone().lerp(R.pocket(I,V()),sm(-0.10,0.04,e)).lerp(pos('Head').addScaledVector(tg||f,8).addScaledVector(up,tg?0:1.5),e>0?sm(0.42,0.66,xx):0);
    for(const [n,mx] of [['Neck',0.75],['Head',1.05]]){ const want=at.clone().sub(pos('Head')).normalize(); b.Head.getWorldQuaternion(q3); const f0=V().copy(FACE).applyQuaternion(q3), an=f0.angleTo(want), full=Q().setFromUnitVectors(f0,want), part=Q().slerp(full,Math.min(n==='Neck'?0.45:1,mx/Math.max(0.01,an))); b[n].getWorldQuaternion(q3); setW(b[n],part.multiply(q3)); } }
  /* the bare hand breaks the fall, pushes him up, then goes to the ball */ const sR=pos('RightArm'), gd=sR.clone().addScaledVector(f,1.25*s-0.7*s*sm(0.36,0.5,xx)).addScaledVector(left,-0.5*s); gd.y=0.18*s; const air=sR.clone().addScaledVector(f,1.7*s).addScaledVector(up,-0.7*s).addScaledVector(left,-0.35*s); gd.lerp(air,1-sm(-0.16,-0.02,e)); gd.lerp(chest.clone().addScaledVector(left,-0.35*s),e>0?sm(0.56,0.74,xx):0);
  let pR=up.clone().multiplyScalar(0.3).addScaledVector(left,-1); if(tg){ const rt=V().set(-tg.z,0,tg.x), c1=sR.clone().addScaledVector(tg,-0.95*s).addScaledVector(rt,0.75*s).addScaledVector(up,0.95*s), c2=sR.clone().addScaledVector(tg,1.55*s).addScaledVector(up,1.25*s).addScaledVector(rt,0.25*s), c3=sR.clone().addScaledVector(tg,1.25*s).addScaledVector(rt,-0.7*s).addScaledVector(up,-1.3*s);
    gd.lerp(c1,cock); if(thr>0){ gd.lerp(c2,thr); gd.addScaledVector(up,0.5*s*Math.sin(Math.PI*thr)); } gd.lerp(c3,fol).lerp(chest.clone().addScaledVector(left,-0.5*s),done); pR.lerp(rt.clone().addScaledVector(up,-0.25),cock*(1-fol)); }   /* ball back behind his ear, over the top, and across his body */
  arm(I,'Right',gd,pR);
  /* mixed with the move before and after it */ if(w<1){ const p1=root.position.clone(); names.forEach((n,j)=>b[n].quaternion.slerpQuaternions(old[j],b[n].quaternion.clone(),w)); root.position.lerpVectors(p0,p1,w); }
  root.scale.x*=mir; root.updateMatrixWorld(true); return w; };
};

/* DW 2026-12-31: "Their range should be based on their speed in the spreadsheet to the bases, x amount of feet per second".
   BT = best times from the crack of the bat to 1st: [on 70 ft bases, on 75 ft bases] (columns GL and GO of the player sheet).
   Getting out of the box and up to speed costs a runner about 0.97 s (a major leaguer: 90 ft in 4.3 s at 27 ft/s), the rest is his speed.
   No time, or a time of a play he did not run out: his Speed rating (Elite+ 29.5 ft/s, Major 27.6, AA 25.1, B 22.7, Rec- 18). */
(function(){ const BT={'Anthony Acevedo':[0,4.25],'Joseph Bennett':[4.12,4.76],'Joe Bennett':[4.12,4.76],'Tyler Ervine':[4.38,4.05],'Jeremy Fry':[4.51,3.59],'Arlis Miller':[3.77,0],'Joseph Miller':[4.20,0],'Joey Miller':[4.20,0],'Tyler Storey':[3.85,0],
  'Austin Andrews':[3.61,0],'Heath Barnes':[3.37,0],'Cory Briggs':[3.76,0],'Daniel Cayton':[3.45,0],'Travis Clark':[3.93,0],'Bradley Jones':[3.60,0],'F Quincy Latimore II':[4.20,0],'Quincy Latimore':[4.20,0],'Tyler Marshburn':[3.65,0],'Phil Matte':[4.08,0],'Jason Matusik':[3.97,0],'Kyle Pearson':[3.80,0],'Bradley Reckart':[4.03,0],'Everett Williams':[3.80,0],'Jeremy Yates':[3.49,0]};
const memo=new Map();
window.__legFps=function(name,spd){ if(spd==null) return 0; const k=name+'|'+spd; let v=memo.get(k); if(v) return v; const r=18+11.5*Math.pow(Math.max(0,spd)/99,1.15), b=BT[name], t=b?Math.max(b[0]?70/(b[0]-0.97):0,b[1]?75/(b[1]-0.97):0):0;
  v=t?(t>=r?t:(t+r)/2):r; v=Math.min(30,v); memo.set(k,v); return v; };
window.__legFps.BT=BT; })();
