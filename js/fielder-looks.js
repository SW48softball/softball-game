/* DW 2026-12-22: each 3D fielder/runner can have his own body and face on the shared Arlis model. First one: Brandon Yoder.
   All of Arlis's moves keep working: the skeleton is untouched, only the skin around the bones is pulled in or out (widths, 1 = Arlis).
   ht: inches, measured against Arlis's real 6 ft 1. skin: brightness of the skin, per r/g/b. shave: beard painted out (players/look_shave.js). */
window.__fielderLooks=function(R,THREE){   /* js/field3d.js calls this once its 3D players (RUN3D) exist */
const LOOKS=R.LOOKS={
  'Brandon Yoder':{ht:71, w:{chest:0.88, waist:0.77, hips:0.80, thigh:0.77, calf:0.79, arm:0.77, forearm:0.83, neck:0.86, jaw:0.86, head:0.96}, skin:[1.13,1.15,1.14], shave:true},   /* 5 ft 11, 180 lb */
};
const ARLIS_HT=73, geos=new Map(), mats=new Map(); let shave=null;
R.look=name=>(name && !window.__noLooks && LOOKS[name]) || null;
/* [height, extra width] for the whole body. The width is in the shape already */
R.lookK=name=>{ const L=R.look(name); return L?[L.ht/ARLIS_HT,1]:null; };

const mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); };
function skinned(){ let m=null; R.src.traverse(o=>{ if(o.isSkinnedMesh && !m) m=o; }); return m; }

/* the body, reshaped in the standing T pose: every vertex moves toward (or away from) the bone it hangs on */
function shape(L){ if(geos.has(L)) return geos.get(L);
  const m=skinned(), g=m.geometry, P=g.attributes.position, SI=g.attributes.skinIndex, SW=g.attributes.skinWeight, w=L.w, V=THREE.Vector3;
  const J={}; m.skeleton.bones.forEach((b,i)=>{ J[R.key(b.name)]={i, p:new V().setFromMatrixPosition(m.skeleton.boneInverses[i].clone().invert())}; });
  const H=J.HeadTop_End.p.y, seg=new Array(m.skeleton.bones.length).fill(null), limb=(n,to,k0,k1)=>{ if(J[n]&&J[to]) seg[J[n].i]={a:J[n].p, d:J[to].p.clone().sub(J[n].p), k0, k1}; };
  for(const s of ['Left','Right']){ limb(s+'Arm',s+'ForeArm',mix(w.arm,1,0.15),w.arm); limb(s+'ForeArm',s+'Hand',w.arm,w.forearm);
    limb(s+'UpLeg',s+'Leg',w.thigh,w.thigh); limb(s+'Leg',s+'Foot',w.thigh,w.calf); }
  limb('Neck','Head',w.neck,w.neck); limb('Head','HeadTop_End',w.jaw,w.head); seg[J.Head.i].j=1;
  const y=n=>J[n].p.y, prof=[[y('LeftUpLeg')-0.03*H,w.hips],[y('Hips'),w.hips],[y('Spine'),w.waist],[y('Spine1'),w.waist],[y('Spine2'),w.chest],[y('LeftArm'),mix(w.chest,1,0.3)],[y('Neck'),mix(w.neck,1,0.5)]];
  const torso=v=>{ if(v<=prof[0][0]) return prof[0][1]; for(let i=1;i<prof.length;i++) if(v<prof[i][0]) return mix(prof[i-1][1],prof[i][1],ss(prof[i-1][0],prof[i][0],v)); return prof[prof.length-1][1]; };
  const cx=J.Hips.p.x, cz=-0.005, bodyB=new Set(['Hips','Spine','Spine1','Spine2','LeftShoulder','RightShoulder'].map(n=>J[n].i));
  const out=new Float32Array(P.count*3), p=new V(), q=new V(), d=new V();
  for(let v=0;v<P.count;v++){ p.fromBufferAttribute(P,v); d.set(0,0,0);
    for(let k=0;k<4;k++){ const wt=SW.getComponent(v,k); if(!wt) continue; const b=SI.getComponent(v,k);
      if(bodyB.has(b)){ const t=torso(p.y)-1; d.x+=wt*t*(p.x-cx); d.z+=wt*t*(p.z-cz); }
      else if(seg[b]){ const S=seg[b], u=q.copy(p).sub(S.a).dot(S.d)/S.d.lengthSq(); q.copy(S.a).addScaledVector(S.d,u).sub(p); d.addScaledVector(q,wt*(1-mix(S.k0,S.k1,ss(0,1,S.j?u*1.6:u)))); } }
    out[v*3]=p.x+d.x; out[v*3+1]=p.y+d.y; out[v*3+2]=p.z+d.z; }
  const n=g.clone(); n.setAttribute('position',new THREE.BufferAttribute(out,3)); geos.set(L,n); return n; }

