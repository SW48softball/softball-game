/* DW 2026-12-22: each 3D fielder/runner can have his own body and face on the shared Arlis model. First one: Brandon Yoder.
   All of Arlis's moves keep working: the skeleton is untouched, only the skin around the bones is pulled in or out (widths, 1 = Arlis).
   ht: inches, measured against Arlis's real 6 ft 1. skin: brightness of the skin, per r/g/b. shave: beard painted out (players/look_shave.js).
   DW 2026-12-26: the whole Dan Smith team, "thickness based on their hitter graphics and height and weight". r: how thick he is for his height, 1 = Yoder's approved
   body (height and weight from the player sheet, trimmed toward the belt width on his hitter picture for the leaner men). belly: stomach pushed forward. beard: colour, how full (k, 0 = clean
   shaven) and extra length (long: the chin itself, hang: a real beard down the chest). hair: colour, or 'bald'. ink: tattooed arms, L / R / LR (players/look_marks.js). */
window.__fielderLooks=function(R,THREE){   /* js/field3d.js calls this once its 3D players (RUN3D) exist */
/* widths of a man r times as thick for his height as Brandon Yoder. A heavy man carries it in the middle first, his wrists and head last */
const body=r=>{ const w={chest:0.88*r, waist:0.77*r**1.6, hips:0.80*r**1.2, thigh:0.77*r**1.1, calf:0.79*r**0.7, arm:0.77*r, forearm:0.83*r**0.7, neck:0.86*r, jaw:0.86*r**0.7, head:0.96}; return w; };
const LOOKS=R.LOOKS={
  'Brandon Yoder':{ht:71, w:body(1), skin:[1.13,1.15,1.14], shave:true},   /* 5 ft 11, 180 lb */
  'Arlis Miller':{ht:73, w:body(1.02), skin:[1.08,1.07,1.05], beard:{c:[104,76,54],k:0.85}, hair:[112,86,64]},   /* 6 ft 1, 205 lb */
  'Jeremy Fry':{ht:70, w:body(0.98), skin:[1.05,1.02,0.97], beard:{c:[70,54,44],k:0.12}, hair:[58,42,32]},   /* 5 ft 10, 175 lb */
  'Tyler Ervine':{ht:76, w:body(1.07), belly:0.007, skin:[1.22,1.16,1.10], beard:{c:[150,92,58],k:0.8}, hair:'bald'},   /* 6 ft 4, 255 lb */
  'Joe Bennett':{ht:75, w:body(1.04), skin:[1.00,0.98,0.91], beard:{c:[40,31,27],k:1,long:0.012}, hair:[36,28,25], ink:'LR'},   /* 6 ft 3, 240 lb */
  'Austyn Dawe':{ht:75, w:body(1.14), belly:0.016, skin:[1.22,1.19,1.16], beard:{c:[150,102,72],k:0.6}, hair:[150,116,84]},   /* 6 ft 3, 275 lb */
  'Tyler Storey':{ht:72, w:body(1.04), skin:[0.97,0.94,0.86], beard:{c:[44,34,30],k:0.5}, hair:[40,31,27]},   /* 6 ft, 230 lb */
  'Ryan Harvey':{ht:77, w:body(1.15), belly:0.017, skin:[1.25,1.17,1.13], beard:{c:[190,120,72],k:1,hang:0.088}, hair:[150,104,70], ink:'R'},   /* 6 ft 5, 305 lb */
  'Faron Fry':{ht:75, w:body(0.97), skin:[1.17,1.12,1.06], beard:{c:[104,68,46],k:1,long:0.008}, hair:'bald'},   /* 6 ft 3, 208 lb */
  'Joey Miller':{ht:72, w:body(1.03), skin:[1.07,1.03,0.96], beard:{c:[74,56,44],k:0.2}, hair:[66,50,40]},   /* 6 ft, 215 lb */
  'Anthony Sebastian Acevedo':{ht:69, w:body(1.22), belly:0.022, skin:[1.02,0.98,0.91], beard:{c:[44,33,28],k:1}, hair:'bald'},   /* 5 ft 9, 250 lb */
  'Andrew Collins':{ht:72, w:body(1.09), belly:0.008, skin:[1.12,1.06,1.01], beard:{c:[62,44,36],k:1}, hair:[60,44,36]},   /* 6 ft, 225 lb */
  'Josh Riley':{ht:75, w:body(1.045), skin:[0.95,0.89,0.80], beard:{c:[42,32,28],k:1}, hair:'bald'},   /* 6 ft 3, 240 lb */
  'Jarred Vanderhoof':{ht:73, w:body(1.015), skin:[1.09,1.06,1.00], beard:{c:[58,42,34],k:1}, hair:[56,41,33]},   /* 6 ft 1, 215 lb */
};
const ARLIS_HT=73, geos=new Map(), mats=new Map(); let shave=null, marks=null;
/* DW 2026-12-22: men who throw left-handed (THROWS, from the sheet) are Arlis in the mirror: glove on the right hand, throws with the left. The body itself is
   flipped back under the mirror, so logos, name and number still read the right way. Fielders only: runners keep the approved feet on the bases. */
R.leftArm=name=>!!(name && !window.__noLooks && (window.THROWS||{})[name]==='L');
const lefts=new Map();   /* a look, or null for Arlis's own body -> its left-handed version */
R.look=(name,fld)=>{ const L=(name && !window.__noLooks && LOOKS[name]) || null; if(!fld || !R.leftArm(name)) return L; let q=lefts.get(L); if(!q) lefts.set(L,q=Object.assign({},L,{left:true, of:L})); return q; };
/* [height, extra width] for the whole body. The width is in the shape already */
R.lookK=name=>{ const L=R.look(name); return L?[L.ht/ARLIS_HT,1]:null; };

const mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); };
function skinned(){ let m=null; R.src.traverse(o=>{ if(o.isSkinnedMesh && !m) m=o; }); return m; }

