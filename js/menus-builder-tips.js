/* ==== v518 script 40 ==== */
try{
window.__ldp&&__ldp(90)
}catch(e){ console.error("[js/menus-builder-tips.js #40]",e); }
/* ==== v518 script 41: DW 2026-11-22: Menu as lists with drop-downs. Each existing control is moved (not copied) into its group, so it keeps wo ==== */
try{
/* DW 2026-11-22: Menu as lists with drop-downs. Each existing control is moved (not copied) into its group, so it keeps working as before. */
(function(){
  /* menuorder 2026-12-04 */ const GROUPS=[
    ['Game',       ['#btnNewGame','#btnResume']],
    ['Rules',      ['L:Visitors ','L:Home ','#btnBox','#btnTestStats','L:Home run limit','#rrWrap','L:Bases','#btnFakes','#btnAutoPitch','#btnAutoDef','#btnPractice','#btnDrill','#ballWrap']],
    ['Graphics',   ['L:Layout','#btnFill','#btnText','#btnView','#btnZone','#btnGuide','#btnTrail','#btnFollowCam','#btnShadows','#bshWrap','#btnCall','#btnInfo','#btnRatePop','#btnRateName','L:Board photo','#board1Wrap','L:Touch buttons','#annBtn','L:Voice','#btnSayNames','#btnReplay','#btnReplayRec','#btnRec','#btnRecBat']],
    ['Wind',       ['L:Wind','#wxPickBox','L:Date','#wxCityNote']],
    ['Pick Field', ['#parkWrap']],
    ['Build Field',['#btnStadium','#btnParkEdit','#turfWrap','#turfPatWrap','#wallWrap']],
    ['Uniforms',   ["L:Visitors' shirts","L:Visitors' pants","L:Visitors' stripes ","L:Visitors' stripe style","L:Visitors' 2nd","L:Visitors' hats",'L:Home shirts','L:Home pants','L:Home stripes ','L:Home stripe style','L:Home 2nd','L:Home hats']],
    ['Sliders',    ['#btnOvl']]];
  let KEY='sbMenuOpen';
  function find(bar,sel){ if(sel[0]==='#') return document.getElementById(sel.slice(1));
    const t=sel.slice(2); for(const el of bar.querySelectorAll(':scope > label')){ const tx=(el.firstChild&&el.firstChild.nodeType===3?el.firstChild.textContent:el.textContent).replace(/\s+/g,' ').trimStart(); if(tx.startsWith(t.trim()) && (t.endsWith(' ')?tx.trim()===t.trim():true)) return el; } return null; }
  function build(){ const bar=document.querySelector('header .viewbar'); if(!bar) return false; if(bar.querySelector('.mgrpWrap')) return true;
    const wrap=document.createElement('div'); wrap.className='mgrpWrap'; let open=''; try{ open=localStorage.getItem(KEY)||''; }catch(e){}
    for(const [name,items] of GROUPS){ const d=document.createElement('details'); d.className='mgrp'; if(open===name) d.open=true; const sm=document.createElement('summary'); sm.textContent=name; d.appendChild(sm);
      const body=document.createElement('div'); body.className='mbody'; d.appendChild(body);
      for(const sel of items){ const el=find(bar,sel); if(el && el.parentNode===bar) body.appendChild(el); else if(el && sel==='#btnAutoDef') body.appendChild(el); }
      d.addEventListener('toggle',()=>{ if(d.open){ wrap.querySelectorAll('details.mgrp').forEach(o=>{ if(o!==d) o.open=false; }); try{ localStorage.setItem(KEY,name); }catch(e){} } else { try{ if(localStorage.getItem(KEY)===name) localStorage.setItem(KEY,''); }catch(e){} } });
      wrap.appendChild(d); }
    bar.insertBefore(wrap,bar.firstChild);
    /* anything added later (or not listed) goes into the best group by its id, else Graphics */
    const leftovers=()=>{ for(const el of Array.from(bar.children)){ if(el===wrap) continue; const id=el.id||''; const g=/Def|Pitch|Rule|Game/.test(id)?'Rules':/Wind|wx/.test(id)?'Wind':'Graphics';
        const d=Array.from(wrap.children).find(x=>x.firstChild.textContent===g); d.querySelector('.mbody').appendChild(el); } };
    leftovers(); new MutationObserver(leftovers).observe(bar,{childList:true});
    return true; }
  let n=0; const tm=setInterval(()=>{ n++; if((document.getElementById('btnAutoDef') || n>40) && build()) clearInterval(tm); },250);
})();
}catch(e){ console.error("[js/menus-builder-tips.js #41]",e); }
/* ==== v518 script 42 ==== */
try{
window.__ldp&&__ldp(90)
}catch(e){ console.error("[js/menus-builder-tips.js #42]",e); }
/* ==== v518 script 43: DW 2026-11-22: Player builder. The swing is the real filmed swing (Cody Herring, 6'4" 190 lb); only the body changes. He ==== */
try{

/* DW 2026-11-22: Player builder. The swing is the real filmed swing (Cody Herring, 6'4" 190 lb); only the body changes.
   Height: the whole frame grows about his feet. Weight: the shirt and pants get wider around his own centre line
   (most at the belly, less at the chest, hips and legs, none at the head); the arms, hands and bat just move out with the body edge, so they stay together. */
(function(){
const BASES={ b2:{name:'Cody Herring', hIn:76, lb:210, n:51, fx:r=>491.5-r[4], fy:r=>945-r[5], ox:fx=>491.5-fx, oy:fy=>945-fy, L:'b2L', R:'b2R'},
  b4:{name:'Inness', hIn:80, lb:282, n:41, fx:r=>-r[4], fy:r=>-r[5], ox:fx=>-fx, oy:fy=>-fy, L:'b4L', R:'b4R'} };   /* DW 2026-11-22: Inness as the game draws him measures 5% taller and 13% wider than Herring (cap to feet 781 vs 742 px, belly 147 vs 130 px), i.e. the same picture size as a 6 ft 8, 255 lb Herring; so equal numbers give equal size */
const PB={ hIn:79, lb:240, on:true, cache:new Map(), gen:0, base:'b2', look:{} };
const B=()=>BASES[PB.base];
window.__PB=PB; PB.dev={};
const prof=[ // (row position, extra-width weight) from the top of the shirt (0) to the waist (1), then waist (1) to the feet (2)
  [-0.25,0],[0,0.95],[0.25,1.2],[0.6,1.35],[0.85,1.35],[1,1.3],[1.25,1.1],[1.5,0.75],[1.8,0.45],[2,0.3]];   /* DW 2026-11-22: belly-heavy widening read as a pot belly and a flapping shirt back; flatter now */
function profAt(t){ if(t<=prof[0][0]) return 0; for(let i=1;i<prof.length;i++){ if(t<=prof[i][0]){ const [a,va]=prof[i-1],[b,vb]=prof[i]; return va+(vb-va)*(t-a)/(b-a); } } return prof.at(-1)[1]; }
function extra(){ const s=PB.hIn/B().hIn, w=PB.lb/(B().lb*s*s*s); return Math.sqrt(Math.max(0.55,w))-1; }   // a bigger man of the same build is already wider by s; this is the width on top of that
function isShirt(r,g,b){ return r>g+45 && r>b+35; }
function isPants(r,g,b){ return b>r+25 && b>g+5 && (r+g+b)<520; }
function smooth(a,rad){ const n=a.length,o=new Array(n); for(let i=0;i<n;i++){ let s=0,c=0; for(let j=Math.max(0,i-rad);j<=Math.min(n-1,i+rad);j++){ if(a[j]!=null){ s+=a[j]; c++; } } o[i]=c?s/c:null; } return o; }
/* the game recolours the uniform; the builder reads shirt/pants from the original colour-coded sheet */
function rawFor(img){ const R=window.__RAWSPR; if(!R||typeof IMG==='undefined') return null; return img===IMG.batterA?R.a:img===IMG.batterB?R.b:img===IMG.batter4?R.b4:null; }
function rawData(raw,sx,sy,w,h){ if(!raw) return null; const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(raw,sx,sy,w,h,0,0,w,h); return g.getImageData(0,0,w,h).data; }
function umCrop(raw,sx,sy,w,h){ const U=raw.__um, W=raw.width, o=new Uint8Array(w*h); for(let y=0;y<h;y++){ const r0=(sy+y)*W+sx; for(let x=0;x<w;x++) o[y*w+x]=U[r0+x]; } return o; }
/* DW 2026-11-22: "erase the little jut in the belly and the wind flapping the back of the shirt". On the lower shirt, a row's outer
   edge may not stick out past a smooth line through the rows around it; what sticks out is cut away (only shirt with open air beyond it). */
function trimShirt(D,RD,w,h){ const sh=i=>D[i+3]>40&&isShirt(RD[i],RD[i+1],RD[i+2]); let y0=-1,y1=-1; const L=new Array(h).fill(null), Rr=new Array(h).fill(null);
  for(let y=0;y<h;y++){ let lo=-1,hi=-1,alo=-1,ahi=-1; for(let x=0;x<w;x++){ const i=(y*w+x)*4; if(D[i+3]>40){ if(alo<0) alo=x; ahi=x; } if(sh(i)){ if(lo<0) lo=x; hi=x; } }
    if(lo<0) continue; if(y0<0) y0=y; y1=y; if(alo>=lo-4) L[y]=lo; if(ahi<=hi+4) Rr[y]=hi; }
  if(y0<0||y1-y0<40) return; const ys=y0+Math.round((y1-y0)*0.35);
  const env=(a,sg)=>{ const o=new Array(h).fill(null); for(let y=y0;y<=y1;y++){ const v=[]; for(let j=Math.max(y0,y-30);j<=Math.min(y1,y+30);j++) if(a[j]!=null) v.push(a[j]); if(v.length<8) continue; v.sort((p,q)=>p-q); o[y]=v[Math.floor(v.length*(sg>0?0.5:0.5))]; } return o; };
  const mL=env(L,-1), mR=env(Rr,1);
  for(let y=ys;y<=y1;y++){ if(Rr[y]!=null&&mR[y]!=null&&Rr[y]>mR[y]+3){ for(let x=Math.ceil(mR[y]+3);x<=Rr[y]+4&&x<w;x++){ const i=(y*w+x)*4; D[i+3]= x<mR[y]+4.5 ? Math.min(D[i+3],140) : 0; } }
    if(L[y]!=null&&mL[y]!=null&&L[y]<mL[y]-3){ for(let x=Math.max(0,L[y]-4);x<=Math.floor(mL[y]-3);x++){ const i=(y*w+x)*4; D[i+3]= x>mL[y]-4.5 ? Math.min(D[i+3],140) : 0; } } } }
function warpFrame(img,r,idx){
  const [sx,sy,w,h]=r, fx=B().fx(r), fy=B().fy(r);
  const c0=document.createElement('canvas'); c0.width=w; c0.height=h; const g0=c0.getContext('2d',{willReadFrequently:true}); g0.drawImage(img,sx,sy,w,h,0,0,w,h);
  const ID=g0.getImageData(0,0,w,h), D=ID.data; const RW_=rawFor(img), RD=rawData(RW_,sx,sy,w,h)||D; try{ (PB.looksFn||applyLooks)(D,w,h,idx,RD,RW_&&RW_.__um?umCrop(RW_,sx,sy,w,h):null); }catch(e){ console.error('builder looks',e); }
  trimShirt(D,RD,w,h);
  // rows: shirt top, waist, and per-row body centre + half width (largest shirt/pants run)
  let shirtTop=-1, waist=-1; const cx=new Array(h).fill(null), R=new Array(h).fill(null);
  for(let y=0;y<h;y++){ let ns=0,np=0, best=null, run=null;
    for(let x=0;x<=w;x++){ let m=false; if(x<w){ const i=(y*w+x)*4; if(D[i+3]>140){ const a=D[i],b=D[i+1],c=D[i+2]; const a2=RD[i],b2=RD[i+1],c2=RD[i+2], s=isShirt(a2,b2,c2), p=isPants(a2,b2,c2); if(s) ns++; if(p) np++; m=s||p; } }
      if(m){ if(!run) run=[x,x]; else run[1]=x; } else if(run){ if(!best||run[1]-run[0]>best[1]-best[0]) best=run; run=null; } }
    if(shirtTop<0 && ns>=10) shirtTop=y;
    if(shirtTop>=0 && waist<0 && np>ns && np>=10 && y>shirtTop+20) waist=y;
    if(best && best[1]-best[0]>=8){ cx[y]=(best[0]+best[1])/2; R[y]=(best[1]-best[0])/2; } }
  if(shirtTop<0){ shirtTop=Math.round(h*0.12); } if(waist<0) waist=Math.round(shirtTop+(fy-shirtTop)*0.4);
  // legs: use the whole pants span (both legs) so the stance doesn't split
  for(let y=waist+Math.round((fy-waist)*0.25);y<h;y++){ let lo=1e9,hi=-1; for(let x=0;x<w;x++){ const i=(y*w+x)*4; if(D[i+3]>140 && isPants(RD[i],RD[i+1],RD[i+2])){ if(x<lo) lo=x; if(x>hi) hi=x; } } if(hi>lo+6){ cx[y]=(lo+hi)/2; R[y]=(hi-lo)/2; } }
  const CX=smooth(smooth(cx,12),12), RR=smooth(smooth(R,12),12);
  let lastC=CX.find(v=>v!=null)??w/2, lastR=RR.find(v=>v!=null)??20; const e=extra(); let pad=2;
  const K=new Float32Array(h), C=new Float32Array(h), RW=new Float32Array(h);
  for(let y=0;y<h;y++){ if(CX[y]!=null) lastC=CX[y]; if(RR[y]!=null) lastR=RR[y]; C[y]=lastC; RW[y]=Math.min(lastR, w*0.45);
    const t = y<waist ? (y-shirtTop)/Math.max(1,waist-shirtTop) : 1+(y-waist)/Math.max(1,fy-waist);
    K[y]=1+e*profAt(t); pad=Math.max(pad, Math.ceil(Math.max(0,K[y]-1)*RW[y])+2); }
  const W2=w+2*pad, out=new ImageData(W2,h), O=out.data;
  for(let y=0;y<h;y++){ const k=K[y], c=C[y]+pad, Rr=RW[y], kR=k*Rr;
    for(let x=0;x<W2;x++){ const d=x+0.5-c; const ad=Math.abs(d); const sd = ad<=kR ? d/k : Math.sign(d)*(ad-kR+Rr); const xs=c+sd-pad-0.5;
      const x0=Math.floor(xs), f=xs-x0; const o=(y*W2+x)*4;
      for(let ch=0;ch<4;ch++){ const v0= x0>=0&&x0<w ? D[(y*w+x0)*4+ch] : 0, v1= x0+1>=0&&x0+1<w ? D[(y*w+x0+1)*4+ch] : 0; O[o+ch]=v0+(v1-v0)*f; } } }
  const s=PB.hIn/B().hIn, c1=document.createElement('canvas'); c1.width=W2; c1.height=h; c1.getContext('2d').putImageData(out,0,0);
  const c2=document.createElement('canvas'); c2.width=Math.round(W2*s); c2.height=Math.round(h*s); const g2=c2.getContext('2d'); g2.imageSmoothingQuality='high'; g2.drawImage(c1,0,0,c2.width,c2.height);
  c2.src='pb:'+(PB.gen)+':'+sx+','+sy+':'+(img.src||'').length;
  const nfx=(fx+pad)*s, nfy=fy*s;
  return {img:c2, r:[0,0,c2.width,c2.height, B().ox(nfx), B().oy(nfy)]};
}

/* DW 2026-11-22: player looks. Hair and skin masks for every frame come from a hair/skin finder model run offline (window.__PB_MASKS);
   the colour is changed by ratio so the shading and texture of the real frame stay. */
const SKIN={light:[226,186,154],fair:[214,168,134],tan:[186,136,98],brown:[140,94,64],dark:[92,60,42]};
const HAIR={'Jet black':[20,18,18],'Black':[32,28,26],'Soft black':[45,38,34],'Dark brown':[62,44,32],'Chestnut':[92,58,38],'Medium brown':[112,78,50],'Light brown':[140,104,70],
  'Dark blond':[160,128,82],'Blond':[200,168,110],'Light blond':[226,204,150],'Platinum':[232,226,206],'Strawberry blond':[196,130,82],'Ginger':[184,92,46],'Red':[160,70,36],'Auburn':[120,52,34],
  'Copper':[176,96,52],'Salt and pepper':[110,108,106],'Grey':[150,148,146],'Silver':[190,190,192],'White':[228,226,222]};
const MASK={};
function maskImg(base){ const m=window.__PB_MASKS&&window.__PB_MASKS[base]; if(!m) return null; if(!MASK[base]){ const im=new Image(); im.src=m.src; MASK[base]={im,lay:m.lay,avg:null}; } return MASK[base].im.complete&&MASK[base].im.naturalWidth?MASK[base]:null; }
function maskFor(base,idx,w,h){ const M=maskImg(base); if(!M||!M.lay[idx]) return null; const [x,tw,th]=M.lay[idx]; const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(M.im,x,0,tw,th,0,0,w,h); return g.getImageData(0,0,w,h).data; }
function baseAvgs(base){ const M=MASK[base]; if(M&&M.avg) return M.avg; const s=[0,0,0,0];
  for(let idx=0; idx<Math.min(B().n,12); idx++){ const c=PB._orig(idx); if(!c||!c.img) continue; const [sx,sy,w,h]=c.r; const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d',{willReadFrequently:true}); g.drawImage(c.img,sx,sy,w,h,0,0,w,h); const D=g.getImageData(0,0,w,h).data, m=maskFor(base,idx,w,h); if(!m) continue;
    for(let p=0;p<w*h;p++){ const i=p*4; if(D[i+3]<200) continue; if(m[i+1]>200){ s[0]+=D[i]; s[1]+=D[i+1]; s[2]+=D[i+2]; s[3]++; } } }
  const avg={skin:s[3]?[s[0]/s[3],s[1]/s[3],s[2]/s[3]]:[190,140,110]}; if(MASK[base]) MASK[base].avg=avg; return avg; }
const ss=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const hash=n=>{ n=(n<<13)^n; return 1-((n*(n*n*15731+789221)+1376312589)&0x7fffffff)/1073741824; };
/* the head, found from the cap (the game's cap map): box under the cap, and which side the face is on (the brim side) */
function headBox(U,w,h){ if(!U) return null; let x0=1e9,x1=-1,y0=1e9,y1=-1; for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(U[y*w+x]===255){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  if(x1<0) return null; const cw=x1-x0+1, ch=y1-y0+1; let lo=[1e9,-1], hi=[1e9,-1];
  for(let y=y0;y<=y1;y++){ const band=(y-y0)/ch<0.45?hi:((y-y0)/ch>0.6?lo:null); if(!band) continue; for(let x=x0;x<=x1;x++) if(U[y*w+x]===255){ if(x<band[0]) band[0]=x; if(x>band[1]) band[1]=x; } }
  const sideL=(hi[0]-lo[0]), sideR=(lo[1]-hi[1]); const face=sideR>sideL+3?1:sideL>sideR+3?-1:0;
  const crown=hi[1]>=0?[(hi[0]+hi[1])/2,(hi[1]-hi[0])]:[(x0+x1)/2,cw];
  return {x0,x1,y0,y1,cw:Math.max(12,crown[1]),cx:crown[0],face}; }
/* which side of the head the face is on, for this filmed swing: the brim side in most frames (the sheet is the same for lefty and righty) */
const FACE={};
function faceSide(base){ if(base in FACE) return FACE[base]; let sum=0; try{ for(let idx=0; idx<B().n; idx++){ const c=PB._orig(idx); if(!c||!c.img) continue; const raw=rawFor(c.img); if(!raw||!raw.__um) continue; const [sx,sy,w,h]=c.r; const hb=headBox(umCrop(raw,sx,sy,w,h),w,h); if(hb) sum+=hb.face; } }catch(e){}
  return FACE[base]= sum>2?1:sum<-2?-1:0; }
function applyLooks(D,w,h,idx,RD,U){ const L=PB.look; if(!L||!(L.skin||L.hairCol||L.hairLen==='buzz'||L.beard)) return; const m=maskFor(PB.base,idx,w,h); if(!m) return; const A=baseAvgs(PB.base);
  const sk=L.skin&&SKIN[L.skin], hc=L.hairCol&&HAIR[L.hairCol];
  const sr=sk?[sk[0]/A.skin[0],sk[1]/A.skin[1],sk[2]/A.skin[2]]:[1,1,1];
  const lumA=0.3*A.skin[0]+0.59*A.skin[1]+0.11*A.skin[2], LUM=(r,g,b)=>0.3*r+0.59*g+0.11*b;
  const HB=headBox(U,w,h), raw=RD||D;
  const isUni=i=>{ const r=raw[i],g=raw[i+1],b=raw[i+2]; return (r>2.2*g+4&&r>2.2*b+4)||(b>1.7*g&&b>2.2*r)||(U&&U[i>>2]); };
  const isShirtRaw=i=>{ const r=raw[i],g=raw[i+1],b=raw[i+2]; return r>2.2*g+4&&r>2.2*b+4; };
  const batOrGlove=i=>{ const r=raw[i],g=raw[i+1],b=raw[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b); return mx>135 && (mx-mn)<0.2*mx; };
  /* hair: the finder's hair mask, plus dark pixels under the back of the cap (never the face side), so the shade holds frame to frame */
  const hairW=new Float32Array(w*h); let hs=0,hn=0;
  for(let p=0;p<w*h;p++){ const i=p*4; if(D[i+3]<20) continue; if(isUni(i)||batOrGlove(i)){ hairW[p]=0; continue; } let v=ss(70,190,m[i]); if(m[i+2]>150) v*=0.3;
    if(HB && HB.face!==0 && !isUni(i)){ const x=p%w, y=(p/w)|0; if(y>=HB.y1-HB.cw*0.1 && y<=HB.y1+HB.cw*0.4 && Math.abs(x-HB.cx)<HB.cw*0.6){ const soft=ss(-0.0,0.18,-(x-HB.cx)*HB.face/HB.cw)*ss(0.6,0.45,Math.abs(x-HB.cx)/HB.cw)*ss(0.4,0.28,(y-HB.y1)/HB.cw); const l=LUM(raw[i],raw[i+1],raw[i+2]); if(l<lumA*0.62) v=Math.max(v,soft*ss(lumA*0.62,lumA*0.4,l)); }   /* soft edges, no hard line */ }
    hairW[p]=v; if(v>0.5){ hs+=LUM(D[i],D[i+1],D[i+2]); hn++; } }
  const hm=hn?hs/hn:80;
  /* beard: one smooth shape hung from the jaw on the face (brim) side, sized from the cap so it is the same every frame */
  const bc=L.beardCol?HAIR[L.beardCol]:(hc||[70,50,36]), beardW=new Float32Array(w*h);
  if(L.beard && HB){ const f=faceSide(PB.base)||HB.face, cw=HB.cw;
    /* depth of the beard below the cap, how far it may sit over the shirt, fuzz past the outline, strength */
    const P={stubble:[0.34,0,0,0.45],short:[0.38,0,0.03,0.9],full:[0.50,0,0.06,1],long:[0.64,0,0.09,1]}[L.beard];
    const top=HB.y1+cw*0.08, bot=HB.y1+cw*P[0], half=cw*0.58;
    const y0=Math.max(0,Math.floor(top)), y1=Math.min(h-1,Math.ceil(bot)), x0=Math.max(0,Math.floor(HB.cx-half-cw*0.1)), x1=Math.min(w-1,Math.ceil(HB.cx+half+cw*0.1));
    const fz=Math.max(1,Math.round(cw*P[2]));
    /* how far each pixel is from the body outline (for the fuzz just outside it) */
    const near=new Uint8Array(w*h); if(fz>1) for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const p=y*w+x; if(D[p*4+3]>40) continue; let ok=0;
      for(let k=1;k<=fz&&!ok;k++){ for(const [dx,dy] of [[k,0],[-k,0],[0,-k],[k,-k],[-k,-k]]){ const xx=x+dx,yy=y+dy; if(xx<0||yy<0||xx>=w||yy>=h) continue; const q=(yy*w+xx)*4; if(D[q+3]>120&&!(U&&U[yy*w+xx])&&!isShirtRaw(q)&&!batOrGlove(q)){ ok=k; break; } } } near[p]=ok; }
    for(let y=y0;y<=y1;y++){ const ty=(y-top)/(bot-top);
      for(let x=x0;x<=x1;x++){ const p=y*w+x, i=p*4, u=(x-HB.cx)/half;
        /* a soft oval hung from the jaw on the face (brim) side; only side whiskers reach round the back of the neck */
        const ox=HB.cx+(f||0)*cw*0.22, oy=top+(bot-top)*0.42, ex=(x-ox)/(cw*0.52), ey=(y-oy)/((bot-top)*0.62), d=Math.sqrt(ex*ex+ey*ey)+0.05*hash((x|0)*7+(y|0)*131);
        let a=(1-ss(0.7,1.0,d))*ss(0,0.3,ty)*P[3]*(f!==0&&(x-HB.cx)*f<-cw*0.15?0.55:1);
        if(a<=0.02) continue;
        if(D[i+3]>40){ if(U&&U[p]) continue; if(batOrGlove(i)) continue;
          if(isShirtRaw(i)) continue;
          else { if(isUni(i)) continue; const l=LUM(raw[i],raw[i+1],raw[i+2]); if(l>lumA*1.45) continue; }   /* head and neck by colour, not by the finder's mask, so the beard is there every frame */
          if(L.beard==='stubble') a*=0.8; }
        else { const k=near[p]; if(!k) continue; const fa=a*(1-k/(fz+1))*(0.55+0.45*hash(x*13+y*7)); if(fa<0.15) continue; D[i]=bc[0]; D[i+1]=bc[1]; D[i+2]=bc[2]; D[i+3]=Math.round(255*fa); a=1; }
        beardW[p]=Math.max(beardW[p],a); } } }
  for(let p=0;p<w*h;p++){ const i=p*4; if(D[i+3]<20) continue; const hsw=hairW[p], ks=ss(70,190,m[i+1]), bw=beardW[p]; if(hsw<=0&&ks<=0&&bw<=0) continue;
    let r=D[i],g=D[i+1],b=D[i+2];
    if(L.hairLen==='buzz' && hsw>0){ const l=LUM(r,g,b), k=Math.min(1.25,(l+40)/lumA); const t=[A.skin[0]*sr[0]*k*0.92,A.skin[1]*sr[1]*k*0.92,A.skin[2]*sr[2]*k*0.92]; r=r*(1-hsw)+t[0]*hsw; g=g*(1-hsw)+t[1]*hsw; b=b*(1-hsw)+t[2]*hsw; }
    else if(hc && hsw>0){ const rel=Math.max(0.5,Math.min(1.55,LUM(r,g,b)/hm)), k=0.4+0.6*rel;   /* keep the strands and shadows of the real hair */ r=r*(1-hsw)+Math.min(255,hc[0]*k)*hsw; g=g*(1-hsw)+Math.min(255,hc[1]*k)*hsw; b=b*(1-hsw)+Math.min(255,hc[2]*k)*hsw; }
    const nearShirt=raw[i]>1.6*raw[i+1]+10&&raw[i]>1.6*raw[i+2]+10;   /* the shirt-arm edge: never lighten it (it showed as a light ring round the forearm) */
    if(sk && ks>0 && bw<0.9 && !nearShirt && !isUni(i)){ const q=ks*(1-bw); r=r*(1-q)+Math.min(255,r*sr[0])*q; g=g*(1-q)+Math.min(255,g*sr[1])*q; b=b*(1-q)+Math.min(255,b*sr[2])*q; }
    if(bw>0){ const x=p%w, y=(p/w)|0; const s1=Math.sin(x*0.9+Math.sin(y*0.11)*2.2)*0.5+0.5, s2=Math.sin(x*0.37+y*0.05+1.7)*0.5+0.5;
      const sh=(0.74+0.16*s1+0.10*s2)*(HB?0.9+0.1*Math.min(1,(y-HB.y1)/(HB.cw*0.4)):1);
      r=r*(1-bw)+Math.min(255,bc[0]*sh)*bw; g=g*(1-bw)+Math.min(255,bc[1]*sh)*bw; b=b*(1-bw)+Math.min(255,bc[2]*sh)*bw; }
    D[i]=r; D[i+1]=g; D[i+2]=b; } }
Object.assign(PB.dev,{SKIN:()=>SKIN,HAIR:()=>HAIR,maskFor:(...a)=>maskFor(...a),baseAvgs:(...a)=>baseAvgs(...a),headBox:(...a)=>headBox(...a),B:()=>B()});

/* ===== DW 2026-11-22: every batter at his own height and weight (from the player sheet, columns G and H). All batters use the filmed
   Cody Herring swing (b2; lefties use the mirrored sheet); the body is reshaped as in the player builder. Frames are warmed up between
   pitches so the swing never stutters; only the current batter's frames are kept. ===== */
PB.on=true; PB.base='b2'; PB.look={}; PB.key='';
const orig=window.sprCell; PB._orig=orig;
const SHEET_HW={"acevedo|a": [69, 235], "bennett|j": [74, 225], "collins|a": [72, 225], "dawe|a": [76, 280], "ervine|t": [76, 235], "fry|f": [73, 185], "fry|j": [68, 175], "harvey|r": [77, 305], "miller|a": [71, 200], "miller|j": [72, 200], "mucciarelli|j": [69, 175], "purcell|a": [75, 250], "riley|j": [76, 235], "storey|t": [72, 220], "vanderhoof|j": [74, 205], "yoder|b": [71, 180], "andrews|a": [70, 185], "barnes|h": [71, 175], "briggs|c": [71, 195], "cayton|d": [72, 210], "clark|t": [78, 260], "jones|b": [72, 245], "latimore|f": [71, 175], "lewis|s": [72, 235], "mack|b": [72, 230], "marshburn|t": [72, 210], "matte|p": [72, 225], "matusik|j": [75, 255], "pearson|k": [76, 240], "reckart|b": [72, 220], "williams|e": [71, 250], "yates|j": [74, 215]};   /* DW's player sheet, '2026 A+ Players' columns G (HT) and H (WT), Dan Smith and Resmondo */
function sheetHW(b){ const p=String(b&&b.name||'').trim().split(/\s+/); if(p.length<2) return null; return SHEET_HW[p[p.length-1].toLowerCase()+'|'+p[0][0].toLowerCase()]||null; }
function htOf(b){ if(!b) return 0; const q=sheetHW(b); if(q) return q[0]; if(b.htIn) return +b.htIn; const p=b.prof||{}; const m=/(\d)\s*['’]\s*(\d{1,2})?/.exec(String(p.ht||'')); if(m) return (+m[1])*12+(+(m[2]||0)); try{ if(typeof DS_HT!=='undefined' && DS_HT[b.name]) return DS_HT[b.name]; }catch(e){} return 0; }
function wtOf(b){ const q=sheetHW(b); if(q) return q[1]; const p=(b&&b.prof)||{}; const v=parseFloat(String(p.wt||b&&b.wt||'').replace(/[^0-9.]/g,'')); return isFinite(v)&&v>100?v:0; }
window.__pbSize=b=>{ let h=htOf(b)||72, w=wtOf(b); if(!w) w=Math.round(205*Math.pow(h/72,2)); return {h:Math.max(64,Math.min(82,h)), w:Math.max(140,Math.min(340,w))}; };   /* unknown weight: a normal build for his height */
window.sprCell=function(idx){ const c=orig(idx); if(!PB.on || HITTER.sheet!==PB.base || !c || !c.img) return c;
  const key=PB.key+'|'+((c.img.src||'').length)+'|'+(c.img.width)+'|'+c.r.join(','); let v=PB.cache.get(key);
  if(!v){ try{ v=warpFrame(c.img,c.r,c.idx); }catch(e){ console.error('size',e); return c; } PB.cache.set(key,v); }
  return {img:v.img, r:v.r, idx:c.idx}; };
let warmT=null;
function pbWarm(){ clearTimeout(warmT); let i=0; window.__pbWarm=true; const step=()=>{ try{ if(HITTER.sheet!==PB.base){ window.__pbWarm=false; return; } const t0=performance.now(); while(i<B().n && performance.now()-t0<12) window.sprCell(i++); }catch(e){ i=B().n; } if(i<B().n) warmT=setTimeout(step,16); else window.__pbWarm=false; }; step(); }
window.__pbSet=function(b){ PB.base=(typeof HITTER!=='undefined'&&HITTER.sheet==='b4')?'b4':'b2'; const z=window.__pbSize(b), k=PB.base+z.h+'x'+z.w+'|'+((typeof S!=='undefined'&&S.half)?1:0); if(k===PB.key && PB.cache.size){ return; } PB.hIn=z.h; PB.lb=z.w; PB.key=k; PB.gen++; PB.cache.clear(); pbWarm(); };
window.__pbRefresh=()=>{ PB.key=''; try{ window.__pbSet(curBatter()); }catch(e){} };   /* uniform colours changed */
})();

try{ setUpBatter(false); }catch(e){}

}catch(e){ console.error("[js/menus-builder-tips.js #43]",e); }
/* ==== v518 script 44 ==== */
try{
window.__ldp&&__ldp(91)
}catch(e){ console.error("[js/menus-builder-tips.js #44]",e); }
/* ==== v518 script 45: DW 2026-11-23: whole-game strike swing % in the Now batting panel ==== */
try{
/* DW 2026-11-23: whole-game strike swing % in the Now batting panel */
__every(()=>{ try{ const nb=document.getElementById('nowBat'); if(!nb) return; let el=document.getElementById('gameSS'); if(!el || !nb.contains(el)){ el=document.createElement('small'); el.id='gameSS'; el.style.cssText='display:block;color:#ff4d5a;font-weight:700'; nb.appendChild(el); }
  const L=(typeof TS!=='undefined'&&TS.log)||[], sw=L.filter(c=>c.sw), st=sw.filter(c=>c.st).length;
  /* DW 2026-11-23: batting average on swings at strikes and on swings at balls (at-bats that ended on that swing: ball in play or swinging strike two) */
  const HIT=/^SINGLE|^DOUBLE|^TRIPLE|GROUND-RULE|^HOME RUN TO|INSIDE-THE-PARK/, abEnd=c=>(c.res && c.res!=='FOUL' && c.out!=='miss') || (c.out==='miss' && /-2$/.test(c.c||'')), avg=a=>{ const ab=a.filter(abEnd), h=ab.filter(c=>HIT.test(c.res||'')).length; return ab.length?(h/ab.length).toFixed(3).replace(/^0/,'')+' ('+h+'-'+ab.length+')':'---'; };
  const tx=sw.length?'Game strike swing: '+Math.round(100*st/sw.length)+'% ('+st+' of '+sw.length+') · AVG on strikes '+avg(sw.filter(c=>c.st))+' · on balls '+avg(sw.filter(c=>!c.st)):'Game strike swing: no swings yet'; if(el.textContent!==tx) el.textContent=tx; }catch(e){} },1000);

}catch(e){ console.error("[js/menus-builder-tips.js #45]",e); }
/* ==== v518 script 46 ==== */
try{
window.__ldp&&__ldp(91)
}catch(e){ console.error("[js/menus-builder-tips.js #46]",e); }
/* ==== v518 script 47: DW 2026-11-23: tooltips everywhere ==== */
try{
/* DW 2026-11-23: tooltips everywhere */
(function(){
const G={
 'PA':'Plate appearances: every time he came up (hits, outs, walks, sacrifice flies)',
 'AB':'At bats: plate appearances minus walks and sacrifice flies',
 'H':'Hits','HITS':'Hits','1B':'Singles','2B':'Doubles','3B':'Triples','HR':'Home runs (over the fence and inside the park)',
 'R':'Runs scored','RBI':'Runs batted in: runners who scored because of his hit, out, walk or sac fly (none on a double play)',
 'BB':'Walks (base on balls)','K':'Strikeouts (includes foul outs with two strikes)','SO':'Strikeouts','SO look':'Strikeouts looking (called third strike)',
 'OB':'Times on base: hits + walks + safe on error','OB%':'On-base percentage: times on base divided by plate appearances',
 'Team OB%':'Team on-base percentage: all times on base divided by all plate appearances',
 'AVG':'Batting average: hits divided by at bats','OBP':'On-base percentage: (hits + walks) divided by (at bats + walks + sac flies)',
 'SLG':'Slugging: total bases (1B=1, 2B=2, 3B=3, HR=4) divided by at bats','OPS':'OBP + SLG','RP7':'RP7 from the player sheet: 7 x SLG / (1 - OBP), the same as (21 / (1 - OBP)) x SLG / 3',
 'SF':'Sacrifice flies: a caught fly with fewer than 2 outs that scores a runner','ROE':'Reached on an error','GIDP':'Grounded into a double play',
 'GO':'Ground outs','GB out':'Ground balls that were outs','GB hit':'Ground balls that went for hits','Foul out':'Foul balls caught or two-strike foul outs',
 'LOB':'Runners left on base when the half inning ended','DP':'Double plays turned',
 'PO':'Putouts: the fielder who held the ball when the out was made','PUTOUTS':'Putouts: the fielder who held the ball when the out was made',
 'A':'Assists: fielders who handled the ball on the play before the putout','ASSISTS':'Assists: fielders who handled the ball on the play before the putout',
 'E':'Errors','ERRORS':'Errors: dropped, kicked or juggled balls and wild throws that let a runner reach or move up',
 'CHANCES':'Chances: putouts + assists + errors','FLD%':'Fielding percentage: (putouts + assists) divided by chances',
 'IP':'Innings pitched: outs divided by 3','BF':'Batters faced','P/BF':'Pitches per batter faced','P/PA':'Pitches seen per plate appearance',
 'WHIP':'Walks + hits per inning pitched','BAA':'Batting average against: hits allowed divided by at bats against',
 'RA/7':'Runs allowed per 7 innings: runs times 21 divided by outs','H/7':'Hits allowed per 7 innings','HR/7':'Home runs allowed per 7 innings',
 'BB/7':'Walks per 7 innings','SO/7':'Strikeouts per 7 innings','K/BB':'Strikeouts divided by walks',
 'K%':'Strikeouts divided by plate appearances','BB%':'Walks divided by plate appearances','HR%':'Home runs divided by balls put in play (walks never count)',
 'AB/HR':'At bats per home run','HR/FB':'Home runs divided by fly balls',
 'Strike%':'Pitches that were strikes (called, swinging, foul or put in play) divided by all pitches',
 'At strikes%':'Pitches thrown in the strike zone divided by all pitches','Swing%':'Swings divided by pitches seen',
 'Strike swing%':'Swings at pitches that were strikes, divided by strikes seen','Chase%':'Swings at balls (outside the zone), divided by balls seen',
 'Contact%':'Swings that hit the ball (fair or foul) divided by swings','Whiff%':'Swings and misses divided by swings','Foul%':'Fouls divided by swings',
 '1st pitch swing%':'Swings at the first pitch of the at bat divided by first pitches','Balls in play':'Fair balls hit (not fouls, walks or strikeouts)',
 'GB%':'Ground balls (launch angle under 8 degrees) divided by balls in play','LD%':'Line drives (8 to 22 degrees) divided by balls in play',
 'FB%':'Fly balls (22 to 45 degrees, or caught by an outfielder) divided by balls in play','PU%':'Pop-ups (45 degrees and up, or caught by an infielder) divided by balls in play',
 'GB/FB':'Ground balls divided by fly balls','Pull%':'Balls in play hit to his pull side (more than 15 degrees)','Pull':'Pull side share of balls in play',
 'Cent%':'Balls in play hit up the middle (within 15 degrees of center)','Center':'Up the middle share of balls in play',
 'Oppo%':'Balls in play hit the other way (more than 15 degrees to the opposite field)','Oppo':'Opposite field share of balls in play',
 'Avg EV':'Average exit speed off the bat, mph','Avg EV against':'Average exit speed of balls hit off this pitcher, mph','Max EV':'Hardest hit ball, mph',
 'Avg LA':'Average launch angle, degrees (0 = flat, 45 = high fly)','Hard hit%':'Balls hit 95 mph or harder divided by balls hit',
 'Knuckle%':'Knuckleballs divided by pitches thrown','Knuckles seen%':'Knuckleballs divided by pitches seen',
 'Short%':'Pitches that landed short of the zone','Heavy%':'Pitches that landed deep (behind the zone)','Hit plate%':'Pitches that hit the plate',
 'Way off%':'Pitches that missed the zone badly','Pulled it off%':'Swings where he pulled off the ball',
 'Ground':'Ground ball outs','Fly':'Fly ball outs (caught by outfielders)','Pop-up':'Pop-ups and bloopers caught by infielders','Line':'Line drive outs',
 'Ctrl':'Pitcher Control rating','Tier':'Rating level (Elite+ down to Rec-)','G':'Games','GM':'Games',
 'TOTAL':'Team total','RUNS':'Runs scored','1':'Runs in the 1st inning','2':'Runs in the 2nd inning','3':'Runs in the 3rd inning','4':'Runs in the 4th inning','5':'Runs in the 5th inning','6':'Runs in the 6th inning','7':'Runs in the 7th inning','8':'Runs in the 8th inning (extra)','9':'Runs in the 9th inning (extra)','LINEUP':'Batting order','FIELDER':'Fielder and position','Batter':'Batter'};
const B={
 btnView:'Zoom the plate view in or out',btnZone:'Show or hide the strike zone landing box',btnGuide:'Show or hide the pitch height guide',
 btnFakes:'Pitcher fakes 0 to 3 times before each pitch (fewer when behind in the count). Turn off for testing',
 btnOvl:'Show the camera and pitch sliders',btnTrail:'Draw a line behind the ball in flight',btnShadows:'Which balls get a shadow',
 btnReplay:'Play the last replay',btnRec:'Record your next 3 swings to a video file',btnTake:'Take the pitch (no swing)',
 btnFoul:'Test: swing and foul it off',btnContact:'Test: swing and put it in play',btnReset:'New batter with a 1-1 count',btnSim:'Run the test', tierSelect:'Pitcher rating level for the sandbox', hitterSelect:'Which batter picture to use', batSelect:'Batter rating level for the sandbox', windSelect:'Wind: calm, random, a set speed, or the real wind for the park city and date'};
const T=(el,t)=>{ if(t && !el.title && !el.dataset.tt /* hovertips */) el.title=t; };
function key(tx){ return String(tx||'').replace(/\s+/g,' ').replace(/[▲▼↑↓]/g,'').trim(); }
function scan(){ try{
  document.querySelectorAll('th,.tsTbl td:first-child').forEach(el=>{ if(el.title||el.dataset.tt) return; const k=key(el.textContent); if(G[k]) el.title=G[k]; else if(G[k.toUpperCase()]) el.title=G[k.toUpperCase()]; });
  document.querySelectorAll('button,select,input[type=checkbox],input[type=range]').forEach(el=>{ if(el.title) return;
    if(B[el.id]) return T(el,B[el.id]); const lab=el.closest('label'); if(lab && lab.title) return T(el,lab.title);
    const k=key(el.textContent||el.getAttribute('aria-label')||''); if(k) T(el, k.length<60 ? k+(/:\s/.test(k)?' (click to change)':'') : ''); });
  const tip={nowBat:'The batter up now: position, bats, his ratings, his 2026 line on baseball fields, and his swing numbers this game',
    gameSS:'Game strike swing: swings at strikes divided by strikes he has seen this game, with his average on swings at strikes and on swings at balls',
    errList:'Every error chance the game rolled on the last play (fielding, catch, throw, off the wall), from each fielder\'s defense rating at his position',
    errFlash:'Chance of an error on this play for this fielder',hrFlash:'Home run distance and how many runs scored'};
  for(const id in tip){ const el=document.getElementById(id); if(el && !el.title && !el.dataset.tt) el.title=tip[id]; }
  document.querySelectorAll('[id*="bug" i],[class*="bug" i]').forEach(el=>T(el,'Scorebug: inning, score with home runs in brackets, count, outs and runners'));
 }catch(e){} }
let to=0; const later=()=>{ if(to) return; to=setTimeout(()=>{ to=0; scan(); },500); };
new MutationObserver(later).observe(document.documentElement,{childList:true,subtree:true}); setTimeout(scan,800); __every(scan,5000);
/* touch: hold 0.5 s to see the tip */
let lp=0, box=null; const hide=()=>{ if(box) box.style.opacity='0'; };
addEventListener('touchstart',e=>{ clearTimeout(lp); const el=e.target.closest&&e.target.closest('[title]'); if(!el) return; const t0=e.touches[0];
  lp=setTimeout(()=>{ if(!box){ box=document.createElement('div'); box.style.cssText="position:fixed;z-index:100000;max-width:80vw;padding:8px 12px;border-radius:8px;background:rgba(10,14,20,.94);color:#fff;font:600 14px/1.35 Inter,system-ui,sans-serif;pointer-events:none;transition:opacity .3s;box-shadow:0 4px 14px rgba(0,0,0,.5)"; document.body.appendChild(box); }
    box.textContent=el.title; box.style.left=Math.max(8,Math.min(innerWidth-260,t0.clientX-120))+'px'; box.style.top=Math.max(8,t0.clientY-70)+'px'; box.style.opacity='1'; setTimeout(hide,3500); },500); },{passive:true});
addEventListener('touchend',()=>clearTimeout(lp),{passive:true}); addEventListener('touchmove',()=>clearTimeout(lp),{passive:true});
})();

}catch(e){ console.error("[js/menus-builder-tips.js #47]",e); }
