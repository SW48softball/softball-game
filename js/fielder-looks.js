/* DW 2026-12-22: each 3D fielder/runner can have his own body and face on the shared Arlis model. First one: Brandon Yoder.
   All of Arlis's moves keep working: the skeleton is untouched, only the skin around the bones is pulled in or out (widths, 1 = Arlis).
   ht: inches, measured against Arlis's real 6 ft 1. skin: brightness of the skin, per r/g/b. shave: beard painted out (players/look_shave.js). */
window.__fielderLooks=function(R,THREE){   /* js/field3d.js calls this once its 3D players (RUN3D) exist */
const LOOKS=R.LOOKS={
  'Brandon Yoder':{ht:71, w:{chest:0.82, waist:0.69, hips:0.73, thigh:0.69, calf:0.72, arm:0.70, forearm:0.76, neck:0.80, jaw:0.83, head:0.95}, skin:[1.13,1.15,1.14], shave:true},   /* 5 ft 11, 180 lb */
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
  if(I.look!==L){ let g=null; try{ g=L?shape(L):skinned().geometry; }catch(e){ console.error('look',e); g=skinned().geometry; } I.inner.traverse(o=>{ if(o.isSkinnedMesh && !o.userData.back) o.geometry=g; }); I.look=L; }
  if(!L || !base) return base; try{ return paint(base,L); }catch(e){ console.error('look',e); return base; } };
/* DW 2026-12-22: "always put the actual number on his back". The model's own back is blank; every 3D player gets his last name and number
   on a thin see-through patch that sits on the shirt and moves with it (sharp letters, and no big picture per player). */
const BX=0.105, BY0=0.585, BY1=0.805; let backG=null; const backGeos=new Map();
function backGeo(L){ if(backGeos.has(L)) return backGeos.get(L); const g=skinned().geometry, P=g.attributes.position, N=g.attributes.normal, X=g.index;
  if(!backG){ const keep=[], uv=new Float32Array(P.count*2); for(let v=0;v<P.count;v++){ uv[v*2]=0.5-(P.getX(v)-0.002)/(2*BX); uv[v*2+1]=(P.getY(v)-BY0)/(BY1-BY0); }   /* seen from behind, his left is on the left */
    for(let t=0;t<X.count;t+=3){ const a=X.getX(t), b=X.getX(t+1), c=X.getX(t+2), m=f=>(f(a)+f(b)+f(c))/3; if(m(v=>P.getZ(v))<-0.02 && m(v=>N.getZ(v))<-0.1 && [a,b,c].some(v=>uv[v*2]>0&&uv[v*2]<1&&uv[v*2+1]>0&&uv[v*2+1]<1)) keep.push(a,b,c); }
    backG={index:new THREE.BufferAttribute(new Uint16Array(keep),1), uv:new THREE.BufferAttribute(uv,2)}; }
  const src=L?shape(L):g, n=new THREE.BufferGeometry(); for(const k of ['position','normal','skinIndex','skinWeight']) n.setAttribute(k,src.attributes[k]); n.setAttribute('uv',backG.uv); n.setIndex(backG.index); backGeos.set(L,n); return n; }
const lastName=n=>{ const w=String(n).trim().split(/\s+/), k=/^(jr|sr|ii|iii|iv)\.?$/i.test(w[w.length-1])&&w.length>2?2:1; return w.slice(-k).join(' ').toUpperCase(); };
function backArt(name,no,rgb){ const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'), dark=0.3*rgb[0]+0.59*rgb[1]+0.11*rgb[2]<95, ink=dark?'#f4f4f2':'#151b3d', edge=dark?'rgba(0,0,0,.55)':'#f4f4f2';
  g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round'; const F='"Arial Black","Arial Bold",Arial,sans-serif';
  const put=(t,y,px,maxW,lw)=>{ g.font='900 '+px+'px '+F; const k=Math.min(1,maxW/(g.measureText(t).width||1)); g.save(); g.translate(256,y); g.scale(k,1); g.lineWidth=lw; g.strokeStyle=edge; g.strokeText(t,0,0); g.fillStyle=ink; g.fillText(t,0,0); g.restore(); };
  put(lastName(name),84,80,430,3); if(no) put(no,300,250,290,16);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
R.back=function(I,name,no,rgb){ no=String(no==null?'':no).trim(); const key=name?name+'|'+no+'|'+rgb.join():''; const L=R.look(name);
  if(I.bkKey===key && I.bkL===L) return; I.bkL=L;
  let main=null; I.inner.traverse(o=>{ if(o.isSkinnedMesh && !o.userData.back && !main) main=o; });
  if(!I.bk){ if(!name){ I.bkKey=key; return; }
    const m=new THREE.MeshStandardMaterial({metalness:0, roughness:0.85, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-4});
    I.bk=new THREE.SkinnedMesh(backGeo(L),m); I.bk.userData.back=true; I.bk.frustumCulled=false; I.bk.layers.mask=main.layers.mask; main.parent.add(I.bk); I.bk.position.copy(main.position); I.bk.quaternion.copy(main.quaternion); I.bk.scale.copy(main.scale); I.bk.bind(main.skeleton,main.bindMatrix); }
  I.bk.visible=!!name; I.bk.geometry=backGeo(L);
  if(name && I.bkKey!==key){ const o=I.bk.material.map; I.bk.material.map=backArt(name,no,rgb); I.bk.material.needsUpdate=true; if(o) o.dispose(); }
  I.bkKey=key; };
let asked=false;
function loadShave(){ if(asked) return; asked=true; const go=()=>{ const im=new Image(); im.onload=()=>{ shave=im; mats.clear(); }; im.src=window.__LOOK_SHAVE; }; if(window.__LOOK_SHAVE) return go();
  window.__loadJS && window.__loadJS('players/look_shave.js',go,()=>console.warn('look file missing: players/look_shave.js (he keeps the beard)')); }
};