/* the body, reshaped in the standing T pose: every vertex moves toward (or away from) the bone it hangs on */
function shape(L){ if(geos.has(L)) return geos.get(L); if(L.left){ const n=flipBody(L.of?shape(L.of):skinned().geometry); geos.set(L,n); return n; }
  const m=skinned(), g=m.geometry, P=g.attributes.position, SI=g.attributes.skinIndex, SW=g.attributes.skinWeight, w=L.w, V=THREE.Vector3;
  const J={}; m.skeleton.bones.forEach((b,i)=>{ J[R.key(b.name)]={i, p:new V().setFromMatrixPosition(m.skeleton.boneInverses[i].clone().invert())}; });
  const H=J.HeadTop_End.p.y, seg=new Array(m.skeleton.bones.length).fill(null), limb=(n,to,k0,k1)=>{ if(J[n]&&J[to]) seg[J[n].i]={a:J[n].p, d:J[to].p.clone().sub(J[n].p), k0, k1}; };
  for(const s of ['Left','Right']){ limb(s+'Arm',s+'ForeArm',mix(w.arm,1,0.15),w.arm); limb(s+'ForeArm',s+'Hand',w.arm,w.forearm);
    limb(s+'UpLeg',s+'Leg',w.thigh,w.thigh); limb(s+'Leg',s+'Foot',w.thigh,w.calf); }
  limb('Neck','Head',w.neck,w.neck); limb('Head','HeadTop_End',w.jaw,w.head); seg[J.Head.i].j=1;
  const y=n=>J[n].p.y, prof=[[y('LeftUpLeg')-0.03*H,w.hips],[y('Hips'),w.hips],[y('Spine'),w.waist],[y('Spine1'),w.waist],[y('Spine2'),w.chest],[y('LeftArm'),mix(w.chest,1,0.3)],[y('Neck'),mix(w.neck,1,0.5)]];
  const torso=v=>{ if(v<=prof[0][0]) return prof[0][1]; for(let i=1;i<prof.length;i++) if(v<prof[i][0]) return mix(prof[i-1][1],prof[i][1],ss(prof[i-1][0],prof[i][0],v)); return prof[prof.length-1][1]; };
  const bellyY=mix(y('Hips'),y('Spine1'),0.55), cx=J.Hips.p.x, cz=-0.005, bodyB=new Set(['Hips','Spine','Spine1','Spine2','LeftShoulder','RightShoulder'].map(n=>J[n].i));
  const out=new Float32Array(P.count*3), p=new V(), q=new V(), d=new V();
  for(let v=0;v<P.count;v++){ p.fromBufferAttribute(P,v); d.set(0,0,0);
    for(let k=0;k<4;k++){ const wt=SW.getComponent(v,k); if(!wt) continue; const b=SI.getComponent(v,k);
      if(bodyB.has(b)){ const t=torso(p.y)-1; d.x+=wt*t*(p.x-cx); d.z+=wt*t*(p.z-cz); }
      else if(seg[b]){ const S=seg[b], u=q.copy(p).sub(S.a).dot(S.d)/S.d.lengthSq(); q.copy(S.a).addScaledVector(S.d,u).sub(p); d.addScaledVector(q,wt*(1-mix(S.k0,S.k1,ss(0,1,S.j?u*1.6:u)))); } }
    if(L.belly && p.z>0 && Math.abs(p.x-cx)<0.14){ const q=(p.y-bellyY)/(0.075*H); let t=0; for(let k=0;k<4;k++) if(bodyB.has(SI.getComponent(v,k))) t+=SW.getComponent(v,k); d.z+=L.belly*t*Math.exp(-q*q)*ss(0,0.05,p.z); }
    if(L.beard && L.beard.long){ const t=ss(0.868,0.836,p.y)*ss(0.026,0.046,p.z)*ss(0.036,0.014,Math.abs(p.x-cx))*(p.y>0.826?1:0); d.y-=L.beard.long*t; d.z+=L.beard.long*0.22*t; d.x-=(p.x-cx)*0.25*t*Math.min(1,L.beard.long/0.05); }   /* the chin hair hangs down */
    out[v*3]=p.x+d.x; out[v*3+1]=p.y+d.y; out[v*3+2]=p.z+d.z; }
  const n=g.clone(); n.setAttribute('position',new THREE.BufferAttribute(out,3)); geos.set(L,n); return n; }