/* his face and skin on top of whatever uniform the model is wearing. The skin is found on the untouched picture, so a tan or orange uniform never counts as skin */
function paint(base,L){ let M=mats.get(L); if(!M) mats.set(L,M=new Map()); if(M.has(base)) return M.get(base);
  const src=(R.mat0||skinned().material).map.image, W=src.width, H=src.height, mk=()=>{ const c=document.createElement('canvas'); c.width=W; c.height=H; return c; };
  const c0=mk(), g0=c0.getContext('2d',{willReadFrequently:true}), c1=mk(), g1=c1.getContext('2d',{willReadFrequently:true}); g0.drawImage(src,0,0); g1.drawImage(base.map.image,0,0,W,H);
  if(L.shave && shave){ g0.drawImage(shave,0,0,W,H); g1.drawImage(shave,0,0,W,H); }
  const A=g0.getImageData(0,0,W,H).data, D=g1.getImageData(0,0,W,H), d=D.data, s=L.skin||[1,1,1];
  for(let i=0;i<d.length;i+=4){ const r=A[i], g=A[i+1], b=A[i+2]; if(!(r>g && g>=b)) continue;
    const k=ss(12,30,r-g)*ss(4,12,g-b+4)*ss(1.8,1.6,r/(g+1))*ss(60,115,r); if(k<=0) continue;
    for(let j=0;j<3;j++) d[i+j]=Math.min(255,d[i+j]*mix(1,s[j],k)); }
  g1.putImageData(D,0,0); const t0=base.map, tx=new THREE.CanvasTexture(c1); for(const q of ['flipY','colorSpace','wrapS','wrapT','anisotropy']) tx[q]=t0[q];
  const m=base.clone(); m.map=tx;
  if(M.size>6){ for(const o of M.values()){ o.map.dispose(); o.dispose(); } M.clear(); }   /* old uniforms */
  M.set(base,m); return m; }

/* called for every 3D player each frame: does work only when who he is, or his uniform, changes */
R.dress=function(I,name,base){ const L=R.look(name); if(L && L.shave && !shave) loadShave();
  if(I.look!==L){ let g=null; try{ g=L?shape(L):skinned().geometry; }catch(e){ console.error('look',e); g=skinned().geometry; } I.inner.traverse(o=>{ if(o.isSkinnedMesh) o.geometry=g; }); I.look=L; }
  if(!L || !base) return base; try{ return paint(base,L); }catch(e){ console.error('look',e); return base; } };
let asked=false;
function loadShave(){ if(asked) return; asked=true; const go=()=>{ const im=new Image(); im.onload=()=>{ shave=im; mats.clear(); }; im.src=window.__LOOK_SHAVE; }; if(window.__LOOK_SHAVE) return go();
  window.__loadJS && window.__loadJS('players/look_shave.js',go,()=>console.warn('look file missing: players/look_shave.js (he keeps the beard)')); }
};