/* every point goes to the same place on the opposite bone (left arm <-> right arm); the mirrored skeleton then puts it back where it was */
function flipBody(g){ const m=skinned(), B=m.skeleton.bones, P=g.attributes.position, N=g.attributes.normal, SI=g.attributes.skinIndex, SW=g.attributes.skinWeight, V=THREE.Vector3;
  const nm=B.map(b=>R.key(b.name)), at=m.skeleton.boneInverses.map(q=>new V().setFromMatrixPosition(q.clone().invert())), opp=nm.map((k,i)=>{ const o=/^Left/.test(k)?k.replace('Left','Right'):/^Right/.test(k)?k.replace('Right','Left'):k, j=nm.indexOf(o); return j<0?i:j; });
  const p=new Float32Array(P.count*3), n=new Float32Array(P.count*3), si=SI.clone();
  for(let v=0;v<P.count;v++){ let x=0,y=0,z=0,s=0; for(let k=0;k<4;k++){ const b=SI.getComponent(v,k), o=opp[b], w=SW.getComponent(v,k); si.setComponent(v,k,o); x+=w*(at[o].x-(P.getX(v)-at[b].x)); y+=w*(at[o].y+P.getY(v)-at[b].y); z+=w*(at[o].z+P.getZ(v)-at[b].z); s+=w; }
    s=s||1; p[v*3]=x/s; p[v*3+1]=y/s; p[v*3+2]=z/s; n[v*3]=-N.getX(v); n[v*3+1]=N.getY(v); n[v*3+2]=N.getZ(v); }
  const q=g.clone(); q.setAttribute('position',new THREE.BufferAttribute(p,3)); q.setAttribute('normal',new THREE.BufferAttribute(n,3)); q.setAttribute('skinIndex',si); q.deleteAttribute('tangent'); q.setIndex(turned(g.index)); return q; }
function turned(ix){ const a=ix.array.slice(); for(let t=0;t<a.length;t+=3){ const b=a[t+1]; a[t+1]=a[t+2]; a[t+2]=b; } return new THREE.BufferAttribute(a,1); }
/* the picture with the hands the other way round: bare left hand, glove leather inside the glove on the right */
const SKIN=[166,126,118], INK=[50,56,66]; let raw=null, bare=null, leftImg=null;
R.keepRaw=(sc,f)=>{ bare=f; sc.traverse(o=>{ if(o.isSkinnedMesh && !raw) raw=o.material; }); };
function leftHands(){ if(leftImg) return leftImg; const c=R.clone(R.src); let m=null; c.traverse(o=>{ if(o.isSkinnedMesh && !m) m=o; }); m.material=raw; bare(c,'Left'); bare(c,'Right',[120,82,45]); leftImg=m.material.map.image; return leftImg; }

/* his face and skin on top of whatever uniform the model is wearing. The skin is found on the untouched picture, so a tan or orange uniform never counts as skin */
function paint(base,L){ let M=mats.get(L); if(!M) mats.set(L,M=new Map()); if(M.has(base)) return M.get(base);
  const src0=(R.mat0||skinned().material).map.image, src=L.left?leftHands():src0, W=src.width, H=src.height, mk=()=>{ const c=document.createElement('canvas'); c.width=W; c.height=H; return c; };
  const c0=mk(), g0=c0.getContext('2d',{willReadFrequently:true}), c1=mk(), g1=c1.getContext('2d',{willReadFrequently:true}); g0.drawImage(src,0,0); g1.drawImage(base.map.image,0,0,W,H);
  if(L.left){ const q=mk().getContext('2d',{willReadFrequently:true}); q.drawImage(src0,0,0); const a=q.getImageData(0,0,W,H).data, b=g0.getImageData(0,0,W,H).data, D=g1.getImageData(0,0,W,H), d=D.data; for(let i=0;i<d.length;i+=4) if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]){ d[i]=b[i]; d[i+1]=b[i+1]; d[i+2]=b[i+2]; } g1.putImageData(D,0,0); }
  if((L.shave||L.beard) && shave){ g0.drawImage(shave,0,0,W,H); g1.drawImage(shave,0,0,W,H); }
  const px=im=>{ const g=mk().getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0,W,H); return g.getImageData(0,0,W,H).data; }, O=(L.beard||L.hair||L.ink)?px(src):null, B=L.beard&&shave?px(shave):null, K=marks&&(L.hair||L.ink)?px(marks):null, bald=L.hair==='bald', iL=/L/.test(L.ink||''), iR=/R/.test(L.ink||'');
  const A=g0.getImageData(0,0,W,H).data, D=g1.getImageData(0,0,W,H), d=D.data, s=L.skin||[1,1,1];
  for(let i=0;i<d.length;i+=4){ const r=A[i], g=A[i+1], b=A[i+2]; const k=r>g && g>=b ? ss(12,30,r-g)*ss(4,12,g-b+4)*ss(1.8,1.6,r/(g+1))*ss(60,115,r) : 0;
    if(k>0) for(let j=0;j<3;j++) d[i+j]=Math.min(255,d[i+j]*mix(1,s[j],k));
    if(!O) continue; const l=0.3*O[i]+0.59*O[i+1]+0.11*O[i+2];   /* the strands and shadows of the real hair stay */
    if(K && L.hair && K[i]>5){ const q=K[i]/255, f=bald?0.93:Math.min(1.35,0.62+l/130); for(let j=0;j<3;j++) d[i+j]=mix(d[i+j],Math.min(255,bald?SKIN[j]*s[j]*f:L.hair[j]*f),bald?q*0.85:q); }
    if(B && B[i+3]>5 && L.beard.k>0){ const q=B[i+3]/255*L.beard.k*ss(L.beard.long?126:112,L.beard.long?84:62,l), f=Math.min(1.3,0.66+l/170); for(let j=0;j<3;j++) d[i+j]=mix(d[i+j],Math.min(255,L.beard.c[j]*f),q); }
    if(K && k>0 && ((iL && K[i+1]>5)||(iR && K[i+2]>5))){ const q=Math.max(iL?K[i+1]:0,iR?K[i+2]:0)/255*k*0.62; for(let j=0;j<3;j++) d[i+j]=mix(d[i+j],INK[j],q); } }
  g1.putImageData(D,0,0); const t0=base.map, tx=new THREE.CanvasTexture(c1); for(const q of ['flipY','colorSpace','wrapS','wrapT','anisotropy']) tx[q]=t0[q];
  const m=base.clone(); m.map=tx;
  if(M.size>6){ for(const o of M.values()){ o.map.dispose(); o.dispose(); } M.clear(); }   /* old uniforms */
  M.set(base,m); return m; }

/* called for every 3D player each frame: does work only when who he is, or his uniform, changes */
R.dress=function(I,name,base){ const L=R.look(name,I.fld); if(L && !(shave&&marks)) loadPics();
  if(L && (I.look!==L || (base && !(mats.get(L)&&mats.get(L).has(base))))){ const t=performance.now(); if(t-busy<30) return I.mat||base; busy=t+90; }   /* one new man at a time: nine at once would freeze the game for a moment */
  if(I.look!==L){ let g=null; try{ g=L?shape(L):skinned().geometry; }catch(e){ console.error('look',e); g=skinned().geometry; } I.inner.traverse(o=>{ if(o.isSkinnedMesh && !o.userData.back) o.geometry=g; }); I.look=L; }
  if((L&&L.beard&&L.beard.hang)||I.hb) hangBeard(I,L);
  if(!L || !base) return base; try{ return paint(base,L); }catch(e){ console.error('look',e); return base; } };
/* a long beard (Ryan Harvey): its own piece, rooted under the lip and along the jaw, that moves with his head */
const beards=new Map();
function beardGeo(L){ if(beards.has(L)) return beards.get(L); const m=skinned(), bi=n=>m.skeleton.bones.findIndex(b=>R.key(b.name)===n), hd=bi('Head'), nk=bi('Neck'), NU=40, NV=22, len=L.beard.hang, pos=[], uv=[], si=[], sw=[], ix=[], jw=L.w.jaw;
  for(let j=0;j<=NV;j++){ const v=j/NV, y=0.856-len*v, end=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(v-0.45)/0.55),2.2))), a=jw*mix(0.030,0.046,ss(0,0.3,v))*mix(1,0.80,ss(0.3,1,v))*end, front=mix(0.0535,0.076,ss(0,0.35,v))+0.006*v, back=mix(0.0,0.032,ss(0.1,0.5,v)), c=(front+back)/2, b=(front-back)/2*end;
    for(let i=0;i<=NU;i++){ const t=i/NU*Math.PI*2, st=1+0.035*Math.sin(t*9+v*3)+0.03*Math.sin(t*17-v*5), drop=0.010*v*v*Math.sin(t*5+1); pos.push(0.002+Math.sin(t)*a*st, y-drop, c-Math.cos(t+Math.PI)*b*st); uv.push(i/NU*3,v); const q=0.35*ss(0.3,1,v); si.push(hd,nk,0,0); sw.push(1-q,q,0,0); } }
  for(let j=0;j<NV;j++) for(let i=0;i<NU;i++){ const p=j*(NU+1)+i, q=p+NU+1; ix.push(p,q,p+1,p+1,q,q+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4)); g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4)); g.setIndex(ix); g.computeVertexNormals();
  const cv=document.createElement('canvas'); cv.width=cv.height=256; const x=cv.getContext('2d'), col=L.beard.c, rgb=k=>'rgb('+col.map(q=>Math.min(255,q*k)|0).join()+')'; x.fillStyle=rgb(0.86); x.fillRect(0,0,256,256); let r=7; const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let i=0;i<900;i++){ const px=rnd()*256, py=rnd()*300-60, h=30+rnd()*80, w=(rnd()-0.5)*16; x.strokeStyle=rgb(0.55+rnd()*0.72); x.globalAlpha=0.55; x.lineWidth=0.8+rnd()*1.3; for(const o of [0,-256,256]){ x.beginPath(); x.moveTo(px+o,py); x.quadraticCurveTo(px+o+w,py+h/2,px+o,py+h); x.stroke(); } }
  const tx=new THREE.CanvasTexture(cv); tx.colorSpace=THREE.SRGBColorSpace; tx.wrapS=THREE.RepeatWrapping; tx.anisotropy=4; const q={g, m:new THREE.MeshStandardMaterial({map:tx, metalness:0, roughness:0.9, side:THREE.DoubleSide})}; beards.set(L,q); return q; }
function hangBeard(I,L){ const on=!!(L&&L.beard&&L.beard.hang); if(!on){ if(I.hb) I.hb.visible=false; return; } const q=beardGeo(L);
  if(!I.hb){ let main=null; I.inner.traverse(o=>{ if(o.isSkinnedMesh && !o.userData.back && !main) main=o; }); const h=I.hb=new THREE.SkinnedMesh(q.g,q.m); h.userData.back=true; h.frustumCulled=false; h.layers.mask=main.layers.mask; main.parent.add(h); h.position.copy(main.position); h.quaternion.copy(main.quaternion); h.scale.copy(main.scale); h.bind(main.skeleton,main.bindMatrix); }
  I.hb.visible=true; I.hb.geometry=q.g; I.hb.material=q.m; }
/* DW 2026-12-22: "always put the actual number on his back". The model's own back is blank; every 3D player gets his last name and number
   on a thin see-through patch that sits on the shirt and moves with it (sharp letters, and no big picture per player). */
const BX=0.105, BY0=0.585, BY1=0.805; let backG=null; const backGeos=new Map();
function backGeo(L){ if(backGeos.has(L)) return backGeos.get(L); const g=skinned().geometry, P=g.attributes.position, N=g.attributes.normal, X=g.index;
  if(!backG){ const keep=[], uv=new Float32Array(P.count*2); for(let v=0;v<P.count;v++){ uv[v*2]=0.5-(P.getX(v)-0.002)/(2*BX); uv[v*2+1]=(P.getY(v)-BY0)/(BY1-BY0); }   /* seen from behind, his left is on the left */
    for(let t=0;t<X.count;t+=3){ const a=X.getX(t), b=X.getX(t+1), c=X.getX(t+2), m=f=>(f(a)+f(b)+f(c))/3; if(m(v=>P.getZ(v))<-0.02 && m(v=>N.getZ(v))<-0.1 && [a,b,c].some(v=>uv[v*2]>0&&uv[v*2]<1&&uv[v*2+1]>0&&uv[v*2+1]<1)) keep.push(a,b,c); }
    backG={index:new THREE.BufferAttribute(new Uint16Array(keep),1), uv:new THREE.BufferAttribute(uv,2)}; }
  const src=L?shape(L):g, n=new THREE.BufferGeometry(); for(const k of ['position','normal','skinIndex','skinWeight']) n.setAttribute(k,src.attributes[k]); n.setAttribute('uv',backG.uv); n.setIndex(L&&L.left?turned(backG.index):backG.index); backGeos.set(L,n); return n; }
const lastName=n=>{ const w=String(n).replace(/\s*\(fl\)$/i,'').trim().split(/\s+/), k=/^(jr|sr|ii|iii|iv)\.?$/i.test(w[w.length-1])&&w.length>2?2:1; return w.slice(-k).join(' ').toUpperCase(); };
function backArt(name,no,rgb){ const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'), dark=0.3*rgb[0]+0.59*rgb[1]+0.11*rgb[2]<95, ink=dark?'#f4f4f2':'#151b3d', edge=dark?'rgba(0,0,0,.55)':'#f4f4f2';
  g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round'; const F='"Arial Black","Arial Bold",Arial,sans-serif';
  const put=(t,y,px,maxW,lw)=>{ g.font='900 '+px+'px '+F; const k=Math.min(1,maxW/(g.measureText(t).width||1)); g.save(); g.translate(256,y); g.scale(k,1); g.lineWidth=lw; g.strokeStyle=edge; g.strokeText(t,0,0); g.fillStyle=ink; g.fillText(t,0,0); g.restore(); };
  put(lastName(name),84,80,430,3); if(no) put(no,300,250,290,16);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
R.back=function(I,name,no,rgb){ no=String(no==null?'':no).trim(); const key=name?name+'|'+no+'|'+rgb.join():''; const L=R.look(name,I.fld);
  if(I.bkKey===key && I.bkL===L) return; I.bkL=L;
  let main=null; I.inner.traverse(o=>{ if(o.isSkinnedMesh && !o.userData.back && !main) main=o; });
  if(!I.bk){ if(!name){ I.bkKey=key; return; }
    const m=new THREE.MeshStandardMaterial({metalness:0, roughness:0.85, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-4});
    I.bk=new THREE.SkinnedMesh(backGeo(L),m); I.bk.userData.back=true; I.bk.frustumCulled=false; I.bk.layers.mask=main.layers.mask; main.parent.add(I.bk); I.bk.position.copy(main.position); I.bk.quaternion.copy(main.quaternion); I.bk.scale.copy(main.scale); I.bk.bind(main.skeleton,main.bindMatrix); }
  I.bk.visible=!!name; I.bk.geometry=backGeo(L);
  if(name && I.bkKey!==key){ const o=I.bk.material.map; I.bk.material.map=backArt(name,no,rgb); I.bk.material.needsUpdate=true; if(o) o.dispose(); }
  I.bkKey=key; };
let asked=false, busy=-1e9;
function loadPics(){ if(asked) return; asked=true; const one=(file,key,put,miss)=>{ const go=()=>{ const im=new Image(); im.onload=()=>{ put(im); mats.clear(); }; im.src=window[key]; }; if(window[key]) return go();
  window.__loadJS && window.__loadJS(file,go,()=>console.warn('look file missing: '+file+miss)); };
  one('players/look_shave.js','__LOOK_SHAVE',im=>{ shave=im; },' (they keep the beard)'); one('players/look_marks.js','__LOOK_MARKS',im=>{ marks=im; },' (no own hair colour or tattoos)'); }
};
