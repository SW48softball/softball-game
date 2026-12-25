/* ==== v518 script 31 (top-level names, not wrapped) ==== */
/* everyword 2026-12-23 (DW: "Brodie should say every word in the game except the username"): a derby that starts by itself while the page is still loading
   spoke its first line before js/announcer-volume.js was there, so the computer voice read it. Lines said that early wait here until the page is ready. */
(function(){ try{ const SS=window.speechSynthesis; if(!SS) return; const sp=SS.speak.bind(SS), cn=SS.cancel.bind(SS); let wait=[];
  SS.speak=u=>{ if(wait) wait.push(u); else sp(u); }; SS.cancel=()=>{ if(wait) wait=[]; cn(); };
  const go=()=>{ const w=wait||[]; wait=null; if(window.__BR) w.forEach(u=>SS.speak(u)); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go(); }catch(e){} })();

/* ===== Assets (cut from DW's own footage; shirt lettering removed) ===== */
const NIGHT = true;   // night build: the 3D night park rendered from the same solved camera, stadium-light shadows
/* Night lights: shadow offset per foot of height (ft on the ground), and how dark. Two towers behind home plus the two outfield towers you can see. */
const LIGHTS = [ {sx:-0.9, sz:1.1, a:.2}, {sx:0.9, sz:1.1, a:.2}, {sx:-1.87, sz:-4.2, a:.06}, {sx:1.87, sz:-4.2, a:.06} ];   // two towers behind home (shadows fall away from you), two in the outfield
/* DW 2026-11-18: Field drop-down (night build). The park id is shared with the 3D park through window.__PARK */
const PARK_ID=(()=>{ let id='night'; try{ id=new URLSearchParams(location.search).get('park')||localStorage.getItem('sbPark')||'cs3'; }catch(e){} return ['night', 'met', 'pif', 'pif2', 'cin', 'cin2', 'tgt', 'tgtk', 'swe', 'swe2', 'fod', 'polo', 'melDay', 'cle', 'cleReal', 'fen', 'fen65Real', 'atl', 'atlReal', 'dea', 'deaReal', 'dea2Real', 'ana', 'anaReal', 'arl', 'arlReal', 'aub', 'aubReal', 'bak', 'bakReal', 'ben', 'benReal', 'cen', 'cenReal', 'colt', 'coltReal', 'com', 'comReal', 'cms', 'cmsReal', 'cro57', 'cro57Real', 'wvc', 'wvcReal', 'hou', 'houReal', 'cs', 'csReal', 'cs2Real', 'cs3', 'cs4', 'ssp', 'sspReal', 'ssp2Real', 'ssp4', 'llp', 'llpReal', 'custom', 'gvl', 'osc', 'grif', 'tok', 'tor', 'mai', 'lv', 'lv2'].includes(id)&&true?id:'night'; })(); window.__PARK=PARK_ID; const SOFT_PARK=/^dea/.test(PARK_ID), BASE_KEY=/^ssp/.test(PARK_ID)?'sbBasesSSP':SOFT_PARK?'sbBasesSB':'sbBasesBB', BASE_FT=(()=>{ let v=0; try{ v=+localStorage.getItem(BASE_KEY); }catch(e){} return [70,75,80,85,90].includes(v)?v:(SOFT_PARK?70:/^ssp/.test(PARK_ID)?80:75); })(); window.__baseFt=BASE_FT;
try{ if(PARK_ID==='custom'){ const _a=JSON.parse(localStorage.getItem('sbStadiums')||'{}'), _c=_a[localStorage.getItem('sbStadium')||'']; if(_c && _c.turf) localStorage.setItem('sbTurf',_c.turf); } }catch(e){}   /* a built stadium carries its own turf */
const BG_GEN = PARK_ID!=='night' || BASE_FT!==75 || (()=>{ try{ return (localStorage.getItem('sbTurf')||'std')!=='std' || (localStorage.getItem('sbWall')||'park')!=='park'; }catch(e){ return false; } })();   /* a different turf or wall on the night park: its plate-view backdrop is drawn fresh too */   // DW (page size): other parks' backdrops are drawn by the 3D park when the page opens, not stored in the page
window.__GENB=!window.__derbyOn;   /* lazy3 2026-12-14: generic batter sheets only outside the derby */
const ASSET = { field:BG_GEN?"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=":__MEDIA["batter-screen_31_0"], batterA:__MEDIA["batter-screen_31_1"], batterB:__MEDIA["batter-screen_31_2"], batter4:__MEDIA["batter-screen_31_3"], bshade:__MEDIA["batter-screen_31_4"], pitcher:__MEDIA["batter-screen_31_5"] };
/* DW 2026-11-18: uniform colour menus. The sprites are baked in the default colours (batters: red shirt #EC1C28 from DW's photo,
   blue pants, red-white-red piping; fielders: Pantone 3005 C blue shirts). A pick re-tints those exact hues, keeping the shading. */
const UNI_COLORS={ 'Red':[252,18,62], 'Scarlet':[200,16,46], 'Maroon':[122,22,40], 'Orange':[255,128,8], 'Gold':[255,184,28], 'Yellow':[250,224,40],
  'Kelly green':[22,150,70], 'Forest green':[22,84,46], 'Teal':[0,128,128], 'Light blue':[110,170,225], 'Pantone 3005 blue':[0,119,200], 'Royal blue':[36,74,182],
  'Blue':[26,54,146], 'Navy':[20,30,72], 'Purple':[84,42,140], 'Pink':[240,110,170], 'Grey':[140,142,146], 'Black':[34,34,36], 'White':[236,236,232] };
const UNI_DEF={ batShirt:'Navy', batPants:'Navy', batStripe:'Same as shirt', batHat:'Same as shirt', fldShirt:'Light blue', fldPants:'Black', fldStripe:'Same as shirt', fldHat:'Same as shirt', batPipe:'Stripe', batStripe2:'White', fldPipe:'Stripe', fldStripe2:'White' };   /* DW 2026-11-22: per team pants, stripes, hats */
const UNI_SAME=['Same as shirt','Same as pants'];
/* DW 2026-11-24: pants stripe styles. Bands by distance from the drawn stripe's centre line, in units where 'Stripe' (as drawn) is 0..3; [from,to,colour 1|2,signed] */
const PIPE_STYLES={ 'None':[], 'Thin stripe':[[0,1.6,1]], 'Stripe':[[0,3,1]], 'Wide stripe':[[0,5,1]], 'Extra wide stripe':[[0,8,1]],
  'Two thin stripes':[[1.6,3.2,1]], 'Two stripes':[[2,4.6,1]], 'Two wide stripes':[[2.5,6.8,1]], 'Three thin stripes':[[0,1.3,1],[3,4.3,1]],
  'Two colours side by side':[[-4,0,1,1],[0,4,2,1]], 'Two wide colours side by side':[[-7,0,1,1],[0,7,2,1]],
  'Stripe with outline':[[0,2.4,1],[2.4,4.4,2]], 'Wide stripe with outline':[[0,4.4,1],[4.4,6.8,2]], 'Stripe with gap and outline':[[0,2.2,1],[3.6,5,2]] };
function uniPipe(side){ return PIPE_STYLES[UNI[side+'Pipe']]?UNI[side+'Pipe']:'Stripe'; }
function uniStripe2(side){ const t=UNI[side+'Stripe2']; return t==='Same as shirt'?UNI[side+'Shirt']:t==='Same as pants'?UNI[side+'Pants']:t; }

try{ const CA=JSON.parse(localStorage.getItem('sbCapActive')||'null'); if(CA&&Array.isArray(CA.teams)) CA.teams.forEach(ct=>{ const U=ct&&ct.uni; if(!U||!U.rgb) return; for(const k of ['Shirt','Pants','Hat','Stripe','Stripe2']) UNI_COLORS[ct.name+' '+k.toLowerCase()]=U.rgb[k]; const n=U.nPipe|0, b=2.2*(+U.pipeW||1); PIPE_STYLES[ct.name+' piping']=n===0?[]:n===1?[[0,b,1]]:n===2?[[0,b,1],[b,2*b,2]]:[[0,b,1],[b,2*b,2],[2*b,3*b,1]]; }); }catch(e){}   /* DW 2026-12-05 Salary Cap Tournament: drafted uniform colours + piping */

const UNI=(()=>{ let u={}; try{ u=JSON.parse(localStorage.getItem('sbUniform')||'{}'); }catch(e){} if(u.batPants && !u.fldPants) u.fldPants=u.batPants; const o={...UNI_DEF}; for(const k in o) if(UNI_COLORS[u[k]] || (/Stripe|Hat/.test(k) && UNI_SAME.includes(u[k])) || (/Pipe$/.test(k) && PIPE_STYLES[u[k]])) o[k]=u[k]; return o; })();
const UNI0={...UNI};   /* the menu colours: visitors' shirts/pants, home shirts. UNI itself swaps each half inning */
function uniSave(k,v){ try{ const u={...UNI0,[k]:v}; localStorage.setItem('sbUniform',JSON.stringify(u)); }catch(e){} }
/* kind 'bat' = hitters and runners, 'fld' = fielders and the pitcher. Returns a canvas (or the image itself when nothing changes). */
function uniHat(side){ const h=UNI[side+'Hat']; return h==='Same as shirt'?UNI[side+'Shirt']:h==='Same as pants'?UNI[side+'Pants']:h; }
/* menuresume_2026-11-24 */
/* DW 2026-11-24: redraw the pants stripe in another style. The drawn stripe (red edges, light core) is found row by row, then repainted:
   band pixels get the stripe colour (1) or the 2nd colour (2), shaded like the pants beside them; the rest is blended from the pants on each side. */
function uniPipeCell(p,part,W,x0,x1,ya,yb,bands,C1,C2){
  let reachU=0; for(const b of bands) reachU=Math.max(reachU,Math.abs(b[0]),Math.abs(b[1]));
  const runs=[];
  for(let y=ya;y<yb;y++){ const row=y*W; let x=x0;
    while(x<x1){ if(part[row+x]!==2){ x++; continue; }
      let e=x; for(;;){ let n=e+1; while(n<x1 && n-e<=7 && part[row+n]!==2 && part[row+n]!==3 && p[(row+n)*4+3]>=8) n++; if(n<x1 && part[row+n]===2){ e=n; while(e+1<x1 && part[row+e+1]===2) e++; } else break; }
      let a=x, z=e; for(let k=0;k<2 && a-1>=x0 && part[row+a-1]!==3 && p[(row+a-1)*4+3]>=8;k++) a--; for(let k=0;k<2 && z+1<x1 && part[row+z+1]!==3 && p[(row+z+1)*4+3]>=8;k++) z++;
      let L=-1, R=-1; for(let k=a-1;k>=Math.max(x0,a-10);k--) if(part[row+k]===3){ L=k; break; } for(let k=z+1;k<=Math.min(x1-1,z+10);k++) if(part[row+k]===3){ R=k; break; }
      if(L>=0 || R>=0) runs.push([y,a,z,x,e,L,R]); x=z+1; } }
  if(!runs.length) return;
  let ws=runs.map(r=>r[4]-r[3]+1).sort((m,n)=>m-n), wMed=ws[ws.length>>1];
  /* a row where the light core split the stripe into its two red edges: join them back into one stripe */
  for(let k=runs.length-1;k>0;k--){ const A=runs[k-1], B=runs[k]; if(A[0]===B[0] && B[3]-A[4]<=Math.max(8,wMed*1.2)){ A[2]=B[2]; A[4]=B[4]; A[6]=B[6]; runs.splice(k,1); } }
  ws=runs.map(r=>r[4]-r[3]+1).sort((m,n)=>m-n); wMed=ws[ws.length>>1]; const u=Math.max(0.6,wMed/6), reach=Math.ceil(reachU*u)+1;
  for(const [y,a,z,x,e,L0,R0] of runs){ const row=y*W, c=(x+e)/2, L=L0>=0?L0:R0, R=R0>=0?R0:L0, jl=(row+L)*4, jr=(row+R)*4;
    const lo=Math.max(x0,Math.min(a,Math.floor(c-reach))), hi=Math.min(x1-1,Math.max(z,Math.ceil(c+reach)));
    for(let k=lo;k<=hi;k++){ const q=row+k, i=q*4, t0=part[q], inOld=k>=a && k<=z; if(!(inOld || t0===3) || p[i+3]<8) continue;
      const d=(k-c)/u, ad=Math.abs(d); let col=0; for(const b of bands){ if(b[3]?(d>=b[0] && d<b[1]):(ad>=b[0] && ad<b[1])){ col=b[2]; break; } }
      const w=R===L?0:Math.max(0,Math.min(1,(k-L)/(R-L))), mix=ch=>p[jl+ch]*(1-w)+p[jr+ch]*w;
      if(col){ const C=col===2?C2:C1, kp=Math.max(0.45,Math.min(1.15,mix(2)/146))*0.92; p[i]=Math.min(255,C[0]*kp); p[i+1]=Math.min(255,C[1]*kp); p[i+2]=Math.min(255,C[2]*kp); part[q]=7; }
      else if(inOld){ p[i]=mix(0); p[i+1]=mix(1); p[i+2]=mix(2); part[q]=3; } } } }
function uniStripe(side){ const t=UNI[side+'Stripe']; return t==='Same as shirt'?UNI[side+'Shirt']:t==='Same as pants'?UNI[side+'Pants']:t; }
/* kind 'bat' = hitters and runners, 'fld' = fielders and the pitcher. meta = the sheet's frame cells, so the cap (blue above the shirt) and the
   piping (red below the waist) can be told from the pants and the shirt. Returns a canvas (or the image itself when nothing changes). */
function capKeep(part,W,cx,cy,x1,top){ const w=x1-cx, h=top-cy; if(h<=0||w<=0){ return; }
  const m=new Uint8Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const t=part[(y+cy)*W+x+cx]; if(t===4||t===5) m[y*w+x]=1; }
  const r=Math.max(3,Math.round(h>0?(W>0?Math.min(14,Math.max(3,(top-cy)*0.035)):3):3));
  const pass=(src,horiz,isMin)=>{ const o=new Uint8Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let v=isMin?1:0; for(let k=-r;k<=r;k++){ const xx=horiz?x+k:x, yy=horiz?y:y+k; const s=(xx<0||yy<0||xx>=w||yy>=h)?0:src[yy*w+xx]; if(isMin){ if(!s){ v=0; break; } } else if(s){ v=1; break; } } o[y*w+x]=v; } return o; };
  const er=pass(pass(m,true,true),false,true);
  const lab=new Int32Array(w*h); let best=0, bestN=0, n=0;
  for(let i=0;i<w*h;i++){ if(!er[i]||lab[i]) continue; n++; let c=0; const st=[i]; lab[i]=n; while(st.length){ const j=st.pop(); c++; const x=j%w, y=(j-x)/w; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const xx=x+dx, yy=y+dy; if(xx<0||yy<0||xx>=w||yy>=h) continue; const k=yy*w+xx; if(er[k]&&!lab[k]){ lab[k]=n; st.push(k); } } } if(c>bestN){ bestN=c; best=n; } }
  const core=new Uint8Array(w*h); if(best) for(let i=0;i<w*h;i++) if(lab[i]===best) core[i]=1;
  const keep=pass(pass(core,true,false),false,false), keep2=pass(pass(keep,true,false),false,false);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const q=(y+cy)*W+x+cx, t=part[q]; if(t===4||t===5) part[q]=(m[y*w+x]&&(keep[y*w+x]||(t===4&&keep2[y*w+x])))?4:0; } }   /* DW 2026-11-22: cap = the one thick blue blob above the shirt (an erosion wipes out the thin bat), so the bat keeps its own colours */
function uniRecolor(img, kind, meta){
  const lift=col=>{ const m=Math.max(...col); return m<70?col.map(v=>v+(70-m)*0.6):col; };   // dark colours keep a little shading
  if(kind!=='bat'){ if(UNI.fldShirt==='Pantone 3005 blue') return img; const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(img,0,0); c.src=img.src||('uni:'+Math.random()); if(img.__s) c.__s=img.__s;
    const d=g.getImageData(0,0,c.width,c.height), p=d.data, S=lift(UNI_COLORS[UNI.fldShirt]); for(let i=0;i<p.length;i+=4){ if(p[i+3]<8) continue; const r=p[i], gg=p[i+1], b=p[i+2]; if(b>1.35*gg && b>4*r+5 && gg>0.4*b && b>25){ const k=b/200; p[i]=Math.min(255,S[0]*k); p[i+1]=Math.min(255,S[1]*k); p[i+2]=Math.min(255,S[2]*k); } }
    g.putImageData(d,0,0); return c; }
  const shN=UNI.batShirt, paN=UNI.batPants, haN=uniHat('bat'), stN=uniStripe('bat'), piN=uniPipe('bat'), st2N=uniStripe2('bat');
  const chSh=shN!=='Red', chPa=paN!=='Blue', chHa=haN!=='Blue', chSt=stN!=='Red';   /* the sprites are drawn red shirt + red piping, blue pants + blue cap */
  if(!chSh && !chPa && !chHa && !chSt && piN==='Stripe') return img;
  const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(img,0,0); c.src=img.src||('uni:'+Math.random()); if(img.__s) c.__s=img.__s;
  const W=c.width, H=c.height, d=g.getImageData(0,0,W,H), p=d.data;
  const S=lift(UNI_COLORS[shN]), P=lift(UNI_COLORS[paN]), HA=lift(UNI_COLORS[haN]||UNI_COLORS[paN]), ST=lift(UNI_COLORS[stN]||UNI_COLORS[shN]);
  const isRed=i=>{ const r=p[i], gg=p[i+1], b=p[i+2]; return p[i+3]>=8 && r>2.2*gg+4 && r>2.2*b+4 && r>25; }, isBlue=i=>{ const r=p[i], gg=p[i+1], b=p[i+2]; return p[i+3]>=8 && b>1.7*gg && b>2.2*r && b>25; };
  /* per pixel part: 1 shirt, 2 stripe, 3 pants, 4 cap */
  const part=new Uint8Array(W*H);
  const cells=(meta&&meta.length)?meta.map(m=>[m[0],m[1],m[2],m[3]]):[[0,0,W,H]];
  for(const [cx,cy,cw,ch] of cells){ const x1=Math.min(W,cx+cw), y1=Math.min(H,cy+ch); let shirtTop=-1, pantsTop=-1; const need=Math.max(4,cw*0.05);
    if(meta){ for(let y=cy;y<y1;y++){ let nr=0, nb=0; for(let x=cx;x<x1;x++){ const i=(y*W+x)*4; if(isRed(i)) nr++; else if(isBlue(i)) nb++; }
        if(shirtTop<0 && nr>=need) shirtTop=y; else if(shirtTop>=0 && pantsTop<0 && nb>=need*1.5 && y>shirtTop+ch*0.12) { pantsTop=y; break; } } }
    for(let y=cy;y<y1;y++) for(let x=cx;x<x1;x++){ const q=y*W+x, i=q*4;
      if(isRed(i)) part[q]=(pantsTop>=0 && y>pantsTop+3)?2:1;
      else if(isBlue(i)) part[q]=(shirtTop>=0 && y<shirtTop)?4:3;
      else if(shirtTop>=0 && y<shirtTop && p[i+3]>=8 && p[i+2]>p[i]+28 && p[i+2]>p[i+1]+12) part[q]=5; } capKeep(part,W,cx,cy,x1,shirtTop);
    if(pantsTop>=0 && !(piN==='Stripe' && !chSt && !chPa)) uniPipeCell(p,part,W,cx,x1,pantsTop+4,y1,PIPE_STYLES[piN],ST,lift(UNI_COLORS[st2N]||[236,236,232])); }   /* the cap's lighter blue (sheen); bat graphics left alone */
  const put=(i,col,k)=>{ p[i]=Math.min(255,col[0]*k); p[i+1]=Math.min(255,col[1]*k); p[i+2]=Math.min(255,col[2]*k); };
  let M=null;
  for(let q=0;q<W*H;q++){ const t=part[q]; if(!t) continue; const i=q*4, r=p[i], b=p[i+2];
    if(t===1){ if(!chSh) continue; (M||(M=new Uint8Array(W*H)))[q]=1; put(i,S,(Math.max(0,Math.min(1,(r-150)/102))*0.75+0.25)*0.85); }
    else if(t===2){ if(chSt) put(i,ST,(Math.max(0,Math.min(1,(r-150)/102))*0.75+0.25)*0.85); }
    else if(t===3){ if(chPa) (Math.max(...UNI_COLORS[paN])<60?put(i,UNI_COLORS[paN],Math.min(1,b/200)):put(i,P,b/146));   /* DW 2026-12-01: black pants stay black */ }
    else if(t===4){ if(chHa) put(i,HA,b/146); } }
  if(M){ const fix=[]; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const q=y*W+x, i=q*4; if(M[q] || p[i+3]<8) continue; const r=p[i], gg=p[i+1], b=p[i+2], mx=Math.max(gg,b), e=r-mx; if(e<18 || b<gg-4) continue;
      let near=false; for(let dy=-3;dy<=3&&!near;dy++){ const yy=y+dy; if(yy<0||yy>=H) continue; for(let dx=-3;dx<=3;dx++){ const xx=x+dx; if(xx>=0&&xx<W&&M[yy*W+xx]){ near=true; break; } } }
      if(near) fix.push(i,e,mx); }
    for(let n=0;n<fix.length;n+=3){ const i=fix[n], w=fix[n+1]/252, mx=fix[n+2]; p[i]=Math.min(255,mx+S[0]*w); p[i+1]=Math.min(255,p[i+1]+S[1]*w); p[i+2]=Math.min(255,p[i+2]+S[2]*w*0.6); } }
  g.putImageData(d,0,0); return c; }
function uniMenus(onPick){   // fills any <select class="uniSel" data-k="batShirt|batPants|batStripe|batHat|fld...">
  return el=>{ el.innerHTML=(/Pipe$/.test(el.dataset.k)?Object.keys(PIPE_STYLES):(/Stripe|Hat/.test(el.dataset.k)?UNI_SAME:[]).concat(Object.keys(UNI_COLORS))).map(n=>`<option>${n}</option>`).join(''); el.value=UNI[el.dataset.k]; el.onchange=()=>{ uniSave(el.dataset.k, el.value); onPick(); }; }; }

const META = {"batterA": [[994, 0, 252, 899, 325, 48], [1987, 0, 282, 872, 324, 75], [580, 924, 305, 842, 322, 105], [1840, 924, 317, 821, 316, 126], [1530, 924, 308, 824, 311, 123], [300, 924, 278, 848, 308, 99], [1742, 0, 243, 878, 304, 70], [1248, 0, 244, 898, 301, 50], [748, 0, 244, 910, 294, 38], [252, 0, 245, 919, 293, 28], [0, 0, 250, 922, 292, 25], [499, 0, 247, 917, 292, 30], [1494, 0, 246, 895, 296, 50], [0, 924, 298, 860, 298, 85], [1202, 924, 326, 831, 297, 114], [887, 924, 313, 832, 292, 112]], "batterB": [[1836, 0, 244, 858, 288, 84], [1329, 0, 248, 876, 283, 64], [1579, 0, 255, 862, 261, 76], [2082, 0, 321, 828, 181, 110], [3039, 0, 312, 807, 187, 131], [3353, 0, 246, 789, 251, 148], [0, 919, 250, 753, 239, 178], [3070, 1674, 303, 678, 187, 252], [568, 2378, 440, 660, 55, 266], [323, 2378, 243, 665, 246, 256], [2311, 1674, 424, 682, 234, 238], [468, 1674, 310, 701, 237, 215], [635, 919, 360, 709, 181, 208], [2438, 919, 330, 704, 142, 213], [2770, 919, 383, 704, 112, 214], [0, 1674, 466, 702, 51, 217], [780, 1674, 529, 701, 5, 218], [997, 919, 531, 705, 7, 215], [1530, 919, 485, 705, 52, 214], [2017, 919, 419, 705, 114, 213], [3155, 919, 382, 703, 152, 216], [1311, 1674, 383, 700, 161, 218], [252, 919, 381, 713, 174, 205], [3601, 0, 296, 767, 244, 151], [2757, 0, 280, 809, 253, 107], [1050, 0, 277, 915, 247, 0], [380, 0, 318, 916, 241, 0], [700, 0, 348, 916, 236, 0], [0, 0, 378, 917, 230, 0], [2405, 0, 350, 822, 226, 95], [1696, 1674, 301, 693, 220, 223], [1999, 1674, 310, 684, 179, 230], [2737, 1674, 331, 680, 124, 234], [3375, 1674, 328, 676, 104, 238], [0, 2378, 321, 668, 118, 246]], "pitcher": [[0, 0, 208, 330, -94, -314], [214, 0, 198, 313, -105, -285], [428, 0, 193, 300, -91, -275], [642, 0, 206, 309, -112, -283], [856, 0, 184, 327, -95, -299], [1070, 0, 207, 296, -95, -272], [1284, 0, 214, 302, -123, -275], [0, 331, 193, 272, -103, -247], [214, 331, 195, 330, -103, -300], [428, 331, 185, 315, -101, -287], [642, 331, 204, 305, -109, -279], [856, 331, 178, 307, -91, -283], [1070, 331, 158, 314, -87, -280], [1284, 331, 134, 331, -61, -296]], "batter4": [[526, 0, 255, 930, -88, -925], [783, 0, 255, 930, -89, -925], [268, 0, 256, 931, -91, -925], [0, 0, 266, 933, -103, -925], [1339, 0, 299, 922, -139, -911], [2900, 0, 327, 897, -172, -879], [0, 935, 343, 876, -191, -854], [3229, 0, 331, 878, -182, -855], [2290, 0, 300, 905, -145, -878], [1040, 0, 297, 924, -106, -896], [1640, 0, 323, 909, -111, -879], [683, 935, 334, 868, -113, -836], [1346, 935, 337, 850, -111, -816], [345, 935, 336, 876, -109, -839], [1965, 0, 323, 908, -104, -870], [2592, 0, 306, 901, -106, -863], [1019, 935, 325, 862, -121, -824], [1685, 935, 363, 816, -138, -779], [2722, 935, 379, 769, -127, -735], [2110, 2552, 368, 704, -86, -670], [2480, 2552, 563, 697, -80, -671], [3045, 2552, 342, 693, -93, -673], [0, 3273, 660, 683, -393, -675], [2485, 1813, 690, 724, -433, -722], [2050, 935, 670, 777, -428, -778], [1598, 1813, 458, 728, -231, -729], [1558, 2552, 277, 712, -67, -712], [947, 2552, 268, 714, -72, -713], [415, 2552, 263, 716, -77, -715], [680, 2552, 265, 716, -86, -716], [1837, 2552, 271, 712, -98, -717], [1217, 2552, 339, 713, -168, -718], [0, 2552, 413, 719, -240, -719], [3177, 1813, 444, 720, -267, -720], [1165, 1813, 431, 729, -248, -725], [774, 1813, 389, 731, -200, -725], [428, 1813, 344, 735, -142, -727], [3494, 935, 344, 737, -76, -728], [3103, 935, 389, 738, -52, -729], [2058, 1813, 425, 728, -36, -728], [0, 1813, 426, 737, -17, -729]]};
/* DW 2026-11-18: the righty's waiting bounce lifted his feet off the ground (the video frames ride up ~19 px).
   Pin his shoes to the same spot in every stance frame so only his body bounces. Lowest shoe pixel per frame, measured on the sheet: */
{ const FOOT=[2,3,4,5,9,16,20,21]; if(META.batter4) for(let i=0;i<FOOT.length;i++) META.batter4[i][5]+=21-FOOT[i]; }

/* ===== Rating scale (shared with the main game) ===== */
const TIERS = ['Elite+','Elite','Elite-','Major+','Major','Major-','Watch List+','Watch List','Watch List-',
  'AA+','AA','AA-','A+','A','A-','B+','B','B-','C+','C','C-','D+','D','D-','E+','E','E-','Rec+','Rec','Rec-'];
const TIER_VALUE = {}; TIERS.forEach((t,i)=> TIER_VALUE[t] = Math.round(99 - i*(98/29)));

/* ===== Pitch physics: UNCHANGED from pitching_sandbox.html (calibrated strike rates) ===== */
const ZONE_ROW = {1:'strike',2:'strike',3:'strike',4:'high',5:'high',6:'high',7:'low',8:'low',9:'low',10:'waste'};
const ZONE_COL = {1:'in',2:'mid',3:'out',4:'in',5:'mid',6:'out',7:'in',8:'mid',9:'out'};
const ZONE_GRID = {4:[0,0],5:[0,1],6:[0,2],1:[1,0],2:[1,1],3:[1,2],7:[2,0],8:[2,1],9:[2,2]};   // [row from the top, column from in]
const ZONE_NEIGHBORS = Object.fromEntries(Object.entries(ZONE_GRID).map(([z,[r,c]])=>[z, Object.entries(ZONE_GRID).filter(([,[r2,c2]])=>Math.abs(r-r2)+Math.abs(c-c2)===1).map(([k])=>Number(k))]));
/* DW 2026-11-16: how far a pitch that gets away misses, in spots on the 3x3 grid (up/down/in/out steps):
   1 spot 40%, 2 spots 30%, 3 spots 15%, 4 spots 10% (renormalized to the spots that exist from that target). */
const AWAY_STEPS = {1:40, 2:30, 3:15, 4:10};
function awayZone(target){
  const [r,c]=ZONE_GRID[target]||[1,1], by={};
  for(const [k,[r2,c2]] of Object.entries(ZONE_GRID)){ const d=Math.abs(r-r2)+Math.abs(c-c2); if(d>0) (by[d]=by[d]||[]).push(Number(k)); }
  const ds=Object.keys(by).map(Number), tot=ds.reduce((a,d)=>a+(AWAY_STEPS[d]||0),0); let x=Math.random()*tot;
  for(const d of ds){ x-=AWAY_STEPS[d]||0; if(x<=0) return by[d][Math.floor(Math.random()*by[d].length)]; }
  return by[ds[0]][0]; }
const ZONE_LABEL = {1:'Strike-In',2:'Strike-Mid',3:'Strike-Out',4:'High-In',5:'High-Mid',6:'High-Out',7:'Low-In',8:'Low-Mid',9:'Low-Out',10:'Waste'};
/* the key's In/Out as this batter sees it: Q/A/Z are inside to a righty and outside to a lefty */
function zoneLabel(z){ const l=ZONE_LABEL[z]||''; return (typeof HITTER!=='undefined' && HITTER.hand>0) ? l.replace(/-In$/,'-X').replace(/-Out$/,'-In').replace(/-X$/,'-Out') : l; }
__every(()=>{ document.querySelectorAll('.zb[data-z]').forEach(b=>{ const z=Number(b.dataset.z);   /* pitch spots only: the swing pad shares the .zb look (DW 2026-11-19: swing names had vanished) */ if(z>=10) return; const t=zoneLabel(z).replace('Strike-','Str-'), k=b.querySelector('b'); if(k && b.lastChild && b.lastChild.nodeType===3 && b.lastChild.textContent!==t) b.lastChild.textContent=t; }); },400);
const ROW_RISE_RANGE = {strike:[3, 6.5], high:[6.5, 9], low:[2, 3]};
const COL_OFFSET_INCHES = {in:-7, mid:0, out:7};
const RELEASE_HEIGHT_FT = 3.5;
const STRIKE_MIN_APEX_FT = 7.0, STRIKE_MAX_APEX_FT = 10.0;   /* DW 2026-11-25: try 7.0 (was 8.0) */ // DW 2026-11-16: 7.4 ft arcs look too flat for a 6'4" batter; was 6.5
const PLATE_BACK_IN = 17;
const ZONE_DEEP_IN = 21;   // DW 2026-11-16: landing zone runs 21 in behind the plate's back point
const ZONE_CENTER_X_IN = -0.5; // pitchers' aim point (world X, in): balances Strike-In and Strike-Out rates against the plate-centred zone
const ZONE_HALF_W_IN = 8.5 + 1.9; // crosses the plate = any part of the 12 in ball (1.9 in radius) over the 17 in plate; stays inside the batter's box lines
/* Plate is a pentagon: front edge 17 in wide, straight sides 8.5 in deep, then two edges meeting at the back point (17 in from the front).
   rearEdgeIn(off) = depth from the front edge to the back of the plate at that lateral offset. */
function rearEdgeIn(off){ const a=Math.abs(off); return a>=8.5 ? 8.5 : PLATE_BACK_IN - a; }
const ZONE_GROUP = {1:'edge',2:'center',3:'edge', 4:'high',5:'high',6:'high', 7:'low',8:'low',9:'low'};
const HILO_RISE={high:6.25, low:3.8};   /* edgehilo 2026-12-05: apex 9.75 ft / 7.3 ft */
const GROUP_CALIB = {
  // 2026-11-16: strike rows raised from rise 4.75 (apex 8.25 ft) to 5.75 (apex 9.25 ft) for more arc.
  // Edge aim/spread scaled x0.72 to match the narrower lateral tolerance at that height, so strike % per tier stays within 0.7 pts of before.
  center: { rise:5.75, off:0, riseSpread:0.5, offSpread:3,    depthSpread:17, weakMult:1.25 },
  edge:   { rise:5.75, off:7.3, riseSpread:0.5, offSpread:16.4, depthSpread:17, weakMult:1.55 }, // 2026-11-16: zone width now the plate + ball radius (10.4 in); aim/spread scaled to match
  high:   { rise:HILO_RISE.high, off:7.3, riseSpread:0.5, offSpread:3, depthSpread:17, weakMult:1.4 },   /* edgehilo 2026-12-05: top-edge strike */
  low:    { rise:HILO_RISE.low,  off:7.3, riseSpread:0.5, offSpread:3, depthSpread:17, weakMult:1.4 }    /* bottom-edge strike */
};
/* DW 2026-11-16: how often a pitch turns into a different pitch depends on Control, Accuracy and Experience together.
   Blend = 40% control, 35% accuracy, 25% experience; 4% at a perfect 99/99/99, about 25% at 1/1/1. */
/* DW 2026-11-16: Experience pays off against a lesser batter. Edge (0..1) = how far the pitcher's class is above the batter's,
   times his experience. It cuts get-aways and scatter (he hits his spots more), and lets him steal the high/low strike more often. */
function expEdge(control, experience=65, batterValue=control){ return Math.max(0, control-batterValue)/98 * experience/99; }
function getAwayChance(control, accuracy=65, experience=65, batterValue=control){
  return (0.10 + 0.40*Math.max(0,Math.min(1,(99-control)/98))) * (1 - 0.6*expEdge(control, experience, batterValue));   /* count00: Control only, Elite+ 10% .. Rec- 50% */
}
let PITCH_SCATTER=1.12; const PITCH_WIND={depth:0, side:0};   // tuned so a mixed pitch plan from 1-1 walks about 11-12% of batters
function gaussP(){ let u=0,v=0; while(!u)u=Math.random(); while(!v)v=Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
const EDGE_DEPTH={base:0.10, ahead:2.0, behind:0.4, far:0.5};   /* DW 2026-11-23: front/back edge pitches */
function resolvePitch(target, controlValue, accuracy=65, experience=65, batterValue=controlValue, opts={}){
  const edge = expEdge(controlValue, experience, batterValue), tight = 1 - 0.35*edge; const KS=window.__pscK?window.__pscK(controlValue):1;   /* strikecal 2026-12-04 */
  let intendedRise, intendedOffset, riseSpread, offsetSpread, depthSpread, col, gotAway=null;
  if(target===10){
    intendedRise = 3.6 + Math.random()*2.6;   /* wastenear 2026-12-04: closer, about strike height, just off the plate */
    intendedOffset = -ZONE_CENTER_X_IN + (Math.random()<0.5?-1:1)*(13.5+Math.random()*4.5);
    riseSpread = 1.5; offsetSpread = 3; depthSpread = 22;
  } else {
    // DW 2026-11-16: any pitch can come out as a completely different pitch (a low one up in the zone, an inside one over the middle...).
    // The pitch then follows another zone's aim.
    let aimZone = target;
    if(Math.random() < Math.min(0.9,getAwayChance(controlValue, accuracy, experience, batterValue)*KS)){ aimZone=awayZone(target); gotAway=zoneLabel(aimZone); }
    const group = ZONE_GROUP[aimZone];
    col = ZONE_COL[aimZone]; col = col==='in'?'out':col==='out'?'in':col;   /* DW 2026-11-18: keys are fixed to the plate: Q/A/Z = the righty's box side (inside to a righty, outside to a lefty), E/D/C = the lefty's box side */
    let c = GROUP_CALIB[group]; if((group==='high'||group==='low') && col!=='mid') c=Object.assign({},c,{offSpread:GROUP_CALIB.edge.offSpread});   /* edgehilo: in/out spread like A/D */
    const mult = 1 + (100-controlValue)/100*(c.weakMult-1);
    intendedRise = c.rise;
    intendedOffset = -ZONE_CENTER_X_IN + (col==='mid' ? 0 : (col==='in' ? -c.off : c.off)); // aim relative to the zone's centre
    riseSpread = c.riseSpread*mult*tight*KS;
    offsetSpread = c.offSpread*mult*tight*KS;
    depthSpread = c.depthSpread*mult*tight*KS;
  }
  let rise = intendedRise + (Math.random()-0.5)*riseSpread;
  // Low pitches sometimes come out higher than meant, high ones lower: they drift into strike height.
  if(false && target!==10 && (ZONE_ROW[target]==='low' || ZONE_ROW[target]==='high') && Math.random() < (0.6*getAwayChance(controlValue, accuracy, experience, batterValue) + 0.08)*KS + 0.25*edge)
  { rise = 4.6 + Math.random()*1.9; gotAway = ZONE_ROW[target]==='low' ? 'up in the zone' : 'down in the zone'; } // apex 8.1-10.0 ft
  /* DW 2026-11-18: these players walk 11-12% of the time, so even a good pitcher's 'middle' pitch misses some:
     a real-game scatter on height, depth and side on top of the aim spread (tighter with Control/Accuracy, wider on a knuckler) */
  const blendCA=controlValue/100, rs=(PITCH_SCATTER*(1.25-0.5*blendCA))*(1-0.3*edge)*KS;
  if(target!==10) rise += gaussP()*0.62*rs;
  rise = Math.max(2, Math.min(9, rise));
  let offsetIn = intendedOffset + (Math.random()-0.5)*offsetSpread + (target!==10 ? gaussP()*2.6*rs : 0);
  if(target!==10){
    const edgeBoost = (col==='in' || col==='out') ? 1.2 : 1.0;
    const wildChance = (100-controlValue)/100*0.30*edgeBoost*(1-0.6*edge)*KS;
    if(Math.random() < wildChance){
      const wildMag = 18 + Math.random()*24;
      offsetIn = (Math.random()<0.5 ? -1 : 1) * wildMag;
    }
  }
  /* DW 2026-11-18: wind moves the pitch too. A 25 mph lob is in the air about 1.6 s: a wind blowing in carries it deeper, blowing out holds it up short,
     a crosswind drifts it sideways (each pitch feels a slightly different gust) */
  if(target!==10 && typeof F3D!=='undefined' && F3D.mph && windSelect.value!=='calm'){ const wd=(F3D.dir||0)*Math.PI/180, g=(0.7+0.6*Math.random())*F3D.mph, wx=g*Math.sin(wd), wz=g*Math.cos(wd);
    offsetIn -= wx*(window.__pscW?window.__pscW(controlValue):0.4); if(window.__derbyOn) offsetIn += F3D.mph*Math.sin(wd)*(window.__pscW?window.__pscW(controlValue):0.4);   /* dbaim 2026-12-14 (DW): the derby pitcher aims into the crosswind so the pitch ends over the middle (gusts still vary) */ offsetIn += gaussP()*Math.abs(wx)*(window.__pscG?window.__pscG(controlValue):0); if(ZONE_ROW[target]==='high') offsetIn += gaussP()*Math.abs(wx)*0.3;   /* crosswind 2026-12-04 */ PITCH_WIND.depth=-wz*0.9; PITCH_WIND.side=-wx*0.9; PITCH_WIND.wx=wx;  if(typeof AUTOPITCH!=='undefined' && AUTOPITCH){ const k=Math.max(0.3,Math.min(1,0.3+0.7*(0.6*controlValue+0.4*experience)/99)), m=F3D.mph; offsetIn += k*m*Math.sin(wd)*0.4; PITCH_WIND.aimD = k*m*Math.cos(wd)*0.9; PITCH_WIND.aimK=k; } }   /* DW 2026-11-23: he aims into the wind */   /* no wind = no push */ else { PITCH_WIND.depth=0; PITCH_WIND.side=0; }
  const _windy=target!==10 && typeof F3D!=='undefined' && F3D.mph && windSelect.value!=='calm';   /* windaim 2026-12-05: pitchers allow for wind in/out */
  const _aimD=PITCH_WIND.aimD || (_windy ? (0.75+0.25*Math.max(0,Math.min(1,controlValue/99)))*F3D.mph*Math.cos((F3D.dir||0)*Math.PI/180)*0.9 : 0);
  const intendedDepth = PLATE_BACK_IN + ZONE_DEEP_IN/2 + (_windy?PITCH_WIND.depth:0) + _aimD; PITCH_WIND.aimD=0;
  let depthIn = intendedDepth + (Math.random()-0.5)*depthSpread + (target!==10 ? gaussP()*7*rs : 0);
  let edgeP=0; if(target!==10){ const b=(typeof S!=='undefined'&&S.balls)|0, k=(typeof S!=='undefined'&&S.strikes)|0; edgeP=EDGE_DEPTH.base*(k>b?EDGE_DEPTH.ahead:b>=3?0:(b>=2&&b>k)?EDGE_DEPTH.behind:1); }
  if(target!==10 && Math.random()<edgeP*Math.min(1,0.85+KS)){ const R=rearEdgeIn(offsetIn), back=PLATE_BACK_IN+ZONE_DEEP_IN, m=2+Math.random()*10; depthIn = Math.random()<0.5 ? R-m : back+m; window.__edgeDepth=(window.__edgeDepth|0)+1; }   /* DW 2026-11-23: looks like a strike until late, then short or deep */
  else if(target!==10 && Math.random() < KS*EDGE_DEPTH.far*(0.05 + 0.12*(1-blendCA))*(1-0.4*edge)){ depthIn = -20 + Math.random()*(20+Math.max(1, rearEdgeIn(offsetIn)-1)); }   /* DW 2026-11-22: more short ones */
  else if(target!==10 && Math.random() < KS*EDGE_DEPTH.far*(0.06 + 0.12*(1-blendCA))*(1-0.4*edge)){ depthIn = PLATE_BACK_IN + ZONE_DEEP_IN - 6 + Math.random()*24; }   /* DW 2026-11-22: and more deep ones (back of the zone, some heavy) */  /* DW 2026-11-21: some pitches come up short */
  depthIn = Math.max(-24, Math.min(60, depthIn));
  const peakHeight = RELEASE_HEIGHT_FT + rise;
  const heightLegal = peakHeight>=STRIKE_MIN_APEX_FT && peakHeight<=STRIKE_MAX_APEX_FT;
  const tolerance = ZONE_HALF_W_IN;   // DW: if it crosses the plate (and lands in the zone at a legal height), it's a strike
  const lateralOK = Math.abs(zoneU(offsetIn, depthIn)) <= 1; // measured against the painted box lines, same as the drawn zone
  // must cross the plate without touching it: land behind the plate's back edges, no deeper than the zone
  const hitPlate = Math.abs(offsetIn)<=8.5 && depthIn>=0 && depthIn<=rearEdgeIn(offsetIn);
  const crossedPlate = depthIn > rearEdgeIn(offsetIn);
  const depthOK = crossedPlate && depthIn <= PLATE_BACK_IN+ZONE_DEEP_IN;
  const isStrike = !hitPlate && heightLegal && lateralOK && depthOK;
  let mph;
  if(rise<3) mph = 28+Math.random()*2;
  else if(rise<=6.5) mph = 25+Math.random()*2;
  else mph = 22+Math.random()*2;
  return { rise, offsetIn, depthIn, isStrike, mph, peakHeight, tolerance, hitPlate, gotAway };
}

/* ===== Camera: solved from the plate and pitching rubber in C0766 (4K frame) =====
   World feet: X right (1B side), Y up, Z toward the pitcher, origin = back point of home plate.
   Camera sits 13.8 ft behind the plate point, 4.2 ft up. Reprojection error about 4 px of 3840. */
const CAM = {"f": 3800, "cx": 1920, "cy": 1080, "R": [[0.9992926538076606, -0.02072595546658732, -0.03137876377488423], [0.018164431633896583, 0.9966433940484299, -0.07982479892266177], [0.03292788285724493, 0.07919835774574448, 0.9963148973396496]], "t": [0.008536302099446993, 3.136524663494789, 14.111646776112657]};
const K = 0.5; // 4K pixels -> 1920 canvas
function project(X,Y,Z){
  const R=CAM.R, t=CAM.t, x=X, y=-Y, z=Z;
  const cx=R[0][0]*x+R[0][1]*y+R[0][2]*z+t[0];
  const cy=R[1][0]*x+R[1][1]*y+R[1][2]*z+t[1];
  const cz=R[2][0]*x+R[2][1]*y+R[2][2]*z+t[2];
  return { x:(CAM.f*cx/cz+CAM.cx)*K, y:(CAM.f*cy/cz+CAM.cy)*K, d:cz, s:CAM.f*K/cz }; // s = canvas px per foot at that depth
}

/* Inside edges of the two batter's boxes, fitted on the field image (canvas px before leveling): x = a*y + b.
   The zone is drawn and judged between these painted lines so it sits square and even inside them. */
let BOX_L = {a:-0.26190, b:1044.13}, BOX_R = {a:0.27217, b:849.36};
let BOX_HALF_GAP_IN = 14.1;
if(NIGHT){ // the night park's boxes are exact: inside lines 6 in off the 17 in plate (14.5 in from the middle)
  const fit=X=>{ const p=project(X,0,-1), q=project(X,0,4), a=(q.x-p.x)/(q.y-p.y); return {a, b:p.x-a*p.y}; };
  BOX_L=fit(-14.5/12); BOX_R=fit(14.5/12); BOX_HALF_GAP_IN=14.5; }                       // half the distance between the inside lines (measured)
let ZONE_U_MAX = ZONE_HALF_W_IN / BOX_HALF_GAP_IN; // zone half-width as a fraction of that

/* Zone sides: start a ball's radius (1.9 in) outside each back corner of the plate, then run back parallel to the painted box lines.
   Symmetric about the plate itself, square with the lines. */
let _ZE=null;
function zoneEdges(){
  if(_ZE) return _ZE;
  const h=8.5/12, pL=project(-h,0,h), pR=project(h,0,h), pad=1.9/12;
  _ZE={ xL:pL.x-pad*pL.s, yL:pL.y, xR:pR.x+pad*pR.s, yR:pR.y }; return _ZE;
}
function zoneX(side, y){ const e=zoneEdges(); return side<0 ? e.xL+BOX_L.a*(y-e.yL) : e.xR+BOX_R.a*(y-e.yR); }
/* count00 2026-12-04: shown count = engine count - 1 */ function CB(){ return Math.max(0,(S.balls|0)-1); } function CS(){ return Math.max(0,(S.strikes|0)-1); }
function zoneU(offsetIn, depthIn){ // -1..1 across the zone at that landing spot (|u|<=1 is inside)
  const q=project(-offsetIn/12, 0, PLATE_FRONT_Z - depthIn/12), l=zoneX(-1,q.y), r=zoneX(1,q.y); return (2*q.x-l-r)/(r-l); }
function zonePt(side, y){ return [zoneX(side,y), y]; }

/* Plate view (night build): move your camera up/down and forward/back. The park is re-rendered from the new spot by the
   3D frame; the pitcher, ball and zone follow through project(); the batter (a video cutout) is moved and scaled to match. */
const CAM0 = { R:CAM.R, t:CAM.t.slice(), f:CAM.f, cx:CAM.cx, cy:CAM.cy };
const camCenter0 = (()=>{ const R=CAM.R,t=CAM0.t; const c=[0,1,2].map(i=>-(R[0][i]*t[0]+R[1][i]*t[1]+R[2][i]*t[2])); return {X:c[0], Y:-c[1], Z:c[2]}; })();
let PV = { h:camCenter0.Y, back:-camCenter0.Z, moved:false };
function fitBoxes(){ if(!NIGHT) return; const fit=X=>{ const p=project(X,0,-1), q=project(X,0,4), a=(q.x-p.x)/(q.y-p.y); return {a, b:p.x-a*p.y}; };
  BOX_L=fit(-14.5/12); BOX_R=fit(14.5/12); _ZE=null; }
function setPlateView(h, back){
  PV.h=h; PV.back=back; PV.moved = Math.abs(h-camCenter0.Y)>0.05 || Math.abs(back+camCenter0.Z)>0.05;
  const X=camCenter0.X, Y=h, Z=-back, cv=[X,-Y,Z], R=CAM.R;
  CAM.t=[0,1,2].map(i=>-(R[i][0]*cv[0]+R[i][1]*cv[1]+R[i][2]*cv[2]));
  fitBoxes(); requestBg(); requestFlagFeed();
}
/* If the computer can't hold a smooth frame rate with the live flag, freeze the flag as a picture (one copy) and stop the 3D flag. */
const PERF={dts:[], last:0, slowChecks:0}; 
const BGL={src:null, c:null};
function bgLeveled(img){ const _S=window.__cvS||1; if(BGL.src===img && BGL.c && BGL.k===_S) return BGL.c;   /* nativeres 2026-12-05: built at the screen's pixel size */
  const c=BGL.c||document.createElement('canvas'); c.width=Math.round(1920*_S); c.height=Math.round(1080*_S); const g=c.getContext('2d'); BGL.k=_S; g.setTransform(_S,0,0,_S,0,0);
  g.imageSmoothingQuality='high'; g.translate(960,540); g.rotate(-LEVEL_RAD); g.scale(LEVEL_ZOOM,LEVEL_ZOOM); g.translate(-960,-540); g.drawImage(img,0,0,1920,1080);
  BGL.src=img; BGL.c=c; return c; }
document.addEventListener('visibilitychange',()=>{ PERF.dts=[]; PERF.last=0; PERF.slowChecks=0; PERF.quietUntil=performance.now()+3000; });   // DW 2026-11-19: frames right after coming back don't count
function perfTick(now){ if(PERF.quietUntil && now<PERF.quietUntil){ PERF.last=now; return; } if(PERF.last){ PERF.dts.push(now-PERF.last); } PERF.last=now;
  if(PERF.dts.length>=90){ const d=PERF.dts.slice().sort((a,b)=>a-b), med=d[45], p90=d[81]; PERF.dts=[];
    if(window.__flagFeed && !window.__flagHold && !window.__LITE && !S.playing && !(window.F3D&&F3D.shownAt)){ if(med>21||p90>45) PERF.slowChecks++; else PERF.slowChecks=0;
      if(PERF.slowChecks>=2) window.__flagHold=true; } } }   // safety net: a slow computer gets a flag that hangs still and changes only with the wind (flaghold 2026-12-23, field3d.js)
/* DW 2026-11-17: the video board's two screens play live on the sandbox picture (left = this picture, right = the 3D park) */
let BOARD_SNAP=null, boardN=0;
function placeBoard(){ const bf=window.__boardFeed; if(!NIGHT || !bf) return;
  if(!BOARD_SNAP){ BOARD_SNAP=document.createElement('canvas'); BOARD_SNAP.width=480; BOARD_SNAP.height=Math.round(480/(bf.asp||16/9)); BOARD_SNAP.ready=false; }
  const sx=1920/bf.W, sy=1080/bf.H;
  const quad=(q,img,w,h)=>{ const ax=(q.tr[0]-q.tl[0])*sx/w, ay=(q.tr[1]-q.tl[1])*sy/w, bx=(q.bl[0]-q.tl[0])*sx/h, by=(q.bl[1]-q.tl[1])*sy/h;
    ctx.save(); ctx.transform(ax,ay,bx,by,q.tl[0]*sx,q.tl[1]*sy); ctx.globalAlpha=0.94; ctx.drawImage(img,0,0,w,h); ctx.restore(); };
  try{ if(BOARD_SNAP.ready && bf.left) quad(bf.left, BOARD_SNAP, BOARD_SNAP.width, BOARD_SNAP.height); if(bf.rightReady) quad(bf.right, bf.rightCanvas, bf.rightCanvas.width, bf.rightCanvas.height); if(bf.bug && bf.bugCanvas && !window.__derbyOn && !window.__bpOn) quad(bf.bug, bf.bugCanvas, bf.bugCanvas.width, bf.bugCanvas.height); }catch(e){}
}
function snapBoard(){ if(!BOARD_SNAP || !(window.__boardFeed&&window.__boardFeed.left) || (boardN=(boardN+1)%3)) return; try{ { const g=BOARD_SNAP.getContext('2d'), src=$('cv'), a=BOARD_SNAP.width/BOARD_SNAP.height; let cw=src.width, ch=cw/a; if(ch>src.height){ ch=src.height; cw=ch*a; } g.drawImage(src,(src.width-cw)/2,(src.height-ch)/2,cw,ch,0,0,BOARD_SNAP.width,BOARD_SNAP.height); } BOARD_SNAP.ready=true; }catch(e){} }
const FTINT=new Map();   // the 3D park shades the fielders by #dcdcd6; do the same once per picture sheet
function fTint(img){ let c=FTINT.get(img); if(c && c.w0===img.width) return c;
  c=document.createElement('canvas'); c.width=img.width; c.height=img.height; c.w0=img.width; const g=c.getContext('2d');
  g.drawImage(img,0,0); g.globalCompositeOperation='multiply'; g.fillStyle='#dcdcd6'; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='destination-in'; g.drawImage(img,0,0); FTINT.set(img,c); return c; }
function placeFielders(){ const ff=window.__fielderFeed; if(!NIGHT || !ff || !ff.sprites) return;
  // DW (smoothness): fielders are drawn straight onto this picture from the 3D park's sprite list (no copying pictures out of the 3D view)
  const kx=1920/ff.W, ky=1080/ff.H, aff=(q,w,h)=>ctx.transform((q.a[0]-q.o[0])*kx/w,(q.a[1]-q.o[1])*ky/w,(q.b[0]-q.o[0])*kx/h,(q.b[1]-q.o[1])*ky/h,q.o[0]*kx,q.o[1]*ky);
  try{ for(const q of ff.shadows){ ctx.save(); aff(q,q.img.width,q.img.height); ctx.drawImage(q.img,0,0); ctx.restore(); }
    if(ff.gl && !ff.gl.off && ff.gl.canvas.width>1){ ctx.drawImage(ff.gl.canvas, ff.gl.x*kx, ff.gl.y*ky, ff.gl.w*kx, ff.gl.h*ky); }   /* the 3D players, drawn by the park from this camera */
    for(const q of ff.sprites){ ctx.save(); aff(q,q.sw,q.sh); ctx.drawImage(fTint(q.img),q.sx,q.sy,q.sw,q.sh,0,0,q.sw,q.sh); ctx.restore(); } }catch(e){} }
function placeFlag(){ const ff=window.__flagFeed, el=ff&&ff.canvas;
  if(!NIGHT || !ff){ if(placeFlag.el) placeFlag.el.style.display='none'; return; }
  /* flagball 2026-12-23 (OGHoSquad: "Pitched balls disappear behind flag" at PIF): the live flag's own canvas lies over this picture, so it hid the ball, the bat and the pitcher. A flag in the middle,
     where the pitch travels, is painted into the picture here instead, before any of them are drawn; flags off to the side keep the overlay */
  { const k=1920/ff.W; if(ff.x*k<1240 && (ff.x+ff.w)*k>680){ if(placeFlag.el){ placeFlag.el.remove(); placeFlag.el=null; } try{ ctx.drawImage(el, ff.x*k, ff.y*k, ff.w*k, ff.h*k); }catch(e){} return; } }
  const cv=$('cv');
  if(el.parentNode!==$('stage')){ el.className='flagfeed'; $('stage').insertBefore(el, $('field3d')); if(placeFlag.el && placeFlag.el!==el) placeFlag.el.remove(); }
  placeFlag.el=el; el.style.display='';
  const k=cv.clientWidth/1920, m=new DOMMatrix([k,0,0,k,cv.offsetLeft,cv.offsetTop]).multiply(ctx.getTransform()).translate(ff.x*1920/ff.W, ff.y*1080/ff.H).scale(1920/ff.W);
  el.style.width=ff.w+'px'; el.style.height=ff.h+'px'; el.style.transform=m.toString(); }
let bgTimer=null, bgReq=0, IMG_BG_LIVE=null;
function requestBg(){ clearTimeout(bgTimer); if(!PV.moved){ IMG_BG_LIVE=null; return; }
  bgTimer=setTimeout(()=>{ if(!F3D.ready) { bgTimer=setTimeout(requestBg,500); return; }
    try{ const k=JSON.stringify(camO()); if(k===window.__s7k){ if(window.__s7wait) return; if(window.__bgClean){ window.__bgLiveClean=window.__bgClean; window.__chZQlive=window.__chZQ; window.__bgLiveBoard=window.__bgBoard; window.__bgLiveBfl=window.__bgBfl; window.__bgLiveFod=window.__bgFod; window.__bgLiveVb=window.__bgVb; IMG_BG_LIVE=window.__bgClean; try{ checkPlayBall(); }catch(e){} return; } } }catch(e){}   /* hitnow 2026-12-14: this camera's picture is already painted (or on its way) */
    const R=CAM.R, c=camCenter0, conv=v=>[v[0],-v[1],-v[2]];
    F3D.still(Object.assign(camO(), { id:++bgReq, w:PHONE_LITE?1920:2560, h:PHONE_LITE?1080:1440, bg:true }));   /* phonemem3 2026-12-13 */ }, 180); }
function camO(){ const R=CAM.R, c=camCenter0, conv=v=>[v[0],-v[1],-v[2]];   // the batter-screen camera, in the 3D park's terms
  return { pos:[c.X, PV.h, PV.back], xa:conv(R[0]), ya:conv(R[1].map(v=>-v)), za:conv(R[2].map(v=>-v)), fov:2*Math.atan(CAM.cy/CAM.f)*180/Math.PI, w:1920, h:1080, pr:2 }; }
function requestFlagFeed(){ if(NIGHT && F3D.ready) F3D.call('setFlagFeed', Object.assign(camO(),{pr:1})); if(NIGHT && F3D.ready){ F3D.call('setFielderFeed', camO()); F3D.call('setBoardFeed', camO()); } }
function withHitter(fn){ // a righty: mirror the lefty-box drawing across the plate into the other box
  if(HITTER.hand>0){ fn(); return; }
  const p0=project(BATTER_FEET.X,0,BATTER_FEET.Z), p1=project(-BATTER_FEET.X,0,BATTER_FEET.Z), k=p1.s/p0.s;
  ctx.save(); ctx.translate(p1.x,p1.y); ctx.scale(-k,k); ctx.translate(-p0.x,-p0.y);
  try{ fn(); } finally { ctx.restore(); } }
function B2FEET(){ return {x:BATTER_ORIGIN.x+983*K, y:1890*K}; }   // #2's feet on the canvas; #4 stands on the same spot
function drawB4(bc){ const RR=window.__RW&&window.__RW[HITTER.sheet], bk=(RR&&RR.back)||0, sd=(RR&&RR.side)||0, sz=(RR&&RR.size)||1; if(!bk&&!sd&&sz===1) return drawB4_0(bc);
  const a=project(BATTER_FEET.X,0,BATTER_FEET.Z), b=project(BATTER_FEET.X+sd,0,BATTER_FEET.Z-bk), k=((a.s&&b.s)?b.s/a.s:1)*sz, F0=B2FEET(); ctx.save(); ctx.translate(F0.x+(b.x-a.x),F0.y+(b.y-a.y)); ctx.scale(k,k); ctx.translate(-F0.x,-F0.y); try{ drawB4_0(bc); } finally{ ctx.restore(); } }
function drawB4_0(bc){ // #4 is a righty on film: flip him about his feet so he stands in the lefty box, then withHitter() puts him back for a righty
  const r=bc.r, F=B2FEET();
  ctx.save(); ctx.translate(F.x,0); ctx.scale(-1,1); ctx.translate(-F.x,0);
  if(NIGHT){ nightShadows(silhouette(bc.img,r), {ax:F.x-37, ay:F.y-32}, {ox:r[4]+37, oy:r[5]+32, w:r[2], h:r[3]}, BATTER_FEET.X, BATTER_FEET.Z, true);
    if(bc.idx<18) for(const [dx,dy,rx,ry,al] of [[-60,-5,100,17,.55],[20,-40,90,15,.5]]){
      ctx.save(); ctx.translate(F.x+dx,F.y+dy); ctx.scale(1,ry/rx); const rg=ctx.createRadialGradient(0,0,0,0,0,rx); rg.addColorStop(0,`rgba(0,0,0,${al})`); rg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(0,0,rx,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
  else drawShadow(silhouette(bc.img,r), {ax:F.x, ay:F.y}, {ox:r[4], oy:r[5], w:r[2], h:r[3]}, 0.22, .45);
  { const n=bc.nx, rn=n&&n.r;
    drawBlend([bc.img,r[0],r[1],r[2],r[3], F.x+r[4], F.y+r[5], r[2], r[3]], n && [n.img,rn[0],rn[1],rn[2],rn[3], F.x+rn[4], F.y+rn[5], rn[2], rn[3]], bc.a||0); }
  ctx.restore(); }
function withPlateCam(fn){ // draw the batter from your original camera spot, then place him where the moved camera sees him
  if(!PV.moved){ fn(); return; }
  const t=CAM.t; const p1=project(BATTER_FEET.X,0,BATTER_FEET.Z); CAM.t=CAM0.t; const p0=project(BATTER_FEET.X,0,BATTER_FEET.Z);
  const k=p1.s/p0.s; ctx.save(); ctx.translate(p1.x,p1.y); ctx.scale(k,k); ctx.translate(-p0.x,-p0.y);
  try{ fn(); } finally { ctx.restore(); CAM.t=t; } }

/* ===== Real-world scene layout ===== */
const PLATE_FRONT_Z = PLATE_BACK_IN/12;      // 1.417 ft
const RUBBER_FRONT_Z = 50;                    // slow pitch: 50 ft, back point of plate to front of rubber
const PITCHER_FEET = {X:0, Z:50.3};           // planted on the rubber at set position
const PITCHER_SPRITE_PX_PER_FT = 108*0.55;    // sprite pixels per foot (a ~6 ft pitcher in his set stance)
const RELEASE_3D = {X:-0.70, Y:2.5, Z:48.4};   // hand position at frame 12 of his delivery, a stride in front of the rubber
const BATTER_FEET = {X:2.57+0.42, Z:0.67};          // where batter #2 stood in C0766 (lefty box)
/* The camera panned slowly during the swing clip; these per-frame offsets (canvas px), measured by tracking home plate, cancel it so his feet stay put. */
const BATTER_STAB = [[-0.0, -0.0], [0.9, -0.4], [2.1, -0.7], [3.5, -0.8], [4.9, -0.6], [6.4, -0.3], [7.9, 0.0], [9.3, 0.4], [10.4, 0.8], [11.3, 1.3], [11.9, 1.8], [12.7, 2.3], [13.6, 2.8], [14.8, 3.2], [16.1, 3.7], [17.4, 4.4], [18.7, 5.1], [19.9, 5.6], [20.9, 5.9], [22.2, 6.2], [23.6, 6.3], [25.1, 6.6], [26.7, 6.9], [27.8, 7.3], [28.4, 7.8], [28.3, 8.3], [28.1, 8.6], [28.5, 8.8], [29.8, 9.0], [31.8, 9.1], [33.6, 9.1], [35.0, 9.0], [35.8, 8.9], [35.9, 9.0], [35.8, 9.2], [35.7, 9.4], [35.9, 9.7], [36.3, 9.8], [36.3, 9.9], [35.9, 9.9], [35.6, 10.0], [35.9, 9.9], [37.0, 9.8], [38.3, 9.7], [39.6, 9.8], [40.5, 9.9], [41.1, 10.2], [41.1, 10.3], [41.1, 10.5], [41.4, 10.7], [42.1, 10.8]];
// level the camera roll. Night (DW 2026-11-16): roll it so the back lines of the two batter's boxes sit exactly level (same distance from the bottom of the screen)
const BOX_BACK_Z = (8.5/12+0.5+0.34+1.5) - 5.5, BOX_OUT_X = 14.5/12 + 3;
const LEVEL_RAD = NIGHT ? (()=>{ const a=project(-BOX_OUT_X,0,BOX_BACK_Z), b=project(BOX_OUT_X,0,BOX_BACK_Z); return Math.atan2(b.y-a.y, b.x-a.x); })() : 1.0*Math.PI/180;
const LEVEL_ZOOM = 1.035 + Math.max(0, Math.abs(LEVEL_RAD)-1.0*Math.PI/180)*0.9;
const BATTER_SHIFT_FT = 0.42;                  // DW 2026-11-16: about 5 in farther from the plate than in the video
const BATTER_SHIFT_PX = BATTER_SHIFT_FT * (function(){ const R=CAM.R,t=CAM.t; const z=R[2][0]*2.57+R[2][2]*0.67+t[2]; return CAM.f*K/z; })();
const BATTER_ORIGIN = {x:1591*K + BATTER_SHIFT_PX, y:0};  // batter sprite box origin on the canvas
const BALL_DIAM_FT = 3.82/12;                  // 12 in circumference softball
const G = 32.17;                               // ft/s^2
const SUN = {sx:0.60, sz:-0.77};               // shadow offset per foot of height, from the batter's shadow in the video
/* Visual lift (DW 2026-11-16: pitches looked too flat from the close camera). Drawn height = real height x (1 + VIS_LIFT*sin(pi*u)),
   u = 0 at the hand, 1 at the landing spot: full lift mid-flight, none at the hand or the plate. Rules, log and guide labels use the real height. */
const VIS_LIFT = 0.15; // capped by the frame: at the apex the top of the picture is only ~11.8 ft up
function liftY(Y,u){ return Y*(1+VIS_LIFT*Math.sin(Math.PI*Math.min(1,Math.max(0,u)))); }
const ARC_BONUS_FT = {low:0, strike:0, high:0, waste:0}; // no visual-only arc: the drawn apex is the rules apex (10 ft max)
/* pifrubber 2026-12-23 (DW: "pitcher has to be touching it for it to be a legal pitch"): at PIF, which has a 17 in rubber, he is moved so his glove-side foot stands on its end (DW: "he usually touches the rubber with his other foot"; the real rubber left in Center's and Jeremy Fry's pictures is under that foot).
   [x, y] = that foot's sole in his pictures, in sprite pixels from the drawing point (measured from his own delivery); anyone not listed uses PIT_FOOT_D. The ball's release point and the derby
   L-screen (window.__pitDX, ft) move over with him, so the pitch still lands where it was aimed. */
const PIT_FOOT={p09_C0121:[31,22],p32_C1207:[15,13],p48_C2622:[-27,27],p36_C1396:[36,23],p39_C1662:[33,22],p35_C1366:[40,25],p34_C1323:[71,17],miron:[42,15],mooch:[-22,-11],mooch_back:[18,20],mooch_knee:[32,-6],mooch_kid:[-10,-8],purcell:[26,10]}, PIT_FOOT_D=[36,20], PIT_ON=/^pif2?$/.test(PARK_ID);
function pitPlant(clip,K){ const pq=project(PITCHER_FEET.X,0,PITCHER_FEET.Z), o={x:pq.x,y:pq.y,s:pq.s,d:pq.d,dX:0,dY:0}; if(!PIT_ON) return o;
  const L=!!(clip&&clip.lefty), F=(clip&&PIT_FOOT[clip.id])||(L?[-PIT_FOOT_D[0],PIT_FOOT_D[1]]:PIT_FOOT_D), q=project(L?-0.42:0.42,0,49.8), k=pq.s/PITCHER_SPRITE_PX_PER_FT;
  o.x=q.x-F[0]*k*K[0]; o.y=q.y-F[1]*k*K[1]; o.dX=(o.x-pq.x)/pq.s; o.dY=(pq.y-o.y)/pq.s; return o; }
const PITCH_FRAME_MS = 90, RELEASE_FRAME = 13, DELIVERY_FROM = 8;  // pitcher sheet: 14 frames; ball leaves the hand going into frame 13

/* ===== State ===== */
let S = { balls:1, strikes:1, outs:0, target:2, control:65, tierIdx:9,
          totalPitches:0, strikeCount:0, walks:0, ks:0, lastResult:null, pitchInFlight:false, landingSpots:[] };
let VIEW = 'full', SHOW_ZONE = true;
const VIEWS = { full:{x:0,y:0,w:1920,h:1080}, zoom:{x:500,y:300,w:1240,h:697.5} };
let viewCur = {...VIEWS[VIEW]};


/* ===== UI wiring ===== */
const $ = id=>document.getElementById(id);
const tierSelect = $('tierSelect');
TIERS.forEach((t,i)=>{ const o=document.createElement('option'); o.value=i; o.textContent=`${t} (${TIER_VALUE[t]})`; if(i===9) o.selected=true; tierSelect.appendChild(o); });
function updateControlDisplay(){ S.tierIdx=Number(tierSelect.value); S.control=TIER_VALUE[TIERS[S.tierIdx]]; $('controlVal').textContent=`${TIERS[S.tierIdx]} · ${S.control}`; }
S.accuracy=65; S.experience=65;
const batSelect=$('batSelect');
TIERS.forEach((t,i)=>{ const o=document.createElement('option'); o.value=i; o.textContent=`${t} (${TIER_VALUE[t]})`; if(i===9) o.selected=true; batSelect.appendChild(o); });
S.batter=TIER_VALUE[TIERS[9]];
const windSelect=$('windSelect'), windRange=$('windRange');
/* The 3D park runs in its own frame; everything goes through postMessage so it also works on the published page */
const F3D={ ready:false, mph:null, onDone:null,
  call(m,...a){ window.postMessage({f3d:'call', m, a}, '*'); },
  still(o){ window.postMessage({f3d:'stillReq', o}, '*'); } };
addEventListener('message', e=>{ const d=e.data; if(!d || !d.f3d) return;
  if(d.f3d==='boot'){ F3D.booted=true; if(!F3D.ready) $('hud3d').textContent='Hit view: starting…'; }
  else if(d.f3d==='err'){ F3D.err=d.msg; $('hud3d').textContent='Hit view error: '+String(d.msg).slice(0,80); }
  else if(d.f3d==='ready' && !F3D.ready){ F3D.ready=true; try{ if(localStorage.getItem('sbTrail')==='1') F3D.call('setTrail', true); }catch(e){} if(POPOUT){ $('field3d').classList.add('show'); F3D.call('setActive', true); } FIELD_READY=true; $('hud3d').textContent='Hit view: ready'; setTimeout(()=>{ if(F3D.ready) $('hud3d').style.display='none'; },4000); applyWeather(); applyWind(); applyCam(); applyFlag(); requestFlagFeed(); if(BG_GEN) for(const ms of [600,3500]) setTimeout(()=>{ const o=camO(); window.__s7k=JSON.stringify(o); window.__s7wait=true; F3D.still(Object.assign(o,{id:-7, w:PHONE_LITE?1920:2560, h:PHONE_LITE?1080:1440, bg:true})); }, ms);   /* hitnow 2026-12-14: remember the camera of each park picture */ F3D.call('setTrail', TRAIL_ON); F3D.call('setShadows', SHADOWS_ALL); { const b=curBatter(); F3D.call('setBatter',{name:b.name, speed:b.speed}); } sendDefense(); renderCount(); }
  else if(d.f3d==='call'){ if(typeof d.text==='string'){ if(d.text.startsWith('@FOUL:')){ const st=/stands/.test(d.text); ANN.say((st?'Souvenir! ':'')+(S.strikes>=2?'Foul and out!':ANN.pick(['Foul.','Foul ball.','Foul. He gets another chance, 2 strikes.'])), true); } else if(d.text.startsWith('@Q:')) ANN.say(d.text.slice(3,200), false); else ANN.say(d.text.slice(0,200)+(/gone|Home run/.test(d.text)?' '+hrScoreCall():''), true); } }   // DW: live calls from the booth (bobbles, wall caroms)
  else if(d.f3d==='run'){ S.liveAdd=d.n|0; try{ hudLine(); }catch(e){} }
  else if(d.f3d==='wind'){ F3D.mph=d.mph; if(d.dir!=null) F3D.dir=d.dir; }
  else if(d.f3d==='still' && d.id===-7){ const im=new Image(); im.onload=()=>{ window.__frBg=d.fr||null; window.__bgClean=im; window.__chZQ=d.zq||null; window.__bgBoard=d.board||null; window.__bgBfl=d.bfl||null; window.__bgFod=d.fodq||null; window.__bgVb=d.vb||null; window.__bgGen=im;   /* boardovl 2026-12-14: board drawn on top each frame */ window.__s7wait=false; try{ if(PV.moved && window.__s7k===JSON.stringify(camO())){ ++bgReq; clearTimeout(bgTimer); window.__bgLiveClean=im; window.__chZQlive=d.zq||null; window.__bgLiveBoard=d.board||null; window.__bgLiveBfl=d.bfl||null; window.__bgLiveFod=d.fodq||null; window.__bgLiveVb=d.vb||null; IMG_BG_LIVE=im; } }catch(e){}   /* hitnow: same camera, so it is also the moved-camera picture (no second render) */ IMG.field=window.__bgGen; PB.bgN=(PB.bgN||0)+1; checkPlayBall(); }; im.src=d.url; }
  else if(d.f3d==='still' && d.id===bgReq && PV.moved){ const im=new Image(); im.onload=()=>{ if(d.id===bgReq){ window.__frLive=d.fr||null; window.__bgLiveClean=im; window.__chZQlive=d.zq||null; window.__bgLiveBoard=d.board||null; window.__bgLiveBfl=d.bfl||null; window.__bgLiveFod=d.fodq||null; window.__bgLiveVb=d.vb||null; IMG_BG_LIVE=im; } }; im.src=d.url; }
  else if(d.f3d==='done' && F3D.onDone){ const f=F3D.onDone; F3D.onDone=null; f(d.res); } });
function applyWind(){ if(window.__dome) domeLock(); $('windVal').textContent=windSelect.value==='calm'?0:windRange.value;
  windRange.disabled=(windSelect.value==='random'||windSelect.value==='calm'||windSelect.value==='city'); wxSync();
  if(windSelect.value==='city'){ const w=cityWind(); $('windVal').textContent=Math.round(w.mph); if(F3D.ready) F3D.call('setWind','city',w.mph,w.dir,w.mean); return; }
  if(F3D.ready) F3D.call('setWind', windSelect.value, Number(windRange.value)); }
/* Typical wind by city: average mph for Jan..Dec and the compass direction it usually blows FROM (my estimates from climate normals, not measured data).
   brg = compass bearing from home plate to center field (45 = the usual north-east layout where I do not know the real one). roof = indoors, no wind */
const CITY_WX={
  viera:{city:'Viera, FL', brg:45, mph:[9,9.5,10,9.5,9,8,7,7,8,9,9,9], from:[330,330,120,110,110,130,130,120,70,50,340,330]},
  sherbrooke:{city:'Sherbrooke, QC', brg:219, mph:[7,7,7.5,7.5,7,6.5,5.5,5.5,6,6.5,7,7], from:[250,260,270,280,250,240,240,240,230,230,240,250]},   /* pif 2026-12-22: the Classique Pif field; center field is to the south-west (his aerial picture). Winds are my estimates */
  washington:{city:'Washington, DC', brg:60, mph:[10.5,10.5,11,10.5,9,8.5,8,7.5,8,8.5,9.5,10], from:[320,320,320,300,200,200,200,200,200,320,320,320]},   /* grif 2026-12-19: Griffith Stadium (estimated monthly winds) */
  cleveland:{city:'Cleveland, OH', brg:0, mph:[12,11.5,11.5,11,9.5,8.5,8,7.5,8.5,10,11.5,12], from:[230,230,230,220,210,210,210,210,200,210,220,230]},
  boston:{city:'Boston, MA', brg:45, mph:[14,13.5,13.5,13,12,11,10.5,10.5,11,12,13,13.5], from:[310,310,310,300,230,230,230,230,230,280,300,310]},
  atlanta:{city:'Atlanta, GA', brg:45, mph:[10,10.5,10.5,10,8.5,8,7.5,7,8,8.5,9,9.5], from:[310,310,310,300,280,260,260,90,80,320,310,310]},
  evansville:{city:'Evansville, IN', brg:45, mph:[9.5,9.5,10.5,10,8,7,6,5.5,6.5,7.5,9,9.5], from:[220,220,200,200,190,200,210,200,180,190,200,220]},
  anaheim:{city:'Anaheim, CA', brg:45, mph:[5,5.5,6,6.5,6.5,6.5,6.5,6,5.5,5,5,5], from:[60,230,230,230,230,230,230,230,230,230,60,60]},
  arlington:{city:'Arlington, TX', brg:45, mph:[11,12,12.5,12.5,11.5,11,10,9,9.5,10,11,11], from:[180,180,170,170,170,170,170,170,160,170,180,180]},
  euless:{city:'Euless, TX', brg:45, mph:[11,12,12.5,12.5,11.5,11,10,9,9.5,10,11,11], from:[180,180,170,170,170,170,170,170,160,170,180,180]},   /* DW 2026-12-20: Softball World is Euless for weather; DFW Airport (next to Euless) normals */
  chicago:{city:'Chicago, IL', brg:45, mph:[11.5,11.5,12,12,10.5,9.5,8.5,8,9,10,11,11], from:[270,270,270,60,220,220,230,220,200,210,240,270]},
  philadelphia:{city:'Philadelphia, PA', brg:45, mph:[10.5,11,11.5,11,9.5,9,8,8,8.5,9,9.5,10], from:[300,300,300,290,240,230,230,230,230,290,290,300]},
  detroit:{city:'Detroit, MI', brg:45, mph:[12,11.5,11.5,11,10,9,8.5,8,9,10,11,11.5], from:[250,250,250,240,230,230,230,230,220,230,240,250]},
  cincinnati:{city:'Cincinnati, OH', brg:45, mph:[10.5,10.5,11,10.5,8.5,8,7,6.5,7.5,8,10,10.5], from:[230,230,220,210,210,210,210,200,190,200,210,230]},
  houston:{city:'Houston, TX', brg:45, mph:[8.5,9,9.5,9.5,8.5,7.5,6.5,6,6.5,7,8,8], from:[350,150,150,150,150,160,170,160,90,100,150,350]},
  houstonRoof:{city:'Houston, TX (roof closed)', roof:true},
  torontoRoof:{city:'Toronto, ON (roof closed)', roof:true},   /* tor3 2026-12-20 */
  newyork:{city:'New York, NY', brg:45, mph:[12.5,12.5,12.5,12,10.5,9.5,9,9,9.5,10.5,11.5,12], from:[300,300,300,290,200,200,210,210,200,290,300,300]},   /* polo3 2026-12-21: Polo Grounds, Manhattan (estimated monthly winds) */
  metroRoof:{city:'Minneapolis, MN (roof closed)', roof:true},
  tokyoRoof:{city:'Tokyo, Japan (roof closed)', roof:true},   /* tok3 2026-12-21 */
  lasvegas:{city:'Las Vegas, NV', brg:45, mph:[7.5,8.5,10,11,11,11,10,9.5,8.5,8,7.5,7], from:[220,220,230,230,230,220,190,190,220,220,220,220]},   /* lv 2026-12-21: Las Vegas (Harry Reid Airport normals, my estimates; mostly from the south-west) */
  dyersville:{city:'Dyersville, IA', brg:45, mph:[12.5,12.3,12.6,12.8,11,10,8.6,8.6,9.5,10.9,12,12.3], from:[300,300,300,200,190,190,200,200,190,200,300,300]},   /* fod 2026-12-21: Dreams (Field of Dreams); Dubuque airport normals, the nearest station (estimated directions) */
  maryville:{city:'Maryville, TN', brg:10, mph:[7.6,7.9,8.2,8,6.6,5.9,5.6,5.2,5.4,5.7,6.7,7.4], from:[230,230,230,230,230,230,230,220,45,45,230,230]},
  brooklyn:{city:'Brooklyn, NY (Coney Island)', brg:135, mph:[12,12.5,12.8,12.3,11,10.2,9.6,9.4,9.8,10.6,11.5,12], from:[300,300,300,210,200,200,200,200,210,300,300,300]},   /* mai 2026-12-21: Maimonides Park on the beach (JFK Airport normals, sea breeze from the south in summer; my estimates) */
  yaphank:{city:'Yaphank, NY', brg:315, mph:[10.5,10.8,11.2,10.8,9.6,8.8,8.2,8,8.4,9.2,9.9,10.3], from:[300,300,300,250,210,210,210,210,220,290,300,300]},
  orlando:{city:'Lake Buena Vista, FL', brg:45, mph:[8.5,9,9.3,9,8.3,7.4,6.8,6.6,7.4,8.4,8.3,8.2], from:[350,0,110,110,100,150,170,160,80,50,20,350]},
  saratoga:{city:'Saratoga, CA', brg:45, mph:[5,6,7,8,9,9.5,9,8.5,7.5,6,5,5], from:[320,320,320,320,320,320,320,320,320,320,320,320]} };
const PARK_CITY={night:'viera', cle:'cleveland', fen:'boston', atl:'atlanta', dea:'evansville', ana:'anaheim', arl:'arlington', aub:'chicago', bak:'philadelphia', ben:'detroit', cen:'philadelphia', colt:'houston', com:'chicago', cms:'philadelphia', cro:'cincinnati', cin:'cincinnati', pif:'sherbrooke', wvc:'saratoga', hou:'houstonRoof', cs:'orlando', ssp:'maryville', llp:'yaphank', osc:'orlando', grif:'washington', swe:'euless', tor:'torontoRoof', tok:'tokyoRoof', met:'metroRoof', fod:'dyersville', mai:'brooklyn', polo:'newyork', lv:'lasvegas'}   /* swe 2026-12-20: Softball World, Euless TX, uses the Arlington (DFW) weather */;
function wxCity(){ const id=String(typeof PARK_ID!=='undefined'?PARK_ID:'night').replace(/Real$/,'').replace(/\d+$/,''); return CITY_WX[PARK_CITY[id]||'viera']; }
function wxMonth(){ const v=($('wxDate')&&$('wxDate').value)||'2026-06-15', m=parseInt(v.split('-')[1],10); return (m>=1&&m<=12?m:6)-1; }
let CITY_DRAW=null;
function cityWind(){ const C=wxCity(), m=wxMonth(), key=C.city+'|'+m; if(CITY_DRAW && CITY_DRAW.key===key) return CITY_DRAW;
  if(C.roof) return (CITY_DRAW={key, mph:0, dir:0, mean:0});
  const mean=C.mph[m]*(NIGHT?0.8:1), g=()=>{ let u=0; for(let i=0;i<6;i++) u+=Math.random(); return u-3; };   /* evenings are a little calmer */
  const mph=Math.max(0,Math.min(25, mean*1.128*Math.sqrt(-Math.log(1-Math.random()*0.999)))), from=C.from[m]+g()*45;   /* speed spread like real wind: mostly near the average, now and then a still or a blowy night */
  let dir=(from+180)-C.brg; dir=((dir%360)+540)%360-180;   /* where it blows TO, measured from center field */
  return (CITY_DRAW={key, mph, dir, mean}); }
/* DW 2026-11-20: 'We don't have a compass': the wind is told the ballpark way. a = where it blows TO, 0 = straight out to center, + = toward right */
function windWords(a){ a=((a%360)+540)%360-180; const x=Math.abs(a), R=a>0; if(x<=11) return 'out to center'; if(x<=34) return 'out to '+(R?'RC':'LC'); if(x<=65) return 'out to '+(R?'right':'left'); if(x<105) return 'across from '+(R?'left to right':'right to left'); if(x<=130) return 'in from '+(R?'left':'right')+', toward the '+(R?'1st':'3rd')+' base dugout';   /* windwords2 2026-12-07 */   /* windwords 2026-12-07 */ if(x<=146) return 'in from '+(R?'left':'right'); if(x<=169) return 'in from '+(R?'LC':'RC'); return 'in from center'; }
function wxSync(){ try{ const city=windSelect.value==='city'; if(!window.__dome){ if(!city) localStorage.setItem('sbWindPick',windSelect.value); localStorage.setItem('sbWind',windSelect.value); }   /* dome: the locked calm is not saved as the player's wind */ $('selWindMode').value=city?'city':'pick'; try{ wpSync(); }catch(_){} $('wxDate').parentNode.style.display=city?'':'none';
    const C=wxCity(), m=wxMonth(), MN=['January','February','March','April','May','June','July','August','September','October','November','December'], CP=['N','NE','E','SE','S','SW','W','NW'];
    $('wxCityNote').textContent=!city?'':C.roof?C.city+': no wind':`${C.city}, ${MN[m]}: about ${Math.round(C.mph[m])} mph, usually ${windWords(C.from[m]+180-C.brg)}`; }catch(e){} }
windSelect.onchange=applyWind; windRange.oninput=applyWind;
try{ const d=localStorage.getItem('sbWxDate'); if(d && /^\d{4}-\d\d-\d\d$/.test(d)) $('wxDate').value=d; const v=localStorage.getItem('sbWind'); if(v && [...windSelect.options].some(o=>o.value===v)) windSelect.value=v; }catch(e){}
$('wxDate').onchange=e=>{ try{ localStorage.setItem('sbWxDate',e.target.value); }catch(_){} CITY_DRAW=null; applyWind(); };
function wpSync(){ const bx=$('wxPickBox'); if(!bx) return; const city=windSelect.value==='city'; bx.style.display=city?'none':'inline-flex'; const d=$('wpDir');
  if(!d.options.length){ d.innerHTML=[...windSelect.options].filter(o=>o.value!=='city').map(o=>'<option value="'+o.value+'">'+o.textContent+'</option>').join('');
    d.onchange=()=>{ windSelect.value=d.value; windSelect.dispatchEvent(new Event('change')); d.blur(); };
    $('wpMph').oninput=()=>{ $('windRange').value=$('wpMph').value; $('windRange').dispatchEvent(new Event('input')); $('wpMphV').textContent=$('wpMph').value; };
    $('wpChg').oninput=()=>{ $('wxChange').value=$('wpChg').value; $('wxChange').dispatchEvent(new Event('input')); $('wpChgV').textContent=$('wpChg').value; }; }
  if(!city) d.value=windSelect.value; $('wpMph').value=$('windRange').value; $('wpMphV').textContent=$('windRange').value; $('wpChg').value=$('wxChange').value; $('wpChgV').textContent=$('wxChange').value; }   /* DW 2026-11-23 */
setTimeout(()=>{ try{ wpSync(); }catch(_){} },0);
$('selWindMode').onchange=e=>{ let p='calm'; try{ p=localStorage.getItem('sbWindPick')||'calm'; }catch(_){} windSelect.value=e.target.value==='city'?'city':(p==='city'?'calm':p); CITY_DRAW=null; applyWind(); e.target.blur(); };
wxSync();
/* dome 2026-12-20 (DW): "in the domes the weather cannot be changed and no wind allowed" (games and the HR Derby). Houston and Toronto: no wind, 72 F, 50%, every weather control locked. */
window.__dome=(()=>{ try{ return !!wxCity().roof; }catch(e){ return false; } })();
function domeLock(){ if(!window.__dome) return; try{ windSelect.value='calm'; windRange.value='0'; $('wxTemp').value='72'; $('wxHum').value='50'; $('wxChange').value='0';
  for(const id of ['windSelect','windRange','wxChange','wxTemp','wxHum','selWindMode','wpDir','wpMph','wpChg','wxDate']){ const el=$(id); if(el){ el.disabled=true; el.title='Roof closed: no wind, 72\u00b0F, 50% humidity'; } }
  const n=$('wxCityNote'); if(n) n.textContent=wxCity().city+': no wind, 72\u00b0F, 50% humidity (roof closed)'; }catch(e){} }
domeLock(); setTimeout(domeLock,0);
/* DW: weather. Heat, humidity and daylight take life out of the ball; Wind change % = the chance the wind shifts each time it's checked (every 8-22 s) */
function applyWeather(){ if(window.__dome) domeLock(); const t=+$('wxTemp').value, h=+$('wxHum').value, c=+$('wxChange').value;
  $('wxTempVal').textContent=t+'°F'; $('wxHumVal').textContent=h+'%'; $('wxChangeVal').textContent=c+'%';
  if(F3D.ready) F3D.call('setWeather', {temp:t, hum:h, change:c, day:wxIsDay()}); }
for(const id of ['wxTemp','wxHum','wxChange']) $(id).oninput=applyWeather;
/* windkeep 2026-12-15 (DW): the Wind change % you pick is kept (it went back to 30% after any reload, e.g. the automatic switch to Light
   Graphics, and a picked 20 mph wind with 0% change then drifted to 16 mph). Not in lobby games (mp=1): the lobby sets the wind for everyone. */
{ const MP=/[?&]mp=1/.test(location.search);
  if(!MP){ try{ const c=localStorage.getItem('sbWxChange'); if(c!=null && c!=='' && isFinite(+c)) $('wxChange').value=String(Math.max(0,Math.min(100,+c))); }catch(e){} }
  $('wxChange').addEventListener('input',()=>{ if(!MP) try{ localStorage.setItem('sbWxChange',$('wxChange').value); }catch(e){} }); }
/* wxday 2026-12-15 DW: 'Day games have a higher chance of heat and humidity.' Each game rolls its own temperature and humidity: day parks lean hot and muggy,
   night parks milder. Houston has its roof closed (72 F, 50%). Online lobby events (mp=1) use fixed values so every hitter gets the same weather. The sliders still override. */
function wxIsDay(){ const id=String(typeof PARK_ID!=='undefined'?PARK_ID:''); return /^(melDay|dea2Real|ssp2Real|arlReal|aubReal|bakReal|benReal|cenReal|comReal|llpReal)$/.test(id); }
(function wxRoll(){ try{ const id=String(typeof PARK_ID!=='undefined'?PARK_ID:''), day=wxIsDay(), mp=new URLSearchParams(location.search).get('mp')==='1';
  const g=()=>{ let u=0; for(let i=0;i<6;i++) u+=Math.random(); return (u-3)/0.707; }, cl=(v,a,b)=>Math.round(Math.max(a,Math.min(b,v)));
  let t, h; const lT=mp?localStorage.getItem('sbLbTemp'):null, lH=mp?localStorage.getItem('sbLbHum'):null;   /* lbwx 2026-12-17 DW: the lobby event's own temperature and humidity */
  /* wxfloor 2026-12-20 DW: 'I want the average temp and humidity for each field to be the default.' 'Keep the lowest humidity as the floor for that field, don't let it go under.
     Temperature: take the avg temp and allow 15 degrees below.' Per city, March-October normals ("Field Weather" tab of the player sheet):
     [avg temp, avg humidity, temp floor = avg - 15, humidity floor = lowest month]. Every game starts at the average; a lobby event's own values and the sliders can't go under the floors.
     Houston's roof stays 72 F / 50%. (Replaces the wxday random rolls.) */
  const WXC={lasvegas:[81,27,66,20], sherbrooke:[52,73,37,65], viera:[77,75,62,70], orlando:[78,74,63,68], houston:[77,74,62,73], arlington:[77,63,62,58], euless:[77,63,62,58], dyersville:[59,70,44,63], anaheim:[70,65,55,62], saratoga:[65,62,50,60], atlanta:[70,69,55,62],
    maryville:[68,70,53,62], evansville:[68,70,53,64], washington:[68,63,53,56], philadelphia:[66,66,51,60], cincinnati:[65,69,50,62], chicago:[62,67,48,64], yaphank:[61,71,46,66], newyork:[63,66,48,62], brooklyn:[64,69,49,63],
    cleveland:[61,70,46,67], detroit:[61,69,46,65], boston:[61,67,46,63]};
  /* humdrop 2026-12-20 DW: 'lets drop the default humidity at each field by 10' (home runs fell ~8% after v680). The table stays the real climate;
     HUM_DROP comes off each field's starting humidity and HUM_FLOOR_DROP off its humidity floor ("Field Weather" tab, cell E2). */
  const HUM_DROP=10, HUM_FLOOR_DROP=10; for(const k in WXC){ WXC[k][1]-=HUM_DROP; WXC[k][3]-=HUM_FLOOR_DROP; }
  if(/^(hou|tor|tok|met)/.test(id)){ t=72; h=50; }   /* tor3 2026-12-20: Toronto's roof is closed too */
  else { const c=WXC[PARK_CITY[id.replace(/Real$/,'').replace(/\d+$/,'')]]||WXC.viera;
    if(mp && lT!=null && lH!=null && isFinite(+lT) && isFinite(+lH)){ t=cl(+lT,40,110); h=cl(+lH,0,100); } else { t=c[0]; h=c[1]; }
    t=Math.max(t,c[2]); h=Math.max(h,c[3]); $('wxTemp').min=String(c[2]); $('wxHum').min=String(c[3]); }
  $('wxTemp').value=t; $('wxHum').value=h; $('wxTempVal').textContent=t+'°F'; $('wxHumVal').textContent=h+'%'; }catch(e){} })();
$('hitterSelect').onchange=()=>{ HITTER=HITTERS[$('hitterSelect').value]||HITTERS.b2L; batterMode='stance'; batterT0=performance.now(); renderCount(); $('hitterSelect').blur(); };
function applyPV(){ const h=Number($('pvH').value), b=Number($('pvB').value); $('pvHVal').textContent=h.toFixed(1)+' ft'; $('pvBVal').textContent=b.toFixed(1)+' ft'; setPlateView(h,b); }
if(NIGHT){ $('pvH').oninput=applyPV; $('pvB').oninput=applyPV;
  $('pvReset').onclick=()=>{ $('pvH').value='5.5'; $('pvB').value='18.5'; applyPV(); }; document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.nudge'); if(!b) return; e.preventDefault(); const el=$(b.dataset.for); if(!el) return; el.value=String(Math.max(+el.min,Math.min(+el.max,(+el.value)+(+b.dataset.d)))); el.dispatchEvent(new Event('input')); b.blur(); }); applyPV(); }   // DW 2026-11-19: defaults 5.5 ft high, 17 ft back (12 ft pitches and the boxes' back lines both show)
else document.querySelectorAll('.pv').forEach(e=>e.style.display='none');
function applyCam(){
  $('camVal').textContent=$('camRange').value+' ft'; $('camBackVal').textContent=$('camBack').value+' ft'; $('camLensVal').textContent=$('camLens').value+'°'; $('camAimVal').textContent=$('camAim').value;
  $('camLens').disabled=$('camFit').checked;
  try{ F3D.call('setCamMode', FOLLOW_CAM||'fixed'); }catch(e){}
  if(F3D.ready) F3D.call('setCam', {h:Number($('camRange').value), back:Number($('camBack').value), fit:$('camFit').checked, lens:Number($('camLens').value), aim:Number($('camAim').value), straight:$('camStraight').checked}); }
for(const id of ['camRange','camBack','camLens','camAim']) $(id).oninput=applyCam;
for(const id of ['camFit','camStraight']) $(id).onchange=applyCam;
function camPreset(p){ $('camRange').value=p.h; $('camBack').value=p.back; $('camFit').checked=p.fit; $('camLens').value=p.lens; $('camAim').value=p.aim; $('camStraight').checked=p.straight; applyCam(); }
$('camWeaver').onclick=()=>camPreset({h:65,back:45,fit:false,lens:100,aim:-85,straight:true});
$('camDefault').onclick=()=>camPreset({h:50,back:74,fit:true,lens:85,aim:-25,straight:true});
function applyFlag(){ $('flagVal').textContent=$('flagRange').value+'x';
  if(F3D.ready) F3D.call('setFlagSpeed', Number($('flagRange').value)); }
$('flagRange').oninput=applyFlag;
__every(()=>{ if(F3D.shownAt) return; if((windSelect.value==='random'||windSelect.value==='city') && F3D.mph!=null) $('windVal').textContent=Math.round(F3D.mph); },500);
batSelect.onchange=()=>{ S.batter=TIER_VALUE[TIERS[Number(batSelect.value)]]; updateAway(); };
function updateAway(){
  $('awayVal').textContent = (getAwayChance(S.control,S.accuracy,S.experience,S.batter)*100).toFixed(0)+'%';
  const e=expEdge(S.control,S.experience,S.batter); $('edgeVal').textContent = e>0 ? `+${Math.round(e*100)}%` : 'none (batter is as good or better)';
}
$('accRange').oninput = e=>{ S.accuracy=Number(e.target.value); $('accVal').textContent=S.accuracy; updateAway(); };
$('expRange').oninput = e=>{ S.experience=Number(e.target.value); $('expVal').textContent=S.experience; updateAway(); };
tierSelect.onchange = ()=>{ updateControlDisplay(); updateAway(); }; updateControlDisplay(); updateAway();
document.querySelectorAll('.zb').forEach(b=> b.onclick = ()=> selectTarget(Number(b.dataset.z)));
function selectTarget(z){
  if(S.pitchInFlight || S.playing) return;
  S.target=z;
  document.querySelectorAll('.zb').forEach(b=> b.classList.remove('active'));   /* DW 2026-11-30: never tip the pitch */
  throwPitch();
}
document.addEventListener('keydown', e=>{
  const map={KeyQ:4,KeyW:5,KeyE:6,KeyA:1,KeyS:2,KeyD:3,KeyZ:7,KeyX:8,KeyC:9,KeyF:10};
  if(e.target.tagName==='SELECT') return;
  if(e.code==='KeyS' && window.__derbyOn) return;   /* dbstand 2026-12-14: S = standings in the derby */
  const sw=/^(Numpad|Digit)([02-9])$/.exec(e.code);   /* key4cut 2026-12-17 (DW): Cut/Backspin Power moved from 1 to 4; 1 no longer swings */   /* key8 2026-12-17 (DW): Middle power moved from 4 to 8 (7 8 9 in a row); 4 no longer swings */
  if(sw && window.__playLive) return;   // during a play the number keys belong to the runners (4/6/8)
  if(sw){ e.preventDefault(); if(!derbyGone(SWING_BY_KEY[sw[2]])) swingKey(SWING_BY_KEY[sw[2]]); return; }
  if(window.__playLive) return;   // during a play W/A/S/D/X pick the base the defense throws to
  if(map[e.code] && !S.pitchInFlight) selectTarget(map[e.code]);
});
$('btnView').textContent = VIEW==='full'?'Zoom view':'Full view';
$('btnView').onclick = ()=>{ VIEW = VIEW==='full'?'zoom':'full'; $('btnView').textContent = VIEW==='full'?'Zoom view':'Full view'; };
$('btnView').style.display='none';   /* DW 2026-11-21: Zoom view button not needed */
let SHOW_GUIDE = false;   // DW: height guide off by default
$('btnGuide').onclick = ()=>{ SHOW_GUIDE=!SHOW_GUIDE; $('btnGuide').textContent = SHOW_GUIDE?'Hide height guide':'Show height guide'; };
/* move every slider (and the camera switches/buttons) into the see-through overlay, labels show the default in parentheses */
(function(){ const ov=$('ovl'), panel=document.querySelector('.board .panel'); if(!ov||!panel) return;
  const nodes=[...panel.querySelectorAll(':scope > .rate')];
  for(const id of ['hitterSelect','tierSelect','controlVal','batSelect','windSelect','edgeVal','awayVal']){ const el=$(id); if(el) nodes.push(el.closest('.panel > div')); }   // DW: the pitcher settings too
  for(const id of ['pvReset','camFit','camWeaver']){ const el=$(id); if(el) nodes.push(el.closest('.row')); }
  nodes.sort((a,b)=> a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  for(const n of nodes){ if(!n) continue; ov.appendChild(n);
    const lab=n.querySelector('label'), v=n.querySelector('.v'); if(n.classList.contains('rate') && lab && v){ const d=document.createElement('small'); d.textContent=' ('+v.textContent+')'; lab.appendChild(d); } }
  const init=[...ov.querySelectorAll('input,select')].map(i=>[i, i.type==='checkbox'?i.checked:i.value]);
  $('ovlReset').onclick=()=>{ for(const [i,v] of init){ if(i.type==='checkbox') i.checked=v; else i.value=v; } for(const [i] of init) i.dispatchEvent(new Event(i.type==='checkbox'||i.tagName==='SELECT'?'change':'input')); };
  $('btnOvl').onclick=()=>{ const h=ov.classList.toggle('hide'); $('btnOvl').textContent=h?'Show sliders':'Hide sliders'; };
})();
/* DW: record his next 3 swings. Uses the browser's screen recording (it asks which tab to share), stops by itself
   2 s after the 3rd swing's play is over, and saves an .mp4 video. */
let REC=null, REC_FILE=null;   // REC_FILE: the finished recording, waiting for DW to click Save
function stopRec(){ if(!REC) return; const r=REC; REC=null; try{ r.mr.stop(); }catch(e){} $('btnRec').textContent='Finishing…'; }
function saveRec(){ $('btnRec').classList.remove('hot'); const f=REC_FILE; if(!f) return; const a=document.createElement('a'); a.href=f.url; a.download=f.name; document.body.appendChild(a); a.click(); a.remove();
  log(`Saved <b>${f.name}</b> to your Downloads folder (${f.mb} MB). Press Record 3 swings again for a new one.`); REC_FILE=null; $('btnRec').textContent='Record 3 swings'; }
$('btnRec').onclick=async()=>{
  if(REC_FILE){ saveRec(); return; }   // a real click, so the browser lets the download through
  if(REC){ stopRec(); return; }
  try{
    const st=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:30}, audio:true, preferCurrentTab:true, selfBrowserSurface:'include'});
    const type=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm']   /* DW: .mp4 (Chrome/Edge 2024+ record it directly; older ones fall back to .webm) */.find(t=>window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    const mr=new MediaRecorder(st, type?{mimeType:type, videoBitsPerSecond:8e6}:undefined), chunks=[];
    mr.ondataavailable=e=>{ if(e.data && e.data.size) chunks.push(e.data); };
    mr.onstop=()=>{ st.getTracks().forEach(t=>t.stop());
      const ext=(type||'').includes('mp4')?'mp4':'webm', blob=new Blob(chunks,{type:type||'video/webm'}), url=URL.createObjectURL(blob);
      const stamp=new Date().toISOString().slice(0,19).replace(/[-:T]/g,'').replace(/^(\d{8})/,'$1_');
      REC_FILE={url, name:`my_3_swings_${stamp}.${ext}`, mb:(blob.size/1e6).toFixed(1)};
      if(!chunks.length || !blob.size){ REC_FILE=null; $('btnRec').textContent='Record 3 swings'; log('The recording came out empty. Try Record 3 swings again and pick this tab when the browser asks.'); return; }
      $('btnRec').textContent=`Save recording (${REC_FILE.mb} MB)`; $('btnRec').classList.add('hot');
      log(`Recording done. Click <b>Save recording</b> at the top to put it in your Downloads folder.`); };
    st.getVideoTracks()[0].addEventListener('ended', stopRec);
    mr.start(1000); REC={mr, swings:0, doneAt:null}; $('btnRec').textContent='Recording… swing 0 of 3';
    log('Recording. Take your next 3 swings, it stops by itself after the 3rd play.');
  }catch(e){ log('Screen recording is blocked on this page. Open pitching_sandbox_night.html from your Softball Game folder in Chrome or Edge and press Record 3 swings there.'); }
};
__every(()=>{ if(!REC || REC.swings<3) return; const idle=!S.playing && !ball && !S.pitchInFlight;
  if(!idle){ REC.doneAt=null; return; } const now=performance.now(); if(REC.doneAt===null) REC.doneAt=now+2000; else if(now>=REC.doneAt) stopRec(); },250);
let SHADOWS_ALL = false;   /* DW: one ball shadow, or one from every light bank */
$('btnShadows').onclick=()=>{ SHADOWS_ALL=!SHADOWS_ALL; $('btnShadows').textContent=SHADOWS_ALL?'Ball shadow: all lights':'Ball shadow: one'; F3D.call('setShadows', SHADOWS_ALL); };
let TRAIL_ON = (()=>{ try{ return localStorage.getItem('sbTrail')==='1'; }catch(e){ return false; } })();   /* DW: default off; trail 12-21: saved (lobby Sound & view box) */   // DW: the ball's trail in the 3D view can be turned off
var FOLLOW_CAM=false; try{ const v=localStorage.getItem('sbFollowCam'); FOLLOW_CAM=v==='1'?'follow':v==='zoom'?'zoom':false; }catch(e){}   /* DW 2026-11-23 */
{ const bt=$('btnFollowCam'), lab=()=>{ bt.textContent='Camera: '+(FOLLOW_CAM==='follow'?'follows the ball':FOLLOW_CAM==='zoom'?'zooms on the ball':'stays home'); bt.setAttribute('aria-pressed',!!FOLLOW_CAM); };
  lab(); bt.onclick=e=>{ FOLLOW_CAM=!FOLLOW_CAM?'follow':FOLLOW_CAM==='follow'?'zoom':false; try{ localStorage.setItem('sbFollowCam',FOLLOW_CAM==='follow'?'1':FOLLOW_CAM||'0'); }catch(_){} lab(); F3D.call('setCamMode', FOLLOW_CAM||'fixed'); e.target.blur(); }; }
{ const fb=$('btnFlight'), fl=()=>{ const on=FOLLOW_CAM==='follow'; fb.textContent='Ball flight: '+(on?'on':'off'); fb.setAttribute('aria-pressed',on); fb.classList.toggle('hot',on); const mb=$('btnFollowCam'); if(mb){ mb.textContent='Camera: '+(FOLLOW_CAM==='follow'?'follows the ball':FOLLOW_CAM==='zoom'?'zooms on the ball':'stays home'); mb.setAttribute('aria-pressed',!!FOLLOW_CAM); } };   /* DW 2026-12-01 */
  if(fb){ fl(); fb.onclick=e=>{ FOLLOW_CAM=FOLLOW_CAM==='follow'?false:'follow'; try{ localStorage.setItem('sbFollowCam',FOLLOW_CAM?'1':'0'); }catch(_){} try{ F3D.call('setCamMode', FOLLOW_CAM||'fixed'); }catch(_){} fl(); e.target.blur(); }; const mb=$('btnFollowCam'); if(mb) mb.addEventListener('click',()=>setTimeout(fl,0)); } }
$('btnTrail').onclick=()=>{ TRAIL_ON=!TRAIL_ON; $('btnTrail').textContent=TRAIL_ON?'Ball trail: on':'Ball trail: off'; try{ localStorage.setItem('sbTrail',TRAIL_ON?'1':'0'); }catch(e){} F3D.call('setTrail', TRAIL_ON); }; $('btnTrail').textContent=TRAIL_ON?'Ball trail: on':'Ball trail: off';
let FAKES_ON = (()=>{ try{ return localStorage.getItem('sbFakes')==='1'; }catch(e){ return false; } })();   /* DW 2026-11-25: on the home screen, saved */   // DW: for testing the pitching module, no fakes unless turned on
$('btnFakes').onclick = ()=>{ FAKES_ON=!FAKES_ON; $('btnFakes').textContent = FAKES_ON?'Fakes: on':'Fakes: off'; try{ localStorage.setItem('sbFakes',FAKES_ON?'1':'0'); }catch(e){} }; $('btnFakes').textContent = FAKES_ON?'Fakes: on':'Fakes: off';
$('btnZone').onclick = ()=>{ SHOW_ZONE=!SHOW_ZONE; $('btnZone').textContent = SHOW_ZONE?'Hide strike zone':'Show strike zone'; };

/* ===== Images ===== */
const IMG = {};
function loadImg(src){ return new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=src; }); }
const silCache = new Map();
/* DW 2026-11-18 (iPhone closes on rotate): on a phone the big batter sheets are kept at half size. drawImage scales the source
   rectangle for any picture marked __s, so the frame numbers (META) stay the same */
/* tabletlite 2026-12-14: iPads and touch tablets too */ const PHONE_LITE=(()=>{ try{ return ((matchMedia('(pointer:coarse)').matches && (Math.min(screen.width,screen.height)<=600 || !matchMedia('(any-pointer:fine)').matches)) || /iP(hone|od|ad)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints>1)); }catch(_){ return false; } })();
if(PHONE_LITE||window.__XLITE){ const di=CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage=function(im,...a){ if(im&&im.__s&&a.length===8){ const k=im.__s; a[0]*=k; a[1]*=k; a[2]*=k; a[3]*=k; } return di.call(this,im,...a); }; }
function liteImg(img,k,flt){   /* phonemem 2026-12-12: optional filter */ if(!PHONE_LITE||!img||img.__s) return img; const c=document.createElement('canvas'); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); const g=c.getContext('2d'); g.imageSmoothingQuality='high'; if(flt) g.filter=flt; g.drawImage(img,0,0,c.width,c.height); c.__s=k; c.src='lite:'+(img.src||'').length+':'+img.width; return c; }
function silhouette(img, r){ // black silhouette of one atlas cell, for cast shadows
  const key = img.src.length+':'+r.join(',');
  if(silCache.has(key)) return silCache.get(key);
  const q=PHONE_LITE?0.35:1, c=document.createElement('canvas'); c.width=Math.max(1,Math.round(r[2]*q)); c.height=Math.max(1,Math.round(r[3]*q));   // phone: small shadow cut-outs (they're blurred anyway)
  const g=c.getContext('2d'); g.drawImage(img,r[0],r[1],r[2],r[3],0,0,c.width,c.height);
  g.globalCompositeOperation='source-in'; g.fillStyle='#000'; g.fillRect(0,0,c.width,c.height);
  silCache.set(key,c); return c;
}

/* ===== Animation state ===== */
let pitcherFrame = 0, pitcherAnim = null;          // {start, timeline}
/* Fakes: the pitcher starts his motion and pulls back. 0-3 per pitch, fewer when behind in the count. */
const FAKE_WEIGHTS = { ahead:[0.20,0.35,0.30,0.15], behind1:[0.45,0.35,0.20,0], behind2:[0.70,0.30,0,0] };
function rollFakes(){
  if(!window.__dbFakes && (!FAKES_ON || window.__derbyOn || window.__bpOn)) return 0;   /* realpitch 2026-12-19: Hit Now's Pitcher fakes box */   /* DW 2026-12-02: derby pitchers just pitch */
  const diff = S.balls - S.strikes; // >0 means the pitcher is behind
  const w = diff>=2 ? FAKE_WEIGHTS.behind2 : diff===1 ? FAKE_WEIGHTS.behind1 : FAKE_WEIGHTS.ahead;
  let r=Math.random(); for(let i=0;i<4;i++){ r-=w[i]; if(r<0) return i; } return 0;
}

/* DW 2026-11-26: real pitchers. RPX.sel[team] = picked name ('' = the game's own pitcher). */
window.__RP=JSON.parse("{\"Austyn Dawe\":[{\"id\":\"p49_C2957\",\"fr\":[[0,0,117,307,-69,-281],[157,0,116,304,-68,-279],[314,0,114,304,-67,-279],[471,0,114,306,-66,-281],[628,0,116,308,-68,-283],[785,0,118,308,-71,-283],[942,0,122,306,-74,-281],[1099,0,124,305,-76,-279],[0,312,126,304,-77,-278],[157,312,126,303,-78,-278],[314,312,126,303,-79,-279],[471,312,126,302,-78,-278],[628,312,125,302,-78,-278],[785,312,124,304,-75,-279],[942,312,122,304,-74,-278],[1099,312,114,303,-71,-278],[0,624,122,300,-72,-275],[157,624,122,298,-72,-273],[314,624,136,296,-67,-270],[471,624,116,294,-67,-270],[628,624,123,294,-66,-270],[785,624,153,294,-67,-269],[942,624,132,293,-66,-268],[1099,624,127,293,-65,-268],[0,936,128,295,-65,-271]],\"t\":[-1134,-1068,-1001,-934,-868,-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400,467],\"ri\":17,\"lefty\":false}],\"Brad Reckart\":[{\"id\":\"p09_C0121\",\"fr\":[[0,0,149,300,-94,-278],[160,0,148,299,-92,-275],[320,0,147,298,-91,-276],[480,0,147,298,-91,-275],[640,0,146,298,-90,-275],[800,0,146,298,-90,-275],[960,0,146,298,-90,-275],[1120,0,146,298,-90,-274],[0,332,146,298,-90,-276],[160,332,147,298,-92,-276],[320,332,144,298,-88,-275],[480,332,142,299,-85,-273],[640,332,150,297,-100,-272],[800,332,146,298,-97,-273],[960,332,144,300,-88,-277],[1120,332,136,307,-75,-283],[0,664,136,316,-66,-291],[160,664,140,320,-66,-293],[320,664,144,322,-66,-296],[480,664,149,322,-66,-297],[640,664,150,324,-66,-299],[800,664,147,326,-61,-298],[960,664,151,327,-61,-296],[1120,664,150,328,-56,-295],[0,996,156,328,-60,-295]],\"t\":[-1134,-1068,-1001,-934,-868,-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400,467],\"ri\":17,\"lefty\":false},{\"id\":\"p25_C0944\",\"fr\":[[0,0,116,316,-76,-292],[170,0,117,314,-77,-289],[340,0,118,312,-78,-288],[510,0,118,310,-78,-285],[680,0,120,308,-80,-284],[850,0,122,306,-81,-282],[1020,0,122,305,-81,-280],[1190,0,123,304,-82,-279],[0,342,124,303,-84,-279],[170,342,120,303,-79,-278],[340,342,119,302,-80,-278],[510,342,123,300,-82,-274],[680,342,138,296,-88,-271],[850,342,142,294,-86,-269],[1020,342,145,296,-79,-273],[1190,342,138,303,-70,-279],[0,684,135,310,-65,-284],[170,684,135,312,-60,-286],[340,684,134,313,-56,-285],[510,684,138,314,-55,-286],[680,684,143,314,-54,-287],[850,684,147,316,-52,-285],[1020,684,166,318,-53,-289],[1190,684,140,336,-50,-305],[0,1026,134,338,-49,-305]],\"t\":[-1134,-1068,-1001,-934,-868,-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400,467],\"ri\":17,\"lefty\":false}],\"Faron Fry\":[{\"id\":\"p31_C1194\",\"fr\":[[0,0,138,302,-66,-270],[164,0,144,300,-64,-270],[328,0,148,298,-63,-264],[492,0,152,293,-61,-262],[656,0,157,288,-60,-255],[820,0,159,284,-60,-251],[984,0,160,280,-58,-249],[1148,0,160,280,-58,-249],[0,360,157,282,-59,-248],[164,360,154,288,-57,-253],[328,360,150,298,-56,-270],[492,360,145,308,-57,-280],[656,360,141,321,-57,-288],[820,360,140,346,-57,-309],[984,360,139,342,-56,-305],[1148,360,130,356,-56,-321],[0,720,131,343,-52,-310],[164,720,132,342,-52,-309],[328,720,130,342,-53,-310],[492,720,124,342,-54,-303]],\"t\":[-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400,467],\"ri\":12,\"lefty\":false},{\"id\":\"p32_C1207\",\"fr\":[[0,0,106,298,-71,-273],[209,0,106,298,-73,-273],[418,0,114,298,-79,-275],[627,0,120,296,-82,-272],[836,0,136,294,-97,-268],[1045,0,142,290,-100,-268],[1254,0,142,287,-97,-264],[1463,0,123,284,-80,-261],[0,324,123,282,-85,-259],[209,324,162,279,-82,-257],[418,324,154,276,-80,-256],[627,324,205,274,-89,-248],[836,324,186,272,-91,-248],[1045,324,189,272,-89,-247],[1254,324,185,274,-90,-251],[1463,324,177,282,-91,-257],[0,648,192,290,-88,-265],[209,648,165,300,-94,-270],[418,648,172,308,-100,-279],[627,648,174,314,-99,-286],[836,648,172,318,-98,-289],[1045,648,169,320,-97,-293],[1254,648,171,320,-95,-288],[1463,648,170,318,-84,-280],[0,972,164,312,-71,-280]],\"t\":[-1134,-1068,-1001,-934,-868,-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400,467],\"ri\":17,\"lefty\":false}],\"Jeremy Fry\":[{\"id\":\"p48_C2622\",\"fr\":[[0,0,142,328,-87,-296],[246,0,141,328,-86,-296],[492,0,142,328,-86,-296],[738,0,142,330,-87,-298],[984,0,144,330,-86,-298],[1230,0,144,328,-88,-296],[1476,0,146,324,-90,-292],[1722,0,157,318,-88,-286],[0,365,178,313,-86,-282],[246,365,196,308,-86,-277],[492,365,201,306,-88,-275],[738,365,200,300,-94,-272],[984,365,210,300,-110,-268],[1230,365,208,299,-105,-268],[1476,365,242,302,-136,-268],[1722,365,232,306,-120,-272],[0,730,230,310,-110,-275],[246,730,203,314,-70,-276],[492,730,207,328,-69,-290],[738,730,202,325,-66,-287],[984,730,197,333,-64,-292],[1230,730,192,338,-62,-298],[1476,730,184,342,-59,-301],[1722,730,181,345,-54,-305],[0,1095,180,361,-58,-315]],\"t\":[-1134,-1068,-1001,-934,-868,-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400,467],\"ri\":17,\"lefty\":true}],\"Jerry Williams\":[{\"id\":\"p29_C1140\",\"fr\":[[0,0,232,304,-88,-262],[268,0,234,304,-88,-262],[536,0,166,304,-94,-263],[804,0,236,310,-71,-270],[1072,0,236,314,-82,-276],[1340,0,237,318,-84,-273],[1608,0,186,322,-95,-268],[1876,0,186,320,-88,-275],[0,377,194,320,-82,-274],[268,377,204,320,-79,-279],[536,377,208,320,-75,-278],[804,377,238,320,-72,-281],[1072,377,224,316,-67,-280],[1340,377,241,316,-74,-280],[1608,377,251,318,-78,-282],[1876,377,264,332,-84,-289],[0,754,236,348,-68,-311],[268,754,223,356,-60,-314],[536,754,222,359,-56,-323],[804,754,226,362,-59,-329],[1072,754,228,366,-61,-331],[1340,754,234,368,-65,-331],[1608,754,241,372,-70,-339],[1876,754,252,373,-76,-339],[0,1131,211,364,-76,-333]],\"t\":[-1134,-1068,-1001,-934,-868,-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400,467],\"ri\":17,\"lefty\":false},{\"id\":\"p36_C1396\",\"fr\":[[0,0,152,303,-88,-277],[189,0,152,304,-88,-272],[378,0,150,303,-91,-262],[567,0,149,296,-89,-270],[756,0,152,298,-93,-272],[945,0,156,294,-97,-268],[1134,0,155,292,-97,-268],[1323,0,152,290,-93,-263],[0,328,150,290,-88,-261],[189,328,148,289,-85,-259],[378,328,146,290,-84,-262],[567,328,145,290,-82,-259],[756,328,148,290,-84,-258],[945,328,144,291,-80,-261],[1134,328,142,293,-75,-263],[1323,328,140,300,-72,-270],[0,656,163,306,-93,-274],[189,656,180,310,-104,-276],[378,656,162,318,-84,-280],[567,656,158,323,-77,-286],[756,656,154,324,-70,-291],[945,656,172,323,-74,-290],[1134,656,185,321,-81,-291],[1323,656,183,315,-80,-287]],\"t\":[-1134,-1068,-1001,-934,-868,-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400],\"ri\":17,\"lefty\":false}],\"Kyle Center\":[{\"id\":\"p39_C1662\",\"fr\":[[0,0,144,290,-90,-265],[212,0,144,290,-90,-266],[424,0,144,290,-91,-266],[636,0,144,290,-91,-267],[848,0,144,290,-91,-266],[1060,0,145,291,-91,-267],[1272,0,144,290,-91,-267],[1484,0,144,290,-90,-267],[0,318,144,292,-91,-268],[212,318,144,291,-90,-268],[424,318,143,291,-89,-269],[636,318,142,290,-89,-269],[848,318,142,292,-89,-266],[1060,318,162,292,-87,-270],[1272,318,188,296,-84,-271],[1484,318,208,302,-91,-278],[0,636,186,306,-75,-280],[212,636,193,302,-74,-276],[424,636,196,301,-76,-277],[636,636,190,305,-73,-277],[848,636,190,311,-74,-280],[1060,636,192,313,-75,-281],[1272,636,195,314,-79,-282],[1484,636,206,314,-87,-286],[0,954,198,312,-96,-285]],\"t\":[-1134,-1068,-1001,-934,-868,-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400,467],\"ri\":17,\"lefty\":false}],\"Mason Farmer\":[{\"id\":\"p35_C1366\",\"fr\":[[0,0,158,326,-100,-287],[245,0,160,326,-103,-288],[490,0,162,326,-106,-287],[735,0,164,326,-109,-286],[980,0,168,326,-110,-286],[1225,0,171,326,-113,-286],[1470,0,176,327,-118,-286],[1715,0,182,324,-123,-284],[0,375,181,323,-122,-283],[245,375,167,322,-107,-278],[490,375,154,322,-96,-282],[735,375,156,322,-95,-281],[980,375,205,322,-97,-281],[1225,375,224,322,-99,-282],[1470,375,241,322,-102,-283],[1715,375,234,324,-103,-286],[0,750,228,325,-105,-287],[245,750,218,327,-115,-288],[490,750,197,332,-126,-292],[735,750,210,341,-147,-300],[980,750,216,350,-152,-308],[1225,750,213,357,-150,-317],[1470,750,202,363,-140,-324],[1715,750,184,368,-124,-330],[0,1125,162,371,-105,-334]],\"t\":[-1134,-1068,-1001,-934,-868,-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400,467],\"ri\":17,\"lefty\":false}],\"Travis Clark\":[{\"id\":\"p34_C1323\",\"fr\":[[0,0,182,307,-92,-277],[242,0,210,296,-94,-264],[484,0,206,292,-93,-260],[726,0,200,291,-92,-261],[968,0,204,294,-90,-262],[1210,0,215,298,-104,-265],[1452,0,238,308,-126,-278],[1694,0,212,299,-123,-270],[0,368,210,300,-120,-271],[242,368,202,294,-114,-264],[484,368,196,288,-103,-254],[726,368,193,278,-104,-246],[968,368,192,270,-105,-242],[1210,368,191,269,-104,-242],[1452,368,190,278,-102,-250],[1694,368,202,292,-100,-260],[0,736,203,308,-111,-277],[242,736,208,314,-118,-287],[484,736,188,321,-104,-292],[726,736,184,354,-101,-321],[968,736,182,364,-101,-329],[1210,736,194,364,-106,-328],[1452,736,203,338,-125,-307],[1694,736,202,340,-118,-308],[0,1104,184,312,-100,-282]],\"t\":[-1134,-1068,-1001,-934,-868,-801,-734,-667,-601,-534,-467,-400,-334,-267,-200,-133,-67,0,67,133,200,267,334,400,467],\"ri\":17,\"lefty\":false}]}"); try{ for(const n in window.__RP){ window.__RP[n]=window.__RP[n].filter(c=>c.id!=="p21_C0688"); if(!window.__RP[n].length) delete window.__RP[n]; } }catch(e){}   /* DW 2026-12-02: not Kyle Johnson's teal clip */
window.__RPREL={"p49_C2957":{"X":-0.9,"Y":2.05},"p09_C0121":{"X":-0.32,"Y":3.07},"p25_C0944":{"X":-0.34,"Y":2.9},"p27_C0970":{"X":-1.81,"Y":2.38},"p20_C0612":{"X":-2.46,"Y":2.46},"p43_C2230":{"X":1.62,"Y":1.22},"p18_C0547":{"X":-0.69,"Y":2.63},"p31_C1194":{"X":-0.56,"Y":3.26},"p32_C1207":{"X":-1.34,"Y":2.46},"p17_C0522":{"X":-0.65,"Y":1.53},"p33_C1227":{"X":-2.32,"Y":1.44},"p28_C0993":{"X":-1.69,"Y":2.71},"p37_C1408":{"X":-1.73,"Y":2.9},"p48_C2622":{"X":0.88,"Y":2.95},"p29_C1140":{"X":0.34,"Y":2.56},"p36_C1396":{"X":-1.39,"Y":2.58},"p39_C1662":{"X":-0.17,"Y":2.45},"p22_C0739":{"X":-0.53,"Y":2.23},"p10_C0157":{"X":-0.94,"Y":2.58},"p21_C0688":{"X":-1.91,"Y":2.44},"p44_C2237":{"X":-0.43,"Y":3.13},"p35_C1366":{"X":-1.7,"Y":1.9},"p38_C1465":{"X":-1.63,"Y":1.73},"p16_C0397":{"X":-1.4,"Y":1.25},"p26_C0959":{"X":-1.85,"Y":2.19},"p12_C0184":{"X":-1.63,"Y":2.67},"p30_C1165":{"X":-0.24,"Y":1.96},"p14_C0194":{"X":0.41,"Y":2.54},"p34_C1323":{"X":-1.68,"Y":2.09}}; try{ for(const n in window.__RP) for(const c of window.__RP[n]) if(window.__RPREL[c.id]) c.rel=window.__RPREL[c.id]; }catch(e){}   /* DW 2026-12-02: each pitcher's own release spot */
/* jfryrighty 2026-12-24 (DW): Jeremy Fry throws right-handed (ball in his right hand on film) but his clip was marked lefty, so the derby L-screen stood on the wrong side. He now stands 1.1 ft
   (65 sprite px) toward 3rd, release point included, so his pitch clears the screen on its normal side. */
try{ const c=((window.__RP||{})['Jeremy Fry']||[]).find(x=>x.id==='p48_C2622'); if(c && c.lefty){ c.lefty=false; for(const f of c.fr) f[4]-=65; c.rel={X:-0.22,Y:2.95}; } }catch(e){}
const RPX={ img:{}, loading:{}, next:null, last:{}, sel:(()=>{ try{ return JSON.parse(localStorage.getItem('sbPitchers')||'{}')||{}; }catch(e){ return {}; } })() };
window.__RPS=RPX;
function rpLoad(id){ if(RPX.img[id]||RPX.loading[id]) return; RPX.loading[id]=1;
  const go=()=>{ const gi=new Image(); gi.onload=()=>{ let c=gi; try{ if(NIGHT){ const cv=document.createElement('canvas'); cv.width=gi.width; cv.height=gi.height; const g=cv.getContext('2d'); g.filter='brightness(0.86) saturate(1.05)'; g.drawImage(gi,0,0); c=cv; } }catch(e){}   /* filmed in daylight: a touch darker under the lights */
      try{ c=liteImg(c,0.5); }catch(e){} if(c!==gi) c.src='rp:'+id+':'+c.width; RPX.img[id]=c; try{ window.__PITSRC[id]=null; }catch(e){} }; gi.src=window.__PITSRC[id]; };
  if(window.__PITSRC && window.__PITSRC[id]) return go();
  picScript((window.__PARKS_BASE||'')+'players/pitchers/'+id+(/^(mooch|purcell)/.test(id)?'.js?v=336':'.js?v=335'), ()=>!!(window.__PITSRC&&window.__PITSRC[id]), go, ()=>{ RPX.loading[id]=0; console.warn('pitcher picture missing: players/pitchers/'+id+'.js'); }); }
try{ if(window.__RP && window.__RP['Mitch Carriger']) window.__RP['Mitch Carriger']=window.__RP['Mitch Carriger'].filter(c=>c.id!=='p26_C0959'); }catch(e){}   /* carriger 2026-12-04: grey shirt only */
try{ const DROP={'p25_C0944':1,'p31_C1194':1,'p33_C1227':1,'p29_C1140':1,'p10_C0157':1}; for(const n in (window.__RP||{})){ const L=window.__RP[n]; if(!Array.isArray(L)) continue; const k=L.filter(c=>!DROP[c.id]); if(k.length && k.length<L.length) window.__RP[n]=k; } }catch(e){}   /* twomotions 2026-12-07 (DW picks) */
try{ if(window.__RP) delete window.__RP['Austyn Dawe']; }catch(e){}   /* DW 2026-12-16: Austyn Dawe off every pitcher list ("isn't pitching correctly"); still a hitter. A saved pick falls back to Travis Clark (rpName). */
try{ if(window.__RP) window.__RP["Josh Miron"]=[{"id":"miron","fr":[[0,0,177,305,-116,-278],[217,0,177,303,-116,-278],[434,0,175,301,-116,-275],[651,0,176,299,-115,-274],[868,0,180,294,-119,-269],[1085,0,193,289,-129,-264],[1302,0,207,283,-143,-257],[1519,0,213,276,-148,-251],[0,334,210,270,-145,-244],[217,334,202,270,-140,-245],[434,334,200,286,-138,-260],[651,334,182,307,-128,-276],[868,334,160,321,-113,-285],[1085,334,137,329,-102,-284],[1302,334,127,330,-93,-284]],"t":[-800,-733,-667,-600,-533,-467,-400,-333,-267,-200,-133,-67,0,67,133],"ri":12,"lefty":false,"rel":{"X":-1.65,"Y":4.51}}]; }catch(e){}   /* miron 2026-12-17 (DW): Josh "Too Hefty" Miron, built from DW's two videos (Runway green screen, his own uniform), release at chest height like his film; 2026-12-17 DW: drawn 0.7 ft to the 3rd-base side so his hand and the ball clear the derby L-screen; DW 12-17: rebuilt facing the batter from his behind-home-plate video (Runway rb1, then Runway upscale x1.5 + light sharpen: DW said blurry) */
try{ if(window.__RP){ window.__RP["Justin Mucciarelli"]=[{"id":"mooch","fr":[[0,0,154,297,-115,-292],[223,0,138,286,-111,-280],[446,0,138,281,-107,-276],[669,0,160,275,-107,-270],[892,0,191,260,-103,-254],[1115,0,214,247,-102,-242],[1338,0,208,246,-99,-241],[1561,0,184,254,-97,-249],[0,308,154,259,-90,-253],[223,308,148,262,-82,-257],[446,308,165,267,-82,-262],[669,308,184,283,-84,-278],[892,308,197,289,-85,-285],[1115,308,207,297,-84,-293],[1338,308,219,304,-80,-299]],"t":[-600,-533,-467,-400,-333,-267,-200,-133,-67,0,67,133,200,267,333],"ri":9,"lefty":false,"rel":{"X":-0.74,"Y":2.84},"hh":320},{"id":"mooch_back","fr":[[0,0,117,329,-77,-308],[206,0,127,327,-90,-306],[412,0,124,322,-94,-302],[618,0,107,315,-88,-294],[824,0,133,313,-89,-286],[1030,0,167,313,-99,-277],[1236,0,177,311,-105,-269],[1442,0,175,307,-109,-265],[0,360,166,306,-111,-264],[206,360,151,305,-113,-263],[412,360,137,303,-115,-261],[618,360,141,303,-118,-260],[824,360,167,298,-119,-256],[1030,360,193,291,-121,-248],[1236,360,202,284,-122,-241],[1442,360,196,283,-121,-241],[0,720,181,286,-122,-244],[206,720,147,290,-124,-248],[412,720,133,296,-127,-254],[618,720,134,304,-130,-262],[824,720,131,315,-129,-272],[1030,720,122,325,-119,-283],[1236,720,118,334,-118,-293],[1442,720,121,343,-123,-301],[0,1080,124,344,-126,-306],[206,1080,124,338,-131,-307],[412,1080,128,325,-137,-310],[618,1080,130,323,-143,-312],[824,1080,124,319,-142,-316],[1030,1080,113,324,-135,-318],[1236,1080,106,325,-129,-320],[1442,1080,105,356,-131,-351],[0,1440,106,333,-133,-328],[206,1440,106,326,-136,-321],[412,1440,106,324,-136,-319],[618,1440,114,320,-141,-316],[824,1440,121,327,-144,-322],[1030,1440,116,331,-142,-327],[1236,1440,113,333,-136,-331],[1442,1440,129,333,-140,-330],[0,1800,148,320,-150,-322],[206,1800,147,309,-157,-310],[412,1800,122,302,-151,-302],[618,1800,136,300,-164,-301],[824,1800,148,306,-177,-308],[1030,1800,147,316,-177,-318]],"t":[-2134,-2067,-2000,-1934,-1867,-1800,-1734,-1667,-1600,-1534,-1467,-1400,-1334,-1267,-1200,-1134,-1067,-1000,-934,-867,-800,-734,-667,-600,-534,-467,-400,-334,-267,-200,-134,-67,0,66,133,200,266,333,400,466,533,600,666,733,800,866],"ri":32,"lefty":false,"rel":{"X":-0.67,"Y":5.57},"trick":1,"hh":320},{"id":"mooch_knee","fr":[[0,0,166,234,-121,-240],[223,0,171,234,-126,-240],[446,0,183,234,-138,-239],[669,0,195,233,-150,-238],[892,0,198,233,-153,-239],[1115,0,187,230,-142,-237],[1338,0,191,227,-146,-235],[1561,0,196,225,-151,-231],[0,282,197,223,-152,-228],[223,282,194,223,-148,-228],[446,282,186,226,-141,-231],[669,282,180,232,-135,-237],[892,282,196,232,-151,-238],[1115,282,189,231,-144,-236],[1338,282,190,231,-145,-237],[1561,282,193,231,-148,-236],[0,564,199,232,-154,-237],[223,564,207,233,-162,-238],[446,564,216,237,-171,-243],[669,564,219,240,-174,-246],[892,564,219,241,-176,-247],[1115,564,217,240,-179,-245],[1338,564,212,237,-176,-242],[1561,564,199,234,-164,-238],[0,846,192,230,-155,-234],[223,846,193,224,-155,-228],[446,846,196,220,-151,-223],[669,846,190,220,-145,-224],[892,846,190,227,-147,-231],[1115,846,183,234,-139,-237],[1338,846,171,239,-128,-243],[1561,846,198,242,-160,-245],[0,1128,212,248,-174,-250],[223,1128,215,249,-179,-252],[446,1128,219,256,-184,-253],[669,1128,215,260,-180,-256],[892,1128,194,264,-159,-260],[1115,1128,184,269,-151,-265],[1338,1128,171,278,-151,-274]],"t":[-2000,-1933,-1867,-1800,-1733,-1667,-1600,-1533,-1467,-1400,-1333,-1267,-1200,-1133,-1067,-1000,-933,-867,-800,-733,-667,-600,-533,-467,-400,-333,-267,-200,-133,-67,0,67,133,200,267,333,400,467,533],"ri":30,"lefty":false,"rel":{"X":-1.68,"Y":2.82},"trick":1,"hh":320},{"id":"mooch_kid","fr":[[0,0,128,300,-108,-305],[284,0,136,302,-116,-307],[568,0,148,305,-122,-310],[852,0,173,309,-137,-313],[1136,0,203,311,-154,-316],[1420,0,228,316,-168,-320],[1704,0,250,324,-177,-328],[1988,0,265,337,-184,-341],[0,350,273,343,-191,-350],[284,350,279,346,-196,-352],[568,350,280,346,-198,-349],[852,350,278,339,-198,-342],[1136,350,274,331,-197,-333],[1420,350,272,327,-197,-330],[1704,350,271,328,-198,-330],[1988,350,273,330,-200,-333],[0,700,265,333,-200,-337],[284,700,263,338,-199,-340],[568,700,261,339,-197,-343],[852,700,242,336,-183,-341],[1136,700,193,334,-153,-338],[1420,700,146,333,-143,-338],[1704,700,116,332,-133,-337],[1988,700,111,332,-128,-337],[0,1050,111,332,-126,-337],[284,1050,113,331,-127,-336],[568,1050,115,330,-128,-335],[852,1050,115,328,-128,-332],[1136,1050,113,322,-127,-328],[1420,1050,111,314,-126,-320],[1704,1050,110,306,-125,-311],[1988,1050,111,301,-124,-305],[0,1400,111,296,-123,-301],[284,1400,112,295,-121,-300],[568,1400,113,293,-119,-299],[852,1400,142,292,-118,-298],[1136,1400,164,291,-118,-296],[1420,1400,177,290,-123,-295],[1704,1400,175,293,-119,-298],[1988,1400,162,302,-109,-307],[0,1750,147,310,-97,-314],[284,1750,138,320,-91,-324],[568,1750,132,328,-80,-332],[852,1750,158,335,-76,-339],[1136,1750,185,327,-83,-330],[1420,1750,184,317,-80,-320],[1704,1750,187,310,-80,-315],[1988,1750,203,308,-74,-314],[0,2100,198,306,-49,-314]],"t":[-2733,-2667,-2600,-2533,-2467,-2400,-2333,-2267,-2200,-2133,-2067,-2000,-1933,-1867,-1800,-1733,-1667,-1600,-1533,-1467,-1400,-1333,-1267,-1200,-1133,-1067,-1000,-933,-867,-800,-733,-667,-600,-533,-467,-400,-333,-267,-200,-133,-67,0,67,133,200,267,333,400,467],"ri":41,"lefty":false,"rel":{"X":-0.72,"Y":3.4},"trick":1,"hh":320}]; window.__RP["Andy Purcell"]=[{"id":"purcell","fr":[[0,0,152,308,-114,-300],[194,0,152,308,-114,-300],[388,0,153,308,-114,-300],[582,0,153,308,-114,-299],[776,0,153,308,-115,-299],[970,0,154,308,-116,-299],[1164,0,156,307,-118,-299],[1358,0,159,307,-121,-299],[0,321,162,307,-124,-298],[194,321,164,305,-126,-296],[388,321,161,302,-123,-294],[582,321,155,301,-118,-292],[776,321,134,299,-97,-290],[970,321,146,298,-100,-289],[1164,321,147,298,-102,-289],[1358,321,137,301,-102,-291],[0,642,135,306,-102,-296],[194,642,181,308,-149,-298],[388,642,190,309,-160,-299],[582,642,185,312,-160,-302],[776,642,174,316,-152,-306],[970,642,160,317,-137,-307],[1164,642,148,317,-125,-307],[1358,642,144,315,-123,-305],[0,963,159,314,-137,-303],[194,963,181,314,-156,-304]],"t":[-1201,-1135,-1068,-1001,-935,-868,-801,-734,-668,-601,-534,-467,-401,-334,-267,-200,-134,-67,0,66,133,200,267,333,400,467],"ri":18,"lefty":false,"rel":{"X":-2.25,"Y":2.3},"hh":326}]; } }catch(e){}   /* mooch 2026-12-23 (DW): Justin "Mooch" Mucciarelli and Andy Purcell in the Dan Smith uniform, built from DW's own videos. trick:1 = trick pitch (back turned, from his knees, Karate Kid pose), one in every 20 pitches; hh = his standing height in the picture, so a kneeling clip is not blown up to full height */
function rpName(t){ const n=t && RPX.sel[t.name]; return n && window.__RP[n] ? n : (window.__RP['Travis Clark'] ? 'Travis Clark' : ''); }   /* permission 2026-12-12: no pick = Travis Clark */
function rpWarm(){ try{ for(const t of TEAMS.slice(0,2)){ const n=rpName(t); if(n) for(const c of window.__RP[n]) rpLoad(c.id); } }catch(e){} }
function rpPick(){ const t=fldTeam(), n=rpName(t); if(!n) return null; const ok=window.__RP[n].filter(c=>RPX.img[c.id]); rpWarm(); if(!ok.length) return null;
  const k=rpNextTrick(t,ok), c=k||ok[Math.floor(Math.random()*ok.length)]; if(k && RPX.trk) RPX.trk.n++; RPX.last[t.name]=c; return c; }
/* mooch 2026-12-23: a pitcher with trick pitches throws one in every 20 pitches (DW), at a random spot in the 20 and a random one of his tricks. The next delivery is known while he waits, so he
   is already in its first pose (kneeling, for one) when the pitch starts. When everyone gets the same pitches (online derby, Daily Challenge) it comes from the shared pitch list, so every
   computer shows the same trick on the same pitch. It never uses Math.random during the pitch itself: that would shift the shared pitch. */
const TRICK_EVERY=20;
function rpNextTrick(t,ok){ const tr=ok.filter(c=>c.trick), rg=ok.filter(c=>!c.trick); if(!tr.length || !rg.length) return null;
  const sh=window.__dbNextPitch?window.__dbNextPitch():null; if(sh){ if(sh.warm) return rg[0]; const R=window.__rpMul((sh.s^Math.imul(Math.floor(sh.k/TRICK_EVERY)+1,0x9e3779b1))|0), at=Math.floor(R()*TRICK_EVERY);
    return sh.k%TRICK_EVERY===at ? tr[Math.floor(R()*tr.length)] : rg[0]; }
  if(!RPX.trk || RPX.trk.n>=TRICK_EVERY) RPX.trk={n:0, at:Math.floor(Math.random()*TRICK_EVERY), c:tr[Math.floor(Math.random()*tr.length)]};
  return RPX.trk.n===RPX.trk.at ? (ok.includes(RPX.trk.c)?RPX.trk.c:tr[0]) : rg[0]; }
function rpIdle(){ const t=fldTeam(), n=rpName(t); if(!n) return null; { const ok=window.__RP[n].filter(c=>RPX.img[c.id]), k=ok.length?rpNextTrick(t,ok):null; if(k) return k; } let c=RPX.last[t.name]; if(!c || !window.__RP[n].includes(c)) c=window.__RP[n].find(x=>RPX.img[x.id]); return c && RPX.img[c.id] ? c : null; }
function rpTimeline(c, nFakes){ if(c && c.trick) nFakes=0;   /* his own delivery at film speed; fakes = a short start of the motion and back */
  const S0=((window.__derbyOn||window.__bpOn) && c && c.id==='p34_C1323')?12:0;   /* clarkpump 2026-12-10: skip Clark's filmed double pump in the derby/BP */
  const tl=[]; tl.push([S0, (window.__derbyOn||window.__bpOn)?100:250+Math.random()*350]);
  for(let k=0;k<nFakes;k++){ const depth=2+Math.floor(Math.random()*2);
    for(let f=1; f<=depth; f++) tl.push([f, 75]); tl.push([depth, 120]); for(let f=depth-1; f>=0; f--) tl.push([f, 75]); tl.push([0, 350+Math.random()*550]); }
  let releaseAt=0; for(const [,ms] of tl) releaseAt+=ms;
  for(let i=S0;i<c.fr.length-1;i++){ const ms=Math.max(20,c.t[i+1]-c.t[i]); tl.push([i, ms]); if(i<c.ri) releaseAt+=ms; }
  return {tl, releaseAt}; }
window.rpPitcherFor=function(t){ const n=rpName(t); if(!n) return null; for(const T of TEAMS.concat([{all:window.__GUESTS||[]}])){ const p=(T.all||T.lineup||[]).find(x=>x.name===n); if(p && p.abil) return p; } return null; };
function buildTimeline(nFakes){
  const tl=[]; // [frame, ms]
  tl.push([0, (window.__derbyOn||window.__bpOn)?100:250+Math.random()*350]);
  for(let k=0;k<nFakes;k++){
    const depth = 2+Math.floor(Math.random()*2);              // how far into the motion he goes before pulling back
    for(let f=1; f<=depth; f++) tl.push([f, PITCH_FRAME_MS]);
    tl.push([depth, 120]);
    for(let f=depth-1; f>=0; f--) tl.push([f, PITCH_FRAME_MS]);
    tl.push([0, 350+Math.random()*550]);                      // reset and hold before the next look
  }
  // The real pitch: DW 2026-11-16, frames 1-7 of the sheet read as quick fakes, so the delivery goes from his set (frame 8) straight into the throw.
  let releaseAt=0; for(const [,ms] of tl) releaseAt+=ms;
  tl.push([DELIVERY_FROM, 160]); releaseAt+=160;
  for(let f=DELIVERY_FROM+1; f<=13; f++){ tl.push([f, PITCH_FRAME_MS]); if(f<RELEASE_FRAME) releaseAt+=PITCH_FRAME_MS; } // ball leaves the hand going into frame 13
  return {tl, releaseAt};
}
/* DW (smoothness): the players are video cut-outs at 11-15 pictures a second. Cross-fade each picture into the next so the motion
   flows at the screen's frame rate. 'lighter' on a scratch canvas adds the two weighted pictures so the body stays fully solid. */
const BLEND={c:null}; const BLEND_ON=false;   // tried 2026-11-16: cross-fading shows two ghost bats, so it stays off; the stutter was the frame rate
function drawBlend(A, B, a){   // A,B: [img, sx,sy,sw,sh, dx,dy,dw,dh]
  ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';   /* sharpdraw 2026-12-04: best filter when players are drawn smaller than their pictures */
  if(!BLEND_ON || !B || a<0.04){ ctx.drawImage(...A); return; } if(a>0.96){ ctx.drawImage(...B); return; }
  const x0=Math.floor(Math.min(A[5],B[5])), y0=Math.floor(Math.min(A[6],B[6])), x1=Math.ceil(Math.max(A[5]+A[7],B[5]+B[7])), y1=Math.ceil(Math.max(A[6]+A[8],B[6]+B[8]));
  const w=x1-x0, h=y1-y0; if(w<=0||h<=0) return;
  if(!BLEND.c) BLEND.c=document.createElement('canvas'); const c=BLEND.c; if(c.width<w) c.width=w; if(c.height<h) c.height=h;
  const g=c.getContext('2d'); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.clearRect(0,0,w,h);
  g.globalCompositeOperation='lighter';
  g.globalAlpha=1-a; g.drawImage(A[0],A[1],A[2],A[3],A[4],A[5]-x0,A[6]-y0,A[7],A[8]);
  g.globalAlpha=a;   g.drawImage(B[0],B[1],B[2],B[3],B[4],B[5]-x0,B[6]-y0,B[7],B[8]);
  ctx.drawImage(c,0,0,w,h,x0,y0,w,h); }
function pitcherBlendAt(now){ // the current pitcher picture, the next one, and how far along
  if(!pitcherAnim) return {f:0}; let t=now-pitcherAnim.start; if(t<0) return {f:0};
  const tl=pitcherAnim.timeline;
  for(let i=0;i<tl.length;i++){ const [f,ms]=tl[i]; if(t<ms){ const nf=i+1<tl.length?tl[i+1][0]:f; return Math.abs(nf-f)===1 ? {f, nf, a:t/ms} : {f}; } t-=ms; }
  return {f:pitcherFrameAt(now)}; }
function pitcherFrameAt(now){
  if(!pitcherAnim) return 0;
  let t=now-pitcherAnim.start; if(t<0) return 0;
  for(const [f,ms] of pitcherAnim.timeline){ if(t<ms) return f; t-=ms; }
  if(!ball && !S.pitchInFlight){ pitcherAnim=null; return 0; }
  return pitcherAnim.clip ? pitcherAnim.clip.fr.length-1 : 13;
}
let batterMode = 'stance', batterT0 = performance.now(), batterSwingStart = 0;
let ball = null;                                    // in-flight ball {t0, T, ...}

/* when a preload hitter starts his leg lift: at film speed his bat then meets the ball at the front of the plate */
function preStart(P){ const F=ball.flight||{}; return ball.t0+(F.tFront||F.T||2)*1000-(P.contact-P.from)*1000/P.fps; }
function batterCell(now){
  if(batterMode==='swing'){
    const e = now-batterSwingStart;                     // DW: much less preswing. The leg lift (frames 9-18) flashes by in 0.15 s, then the swing plays at the video's 15 fps
    const P = SPR[HITTER.sheet];
    const LM=P.load||LOAD_MS, CT=SWING_CONTACT_MS, cf=P.contact||0;
    const kf = P.preload ? (e<CT ? (P.__k0||0)+e/CT*((cf-P.from)-(P.__k0||0)) : (cf-P.from)+(e-CT)/(1000/P.fps))   /* DW 2026-12-21 (Hendo): load already done slowly while the pitch came in; swing goes from there to contact */
            : P.load ? (e<LM ? e/LM*(P.real-P.from) : e<CT ? (P.real-P.from)+(e-LM)/(CT-LM)*(cf-P.real) : (cf-P.from)+(e-CT)/(1000/P.fps))
                      : (e<LOAD_MS ? e/LOAD_MS*(P.real-P.from) : (P.real-P.from)+(e-LOAD_MS)/(1000/(P.fps||15))), k=Math.floor(kf);   /* DW 2026-11-30: Runway swings stride only after the key */
    const idx = Math.min(P.n-1, P.from + k);
    if(k < P.n-P.from+12*((P.fps||15)/15)){ const c=sprCell(idx); if(e>=(P.load||LOAD_MS) && idx<P.n-1){ c.nx=sprCell(idx+1); c.a=kf-k; } return c; }
    batterMode='stance'; batterT0=now;
  }
  /* DW 2026-12-21 (Hendo): stand still with only a slow, small bat move before the pitch (frames 0-1, feet planted). As the ball comes in he lifts his leg ONCE (preStart), up to frame `hold`; with no swing he settles back. */
  { const P0=SPR[HITTER.sheet];
    if(P0 && P0.preload){ let g=0;
      if(ball && !ball.done && !ball.hit && now>=ball.t0){ const T=((ball.flight&&ball.flight.T)||2)*1000;
        g=P0.waggle ? Math.max(0,Math.min(1,(now-ball.t0-T*.42)/Math.max(500,T*.42)))
          : Math.min(P0.hold-P0.from,Math.max(0,now-preStart(P0))*P0.fps/1000)/(P0.real-P0.from);   /* DW 2026-12-23 (Hendo, Wild Bill): the leg lift waits for the ball and runs at film speed, so a well-timed key flows straight into the swing (it used to finish early and freeze) */
        P0.__plK=g; P0.__plT=now; }
      else if(P0.__plK>0){ g=P0.__plK*(1-(now-P0.__plT)/500); if(g<=0){ g=0; P0.__plK=0; batterT0=now; if(P0.waggle){ const n1=(P0.idle.length-1)/2, x0=(P0.__x0||0); batterT0=now-Math.asin(Math.max(-1,Math.min(1,x0/n1-1)))/Math.PI*(P0.idleMs||1600); } } }
      P0.__g=g;
      if(g>0){ const kb=P0.waggle?(P0.__x0||0):0, kf=kb+g*(P0.real-P0.from-kb), k=Math.floor(kf), c=sprCell(P0.from+k); if(P0.from+k+1<=P0.real){ c.nx=sprCell(P0.from+k+1); c.a=kf-k; } return c; }
      const per=P0.idleMs||1600, ph=((now-batterT0)%(2*per))/per, u=ph<1?ph:2-ph;   /* slow bat sway, feet still (DW 12-21) */
      if(P0.idle){ const L=P0.idle, am=(!P0.waggle && ball && !ball.done && !ball.hit)?Math.max(0,Math.min(1,(preStart(P0)-now)/400)):1,   /* the sway eases to the middle just before the leg lift, so nothing jumps */
        x=(L.length-1)/2*(1+am*Math.sin(2*Math.PI*(now-batterT0)/(2*per))), j=Math.min(L.length-2,Math.floor(x)), c=sprCell(L[j]); P0.__x0=x; c.nx=sprCell(L[j+1]); c.a=x-j; return c; }
      const c=sprCell(0); c.nx=sprCell(1); c.a=u; return c; } }
  // stance waggle: ping-pong through the frames before his leg lift at the video's 15 fps
  const m = SPR[HITTER.sheet].stance, nf = Math.max(0,(now-batterT0)/(1000/(SPR[HITTER.sheet].sfps||SPR[HITTER.sheet].fps||15))) % (2*m), n=Math.floor(nf);   /* DW 2026-11-30: a slow bat wiggle */
  const i0 = n<=m ? n : 2*m-n, i1 = (n+1)<=m ? n+1 : 2*m-(n+1), c=sprCell(i0);
  if(i1>=0 && i1!==i0){ c.nx=sprCell(i1); c.a=nf-n; } return c;
}
function startSwing(){ try{ const P0=SPR[HITTER.sheet]; if(P0&&P0.preload){ { const kb=P0.waggle?(P0.__x0||0):0; P0.__k0=kb+(P0.__g||0)*(P0.real-P0.from-kb); } P0.__plK=0; P0.__g=0; } }catch(e){} batterMode='swing'; batterSwingStart=performance.now(); }
/* Keypad 0 starts his swing. DW 2026-11-16: the full 1.0 s load took too long, so the leg lift is sped up and the bat reaches the hitting zone about 0.3 s after the key. */
const SWING_FROM = 9, SWING_REAL = 21, LOAD_MS = 100;   // DW 2026-11-16 (2nd cut): leg lift in 0.1 s, bat in the zone ~0.3 s after the key
/* DW 2026-11-16: hitter picker. #2 is the lefty from C0766, #4 the righty from C0767; each can be mirrored into the other box.
   Everything is drawn in the lefty box first; a righty is then mirrored across the plate into the other box. */
const HITTERS = { walshR:{sheet:'walsh', hand:-1}, walshL:{sheet:'walsh', hand:1}, fcwR:{sheet:'fcw', hand:-1}, fcwL:{sheet:'fcw', hand:1}, rainerR:{sheet:'rainer', hand:-1}, rainerL:{sheet:'rainer', hand:1}, gregR:{sheet:'greg', hand:-1}, gregL:{sheet:'greg', hand:1}, farmerR:{sheet:'farmer', hand:-1}, farmerL:{sheet:'farmer', hand:1}, guillenR:{sheet:'guillen', hand:-1}, guillenL:{sheet:'guillen', hand:1}, harrisR:{sheet:'harris', hand:-1}, harrisL:{sheet:'harris', hand:1}, herrenR:{sheet:'herren', hand:-1}, herrenL:{sheet:'herren', hand:1}, jwilliamsR:{sheet:'jwilliams', hand:-1}, jwilliamsL:{sheet:'jwilliams', hand:1}, valenciaR:{sheet:'valencia', hand:-1}, valenciaL:{sheet:'valencia', hand:1}, nevosoR:{sheet:'nevoso', hand:-1}, nevosoL:{sheet:'nevoso', hand:1}, jerryR:{sheet:'jerry', hand:-1}, jerryL:{sheet:'jerry', hand:1}, honeycuttR:{sheet:'honeycutt', hand:-1}, honeycuttL:{sheet:'honeycutt', hand:1}, collinsR:{sheet:'collins', hand:-1}, collinsL:{sheet:'collins', hand:1}, rscottR:{sheet:'rscott', hand:-1}, rscottL:{sheet:'rscott', hand:1}, dickensR:{sheet:'dickens', hand:-1}, dickensL:{sheet:'dickens', hand:1}, anninosR:{sheet:'anninos', hand:-1}, anninosL:{sheet:'anninos', hand:1}, streetsR:{sheet:'streets', hand:-1}, streetsL:{sheet:'streets', hand:1}, branchR:{sheet:'branch', hand:-1}, branchL:{sheet:'branch', hand:1}, wolfR:{sheet:'wolf', hand:-1}, wolfL:{sheet:'wolf', hand:1}, campbellR:{sheet:'campbell', hand:-1}, campbellL:{sheet:'campbell', hand:1}, rileyR:{sheet:'riley', hand:-1}, rileyL:{sheet:'riley', hand:1}, vanderhoofR:{sheet:'vanderhoof', hand:-1}, vanderhoofL:{sheet:'vanderhoof', hand:1}, daweR:{sheet:'dawe', hand:-1}, daweL:{sheet:'dawe', hand:1}, ffryR:{sheet:'ffry', hand:-1}, ffryL:{sheet:'ffry', hand:1}, bennettR:{sheet:'bennett', hand:-1}, bennettL:{sheet:'bennett', hand:1}, arlisR:{sheet:'arlis', hand:-1}, arlisL:{sheet:'arlis', hand:1}, storeyR:{sheet:'storey', hand:-1}, storeyL:{sheet:'storey', hand:1}, acevedoR:{sheet:'acevedo', hand:-1}, acevedoL:{sheet:'acevedo', hand:1}, jfryR:{sheet:'jfry', hand:-1}, jfryL:{sheet:'jfry', hand:1}, harveyR:{sheet:'harvey', hand:-1}, harveyL:{sheet:'harvey', hand:1}, ervineR:{sheet:'ervine', hand:-1}, ervineL:{sheet:'ervine', hand:1}, jmillerR:{sheet:'jmiller', hand:-1}, jmillerL:{sheet:'jmiller', hand:1}, yoderR:{sheet:'yoder', hand:-1}, yoderL:{sheet:'yoder', hand:1}, capparelliR:{sheet:'capparelli', hand:-1}, capparelliL:{sheet:'capparelli', hand:1}, radichR:{sheet:'radich', hand:-1}, radichL:{sheet:'radich', hand:1}, ericksonR:{sheet:'erickson', hand:-1}, ericksonL:{sheet:'erickson', hand:1}, abrigoR:{sheet:'abrigo', hand:-1}, abrigoL:{sheet:'abrigo', hand:1}, marshburnR:{sheet:'marshburn', hand:-1}, marshburnL:{sheet:'marshburn', hand:1}, centerR:{sheet:'center', hand:-1}, centerL:{sheet:'center', hand:1}, matusikR:{sheet:'matusik', hand:-1}, matusikL:{sheet:'matusik', hand:1}, mackR:{sheet:'mack', hand:-1}, mackL:{sheet:'mack', hand:1}, reckartR:{sheet:'reckart', hand:-1}, reckartL:{sheet:'reckart', hand:1}, yatesR:{sheet:'yates', hand:-1}, yatesL:{sheet:'yates', hand:1}, ewilliamsR:{sheet:'ewilliams', hand:-1}, ewilliamsL:{sheet:'ewilliams', hand:1}, pearsonR:{sheet:'pearson', hand:-1}, pearsonL:{sheet:'pearson', hand:1}, bjonesR:{sheet:'bjones', hand:-1}, bjonesL:{sheet:'bjones', hand:1}, slewisR:{sheet:'slewis', hand:-1}, slewisL:{sheet:'slewis', hand:1}, briggsR:{sheet:'briggs', hand:-1}, briggsL:{sheet:'briggs', hand:1}, barnesR:{sheet:'barnes', hand:-1}, barnesL:{sheet:'barnes', hand:1}, acollinsR:{sheet:'acollins', hand:-1}, acollinsL:{sheet:'acollins', hand:1}, clarkR:{sheet:'clark', hand:-1}, clarkL:{sheet:'clark', hand:1}, caytonR:{sheet:'cayton', hand:-1}, caytonL:{sheet:'cayton', hand:1}, matteR:{sheet:'matte', hand:-1}, matteL:{sheet:'matte', hand:1}, latimoreR:{sheet:'latimore', hand:-1}, latimoreL:{sheet:'latimore', hand:1}, andrewsR:{sheet:'andrews', hand:-1}, andrewsL:{sheet:'andrews', hand:1}, dezernR:{sheet:'dezern', hand:-1}, dezernL:{sheet:'dezern', hand:1}, wikR:{sheet:'wik', hand:-1}, wikL:{sheet:'wik', hand:1}, macenkoR:{sheet:'macenko', hand:-1}, macenkoL:{sheet:'macenko', hand:1}, helmerR:{sheet:'helmer', hand:-1}, helmerL:{sheet:'helmer', hand:1}, irvineR:{sheet:'irvine', hand:-1}, irvineL:{sheet:'irvine', hand:1}, canthonyR:{sheet:'canthony', hand:-1}, canthonyL:{sheet:'canthony', hand:1}, sdavisR:{sheet:'sdavis', hand:-1}, sdavisL:{sheet:'sdavis', hand:1}, hendoR:{sheet:'hendo', hand:-1}, hendoL:{sheet:'hendo', hand:1}, bpearsonR:{sheet:'bpearson', hand:-1}, bpearsonL:{sheet:'bpearson', hand:1}, ccampbellR:{sheet:'ccampbell', hand:-1}, ccampbellL:{sheet:'ccampbell', hand:1}, tavarezR:{sheet:'tavarez', hand:-1}, tavarezL:{sheet:'tavarez', hand:1}, tuckerR:{sheet:'tucker', hand:-1}, tuckerL:{sheet:'tucker', hand:1}, celestineR:{sheet:'celestine', hand:-1}, celestineL:{sheet:'celestine', hand:1}, seiseR:{sheet:'seise', hand:-1}, seiseL:{sheet:'seise', hand:1}, martelR:{sheet:'martel', hand:-1}, martelL:{sheet:'martel', hand:1}, cardwellR:{sheet:'cardwell', hand:-1}, cardwellL:{sheet:'cardwell', hand:1}, chabutR:{sheet:'chabut', hand:-1}, chabutL:{sheet:'chabut', hand:1}, fyffeR:{sheet:'fyffe', hand:-1}, fyffeL:{sheet:'fyffe', hand:1}, hartlingR:{sheet:'hartling', hand:-1}, hartlingL:{sheet:'hartling', hand:1}, penaR:{sheet:'pena', hand:-1}, penaL:{sheet:'pena', hand:1}, popatakR:{sheet:'popatak', hand:-1}, popatakL:{sheet:'popatak', hand:1}, ramosR:{sheet:'ramos', hand:-1}, ramosL:{sheet:'ramos', hand:1}, robinsonR:{sheet:'robinson', hand:-1}, robinsonL:{sheet:'robinson', hand:1}, scogginsR:{sheet:'scoggins', hand:-1}, scogginsL:{sheet:'scoggins', hand:1}, carterR:{sheet:'carter', hand:-1}, carterL:{sheet:'carter', hand:1}, dayR:{sheet:'day', hand:-1}, dayL:{sheet:'day', hand:1}, greinertR:{sheet:'greinert', hand:-1}, greinertL:{sheet:'greinert', hand:1}, kashnerR:{sheet:'kashner', hand:-1}, kashnerL:{sheet:'kashner', hand:1}, lindsayR:{sheet:'lindsay', hand:-1}, lindsayL:{sheet:'lindsay', hand:1}, marableR:{sheet:'marable', hand:-1}, marableL:{sheet:'marable', hand:1}, ottrandoR:{sheet:'ottrando', hand:-1}, ottrandoL:{sheet:'ottrando', hand:1}, zachmannR:{sheet:'zachmann', hand:-1}, zachmannL:{sheet:'zachmann', hand:1}, alstonR:{sheet:'alston', hand:-1}, alstonL:{sheet:'alston', hand:1}, cheathamR:{sheet:'cheatham', hand:-1}, cheathamL:{sheet:'cheatham', hand:1}, weselohR:{sheet:'weseloh', hand:-1}, weselohL:{sheet:'weseloh', hand:1}, levesqueR:{sheet:'levesque', hand:-1}, levesqueL:{sheet:'levesque', hand:1}, muellerR:{sheet:'mueller', hand:-1}, muellerL:{sheet:'mueller', hand:1}, kaminskiR:{sheet:'kaminski', hand:-1}, kaminskiL:{sheet:'kaminski', hand:1}, churchillR:{sheet:'churchill', hand:-1}, churchillL:{sheet:'churchill', hand:1}, fiskR:{sheet:'fisk', hand:-1}, fiskL:{sheet:'fisk', hand:1}, worlowR:{sheet:'worlow', hand:-1}, worlowL:{sheet:'worlow', hand:1}, slickerR:{sheet:'slicker', hand:-1}, slickerL:{sheet:'slicker', hand:1}, carucciR:{sheet:'carucci', hand:-1}, carucciL:{sheet:'carucci', hand:1}, mcgrayR:{sheet:'mcgray', hand:-1}, mcgrayL:{sheet:'mcgray', hand:1}, bolandR:{sheet:'boland', hand:-1}, bolandL:{sheet:'boland', hand:1}, kirkwoodR:{sheet:'kirkwood', hand:-1}, kirkwoodL:{sheet:'kirkwood', hand:1}, cyoderR:{sheet:'cyoder', hand:-1}, cyoderL:{sheet:'cyoder', hand:1}, hendricksonR:{sheet:'hendrickson', hand:-1}, hendricksonL:{sheet:'hendrickson', hand:1}, kpflR:{sheet:'kpfl', hand:-1}, kpflL:{sheet:'kpfl', hand:1}, ramirezR:{sheet:'ramirez', hand:-1}, ramirezL:{sheet:'ramirez', hand:1}, cowlesR:{sheet:'cowles', hand:-1}, cowlesL:{sheet:'cowles', hand:1}, kampferR:{sheet:'kampfer', hand:-1}, kampferL:{sheet:'kampfer', hand:1}, kmillerR:{sheet:'kmiller', hand:-1}, kmillerL:{sheet:'kmiller', hand:1}, tlambrightR:{sheet:'tlambright', hand:-1}, tlambrightL:{sheet:'tlambright', hand:1}, baumR:{sheet:'baum', hand:-1}, baumL:{sheet:'baum', hand:1}, hathawayR:{sheet:'hathaway', hand:-1}, hathawayL:{sheet:'hathaway', hand:1}, castilloR:{sheet:'castillo', hand:-1}, castilloL:{sheet:'castillo', hand:1}, sterryR:{sheet:'sterry', hand:-1}, sterryL:{sheet:'sterry', hand:1}, oliveraR:{sheet:'olivera', hand:-1}, oliveraL:{sheet:'olivera', hand:1}, usseryR:{sheet:'ussery', hand:-1}, usseryL:{sheet:'ussery', hand:1}, dyoderR:{sheet:'dyoder', hand:-1}, dyoderL:{sheet:'dyoder', hand:1}, jwL:{sheet:'jw', hand:1}, jwR:{sheet:'jw', hand:-1}, gcR:{sheet:'gc', hand:-1}, gcL:{sheet:'gc', hand:1}, b2L:{sheet:'b2', hand:1}, b2R:{sheet:'b2', hand:-1}, b4R:{sheet:'b4', hand:-1}, b4L:{sheet:'b4', hand:1} };
let HITTER = HITTERS.b2L;
function HAND(){ return HITTER.hand; }   // +1 lefty, -1 righty
window.__GREG={src:null, meta:[[0, 0, 212, 852, -89, -848], [214, 0, 208, 853, -89, -848], [424, 0, 208, 853, -90, -848], [634, 0, 208, 853, -90, -848], [844, 0, 209, 853, -91, -848], [1055, 0, 209, 853, -91, -848], [1266, 0, 210, 853, -91, -848], [1478, 0, 210, 853, -91, -848], [1690, 0, 214, 853, -91, -848], [1906, 0, 222, 853, -91, -848], [2130, 0, 223, 853, -91, -848], [2355, 0, 222, 854, -91, -848], [2579, 0, 223, 849, -91, -843], [2804, 0, 222, 840, -90, -835], [3028, 0, 213, 834, -89, -828], [3243, 0, 221, 815, -96, -809], [3466, 0, 246, 807, -121, -801], [3714, 0, 272, 787, -144, -781], [0, 856, 290, 765, -163, -759], [292, 856, 302, 743, -176, -739], [596, 856, 314, 723, -187, -719], [912, 856, 336, 718, -195, -714], [1250, 856, 339, 718, -197, -713], [1591, 856, 338, 718, -194, -713], [1931, 856, 333, 717, -188, -712], [2266, 856, 317, 716, -172, -711], [2585, 856, 296, 742, -149, -728], [2883, 856, 263, 754, -119, -747], [3148, 856, 238, 767, -83, -760], [3388, 856, 249, 783, -85, -777], [3639, 856, 247, 791, -86, -788], [0, 1649, 246, 798, -86, -793], [248, 1649, 254, 801, -87, -796], [504, 1649, 256, 805, -87, -802], [762, 1649, 257, 811, -87, -807], [1021, 1649, 257, 821, -86, -819], [1280, 1649, 253, 826, -87, -828], [1535, 1649, 243, 833, -83, -835], [1780, 1649, 242, 819, -80, -815], [2024, 1649, 264, 783, -99, -780], [2290, 1649, 319, 720, -148, -718], [2611, 1649, 339, 673, -138, -674], [2952, 1649, 288, 674, -84, -678], [3242, 1649, 438, 673, -83, -684], [3682, 1649, 264, 656, -91, -690], [0, 2484, 284, 656, -99, -696], [286, 2484, 264, 665, -108, -704], [552, 2484, 468, 644, -310, -707], [1022, 2484, 614, 665, -456, -712], [1638, 2484, 674, 672, -516, -716], [2314, 2484, 649, 672, -492, -721], [2965, 2484, 566, 672, -411, -726], [3533, 2484, 416, 678, -269, -732], [0, 3164, 321, 682, -170, -737], [323, 3164, 258, 685, -127, -741], [583, 3164, 241, 686, -86, -742], [826, 3164, 298, 689, -54, -742], [1126, 3164, 506, 814, -58, -867], [1634, 3164, 174, 690, -62, -742], [1810, 3164, 179, 689, -67, -742], [1991, 3164, 185, 689, -72, -742], [2178, 3164, 193, 686, -77, -742], [2373, 3164, 204, 686, -82, -743], [2579, 3164, 215, 687, -86, -745], [2796, 3164, 240, 688, -87, -746], [3038, 3164, 250, 687, -87, -746], [3290, 3164, 206, 687, -85, -746], [3498, 3164, 204, 686, -86, -746], [3704, 3164, 352, 687, -94, -746], [0, 3980, 291, 687, -100, -746]]}; META.greg=window.__GREG.meta; META.jerry=[[0, 0, 323, 711, -136, -707], [325, 0, 320, 715, -133, -711], [647, 0, 317, 720, -130, -716], [966, 0, 312, 725, -125, -721], [1280, 0, 306, 727, -119, -723], [1588, 0, 305, 731, -117, -727], [1895, 0, 304, 728, -116, -724], [2201, 0, 309, 725, -117, -721], [2512, 0, 305, 720, -117, -716], [2819, 0, 309, 715, -120, -711], [3130, 0, 309, 712, -120, -708], [3441, 0, 311, 708, -122, -704], [3754, 0, 312, 706, -122, -702], [0, 733, 312, 707, -122, -702], [314, 733, 312, 706, -122, -702], [628, 733, 315, 706, -126, -702], [945, 733, 315, 705, -126, -701], [1262, 733, 316, 705, -126, -700], [1580, 733, 316, 702, -126, -698], [1898, 733, 317, 702, -128, -697], [2217, 733, 317, 699, -128, -694], [2536, 733, 317, 697, -128, -692], [2855, 733, 317, 696, -128, -691], [3174, 733, 317, 695, -128, -690], [3493, 733, 317, 693, -129, -688], [0, 1442, 316, 692, -127, -687], [318, 1442, 313, 692, -126, -687], [633, 1442, 312, 690, -126, -685], [947, 1442, 309, 690, -123, -685], [1258, 1442, 310, 690, -123, -685], [1570, 1442, 309, 687, -122, -682], [1881, 1442, 305, 684, -120, -680], [2188, 1442, 303, 684, -117, -680], [2493, 1442, 301, 685, -115, -681], [2796, 1442, 300, 685, -114, -681], [3098, 1442, 300, 682, -113, -678], [3400, 1442, 299, 682, -113, -678], [3701, 1442, 300, 680, -113, -676], [0, 2136, 301, 677, -114, -673], [303, 2136, 305, 673, -116, -669], [610, 2136, 309, 667, -120, -663], [921, 2136, 317, 664, -126, -660], [1240, 2136, 322, 654, -130, -650], [1564, 2136, 327, 638, -135, -634], [1893, 2136, 329, 616, -140, -611], [2224, 2136, 337, 605, -126, -602], [2563, 2136, 300, 607, -45, -605], [2865, 2136, 304, 605, -41, -605], [3171, 2136, 227, 571, -38, -608], [3400, 2136, 186, 592, -38, -614], [3588, 2136, 195, 599, -40, -631], [3785, 2136, 248, 602, -90, -637], [0, 2815, 306, 603, -148, -637], [308, 2815, 360, 611, -206, -644], [670, 2815, 379, 618, -229, -650], [1051, 2815, 449, 624, -305, -657], [1502, 2815, 344, 627, -205, -660], [1848, 2815, 318, 623, -185, -657], [2168, 2815, 298, 626, -168, -660], [2468, 2815, 283, 626, -155, -660], [2753, 2815, 268, 626, -143, -660], [3023, 2815, 267, 623, -142, -657], [3292, 2815, 251, 623, -126, -657], [3545, 2815, 252, 616, -130, -650], [3799, 2815, 259, 615, -139, -650], [0, 3444, 271, 617, -151, -650], [273, 3444, 283, 617, -164, -650], [558, 3444, 318, 617, -201, -650], [878, 3444, 377, 619, -261, -650], [1257, 3444, 433, 619, -316, -650], [1692, 3444, 479, 619, -363, -650], [2173, 3444, 517, 621, -398, -650], [2692, 3444, 541, 622, -421, -650], [3235, 3444, 555, 625, -435, -653], [0, 4071, 586, 627, -440, -653]];   /* DW 2026-11-26: Greg Connell's own swing */
window.__GUESTS=[{"name": "Monty Tucker", "lefty": false, "speed": 85, "power": 99, "eye": 85, "bat": 72, "pos": "P", "htIn": 80, "wt": 308, "grp": "Legends", "prof": {"team": "Legends", "class": "Major", "first": "Monty", "last": "Tucker", "ht": "6' 8\"", "wt": "308", "prv": "Major", "pos1": "Pitcher", "pos2": "", "no": "30", "tourn": "", "bats": "R", "throws": "R"}, "abil": {"Power": "Elite+", "Line Drive": "Watch List-", "Gap and Go": "Major", "Cut/Backspin": "Elite-", "Pull/Push": "Watch List-", "Hit a Hole": "Watch List-", "Keep It In": "Watch List-", "Batter's Eye": "Major", "Placement": "Watch List-", "On Base %": "Watch List-", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "Major", "Deception": "Major", "Experience": "Major"}, "teamName": "Legends", "guest": true},{"name": "Mike Macenko", "lefty": true, "speed": 35, "power": 99, "eye": 60, "bat": 85, "pos": "EH", "htIn": 75, "wt": 260, "grp": "Legends", "prof": {"team": "Legends", "class": "Elite", "first": "Mike", "last": "Macenko", "ht": "6' 3\"", "wt": "260", "prv": "Elite", "pos1": "", "pos2": "", "no": "23", "tourn": "", "bats": "L", "throws": "R"}, "abil": {"Power": "Elite+", "Line Drive": "Elite", "Gap and Go": "Elite", "Cut/Backspin": "Elite+", "Pull/Push": "Elite", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "Major", "Placement": "Major", "On Base %": "Elite", "Range": "B", "Arm": "B", "Error %": "B", "Speed": "B", "Control": "D", "Deception": "D", "Experience": "Elite+"}, "teamName": "Legends", "guest": true},{"name": "Brett Helmer", "lefty": true, "speed": 35, "power": 99, "eye": 60, "bat": 85, "pos": "EH", "htIn": 72, "wt": 250, "grp": "Legends", "prof": {"team": "Legends", "class": "Elite", "first": "Brett", "last": "Helmer", "ht": "6' 0\"", "wt": "250", "prv": "Elite", "pos1": "", "pos2": "", "no": "44", "tourn": "", "bats": "L", "throws": "R"}, "abil": {"Power": "Elite+", "Line Drive": "Elite", "Gap and Go": "Elite", "Cut/Backspin": "Elite+", "Pull/Push": "Elite", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "Major", "Placement": "Major", "On Base %": "Elite", "Range": "B", "Arm": "B", "Error %": "B", "Speed": "B", "Control": "D", "Deception": "D", "Experience": "Elite+"}, "teamName": "Legends", "guest": true},{"name": "Drew Irvine", "lefty": false, "speed": 85, "power": 65, "eye": 45, "bat": 54, "pos": "OF", "htIn": 75, "wt": 195, "grp": "Creator Team", "prof": {"team": "Creator Team", "class": "AA", "first": "Drew", "last": "Irvine", "ht": "6' 3\"", "wt": "195", "prv": "B", "pos1": "Outfield", "pos2": "", "no": "67", "tourn": "", "bats": "R", "throws": "R"}, "abil": {"Power": "AA", "Line Drive": "B", "Gap and Go": "AA", "Cut/Backspin": "AA", "Pull/Push": "B", "Hit a Hole": "B", "Keep It In": "B", "Batter's Eye": "B", "Placement": "B", "On Base %": "B", "Range": "AA", "Arm": "A", "Error %": "AA", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A", "Opposite-Field Power": "B", "Lift / Launch Angle": "AA", "Two-Out Hitting": "B", "Streakiness": "B", "Clutch": "B"}, "teamName": "Creator Team", "guest": true},{"name": "Cody Anthony", "lefty": false, "speed": 65, "power": 55, "eye": 85, "bat": 40, "pos": "Utility", "htIn": 75, "wt": 235, "grp": "Creator Team", "prof": {"team": "Creator Team", "class": "AA", "first": "Cody", "last": "Anthony", "ht": "6' 3\"", "wt": "235", "prv": "AA", "pos1": "Utility", "pos2": "", "no": "13", "tourn": "", "bats": "R", "throws": "R"}, "abil": {"Power": "AA", "Line Drive": "AA", "Gap and Go": "AA", "Cut/Backspin": "AA", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "AA", "Placement": "AA", "On Base %": "AA", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "AA", "Streakiness": "AA", "Clutch": "AA"}, "teamName": "Creator Team", "guest": true, "bf": {"GM": 24, "PA": 91, "AB": 69, "H": 27, "1B": 14, "2B": 4, "3B": 0, "HR": 9, "RBI": 29, "R": 36, "BB": 21, "K": 1, "IF 1B": 0, "GR 2B": 0, "GO": 9, "GIDP": 2, "OF FLY OUT": 23, "IF POP OUT": 4, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 1, "FC": 1, "AVG": ".391", "OBP": ".527", "SLG": ".841", "HR%": "9.9%", "BIP OUTS": 40, "GO%": "27.5%", "OF FLY%": "57.5%", "IF POP%": "10.0%", "LINE%": "5.0%", "y26": {"GM": 7, "PA": 13, "AB": 10, "H": 2, "1B": 1, "2B": 1, "3B": 0, "HR": 0, "RBI": 2, "R": 4, "BB": 3, "K": 0}}},{"name": "Sarah Davis", "lefty": false, "speed": 65, "power": 35, "eye": 65, "bat": 64, "pos": "UT", "htIn": 68, "wt": 190, "grp": "Creator Team", "prof": {"team": "Creator Team", "class": "AA", "first": "Sarah", "last": "Davis", "ht": "5' 8\"", "wt": "190", "prv": "AA", "pos1": "", "pos2": "", "no": "25", "tourn": "", "bats": "R", "throws": "R"}, "abil": {"Power": "C", "Line Drive": "AA", "Gap and Go": "AA", "Cut/Backspin": "AA", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "AA", "Placement": "AA", "On Base %": "AA", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "AA", "Streakiness": "AA", "Clutch": "AA"}, "teamName": "Creator Team", "guest": true},{"name": "Drew Henderson", "lefty": false, "speed": 55, "power": 65, "eye": 92, "bat": 78, "pos": "OF", "htIn": 77, "wt": 250, "grp": "Creator Team", "prof": {"team": "Creator Team", "class": "AA", "first": "Drew", "last": "Henderson", "ht": "6' 5\"", "wt": "250", "prv": "AA", "pos1": "Outfield", "pos2": "Pitcher", "no": "35", "tourn": "", "bats": "R", "throws": "R", "nick": "Hendo"}, "abil": {"Power": "AA", "Line Drive": "Watch List+", "Gap and Go": "Elite-", "Cut/Backspin": "A+", "Pull/Push": "Watch List+", "Hit a Hole": "Watch List+", "Keep It In": "Watch List+", "Batter's Eye": "Elite-", "Placement": "Watch List+", "On Base %": "Watch List+", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Watch List+", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "A-", "Streakiness": "Major-", "Clutch": "B+"}, "teamName": "Creator Team", "guest": true, "bf": {"GM": 20, "PA": 73, "AB": 65, "H": 38, "1B": 14, "2B": 7, "3B": 2, "HR": 15, "RBI": 39, "R": 38, "BB": 8, "K": 0, "IF 1B": 4, "GR 2B": 0, "GO": 6, "GIDP": 0, "OF FLY OUT": 9, "IF POP OUT": 3, "LINE OUT": 5, "FOUL OUT": 0, "SAC FLY": 0, "FC": 4, "AVG": ".585", "OBP": ".630", "SLG": "1.446", "HR%": "20.5%", "BIP OUTS": 23, "GO%": "26.1%", "OF FLY%": "39.1%", "IF POP%": "13.0%", "LINE%": "21.7%"}},{"name": "Billy Pearson", "lefty": false, "speed": 55, "power": 75, "eye": 55, "bat": 30, "pos": "OF", "htIn": 72, "wt": 240, "grp": "Creator Team", "prof": {"team": "Creator Team", "class": "AA", "first": "Billy", "last": "Pearson", "ht": "6' 0\"", "wt": "240", "prv": "A", "pos1": "Outfield", "pos2": "Infield", "no": "52", "tourn": "2", "bats": "R", "throws": "R", "nick": "Wild Bill"}, "abil": {"Power": "Watch List", "Line Drive": "A", "Gap and Go": "A", "Cut/Backspin": "B+", "Pull/Push": "A", "Hit a Hole": "A", "Keep It In": "A", "Batter's Eye": "A", "Placement": "A", "On Base %": "A", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A", "Opposite-Field Power": "A", "Lift / Launch Angle": "A", "Two-Out Hitting": "A-", "Streakiness": "Major-", "Clutch": "B-"}, "teamName": "Creator Team", "guest": true, "bf": {"GM": 16, "PA": 26, "AB": 24, "H": 11, "1B": 4, "2B": 2, "3B": 1, "HR": 4, "RBI": 15, "R": 11, "BB": 2, "K": 2, "IF 1B": 0, "GR 2B": 0, "GO": 0, "GIDP": 0, "OF FLY OUT": 10, "IF POP OUT": 0, "LINE OUT": 0, "FOUL OUT": 1, "SAC FLY": 0, "FC": 0, "AVG": ".458", "OBP": ".500", "SLG": "1.125", "HR%": "15.4%", "BIP OUTS": 11, "GO%": "0.0%", "OF FLY%": "90.9%", "IF POP%": "0.0%", "LINE%": "0.0%"}},{"name": "Cole Campbell", "lefty": false, "speed": 65, "power": 65, "eye": 65, "bat": 64, "pos": "UT", "htIn": 74, "wt": 220, "grp": "Creator Team", "prof": {"team": "Creator Team", "class": "AA", "first": "Cole", "last": "Campbell", "ht": "6' 2\"", "wt": "220", "prv": "AA", "pos1": "", "pos2": "", "no": "34", "tourn": "", "bats": "R", "throws": "R"}, "abil": {"Power": "AA", "Line Drive": "AA", "Gap and Go": "AA", "Cut/Backspin": "AA", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "AA", "Placement": "AA", "On Base %": "AA", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "AA", "Streakiness": "AA", "Clutch": "AA"}, "teamName": "Creator Team", "guest": true, "bf": {"GM": 12, "PA": 29, "AB": 25, "H": 12, "1B": 6, "2B": 3, "3B": 0, "HR": 3, "RBI": 13, "R": 7, "BB": 4, "K": 0, "IF 1B": 0, "GR 2B": 0, "GO": 5, "GIDP": 0, "OF FLY OUT": 7, "IF POP OUT": 0, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 0, "FC": 0, "AVG": ".480", "OBP": ".552", "SLG": ".960", "HR%": "10.3%", "BIP OUTS": 12, "GO%": "41.7%", "OF FLY%": "58.3%", "IF POP%": "0.0%", "LINE%": "0.0%"}}, {"name": "Marcus Celestine", "lefty": false, "speed": 65, "power": 55, "eye": 65, "bat": 64, "pos": "UT", "htIn": 73, "wt": 320, "grp": "Creator Team", "prof": {"team": "Creator Team", "class": "AA", "first": "Marcus", "last": "Celestine", "ht": "6' 1\"", "wt": "320", "prv": "AA", "pos1": "", "pos2": "", "no": "33", "tourn": "", "bats": "R", "throws": "R", "nick": "Big Chef"}, "abil": {"Power": "A", "Line Drive": "AA", "Gap and Go": "AA", "Cut/Backspin": "AA", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "AA", "Placement": "AA", "On Base %": "AA", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "AA", "Streakiness": "AA", "Clutch": "AA"}, "teamName": "Creator Team", "guest": true},{"name": "Chris Seise", "lefty": false, "speed": 65, "power": 69, "eye": 38, "bat": 70, "pos": "Infield", "htIn": 75, "wt": 225, "grp": "Envy AA", "prof": {"team": "Envy AA", "class": "AA", "first": "Chris", "last": "Seise", "ht": "6' 3\"", "wt": "225", "prv": "AA", "pos1": "Infield", "pos2": "Outfield", "no": "6", "tourn": "8", "bats": "R", "throws": "R"}, "abil": {"Power": "AA+", "Line Drive": "Major", "Gap and Go": "Major+", "Cut/Backspin": "A-", "Pull/Push": "Major", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "C+", "Placement": "Major", "On Base %": "Major", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Major", "Opposite-Field Power": "AA+", "Lift / Launch Angle": "AA+", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "C"}, "teamName": "Envy AA", "guest": true, "bf": {"GM": 11, "PA": 46, "AB": 46, "H": 29, "1B": 9, "2B": 9, "3B": 4, "HR": 7, "RBI": 32, "R": 25, "BB": 0, "K": 0, "IF 1B": 0, "GR 2B": 0, "GO": 1, "GIDP": 0, "OF FLY OUT": 8, "IF POP OUT": 5, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 0, "FC": 3, "AVG": ".630", "OBP": ".630", "SLG": "1.457", "HR%": "15.2%", "BIP OUTS": 14, "GO%": "7.1%", "OF FLY%": "57.1%", "IF POP%": "35.7%", "LINE%": "0.0%"}},{"name": "Jason Martel", "lefty": false, "speed": 85, "power": 72, "eye": 96, "bat": 65, "pos": "Infield", "htIn": 75, "wt": 265, "grp": "Envy AA", "prof": {"team": "Envy AA", "class": "AA", "first": "Jason", "last": "Martel", "ht": "6' 3\"", "wt": "265", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "17", "tourn": "2", "bats": "R", "throws": "R"}, "abil": {"Power": "WL-", "Line Drive": "B", "Gap and Go": "B-", "Cut/Backspin": "Major-", "Pull/Push": "B", "Hit a Hole": "B", "Keep It In": "B", "Batter's Eye": "Elite", "Placement": "B", "On Base %": "B", "Range": "AA", "Arm": "Major", "Error %": "AA", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "B", "Opposite-Field Power": "WL-", "Lift / Launch Angle": "WL-", "Two-Out Hitting": "Elite-", "Streakiness": "B-", "Clutch": "Elite-"}, "teamName": "Envy AA", "guest": true, "bf": {"GM": 39, "PA": 162, "AB": 132, "H": 79, "1B": 45, "2B": 9, "3B": 2, "HR": 23, "RBI": 59, "R": 85, "BB": 28, "K": 0, "IF 1B": 7, "GR 2B": 0, "GO": 13, "GIDP": 2, "OF FLY OUT": 20, "IF POP OUT": 5, "LINE OUT": 6, "FOUL OUT": 0, "SAC FLY": 2, "FC": 6, "AVG": ".598", "OBP": ".660", "SLG": "1.220", "HR%": "14.2%", "BIP OUTS": 46, "GO%": "32.6%", "OF FLY%": "43.5%", "IF POP%": "10.9%", "LINE%": "13.0%"}},{"name": "Jake Hathaway", "lefty": true, "speed": 65, "power": 72, "eye": 58, "bat": 76, "pos": "Infield", "htIn": 74, "wt": 240, "grp": "Anarchy", "prof": {"team": "Anarchy", "class": "A", "first": "Jake", "last": "Hathaway", "ht": "6' 2\"", "wt": "240", "prv": "AA", "pos1": "Infield", "pos2": "Outfield", "no": "1", "tourn": "8", "bats": "L", "throws": "R"}, "abil": {"Power": "Watch List-", "Line Drive": "Major", "Gap and Go": "Elite", "Cut/Backspin": "AA", "Pull/Push": "Major", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "A+", "Placement": "Major", "On Base %": "Major", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Major", "Opposite-Field Power": "Watch List-", "Lift / Launch Angle": "Watch List-", "Two-Out Hitting": "AA", "Streakiness": "AA+", "Clutch": "A"}, "teamName": "Anarchy", "guest": true, "bf": {"GM": 27, "PA": 112, "AB": 101, "H": 59, "1B": 20, "2B": 14, "3B": 4, "HR": 21, "RBI": 62, "R": 54, "BB": 11, "K": 2, "IF 1B": 0, "GR 2B": 0, "GO": 7, "GIDP": 0, "OF FLY OUT": 23, "IF POP OUT": 2, "LINE OUT": 2, "FOUL OUT": 1, "SAC FLY": 0, "FC": 2, "AVG": ".584", "OBP": ".625", "SLG": "1.426", "HR%": "18.8%", "BIP OUTS": 35, "GO%": "20.0%", "OF FLY%": "65.7%", "IF POP%": "5.7%", "LINE%": "5.7%"}},{"name": "Gary Levesque", "lefty": false, "speed": 55, "power": 65, "eye": 35, "bat": 61, "pos": "Infield", "htIn": 76, "wt": 265, "grp": "Anarchy", "prof": {"team": "Anarchy", "class": "A", "first": "Gary", "last": "Levesque", "ht": "6' 4\"", "wt": "265", "prv": "A", "pos1": "Infield", "pos2": "Infield", "no": "23", "tourn": "4", "bats": "R", "throws": "R"}, "abil": {"Power": "AA", "Line Drive": "A-", "Gap and Go": "Watch List", "Cut/Backspin": "A", "Pull/Push": "A-", "Hit a Hole": "A-", "Keep It In": "A-", "Batter's Eye": "C", "Placement": "A-", "On Base %": "A-", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A-", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "B-"}, "teamName": "Anarchy", "guest": true, "bf": {"GM": 12, "PA": 37, "AB": 36, "H": 18, "1B": 10, "2B": 3, "3B": 0, "HR": 5, "RBI": 17, "R": 13, "BB": 1, "K": 1, "IF 1B": 0, "GR 2B": 0, "GO": 5, "GIDP": 1, "OF FLY OUT": 7, "IF POP OUT": 4, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 0, "FC": 0, "AVG": ".500", "OBP": ".514", "SLG": "1.000", "HR%": "13.5%", "BIP OUTS": 17, "GO%": "35.3%", "OF FLY%": "41.2%", "IF POP%": "23.5%", "LINE%": "0.0%"}},{"name": "Mossy Mueller", "lefty": false, "speed": 55, "power": 62, "eye": 58, "bat": 63, "pos": "Infield", "htIn": 74, "wt": 195, "grp": "Anarchy", "prof": {"team": "Anarchy", "class": "A", "first": "Mossy", "last": "Mueller", "ht": "6' 2\"", "wt": "195", "prv": "A", "pos1": "Infield", "pos2": "Infield", "no": "2", "tourn": "7", "bats": "R", "throws": "R"}, "abil": {"Power": "AA-", "Line Drive": "A-", "Gap and Go": "B+", "Cut/Backspin": "A", "Pull/Push": "A-", "Hit a Hole": "A-", "Keep It In": "A-", "Batter's Eye": "A+", "Placement": "A-", "On Base %": "A-", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A-", "Opposite-Field Power": "AA-", "Lift / Launch Angle": "AA-", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "B+"}, "teamName": "Anarchy", "guest": true, "bf": {"GM": 2, "PA": 6, "AB": 5, "H": 3, "1B": 2, "2B": 0, "3B": 0, "HR": 1, "RBI": 2, "R": 2, "BB": 1, "K": 0, "IF 1B": 0, "GR 2B": 0, "GO": 0, "GIDP": 0, "OF FLY OUT": 1, "IF POP OUT": 0, "LINE OUT": 1, "FOUL OUT": 0, "SAC FLY": 0, "FC": 0, "AVG": ".600", "OBP": ".667", "SLG": "1.200", "HR%": "16.7%", "BIP OUTS": 2, "GO%": "0.0%", "OF FLY%": "50.0%", "IF POP%": "0.0%", "LINE%": "50.0%"}},{"name": "Adam Kaminski", "lefty": false, "speed": 65, "power": 62, "eye": 96, "bat": 70, "pos": "Infield", "htIn": 74, "wt": 225, "grp": "Anarchy", "prof": {"team": "Anarchy", "class": "A", "first": "Adam", "last": "Kaminski", "ht": "6' 2\"", "wt": "225", "prv": "AA", "pos1": "Infield", "pos2": "Infield", "no": "47", "tourn": "8", "bats": "R", "throws": "R", "nick": "Kam, AK"}, "abil": {"Power": "AA-", "Line Drive": "AA-", "Gap and Go": "Elite-", "Cut/Backspin": "Watch List", "Pull/Push": "AA-", "Hit a Hole": "AA-", "Keep It In": "AA-", "Batter's Eye": "Elite", "Placement": "AA-", "On Base %": "AA-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA-", "Opposite-Field Power": "AA-", "Lift / Launch Angle": "AA-", "Two-Out Hitting": "Watch List", "Streakiness": "A+", "Clutch": "Major+"}, "teamName": "Anarchy", "guest": true, "bf": {"GM": 35, "PA": 147, "AB": 115, "H": 62, "1B": 32, "2B": 13, "3B": 3, "HR": 14, "RBI": 60, "R": 67, "BB": 31, "K": 2, "IF 1B": 0, "GR 2B": 0, "GO": 4, "GIDP": 0, "OF FLY OUT": 38, "IF POP OUT": 4, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 1, "FC": 4, "AVG": ".539", "OBP": ".633", "SLG": "1.070", "HR%": "9.5%", "BIP OUTS": 46, "GO%": "8.7%", "OF FLY%": "82.6%", "IF POP%": "8.7%", "LINE%": "0.0%"}},{"name": "Chase Churchill", "lefty": false, "speed": 55, "power": 65, "eye": 92, "bat": 61, "pos": "Infield", "htIn": 77, "wt": 195, "grp": "Anarchy", "prof": {"team": "Anarchy", "class": "A", "first": "Chase", "last": "Churchill", "ht": "6' 5\"", "wt": "195", "prv": "A", "pos1": "Infield", "pos2": "Outfield", "no": "99", "tourn": "5", "bats": "R", "throws": "R"}, "abil": {"Power": "AA", "Line Drive": "C+", "Gap and Go": "A+", "Cut/Backspin": "A", "Pull/Push": "C+", "Hit a Hole": "C+", "Keep It In": "C+", "Batter's Eye": "Elite-", "Placement": "C+", "On Base %": "C+", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "C+", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "B-"}, "teamName": "Anarchy", "guest": true},{"name": "Francis Fisk", "lefty": false, "speed": 55, "power": 92, "eye": 72, "bat": 75, "pos": "EH", "htIn": 73, "wt": 290, "grp": "Anarchy", "prof": {"team": "Anarchy", "class": "A", "first": "Francis", "last": "Fisk", "ht": "6' 1\"", "wt": "290", "prv": "A", "pos1": "", "pos2": "", "no": "34", "tourn": "8", "bats": "R", "throws": "R", "nick": "Tank, Scruff"}, "abil": {"Power": "Elite-", "Line Drive": "Watch List", "Gap and Go": "B", "Cut/Backspin": "Watch List", "Pull/Push": "Watch List", "Hit a Hole": "Watch List", "Keep It In": "Watch List", "Batter's Eye": "Watch List-", "Placement": "Watch List", "On Base %": "Watch List", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Watch List", "Opposite-Field Power": "Elite-", "Lift / Launch Angle": "Elite-", "Two-Out Hitting": "A-", "Streakiness": "Major-", "Clutch": "A"}, "teamName": "Anarchy", "guest": true, "bf": {"GM": 37, "PA": 139, "AB": 113, "H": 72, "1B": 36, "2B": 9, "3B": 1, "HR": 26, "RBI": 70, "R": 68, "BB": 26, "K": 1, "IF 1B": 1, "GR 2B": 0, "GO": 7, "GIDP": 0, "OF FLY OUT": 27, "IF POP OUT": 3, "LINE OUT": 1, "FOUL OUT": 0, "SAC FLY": 0, "FC": 2, "AVG": ".637", "OBP": ".705", "SLG": "1.425", "HR%": "18.7%", "BIP OUTS": 38, "GO%": "18.4%", "OF FLY%": "71.1%", "IF POP%": "7.9%", "LINE%": "2.6%"}},{"name": "Isaiah Worlow", "lefty": false, "speed": 85, "power": 38, "eye": 45, "bat": 53, "pos": "EH", "htIn": 72, "wt": 215, "grp": "Anarchy", "prof": {"team": "Anarchy", "class": "A", "first": "Isaiah", "last": "Worlow", "ht": "", "wt": "", "prv": "Major", "pos1": "", "pos2": "", "no": "15", "tourn": "2", "bats": "R", "throws": "R"}, "abil": {"Power": "C+", "Line Drive": "B+", "Gap and Go": "C", "Cut/Backspin": "A", "Pull/Push": "B+", "Hit a Hole": "B+", "Keep It In": "B+", "Batter's Eye": "B", "Placement": "B+", "On Base %": "B+", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "B+", "Opposite-Field Power": "C+", "Lift / Launch Angle": "C+", "Two-Out Hitting": "AA", "Streakiness": "AA+", "Clutch": "Watch List-"}, "teamName": "Anarchy", "guest": true, "bf": {"GM": 22, "PA": 89, "AB": 64, "H": 30, "1B": 20, "2B": 7, "3B": 1, "HR": 2, "RBI": 13, "R": 37, "BB": 24, "K": 1, "IF 1B": 1, "GR 2B": 0, "GO": 11, "GIDP": 0, "OF FLY OUT": 17, "IF POP OUT": 2, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 1, "FC": 2, "AVG": ".469", "OBP": ".607", "SLG": ".703", "HR%": "2.2%", "BIP OUTS": 30, "GO%": "36.7%", "OF FLY%": "56.7%", "IF POP%": "6.7%", "LINE%": "0.0%"}},{"name": "Kyle Slicker", "lefty": false, "speed": 55, "power": 82, "eye": 52, "bat": 66, "pos": "Utility", "htIn": 73, "wt": 270, "grp": "Anarchy", "prof": {"team": "Anarchy", "class": "A", "first": "Kyle", "last": "Slicker", "ht": "6' 1\"", "wt": "270", "prv": "A", "pos1": "Utility", "pos2": "Pitcher", "no": "98", "tourn": "5", "bats": "R", "throws": "R"}, "abil": {"Power": "Major-", "Line Drive": "A-", "Gap and Go": "A+", "Cut/Backspin": "Watch List+", "Pull/Push": "A-", "Hit a Hole": "A-", "Keep It In": "A-", "Batter's Eye": "A-", "Placement": "A-", "On Base %": "A-", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A-", "Opposite-Field Power": "Major-", "Lift / Launch Angle": "Major-", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "Watch List-"}, "teamName": "Anarchy", "guest": true, "bf": {"GM": 24, "PA": 103, "AB": 96, "H": 57, "1B": 21, "2B": 12, "3B": 3, "HR": 21, "RBI": 67, "R": 51, "BB": 7, "K": 0, "IF 1B": 1, "GR 2B": 0, "GO": 4, "GIDP": 1, "OF FLY OUT": 27, "IF POP OUT": 3, "LINE OUT": 1, "FOUL OUT": 0, "SAC FLY": 0, "FC": 4, "AVG": ".594", "OBP": ".621", "SLG": "1.438", "HR%": "20.4%", "BIP OUTS": 36, "GO%": "13.9%", "OF FLY%": "75.0%", "IF POP%": "8.3%", "LINE%": "2.8%"}},{"name": "Zach Carter", "lefty": false, "speed": 55, "power": 82, "eye": 42, "bat": 67, "pos": "Outfield", "htIn": 70, "wt": 195, "grp": "Greinert", "prof": {"team": "Greinert", "class": "A", "first": "Zach", "last": "Carter", "ht": "5' 10\"", "wt": "195", "prv": "A", "pos1": "Outfield", "pos2": "Utility", "no": "77", "tourn": "7", "bats": "R", "throws": "R"}, "abil": {"Power": "Major-", "Line Drive": "A+", "Gap and Go": "A+", "Cut/Backspin": "AA-", "Pull/Push": "A+", "Hit a Hole": "A+", "Keep It In": "A+", "Batter's Eye": "B-", "Placement": "A+", "On Base %": "A+", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A+", "Opposite-Field Power": "Major-", "Lift / Launch Angle": "Major-", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "B-"}, "teamName": "Greinert", "guest": true, "bf": {"GM": 5, "PA": 18, "AB": 18, "H": 9, "1B": 3, "2B": 3, "3B": 1, "HR": 2, "RBI": 12, "R": 7, "BB": 0, "K": 0, "IF 1B": 1, "GR 2B": 0, "GO": 1, "GIDP": 0, "OF FLY OUT": 6, "IF POP OUT": 1, "LINE OUT": 1, "FOUL OUT": 0, "SAC FLY": 0, "FC": 0, "AVG": ".500", "OBP": ".500", "SLG": "1.111", "HR%": "11.1%", "BIP OUTS": 9, "GO%": "11.1%", "OF FLY%": "66.7%", "IF POP%": "11.1%", "LINE%": "11.1%"}},{"name": "Nick Day", "lefty": false, "speed": 85, "power": 89, "eye": 55, "bat": 73, "pos": "Infield", "htIn": 74, "wt": 230, "grp": "Greinert", "prof": {"team": "Greinert", "class": "A", "first": "Nick", "last": "Day", "ht": "6' 2\"", "wt": "230", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "32", "tourn": "4", "bats": "R", "throws": "R"}, "abil": {"Power": "Major+", "Line Drive": "Watch List", "Gap and Go": "AA", "Cut/Backspin": "Major-", "Pull/Push": "Watch List", "Hit a Hole": "Watch List", "Keep It In": "Watch List", "Batter's Eye": "A", "Placement": "Watch List", "On Base %": "Watch List", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Watch List", "Opposite-Field Power": "Major+", "Lift / Launch Angle": "Major+", "Two-Out Hitting": "Major-", "Streakiness": "A-", "Clutch": "Watch List-"}, "teamName": "Greinert", "guest": true, "bf": {"GM": 37, "PA": 138, "AB": 131, "H": 71, "1B": 32, "2B": 20, "3B": 2, "HR": 17, "RBI": 57, "R": 55, "BB": 7, "K": 1, "IF 1B": 4, "GR 2B": 0, "GO": 14, "GIDP": 2, "OF FLY OUT": 25, "IF POP OUT": 7, "LINE OUT": 1, "FOUL OUT": 0, "SAC FLY": 0, "FC": 4, "AVG": ".542", "OBP": ".565", "SLG": "1.115", "HR%": "12.3%", "BIP OUTS": 49, "GO%": "32.7%", "OF FLY%": "51.0%", "IF POP%": "14.3%", "LINE%": "2.0%"}},{"name": "Chris Greinert", "lefty": false, "speed": 65, "power": 65, "eye": 65, "bat": 51, "pos": "Catcher", "htIn": 77, "wt": 280, "grp": "Greinert", "prof": {"team": "Greinert", "class": "A", "first": "Chris", "last": "Greinert", "ht": "6' 5\"", "wt": "280", "prv": "AA", "pos1": "Catcher", "pos2": "Infield", "no": "33", "tourn": "5", "bats": "R", "throws": "R", "nick": "GMan, CG"}, "abil": {"Power": "AA", "Line Drive": "AA", "Gap and Go": "AA", "Cut/Backspin": "Major-", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "AA", "Placement": "AA", "On Base %": "AA", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "Elite-", "Streakiness": "B-", "Clutch": "Elite+"}, "teamName": "Greinert", "guest": true, "bf": {"GM": 38, "PA": 166, "AB": 149, "H": 95, "1B": 31, "2B": 25, "3B": 3, "HR": 36, "RBI": 108, "R": 98, "BB": 14, "K": 2, "IF 1B": 3, "GR 2B": 0, "GO": 14, "GIDP": 3, "OF FLY OUT": 22, "IF POP OUT": 8, "LINE OUT": 2, "FOUL OUT": 1, "SAC FLY": 3, "FC": 5, "AVG": ".638", "OBP": ".657", "SLG": "1.570", "HR%": "21.7%", "BIP OUTS": 50, "GO%": "34.0%", "OF FLY%": "44.0%", "IF POP%": "16.0%", "LINE%": "4.0%"}},{"name": "Jarod Kashner", "lefty": false, "speed": 65, "power": 52, "eye": 75, "bat": 66, "pos": "Infield", "htIn": 76, "wt": 185, "grp": "Greinert", "prof": {"team": "Greinert", "class": "A", "first": "Jarod", "last": "Kashner", "ht": "6' 4\"", "wt": "185", "prv": "AA", "pos1": "Infield", "pos2": "Outfield", "no": "15", "tourn": "5", "bats": "R", "throws": "R", "nick": "Kash"}, "abil": {"Power": "A-", "Line Drive": "AA", "Gap and Go": "A-", "Cut/Backspin": "AA-", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "Watch List", "Placement": "AA", "On Base %": "AA", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA", "Opposite-Field Power": "A-", "Lift / Launch Angle": "A-", "Two-Out Hitting": "AA-", "Streakiness": "Watch List-", "Clutch": "Watch List-"}, "teamName": "Greinert", "guest": true, "bf": {"GM": 20, "PA": 69, "AB": 64, "H": 29, "1B": 15, "2B": 6, "3B": 1, "HR": 7, "RBI": 26, "R": 23, "BB": 5, "K": 2, "IF 1B": 2, "GR 2B": 0, "GO": 7, "GIDP": 1, "OF FLY OUT": 16, "IF POP OUT": 3, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 0, "FC": 2, "AVG": ".453", "OBP": ".493", "SLG": ".906", "HR%": "10.1%", "BIP OUTS": 29, "GO%": "27.6%", "OF FLY%": "55.2%", "IF POP%": "10.3%", "LINE%": "6.9%"}},{"name": "Tyler Lindsay", "lefty": false, "speed": 55, "power": 58, "eye": 65, "bat": 70, "pos": "Utility", "htIn": 75, "wt": 230, "grp": "Greinert", "prof": {"team": "Greinert", "class": "A", "first": "Tyler", "last": "Lindsay", "ht": "6' 3\"", "wt": "230", "prv": "A", "pos1": "Utility", "pos2": "Utility", "no": "3", "tourn": "7", "bats": "R", "throws": "R"}, "abil": {"Power": "A+", "Line Drive": "Major-", "Gap and Go": "Major-", "Cut/Backspin": "B+", "Pull/Push": "Major-", "Hit a Hole": "Major-", "Keep It In": "Major-", "Batter's Eye": "AA", "Placement": "Major-", "On Base %": "Major-", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Major-", "Opposite-Field Power": "A+", "Lift / Launch Angle": "A+", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "C"}, "teamName": "Greinert", "guest": true},{"name": "William Marable", "lefty": true, "speed": 55, "power": 35, "eye": 69, "bat": 67, "pos": "EH", "htIn": 72, "wt": 180, "grp": "Greinert", "prof": {"team": "Greinert", "class": "A", "first": "William", "last": "Marable", "ht": "6' 0\"", "wt": "180", "prv": "A", "pos1": "", "pos2": "", "no": "95", "tourn": "3", "bats": "L", "throws": "R"}, "abil": {"Power": "C", "Line Drive": "Elite-", "Gap and Go": "Watch List+", "Cut/Backspin": "B", "Pull/Push": "Elite-", "Hit a Hole": "Elite-", "Keep It In": "Elite-", "Batter's Eye": "AA+", "Placement": "Elite-", "On Base %": "Elite-", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Elite-", "Opposite-Field Power": "C", "Lift / Launch Angle": "C", "Two-Out Hitting": "AA-", "Streakiness": "Watch List-", "Clutch": "A"}, "teamName": "Greinert", "guest": true, "bf": {"GM": 2, "PA": 4, "AB": 4, "H": 3, "1B": 3, "2B": 0, "3B": 0, "HR": 0, "RBI": 1, "R": 2, "BB": 0, "K": 0, "IF 1B": 0, "GR 2B": 0, "GO": 0, "GIDP": 0, "OF FLY OUT": 1, "IF POP OUT": 0, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 0, "FC": 0, "AVG": ".750", "OBP": ".750", "SLG": ".750", "HR%": "0.0%", "BIP OUTS": 1, "GO%": "0.0%", "OF FLY%": "100.0%", "IF POP%": "0.0%", "LINE%": "0.0%"}},{"name": "Anthony Ottrando", "lefty": false, "speed": 65, "power": 52, "eye": 69, "bat": 61, "pos": "Infield", "htIn": 71, "wt": 200, "grp": "Greinert", "prof": {"team": "Greinert", "class": "A", "first": "Anthony", "last": "Ottrando", "ht": "5' 11\"", "wt": "200", "prv": "AA", "pos1": "Infield", "pos2": "Infield", "no": "5", "tourn": "6", "bats": "R", "throws": "R", "nick": "Otto"}, "abil": {"Power": "A-", "Line Drive": "A-", "Gap and Go": "A+", "Cut/Backspin": "A", "Pull/Push": "A-", "Hit a Hole": "A-", "Keep It In": "A-", "Batter's Eye": "AA+", "Placement": "A-", "On Base %": "A-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A-", "Opposite-Field Power": "A-", "Lift / Launch Angle": "A-", "Two-Out Hitting": "A-", "Streakiness": "Major-", "Clutch": "A"}, "teamName": "Greinert", "guest": true, "bf": {"GM": 22, "PA": 63, "AB": 52, "H": 25, "1B": 14, "2B": 6, "3B": 1, "HR": 4, "RBI": 23, "R": 20, "BB": 11, "K": 0, "IF 1B": 2, "GR 2B": 0, "GO": 7, "GIDP": 1, "OF FLY OUT": 10, "IF POP OUT": 1, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 0, "FC": 1, "AVG": ".481", "OBP": ".571", "SLG": ".865", "HR%": "6.3%", "BIP OUTS": 21, "GO%": "38.1%", "OF FLY%": "47.6%", "IF POP%": "4.8%", "LINE%": "9.5%"}},{"name": "Jacob Zachmann", "lefty": false, "speed": 55, "power": 82, "eye": 96, "bat": 72, "pos": "Pitcher", "htIn": 74, "wt": 190, "grp": "Greinert", "prof": {"team": "Greinert", "class": "A", "first": "Jacob", "last": "Zachmann", "ht": "6' 2\"", "wt": "190", "prv": "A", "pos1": "Pitcher", "pos2": "Outfield", "no": "1", "tourn": "7", "bats": "R", "throws": "R", "nick": "Church Leaguer"}, "abil": {"Power": "Major-", "Line Drive": "AA-", "Gap and Go": "Major", "Cut/Backspin": "AA-", "Pull/Push": "AA-", "Hit a Hole": "AA-", "Keep It In": "AA-", "Batter's Eye": "Elite", "Placement": "AA-", "On Base %": "AA-", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA-", "Opposite-Field Power": "Major-", "Lift / Launch Angle": "Major-", "Two-Out Hitting": "A-", "Streakiness": "Major-", "Clutch": "B-"}, "teamName": "Greinert", "guest": true},{"name": "Tanai Alston", "lefty": false, "speed": 65, "power": 38, "eye": 58, "bat": 57, "pos": "Infield", "htIn": 74, "wt": 215, "grp": "Primetime", "prof": {"team": "Primetime", "class": "A", "first": "Tanai", "last": "Alston", "ht": "6' 2\"", "wt": "215", "prv": "AA", "pos1": "Infield", "pos2": "Infield", "no": "6", "tourn": "8", "bats": "R", "throws": "R", "nick": "Cap"}, "abil": {"Power": "C+", "Line Drive": "A", "Gap and Go": "B+", "Cut/Backspin": "AA-", "Pull/Push": "A", "Hit a Hole": "A", "Keep It In": "A", "Batter's Eye": "A+", "Placement": "A", "On Base %": "A", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A", "Opposite-Field Power": "C+", "Lift / Launch Angle": "C+", "Two-Out Hitting": "AA-", "Streakiness": "Watch List-", "Clutch": "Major-"}, "teamName": "Primetime", "guest": true, "bf": {"GM": 34, "PA": 111, "AB": 98, "H": 44, "1B": 28, "2B": 11, "3B": 4, "HR": 1, "RBI": 26, "R": 26, "BB": 13, "K": 3, "IF 1B": 1, "GR 2B": 0, "GO": 14, "GIDP": 4, "OF FLY OUT": 22, "IF POP OUT": 2, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 0, "FC": 1, "AVG": ".449", "OBP": ".514", "SLG": ".673", "HR%": "0.9%", "BIP OUTS": 44, "GO%": "40.9%", "OF FLY%": "50.0%", "IF POP%": "4.5%", "LINE%": "4.5%"}},{"name": "Edmund Cheatham", "lefty": false, "speed": 55, "power": 42, "eye": 55, "bat": 61, "pos": "Outfield", "htIn": 72, "wt": 200, "grp": "Primetime", "prof": {"team": "Primetime", "class": "A", "first": "Edmund", "last": "Cheatham", "ht": "6' 0\"", "wt": "200", "prv": "A", "pos1": "Outfield", "pos2": "Infield", "no": "25", "tourn": "8", "bats": "R", "throws": "R", "nick": "Cheat, General"}, "abil": {"Power": "B-", "Line Drive": "AA", "Gap and Go": "AA", "Cut/Backspin": "B+", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "A", "Placement": "AA", "On Base %": "AA", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA", "Opposite-Field Power": "B-", "Lift / Launch Angle": "B-", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "A"}, "teamName": "Primetime", "guest": true, "bf": {"GM": 35, "PA": 121, "AB": 111, "H": 55, "1B": 33, "2B": 11, "3B": 3, "HR": 8, "RBI": 40, "R": 45, "BB": 8, "K": 2, "IF 1B": 0, "GR 2B": 0, "GO": 14, "GIDP": 1, "OF FLY OUT": 21, "IF POP OUT": 6, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 3, "FC": 3, "AVG": ".495", "OBP": ".521", "SLG": ".865", "HR%": "6.6%", "BIP OUTS": 44, "GO%": "34.1%", "OF FLY%": "47.7%", "IF POP%": "13.6%", "LINE%": "4.5%"}},{"name": "Kyle Weseloh", "lefty": false, "speed": 55, "power": 89, "eye": 65, "bat": 67, "pos": "EH", "htIn": 75, "wt": 215, "grp": "Primetime", "prof": {"team": "Primetime", "class": "A", "first": "Kyle", "last": "Weseloh", "ht": "6' 3\"", "wt": "", "prv": "A", "pos1": "", "pos2": "", "no": "12", "tourn": "9", "bats": "R", "throws": "R"}, "abil": {"Power": "Major+", "Line Drive": "B", "Gap and Go": "C+", "Cut/Backspin": "AA+", "Pull/Push": "B", "Hit a Hole": "B", "Keep It In": "B", "Batter's Eye": "AA", "Placement": "B", "On Base %": "B", "Range": "A", "Arm": "A", "Error %": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "B", "Opposite-Field Power": "Major+", "Lift / Launch Angle": "Major+", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "B+"}, "teamName": "Primetime", "guest": true, "bf": {"GM": 19, "PA": 65, "AB": 60, "H": 28, "1B": 14, "2B": 6, "3B": 2, "HR": 6, "RBI": 28, "R": 18, "BB": 5, "K": 2, "IF 1B": 0, "GR 2B": 0, "GO": 6, "GIDP": 1, "OF FLY OUT": 16, "IF POP OUT": 2, "LINE OUT": 1, "FOUL OUT": 1, "SAC FLY": 0, "FC": 1, "AVG": ".467", "OBP": ".508", "SLG": ".933", "HR%": "9.2%", "BIP OUTS": 27, "GO%": "25.9%", "OF FLY%": "59.3%", "IF POP%": "7.4%", "LINE%": "3.7%"}},{"name": "Josh Cardwell", "lefty": false, "speed": 65, "power": 89, "eye": 48, "bat": 71, "pos": "EH", "htIn": 77, "wt": 272, "grp": "Worshams", "prof": {"team": "Worshams", "class": "AA", "first": "Josh", "last": "Cardwell", "ht": "6' 5\"", "wt": "272", "prv": "AA", "pos1": "", "pos2": "", "no": "16", "tourn": "7", "bats": "R", "throws": "R", "nick": "Cardi, Cwell"}, "abil": {"Power": "Major+", "Line Drive": "AA-", "Gap and Go": "A-", "Cut/Backspin": "Watch List-", "Pull/Push": "AA-", "Hit a Hole": "AA-", "Keep It In": "AA-", "Batter's Eye": "B+", "Placement": "AA-", "On Base %": "AA-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA-", "Opposite-Field Power": "Major+", "Lift / Launch Angle": "Major+", "Two-Out Hitting": "Watch List+", "Streakiness": "A", "Clutch": "A"}, "teamName": "Worshams", "guest": true, "bf": {"GM": 42, "PA": 177, "AB": 162, "H": 101, "1B": 37, "2B": 14, "3B": 4, "HR": 46, "RBI": 141, "R": 95, "BB": 12, "K": 0, "IF 1B": 2, "GR 2B": 0, "GO": 10, "GIDP": 1, "OF FLY OUT": 30, "IF POP OUT": 7, "LINE OUT": 4, "FOUL OUT": 2, "SAC FLY": 3, "FC": 6, "AVG": ".623", "OBP": ".638", "SLG": "1.611", "HR%": "26.0%", "BIP OUTS": 54, "GO%": "20.4%", "OF FLY%": "55.6%", "IF POP%": "13.0%", "LINE%": "7.4%"}},{"name": "David Chabut", "lefty": false, "speed": 65, "power": 65, "eye": 55, "bat": 61, "pos": "Infield", "htIn": 72, "wt": 195, "grp": "Worshams", "prof": {"team": "Worshams", "class": "AA", "first": "David", "last": "Chabut", "ht": "6' 0\"", "wt": "195", "prv": "AA", "pos1": "Infield", "pos2": "Outfield", "no": "77", "tourn": "9", "bats": "R", "throws": "R", "nick": "Chewy"}, "abil": {"Power": "AA", "Line Drive": "B+", "Gap and Go": "A+", "Cut/Backspin": "A", "Pull/Push": "B+", "Hit a Hole": "B+", "Keep It In": "B+", "Batter's Eye": "A", "Placement": "B+", "On Base %": "B+", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "B+", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "B-"}, "teamName": "Worshams", "guest": true, "bf": {"GM": 18, "PA": 60, "AB": 55, "H": 22, "1B": 14, "2B": 3, "3B": 2, "HR": 3, "RBI": 18, "R": 20, "BB": 5, "K": 0, "IF 1B": 2, "GR 2B": 0, "GO": 7, "GIDP": 0, "OF FLY OUT": 19, "IF POP OUT": 3, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 0, "FC": 3, "AVG": ".400", "OBP": ".450", "SLG": ".691", "HR%": "5.0%", "BIP OUTS": 29, "GO%": "24.1%", "OF FLY%": "65.5%", "IF POP%": "10.3%", "LINE%": "0.0%"}},{"name": "Josh Fyffe", "lefty": false, "speed": 85, "power": 82, "eye": 58, "bat": 73, "pos": "Infield", "htIn": 73, "wt": 220, "grp": "Worshams", "prof": {"team": "Worshams", "class": "AA", "first": "Josh", "last": "Fyffe", "ht": "6' 1\"", "wt": "220", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "1", "tourn": "9", "bats": "R", "throws": "R"}, "abil": {"Power": "Major-", "Line Drive": "Major-", "Gap and Go": "Major-", "Cut/Backspin": "Major-", "Pull/Push": "Major-", "Hit a Hole": "Major-", "Keep It In": "Major-", "Batter's Eye": "A+", "Placement": "Major-", "On Base %": "Major-", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Major-", "Opposite-Field Power": "Major-", "Lift / Launch Angle": "Major-", "Two-Out Hitting": "Major+", "Streakiness": "B", "Clutch": "Major-"}, "teamName": "Worshams", "guest": true, "bf": {"GM": 63, "PA": 254, "AB": 225, "H": 123, "1B": 36, "2B": 32, "3B": 8, "HR": 47, "RBI": 115, "R": 118, "BB": 25, "K": 8, "IF 1B": 4, "GR 2B": 0, "GO": 8, "GIDP": 1, "OF FLY OUT": 61, "IF POP OUT": 6, "LINE OUT": 8, "FOUL OUT": 0, "SAC FLY": 4, "FC": 3, "AVG": ".547", "OBP": ".583", "SLG": "1.387", "HR%": "18.5%", "BIP OUTS": 84, "GO%": "10.7%", "OF FLY%": "72.6%", "IF POP%": "7.1%", "LINE%": "9.5%"}},{"name": "Scott Hartling", "lefty": false, "speed": 85, "power": 89, "eye": 52, "bat": 74, "pos": "Outfield", "htIn": 75, "wt": 250, "grp": "Worshams", "prof": {"team": "Worshams", "class": "AA", "first": "Scott", "last": "Hartling", "ht": "6' 3\"", "wt": "250", "prv": "Major", "pos1": "Outfield", "pos2": "Utility", "no": "42", "tourn": "9", "bats": "R", "throws": "R"}, "abil": {"Power": "Major+", "Line Drive": "Watch List+", "Gap and Go": "Watch List-", "Cut/Backspin": "Major+", "Pull/Push": "Watch List+", "Hit a Hole": "Watch List+", "Keep It In": "Watch List+", "Batter's Eye": "A-", "Placement": "Watch List+", "On Base %": "Watch List+", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Watch List+", "Opposite-Field Power": "Major+", "Lift / Launch Angle": "Major+", "Two-Out Hitting": "Major-", "Streakiness": "A-", "Clutch": "Major"}, "teamName": "Worshams", "guest": true, "bf": {"GM": 39, "PA": 156, "AB": 146, "H": 89, "1B": 32, "2B": 21, "3B": 5, "HR": 31, "RBI": 93, "R": 79, "BB": 7, "K": 0, "IF 1B": 0, "GR 2B": 0, "GO": 8, "GIDP": 2, "OF FLY OUT": 30, "IF POP OUT": 4, "LINE OUT": 4, "FOUL OUT": 0, "SAC FLY": 3, "FC": 3, "AVG": ".610", "OBP": ".615", "SLG": "1.459", "HR%": "19.9%", "BIP OUTS": 48, "GO%": "20.8%", "OF FLY%": "62.5%", "IF POP%": "8.3%", "LINE%": "8.3%"}},{"name": "Dagmar Pena", "lefty": false, "speed": 65, "power": 69, "eye": 52, "bat": 63, "pos": "Infield", "htIn": 72, "wt": 197, "grp": "Worshams", "prof": {"team": "Worshams", "class": "AA", "first": "Dagmar", "last": "Pena", "ht": "6' 0\"", "wt": "197", "prv": "AA", "pos1": "Infield", "pos2": "Infield", "no": "1", "tourn": "9", "bats": "R", "throws": "R", "nick": "Swaggy"}, "abil": {"Power": "AA+", "Line Drive": "A-", "Gap and Go": "A", "Cut/Backspin": "AA-", "Pull/Push": "A-", "Hit a Hole": "A-", "Keep It In": "A-", "Batter's Eye": "A-", "Placement": "A-", "On Base %": "A-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A-", "Opposite-Field Power": "AA+", "Lift / Launch Angle": "AA+", "Two-Out Hitting": "AA", "Streakiness": "AA+", "Clutch": "A"}, "teamName": "Worshams", "guest": true, "bf": {"GM": 62, "PA": 243, "AB": 236, "H": 139, "1B": 34, "2B": 39, "3B": 11, "HR": 55, "RBI": 162, "R": 112, "BB": 6, "K": 3, "IF 1B": 3, "GR 2B": 0, "GO": 9, "GIDP": 1, "OF FLY OUT": 53, "IF POP OUT": 2, "LINE OUT": 10, "FOUL OUT": 0, "SAC FLY": 1, "FC": 11, "AVG": ".589", "OBP": ".597", "SLG": "1.547", "HR%": "22.6%", "BIP OUTS": 75, "GO%": "13.3%", "OF FLY%": "70.7%", "IF POP%": "2.7%", "LINE%": "13.3%"}},{"name": "Greg Popatak", "lefty": true, "speed": 65, "power": 48, "eye": 69, "bat": 73, "pos": "EH", "htIn": 74, "wt": 220, "grp": "Worshams", "prof": {"team": "Worshams", "class": "AA", "first": "Greg", "last": "Popatak", "ht": "6' 2\"", "wt": "220", "prv": "AA", "pos1": "", "pos2": "", "no": "25", "tourn": "7", "bats": "L", "throws": "R", "nick": "Pop"}, "abil": {"Power": "B+", "Line Drive": "Elite", "Gap and Go": "Elite", "Cut/Backspin": "A-", "Pull/Push": "Elite", "Hit a Hole": "Elite", "Keep It In": "Elite", "Batter's Eye": "AA+", "Placement": "Elite", "On Base %": "Elite", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Elite", "Opposite-Field Power": "B+", "Lift / Launch Angle": "B+", "Two-Out Hitting": "AA-", "Streakiness": "Watch List-", "Clutch": "A-"}, "teamName": "Worshams", "guest": true, "bf": {"GM": 29, "PA": 108, "AB": 93, "H": 55, "1B": 24, "2B": 17, "3B": 6, "HR": 8, "RBI": 41, "R": 46, "BB": 14, "K": 1, "IF 1B": 3, "GR 2B": 0, "GO": 7, "GIDP": 0, "OF FLY OUT": 23, "IF POP OUT": 0, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 1, "FC": 3, "AVG": ".591", "OBP": ".639", "SLG": "1.161", "HR%": "7.4%", "BIP OUTS": 33, "GO%": "21.2%", "OF FLY%": "69.7%", "IF POP%": "0.0%", "LINE%": "9.1%"}},{"name": "Adrian Ramos", "lefty": false, "speed": 65, "power": 65, "eye": 79, "bat": 67, "pos": "Outfield", "htIn": 68, "wt": 180, "grp": "Worshams", "prof": {"team": "Worshams", "class": "AA", "first": "Adrian", "last": "Ramos", "ht": "5' 8\"", "wt": "180", "prv": "AA", "pos1": "Outfield", "pos2": "Infield", "no": "7", "tourn": "6", "bats": "R", "throws": "R", "nick": "AR"}, "abil": {"Power": "AA", "Line Drive": "AA-", "Gap and Go": "Major", "Cut/Backspin": "A+", "Pull/Push": "AA-", "Hit a Hole": "AA-", "Keep It In": "AA-", "Batter's Eye": "Watch List+", "Placement": "AA-", "On Base %": "AA-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA-", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "B+"}, "teamName": "Worshams", "guest": true, "bf": {"GM": 20, "PA": 72, "AB": 66, "H": 38, "1B": 10, "2B": 11, "3B": 7, "HR": 10, "RBI": 36, "R": 34, "BB": 5, "K": 0, "IF 1B": 0, "GR 2B": 0, "GO": 4, "GIDP": 0, "OF FLY OUT": 18, "IF POP OUT": 2, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 1, "FC": 2, "AVG": ".576", "OBP": ".597", "SLG": "1.409", "HR%": "13.9%", "BIP OUTS": 27, "GO%": "14.8%", "OF FLY%": "66.7%", "IF POP%": "7.4%", "LINE%": "11.1%"}},{"name": "Jordan Robinson", "lefty": false, "speed": 65, "power": 69, "eye": 52, "bat": 59, "pos": "Infield", "htIn": 75, "wt": 235, "grp": "Worshams", "prof": {"team": "Worshams", "class": "AA", "first": "Jordan", "last": "Robinson", "ht": "6' 3\"", "wt": "235", "prv": "AA", "pos1": "Infield", "pos2": "Outfield", "no": "3", "tourn": "8", "bats": "R", "throws": "R", "nick": "JRob"}, "abil": {"Power": "AA+", "Line Drive": "C+", "Gap and Go": "A+", "Cut/Backspin": "AA-", "Pull/Push": "C+", "Hit a Hole": "C+", "Keep It In": "C+", "Batter's Eye": "A-", "Placement": "C+", "On Base %": "C+", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "C+", "Opposite-Field Power": "AA+", "Lift / Launch Angle": "AA+", "Two-Out Hitting": "A-", "Streakiness": "Major-", "Clutch": "A"}, "teamName": "Worshams", "guest": true, "bf": {"GM": 47, "PA": 180, "AB": 153, "H": 75, "1B": 30, "2B": 15, "3B": 3, "HR": 27, "RBI": 86, "R": 79, "BB": 26, "K": 2, "IF 1B": 1, "GR 2B": 0, "GO": 14, "GIDP": 0, "OF FLY OUT": 37, "IF POP OUT": 6, "LINE OUT": 6, "FOUL OUT": 0, "SAC FLY": 1, "FC": 5, "AVG": ".490", "OBP": ".561", "SLG": "1.157", "HR%": "15.0%", "BIP OUTS": 63, "GO%": "22.2%", "OF FLY%": "58.7%", "IF POP%": "9.5%", "LINE%": "9.5%"}},{"name": "Casey Scoggins", "lefty": true, "speed": 65, "power": 45, "eye": 42, "bat": 62, "pos": "Outfield", "htIn": 70, "wt": 205, "grp": "Worshams", "prof": {"team": "Worshams", "class": "AA", "first": "Casey", "last": "Scoggins", "ht": "5' 10\"", "wt": "205", "prv": "AA", "pos1": "Outfield", "pos2": "Outfield", "no": "8", "tourn": "9", "bats": "L", "throws": "L"}, "abil": {"Power": "B", "Line Drive": "Watch List-", "Gap and Go": "Elite-", "Cut/Backspin": "A-", "Pull/Push": "Watch List-", "Hit a Hole": "Watch List-", "Keep It In": "Watch List-", "Batter's Eye": "B-", "Placement": "Watch List-", "On Base %": "Watch List-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Watch List-", "Opposite-Field Power": "B", "Lift / Launch Angle": "B", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "A"}, "teamName": "Worshams", "guest": true, "bf": {"GM": 36, "PA": 138, "AB": 128, "H": 78, "1B": 44, "2B": 22, "3B": 7, "HR": 5, "RBI": 54, "R": 66, "BB": 8, "K": 2, "IF 1B": 3, "GR 2B": 0, "GO": 12, "GIDP": 0, "OF FLY OUT": 16, "IF POP OUT": 3, "LINE OUT": 5, "FOUL OUT": 0, "SAC FLY": 2, "FC": 7, "AVG": ".609", "OBP": ".623", "SLG": "1.008", "HR%": "3.6%", "BIP OUTS": 36, "GO%": "33.3%", "OF FLY%": "44.4%", "IF POP%": "8.3%", "LINE%": "13.9%"}},{"name": "Orlando Castillo", "lefty": false, "speed": 85, "power": 58, "eye": 52, "bat": 64, "pos": "Infield", "htIn": 70, "wt": 220, "grp": "Envy AA", "prof": {"team": "Envy AA", "class": "AA", "first": "Orlando", "last": "Castillo", "ht": "", "wt": "220", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "16", "tourn": "5", "bats": "R", "throws": "R"}, "abil": {"Power": "A+", "Line Drive": "A+", "Gap and Go": "A+", "Cut/Backspin": "Watch List+", "Pull/Push": "A+", "Hit a Hole": "A+", "Keep It In": "A+", "Batter's Eye": "A-", "Placement": "A+", "On Base %": "A+", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A+", "Opposite-Field Power": "A+", "Lift / Launch Angle": "A+", "Two-Out Hitting": "Elite", "Streakiness": "C+", "Clutch": "Elite"}, "teamName": "Envy AA", "guest": true, "bf": {"GM": 43, "PA": 170, "AB": 161, "H": 93, "1B": 41, "2B": 21, "3B": 7, "HR": 24, "RBI": 76, "R": 76, "BB": 7, "K": 0, "IF 1B": 4, "GR 2B": 1, "GO": 12, "GIDP": 1, "OF FLY OUT": 41, "IF POP OUT": 3, "LINE OUT": 2, "FOUL OUT": 1, "SAC FLY": 2, "FC": 6, "AVG": ".578", "OBP": ".588", "SLG": "1.242", "HR%": "14.1%", "BIP OUTS": 60, "GO%": "21.7%", "OF FLY%": "68.3%", "IF POP%": "5.0%", "LINE%": "3.3%"}},{"name": "Zachary Sterry", "lefty": true, "speed": 65, "power": 79, "eye": 62, "bat": 78, "pos": "Infield", "htIn": 72, "wt": 265, "grp": "Envy AA", "prof": {"team": "Envy AA", "class": "AA", "first": "Zachary", "last": "Sterry", "ht": "6' 0\"", "wt": "265", "prv": "AA", "pos1": "Infield", "pos2": "Infield", "no": "5", "tourn": "4", "bats": "L", "throws": "R"}, "abil": {"Power": "Watch List+", "Line Drive": "Elite-", "Gap and Go": "B", "Cut/Backspin": "AA", "Pull/Push": "Elite-", "Hit a Hole": "Elite-", "Keep It In": "Elite-", "Batter's Eye": "AA-", "Placement": "Elite-", "On Base %": "Elite-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Elite-", "Opposite-Field Power": "Watch List+", "Lift / Launch Angle": "Watch List+", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "B+"}, "teamName": "Envy AA", "guest": true, "bf": {"GM": 18, "PA": 70, "AB": 59, "H": 33, "1B": 18, "2B": 4, "3B": 3, "HR": 8, "RBI": 29, "R": 30, "BB": 8, "K": 2, "IF 1B": 1, "GR 2B": 0, "GO": 0, "GIDP": 0, "OF FLY OUT": 12, "IF POP OUT": 4, "LINE OUT": 3, "FOUL OUT": 1, "SAC FLY": 3, "FC": 2, "AVG": ".559", "OBP": ".586", "SLG": "1.136", "HR%": "11.4%", "BIP OUTS": 20, "GO%": "0.0%", "OF FLY%": "60.0%", "IF POP%": "20.0%", "LINE%": "15.0%"}},{"name": "Nathan McGray", "lefty": false, "speed": 65, "power": 85, "eye": 55, "bat": 62, "pos": "Catcher", "htIn": 75, "wt": 230, "grp": "Envy AA", "prof": {"team": "Envy AA", "class": "AA", "first": "Nathan", "last": "McGray", "ht": "6' 3\"", "wt": "230", "prv": "AA", "pos1": "Catcher", "pos2": "Infield", "no": "4", "tourn": "2", "bats": "R", "throws": "R", "nick": "Nate"}, "abil": {"Power": "Major", "Line Drive": "C+", "Gap and Go": "A", "Cut/Backspin": "AA", "Pull/Push": "C+", "Hit a Hole": "C+", "Keep It In": "C+", "Batter's Eye": "A", "Placement": "C+", "On Base %": "C+", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "C+", "Opposite-Field Power": "Major", "Lift / Launch Angle": "Major", "Two-Out Hitting": "C", "Streakiness": "Elite+", "Clutch": "B-"}, "teamName": "Envy AA", "guest": true, "bf": {"GM": 24, "PA": 75, "AB": 69, "H": 34, "1B": 15, "2B": 6, "3B": 1, "HR": 12, "RBI": 42, "R": 32, "BB": 5, "K": 1, "IF 1B": 0, "GR 2B": 0, "GO": 7, "GIDP": 0, "OF FLY OUT": 19, "IF POP OUT": 3, "LINE OUT": 1, "FOUL OUT": 0, "SAC FLY": 1, "FC": 3, "AVG": ".493", "OBP": ".520", "SLG": "1.130", "HR%": "16.0%", "BIP OUTS": 30, "GO%": "23.3%", "OF FLY%": "63.3%", "IF POP%": "10.0%", "LINE%": "3.3%"}},{"name": "Joe Boland", "lefty": false, "speed": 85, "power": 99, "eye": 38, "bat": 80, "pos": "Infield", "htIn": 71, "wt": 265, "grp": "Envy AA", "prof": {"team": "Envy AA", "class": "AA", "first": "Joe", "last": "Boland", "ht": "5' 11\"", "wt": "265", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "52", "tourn": "6", "bats": "R", "throws": "R", "nick": "Jobo"}, "abil": {"Power": "Elite+", "Line Drive": "C+", "Gap and Go": "C+", "Cut/Backspin": "Major", "Pull/Push": "C+", "Hit a Hole": "C+", "Keep It In": "C+", "Batter's Eye": "C+", "Placement": "C+", "On Base %": "C+", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "C+", "Opposite-Field Power": "Elite+", "Lift / Launch Angle": "Elite+", "Two-Out Hitting": "Watch List", "Streakiness": "A+", "Clutch": "AA+"}, "teamName": "Envy AA", "guest": true, "bf": {"GM": 56, "PA": 239, "AB": 202, "H": 107, "1B": 39, "2B": 23, "3B": 3, "HR": 42, "RBI": 110, "R": 108, "BB": 32, "K": 0, "IF 1B": 3, "GR 2B": 0, "GO": 22, "GIDP": 3, "OF FLY OUT": 40, "IF POP OUT": 8, "LINE OUT": 11, "FOUL OUT": 0, "SAC FLY": 5, "FC": 3, "AVG": ".530", "OBP": ".582", "SLG": "1.297", "HR%": "17.6%", "BIP OUTS": 84, "GO%": "29.8%", "OF FLY%": "47.6%", "IF POP%": "9.5%", "LINE%": "13.1%"}},{"name": "Daniel Kirkwood", "lefty": true, "speed": 85, "power": 48, "eye": 85, "bat": 70, "pos": "Outfield", "htIn": 72, "wt": 195, "grp": "Envy AA", "prof": {"team": "Envy AA", "class": "AA", "first": "Daniel", "last": "Kirkwood", "ht": "6' 0\"", "wt": "195", "prv": "Major", "pos1": "Outfield", "pos2": "Pitcher", "no": "3", "tourn": "15", "bats": "L", "throws": "L", "nick": "DK"}, "abil": {"Power": "B+", "Line Drive": "Watch List+", "Gap and Go": "Elite-", "Cut/Backspin": "Watch List-", "Pull/Push": "Watch List+", "Hit a Hole": "Watch List+", "Keep It In": "Watch List+", "Batter's Eye": "Major", "Placement": "Watch List+", "On Base %": "Watch List+", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "Watch List", "Deception": "D", "Experience": "Watch List", "Contact": "Watch List+", "Opposite-Field Power": "B+", "Lift / Launch Angle": "B+", "Two-Out Hitting": "Elite-", "Streakiness": "B-", "Clutch": "Elite"}, "teamName": "Envy AA", "guest": true, "bf": {"GM": 37, "PA": 156, "AB": 131, "H": 81, "1B": 42, "2B": 25, "3B": 5, "HR": 9, "RBI": 41, "R": 77, "BB": 24, "K": 4, "IF 1B": 2, "GR 2B": 1, "GO": 13, "GIDP": 1, "OF FLY OUT": 17, "IF POP OUT": 3, "LINE OUT": 5, "FOUL OUT": 0, "SAC FLY": 1, "FC": 7, "AVG": ".618", "OBP": ".673", "SLG": "1.092", "HR%": "5.8%", "BIP OUTS": 39, "GO%": "35.9%", "OF FLY%": "43.6%", "IF POP%": "7.7%", "LINE%": "12.8%"}},{"name": "Carlin Yoder", "lefty": false, "speed": 65, "power": 52, "eye": 85, "bat": 74, "pos": "Outfield", "htIn": 70, "wt": 185, "grp": "Envy AA", "prof": {"team": "Envy AA", "class": "AA", "first": "Carlin", "last": "Yoder", "ht": "5' 10\"", "wt": "185", "prv": "AA", "pos1": "Outfield", "pos2": "Outfield", "no": "30", "tourn": "5", "bats": "R", "throws": "R"}, "abil": {"Power": "A-", "Line Drive": "Elite-", "Gap and Go": "Elite-", "Cut/Backspin": "A", "Pull/Push": "Elite-", "Hit a Hole": "Elite-", "Keep It In": "Elite-", "Batter's Eye": "Major", "Placement": "Elite-", "On Base %": "Elite-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Elite-", "Opposite-Field Power": "A-", "Lift / Launch Angle": "A-", "Two-Out Hitting": "AA", "Streakiness": "AA+", "Clutch": "A"}, "teamName": "Envy AA", "guest": true, "bf": {"GM": 31, "PA": 126, "AB": 109, "H": 52, "1B": 31, "2B": 16, "3B": 5, "HR": 0, "RBI": 37, "R": 44, "BB": 16, "K": 3, "IF 1B": 1, "GR 2B": 0, "GO": 8, "GIDP": 0, "OF FLY OUT": 33, "IF POP OUT": 2, "LINE OUT": 4, "FOUL OUT": 0, "SAC FLY": 1, "FC": 4, "AVG": ".477", "OBP": ".540", "SLG": ".716", "HR%": "0.0%", "BIP OUTS": 47, "GO%": "17.0%", "OF FLY%": "70.2%", "IF POP%": "4.3%", "LINE%": "8.5%"}},{"name": "Orlando Olivera", "lefty": false, "speed": 85, "power": 85, "eye": 69, "bat": 76, "pos": "Outfield", "htIn": 72, "wt": 230, "grp": "I-57 Roofing", "prof": {"team": "I-57 Roofing", "class": "AA", "first": "Orlando", "last": "Olivera", "ht": "6' 0\"", "wt": "230", "prv": "Major", "pos1": "Outfield", "pos2": "Outfield", "no": "9", "tourn": "10", "bats": "R", "throws": "R", "nick": "O"}, "abil": {"Power": "Major", "Line Drive": "Major", "Gap and Go": "AA+", "Cut/Backspin": "Watch List+", "Pull/Push": "Major", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "AA+", "Placement": "Major", "On Base %": "Major", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Major", "Opposite-Field Power": "Major", "Lift / Launch Angle": "Major", "Two-Out Hitting": "Watch List+", "Streakiness": "A", "Clutch": "AA+"}, "teamName": "I-57 Roofing", "guest": true, "bf": {"GM": 40, "PA": 174, "AB": 153, "H": 84, "1B": 38, "2B": 18, "3B": 3, "HR": 25, "RBI": 80, "R": 76, "BB": 19, "K": 2, "IF 1B": 2, "GR 2B": 0, "GO": 18, "GIDP": 2, "OF FLY OUT": 34, "IF POP OUT": 4, "LINE OUT": 1, "FOUL OUT": 3, "SAC FLY": 2, "FC": 3, "AVG": ".549", "OBP": ".592", "SLG": "1.196", "HR%": "14.4%", "BIP OUTS": 62, "GO%": "32.3%", "OF FLY%": "54.8%", "IF POP%": "6.5%", "LINE%": "1.6%"}},{"name": "Adam Ussery", "lefty": false, "speed": 85, "power": 52, "eye": 65, "bat": 66, "pos": "Infield", "htIn": 69, "wt": 190, "grp": "I-57 Roofing", "prof": {"team": "I-57 Roofing", "class": "AA", "first": "Adam", "last": "Ussery", "ht": "5' 9\"", "wt": "190", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "4", "tourn": "10", "bats": "R", "throws": "R"}, "abil": {"Power": "A-", "Line Drive": "AA", "Gap and Go": "Watch List+", "Cut/Backspin": "Watch List-", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "AA", "Placement": "AA", "On Base %": "AA", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA", "Opposite-Field Power": "A-", "Lift / Launch Angle": "A-", "Two-Out Hitting": "Major+", "Streakiness": "B", "Clutch": "Major+"}, "teamName": "I-57 Roofing", "guest": true, "bf": {"GM": 44, "PA": 168, "AB": 154, "H": 94, "1B": 40, "2B": 28, "3B": 6, "HR": 20, "RBI": 76, "R": 80, "BB": 12, "K": 0, "IF 1B": 0, "GR 2B": 0, "GO": 11, "GIDP": 1, "OF FLY OUT": 37, "IF POP OUT": 1, "LINE OUT": 4, "FOUL OUT": 0, "SAC FLY": 2, "FC": 5, "AVG": ".610", "OBP": ".631", "SLG": "1.260", "HR%": "11.9%", "BIP OUTS": 54, "GO%": "22.2%", "OF FLY%": "68.5%", "IF POP%": "1.9%", "LINE%": "7.4%"}},{"name": "David Yoder", "lefty": false, "speed": 65, "power": 69, "eye": 82, "bat": 73, "pos": "Outfield", "htIn": 70, "wt": 190, "grp": "I-57 Roofing", "prof": {"team": "I-57 Roofing", "class": "AA", "first": "David", "last": "Yoder", "ht": "5' 10\"", "wt": "190", "prv": "AA", "pos1": "Outfield", "pos2": "Outfield", "no": "7", "tourn": "10", "bats": "R", "throws": "R", "nick": "Davy"}, "abil": {"Power": "AA+", "Line Drive": "Major-", "Gap and Go": "Major", "Cut/Backspin": "AA-", "Pull/Push": "Major-", "Hit a Hole": "Major-", "Keep It In": "Major-", "Batter's Eye": "Major-", "Placement": "Major-", "On Base %": "Major-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Major-", "Opposite-Field Power": "AA+", "Lift / Launch Angle": "AA+", "Two-Out Hitting": "Watch List+", "Streakiness": "A", "Clutch": "A-"}, "teamName": "I-57 Roofing", "guest": true, "bf": {"GM": 30, "PA": 114, "AB": 99, "H": 51, "1B": 35, "2B": 13, "3B": 2, "HR": 1, "RBI": 24, "R": 40, "BB": 12, "K": 6, "IF 1B": 0, "GR 2B": 0, "GO": 6, "GIDP": 0, "OF FLY OUT": 22, "IF POP OUT": 2, "LINE OUT": 3, "FOUL OUT": 1, "SAC FLY": 3, "FC": 8, "AVG": ".515", "OBP": ".553", "SLG": ".717", "HR%": "0.9%", "BIP OUTS": 34, "GO%": "17.6%", "OF FLY%": "64.7%", "IF POP%": "5.9%", "LINE%": "8.8%"}},{"name": "Steven Hendrickson", "lefty": false, "speed": 65, "power": 69, "eye": 82, "bat": 63, "pos": "Infield", "htIn": 69, "wt": 180, "grp": "WestPoint", "prof": {"team": "WestPoint", "class": "AA", "first": "Steven", "last": "Hendrickson", "ht": "5' 9\"", "wt": "180", "prv": "AA", "pos1": "Infield", "pos2": "Outfield", "no": "23", "tourn": "8", "bats": "R", "throws": "R"}, "abil": {"Power": "AA+", "Line Drive": "B", "Gap and Go": "AA+", "Cut/Backspin": "Watch List", "Pull/Push": "B", "Hit a Hole": "B", "Keep It In": "B", "Batter's Eye": "Major-", "Placement": "B", "On Base %": "B", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "B", "Opposite-Field Power": "AA+", "Lift / Launch Angle": "AA+", "Two-Out Hitting": "Watch List-", "Streakiness": "AA-", "Clutch": "Watch List+"}, "teamName": "WestPoint", "guest": true, "bf": {"GM": 40, "PA": 146, "AB": 133, "H": 73, "1B": 36, "2B": 19, "3B": 6, "HR": 12, "RBI": 60, "R": 65, "BB": 9, "K": 0, "IF 1B": 1, "GR 2B": 0, "GO": 5, "GIDP": 0, "OF FLY OUT": 49, "IF POP OUT": 3, "LINE OUT": 1, "FOUL OUT": 0, "SAC FLY": 4, "FC": 1, "AVG": ".549", "OBP": ".562", "SLG": "1.053", "HR%": "8.2%", "BIP OUTS": 58, "GO%": "8.6%", "OF FLY%": "84.5%", "IF POP%": "5.2%", "LINE%": "1.7%"}},{"name": "Kyle Pearson (FL)", "lefty": false, "speed": 85, "power": 99, "eye": 82, "bat": 74, "pos": "Infield", "htIn": 73, "wt": 215, "grp": "WestPoint", "prof": {"team": "WestPoint", "class": "AA", "first": "Kyle", "last": "Pearson", "ht": "6' 1\"", "wt": "215", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "15", "tourn": "15", "bats": "R", "throws": "R"}, "abil": {"Power": "Elite+", "Line Drive": "A", "Gap and Go": "B", "Cut/Backspin": "Elite+", "Pull/Push": "A", "Hit a Hole": "A", "Keep It In": "A", "Batter's Eye": "Major-", "Placement": "A", "On Base %": "A", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "A", "Opposite-Field Power": "Elite+", "Lift / Launch Angle": "Elite+", "Two-Out Hitting": "Elite", "Streakiness": "C+", "Clutch": "Elite"}, "teamName": "WestPoint", "guest": true, "bf": {"GM": 62, "PA": 242, "AB": 214, "H": 124, "1B": 34, "2B": 17, "3B": 2, "HR": 71, "RBI": 144, "R": 124, "BB": 24, "K": 2, "IF 1B": 2, "GR 2B": 0, "GO": 17, "GIDP": 1, "OF FLY OUT": 46, "IF POP OUT": 7, "LINE OUT": 7, "FOUL OUT": 1, "SAC FLY": 4, "FC": 5, "AVG": ".579", "OBP": ".612", "SLG": "1.673", "HR%": "29.3%", "BIP OUTS": 79, "GO%": "22.8%", "OF FLY%": "58.2%", "IF POP%": "8.9%", "LINE%": "8.9%"}},{"name": "Ryan Ramirez", "lefty": false, "speed": 85, "power": 96, "eye": 75, "bat": 70, "pos": "Infield", "htIn": 75, "wt": 240, "grp": "WestPoint", "prof": {"team": "WestPoint", "class": "AA", "first": "Ryan", "last": "Ramirez", "ht": "6' 3\"", "wt": "240", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "2", "tourn": "12", "bats": "R", "throws": "R", "nick": "Rook"}, "abil": {"Power": "Elite", "Line Drive": "B+", "Gap and Go": "B-", "Cut/Backspin": "Elite-", "Pull/Push": "B+", "Hit a Hole": "B+", "Keep It In": "B+", "Batter's Eye": "Watch List", "Placement": "B+", "On Base %": "B+", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "B+", "Opposite-Field Power": "Elite", "Lift / Launch Angle": "Elite", "Two-Out Hitting": "Major", "Streakiness": "B+", "Clutch": "Major+"}, "teamName": "WestPoint", "guest": true, "bf": {"GM": 31, "PA": 136, "AB": 124, "H": 69, "1B": 19, "2B": 16, "3B": 0, "HR": 34, "RBI": 90, "R": 68, "BB": 9, "K": 3, "IF 1B": 0, "GR 2B": 0, "GO": 3, "GIDP": 4, "OF FLY OUT": 34, "IF POP OUT": 4, "LINE OUT": 0, "FOUL OUT": 1, "SAC FLY": 3, "FC": 4, "AVG": ".556", "OBP": ".574", "SLG": "1.508", "HR%": "25.0%", "BIP OUTS": 46, "GO%": "15.2%", "OF FLY%": "73.9%", "IF POP%": "8.7%", "LINE%": "0.0%"}},{"name": "Tyler Cowles", "lefty": false, "speed": 65, "power": 69, "eye": 82, "bat": 70, "pos": "Outfield", "htIn": 70, "wt": 215, "grp": "WestPoint", "prof": {"team": "WestPoint", "class": "AA", "first": "Tyler", "last": "Cowles", "ht": "5' 10\"", "wt": "215", "prv": "AA", "pos1": "Outfield", "pos2": "Pitcher", "no": "12", "tourn": "5", "bats": "R", "throws": "R", "nick": "TC"}, "abil": {"Power": "AA+", "Line Drive": "Watch List-", "Gap and Go": "B+", "Cut/Backspin": "AA-", "Pull/Push": "Watch List-", "Hit a Hole": "Watch List-", "Keep It In": "Watch List-", "Batter's Eye": "Major-", "Placement": "Watch List-", "On Base %": "Watch List-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Watch List-", "Opposite-Field Power": "AA+", "Lift / Launch Angle": "AA+", "Two-Out Hitting": "AA", "Streakiness": "AA+", "Clutch": "A"}, "teamName": "WestPoint", "guest": true, "bf": {"GM": 48, "PA": 203, "AB": 171, "H": 93, "1B": 37, "2B": 20, "3B": 8, "HR": 28, "RBI": 92, "R": 98, "BB": 32, "K": 0, "IF 1B": 0, "GR 2B": 0, "GO": 9, "GIDP": 2, "OF FLY OUT": 46, "IF POP OUT": 2, "LINE OUT": 5, "FOUL OUT": 1, "SAC FLY": 0, "FC": 5, "AVG": ".544", "OBP": ".616", "SLG": "1.246", "HR%": "13.8%", "BIP OUTS": 65, "GO%": "16.9%", "OF FLY%": "70.8%", "IF POP%": "3.1%", "LINE%": "7.7%"}},{"name": "Joseph Kampfer", "lefty": false, "speed": 65, "power": 52, "eye": 42, "bat": 70, "pos": "Outfield", "htIn": 73, "wt": 205, "grp": "WestPoint", "prof": {"team": "WestPoint", "class": "AA", "first": "Joseph", "last": "Kampfer", "ht": "6' 1\"", "wt": "205", "prv": "AA", "pos1": "Outfield", "pos2": "Outfield", "no": "41", "tourn": "7", "bats": "R", "throws": "R", "nick": "Joey"}, "abil": {"Power": "A-", "Line Drive": "Elite-", "Gap and Go": "Elite-", "Cut/Backspin": "AA-", "Pull/Push": "Elite-", "Hit a Hole": "Elite-", "Keep It In": "Elite-", "Batter's Eye": "B-", "Placement": "Elite-", "On Base %": "Elite-", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Elite-", "Opposite-Field Power": "A-", "Lift / Launch Angle": "A-", "Two-Out Hitting": "Major", "Streakiness": "B+", "Clutch": "Watch List-"}, "teamName": "WestPoint", "guest": true, "bf": {"GM": 60, "PA": 246, "AB": 236, "H": 141, "1B": 45, "2B": 44, "3B": 15, "HR": 37, "RBI": 127, "R": 113, "BB": 9, "K": 1, "IF 1B": 1, "GR 2B": 0, "GO": 17, "GIDP": 3, "OF FLY OUT": 59, "IF POP OUT": 4, "LINE OUT": 1, "FOUL OUT": 1, "SAC FLY": 1, "FC": 4, "AVG": ".597", "OBP": ".610", "SLG": "1.381", "HR%": "15.0%", "BIP OUTS": 85, "GO%": "23.5%", "OF FLY%": "69.4%", "IF POP%": "4.7%", "LINE%": "1.2%"}},{"name": "Kyle Miller", "lefty": false, "speed": 85, "power": 79, "eye": 58, "bat": 62, "pos": "Catcher", "htIn": 69, "wt": 200, "grp": "WestPoint", "prof": {"team": "WestPoint", "class": "AA", "first": "Kyle", "last": "Miller", "ht": "5' 9\"", "wt": "200", "prv": "Major", "pos1": "Catcher", "pos2": "", "no": "18", "tourn": "5", "bats": "R", "throws": "R", "nick": "Cheese"}, "abil": {"Power": "Watch List+", "Line Drive": "B-", "Gap and Go": "C", "Cut/Backspin": "AA+", "Pull/Push": "B-", "Hit a Hole": "B-", "Keep It In": "B-", "Batter's Eye": "A+", "Placement": "B-", "On Base %": "B-", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "B-", "Opposite-Field Power": "Watch List+", "Lift / Launch Angle": "Watch List+", "Two-Out Hitting": "AA-", "Streakiness": "Watch List-", "Clutch": "A"}, "teamName": "WestPoint", "guest": true, "bf": {"GM": 33, "PA": 82, "AB": 74, "H": 41, "1B": 23, "2B": 6, "3B": 2, "HR": 10, "RBI": 40, "R": 26, "BB": 5, "K": 0, "IF 1B": 2, "GR 2B": 0, "GO": 5, "GIDP": 1, "OF FLY OUT": 19, "IF POP OUT": 2, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 3, "FC": 3, "AVG": ".554", "OBP": ".561", "SLG": "1.095", "HR%": "12.2%", "BIP OUTS": 30, "GO%": "20.0%", "OF FLY%": "63.3%", "IF POP%": "6.7%", "LINE%": "10.0%"}},{"name": "Terry Lambright", "lefty": false, "speed": 85, "power": 92, "eye": 62, "bat": 82, "pos": "Catcher", "htIn": 72, "wt": 215, "grp": "WestPoint", "prof": {"team": "WestPoint", "class": "AA", "first": "Terry", "last": "Lambright", "ht": "", "wt": "", "prv": "Major", "pos1": "Catcher", "pos2": "Outfield", "no": "13", "tourn": "5", "bats": "R", "throws": "R"}, "abil": {"Power": "Elite-", "Line Drive": "Elite+", "Gap and Go": "Watch List+", "Cut/Backspin": "Watch List", "Pull/Push": "Elite+", "Hit a Hole": "Elite+", "Keep It In": "Elite+", "Batter's Eye": "AA-", "Placement": "Elite+", "On Base %": "Elite+", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Elite+", "Opposite-Field Power": "Elite-", "Lift / Launch Angle": "Elite-", "Two-Out Hitting": "Major", "Streakiness": "B+", "Clutch": "A"}, "teamName": "WestPoint", "guest": true, "bf": {"GM": 83, "PA": 363, "AB": 323, "H": 210, "1B": 56, "2B": 50, "3B": 15, "HR": 89, "RBI": 221, "R": 209, "BB": 37, "K": 7, "IF 1B": 5, "GR 2B": 0, "GO": 12, "GIDP": 1, "OF FLY OUT": 74, "IF POP OUT": 3, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 3, "FC": 7, "AVG": ".650", "OBP": ".680", "SLG": "1.724", "HR%": "24.5%", "BIP OUTS": 93, "GO%": "14.0%", "OF FLY%": "79.6%", "IF POP%": "3.2%", "LINE%": "3.2%"}},{"name": "Canaan Baum", "lefty": true, "speed": 65, "power": 75, "eye": 96, "bat": 74, "pos": "Infield", "htIn": 70, "wt": 175, "grp": "WestPoint", "prof": {"team": "WestPoint", "class": "AA", "first": "Canaan", "last": "Baum", "ht": "5' 10\"", "wt": "175", "prv": "AA", "pos1": "Infield", "pos2": "Outfield", "no": "33", "tourn": "7", "bats": "L", "throws": "R", "nick": "CB, CBaum, What What"}, "abil": {"Power": "Watch List", "Line Drive": "Watch List", "Gap and Go": "Elite", "Cut/Backspin": "Watch List", "Pull/Push": "Watch List", "Hit a Hole": "Watch List", "Keep It In": "Watch List", "Batter's Eye": "Elite", "Placement": "Watch List", "On Base %": "Watch List", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "Watch List", "Opposite-Field Power": "Watch List", "Lift / Launch Angle": "Watch List", "Two-Out Hitting": "Watch List-", "Streakiness": "AA-", "Clutch": "Watch List-"}, "teamName": "WestPoint", "guest": true, "bf": {"GM": 50, "PA": 188, "AB": 154, "H": 90, "1B": 44, "2B": 20, "3B": 13, "HR": 13, "RBI": 64, "R": 88, "BB": 33, "K": 1, "IF 1B": 1, "GR 2B": 0, "GO": 6, "GIDP": 0, "OF FLY OUT": 42, "IF POP OUT": 3, "LINE OUT": 1, "FOUL OUT": 1, "SAC FLY": 1, "FC": 6, "AVG": ".584", "OBP": ".654", "SLG": "1.136", "HR%": "6.9%", "BIP OUTS": 53, "GO%": "11.3%", "OF FLY%": "79.2%", "IF POP%": "5.7%", "LINE%": "1.9%"}},{"name": "Misael Tavarez", "lefty": false, "speed": 65, "power": 58, "eye": 42, "bat": 72, "pos": "Infield", "htIn": 78, "wt": 260, "grp": "Creator Team", "prof": {"team": "Creator Team", "class": "AA", "first": "Misael", "last": "Tavarez", "ht": "6' 6\"", "wt": "260", "prv": "AA", "pos1": "Infield", "pos2": "", "no": "27", "tourn": "", "bats": "R", "throws": "R"}, "abil": {"Power": "AA", "Line Drive": "AA", "Gap and Go": "AA", "Cut/Backspin": "AA", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "AA", "Placement": "AA", "On Base %": "AA", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "AA", "Streakiness": "AA", "Clutch": "AA"}, "teamName": "Creator Team", "guest": true, "bf": {"GM": 25, "PA": 99, "AB": 96, "H": 52, "1B": 24, "2B": 13, "3B": 2, "HR": 13, "RBI": 50, "R": 42, "BB": 3, "K": 4, "IF 1B": 0, "GR 2B": 0, "GO": 6, "GIDP": 3, "OF FLY OUT": 20, "IF POP OUT": 5, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 0, "FC": 2, "AVG": ".542", "OBP": ".556", "SLG": "1.125", "HR%": "13.1%", "BIP OUTS": 34, "GO%": "26.5%", "OF FLY%": "58.8%", "IF POP%": "14.7%", "LINE%": "0.0%", "y26": {"GM": 7, "PA": 27, "AB": 26, "H": 14, "1B": 8, "2B": 2, "3B": 0, "HR": 4, "RBI": 12, "R": 12, "BB": 1, "K": 1}}},{"name": "Greg Connell", "lefty": false, "speed": 65, "power": 92, "eye": 45, "bat": 76, "pos": "3B", "htIn": 73, "wt": 220, "bf": {"GM": 75, "PA": 343, "AB": 326, "H": 196, "1B": 74, "2B": 37, "3B": 1, "HR": 84, "RBI": 201, "R": 180, "BB": 17, "K": 2, "IF 1B": 3, "GR 2B": 0, "GO": 29, "GIDP": 4, "OF FLY OUT": 65, "IF POP OUT": 5, "LINE OUT": 10, "FOUL OUT": 3, "SAC FLY": 0, "FC": 8, "AVG": ".601", "OBP": ".621", "SLG": "1.494", "HR%": "24.5%", "BIP OUTS": 113, "GO%": "29.2%", "OF FLY%": "57.5%", "IF POP%": "4.4%", "LINE%": "8.8%", "y26": {"GM": 12, "PA": 48, "AB": 46, "H": 25, "1B": 10, "2B": 5, "3B": 0, "HR": 10, "RBI": 25, "R": 20, "BB": 2, "K": 1}}, "prof": {"team": "Juno Athletics / LSR", "class": "Major", "first": "Greg", "last": "Connell", "ht": "6' 1\"", "wt": "220", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "14", "tourn": "10", "bats": "R", "throws": "R"}, "conf": {"GM": "53", "OB": "199", "PA": "276", "OBA": ".721", "H": "187", "AB": "264", "AVG": ".708", "1B": "67", "2B": "31", "3B": "3", "HR": "86", "RBI": "180", "R": "178", "BB": "12"}, "abil": {"Power": "Elite-", "Line Drive": "Watch List", "Gap and Go": "AA-", "Cut/Backspin": "Elite", "Pull/Push": "Watch List", "Hit a Hole": "Watch List", "Keep It In": "Watch List", "Batter's Eye": "B", "Placement": "Watch List", "On Base %": "Watch List", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "D", "CF": "D", "RF": "D"}, "teamName": "Juno Athletics / LSR", "guest": true},{"name": "Jerry Williams", "lefty": true, "speed": 48, "power": 45, "eye": 55, "bat": 39, "pos": "LF", "htIn": 67, "wt": 185, "bf": {"GM": 30, "PA": 99, "AB": 87, "H": 40, "1B": 21, "2B": 13, "3B": 3, "HR": 3, "RBI": 21, "R": 36, "BB": 11, "K": 2, "IF 1B": 0, "GR 2B": 0, "GO": 10, "GIDP": 1, "OF FLY OUT": 26, "IF POP OUT": 2, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 1, "FC": 3, "AVG": ".460", "OBP": ".515", "SLG": ".782", "HR%": "3.0%", "BIP OUTS": 41, "GO%": "26.8%", "OF FLY%": "63.4%", "IF POP%": "4.9%", "LINE%": "4.9%", "y26": {"GM": 4, "PA": 9, "AB": 9, "H": 5, "1B": 3, "2B": 2, "3B": 0, "HR": 0, "RBI": 2, "R": 2, "BB": 0, "K": 0}}, "prof": {"team": "Juno Athletics / LSR", "class": "Major", "first": "Jerry", "last": "Williams", "ht": "5' 7\"", "wt": "185", "prv": "Major", "pos1": "Pitcher", "pos2": "Outfield", "no": "1", "tourn": "10", "bats": "L", "throws": "R"}, "conf": {"GM": "34", "OB": "51", "PA": "94", "OBA": ".543", "H": "45", "AB": "88", "AVG": ".511", "1B": "25", "2B": "10", "3B": "0", "HR": "10", "RBI": "34", "R": "48", "BB": "6"}, "abil": {"Power": "B", "Line Drive": "B", "Gap and Go": "A", "Cut/Backspin": "A-", "Pull/Push": "B", "Hit a Hole": "B", "Keep It In": "B", "Batter's Eye": "A", "Placement": "B", "On Base %": "B", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "B+", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "D", "1B": "D", "2B": "D", "MI": "D", "SS": "D", "3B": "D", "LF": "Major", "CF": "Major", "RF": "Major"}, "teamName": "Juno Athletics / LSR", "guest": true}, {"name": "Mark Carucci", "lefty": false, "speed": 65, "power": 65, "eye": 65, "bat": 64, "pos": "EH", "htIn": 69, "wt": 195, "prof": {"team": "Juno Athletics / LSR", "class": "Major", "first": "Mark", "last": "Carucci", "ht": "5' 9\"", "wt": "195", "prv": "AA", "pos1": "", "pos2": "", "no": "2", "tourn": "", "bats": "R", "throws": "R"}, "abil": {"Power": "AA", "Line Drive": "AA", "Gap and Go": "AA", "Cut/Backspin": "AA", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "AA", "Placement": "AA", "On Base %": "AA", "Range": "AA", "Arm": "AA", "Error %": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D", "Contact": "AA", "Opposite-Field Power": "AA", "Lift / Launch Angle": "AA", "Two-Out Hitting": "AA", "Streakiness": "AA", "Clutch": "AA"}, "teamName": "Juno Athletics / LSR", "guest": true}, {"name": "Anthony Sebastian Acevedo", "lefty": false, "speed": 65, "power": 45, "eye": 48, "bat": 75, "pos": "2B", "htIn": 69, "wt": 250, "bf": {"GM": 56, "PA": 239, "AB": 222, "H": 137, "1B": 53, "2B": 38, "3B": 5, "HR": 41, "RBI": 133, "R": 121, "BB": 15, "K": 3, "AVG": ".617", "OBP": ".636", "SLG": "1.387", "HR%": "17.2%", "IF 1B": 2, "GR 2B": 0, "GO": 20, "GIDP": 1, "OF FLY OUT": 41, "IF POP OUT": 4, "LINE OUT": 6, "FOUL OUT": 0, "SAC FLY": 2, "FC": 7, "BIP OUTS": 72, "GO%": "29.2%", "OF FLY%": "56.9%", "IF POP%": "5.6%", "LINE%": "8.3%"}, "prof": {"team": "Dan Smith", "class": "Major", "first": "Anthony Sebastian", "last": "Acevedo", "ht": "5' 9\"", "wt": "250", "prv": "Major", "pos1": "Infield", "pos2": "outfield", "no": "24", "tourn": "11", "bats": "R", "throws": "R"}, "conf": {"GM": "39", "OB": "116", "PA": "176", "OBA": ".659", "H": "107", "AB": "167", "AVG": ".641", "1B": "51", "2B": "39", "3B": "1", "HR": "16", "RBI": "63", "R": "101", "BB": "9"}, "abil": {"Power": "B", "Line Drive": "Major+", "Gap and Go": "Elite", "Cut/Backspin": "A-", "Pull/Push": "Major+", "Hit a Hole": "Major+", "Keep It In": "Major+", "Batter's Eye": "B+", "Placement": "Major+", "On Base %": "Major+", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "AA", "1B": "AA-", "2B": "Major", "MI": "Major", "SS": "Major-", "3B": "Major", "LF": "AA-", "CF": "A-", "RF": "AA-"}, "teamName": "Dan Smith", "guest": true}, {"name": "Andrew Collins", "lefty": false, "speed": 55, "power": 75, "eye": 45, "bat": 87, "pos": "LF", "htIn": 72, "wt": 225, "bf": {"GM": 77, "PA": 317, "AB": 306, "H": 213, "1B": 64, "2B": 54, "3B": 9, "HR": 86, "RBI": 205, "R": 188, "BB": 9, "K": 3, "AVG": ".696", "OBP": ".700", "SLG": "1.775", "HR%": "27.1%", "IF 1B": 0, "GR 2B": 0, "GO": 11, "GIDP": 2, "OF FLY OUT": 58, "IF POP OUT": 9, "LINE OUT": 2, "FOUL OUT": 1, "SAC FLY": 1, "FC": 2, "BIP OUTS": 83, "GO%": "15.7%", "OF FLY%": "69.9%", "IF POP%": "10.8%", "LINE%": "2.4%"}, "prof": {"team": "Dan Smith", "class": "Major", "first": "Andrew", "last": "Collins", "ht": "6' 0\"", "wt": "225", "prv": "Major", "pos1": "Outfield", "pos2": "Outfield", "no": "03", "tourn": "11", "bats": "R", "throws": "R"}, "conf": {"GM": "52", "OB": "167", "PA": "227", "OBA": ".736", "H": "157", "AB": "217", "AVG": ".724", "1B": "72", "2B": "29", "3B": "2", "HR": "54", "RBI": "140", "R": "142", "BB": "10"}, "abil": {"Power": "Watch List", "Line Drive": "Elite-", "Gap and Go": "AA+", "Cut/Backspin": "Major", "Pull/Push": "Elite-", "Hit a Hole": "Elite-", "Keep It In": "Elite-", "Batter's Eye": "B", "Placement": "Elite-", "On Base %": "Elite-", "Range": "AA-", "Arm": "Elite-", "Error %": "AA-", "Speed": "A", "Control": "B", "Deception": "B", "Experience": "B"}, "field": {"P": "B", "C": "Major", "1B": "B", "2B": "B", "MI": "D", "SS": "D", "3B": "D", "LF": "AA-", "CF": "AA-", "RF": "AA-"}, "teamName": "Dan Smith", "guest": true}, {"name": "Josh Riley", "lefty": false, "speed": 55, "power": 85, "eye": 79, "bat": 72, "pos": "1B", "htIn": 75, "wt": 240, "bf": {"GM": 79, "PA": 370, "AB": 337, "H": 220, "1B": 72, "2B": 43, "3B": 4, "HR": 101, "RBI": 245, "R": 226, "BB": 32, "K": 4, "AVG": ".653", "OBP": ".681", "SLG": "1.703", "HR%": "27.3%", "IF 1B": 2, "GR 2B": 0, "GO": 29, "GIDP": 2, "OF FLY OUT": 63, "IF POP OUT": 5, "LINE OUT": 3, "FOUL OUT": 1, "SAC FLY": 1, "FC": 1, "BIP OUTS": 103, "GO%": "30.1%", "OF FLY%": "61.2%", "IF POP%": "4.9%", "LINE%": "2.9%"}, "prof": {"team": "Dan Smith", "class": "Major", "first": "Josh", "last": "Riley", "ht": "6' 3\"", "wt": "240", "prv": "Major", "pos1": "Infield", "pos2": "Outfield", "no": "9", "tourn": "11", "bats": "R", "throws": "R"}, "conf": {"GM": "58", "OB": "221", "PA": "310", "OBA": ".713", "H": "188", "AB": "277", "AVG": ".679", "1B": "74", "2B": "30", "3B": "1", "HR": "83", "RBI": "214", "R": "198", "BB": "33"}, "abil": {"Power": "Major", "Line Drive": "AA+", "Gap and Go": "A", "Cut/Backspin": "Elite-", "Pull/Push": "AA+", "Hit a Hole": "AA+", "Keep It In": "AA+", "Batter's Eye": "Watch List+", "Placement": "AA+", "On Base %": "AA+", "Range": "AA", "Arm": "A", "Error %": "AA", "Speed": "A", "Control": "A", "Deception": "A", "Experience": "A"}, "field": {"P": "A", "C": "Major", "1B": "AA", "2B": "A", "MI": "B", "SS": "B", "3B": "A", "LF": "A+", "CF": "A-", "RF": "A+"}, "teamName": "Dan Smith", "guest": true}, {"name": "Jarred Vanderhoof", "lefty": true, "speed": 82, "power": 82, "eye": 45, "bat": 85, "pos": "LF", "htIn": 73, "wt": 215, "bf": {"GM": 23, "PA": 90, "AB": 85, "H": 54, "1B": 27, "2B": 11, "3B": 3, "HR": 13, "RBI": 42, "R": 44, "BB": 5, "K": 0, "AVG": ".635", "OBP": ".656", "SLG": "1.294", "HR%": "14.4%", "IF 1B": 2, "GR 2B": 0, "GO": 10, "GIDP": 0, "OF FLY OUT": 13, "IF POP OUT": 1, "LINE OUT": 2, "FOUL OUT": 1, "SAC FLY": 0, "FC": 1, "BIP OUTS": 26, "GO%": "38.5%", "OF FLY%": "50.0%", "IF POP%": "3.8%", "LINE%": "7.7%"}, "prof": {"team": "Dan Smith", "class": "Major", "first": "Jarred", "last": "Vanderhoof", "ht": "6' 1\"", "wt": "215", "prv": "Major", "pos1": "Outfield", "pos2": "", "no": "27", "tourn": "4", "bats": "L", "throws": "R"}, "conf": {"GM": "13", "OB": "32", "PA": "44", "OBA": ".727", "H": "30", "AB": "42", "AVG": ".714", "1B": "11", "2B": "5", "3B": "2", "HR": "12", "RBI": "31", "R": "28", "BB": "2"}, "abil": {"Power": "Major-", "Line Drive": "Major", "Gap and Go": "Major-", "Cut/Backspin": "AA-", "Pull/Push": "Major", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "B", "Placement": "Major", "On Base %": "Major", "Range": "AA", "Arm": "A+", "Error %": "AA", "Speed": "Major-", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "A", "1B": "AA", "2B": "B", "MI": "C", "SS": "C", "3B": "C", "LF": "AA", "CF": "AA-", "RF": "AA"}, "teamName": "Dan Smith", "guest": true}];   /* players not on Dan Smith or Resmondo (ratings and stats from the 2026 A+ Players sheet) */
/* creatorlast 2026-12-23 (DW): "Put the AA teams above creator team. Creator team always last." Every hitter list in the game follows this order */
window.__GUESTS=window.__GUESTS.filter(g=>g.grp!=='Creator Team').concat(window.__GUESTS.filter(g=>g.grp==='Creator Team'));
window.__RW={"walsh":{"name":"Don Walsh","lefty":false,"stance":33,"from":35,"real":37,"n":84,"contact":43,"meta":[[0,0,319,841,-123,-834],[321,0,334,818,-134,-809],[657,0,344,798,-143,-789],[1003,0,350,785,-145,-776],[1355,0,345,785,-137,-776],[1702,0,334,801,-120,-792],[2038,0,319,827,-102,-818],[2359,0,305,859,-87,-850],[2666,0,288,892,-71,-883],[2956,0,275,915,-57,-906],[3233,0,247,938,-33,-929],[3482,0,243,938,-32,-929],[3482,0,243,938,-32,-929],[474,940,242,926,-24,-917],[474,940,242,926,-24,-917],[718,940,244,926,-23,-917],[964,940,242,919,-19,-910],[1208,940,240,904,-15,-897],[1450,940,243,890,-14,-883],[1695,940,244,873,-12,-866],[1941,940,255,854,-19,-847],[2198,940,281,839,-44,-830],[2481,940,298,825,-57,-816],[2781,940,305,816,-60,-807],[3088,940,303,816,-55,-807],[3393,940,286,827,-38,-818],[0,1868,263,843,-13,-834],[265,1868,242,856,8,-847],[509,1868,236,865,12,-856],[747,1868,237,874,17,-865],[986,1868,246,874,17,-865],[1234,1868,253,870,19,-861],[1489,1868,267,864,19,-855],[1758,1868,280,863,19,-852],[2040,1868,285,861,19,-850],[2327,1868,287,863,19,-852],[2616,1868,287,865,21,-854],[2905,1868,294,867,21,-856],[3201,1868,299,859,23,-848],[3502,1868,298,840,28,-829],[0,2744,348,805,32,-794],[350,2744,337,761,44,-752],[689,2744,357,683,24,-676],[1048,2744,355,675,71,-674],[1405,2744,490,658,73,-672],[1897,2744,317,647,72,-672],[2216,2744,287,642,73,-674],[2505,2744,280,778,82,-814],[2787,2744,445,776,-83,-810],[3234,2744,606,751,-244,-785],[0,3551,648,706,-288,-739],[650,3551,639,685,-283,-717],[1291,3551,596,693,-244,-724],[1889,3551,519,701,-172,-730],[2410,3551,420,704,-78,-733],[2832,3551,359,704,-26,-733],[3193,3551,314,706,-1,-733],[3509,3551,289,706,19,-733],[0,4259,271,708,35,-735],[273,4259,260,707,42,-734],[535,4259,260,708,40,-735],[797,4259,265,712,32,-737],[1064,4259,276,712,21,-739],[1342,4259,287,717,8,-742],[1631,4259,326,719,-31,-744],[1959,4259,417,722,-122,-747],[2378,4259,505,724,-210,-749],[2885,4259,563,728,-273,-753],[0,4989,581,730,-291,-755],[583,4989,611,732,-319,-757],[1196,4989,602,735,-307,-760],[1800,4989,584,737,-285,-762],[2386,4989,539,739,-237,-766],[2927,4989,489,794,-183,-821],[3418,4989,428,838,-120,-865],[0,5829,393,863,-85,-890],[395,5829,388,865,-84,-892],[785,5829,377,861,-76,-888],[1164,5829,364,852,-67,-879],[1530,5829,349,838,-55,-863],[1881,5829,327,822,-37,-847],[2210,5829,307,802,-21,-827],[2519,5829,294,773,-1,-798],[2815,5829,316,743,12,-768]]},"fcw":{"name":"Filip Cabell-Washington","lefty":false,"stance":24,"from":26,"real":28,"n":84,"contact":34,"meta":[[0,0,239,789,-61,-786],[241,0,213,800,-61,-797],[456,0,213,806,-59,-803],[671,0,215,808,-59,-805],[888,0,217,808,-59,-805],[1107,0,217,803,-59,-800],[1326,0,219,793,-59,-790],[1547,0,232,781,-70,-779],[1781,0,254,768,-92,-765],[2037,0,277,757,-113,-752],[2316,0,290,744,-124,-739],[2608,0,303,735,-135,-730],[2913,0,308,733,-137,-728],[3223,0,303,733,-130,-728],[3528,0,284,733,-107,-728],[3814,0,244,755,-65,-749],[0,810,236,778,-59,-771],[238,810,280,785,-107,-779],[238,810,280,785,-107,-779],[238,810,280,785,-107,-779],[238,810,280,785,-107,-779],[238,810,280,785,-107,-779],[2456,810,307,808,-57,-801],[2456,810,307,808,-57,-801],[2456,810,307,808,-57,-801],[2456,810,307,808,-57,-801],[2765,810,301,828,-57,-820],[3068,810,293,817,-53,-807],[3363,810,308,778,-47,-767],[3673,810,351,723,-70,-711],[0,1640,359,699,-62,-691],[361,1640,344,695,-16,-691],[707,1640,363,692,-31,-693],[1072,1640,495,613,14,-694],[1569,1640,236,578,18,-696],[1807,1640,227,608,25,-702],[2036,1640,232,613,31,-708],[2270,1640,527,686,-261,-715],[2799,1640,587,688,-317,-719],[3388,1640,587,688,-317,-721],[0,2341,579,688,-309,-724],[581,2341,486,693,-218,-730],[1069,2341,366,699,-100,-734],[1437,2341,250,699,12,-736],[1689,2341,196,699,63,-737],[1887,2341,194,701,63,-739],[2083,2341,250,703,65,-741],[2335,2341,226,703,65,-741],[2563,2341,351,705,67,-743],[2916,2341,378,705,68,-745],[3296,2341,376,706,67,-746],[3674,2341,363,705,53,-747],[0,3049,343,703,39,-747],[345,3049,310,703,20,-747],[657,3049,250,701,10,-747],[909,3049,254,701,3,-747],[1165,3049,254,701,5,-747],[1421,3049,260,701,3,-747],[1683,3049,320,699,-55,-747],[2005,3049,361,697,-96,-745],[2368,3049,398,697,-133,-745],[2768,3049,422,697,-150,-743],[3192,3049,452,695,-163,-741],[0,3754,490,695,-178,-739],[492,3754,536,697,-190,-739],[1030,3754,584,701,-197,-737],[1616,3754,615,703,-199,-737],[2233,3754,647,703,-201,-737],[2882,3754,675,703,-203,-737],[0,4459,693,701,-204,-737],[695,4459,705,703,-204,-737],[1402,4459,710,703,-206,-737],[2114,4459,707,705,-204,-737],[2823,4459,697,705,-204,-737],[0,5166,682,707,-203,-737],[684,5166,654,707,-191,-737],[1340,5166,636,707,-195,-737],[1978,5166,606,703,-197,-736],[2586,5166,566,703,-191,-736],[3154,5166,376,708,-44,-736],[3532,5166,404,712,-113,-734],[0,5880,275,716,-3,-734],[277,5880,262,714,16,-734],[541,5880,258,716,22,-734]]},"rainer":{"name":"Michal Rainer","lefty":false,"stance":28,"from":30,"real":32,"n":82,"contact":38,"meta":[[0,0,249,773,-75,-771],[251,0,241,781,-67,-779],[494,0,229,789,-56,-787],[725,0,220,794,-46,-792],[947,0,213,798,-40,-797],[1162,0,213,802,-40,-800],[1377,0,215,804,-40,-802],[1594,0,215,806,-40,-803],[1811,0,216,804,-42,-802],[2029,0,216,802,-42,-800],[2247,0,220,799,-43,-797],[2469,0,220,796,-43,-794],[2691,0,224,789,-48,-787],[2917,0,231,786,-54,-784],[3150,0,242,778,-64,-776],[3394,0,250,768,-72,-766],[3646,0,260,760,-80,-758],[0,808,268,751,-88,-748],[270,808,274,741,-95,-739],[546,808,279,733,-98,-731],[827,808,279,731,-98,-729],[1108,808,274,732,-93,-731],[1384,808,263,737,-84,-735],[1649,808,252,747,-72,-745],[1903,808,253,762,-75,-760],[2158,808,252,773,-79,-771],[2412,808,250,784,-82,-782],[2664,808,244,785,-84,-782],[2910,808,266,710,-88,-708],[3178,808,273,686,-90,-684],[3453,808,255,685,-92,-682],[3710,808,245,681,-92,-679],[0,1595,229,682,-93,-680],[231,1595,220,803,-95,-802],[453,1595,220,806,-101,-805],[675,1595,231,769,-106,-771],[908,1595,316,676,-167,-679],[1226,1595,270,655,-111,-661],[1498,1595,266,658,-111,-671],[1766,1595,216,654,-111,-677],[1984,1595,231,655,-116,-680],[2217,1595,241,649,-119,-680],[2460,1595,481,664,-353,-697],[2943,1595,612,722,-482,-758],[3557,1595,381,653,-256,-685],[0,2403,378,656,-259,-687],[380,2403,426,660,-314,-690],[808,2403,310,667,-205,-697],[1120,2403,249,672,-134,-701],[1371,2403,294,676,-134,-705],[1667,2403,431,680,-138,-708],[2100,2403,518,684,-145,-711],[2620,2403,549,685,-150,-713],[3171,2403,555,689,-156,-716],[0,3094,562,691,-163,-718],[564,3094,570,693,-171,-719],[1136,3094,576,695,-177,-721],[1714,3094,584,697,-185,-722],[2300,3094,583,699,-195,-724],[2885,3094,573,699,-200,-724],[3460,3094,563,700,-206,-724],[0,3796,542,700,-209,-724],[544,3796,524,701,-211,-726],[1070,3796,472,701,-209,-726],[1544,3796,378,702,-206,-726],[1924,3796,400,703,-270,-726],[2326,3796,368,701,-274,-724],[2696,3796,286,701,-192,-724],[2984,3796,372,701,-276,-724],[3358,3796,371,701,-276,-724],[0,4501,372,703,-275,-726],[374,4501,371,703,-272,-726],[747,4501,396,706,-297,-727],[1145,4501,421,706,-322,-727],[1568,4501,439,707,-343,-729],[2009,4501,452,708,-360,-729],[2463,4501,460,708,-373,-729],[2925,4501,460,708,-377,-729],[3387,4501,454,708,-379,-729],[0,5211,438,710,-373,-731],[440,5211,405,710,-347,-731],[847,5211,276,710,-224,-731]]},"greg":{"name":"Greg Connell","lefty":false,"stance":34,"from":36,"real":38,"n":70,"contact":44,"meta":[[0,0,210,851,-71,-848],[212,0,210,851,-71,-848],[424,0,208,853,-71,-848],[634,0,208,853,-71,-848],[844,0,208,851,-71,-846],[1054,0,208,851,-71,-846],[1264,0,208,851,-71,-846],[1474,0,208,851,-71,-846],[1684,0,212,853,-71,-848],[1898,0,216,853,-71,-848],[2116,0,218,853,-71,-848],[2336,0,219,851,-71,-846],[2557,0,221,847,-71,-842],[2780,0,218,840,-69,-835],[3000,0,212,830,-69,-825],[3214,0,219,815,-76,-810],[3435,0,246,803,-101,-799],[3683,0,267,784,-122,-779],[0,855,286,761,-141,-757],[288,855,300,738,-155,-736],[590,855,311,719,-166,-717],[903,855,332,716,-174,-713],[1237,855,336,716,-178,-713],[1575,855,336,714,-174,-711],[1913,855,330,714,-168,-711],[2245,855,317,714,-153,-711],[2564,855,292,729,-128,-726],[2858,855,258,748,-96,-743],[3118,855,237,763,-63,-759],[3357,855,242,780,-63,-776],[3601,855,242,786,-65,-783],[3601,855,242,786,-65,-783],[252,1649,252,800,-67,-799],[252,1649,252,800,-67,-799],[506,1649,254,807,-67,-806],[762,1649,252,819,-65,-818],[1016,1649,246,824,-63,-827],[1264,1649,240,824,-61,-829],[1506,1649,239,815,-59,-812],[1747,1649,265,777,-82,-776],[2014,1649,313,714,-126,-713],[2329,1649,332,674,-118,-675],[2663,1649,284,674,-63,-678],[2949,1649,435,668,-61,-682],[3386,1649,237,651,-69,-688],[3625,1649,252,655,-78,-696],[0,2475,261,658,-88,-701],[263,2475,447,649,-273,-707],[712,2475,586,658,-412,-711],[1300,2475,670,668,-496,-715],[1972,2475,643,668,-470,-720],[2617,2475,553,670,-382,-724],[3172,2475,416,676,-250,-730],[3590,2475,311,681,-151,-736],[0,3158,261,679,-107,-738],[263,3158,237,683,-65,-739],[502,3158,296,687,-33,-741],[800,3158,469,687,-36,-741],[1271,3158,170,689,-42,-741],[1443,3158,174,687,-46,-741],[1619,3158,179,687,-50,-741],[1800,3158,189,685,-57,-741],[1991,3158,204,685,-63,-743],[2197,3158,216,685,-67,-743],[2415,3158,221,685,-67,-743],[2638,3158,219,687,-67,-745],[2859,3158,204,687,-65,-745],[3065,3158,202,687,-65,-745],[3269,3158,332,685,-75,-745],[3603,3158,281,685,-80,-745]]},"farmer":{"name":"Mason Farmer","lefty":true,"stance":24,"from":26,"real":28,"n":80,"contact":34,"meta":[[774,778,211,688,-46,-686],[987,778,211,688,-46,-686],[2417,0,213,712,-46,-710],[438,0,215,754,-46,-752],[0,0,217,776,-46,-774],[219,0,217,764,-45,-762],[655,0,226,749,-53,-747],[1703,0,247,732,-74,-730],[2632,0,266,712,-91,-710],[489,778,283,693,-107,-691],[1200,778,296,682,-120,-680],[1498,778,307,680,-131,-678],[1807,778,312,678,-138,-676],[2121,778,316,677,-143,-675],[2439,778,317,674,-144,-672],[3036,778,310,673,-138,-671],[0,1477,298,672,-128,-670],[2758,778,276,674,-105,-672],[0,778,252,697,-76,-695],[1952,0,239,719,-59,-716],[1457,0,244,733,-62,-730],[2900,0,253,700,-63,-697],[703,1477,264,663,-65,-660],[1370,1477,268,662,-65,-659],[2038,1477,266,660,-67,-657],[1800,2151,254,659,-67,-656],[254,778,233,694,-67,-691],[2193,0,222,714,-67,-711],[1070,0,205,744,-67,-741],[883,0,185,749,-65,-747],[1277,0,178,734,-70,-732],[3155,0,222,699,-112,-699],[804,3471,205,635,-95,-636],[1011,3471,293,634,-159,-635],[1540,3471,327,632,-109,-635],[2392,3471,532,629,-79,-636],[2926,3471,492,624,-84,-641],[451,4117,322,609,-87,-644],[2251,4117,213,595,-88,-646],[3036,4117,236,591,-110,-649],[2785,4117,249,592,-124,-652],[2466,4117,317,594,-192,-655],[1984,4117,265,597,-141,-659],[1733,4117,249,600,-130,-663],[1500,4117,231,604,-118,-668],[775,4117,377,609,-269,-672],[0,4117,449,610,-349,-672],[1154,4117,344,609,-251,-672],[2110,3471,280,630,-195,-690],[1869,3471,239,632,-163,-690],[1306,3471,232,634,-161,-690],[582,3471,220,639,-154,-693],[315,3471,265,640,-175,-693],[0,3471,313,644,-179,-695],[3119,2813,334,645,-183,-695],[2766,2813,351,647,-186,-696],[1742,2813,352,648,-186,-697],[2096,2813,344,648,-186,-697],[2442,2813,322,648,-185,-697],[1456,2813,284,649,-184,-698],[1215,2813,239,650,-182,-699],[983,2813,230,652,-179,-700],[753,2813,228,653,-176,-701],[525,2813,226,654,-172,-702],[284,2813,239,655,-182,-703],[0,2813,282,656,-223,-704],[2850,2151,334,658,-274,-706],[2056,2151,393,659,-330,-706],[2451,2151,397,659,-331,-706],[2306,1477,443,660,-372,-707],[2751,1477,295,660,-217,-707],[3048,1477,314,660,-229,-707],[0,2151,331,660,-240,-707],[333,2151,337,660,-244,-706],[672,2151,356,660,-248,-706],[1030,2151,378,660,-248,-706],[1410,2151,388,660,-246,-706],[1640,1477,396,661,-241,-706],[300,1477,401,664,-237,-706],[969,1477,399,663,-229,-705]]},"guillen":{"name":"Nicholas Guillen","lefty":false,"stance":14,"from":16,"real":18,"n":84,"contact":24,"meta":[[0,0,266,803,-155,-802],[268,0,268,799,-159,-798],[538,0,265,790,-162,-795],[805,0,276,790,-164,-793],[1083,0,265,790,-162,-793],[1350,0,261,796,-158,-795],[1613,0,254,798,-150,-797],[1869,0,244,800,-141,-800],[2115,0,237,804,-132,-804],[2354,0,232,808,-125,-807],[2588,0,230,811,-123,-810],[2820,0,230,813,-123,-812],[3052,0,224,816,-121,-816],[3278,0,220,817,-120,-817],[3500,0,219,820,-119,-820],[3721,0,220,823,-121,-822],[0,825,220,824,-123,-823],[222,825,222,821,-125,-820],[446,825,220,811,-125,-810],[668,825,223,794,-130,-793],[893,825,250,771,-158,-770],[1145,825,201,653,-109,-653],[1348,825,331,666,-235,-669],[1681,825,316,634,-171,-649],[1999,825,455,624,-124,-651],[2456,825,463,619,-132,-657],[2921,825,273,619,-138,-655],[3196,825,228,562,-144,-648],[3426,825,335,570,-244,-639],[0,1651,619,594,-522,-671],[621,1651,399,646,-301,-668],[1022,1651,422,659,-327,-679],[1446,1651,415,654,-328,-674],[1863,1651,572,651,-495,-669],[2437,1651,406,651,-339,-669],[2845,1651,296,653,-237,-671],[3143,1651,227,654,-180,-672],[3372,1651,232,654,-192,-672],[3606,1651,318,652,-208,-669],[0,2312,389,646,-223,-663],[391,2312,441,637,-241,-655],[834,2312,463,640,-250,-658],[1299,2312,469,645,-255,-663],[1770,2312,458,651,-256,-669],[2230,2312,405,654,-258,-674],[2637,2312,385,616,-256,-682],[3024,2312,309,667,-255,-688],[3335,2312,265,670,-252,-692],[3602,2312,263,672,-250,-696],[0,2986,262,607,-248,-697],[264,2986,370,670,-353,-697],[636,2986,466,665,-447,-699],[1104,2986,544,661,-522,-701],[1650,2986,574,658,-551,-703],[2226,2986,597,657,-572,-705],[2825,2986,604,657,-578,-706],[3431,2986,603,660,-575,-709],[0,3658,591,662,-562,-710],[593,3658,568,666,-538,-712],[1163,3658,536,672,-504,-717],[1701,3658,493,679,-458,-722],[2196,3658,441,649,-402,-715],[2639,3658,389,674,-347,-716],[3030,3658,357,673,-313,-715],[3389,3658,334,667,-291,-715],[3725,3658,307,653,-263,-713],[0,4339,278,655,-236,-712],[280,4339,243,657,-206,-710],[525,4339,220,658,-182,-706],[747,4339,213,678,-166,-703],[962,4339,204,684,-152,-699],[1168,4339,240,687,-147,-695],[1410,4339,288,686,-143,-690],[1700,4339,322,682,-143,-686],[2024,4339,352,681,-143,-685],[2378,4339,382,681,-145,-685],[2762,4339,406,681,-146,-685],[3170,4339,428,682,-151,-686],[3600,4339,431,683,-155,-687],[0,5028,411,685,-158,-688],[413,5028,371,685,-161,-689],[786,5028,312,686,-164,-690],[1100,5028,249,686,-165,-690],[1351,5028,220,688,-169,-692]]},"harris":{"name":"William Harris","lefty":false,"stance":24,"from":26,"real":28,"n":84,"contact":34,"meta":[[0,0,261,737,-110,-734],[263,0,261,737,-110,-734],[526,0,261,737,-110,-734],[789,0,261,737,-110,-734],[1052,0,261,737,-110,-734],[1315,0,261,737,-110,-734],[1578,0,261,737,-110,-734],[1841,0,261,737,-110,-734],[2104,0,261,737,-110,-734],[2367,0,261,760,-110,-758],[2630,0,262,768,-110,-765],[2894,0,266,768,-112,-765],[3162,0,293,755,-137,-752],[3457,0,316,739,-159,-736],[0,770,336,715,-177,-713],[338,770,352,708,-188,-706],[692,770,368,706,-193,-704],[1062,770,376,706,-193,-704],[1440,770,385,705,-191,-702],[1827,770,386,703,-188,-700],[2215,770,383,701,-177,-698],[2600,770,367,699,-159,-697],[2969,770,336,723,-126,-720],[3307,770,320,760,-110,-758],[3629,770,322,789,-110,-786],[0,1561,324,802,-109,-799],[326,1561,324,791,-109,-788],[652,1561,324,786,-109,-783],[978,1561,318,800,-109,-797],[1298,1561,306,812,-110,-808],[1606,1561,296,809,-109,-804],[1904,1561,308,782,-109,-777],[2214,1561,316,721,-108,-716],[2532,1561,340,688,-125,-684],[2874,1561,261,683,-17,-686],[3137,1561,395,679,-19,-691],[3534,1561,183,683,-20,-695],[3719,1561,203,705,-33,-715],[0,2375,457,685,-249,-697],[459,2375,581,685,-365,-697],[1042,2375,564,687,-362,-698],[1608,2375,462,687,-290,-698],[2072,2375,271,688,-116,-700],[2345,2375,214,691,-67,-703],[2561,2375,250,694,-28,-706],[2813,2375,377,697,-33,-708],[3192,2375,388,699,-42,-711],[3582,2375,358,703,-51,-715],[0,3080,331,708,-69,-720],[333,3080,291,712,-90,-723],[626,3080,395,716,-105,-728],[1023,3080,410,720,-116,-732],[1435,3080,402,723,-121,-734],[1839,3080,390,726,-123,-738],[2231,3080,374,726,-125,-738],[2607,3080,356,724,-125,-738],[2965,3080,342,724,-125,-738],[3309,3080,323,723,-123,-738],[3634,3080,303,721,-123,-738],[0,3808,284,717,-125,-738],[286,3808,316,712,-126,-738],[604,3808,313,708,-128,-738],[919,3808,270,704,-130,-738],[1191,3808,209,698,-135,-738],[1402,3808,209,699,-139,-738],[1613,3808,210,701,-143,-738],[1825,3808,230,703,-166,-738],[2057,3808,261,706,-198,-738],[2320,3808,289,716,-229,-738],[2611,3808,331,718,-272,-740],[2944,3808,379,718,-322,-740],[3325,3808,413,785,-360,-806],[0,4595,446,848,-396,-869],[448,4595,464,883,-414,-905],[914,4595,473,898,-427,-919],[1389,4595,469,880,-425,-901],[1860,4595,448,824,-407,-846],[2310,4595,424,779,-387,-801],[2736,4595,416,749,-383,-770],[3154,4595,448,783,-418,-804],[0,5495,503,846,-477,-867],[505,5495,502,831,-479,-853],[1009,5495,505,806,-481,-828],[1516,5495,498,747,-479,-768]]},"herren":{"name":"Daniel Herren","lefty":false,"stance":28,"from":30,"real":32,"n":84,"contact":38,"meta":[[0,0,245,793,-70,-789],[247,0,250,786,-75,-782],[499,0,261,778,-85,-774],[762,0,271,769,-95,-765],[1035,0,279,761,-103,-756],[1316,0,285,752,-109,-748],[1603,0,290,746,-114,-742],[1895,0,297,741,-119,-737],[2194,0,298,738,-120,-734],[2494,0,298,738,-119,-734],[2794,0,297,738,-116,-734],[3093,0,294,739,-111,-735],[3389,0,290,744,-106,-740],[3681,0,284,749,-98,-745],[0,795,277,756,-88,-752],[279,795,271,762,-80,-758],[552,795,263,769,-70,-765],[817,795,256,775,-62,-771],[1075,795,250,782,-54,-778],[1327,795,240,788,-44,-784],[1569,795,229,793,-31,-789],[1800,795,222,799,-25,-795],[2024,795,224,804,-25,-799],[2250,795,222,808,-23,-802],[2474,795,222,811,-23,-805],[2698,795,225,811,-22,-805],[2925,795,250,809,-22,-803],[3177,795,266,806,-20,-800],[3445,795,277,799,-18,-794],[3724,795,279,791,-17,-786],[0,1608,271,772,-12,-766],[273,1608,255,749,-7,-743],[530,1608,238,728,-2,-721],[770,1608,218,720,2,-714],[990,1608,248,786,-30,-782],[1240,1608,212,670,8,-667],[1454,1608,318,671,-98,-667],[1774,1608,332,670,-77,-671],[2108,1608,376,665,9,-677],[2486,1608,376,660,9,-682],[2864,1608,376,657,9,-687],[3242,1608,376,650,8,-687],[3620,1608,206,642,1,-687],[0,2396,315,642,-104,-687],[317,2396,366,645,-158,-690],[685,2396,658,652,-454,-696],[1345,2396,611,658,-414,-703],[1958,2396,535,666,-344,-709],[2495,2396,451,671,-266,-714],[2948,2396,354,676,-176,-718],[3304,2396,277,679,-107,-721],[3583,2396,221,683,-57,-724],[3806,2396,204,686,-46,-726],[0,3084,209,686,-54,-726],[211,3084,216,688,-64,-727],[429,3084,222,686,-73,-727],[653,3084,234,684,-85,-726],[889,3084,242,684,-95,-726],[1133,3084,248,686,-103,-726],[1383,3084,255,686,-109,-727],[1640,3084,258,684,-112,-727],[1900,3084,255,683,-111,-729],[2157,3084,255,683,-109,-729],[2414,3084,271,683,-125,-729],[2687,3084,281,683,-135,-729],[2970,3084,290,683,-143,-729],[3262,3084,292,684,-143,-731],[3556,3084,287,684,-137,-731],[0,3774,313,684,-129,-731],[315,3774,352,686,-130,-732],[669,3774,391,720,-135,-766],[1062,3774,420,751,-135,-797],[1484,3774,444,775,-137,-821],[1930,3774,456,791,-135,-838],[2388,3774,465,793,-132,-838],[2855,3774,461,793,-124,-838],[3318,3774,449,793,-114,-838],[0,4569,422,793,-99,-838],[424,4569,405,793,-95,-838],[831,4569,396,773,-101,-818],[1229,4569,373,744,-103,-789],[1604,4569,354,718,-111,-763],[1960,4569,328,683,-117,-727],[2290,4569,289,683,-117,-727]]},"jwilliams":{"name":"Johnathon Williams","lefty":false,"stance":18,"from":20,"real":22,"n":84,"contact":28,"meta":[[0,0,300,867,-86,-864],[302,0,301,865,-86,-862],[605,0,301,866,-86,-863],[908,0,301,864,-86,-862],[1211,0,301,862,-86,-860],[1514,0,300,855,-86,-853],[1816,0,300,846,-86,-843],[2118,0,307,829,-95,-827],[2427,0,326,803,-116,-801],[2755,0,321,761,-112,-759],[3078,0,357,756,-149,-754],[3437,0,366,756,-157,-754],[0,869,369,756,-161,-754],[371,869,368,756,-160,-754],[741,869,363,756,-155,-754],[1106,869,352,755,-142,-753],[1460,869,330,756,-116,-754],[1792,869,251,753,-39,-752],[2045,869,246,763,-39,-762],[2293,869,242,841,-39,-841],[2537,869,237,860,-39,-859],[2776,869,235,866,-39,-865],[3013,869,235,867,-39,-868],[3250,869,237,873,-37,-874],[3489,869,244,874,-35,-875],[3735,869,253,857,-35,-858],[0,1745,289,821,-67,-821],[291,1745,346,733,-108,-736],[639,1745,308,728,-42,-733],[949,1745,505,727,-28,-740],[1456,1745,344,721,-28,-745],[1802,1745,237,709,-32,-750],[2041,1745,235,732,-30,-754],[2278,1745,274,735,-67,-757],[2554,1745,359,737,-152,-760],[2915,1745,263,736,-60,-761],[3180,1745,415,737,-218,-762],[0,2568,619,738,-430,-767],[621,2568,494,740,-309,-771],[1117,2568,326,737,-142,-774],[1445,2568,231,733,-45,-776],[1678,2568,355,735,-31,-778],[2035,2568,491,735,-34,-778],[2528,2568,533,735,-37,-778],[3063,2568,542,733,-46,-776],[0,3310,549,732,-53,-774],[551,3310,556,731,-60,-774],[1109,3310,561,730,-65,-773],[1672,3310,564,730,-69,-773],[2238,3310,552,730,-56,-773],[2792,3310,542,730,-46,-773],[3336,3310,550,729,-58,-772],[0,4044,488,728,-48,-771],[490,4044,398,728,-28,-771],[890,4044,314,728,-25,-771],[1206,4044,291,728,-28,-771],[1499,4044,253,728,-23,-771],[1754,4044,233,727,-16,-770],[1989,4044,232,727,-15,-769],[2223,4044,236,727,-19,-769],[2461,4044,240,727,-23,-769],[2703,4044,235,727,-23,-769],[2940,4044,232,727,-23,-769],[3174,4044,218,727,-18,-769],[3394,4044,296,727,-9,-769],[3692,4044,317,727,-8,-769],[0,4774,336,727,-28,-770],[338,4774,323,728,-27,-771],[663,4774,309,728,-18,-771],[974,4774,317,728,-13,-771],[1293,4774,323,728,-9,-771],[1618,4774,313,728,-18,-771],[1933,4774,315,728,-30,-771],[2250,4774,347,730,-41,-771],[2599,4774,376,733,-55,-771],[2977,4774,409,735,-74,-771],[3388,4774,439,737,-93,-771],[0,5513,464,739,-112,-771],[466,5513,517,739,-160,-771],[985,5513,571,739,-217,-769],[1558,5513,612,737,-264,-767],[2172,5513,633,733,-299,-764],[2807,5513,646,730,-330,-760],[3455,5513,638,725,-347,-755]]},"valencia":{"name":"Matthew Valencia","lefty":true,"stance":26,"from":28,"real":30,"n":84,"contact":36,"meta":[[0,0,208,804,-62,-801],[210,0,208,804,-62,-801],[420,0,206,802,-62,-800],[628,0,209,799,-62,-796],[839,0,208,796,-61,-793],[1049,0,208,789,-61,-788],[1259,0,216,784,-70,-783],[1477,0,229,776,-83,-775],[1708,0,245,768,-98,-767],[1955,0,258,760,-109,-758],[2215,0,269,749,-122,-746],[2486,0,282,739,-136,-737],[2770,0,294,726,-151,-724],[3066,0,243,684,-101,-682],[3311,0,317,705,-173,-703],[3630,0,225,681,-67,-679],[0,806,240,680,-69,-677],[242,806,375,678,-193,-676],[619,806,395,676,-199,-674],[1016,806,406,675,-202,-672],[1424,806,414,672,-206,-669],[1840,806,417,673,-207,-669],[2259,806,417,672,-207,-668],[2678,806,415,672,-207,-668],[3095,806,409,670,-206,-666],[3506,806,401,670,-204,-666],[0,1488,393,655,-202,-669],[395,1488,374,676,-199,-677],[771,1488,358,689,-196,-685],[1131,1488,333,697,-190,-693],[1466,1488,208,668,-74,-663],[1676,1488,306,713,-175,-709],[1984,1488,201,657,-75,-653],[2187,1488,205,651,-83,-647],[2394,1488,211,646,-93,-642],[2607,1488,217,644,-104,-640],[2826,1488,251,639,-111,-639],[3079,1488,438,622,-114,-637],[3519,1488,306,612,-114,-639],[3827,1488,224,609,-115,-639],[0,2203,205,623,-120,-640],[207,2203,216,625,-127,-642],[425,2203,237,630,-148,-645],[664,2203,482,635,-392,-650],[1148,2203,420,639,-334,-653],[1570,2203,287,641,-204,-656],[1859,2203,293,646,-215,-659],[2154,2203,319,649,-185,-663],[2475,2203,319,651,-156,-664],[2796,2203,201,652,-144,-666],[2999,2203,193,652,-141,-666],[3194,2203,187,651,-141,-666],[3383,2203,185,651,-143,-666],[3570,2203,185,647,-144,-666],[3757,2203,200,649,-149,-668],[0,2857,224,649,-161,-668],[226,2857,295,649,-173,-668],[523,2857,335,649,-198,-668],[860,2857,308,649,-219,-668],[1170,2857,279,649,-233,-668],[1451,2857,290,649,-243,-668],[1743,2857,304,713,-257,-732],[2049,2857,314,647,-267,-668],[2365,2857,343,649,-296,-668],[2710,2857,335,647,-288,-666],[3047,2857,296,647,-249,-666],[3345,2857,319,647,-272,-664],[3666,2857,301,647,-254,-664],[0,3572,221,647,-172,-664],[223,3572,211,647,-162,-664],[436,3572,214,646,-165,-663],[652,3572,216,646,-167,-663],[870,3572,217,644,-169,-661],[1089,3572,219,644,-170,-661],[1310,3572,219,643,-170,-659],[1531,3572,231,641,-172,-658],[1764,3572,246,639,-175,-656],[2012,3572,262,638,-178,-655],[2276,3572,272,638,-178,-653],[2550,3572,275,639,-178,-653],[2827,3572,279,638,-178,-653],[3108,3572,274,635,-180,-651],[3384,3572,277,636,-178,-653],[3663,3572,272,635,-177,-653]]},"nevoso":{"name":"Erik Nevoso","lefty":false,"stance":23,"from":25,"real":27,"n":84,"contact":33,"meta":[[0,0,210,787,-45,-784],[212,0,216,778,-45,-776],[430,0,216,766,-45,-764],[648,0,214,756,-45,-753],[864,0,214,754,-45,-752],[1080,0,216,761,-45,-759],[1298,0,219,771,-45,-767],[1519,0,221,777,-45,-772],[1742,0,221,777,-45,-772],[1965,0,221,773,-45,-769],[2188,0,221,770,-45,-765],[2411,0,221,766,-45,-762],[2634,0,221,765,-45,-760],[2857,0,231,763,-47,-759],[3090,0,245,754,-49,-750],[3337,0,257,739,-50,-735],[3596,0,262,730,-50,-726],[0,789,265,727,-52,-723],[267,789,269,724,-54,-719],[538,789,269,722,-54,-716],[809,789,272,720,-56,-714],[1083,789,275,718,-56,-712],[1360,789,274,739,-56,-735],[1636,789,269,765,-56,-759],[1907,789,257,780,-54,-774],[2166,789,248,789,-50,-784],[2416,789,248,790,-47,-786],[2666,789,246,789,-42,-784],[2914,789,257,778,-49,-772],[3173,789,289,753,-83,-748],[3464,789,318,708,-117,-704],[0,1581,334,682,-127,-678],[336,1581,318,681,-54,-677],[656,1581,332,679,-30,-677],[990,1581,236,669,-28,-683],[1228,1581,205,665,-28,-688],[1435,1581,210,671,-26,-692],[1647,1581,477,696,-290,-700],[2126,1581,539,700,-357,-707],[2667,1581,505,706,-338,-714],[3174,1581,445,712,-281,-718],[3621,1581,385,713,-218,-719],[0,2296,325,715,-144,-721],[327,2296,311,717,-129,-723],[640,2296,299,724,-117,-728],[941,2296,298,746,-117,-750],[1241,2296,299,770,-119,-774],[1542,2296,306,789,-127,-793],[1850,2296,313,807,-136,-813],[2165,2296,318,826,-146,-832],[2485,2296,330,836,-163,-844],[2817,2296,342,840,-180,-849],[3161,2296,369,843,-213,-853],[3532,2296,433,831,-285,-842],[0,3141,499,809,-358,-822],[501,3141,534,785,-399,-798],[1037,3141,566,734,-434,-747],[1605,3141,433,727,-295,-740],[2040,3141,446,727,-304,-740],[2488,3141,462,729,-312,-740],[2952,3141,624,730,-469,-742],[0,3952,650,730,-492,-742],[652,3952,659,732,-502,-743],[1313,3952,643,732,-495,-743],[1958,3952,628,736,-490,-745],[2588,3952,606,737,-473,-745],[3196,3952,578,737,-451,-745],[0,4691,544,741,-418,-747],[546,4691,482,742,-355,-747],[1030,4691,399,746,-269,-748],[1431,4691,272,747,-146,-748],[1705,4691,248,749,-129,-750],[1955,4691,234,754,-124,-752],[2191,4691,224,754,-119,-752],[2417,4691,306,754,-110,-752],[2725,4691,263,754,-103,-752],[2990,4691,222,756,-97,-753],[3214,4691,229,756,-95,-753],[3445,4691,251,756,-91,-753],[3698,4691,258,758,-88,-753],[0,5451,231,758,-81,-753],[233,5451,260,758,-76,-753],[495,5451,308,758,-76,-753],[805,5451,274,759,-76,-755]]},"jerry":{"name":"Jerry Williams","lefty":true,"stance":30,"from":30,"real":40,"n":87,"contact":53,"meta":[[0,0,269,776,-59,-774],[271,0,276,767,-66,-765],[549,0,289,755,-77,-753],[840,0,302,744,-90,-742],[1144,0,312,735,-99,-733],[1458,0,318,729,-105,-727],[1778,0,321,728,-107,-726],[2101,0,321,728,-107,-726],[2424,0,317,731,-103,-729],[2743,0,313,737,-99,-735],[3058,0,311,739,-97,-737],[3371,0,304,742,-90,-740],[0,778,298,744,-86,-742],[300,778,295,744,-83,-742],[597,778,295,744,-83,-742],[894,778,294,744,-81,-742],[1190,778,293,741,-81,-739],[1485,778,293,737,-81,-735],[1780,778,295,733,-83,-731],[2077,778,297,731,-83,-729],[2376,778,297,729,-85,-727],[2675,778,297,728,-85,-726],[2974,778,297,726,-85,-724],[3273,778,296,726,-84,-724],[3571,778,295,726,-83,-724],[0,1524,295,726,-83,-724],[297,1524,295,726,-83,-724],[594,1524,295,724,-83,-722],[891,1524,293,724,-81,-722],[1186,1524,295,723,-81,-720],[1483,1524,295,720,-81,-718],[1780,1524,295,720,-79,-718],[2077,1524,295,718,-77,-716],[2374,1524,296,718,-75,-716],[2672,1524,295,718,-72,-716],[2969,1524,293,718,-68,-716],[3264,1524,293,718,-64,-716],[3559,1524,293,718,-60,-716],[0,2252,291,720,-55,-718],[293,2252,289,718,-49,-716],[584,2252,289,716,-42,-714],[875,2252,289,715,-36,-713],[1166,2252,289,712,-29,-709],[1457,2252,304,710,-23,-707],[1763,2252,313,704,-18,-701],[2078,2252,319,699,-14,-696],[2399,2252,322,690,-13,-687],[2723,2252,326,675,-12,-672],[3051,2252,340,652,-9,-649],[3393,2252,358,615,-5,-612],[0,2974,373,611,11,-609],[375,2974,388,605,28,-608],[765,2974,403,603,37,-610],[1170,2974,505,595,39,-611],[1677,2974,483,588,37,-613],[2162,2974,332,586,35,-615],[2496,2974,325,616,50,-644],[2823,2974,509,667,-129,-696],[3334,2974,591,665,-211,-694],[0,3643,646,641,-267,-670],[648,3643,664,623,-286,-651],[1314,3643,626,631,-250,-659],[1942,3643,574,638,-202,-666],[2518,3643,517,644,-150,-672],[3037,3643,459,647,-98,-675],[3498,3643,425,651,-68,-679],[0,4296,406,654,-51,-683],[408,4296,401,656,-47,-685],[811,4296,398,657,-46,-686],[1211,4296,403,659,-53,-688],[1616,4296,416,661,-68,-690],[2034,4296,434,664,-88,-693],[2470,4296,454,663,-112,-692],[2926,4296,477,665,-137,-694],[3405,4296,500,664,-161,-694],[0,4963,518,666,-183,-696],[520,4963,538,666,-205,-696],[1060,4963,553,666,-224,-696],[1615,4963,564,665,-237,-696],[2181,4963,575,665,-246,-696],[2758,4963,583,663,-252,-694],[3343,4963,587,663,-256,-694],[0,5631,589,660,-258,-692],[591,5631,593,659,-256,-690],[1186,5631,600,657,-254,-688],[1788,5631,598,658,-246,-688],[2388,5631,587,658,-228,-687]],"side":0.5},"honeycutt":{"name":"Ryan Honeycutt","lefty":true,"stance":54,"from":56,"real":58,"n":87,"contact":64,"meta":[[0,0,311,756,-120,-752],[313,0,306,773,-118,-769],[621,0,304,796,-120,-793],[927,0,301,812,-121,-809],[1230,0,296,824,-122,-820],[1528,0,296,824,-122,-820],[1826,0,287,833,-122,-829],[2115,0,302,833,-141,-829],[2419,0,326,829,-165,-826],[2747,0,351,821,-190,-816],[3100,0,372,810,-211,-805],[3474,0,372,811,-211,-807],[0,835,402,785,-241,-780],[404,835,410,771,-248,-767],[816,835,413,760,-252,-756],[1231,835,411,752,-250,-748],[1644,835,411,754,-250,-750],[2057,835,411,754,-250,-750],[2470,835,385,777,-226,-773],[2857,835,372,794,-213,-790],[3231,835,355,816,-196,-812],[3588,835,332,840,-173,-836],[0,1677,304,860,-145,-856],[306,1677,304,861,-145,-858],[612,1677,298,894,-124,-890],[912,1677,306,901,-124,-897],[1220,1677,313,907,-124,-903],[1535,1677,319,909,-124,-905],[1856,1677,324,911,-124,-907],[2182,1677,322,911,-123,-907],[2506,1677,328,907,-120,-903],[2836,1677,328,906,-116,-901],[3166,1677,326,904,-109,-899],[3494,1677,319,901,-97,-896],[0,2590,309,899,-84,-894],[311,2590,309,898,-82,-894],[622,2590,299,893,-68,-888],[923,2590,300,890,-67,-885],[1225,2590,298,887,-65,-882],[1525,2590,297,883,-63,-878],[1824,2590,294,878,-60,-874],[2120,2590,294,878,-60,-874],[2416,2590,292,870,-55,-865],[2710,2590,290,862,-53,-858],[3002,2590,289,855,-52,-850],[3293,2590,290,847,-52,-843],[3585,2590,289,844,-51,-839],[0,3491,288,844,-51,-839],[290,3491,287,840,-51,-835],[579,3491,281,842,-50,-837],[862,3491,279,844,-50,-840],[1143,3491,276,849,-50,-844],[1421,3491,266,855,-48,-850],[1689,3491,266,854,-48,-849],[1957,3491,259,861,-45,-856],[2218,3491,255,868,-41,-863],[2475,3491,251,870,-37,-865],[2728,3491,247,872,-33,-867],[2977,3491,257,866,-39,-861],[3236,3491,257,866,-39,-861],[3495,3491,337,785,-114,-780],[0,4365,555,928,-71,-924],[557,4365,450,759,-30,-758],[1009,4365,481,697,-35,-701],[1492,4365,455,688,-37,-697],[1949,4365,455,687,-37,-697],[2406,4365,420,781,-230,-797],[2828,4365,508,698,-318,-714],[3338,4365,496,705,-311,-720],[0,5295,400,713,-218,-727],[402,5295,303,715,-126,-731],[707,5295,303,716,-126,-731],[1012,5295,298,718,-130,-733],[1312,5295,328,723,-128,-737],[1642,5295,347,722,-126,-735],[1991,5295,351,725,-128,-737],[2344,5295,340,727,-130,-737],[2686,5295,338,727,-130,-737],[3026,5295,292,727,-118,-737],[3320,5295,288,727,-113,-737],[3610,5295,277,728,-99,-737],[0,6025,350,728,-172,-737],[352,6025,421,728,-241,-737],[775,6025,422,728,-241,-737],[1199,6025,443,730,-260,-739],[1644,6025,401,731,-216,-740],[2047,6025,328,731,-143,-739]]},"collins":{"name":"Cody Collins","lefty":false,"stance":57,"from":59,"real":61,"n":90,"contact":67,"meta":[[0,0,392,703,-263,-699],[394,0,404,703,-275,-699],[800,0,406,705,-277,-701],[1208,0,408,705,-279,-701],[1618,0,408,705,-279,-701],[2028,0,404,720,-275,-716],[2434,0,396,729,-267,-726],[2832,0,388,735,-260,-731],[3222,0,383,737,-254,-733],[3607,0,381,733,-252,-729],[0,739,381,716,-252,-712],[383,739,383,708,-254,-705],[768,739,388,708,-260,-705],[1158,739,390,708,-261,-705],[1550,739,392,708,-263,-705],[1944,739,392,710,-263,-707],[2338,739,390,710,-261,-707],[2730,739,390,710,-261,-707],[3122,739,390,710,-261,-707],[3514,739,383,710,-254,-707],[0,1457,377,710,-248,-707],[379,1457,362,720,-233,-716],[743,1457,350,735,-221,-731],[1095,1457,337,750,-208,-747],[1434,1457,324,762,-195,-758],[1760,1457,309,773,-180,-769],[2071,1457,295,779,-166,-775],[2368,1457,284,783,-155,-779],[2654,1457,276,785,-147,-781],[2932,1457,274,785,-145,-781],[3208,1457,272,785,-143,-781],[3482,1457,270,783,-141,-779],[3754,1457,274,781,-145,-777],[0,2244,280,779,-151,-775],[282,2244,286,775,-157,-771],[570,2244,297,773,-168,-769],[869,2244,297,773,-168,-769],[1168,2244,312,766,-183,-762],[1482,2244,324,760,-195,-756],[1808,2244,345,747,-216,-743],[2155,2244,354,733,-225,-729],[2511,2244,366,718,-237,-714],[2879,2244,377,701,-248,-697],[3258,2244,385,695,-256,-691],[3645,2244,391,693,-262,-689],[0,3025,394,691,-265,-687],[396,3025,396,689,-267,-686],[794,3025,392,687,-263,-684],[1188,3025,387,686,-258,-682],[1577,3025,377,686,-246,-682],[1956,3025,364,687,-229,-684],[2322,3025,347,712,-204,-708],[2671,3025,326,735,-172,-731],[2999,3025,302,750,-141,-747],[3303,3025,282,764,-111,-760],[3587,3025,280,773,-109,-769],[0,3800,276,781,-107,-777],[278,3800,270,788,-105,-785],[550,3800,260,796,-102,-792],[812,3800,533,909,-98,-906],[1347,3800,526,865,-92,-861],[1875,3800,523,863,-92,-859],[2400,3800,514,803,-86,-799],[2916,3800,547,693,-124,-691],[3465,3800,495,657,-71,-661],[0,4711,495,646,-67,-665],[497,4711,497,646,-67,-665],[996,4711,485,631,-67,-669],[1483,4711,470,627,-65,-672],[1955,4711,438,678,-65,-729],[2395,4711,627,775,-263,-830],[3024,4711,617,776,-265,-830],[0,5489,762,790,-408,-849],[764,5489,766,779,-416,-844],[1532,5489,705,743,-357,-815],[2239,5489,579,661,-239,-743],[2820,5489,474,649,-138,-741],[3296,5489,425,634,-90,-754],[3723,5489,371,644,-41,-775],[0,6281,293,625,-61,-748],[295,6281,387,615,-75,-750],[684,6281,520,607,-109,-756],[1206,6281,563,606,-121,-758],[1771,6281,592,606,-128,-758],[2365,6281,608,604,-129,-756],[2975,6281,613,606,-122,-756],[0,6908,613,605,-122,-756],[615,6908,613,605,-122,-756],[1230,6908,598,604,-101,-754],[1830,6908,573,605,-82,-754]]},"rscott":{"name":"Robbie Scott","lefty":false,"stance":46,"from":48,"real":50,"n":79,"contact":56,"meta":[[0,0,408,704,-256,-701],[410,0,418,704,-260,-701],[830,0,418,706,-260,-703],[1250,0,416,706,-256,-703],[1668,0,408,708,-249,-704],[2078,0,401,708,-241,-704],[2481,0,401,708,-241,-704],[2884,0,403,708,-243,-704],[3289,0,401,710,-245,-706],[3692,0,401,709,-245,-706],[0,712,393,710,-241,-706],[395,712,384,708,-234,-706],[781,712,378,706,-228,-704],[1161,712,367,729,-217,-726],[1530,712,354,746,-206,-744],[1886,712,345,761,-196,-757],[2233,712,335,772,-187,-768],[2570,712,328,779,-180,-776],[2900,712,324,783,-174,-779],[3226,712,322,785,-174,-781],[3550,712,324,781,-176,-777],[0,1499,330,776,-183,-772],[332,1499,337,764,-191,-761],[671,1499,343,753,-196,-749],[1016,1499,347,738,-202,-734],[1365,1499,352,723,-208,-719],[1719,1499,365,704,-211,-701],[2086,1499,373,693,-213,-689],[2461,1499,378,693,-211,-689],[2841,1499,377,691,-210,-688],[3220,1499,375,691,-208,-688],[3597,1499,369,689,-198,-686],[0,2277,365,688,-191,-684],[367,2277,358,699,-181,-695],[727,2277,345,712,-166,-708],[1074,2277,332,727,-153,-723],[1408,2277,333,727,-151,-723],[1743,2277,305,746,-121,-742],[2050,2277,313,753,-127,-749],[2365,2277,321,764,-134,-761],[2688,2277,326,770,-136,-766],[3016,2277,332,776,-140,-772],[3350,2277,332,776,-140,-772],[3684,2277,330,789,-138,-785],[0,3068,330,787,-138,-783],[332,3068,321,792,-136,-789],[655,3068,307,791,-131,-787],[964,3068,287,781,-120,-777],[1253,3068,251,764,-90,-761],[1506,3068,251,766,-90,-763],[1759,3068,217,738,-60,-734],[1978,3068,266,658,-60,-654],[2246,3068,322,655,-50,-652],[2570,3068,498,649,-43,-656],[3070,3068,281,628,-43,-656],[3353,3068,362,607,-41,-656],[3717,3068,272,638,-69,-703],[0,3862,348,641,-140,-706],[350,3862,521,627,-314,-689],[873,3862,618,626,-408,-686],[1493,3862,674,652,-466,-712],[2169,3862,704,673,-500,-733],[2875,3862,573,678,-378,-742],[3450,3862,412,671,-230,-740],[0,4542,275,665,-103,-734],[277,4542,377,658,-105,-725],[656,4542,498,653,-106,-719],[1156,4542,563,656,-107,-721],[1721,4542,568,656,-112,-721],[2291,4542,570,658,-114,-723],[2863,4542,573,659,-118,-725],[3438,4542,575,661,-120,-725],[0,5209,576,661,-121,-725],[578,5209,577,663,-121,-727],[1157,5209,576,665,-121,-729],[1735,5209,571,663,-116,-729],[2308,5209,534,664,-108,-731],[2844,5209,475,664,-100,-733],[3321,5209,412,665,-91,-734]]},"dickens":{"name":"Tyler Dickens","lefty":false,"stance":52,"from":54,"real":56,"n":85,"contact":62,"meta":[[0,0,209,836,-89,-829],[211,0,209,840,-87,-833],[422,0,210,843,-86,-836],[634,0,207,845,-83,-838],[843,0,207,845,-83,-838],[1052,0,210,853,-82,-846],[1264,0,210,856,-80,-849],[1476,0,210,858,-78,-851],[1688,0,210,860,-78,-853],[1900,0,210,862,-77,-855],[2112,0,210,864,-77,-857],[2324,0,211,864,-76,-857],[2537,0,215,860,-76,-853],[2754,0,219,855,-76,-848],[2975,0,239,843,-94,-836],[3216,0,262,834,-119,-827],[3480,0,262,834,-119,-827],[0,866,306,801,-163,-795],[308,866,323,780,-182,-774],[633,866,341,760,-202,-754],[976,866,352,760,-215,-754],[1330,866,358,762,-223,-756],[1690,866,358,762,-223,-756],[2050,866,360,761,-225,-755],[2412,866,362,760,-225,-754],[2776,866,363,760,-224,-754],[3141,866,364,760,-223,-754],[3507,866,367,758,-222,-752],[0,1669,365,758,-220,-752],[367,1669,332,756,-172,-750],[701,1669,302,782,-138,-776],[1005,1669,256,819,-89,-812],[1263,1669,239,840,-72,-833],[1504,1669,236,847,-72,-840],[1742,1669,236,847,-72,-840],[1980,1669,243,836,-74,-829],[2225,1669,294,813,-76,-806],[2521,1669,330,785,-76,-778],[2853,1669,352,760,-78,-753],[3207,1669,369,746,-78,-739],[3578,1669,369,744,-78,-737],[0,2518,369,742,-78,-735],[371,2518,358,745,-76,-738],[731,2518,337,754,-76,-747],[1070,2518,307,766,-74,-759],[1379,2518,263,774,-74,-767],[1644,2518,263,774,-74,-767],[1909,2518,265,774,-75,-767],[2176,2518,267,768,-75,-761],[2445,2518,267,764,-74,-757],[2714,2518,265,770,-72,-763],[2981,2518,261,779,-70,-772],[3244,2518,259,779,-69,-772],[3505,2518,236,800,-61,-793],[0,3320,220,798,-56,-791],[222,3320,266,770,-101,-763],[490,3320,324,725,-155,-718],[816,3320,373,706,-193,-699],[1191,3320,373,706,-193,-699],[1566,3320,296,701,-46,-703],[1864,3320,486,686,-54,-707],[2352,3320,357,670,-50,-710],[2711,3320,200,818,-46,-867],[2913,3320,400,663,-238,-716],[3315,3320,400,662,-238,-716],[0,4140,687,669,-529,-720],[689,4140,712,675,-558,-722],[1403,4140,623,685,-479,-725],[2028,4140,427,691,-290,-729],[2457,4140,286,697,-153,-735],[2745,4140,285,697,-153,-735],[3032,4140,568,700,-168,-740],[0,4842,606,704,-174,-744],[608,4842,612,706,-180,-748],[1222,4842,617,708,-185,-750],[1841,4842,621,708,-189,-750],[2464,4842,621,708,-189,-750],[3087,4842,621,706,-189,-750],[0,5552,617,704,-185,-750],[619,5552,576,704,-178,-750],[1197,5552,524,702,-168,-750],[1723,5552,467,699,-155,-750],[2192,5552,467,699,-155,-750],[2661,5552,367,697,-134,-752],[3030,5552,341,697,-134,-754]]},"anninos":{"name":"Chris Anninos","lefty":false,"stance":56,"from":58,"real":60,"n":89,"contact":66,"meta":[[0,0,243,859,-91,-856],[245,0,243,898,-93,-895],[490,0,282,890,-132,-888],[774,0,282,890,-132,-888],[1058,0,341,855,-193,-852],[1401,0,365,811,-221,-808],[1768,0,382,746,-239,-743],[2152,0,382,735,-241,-732],[2536,0,378,736,-237,-734],[2916,0,377,736,-237,-734],[3295,0,356,738,-217,-735],[3653,0,341,738,-202,-735],[0,900,336,740,-197,-737],[338,900,339,740,-200,-737],[679,900,349,740,-210,-737],[1030,900,349,740,-210,-737],[1381,900,373,740,-232,-737],[1756,900,363,740,-222,-737],[2121,900,343,760,-195,-758],[2466,900,302,816,-147,-813],[2770,900,260,851,-98,-849],[3032,900,260,851,-98,-849],[3294,900,256,857,-98,-854],[3552,900,299,835,-98,-832],[0,1759,354,801,-98,-799],[356,1759,388,766,-98,-763],[746,1759,406,740,-98,-737],[1154,1759,406,740,-98,-737],[1562,1759,399,735,-98,-732],[1963,1759,377,751,-98,-748],[2342,1759,342,775,-98,-773],[2686,1759,299,799,-98,-797],[2987,1759,251,822,-97,-819],[3240,1759,252,820,-98,-817],[3494,1759,250,841,-96,-837],[3746,1759,252,839,-95,-836],[0,2602,251,826,-92,-823],[253,2602,291,812,-130,-808],[546,2602,315,793,-154,-789],[863,2602,330,778,-167,-774],[1195,2602,338,765,-171,-761],[1535,2602,340,761,-171,-758],[1877,2602,336,765,-161,-761],[2215,2602,334,766,-160,-761],[2551,2602,325,781,-119,-776],[2878,2602,304,788,-85,-784],[3184,2602,286,798,-58,-793],[3472,2602,288,803,-56,-799],[3762,2602,306,805,-54,-800],[0,3430,306,805,-54,-800],[308,3430,354,796,-50,-791],[664,3430,377,798,-48,-793],[1043,3430,391,805,-45,-800],[1436,3430,395,816,-39,-812],[1833,3430,390,833,-37,-828],[2225,3430,390,833,-37,-828],[2617,3430,361,851,-38,-847],[2980,3430,326,853,-33,-849],[3308,3430,293,848,-39,-843],[3603,3430,291,827,-67,-823],[0,4285,313,785,-82,-780],[315,4285,317,785,-84,-780],[634,4285,325,736,-71,-734],[961,4285,293,736,28,-735],[1256,4285,441,735,26,-739],[1699,4285,403,810,24,-830],[2104,4285,297,803,28,-834],[2403,4285,271,786,28,-819],[2676,4285,399,838,-134,-882],[3077,4285,521,703,-271,-756],[0,5125,551,705,-301,-763],[553,5125,558,698,-317,-769],[1113,5125,530,693,-299,-773],[1645,5125,530,694,-299,-773],[2177,5125,391,692,-167,-776],[2570,5125,288,688,-50,-776],[2860,5125,310,692,-56,-778],[3172,5125,386,694,-67,-778],[3560,5125,524,697,-83,-778],[0,5832,525,697,-84,-778],[527,5832,607,701,-93,-778],[1136,5832,638,709,-93,-778],[1776,5832,645,704,-88,-778],[2423,5832,634,709,-80,-776],[3059,5832,584,709,-37,-776],[0,6543,586,704,-39,-776],[588,6543,571,709,-50,-776],[1161,6543,540,709,-39,-776],[1703,6543,497,709,-30,-776]]},"streets":{"name":"Brandon Streets","lefty":false,"stance":47,"from":49,"real":51,"n":80,"contact":57,"meta":[[0,0,208,815,-90,-815],[210,0,208,814,-90,-814],[420,0,236,824,-118,-824],[658,0,216,796,-97,-796],[876,0,235,801,-116,-802],[1113,0,241,791,-122,-791],[1356,0,251,786,-132,-786],[1609,0,252,788,-133,-788],[1863,0,250,780,-131,-780],[2115,0,248,781,-127,-781],[2365,0,244,784,-123,-784],[2611,0,227,775,-106,-775],[2840,0,232,791,-111,-792],[3074,0,225,796,-103,-796],[3301,0,225,797,-102,-797],[3528,0,220,798,-97,-799],[3750,0,219,798,-96,-799],[0,826,218,800,-95,-800],[220,826,206,785,-81,-785],[428,826,206,783,-81,-784],[636,826,209,781,-84,-782],[847,826,222,794,-97,-795],[1071,826,225,790,-100,-791],[1298,826,216,774,-91,-775],[1516,826,217,774,-91,-775],[1735,826,217,774,-91,-775],[1954,826,214,775,-88,-775],[2170,826,210,773,-83,-773],[2382,826,217,792,-90,-792],[2601,826,223,789,-95,-789],[2826,826,213,791,-84,-791],[3041,826,212,791,-83,-792],[3255,826,216,792,-85,-793],[3473,826,218,792,-87,-793],[3693,826,220,792,-87,-793],[0,1628,220,792,-87,-793],[222,1628,222,773,-87,-774],[446,1628,224,771,-87,-772],[672,1628,227,786,-85,-787],[901,1628,245,783,-83,-784],[1148,1628,268,781,-81,-782],[1418,1628,268,780,-81,-781],[1688,1628,300,775,-77,-776],[1990,1628,308,773,-73,-774],[2300,1628,317,781,-77,-782],[2619,1628,313,786,-75,-787],[2934,1628,303,790,-73,-791],[3239,1628,290,791,-61,-792],[3531,1628,280,785,-72,-785],[3813,1628,268,780,-69,-780],[0,2422,308,773,-100,-773],[310,2422,335,745,-121,-746],[647,2422,318,746,-104,-748],[967,2422,318,747,-104,-748],[1287,2422,291,751,-20,-760],[1580,2422,308,745,-25,-764],[1890,2422,541,734,-31,-769],[2433,2422,454,736,-40,-785],[2889,2422,247,776,-45,-834],[3138,2422,248,775,-46,-834],[3388,2422,429,731,-211,-801],[0,3200,570,705,-345,-781],[572,3200,671,707,-446,-785],[1245,3200,664,712,-442,-791],[1911,3200,647,720,-431,-797],[2560,3200,647,722,-431,-799],[3209,3200,563,729,-351,-806],[0,3931,453,734,-245,-810],[455,3931,324,736,-122,-813],[781,3931,225,735,-27,-815],[1008,3931,188,735,5,-817],[1198,3931,187,735,6,-817],[1387,3931,187,730,21,-818],[1576,3931,256,727,9,-818],[1834,3931,286,725,-4,-818],[2122,3931,287,722,-15,-818],[2411,3931,282,718,-24,-817],[2695,3931,282,718,-25,-817],[2979,3931,243,714,-37,-817],[3224,3931,232,711,-41,-816]]},"branch":{"name":"Jason Branch","lefty":false,"stance":43,"from":45,"real":47,"n":76,"contact":53,"meta":[[0,0,369,716,-197,-711],[371,0,368,716,-197,-711],[741,0,368,716,-189,-711],[1111,0,362,716,-179,-711],[1475,0,357,716,-169,-711],[1834,0,344,716,-155,-711],[2180,0,327,731,-131,-726],[2509,0,329,731,-131,-726],[2840,0,279,815,-78,-810],[3121,0,278,820,-78,-815],[3401,0,279,848,-78,-843],[3682,0,284,853,-78,-848],[0,855,315,846,-78,-840],[317,855,315,846,-78,-840],[634,855,402,797,-77,-792],[1038,855,425,777,-77,-772],[1465,855,441,759,-77,-754],[1908,855,446,750,-77,-746],[2356,855,446,748,-77,-744],[2804,855,446,750,-77,-746],[3252,855,411,778,-76,-774],[3665,855,383,796,-75,-792],[0,1703,344,812,-75,-809],[346,1703,295,823,-72,-820],[643,1703,279,823,-71,-820],[924,1703,279,823,-71,-820],[1205,1703,284,784,-66,-782],[1491,1703,283,744,-62,-741],[1776,1703,308,716,-85,-713],[2086,1703,331,716,-110,-713],[2419,1703,344,716,-126,-713],[2765,1703,346,716,-128,-713],[3113,1703,351,713,-133,-711],[3466,1703,346,711,-128,-708],[0,2528,326,708,-108,-705],[328,2528,299,707,-81,-704],[629,2528,274,721,-57,-718],[905,2528,273,741,-59,-739],[1180,2528,265,737,-64,-734],[1447,2528,261,786,-67,-782],[1710,2528,259,786,-70,-782],[1971,2528,420,1150,-70,-1146],[2393,2528,275,788,-72,-784],[2670,2528,275,795,-75,-791],[2947,2528,237,816,-75,-812],[3186,2528,402,1021,-75,-1017],[3590,2528,224,806,-76,-804],[0,3680,405,912,-80,-911],[407,3680,479,866,-156,-866],[888,3680,478,829,-161,-830],[1368,3680,321,647,-100,-652],[1691,3680,323,651,-103,-657],[2016,3680,464,644,-105,-660],[2482,3680,219,782,-113,-797],[2703,3680,228,642,-115,-657],[2933,3680,391,843,-276,-858],[3326,3680,606,639,-490,-655],[0,4594,611,639,-503,-652],[613,4594,551,635,-457,-648],[1166,4594,453,635,-368,-647],[1621,4594,294,634,-227,-644],[1917,4594,265,637,-205,-644],[2184,4594,373,634,-241,-642],[2559,4594,479,632,-257,-641],[3040,4594,563,633,-273,-642],[0,5235,637,635,-291,-644],[639,5235,679,637,-300,-644],[1320,5235,702,639,-304,-647],[2024,5235,718,644,-312,-652],[2744,5235,720,647,-314,-655],[0,5884,713,648,-317,-656],[715,5884,695,651,-314,-658],[1412,5884,676,655,-317,-662],[2090,5884,656,657,-318,-665],[2748,5884,600,662,-323,-671],[3350,5884,562,665,-323,-675]]},"wolf":{"name":"Buddy Wolf","lefty":true,"stance":20,"from":20,"real":38,"n":79,"contact":45,"meta":[[0,0,351,760,-180,-753],[353,0,353,760,-182,-753],[708,0,359,762,-184,-755],[1069,0,362,762,-185,-755],[1433,0,366,764,-187,-757],[1801,0,369,764,-188,-757],[2172,0,371,765,-188,-759],[2545,0,373,766,-190,-759],[2920,0,375,766,-190,-759],[3297,0,377,766,-190,-759],[0,768,376,764,-189,-758],[378,768,375,763,-186,-759],[755,768,375,761,-186,-759],[1132,768,373,762,-184,-759],[1507,768,371,761,-180,-759],[1880,768,369,761,-178,-759],[2251,768,367,762,-174,-759],[2620,768,367,762,-174,-759],[2989,768,364,763,-171,-759],[0,1534,365,762,-172,-759],[367,1534,365,761,-174,-759],[734,1534,295,726,-126,-749],[1031,1534,340,727,-175,-750],[1373,1534,339,725,-174,-748],[1714,1534,381,725,-228,-748],[2097,1534,387,724,-234,-747],[2486,1534,381,722,-232,-745],[2869,1534,365,720,-220,-743],[3236,1534,337,718,-196,-741],[0,2298,336,718,-195,-741],[338,2298,282,714,-143,-737],[622,2298,266,740,-123,-763],[890,2298,250,771,-93,-794],[1142,2298,244,791,-77,-814],[1388,2298,252,807,-75,-830],[1642,2298,252,805,-75,-828],[1896,2298,261,805,-73,-828],[2159,2298,271,801,-72,-824],[2432,2298,276,802,-71,-824],[2710,2298,277,797,-70,-818],[2989,2298,282,794,-70,-815],[3273,2298,282,794,-70,-815],[0,3107,280,787,-70,-808],[282,3107,277,775,-68,-797],[561,3107,291,753,-71,-775],[854,3107,568,861,-91,-883],[1424,3107,339,688,-93,-711],[1765,3107,549,798,-93,-820],[2316,3107,353,659,-32,-709],[2671,3107,547,660,-40,-709],[3220,3107,457,658,-30,-709],[0,3970,274,658,-26,-711],[276,3970,304,656,-62,-713],[582,3970,302,656,-62,-713],[886,3970,755,915,-329,-976],[1643,3970,594,660,-345,-721],[2239,3970,547,666,-299,-727],[2788,3970,452,665,-208,-733],[3242,3970,335,670,-95,-739],[0,4887,335,676,-95,-739],[337,4887,242,723,-6,-792],[581,4887,213,709,28,-812],[796,4887,248,707,58,-810],[1046,4887,291,684,60,-788],[1339,4887,314,651,62,-759],[1655,4887,316,654,62,-759],[1973,4887,392,661,19,-762],[2367,4887,420,658,3,-761],[2789,4887,438,662,-2,-761],[3229,4887,442,666,-12,-763],[0,5612,428,669,-18,-761],[430,5612,426,669,-18,-761],[858,5612,298,681,-12,-761],[1158,5612,261,686,-5,-762],[1421,5612,254,688,5,-763],[1677,5612,310,691,-46,-765],[1989,5612,403,692,-137,-766],[2394,5612,405,692,-139,-766],[2801,5612,498,695,-228,-768]],"back":1},"campbell":{"name":"Henry Campbell","lefty":true,"stance":56,"from":58,"real":60,"n":89,"contact":66,"meta":[[0,0,264,851,-52,-847],[266,0,264,856,-52,-852],[532,0,263,859,-52,-855],[797,0,261,864,-52,-860],[1060,0,261,861,-52,-857],[1323,0,261,868,-52,-865],[1586,0,259,868,-52,-865],[1847,0,259,868,-52,-865],[2108,0,259,868,-52,-865],[2369,0,259,866,-52,-862],[2630,0,259,864,-52,-860],[2891,0,259,864,-52,-860],[3152,0,259,861,-52,-857],[3413,0,259,861,-52,-857],[3674,0,259,861,-52,-857],[0,870,260,861,-52,-857],[262,870,260,859,-52,-855],[524,870,264,859,-52,-855],[790,870,264,859,-52,-855],[1056,870,266,854,-52,-850],[1324,870,269,849,-52,-845],[1595,870,270,843,-52,-840],[1867,870,273,838,-52,-835],[2142,870,277,831,-52,-827],[2421,870,275,831,-52,-827],[2698,870,280,822,-52,-817],[2980,870,282,819,-52,-814],[3264,870,284,817,-52,-812],[3550,870,285,814,-52,-809],[0,1733,287,810,-52,-807],[289,1733,287,813,-52,-809],[578,1733,289,808,-52,-804],[869,1733,292,805,-52,-802],[1163,1733,294,803,-52,-799],[1459,1733,296,798,-52,-794],[1757,1733,297,795,-52,-791],[2056,1733,297,795,-52,-791],[2355,1733,302,785,-52,-781],[2659,1733,302,778,-52,-774],[2963,1733,306,775,-54,-771],[3271,1733,308,766,-56,-761],[3581,1733,311,761,-57,-756],[0,2548,309,761,-57,-756],[311,2548,311,747,-57,-743],[624,2548,313,742,-60,-738],[939,2548,317,742,-62,-738],[1258,2548,316,750,-61,-746],[1576,2548,316,760,-61,-756],[1894,2548,316,760,-61,-756],[2212,2548,315,789,-60,-784],[2529,2548,313,802,-59,-797],[2844,2548,309,814,-55,-809],[3155,2548,307,822,-52,-817],[3464,2548,306,830,-50,-824],[3772,2548,306,830,-50,-824],[0,3380,301,830,-45,-824],[303,3380,297,830,-42,-824],[602,3380,290,827,-37,-822],[894,3380,278,809,-29,-804],[1174,3380,292,785,-50,-781],[1468,3380,289,788,-47,-784],[1759,3380,329,703,-88,-700],[2090,3380,325,698,-83,-695],[2417,3380,320,691,-14,-693],[2739,3380,348,663,-12,-695],[3089,3380,446,639,-7,-698],[3537,3380,446,638,-7,-698],[0,4212,292,630,-52,-705],[294,4212,472,654,-232,-720],[768,4212,556,677,-319,-733],[1326,4212,521,675,-291,-731],[1849,4212,420,685,-197,-741],[2271,4212,417,685,-194,-741],[2690,4212,304,700,-93,-753],[2996,4212,268,705,-60,-758],[3266,4212,264,709,-42,-761],[3532,4212,292,712,-14,-764],[0,4926,356,717,-27,-766],[358,4926,358,717,-27,-766],[718,4926,424,718,-70,-766],[1144,4926,449,720,-95,-769],[1595,4926,446,720,-108,-769],[2043,4926,419,720,-106,-769],[2464,4926,368,723,-95,-771],[2834,4926,369,723,-97,-771],[3205,4926,270,726,-79,-774],[3477,4926,265,728,-74,-776],[3744,4926,260,731,-69,-779],[0,5659,348,731,-156,-779]]},"riley":{"name":"Josh Riley","lefty":false,"stance":41,"from":43,"real":45,"n":74,"contact":51,"meta":[[0,0,243,865,-85,-859],[245,0,241,863,-85,-859],[488,0,237,862,-83,-858],[727,0,237,859,-83,-855],[966,0,237,858,-83,-854],[1205,0,236,858,-83,-854],[1443,0,240,858,-88,-854],[1685,0,237,863,-88,-859],[1924,0,239,869,-88,-865],[2165,0,239,877,-88,-873],[2406,0,243,880,-88,-876],[2651,0,245,888,-88,-884],[2898,0,251,885,-88,-881],[3151,0,254,885,-88,-881],[3407,0,259,884,-88,-878],[3668,0,262,876,-88,-870],[0,890,262,876,-88,-870],[264,890,262,867,-88,-862],[528,890,265,865,-88,-859],[795,890,261,859,-84,-854],[1058,890,259,859,-83,-854],[1319,890,261,859,-83,-854],[1582,890,262,859,-83,-854],[1846,890,262,856,-80,-851],[2110,890,263,851,-79,-845],[2375,890,266,837,-77,-832],[2643,890,287,818,-94,-812],[2932,890,303,793,-107,-787],[3237,890,323,760,-124,-754],[3562,890,321,760,-123,-754],[0,1768,334,741,-132,-735],[336,1768,341,738,-138,-732],[679,1768,345,738,-138,-732],[1026,1768,345,736,-135,-732],[1373,1768,336,734,-121,-729],[1711,1768,336,734,-121,-729],[2049,1768,284,781,-61,-776],[2335,1768,279,808,-55,-804],[2616,1768,273,830,-52,-826],[2891,1768,261,843,-48,-838],[3154,1768,251,852,-44,-848],[3407,1768,248,849,-44,-845],[3657,1768,243,860,-41,-856],[0,2630,243,863,-36,-859],[245,2630,245,854,-30,-849],[492,2630,252,811,-32,-807],[746,2630,279,723,-58,-718],[1027,2630,284,723,-61,-716],[1313,2630,279,710,-19,-707],[1594,2630,276,712,-8,-721],[1872,2630,279,688,-11,-729],[2153,2630,488,676,-14,-735],[2643,2630,276,665,-5,-735],[2921,2630,276,665,-5,-735],[3199,2630,234,656,-22,-735],[3435,2630,491,667,-273,-738],[0,3495,604,676,-389,-741],[606,3495,781,1143,-565,-1201],[1389,3495,866,1185,-656,-1245],[2257,3495,866,1185,-656,-1245],[3125,3495,331,695,-127,-754],[3458,3495,294,695,-95,-754],[3754,3495,295,698,-105,-757],[0,4682,375,701,-116,-760],[377,4682,491,701,-124,-760],[870,4682,491,701,-124,-760],[1363,4682,632,703,-135,-763],[1997,4682,691,703,-142,-763],[2690,4682,734,705,-146,-763],[0,5389,753,705,-146,-763],[755,5389,757,705,-145,-763],[1514,5389,756,705,-143,-763],[2272,5389,734,709,-143,-765],[3008,5389,696,709,-136,-765]]},"vanderhoof":{"name":"Jarred Vanderhoof","lefty":true,"stance":8,"from":0,"real":31,"n":60,"contact":40,"meta":[[0,0,229,782,-79,-780],[231,0,229,780,-79,-778],[462,0,229,777,-79,-775],[693,0,229,777,-79,-775],[924,0,229,776,-79,-774],[1155,0,229,777,-79,-775],[1386,0,229,778,-79,-776],[1617,0,229,778,-79,-776],[1848,0,229,779,-79,-777],[2079,0,229,778,-79,-776],[2310,0,229,778,-79,-776],[2541,0,233,776,-83,-774],[2776,0,236,772,-86,-770],[3014,0,244,767,-94,-765],[3260,0,258,759,-108,-757],[3520,0,271,749,-121,-747],[3793,0,281,736,-131,-734],[0,784,291,726,-141,-724],[293,784,301,720,-151,-718],[596,784,307,720,-156,-718],[905,784,313,720,-161,-718],[1220,784,314,720,-162,-718],[1536,784,308,720,-157,-718],[1846,784,296,719,-146,-717],[2144,784,276,742,-125,-740],[2422,784,241,775,-89,-772],[2665,784,233,798,-79,-795],[2900,784,243,817,-79,-813],[3145,784,250,820,-78,-816],[3397,784,258,817,-77,-813],[3657,784,277,809,-75,-805],[0,1606,299,806,-79,-802],[301,1606,320,811,-83,-807],[623,1606,335,821,-89,-817],[960,1606,342,823,-93,-819],[1304,1606,342,798,-91,-796],[1648,1606,329,754,-76,-753],[1979,1606,364,683,-107,-682],[2345,1606,407,673,-152,-672],[2754,1606,348,669,-97,-670],[3104,1606,332,655,-48,-666],[3438,1606,465,628,-60,-660],[0,2431,302,617,-73,-656],[304,2431,281,614,-71,-656],[587,2431,414,622,-217,-662],[1003,2431,544,632,-367,-664],[1549,2431,561,642,-422,-667],[2112,2431,535,646,-413,-670],[2649,2431,500,650,-377,-674],[3151,2431,436,653,-313,-680],[3589,2431,440,651,-315,-686],[0,3086,438,650,-313,-691],[440,3086,429,645,-305,-695],[871,3086,405,634,-288,-697],[1278,3086,376,610,-280,-699],[1656,3086,363,606,-292,-701],[2021,3086,342,586,-296,-705],[2365,3086,295,586,-294,-707],[2662,3086,262,589,-305,-714],[2926,3086,249,594,-329,-720]]},"dawe":{"name":"Austyn Dawe","lefty":false,"stance":48,"from":50,"real":52,"n":81,"contact":58,"meta":[[0,0,274,745,-141,-741],[276,0,272,745,-135,-741],[550,0,265,751,-125,-746],[817,0,262,751,-125,-746],[1081,0,230,773,-89,-769],[1313,0,209,793,-69,-789],[1524,0,212,813,-69,-808],[1738,0,212,827,-69,-823],[1952,0,212,832,-69,-828],[2166,0,212,832,-69,-828],[2380,0,240,831,-69,-827],[2622,0,272,824,-69,-820],[2896,0,293,814,-69,-810],[3191,0,308,804,-69,-800],[3501,0,315,801,-69,-797],[0,834,315,801,-69,-797],[317,834,303,813,-69,-808],[622,834,284,824,-69,-820],[908,834,258,832,-69,-828],[1168,834,253,832,-69,-828],[1423,834,212,841,-69,-837],[1637,834,210,844,-69,-839],[1849,834,209,838,-69,-834],[2060,834,209,827,-69,-823],[2271,834,209,810,-69,-806],[2482,834,209,807,-69,-803],[2693,834,237,776,-97,-772],[2932,834,254,759,-117,-755],[3188,834,267,745,-130,-741],[3457,834,274,742,-138,-738],[3733,834,279,742,-141,-738],[0,1680,278,742,-141,-738],[280,1680,269,742,-132,-738],[551,1680,260,755,-118,-751],[813,1680,226,779,-86,-775],[1041,1680,212,799,-70,-794],[1255,1680,212,807,-70,-803],[1469,1680,212,804,-70,-800],[1683,1680,222,790,-70,-786],[1907,1680,279,759,-70,-755],[2188,1680,334,732,-69,-728],[2524,1680,380,728,-69,-724],[2906,1680,399,728,-66,-724],[3307,1680,399,728,-66,-724],[0,2489,409,725,-63,-721],[411,2489,401,722,-61,-718],[814,2489,372,717,-59,-712],[1188,2489,319,725,-53,-721],[1509,2489,247,790,-53,-786],[1758,2489,250,790,-53,-786],[2010,2489,216,848,-53,-844],[2228,2489,226,835,-53,-830],[2456,2489,230,807,-51,-800],[2688,2489,271,734,-89,-727],[2961,2489,309,705,-93,-701],[3272,2489,312,708,-96,-704],[3586,2489,323,657,-44,-707],[0,3339,463,626,-63,-710],[465,3339,453,614,-90,-710],[920,3339,316,607,-100,-704],[1238,3339,329,609,-106,-704],[1569,3339,332,609,-106,-701],[1903,3339,454,626,-223,-704],[2359,3339,453,655,-221,-718],[2814,3339,412,720,-185,-777],[3228,3339,322,751,-100,-800],[3552,3339,340,746,-125,-796],[0,4092,340,746,-125,-796],[342,4092,313,720,-107,-769],[657,4092,269,703,-68,-752],[928,4092,230,708,-31,-755],[1160,4092,262,714,-41,-760],[1424,4092,288,717,-46,-763],[1714,4092,288,717,-46,-763],[2004,4092,308,717,-49,-763],[2314,4092,316,720,-48,-766],[2632,4092,312,720,-46,-766],[2946,4092,298,718,-44,-766],[3246,4092,279,718,-41,-766],[3527,4092,275,718,-39,-766],[3804,4092,231,718,-22,-766]]},"ffry":{"name":"Faron Fry","lefty":false,"stance":46,"from":48,"real":50,"n":79,"contact":56,"meta":[[0,0,246,818,-81,-814],[248,0,246,812,-81,-808],[496,0,246,808,-81,-803],[744,0,246,794,-81,-790],[992,0,252,786,-86,-782],[1246,0,268,775,-102,-771],[1516,0,276,766,-111,-762],[1794,0,282,758,-116,-754],[2078,0,285,751,-116,-747],[2365,0,282,753,-113,-749],[2649,0,276,753,-105,-749],[2927,0,263,761,-90,-757],[3192,0,255,772,-81,-768],[3449,0,255,777,-81,-773],[3706,0,255,788,-81,-784],[0,820,255,802,-81,-798],[257,820,253,808,-81,-803],[512,820,248,808,-79,-803],[762,820,248,802,-79,-798],[1012,820,271,795,-78,-791],[1285,820,307,779,-81,-775],[1594,820,337,761,-78,-757],[1933,820,367,742,-81,-738],[2302,820,386,736,-81,-732],[2690,820,402,736,-81,-732],[3094,820,412,736,-81,-732],[3508,820,422,734,-81,-729],[0,1630,422,731,-81,-727],[424,1630,422,731,-81,-727],[848,1630,406,728,-74,-724],[1256,1630,397,725,-67,-721],[1655,1630,376,723,-57,-719],[2033,1630,360,720,-46,-716],[2395,1630,348,717,-45,-713],[2745,1630,331,714,-45,-710],[3078,1630,320,712,-46,-708],[3400,1630,309,717,-48,-713],[3711,1630,296,720,-48,-716],[0,2363,279,723,-48,-719],[281,2363,278,728,-48,-724],[561,2363,285,731,-45,-727],[848,2363,290,731,-45,-727],[1140,2363,293,736,-42,-732],[1435,2363,298,742,-45,-738],[1735,2363,300,747,-41,-743],[2037,2363,301,753,-39,-749],[2340,2363,298,762,-37,-758],[2640,2363,293,769,-37,-765],[2935,2363,282,772,-31,-768],[3219,2363,282,772,-50,-768],[3503,2363,293,765,-83,-761],[0,3137,324,751,-119,-749],[326,3137,372,695,-171,-694],[700,3137,390,671,-190,-669],[1092,3137,493,758,-135,-757],[1587,3137,293,684,-20,-683],[1882,3137,397,679,-31,-688],[2281,3137,268,661,-31,-688],[2551,3137,216,680,-31,-721],[2769,3137,342,660,-149,-702],[3113,3137,487,649,-294,-690],[0,3897,641,654,-453,-694],[643,3897,691,675,-517,-713],[1336,3897,610,682,-436,-719],[1948,3897,490,687,-327,-724],[2440,3897,334,698,-179,-732],[2776,3897,278,705,-126,-738],[3056,3897,279,713,-138,-745],[3337,3897,361,714,-152,-749],[0,4613,467,717,-165,-751],[469,4613,537,720,-179,-754],[1008,4613,575,725,-193,-760],[1585,4613,591,725,-204,-760],[2178,4613,591,729,-215,-765],[2771,4613,578,731,-223,-765],[3351,4613,558,729,-231,-765],[0,5346,526,728,-237,-765],[528,5346,493,728,-239,-765],[1023,5346,454,725,-245,-765]]},"bennett":{"name":"Joe Bennett","lefty":false,"stance":55,"from":57,"real":59,"n":88,"contact":65,"meta":[[0,0,361,748,-224,-744],[363,0,358,751,-222,-747],[723,0,353,751,-220,-747],[1078,0,350,751,-217,-747],[1430,0,350,751,-217,-747],[1782,0,347,751,-214,-747],[2131,0,337,751,-204,-747],[2470,0,327,754,-194,-749],[2799,0,301,759,-164,-755],[3102,0,267,805,-126,-801],[3371,0,231,843,-88,-838],[3604,0,231,843,-88,-838],[3837,0,203,883,-58,-878],[0,885,203,886,-58,-881],[205,885,203,877,-58,-873],[410,885,218,867,-58,-863],[630,885,238,854,-58,-850],[870,885,238,854,-58,-850],[1110,885,254,845,-58,-841],[1366,885,252,853,-61,-848],[1620,885,251,860,-61,-855],[1873,885,246,863,-61,-858],[2121,885,238,868,-61,-864],[2361,885,231,874,-61,-870],[2594,885,221,877,-61,-873],[2817,885,224,877,-61,-873],[3043,885,226,878,-61,-874],[3271,885,224,883,-61,-878],[3497,885,226,880,-61,-876],[3725,885,232,874,-62,-870],[0,1773,232,868,-62,-864],[234,1773,232,860,-62,-855],[468,1773,235,848,-62,-844],[705,1773,235,848,-62,-844],[942,1773,236,820,-63,-815],[1180,1773,259,802,-86,-798],[1441,1773,274,781,-103,-777],[1717,1773,287,759,-116,-755],[2006,1773,295,734,-125,-729],[2303,1773,297,734,-126,-729],[2602,1773,308,728,-138,-724],[2912,1773,311,725,-141,-721],[3225,1773,312,722,-139,-718],[3539,1773,307,719,-134,-715],[0,2643,299,716,-126,-712],[301,2643,299,716,-126,-712],[602,2643,281,739,-103,-735],[885,2643,262,754,-83,-749],[1149,2643,246,765,-68,-761],[1397,2643,244,774,-63,-769],[1643,2643,244,780,-61,-775],[1889,2643,244,781,-61,-777],[2135,2643,288,791,-58,-787],[2425,2643,315,794,-56,-790],[2742,2643,325,797,-53,-792],[3069,2643,299,800,-48,-795],[3370,2643,267,800,-48,-795],[3639,2643,267,800,-48,-795],[0,3445,269,768,-61,-764],[271,3445,297,739,-83,-737],[570,3445,324,684,-108,-681],[896,3445,335,676,-119,-675],[1233,3445,324,676,-91,-686],[1559,3445,327,676,-91,-686],[1888,3445,470,681,-22,-701],[2360,3445,486,673,-18,-701],[2848,3445,246,671,-20,-704],[3096,3445,269,671,-38,-709],[3367,3445,481,682,-250,-724],[0,4215,481,685,-250,-727],[483,4215,567,719,-344,-761],[1052,4215,514,719,-296,-764],[1568,4215,368,711,-159,-755],[1938,4215,224,716,-23,-761],[2164,4215,216,719,-20,-764],[2382,4215,216,719,-23,-764],[2600,4215,325,722,-23,-767],[2927,4215,423,725,-30,-769],[3352,4215,497,725,-43,-769],[0,4942,552,725,-50,-769],[554,4942,573,725,-58,-769],[1129,4942,573,724,-58,-769],[1704,4942,586,724,-68,-769],[2292,4942,582,724,-73,-769],[2876,4942,560,725,-75,-772],[3438,4942,539,725,-78,-772],[0,5669,509,725,-76,-772],[511,5669,509,728,-76,-775]]},"arlis":{"name":"Arlis Miller","lefty":false,"stance":69,"from":71,"real":73,"n":98,"contact":79,"meta":[[0,0,234,780,-71,-776],[236,0,231,780,-71,-776],[469,0,228,783,-71,-779],[699,0,228,783,-71,-779],[929,0,228,783,-71,-779],[1159,0,228,783,-71,-779],[1389,0,230,783,-72,-779],[1621,0,231,783,-74,-779],[1854,0,231,783,-74,-779],[2087,0,237,783,-77,-779],[2326,0,239,780,-77,-776],[2567,0,239,780,-77,-776],[2808,0,245,777,-77,-773],[3055,0,250,777,-77,-773],[3307,0,261,775,-79,-770],[3570,0,267,769,-79,-765],[0,785,278,766,-79,-762],[280,785,286,761,-82,-757],[568,785,305,751,-82,-747],[875,785,316,742,-82,-737],[1193,785,325,736,-82,-732],[1520,785,338,726,-85,-722],[1860,785,349,725,-85,-721],[2211,785,358,725,-85,-721],[2571,785,366,725,-85,-721],[2939,785,377,725,-88,-721],[3318,785,385,725,-88,-721],[3705,785,391,725,-88,-721],[0,1553,391,725,-88,-721],[393,1553,391,725,-88,-721],[786,1553,394,725,-88,-721],[1182,1553,391,725,-88,-721],[1575,1553,391,725,-88,-721],[1968,1553,385,725,-88,-721],[2355,1553,385,725,-88,-721],[2742,1553,385,725,-88,-721],[3129,1553,371,725,-85,-721],[3502,1553,360,725,-85,-721],[0,2280,349,725,-85,-721],[351,2280,336,725,-85,-721],[689,2280,315,725,-83,-721],[1006,2280,307,725,-83,-721],[1315,2280,264,739,-82,-735],[1581,2280,238,747,-81,-743],[1821,2280,241,755,-79,-751],[2064,2280,245,758,-79,-754],[2311,2280,245,757,-79,-753],[2558,2280,248,758,-79,-754],[2808,2280,252,750,-78,-746],[3062,2280,253,744,-77,-740],[3317,2280,264,733,-88,-729],[3583,2280,283,725,-110,-721],[0,3040,305,717,-129,-713],[307,3040,314,717,-143,-713],[623,3040,333,715,-165,-710],[958,3040,344,710,-178,-704],[1304,3040,347,707,-187,-702],[1653,3040,352,702,-195,-696],[2007,3040,352,699,-192,-693],[2361,3040,352,699,-192,-693],[2715,3040,344,691,-187,-685],[3061,3040,334,704,-180,-699],[3397,3040,327,729,-170,-724],[3726,3040,319,748,-154,-743],[0,3790,305,762,-137,-757],[307,3790,303,768,-132,-762],[612,3790,283,790,-110,-784],[897,3790,270,798,-96,-793],[1169,3790,261,801,-90,-795],[1432,3790,261,804,-96,-798],[1695,3790,259,804,-101,-798],[1956,3790,259,804,-101,-798],[2217,3790,250,798,-115,-793],[2469,3790,272,779,-145,-773],[2743,3790,297,743,-178,-737],[3042,3790,321,709,-203,-703],[3365,3790,204,647,-85,-641],[3571,3790,261,649,-90,-644],[3834,3790,235,647,-96,-649],[0,4596,512,647,-99,-652],[514,4596,325,633,-96,-652],[841,4596,204,622,-96,-644],[1047,4596,394,619,-283,-638],[1443,4596,457,619,-346,-638],[1902,4596,658,659,-544,-677],[2562,4596,622,641,-511,-658],[3186,4596,446,638,-344,-655],[3634,4596,281,644,-187,-660],[0,5257,226,649,-134,-666],[228,5257,228,654,-112,-669],[458,5257,494,665,-121,-680],[954,5257,513,667,-129,-682],[1469,5257,504,673,-143,-688],[1975,5257,499,677,-161,-693],[2476,5257,484,682,-176,-699],[2962,5257,479,685,-181,-702],[3443,5257,451,695,-203,-713],[0,5954,421,696,-206,-715]]},"storey":{"name":"Tyler Storey","lefty":false,"stance":53,"from":55,"real":57,"n":86,"contact":63,"meta":[[0,0,250,740,-117,-736],[252,0,239,748,-106,-744],[493,0,231,753,-95,-749],[726,0,222,759,-85,-755],[950,0,222,764,-85,-760],[1174,0,224,771,-89,-767],[1400,0,226,775,-92,-771],[1628,0,224,775,-91,-771],[1854,0,228,783,-95,-779],[2084,0,231,783,-98,-779],[2317,0,231,786,-98,-782],[2550,0,228,786,-98,-782],[2780,0,228,789,-98,-785],[3010,0,227,789,-98,-785],[3239,0,228,789,-100,-785],[3469,0,228,787,-100,-783],[3699,0,224,786,-98,-782],[0,791,224,786,-98,-782],[226,791,226,783,-98,-779],[454,791,224,783,-96,-779],[680,791,223,779,-95,-775],[905,791,223,775,-95,-771],[1130,791,222,772,-94,-768],[1354,791,220,770,-92,-765],[1576,791,223,767,-95,-763],[1801,791,220,767,-92,-763],[2023,791,220,759,-89,-755],[2245,791,223,756,-92,-752],[2470,791,226,755,-95,-751],[2698,791,228,753,-98,-749],[2928,791,237,751,-103,-746],[3167,791,239,751,-106,-746],[3408,791,245,751,-108,-746],[3655,791,247,751,-111,-746],[0,1579,250,751,-111,-746],[252,1579,250,751,-111,-746],[504,1579,253,751,-111,-746],[759,1579,256,751,-114,-746],[1017,1579,258,749,-114,-745],[1277,1579,258,748,-114,-744],[1537,1579,262,748,-117,-744],[1801,1579,264,745,-117,-741],[2067,1579,264,738,-117,-734],[2333,1579,265,734,-117,-730],[2600,1579,265,733,-117,-729],[2867,1579,262,732,-111,-727],[3131,1579,256,732,-106,-727],[3389,1579,256,732,-106,-727],[3647,1579,231,732,-84,-727],[0,2332,234,732,-87,-727],[236,2332,234,730,-87,-726],[472,2332,237,729,-84,-725],[711,2332,242,726,-84,-722],[955,2332,242,726,-84,-722],[1199,2332,247,723,-81,-719],[1448,2332,256,721,-81,-717],[1706,2332,258,727,-81,-723],[1966,2332,264,734,-81,-730],[2232,2332,266,759,-79,-753],[2500,2332,269,759,-79,-753],[2771,2332,281,651,-70,-646],[3054,2332,416,653,-196,-649],[3472,2332,324,653,-73,-649],[0,3093,519,661,-73,-659],[521,3093,277,664,-73,-665],[800,3093,276,666,-73,-668],[1078,3093,269,669,-76,-673],[1349,3093,441,683,-247,-692],[1792,3093,579,696,-391,-708],[2373,3093,639,712,-451,-725],[3014,3093,639,707,-457,-723],[0,3807,636,708,-457,-723],[638,3807,413,729,-247,-746],[1053,3807,253,706,-95,-727],[1308,3807,204,707,-54,-730],[1514,3807,233,707,-58,-733],[1749,3807,324,707,-65,-736],[2075,3807,324,704,-65,-736],[2401,3807,454,699,-81,-738],[2857,3807,484,695,-87,-741],[3343,3807,506,692,-92,-744],[0,4538,517,685,-100,-744],[519,4538,519,680,-108,-746],[1040,4538,523,680,-110,-746],[1565,4538,510,680,-125,-749],[2077,4538,477,678,-128,-749]]},"acevedo":{"name":"Anthony Sebastian Acevedo","lefty":false,"stance":51,"from":53,"real":55,"n":84,"contact":61,"meta":[[0,0,282,840,-96,-836],[284,0,284,845,-96,-840],[570,0,284,850,-96,-846],[856,0,290,850,-96,-846],[1148,0,293,853,-96,-849],[1443,0,296,853,-96,-849],[1741,0,296,853,-96,-849],[2039,0,296,847,-96,-843],[2337,0,299,842,-96,-837],[2638,0,299,833,-96,-829],[2939,0,299,822,-96,-817],[3240,0,299,804,-96,-800],[3541,0,299,790,-96,-786],[0,855,313,770,-110,-766],[315,855,330,744,-127,-740],[647,855,346,712,-143,-708],[995,855,359,681,-153,-677],[1356,855,365,681,-159,-677],[1723,855,365,681,-159,-677],[2090,855,365,681,-159,-677],[2457,855,356,678,-150,-674],[2815,855,350,678,-145,-674],[3167,855,353,678,-145,-674],[3522,855,359,678,-148,-674],[0,1627,363,675,-146,-671],[365,1627,365,675,-145,-671],[732,1627,366,675,-140,-671],[1100,1627,368,675,-136,-671],[1470,1627,359,681,-125,-677],[1831,1627,353,704,-113,-700],[2186,1627,345,724,-102,-720],[2533,1627,338,738,-92,-734],[2873,1627,330,748,-84,-744],[3205,1627,327,753,-82,-748],[3534,1627,327,751,-79,-747],[0,2382,327,744,-82,-740],[329,2382,330,735,-84,-731],[661,2382,336,721,-90,-717],[999,2382,345,704,-99,-700],[1346,2382,352,684,-106,-679],[1700,2382,356,669,-110,-665],[2058,2382,359,671,-113,-665],[2419,2382,359,671,-116,-665],[2780,2382,358,671,-115,-665],[3140,2382,358,668,-112,-662],[3500,2382,353,668,-107,-662],[0,3128,345,671,-96,-665],[347,3128,333,682,-84,-677],[682,3128,319,702,-73,-697],[1003,3128,299,717,-53,-711],[1304,3128,282,730,-38,-724],[1588,3128,264,745,-21,-740],[1854,3128,259,751,-18,-745],[2115,3128,253,757,-15,-751],[2370,3128,253,757,-13,-751],[2625,3128,256,753,-13,-748],[2883,3128,259,738,-13,-734],[3144,3128,290,707,-41,-702],[3436,3128,313,665,-59,-661],[3751,3128,310,658,-18,-656],[0,3887,445,658,-15,-656],[447,3887,543,655,-13,-656],[992,3887,267,649,-10,-654],[1261,3887,250,638,-10,-648],[1513,3887,316,661,-70,-677],[1831,3887,503,717,-254,-745],[2336,3887,609,757,-363,-789],[2947,3887,652,779,-409,-809],[0,4668,643,766,-409,-796],[645,4668,583,735,-354,-763],[1230,4668,460,692,-240,-720],[1692,4668,284,672,-76,-700],[1978,4668,203,675,2,-702],[2183,4668,187,681,10,-705],[2372,4668,283,682,-7,-708],[2657,4668,385,685,-30,-711],[3044,4668,434,685,-50,-711],[3480,4668,448,687,-61,-711],[0,5436,448,687,-70,-711],[450,5436,417,689,-73,-714],[869,5436,353,689,-67,-714],[1224,5436,273,689,-56,-714],[1499,5436,221,689,-30,-714],[1722,5436,195,688,-4,-714]]},"jfry":{"name":"Jeremy Fry","lefty":false,"stance":49,"from":51,"real":53,"n":82,"contact":59,"meta":[[0,0,333,694,-194,-689],[335,0,330,694,-188,-689],[667,0,318,692,-173,-686],[987,0,300,693,-155,-686],[1289,0,281,715,-134,-708],[1572,0,278,715,-131,-708],[1852,0,248,748,-98,-741],[2102,0,224,769,-73,-763],[2328,0,218,783,-71,-776],[2548,0,221,797,-73,-790],[2771,0,218,802,-73,-795],[2991,0,218,802,-73,-795],[3211,0,221,799,-76,-793],[3434,0,218,797,-73,-790],[3654,0,267,780,-73,-773],[0,804,297,769,-73,-763],[299,804,333,748,-76,-741],[634,804,366,726,-76,-719],[1002,804,385,697,-76,-690],[1389,804,387,696,-76,-689],[1778,804,398,693,-76,-686],[2178,804,398,692,-76,-686],[2578,804,390,690,-76,-686],[2970,804,371,718,-73,-713],[3343,804,338,745,-71,-741],[3683,804,338,746,-71,-742],[0,1575,276,797,-65,-790],[278,1575,221,813,-63,-806],[501,1575,216,816,-60,-809],[719,1575,224,810,-60,-803],[945,1575,229,799,-60,-793],[1176,1575,226,799,-60,-793],[1404,1575,267,763,-93,-754],[1673,1575,303,726,-123,-719],[1978,1575,327,692,-144,-685],[2307,1575,341,674,-155,-667],[2650,1575,352,668,-164,-662],[3004,1575,352,667,-164,-659],[3358,1575,355,659,-164,-651],[3715,1575,355,651,-161,-642],[0,2393,355,644,-158,-634],[357,2393,344,636,-144,-626],[703,2393,331,641,-132,-632],[1036,2393,330,641,-131,-632],[1368,2393,267,682,-71,-673],[1637,2393,237,707,-43,-697],[1876,2393,232,715,-43,-705],[2110,2393,229,728,-43,-719],[2341,2393,226,742,-41,-733],[2569,2393,226,743,-41,-734],[2797,2393,218,761,-41,-752],[3017,2393,221,769,-35,-760],[3240,2393,229,775,-30,-765],[3471,2393,306,731,-95,-722],[0,3170,393,623,-185,-615],[395,3170,397,623,-189,-615],[794,3170,235,642,-33,-637],[1031,3170,417,641,-27,-651],[1450,3170,379,625,-24,-662],[1831,3170,461,625,-24,-664],[2294,3170,221,626,-22,-664],[2517,3170,221,626,-22,-664],[2740,3170,492,627,-271,-662],[3234,3170,629,630,-408,-664],[0,3814,638,638,-423,-670],[640,3814,486,647,-281,-675],[1128,3814,278,652,-82,-681],[1408,3814,267,652,-73,-681],[1677,3814,344,656,-41,-683],[2023,3814,494,655,-54,-683],[2519,3814,569,655,-78,-683],[3090,3814,603,652,-101,-681],[0,4472,606,652,-125,-681],[608,4472,606,652,-125,-681],[1216,4472,546,652,-147,-681],[1764,4472,510,652,-144,-681],[2276,4472,477,653,-139,-683],[2755,4472,434,656,-117,-686],[3191,4472,387,660,-98,-692],[3580,4472,387,660,-98,-692],[0,5134,308,664,-82,-700],[310,5134,243,664,-79,-703]]},"harvey":{"name":"Ryan Harvey","lefty":false,"stance":68,"from":70,"real":72,"n":99,"contact":78,"meta":[[1775,4365,322,772,-183,-770],[2099,4365,331,772,-192,-770],[2432,4365,332,772,-195,-770],[2766,4365,332,772,-195,-770],[3100,4365,329,772,-194,-770],[0,5141,326,772,-191,-770],[328,5141,317,772,-182,-770],[647,5141,303,772,-167,-770],[1283,3559,280,800,-146,-797],[2921,2705,271,818,-137,-816],[2326,2705,268,830,-132,-828],[1131,2705,261,839,-125,-837],[3353,1839,254,853,-118,-851],[2540,1839,255,857,-117,-855],[446,1839,264,862,-125,-860],[2797,1839,273,856,-132,-854],[0,2705,281,852,-140,-849],[283,2705,286,847,-145,-844],[2014,2705,310,831,-165,-829],[3194,2705,317,812,-172,-810],[947,3559,334,801,-187,-798],[1907,3559,338,782,-192,-780],[2937,3559,343,774,-197,-772],[3282,3559,348,774,-201,-772],[0,4365,354,774,-205,-772],[356,4365,353,774,-204,-772],[711,4365,357,774,-207,-772],[952,5141,351,772,-202,-770],[1070,4365,351,774,-202,-772],[1423,4365,350,774,-200,-772],[2592,3559,343,775,-195,-773],[1565,3559,340,790,-192,-788],[0,3559,331,804,-184,-801],[2596,2705,323,821,-178,-818],[1394,2705,308,836,-163,-833],[1704,2705,308,836,-163,-833],[712,1839,269,862,-125,-860],[1854,951,254,874,-108,-872],[468,951,236,885,-87,-883],[3344,0,226,887,-78,-885],[2876,0,232,889,-80,-887],[1964,0,227,896,-80,-894],[2419,0,231,891,-80,-889],[3110,0,232,889,-80,-886],[0,951,232,886,-80,-884],[234,951,232,886,-80,-884],[1159,951,232,879,-80,-877],[706,951,228,884,-80,-881],[1393,951,229,876,-83,-873],[1624,951,228,875,-83,-872],[2110,951,228,871,-83,-869],[2340,951,225,871,-83,-869],[2791,951,220,866,-83,-864],[3013,951,221,866,-83,-864],[0,1839,222,864,-83,-862],[983,1839,220,861,-83,-858],[2096,1839,220,858,-83,-855],[1650,1839,220,859,-83,-856],[1205,1839,220,861,-83,-859],[2318,1839,220,858,-83,-856],[3460,951,220,865,-81,-863],[1872,1839,222,859,-80,-857],[1427,1839,221,861,-79,-859],[224,1839,220,864,-78,-862],[3236,951,222,866,-78,-864],[2567,951,222,867,-78,-865],[936,951,221,881,-76,-879],[2652,0,222,891,-78,-889],[1296,0,225,901,-79,-899],[2193,0,224,893,-78,-890],[779,0,228,931,-76,-928],[549,0,228,933,-76,-931],[0,0,259,949,-101,-946],[3072,1839,279,855,-118,-854],[2247,3559,343,780,-176,-781],[1949,5141,305,741,-136,-741],[3134,5141,368,738,-83,-747],[2761,5141,371,740,-86,-747],[3108,5915,552,717,-86,-738],[0,6652,551,717,-86,-738],[941,6652,530,694,-378,-743],[1473,6652,524,694,-378,-743],[2612,6652,616,687,-462,-744],[1999,6652,611,688,-463,-746],[1305,5141,642,745,-497,-811],[333,3559,612,802,-474,-868],[571,2705,558,847,-427,-913],[1523,0,439,899,-317,-965],[1009,0,285,909,-171,-977],[261,0,286,939,-172,-1008],[738,6652,201,709,-102,-770],[553,6652,183,714,-83,-772],[2666,5915,440,718,-99,-773],[2165,5915,499,722,-116,-775],[1051,5915,555,725,-133,-778],[1608,5915,555,725,-133,-778],[0,5915,526,735,-158,-787],[528,5915,521,735,-162,-787],[2256,5141,503,741,-167,-792]]},"ervine":{"name":"Tyler Ervine","lefty":false,"stance":41,"from":43,"real":45,"n":74,"contact":51,"meta":[[0,0,532,752,-104,-748],[534,0,529,752,-104,-748],[1065,0,526,752,-104,-748],[1593,0,518,752,-104,-748],[2113,0,509,752,-104,-748],[2624,0,498,752,-104,-748],[3124,0,486,752,-104,-748],[3612,0,475,752,-104,-748],[0,754,463,752,-104,-748],[465,754,449,752,-104,-748],[916,754,435,752,-104,-748],[1353,754,432,752,-104,-748],[1787,754,403,752,-104,-748],[2192,754,386,752,-104,-748],[2580,754,366,763,-104,-759],[2948,754,346,778,-104,-773],[3296,754,326,789,-104,-785],[3624,754,305,798,-103,-793],[0,1554,307,798,-102,-793],[309,1554,310,801,-102,-796],[621,1554,315,801,-99,-796],[938,1554,315,801,-96,-796],[1255,1554,312,801,-87,-796],[1569,1554,305,792,-74,-788],[1876,1554,297,786,-64,-782],[2175,1554,289,781,-53,-776],[2466,1554,277,778,-39,-773],[2745,1554,266,775,-24,-771],[3013,1554,270,772,-27,-768],[3285,1554,272,775,-27,-771],[3559,1554,272,781,-30,-776],[0,2357,272,789,-33,-785],[274,2357,269,795,-33,-791],[545,2357,269,792,-36,-788],[816,2357,274,793,-39,-789],[1092,2357,274,793,-39,-789],[1368,2357,286,795,-41,-791],[1656,2357,295,795,-41,-791],[1953,2357,300,798,-41,-793],[2255,2357,300,801,-41,-796],[2557,2357,292,803,-39,-799],[2851,2357,286,806,-39,-802],[3139,2357,289,802,-36,-798],[3430,2357,289,801,-33,-796],[3721,2357,286,789,-24,-785],[0,3165,289,758,-16,-753],[291,3165,292,735,-10,-731],[585,3165,316,686,-16,-682],[903,3165,357,658,-33,-659],[1262,3165,492,655,-10,-672],[1756,3165,480,661,-4,-685],[2238,3165,327,665,-1,-696],[2567,3165,260,669,1,-705],[2829,3165,452,672,-184,-713],[3283,3165,638,683,-376,-725],[0,3925,686,709,-416,-751],[688,3925,686,729,-419,-771],[1376,3925,500,728,-253,-768],[1878,3925,323,726,-99,-765],[2203,3925,252,723,-59,-759],[2457,3925,349,718,-70,-751],[2808,3925,475,712,-81,-742],[3285,3925,572,721,-96,-745],[0,4656,633,722,-112,-748],[635,4656,683,726,-133,-751],[1320,4656,705,732,-146,-753],[2027,4656,712,741,-159,-759],[2741,4656,712,742,-170,-762],[0,5400,701,746,-179,-766],[703,5400,682,751,-186,-768],[1387,5400,655,752,-193,-771],[2044,5400,616,752,-192,-771],[2662,5400,570,753,-192,-771],[3234,5400,515,755,-190,-771]]},"jmiller":{"name":"Joey Miller","lefty":true,"stance":35,"from":37,"real":39,"n":68,"contact":45,"meta":[[0,0,191,782,-81,-778],[193,0,190,777,-80,-773],[385,0,190,771,-80,-767],[577,0,190,771,-80,-767],[769,0,190,758,-77,-754],[961,0,200,752,-87,-748],[1163,0,206,747,-93,-743],[1371,0,214,739,-101,-735],[1587,0,221,731,-105,-727],[1810,0,224,731,-108,-727],[2036,0,230,720,-113,-716],[2268,0,234,718,-115,-714],[2504,0,234,715,-115,-711],[2740,0,236,715,-115,-711],[2978,0,236,715,-113,-711],[3216,0,234,712,-112,-708],[3452,0,230,712,-105,-708],[3684,0,229,712,-103,-708],[0,784,229,715,-101,-708],[231,784,225,712,-96,-706],[458,784,224,712,-93,-706],[684,784,224,710,-93,-706],[910,784,218,702,-87,-698],[1130,784,217,699,-83,-695],[1349,784,212,696,-77,-692],[1563,784,209,691,-73,-684],[1774,784,205,688,-68,-682],[1981,784,205,688,-68,-682],[2188,784,201,680,-64,-673],[2391,784,206,680,-63,-673],[2599,784,212,678,-61,-671],[2813,784,218,678,-61,-671],[3033,784,218,683,-59,-676],[3253,784,222,680,-61,-676],[3477,784,216,696,-53,-692],[3695,784,209,710,-52,-706],[0,1501,212,720,-49,-716],[214,1501,228,726,-61,-722],[444,1501,249,720,-80,-716],[695,1501,249,720,-80,-716],[946,1501,295,651,-120,-647],[1243,1501,428,712,-77,-711],[1673,1501,392,659,-34,-665],[2067,1501,324,651,-37,-673],[2393,1501,431,648,-43,-679],[2826,1501,431,651,-43,-682],[3259,1501,201,645,-44,-671],[3462,1501,412,702,-247,-727],[0,2229,545,675,-377,-698],[547,2229,540,667,-375,-687],[1089,2229,447,649,-288,-668],[1538,2229,447,649,-288,-668],[1987,2229,270,656,-120,-673],[2259,2229,234,659,-84,-676],[2495,2229,213,656,-44,-673],[2710,2229,256,656,-30,-673],[2968,2229,284,656,-28,-673],[3254,2229,284,656,-28,-673],[3540,2229,307,660,-29,-676],[0,2906,307,663,-36,-679],[309,2906,279,667,-38,-684],[590,2906,230,668,-40,-687],[822,2906,200,675,-34,-692],[1024,2906,201,673,-36,-692],[1227,2906,208,653,-33,-698],[1437,2906,283,656,-101,-698],[1722,2906,356,651,-170,-700],[2080,2906,414,637,-221,-700]]},"yoder":{"name":"Brandon Yoder","lefty":true,"stance":53,"from":55,"real":57,"n":86,"contact":63,"meta":[[0,0,200,778,-79,-774],[202,0,208,775,-79,-771],[412,0,213,773,-79,-769],[627,0,213,770,-79,-766],[842,0,221,767,-79,-763],[1065,0,213,770,-79,-766],[1280,0,203,773,-79,-769],[1485,0,195,775,-79,-771],[1682,0,195,778,-79,-774],[1879,0,195,778,-79,-774],[2076,0,198,778,-79,-774],[2276,0,198,775,-79,-771],[2476,0,200,773,-79,-769],[2678,0,205,767,-79,-763],[2885,0,208,760,-79,-756],[3095,0,208,760,-79,-756],[3305,0,239,747,-108,-743],[3546,0,255,736,-124,-732],[3803,0,271,726,-137,-722],[0,780,273,726,-137,-722],[275,780,284,715,-147,-711],[561,780,289,705,-155,-701],[852,780,294,702,-157,-698],[1148,780,294,702,-157,-698],[1444,780,289,705,-150,-701],[1735,780,280,710,-142,-706],[2017,780,268,723,-126,-719],[2287,780,264,720,-126,-717],[2553,780,234,739,-98,-735],[2789,780,209,754,-75,-750],[3000,780,207,767,-75,-763],[3209,780,200,775,-74,-771],[3411,780,198,783,-77,-779],[3611,780,198,783,-77,-779],[3811,780,192,786,-74,-782],[0,1568,221,783,-74,-779],[223,1568,245,773,-77,-769],[470,1568,245,773,-77,-769],[717,1568,265,765,-79,-761],[984,1568,281,757,-77,-753],[1267,1568,291,749,-79,-745],[1560,1568,297,740,-79,-736],[1859,1568,306,736,-83,-732],[2167,1568,302,736,-82,-732],[2471,1568,304,731,-85,-727],[2777,1568,302,734,-87,-730],[3081,1568,299,736,-90,-732],[3382,1568,291,739,-90,-735],[3675,1568,278,744,-90,-740],[0,2353,278,744,-90,-740],[280,2353,284,757,-90,-753],[566,2353,281,760,-90,-756],[849,2353,281,775,-85,-771],[1132,2353,278,786,-79,-782],[1412,2353,265,783,-69,-779],[1679,2353,265,780,-69,-776],[1946,2353,263,741,-64,-737],[2211,2353,265,741,-64,-737],[2478,2353,323,650,-105,-646],[2803,2353,304,635,-90,-631],[3109,2353,304,628,-53,-626],[3415,2353,307,629,-56,-626],[0,3141,546,619,-66,-620],[548,3141,548,616,-65,-618],[1098,3141,250,606,-69,-615],[1350,3141,389,663,-198,-672],[1741,3141,484,676,-298,-685],[2227,3141,484,676,-298,-685],[2713,3141,512,679,-342,-688],[3227,3141,458,671,-306,-680],[3687,3141,276,635,-142,-644],[0,3822,268,637,-139,-646],[270,3822,284,645,-131,-654],[556,3822,284,642,-131,-652],[842,3822,304,648,-131,-657],[1148,3822,304,653,-139,-662],[1454,3822,291,655,-150,-666],[1747,3822,287,661,-159,-672],[2036,3822,289,665,-163,-678],[2327,3822,289,667,-163,-680],[2618,3822,294,662,-170,-685],[2914,3822,317,717,-196,-756],[3233,3822,351,736,-233,-797],[3586,3822,375,749,-256,-818],[0,4573,386,747,-269,-821],[388,4573,389,747,-272,-821]]},"capparelli":{"name":"Joseph Capparelli","lefty":false,"stance":30,"from":32,"real":34,"n":63,"contact":40,"meta":[[0,0,321,804,-176,-799],[323,0,321,804,-176,-799],[646,0,321,804,-176,-799],[969,0,318,805,-173,-800],[1289,0,318,805,-173,-800],[1609,0,316,805,-171,-800],[1927,0,316,806,-171,-801],[2245,0,316,806,-171,-801],[2563,0,313,808,-168,-803],[2878,0,313,808,-168,-803],[3193,0,311,810,-166,-805],[3506,0,306,812,-161,-808],[0,814,299,817,-154,-812],[301,814,299,817,-154,-812],[602,814,294,822,-149,-817],[898,814,289,827,-144,-822],[1189,814,287,829,-142,-825],[1478,814,284,832,-139,-827],[1764,814,287,829,-142,-825],[2053,814,289,832,-144,-827],[2344,814,304,812,-159,-808],[2650,814,313,799,-168,-794],[2965,814,313,783,-171,-778],[3280,814,318,771,-173,-766],[3600,814,316,771,-166,-766],[0,1648,316,769,-164,-764],[318,1648,281,803,-127,-799],[601,1648,294,828,-130,-825],[897,1648,308,846,-134,-843],[1207,1648,318,855,-137,-851],[1527,1648,321,860,-137,-856],[1850,1648,323,860,-139,-856],[2175,1648,304,855,-142,-851],[2481,1648,270,843,-142,-839],[2753,1648,255,818,-134,-817],[3010,1648,226,767,-98,-769],[3238,1648,306,687,-166,-691],[3546,1648,308,687,-166,-691],[0,2510,257,675,-83,-693],[259,2510,350,670,-81,-698],[611,2510,476,670,-79,-701],[1089,2510,204,661,-81,-703],[1295,2510,217,663,-88,-703],[1514,2510,221,665,-91,-703],[1737,2510,389,668,-251,-701],[2128,2510,476,665,-334,-696],[2606,2510,554,658,-406,-689],[3162,2510,561,648,-409,-679],[0,3187,565,636,-409,-667],[567,3187,568,635,-411,-667],[1137,3187,503,614,-338,-647],[1642,3187,449,607,-278,-640],[2093,3187,396,602,-217,-635],[2491,3187,364,597,-176,-633],[2857,3187,347,600,-147,-635],[3206,3187,349,599,-147,-635],[3557,3187,408,597,-168,-640],[0,3825,415,590,-149,-642],[417,3825,324,573,-22,-645],[743,3825,316,549,28,-642],[1061,3825,350,532,31,-642],[1413,3825,350,531,31,-642],[1765,3825,427,536,28,-655]]},"radich":{"name":"John Radich","lefty":false,"stance":31,"from":31,"real":42,"n":64,"contact":48,"meta":[[1364,857,301,818,-142,-812],[3091,0,285,837,-124,-831],[1069,0,270,848,-109,-842],[264,0,265,853,-106,-847],[0,0,262,855,-105,-849],[531,0,265,853,-108,-847],[798,0,269,850,-114,-844],[2567,0,285,840,-133,-834],[0,857,295,830,-146,-824],[1055,857,307,820,-157,-814],[2434,857,316,809,-166,-803],[3534,857,329,796,-177,-790],[1138,1689,336,780,-184,-774],[2044,1689,336,777,-184,-771],[1476,1689,332,780,-178,-774],[464,1689,324,786,-170,-780],[3219,857,313,797,-159,-791],[1667,857,290,818,-134,-812],[297,857,278,828,-121,-822],[3378,0,268,836,-109,-830],[2309,0,256,842,-97,-836],[1822,0,246,844,-87,-838],[1341,0,239,847,-80,-841],[1582,0,238,846,-79,-840],[2070,0,237,843,-79,-837],[2854,0,235,839,-78,-833],[3648,0,235,836,-78,-830],[577,857,237,827,-80,-821],[816,857,237,822,-80,-816],[1959,857,236,818,-79,-812],[2197,857,235,813,-78,-807],[2752,857,232,808,-75,-802],[2986,857,231,798,-74,-792],[0,1689,230,792,-73,-786],[232,1689,230,787,-73,-781],[1810,1689,232,780,-71,-774],[2707,1689,241,771,-70,-765],[3608,1689,250,753,-66,-747],[267,2483,251,747,-64,-741],[520,2483,257,745,-67,-739],[0,2483,265,750,-71,-745],[3316,1689,290,762,-92,-757],[2382,1689,323,777,-120,-772],[790,1689,346,782,-143,-777],[2950,1689,364,765,-160,-766],[2755,2483,352,707,-149,-706],[440,3235,330,699,-141,-690],[1709,3235,347,691,-48,-691],[3305,3235,563,662,-71,-693],[2475,3235,515,668,-88,-691],[2992,3235,311,667,-103,-697],[2058,3235,415,679,-219,-707],[1221,3235,486,695,-299,-714],[3532,2483,408,703,-231,-720],[1999,2483,254,709,-94,-723],[2255,2483,249,709,-93,-723],[2506,2483,247,708,-91,-721],[1466,2483,256,710,-97,-720],[1724,2483,273,710,-99,-720],[779,2483,315,720,-120,-730],[1096,2483,368,715,-174,-727],[3109,2483,421,707,-223,-734],[772,3235,447,698,-241,-741],[0,3235,438,701,-224,-744]]},"erickson":{"name":"Chad Erickson","lefty":false,"stance":28,"from":30,"real":32,"n":61,"contact":38,"meta":[[0,0,243,809,-69,-804],[245,0,243,808,-69,-803],[490,0,246,806,-69,-800],[738,0,246,801,-69,-796],[986,0,248,799,-69,-794],[1236,0,250,797,-69,-791],[1488,0,250,790,-69,-784],[1740,0,250,790,-69,-784],[1992,0,255,783,-69,-778],[2249,0,256,781,-68,-775],[2507,0,258,778,-68,-772],[2767,0,260,774,-68,-769],[3029,0,263,770,-68,-764],[3294,0,263,770,-68,-764],[3559,0,265,763,-65,-757],[3826,0,265,758,-65,-753],[0,811,269,752,-65,-746],[271,811,269,745,-65,-739],[542,811,272,738,-64,-732],[816,811,273,738,-64,-732],[1091,811,273,724,-62,-719],[1366,811,275,718,-62,-712],[1643,811,275,711,-61,-705],[1920,811,276,704,-61,-698],[2198,811,276,702,-61,-696],[2476,811,278,702,-61,-696],[2756,811,278,698,-59,-693],[3036,811,276,700,-56,-694],[3314,811,278,700,-56,-694],[3594,811,277,704,-55,-698],[0,1565,276,711,-56,-705],[278,1565,276,713,-56,-707],[556,1565,288,718,-70,-712],[846,1565,299,718,-81,-712],[1147,1565,317,702,-97,-698],[1466,1565,319,647,-79,-649],[1787,1565,385,650,-40,-658],[2174,1565,386,651,-42,-660],[2562,1565,346,659,-40,-671],[2910,1565,212,652,-39,-676],[3124,1565,403,645,-212,-680],[0,2285,582,644,-385,-685],[584,2285,654,654,-462,-692],[1240,2285,645,655,-455,-692],[1887,2285,423,662,-255,-696],[2312,2285,247,675,-86,-707],[2561,2285,233,702,-77,-732],[2796,2285,353,704,-74,-735],[3151,2285,451,687,-72,-718],[0,2991,527,670,-86,-703],[529,2991,564,650,-102,-685],[1095,2991,564,647,-102,-685],[1661,2991,577,631,-115,-685],[2240,2991,574,619,-112,-685],[2816,2991,543,618,-99,-692],[3361,2991,505,621,-81,-696],[0,3663,504,621,-80,-696],[506,3663,426,645,-36,-721],[934,3663,387,652,-16,-728],[1323,3663,341,659,8,-735],[1666,3663,328,663,0,-739]]},"abrigo":{"name":"Carlos Abrigo","lefty":false,"stance":42,"from":44,"real":46,"n":75,"contact":52,"meta":[[0,0,338,712,-185,-707],[340,0,333,712,-179,-707],[675,0,324,712,-169,-707],[1001,0,324,712,-169,-707],[1327,0,300,748,-142,-743],[1629,0,283,767,-122,-762],[1914,0,260,786,-99,-780],[2176,0,232,800,-71,-795],[2410,0,233,808,-69,-803],[2645,0,231,808,-69,-803],[2878,0,231,818,-69,-813],[3111,0,235,820,-71,-815],[3348,0,235,820,-71,-815],[3585,0,236,818,-71,-813],[3823,0,236,814,-71,-809],[0,822,235,814,-71,-809],[237,822,233,808,-69,-803],[472,822,233,806,-69,-801],[707,822,232,806,-69,-801],[941,822,232,804,-69,-799],[1175,822,230,804,-67,-799],[1407,822,230,802,-67,-797],[1639,822,229,804,-66,-799],[1870,822,229,802,-65,-797],[2101,822,231,800,-65,-795],[2334,822,231,792,-65,-787],[2567,822,233,779,-65,-774],[2802,822,231,779,-63,-774],[3035,822,276,745,-107,-740],[3313,822,294,726,-124,-721],[3609,822,308,708,-138,-703],[0,1638,314,706,-144,-701],[316,1638,313,704,-142,-699],[631,1638,316,704,-144,-699],[949,1638,286,704,-113,-699],[1237,1638,259,722,-85,-717],[1498,1638,247,737,-73,-732],[1747,1638,247,751,-73,-746],[1996,1638,249,755,-75,-750],[2247,1638,249,755,-75,-750],[2498,1638,250,761,-78,-756],[2750,1638,245,762,-79,-758],[2997,1638,237,768,-79,-764],[3236,1638,226,779,-79,-776],[3464,1638,231,786,-79,-783],[3697,1638,231,786,-79,-783],[0,2426,237,753,-75,-750],[239,2426,278,704,-116,-703],[519,2426,318,641,-150,-640],[839,2426,322,642,-112,-641],[1163,2426,292,635,-73,-640],[1457,2426,292,635,-73,-640],[1751,2426,296,616,-73,-636],[2049,2426,288,614,-140,-636],[2339,2426,472,614,-322,-636],[2813,2426,588,619,-438,-640],[3403,2426,624,626,-479,-644],[0,3181,624,626,-479,-644],[626,3181,373,637,-242,-646],[1001,3181,276,635,-152,-644],[1279,3181,283,631,-92,-640],[1564,3181,373,628,-87,-638],[1939,3181,430,624,-96,-634],[2371,3181,429,624,-95,-634],[2802,3181,509,624,-135,-634],[3313,3181,522,622,-150,-632],[0,3820,498,626,-148,-636],[500,3820,449,628,-132,-640],[951,3820,349,627,-106,-642],[1302,3820,349,629,-106,-644],[1653,3820,239,606,-71,-646],[1894,3820,308,588,-128,-646],[2204,3820,455,573,-257,-646],[2661,3820,520,557,-299,-648],[3183,3820,531,543,-285,-650]]},"marshburn":{"name":"Tyler Marshburn","lefty":false,"stance":38,"from":40,"real":42,"n":71,"contact":48,"meta":[[0,0,292,827,-136,-823],[294,0,301,818,-143,-815],[597,0,310,808,-152,-804],[909,0,315,798,-157,-795],[1226,0,322,790,-164,-787],[1550,0,322,789,-164,-786],[1874,0,326,773,-168,-769],[2202,0,326,768,-168,-764],[2530,0,329,766,-171,-762],[2861,0,326,766,-168,-762],[3189,0,324,768,-166,-764],[3515,0,324,768,-166,-764],[0,829,319,773,-164,-769],[321,829,317,775,-161,-771],[640,829,315,777,-159,-774],[957,829,312,780,-157,-776],[1271,829,308,782,-154,-778],[1581,829,308,782,-154,-778],[1891,829,303,782,-150,-778],[2196,829,301,782,-150,-778],[2499,829,298,782,-147,-778],[2799,829,296,782,-145,-778],[3097,829,294,782,-145,-778],[3393,829,294,782,-145,-778],[3689,829,289,782,-140,-778],[0,1613,284,782,-136,-778],[286,1613,279,782,-133,-778],[567,1613,277,782,-131,-778],[846,1613,277,784,-126,-781],[1125,1613,277,784,-126,-781],[1404,1613,277,784,-119,-781],[1683,1613,275,787,-114,-783],[1960,1613,275,787,-112,-783],[2237,1613,275,789,-112,-786],[2514,1613,272,789,-110,-786],[2788,1613,272,791,-110,-788],[3062,1613,269,797,-107,-793],[3333,1613,268,800,-107,-795],[3603,1613,263,800,-107,-795],[0,2415,268,800,-112,-795],[270,2415,275,798,-119,-793],[547,2415,277,797,-121,-793],[826,2415,312,770,-159,-764],[1140,2415,348,729,-194,-724],[1490,2415,362,692,-208,-687],[1854,2415,322,693,-168,-692],[2178,2415,322,693,-168,-692],[2502,2415,380,688,-65,-715],[2884,2415,380,688,-65,-715],[3266,2415,380,688,-65,-715],[0,3217,503,697,-347,-729],[505,3217,503,697,-347,-729],[1010,3217,632,721,-478,-753],[1644,3217,634,721,-481,-753],[2280,3217,578,747,-446,-778],[2860,3217,451,753,-326,-784],[3313,3217,313,759,-201,-790],[3628,3217,249,761,-150,-793],[0,3980,268,750,-114,-783],[270,3980,268,750,-114,-783],[540,3980,432,712,-129,-748],[974,3980,484,677,-145,-715],[1460,3980,527,675,-163,-715],[1989,3980,531,673,-166,-715],[2522,3980,510,668,-159,-715],[3034,3980,510,668,-159,-715],[3546,3980,427,665,-114,-720],[0,4732,366,662,-114,-720],[368,4732,284,700,-112,-724],[654,4732,286,681,-110,-724],[942,4732,359,668,-173,-727]]},"center":{"name":"Patrick Center","lefty":false,"stance":62,"from":64,"real":66,"n":90,"contact":72,"meta":[[0,0,274,811,-121,-807],[276,0,285,802,-135,-798],[563,0,297,784,-146,-779],[862,0,301,777,-151,-773],[1165,0,306,768,-158,-763],[1473,0,308,763,-158,-759],[1783,0,306,766,-156,-761],[2091,0,299,779,-144,-775],[2392,0,290,793,-131,-789],[2684,0,276,809,-115,-805],[2962,0,258,823,-94,-818],[3222,0,244,841,-78,-836],[3468,0,246,848,-78,-843],[3716,0,246,855,-78,-850],[0,857,249,859,-78,-855],[251,857,249,859,-78,-855],[502,857,246,859,-76,-855],[750,857,246,857,-76,-852],[998,857,245,855,-75,-850],[1245,857,244,850,-73,-846],[1491,857,244,846,-73,-841],[1737,857,243,839,-72,-834],[1982,857,243,830,-72,-825],[2227,857,243,816,-72,-811],[2472,857,244,807,-76,-802],[2718,857,249,802,-80,-798],[2969,857,253,798,-83,-793],[3224,857,253,798,-83,-793],[3479,857,251,802,-80,-798],[3732,857,246,803,-76,-798],[0,1718,245,807,-72,-801],[247,1718,245,807,-72,-802],[494,1718,245,809,-72,-805],[741,1718,244,809,-71,-805],[987,1718,244,809,-71,-805],[1233,1718,244,807,-71,-802],[1479,1718,246,805,-71,-800],[1727,1718,244,800,-71,-795],[1973,1718,246,798,-71,-793],[2221,1718,249,789,-73,-784],[2472,1718,253,784,-78,-779],[2727,1718,258,779,-83,-775],[2987,1718,260,775,-85,-770],[3249,1718,260,771,-85,-766],[3511,1718,262,769,-87,-763],[3775,1718,260,767,-85,-761],[0,2529,256,769,-80,-763],[258,2529,242,770,-67,-766],[502,2529,237,775,-62,-770],[741,2529,237,779,-64,-775],[980,2529,245,781,-67,-777],[1227,2529,252,781,-67,-777],[1481,2529,262,778,-67,-775],[1745,2529,267,771,-67,-768],[2014,2529,269,751,-64,-747],[2285,2529,272,730,-62,-727],[2559,2529,301,709,-60,-705],[2862,2529,326,705,-57,-702],[3190,2529,342,703,-55,-700],[3534,2529,349,703,-51,-700],[0,3312,331,698,-44,-695],[333,3312,301,696,-39,-693],[636,3312,267,696,-32,-690],[905,3312,267,696,-32,-690],[1174,3312,267,696,-32,-690],[1443,3312,267,696,-32,-690],[1712,3312,251,721,-37,-713],[1965,3312,304,701,-87,-693],[2271,3312,326,673,-112,-665],[2599,3312,326,673,-112,-665],[2927,3312,425,680,16,-677],[3354,3312,425,680,16,-677],[0,4035,425,680,16,-677],[427,4035,288,682,13,-679],[717,4035,342,681,-128,-677],[1061,4035,342,681,-128,-677],[1405,4035,428,676,-213,-672],[1835,4035,548,671,-331,-665],[2385,4035,587,660,-370,-654],[2974,4035,571,640,-363,-634],[0,4719,552,630,-350,-626],[554,4719,504,621,-309,-617],[1060,4719,463,607,-265,-611],[1525,4719,440,598,-240,-608],[1967,4719,402,584,-194,-608],[2371,4719,389,580,-172,-613],[2762,4719,381,575,-158,-615],[3145,4719,369,571,-137,-622],[3516,4719,363,573,-117,-633],[0,5351,370,577,-110,-638]]},"matusik":{"name":"Jason Matusik","lefty":false,"stance":62,"from":64,"real":66,"n":90,"contact":72,"meta":[[0,0,361,832,-202,-826],[363,0,362,832,-202,-826],[727,0,356,836,-197,-831],[1085,0,345,842,-188,-838],[1432,0,335,851,-179,-847],[1769,0,319,867,-167,-862],[2090,0,301,878,-151,-874],[2393,0,280,891,-132,-886],[2675,0,261,903,-113,-898],[2938,0,241,912,-93,-907],[3181,0,228,916,-76,-911],[3411,0,231,924,-76,-919],[3644,0,231,926,-76,-921],[0,928,233,928,-76,-924],[235,928,233,930,-79,-925],[470,928,232,928,-79,-924],[704,928,233,928,-79,-924],[939,928,228,928,-79,-924],[1169,928,231,927,-81,-923],[1402,928,226,924,-81,-919],[1630,928,225,920,-81,-916],[1857,928,221,918,-81,-913],[2080,928,222,912,-81,-907],[2304,928,231,910,-81,-905],[2537,928,235,907,-81,-903],[2774,928,235,907,-81,-903],[3011,928,233,910,-81,-905],[3246,928,228,914,-81,-910],[3476,928,219,919,-81,-914],[3697,928,207,924,-81,-919],[0,1860,205,928,-79,-924],[207,1860,205,934,-79,-928],[414,1860,207,937,-79,-931],[623,1860,210,933,-79,-928],[835,1860,210,931,-76,-926],[1047,1860,210,924,-74,-919],[1259,1860,219,912,-81,-907],[1480,1860,245,898,-104,-893],[1727,1860,270,881,-125,-876],[1999,1860,289,861,-141,-856],[2290,1860,305,845,-155,-840],[2597,1860,316,831,-165,-826],[2915,1860,319,819,-167,-814],[3236,1860,321,819,-167,-814],[3559,1860,319,817,-165,-812],[0,2799,315,819,-158,-814],[317,2799,308,824,-151,-819],[627,2799,301,835,-141,-831],[930,2799,291,840,-130,-835],[1223,2799,281,849,-116,-845],[1506,2799,264,858,-101,-854],[1772,2799,252,870,-88,-865],[2026,2799,254,875,-90,-870],[2282,2799,252,881,-90,-876],[2536,2799,247,886,-90,-882],[2785,2799,243,886,-91,-882],[3030,2799,241,886,-90,-882],[3273,2799,245,886,-90,-882],[3520,2799,256,885,-90,-879],[3778,2799,261,885,-88,-879],[0,3687,263,885,-83,-879],[265,3687,273,885,-79,-879],[540,3687,298,888,-81,-882],[840,3687,315,889,-83,-884],[1157,3687,319,888,-83,-884],[1478,3687,315,881,-81,-877],[1795,3687,308,860,-74,-854],[2105,3687,291,757,-55,-749],[2398,3687,352,745,-116,-737],[2752,3687,280,704,-44,-695],[3034,3687,368,701,-133,-695],[3404,3687,320,711,-25,-702],[0,4578,533,713,-16,-707],[535,4578,533,713,-16,-707],[1070,4578,419,720,-230,-716],[1491,4578,419,720,-230,-716],[1912,4578,564,723,-374,-716],[2478,4578,620,720,-433,-712],[3100,4578,592,713,-409,-705],[0,5303,506,704,-328,-695],[508,5303,302,692,-136,-684],[812,5303,231,683,-69,-674],[1045,5303,226,678,-72,-667],[1273,5303,228,673,-74,-665],[1503,5303,233,673,-74,-665],[1738,5303,245,673,-81,-665],[1985,5303,247,666,-79,-665],[2234,5303,254,655,-74,-665],[2490,5303,261,650,-74,-665],[2753,5303,270,627,-74,-665]]},"mack":{"name":"Bubba Mack","lefty":false,"stance":61,"from":63,"real":65,"n":90,"contact":71,"meta":[[0,0,480,729,-94,-726],[482,0,451,743,-94,-739],[935,0,399,785,-92,-782],[1336,0,337,822,-92,-818],[1675,0,265,844,-92,-840],[1942,0,265,844,-92,-840],[2209,0,254,855,-92,-851],[2465,0,255,851,-91,-847],[2722,0,306,824,-136,-820],[3030,0,342,782,-174,-777],[3374,0,368,733,-208,-728],[0,857,370,733,-210,-728],[372,857,388,733,-235,-728],[762,857,388,733,-235,-728],[1152,857,384,733,-232,-728],[1538,857,384,733,-232,-728],[1924,857,386,733,-235,-728],[2312,857,386,733,-235,-728],[2700,857,375,733,-217,-728],[3077,857,352,735,-190,-731],[3431,857,299,770,-134,-766],[3732,857,259,805,-96,-802],[0,1664,254,837,-98,-833],[256,1664,252,839,-98,-835],[510,1664,288,845,-101,-842],[800,1664,328,821,-101,-818],[1130,1664,355,808,-103,-804],[1487,1664,357,803,-101,-800],[1846,1664,339,810,-101,-806],[2187,1664,337,810,-101,-806],[2526,1664,239,834,-101,-831],[2767,1664,236,834,-98,-831],[3005,1664,243,825,-98,-822],[3250,1664,245,802,-96,-799],[3497,1664,286,767,-134,-764],[3785,1664,286,767,-134,-764],[0,2511,355,732,-208,-728],[357,2511,370,729,-226,-726],[729,2511,379,727,-235,-724],[1110,2511,386,725,-237,-722],[1498,2511,388,725,-239,-722],[1888,2511,388,723,-239,-719],[2278,2511,388,721,-237,-717],[2668,2511,390,721,-237,-717],[3060,2511,390,718,-237,-715],[3452,2511,393,718,-239,-715],[0,3245,393,718,-239,-715],[395,3245,393,718,-239,-715],[790,3245,386,721,-230,-715],[1178,3245,375,721,-219,-715],[1555,3245,364,721,-194,-715],[1921,3245,339,721,-154,-715],[2262,3245,299,736,-101,-731],[2563,3245,299,736,-101,-731],[2563,3245,299,736,-101,-731],[3147,3245,288,763,-63,-757],[3437,3245,303,738,-61,-733],[3742,3245,328,718,-56,-713],[0,4017,352,717,-52,-713],[354,4017,352,717,-52,-713],[708,4017,339,747,-38,-742],[1049,4017,341,790,-34,-784],[1392,4017,339,834,-34,-829],[1392,4017,339,834,-34,-829],[2070,4017,326,858,-34,-851],[2398,4017,326,855,-34,-849],[2726,4017,348,762,-67,-755],[3076,4017,375,685,-92,-679],[3453,4017,370,687,-85,-681],[0,4877,283,686,9,-684],[285,4877,402,684,22,-686],[689,4877,402,683,22,-686],[1093,4877,431,669,26,-681],[1526,4877,265,667,24,-677],[1793,4877,277,688,15,-697],[2072,4877,419,765,-130,-773],[2493,4877,511,805,-217,-813],[3006,4877,511,805,-217,-813],[0,5684,582,773,-277,-780],[584,5684,580,708,-268,-715],[1166,5684,535,663,-219,-668],[1703,5684,442,663,-119,-668],[2147,5684,317,665,15,-670],[2466,5684,321,665,15,-670],[2789,5684,301,665,60,-677],[3092,5684,294,663,82,-679],[3388,5684,294,649,98,-684],[3684,5684,308,637,98,-684],[0,6459,321,628,100,-686],[323,6459,321,628,100,-686]]},"reckart":{"name":"Bradley Reckart","lefty":false,"stance":64,"from":66,"real":68,"n":90,"contact":74,"meta":[[0,0,237,821,-83,-818],[239,0,225,821,-83,-818],[466,0,223,821,-81,-818],[691,0,223,812,-81,-809],[916,0,225,801,-81,-797],[1143,0,224,801,-80,-797],[1369,0,265,764,-116,-760],[1636,0,286,743,-140,-740],[1924,0,306,727,-159,-724],[2232,0,315,713,-168,-710],[2549,0,318,711,-171,-708],[2869,0,318,711,-171,-708],[3189,0,304,728,-157,-725],[3495,0,288,748,-141,-744],[3785,0,265,769,-116,-765],[0,823,237,789,-88,-786],[239,823,225,808,-76,-804],[466,823,224,808,-75,-804],[692,823,220,835,-75,-832],[914,823,222,840,-75,-836],[1138,823,224,843,-75,-840],[1364,823,223,840,-74,-836],[1589,823,224,838,-75,-834],[1815,823,225,839,-76,-834],[2042,823,225,836,-74,-832],[2269,823,225,836,-74,-832],[2496,823,225,834,-74,-830],[2723,823,228,834,-74,-830],[2953,823,228,832,-74,-827],[3183,823,228,831,-74,-826],[3413,823,232,820,-72,-816],[3647,823,235,816,-72,-811],[0,1668,237,806,-72,-802],[239,1668,239,797,-72,-793],[480,1668,251,788,-83,-783],[733,1668,253,788,-86,-783],[988,1668,269,778,-99,-773],[1259,1668,278,774,-106,-770],[1539,1668,281,772,-109,-767],[1822,1668,285,770,-111,-765],[2109,1668,288,767,-113,-763],[2399,1668,288,767,-113,-763],[2689,1668,295,758,-120,-754],[2986,1668,299,754,-125,-749],[3287,1668,301,749,-127,-744],[3590,1668,308,742,-134,-737],[0,2476,311,737,-136,-733],[313,2476,313,739,-139,-733],[628,2476,320,727,-145,-721],[950,2476,327,720,-152,-714],[1279,2476,329,713,-155,-708],[1610,2476,336,711,-159,-705],[1948,2476,338,709,-162,-703],[2288,2476,338,709,-162,-703],[2628,2476,338,709,-162,-703],[2968,2476,329,706,-152,-701],[3299,2476,316,727,-139,-721],[3617,2476,274,762,-97,-756],[0,3240,258,789,-83,-783],[260,3240,258,789,-83,-783],[520,3240,306,764,-90,-758],[828,3240,389,699,-93,-694],[1219,3240,435,690,-97,-685],[1656,3240,467,686,-99,-680],[2125,3240,469,683,-99,-678],[2596,3240,469,681,-99,-675],[3067,3240,403,674,-99,-668],[3472,3240,334,702,-97,-696],[3808,3240,255,739,-95,-733],[0,4031,258,764,-90,-758],[260,4031,261,743,-82,-737],[523,4031,260,746,-81,-740],[785,4031,370,668,-162,-664],[1157,4031,313,672,-70,-668],[1472,4031,529,674,-67,-675],[2003,4031,322,671,-60,-680],[2327,4031,322,671,-60,-680],[2651,4031,486,665,-318,-685],[3139,4031,486,665,-318,-685],[0,4797,518,667,-350,-689],[520,4797,421,674,-265,-694],[943,4797,237,681,-86,-694],[1182,4797,237,681,-90,-687],[1421,4797,235,680,-90,-687],[1658,4797,269,679,-122,-678],[1929,4797,262,679,-113,-678],[2193,4797,258,676,-104,-678],[2453,4797,276,679,-116,-682],[2731,4797,373,674,-208,-687],[3106,4797,373,676,-208,-689]]},"yates":{"name":"Jeremy Yates","lefty":true,"stance":65,"from":67,"real":69,"n":90,"contact":75,"meta":[[0,0,210,776,-72,-771],[212,0,210,776,-72,-771],[424,0,208,776,-70,-771],[634,0,208,776,-70,-771],[844,0,208,776,-70,-771],[1054,0,208,776,-70,-771],[1264,0,208,776,-70,-771],[1474,0,208,773,-70,-769],[1684,0,208,771,-70,-767],[1894,0,208,771,-70,-767],[2104,0,208,768,-70,-764],[2314,0,206,765,-68,-760],[2522,0,206,760,-68,-756],[2730,0,208,756,-70,-752],[2940,0,206,754,-68,-750],[3148,0,206,750,-68,-745],[3356,0,206,745,-68,-741],[3564,0,206,747,-68,-743],[3772,0,206,750,-68,-745],[0,778,206,752,-68,-747],[208,778,208,754,-68,-750],[418,778,208,760,-68,-756],[628,778,208,763,-68,-758],[838,778,208,769,-68,-765],[1048,778,208,771,-68,-767],[1258,778,208,773,-68,-769],[1468,778,208,776,-68,-771],[1678,778,208,776,-68,-771],[1888,778,208,776,-68,-771],[2098,778,208,776,-68,-771],[2308,778,208,776,-68,-771],[2518,778,208,776,-68,-771],[2728,778,209,776,-68,-771],[2939,778,208,773,-65,-769],[3149,778,208,773,-65,-769],[3359,778,210,773,-65,-769],[3571,778,210,773,-65,-769],[3783,778,210,772,-65,-768],[0,1556,210,771,-63,-767],[212,1556,210,771,-63,-767],[424,1556,213,771,-63,-767],[639,1556,213,769,-63,-765],[854,1556,215,769,-63,-765],[1071,1556,215,767,-63,-763],[1288,1556,217,767,-63,-763],[1507,1556,216,768,-62,-763],[1725,1556,215,768,-60,-763],[1942,1556,215,766,-59,-760],[2159,1556,217,766,-61,-760],[2378,1556,214,766,-58,-760],[2594,1556,208,764,-55,-758],[2804,1556,204,763,-50,-758],[3010,1556,202,760,-50,-756],[3214,1556,200,760,-50,-756],[3416,1556,202,760,-50,-756],[3620,1556,236,758,-52,-754],[0,2329,263,758,-52,-754],[265,2329,289,758,-55,-754],[556,2329,330,756,-57,-752],[888,2329,347,757,-59,-753],[1237,2329,356,758,-61,-754],[1595,2329,362,759,-65,-756],[1959,2329,360,765,-65,-760],[2321,2329,358,768,-70,-763],[2681,2329,345,779,-74,-773],[3028,2329,341,786,-81,-782],[3371,2329,330,793,-85,-789],[3703,2329,312,796,-89,-793],[0,3127,289,796,-92,-793],[291,3127,260,794,-92,-791],[553,3127,228,766,-78,-763],[783,3127,252,730,-100,-728],[1037,3127,295,677,-139,-676],[1334,3127,295,677,-139,-676],[1631,3127,456,668,-81,-674],[2089,3127,456,668,-81,-674],[2547,3127,458,661,-96,-674],[3007,3127,226,642,-98,-671],[3235,3127,306,651,-176,-691],[3543,3127,436,693,-311,-734],[0,3925,520,713,-416,-747],[522,3925,534,709,-441,-739],[1058,3925,445,651,-378,-669],[1505,3925,317,655,-254,-674],[1824,3925,277,656,-212,-676],[2103,3925,269,656,-202,-680],[2374,3925,302,653,-211,-685],[2678,3925,358,651,-213,-689],[3038,3925,369,640,-211,-693],[3409,3925,332,629,-196,-693]]},"ewilliams":{"name":"Everett Williams","lefty":true,"stance":65,"from":67,"real":69,"n":90,"contact":75,"meta":[[0,0,294,728,-88,-725],[296,0,294,730,-88,-727],[592,0,298,730,-92,-727],[892,0,300,728,-94,-725],[1194,0,302,728,-96,-725],[1498,0,302,727,-98,-724],[1802,0,304,726,-100,-723],[2108,0,306,726,-102,-723],[2416,0,306,724,-102,-721],[2724,0,308,720,-104,-717],[3034,0,308,718,-104,-714],[3344,0,310,715,-107,-712],[3656,0,310,715,-107,-712],[0,732,310,713,-107,-710],[312,732,312,711,-109,-708],[626,732,314,709,-111,-706],[942,732,314,707,-111,-704],[1258,732,314,707,-109,-704],[1574,732,311,711,-106,-708],[1887,732,308,718,-100,-714],[2197,732,300,730,-90,-727],[2499,732,296,746,-86,-743],[2797,732,298,759,-86,-756],[3097,732,296,772,-86,-769],[3395,732,297,788,-87,-785],[3694,732,298,800,-88,-797],[0,1534,294,813,-88,-810],[296,1534,294,817,-88,-814],[592,1534,292,817,-88,-814],[886,1534,295,815,-89,-812],[1183,1534,297,806,-89,-803],[1482,1534,302,792,-90,-789],[1786,1534,304,771,-90,-768],[2092,1534,304,749,-90,-745],[2398,1534,308,729,-94,-726],[2708,1534,321,711,-107,-708],[3031,1534,329,699,-117,-696],[3362,1534,333,693,-121,-690],[3697,1534,339,691,-127,-688],[0,2353,341,691,-129,-688],[343,2353,339,691,-127,-688],[684,2353,339,695,-127,-692],[1025,2353,339,697,-127,-694],[1366,2353,339,699,-127,-696],[1707,2353,339,699,-127,-696],[2048,2353,337,701,-125,-698],[2387,2353,335,701,-125,-698],[2724,2353,333,701,-123,-698],[3059,2353,333,704,-123,-700],[3394,2353,332,705,-122,-700],[3728,2353,330,705,-120,-700],[0,3060,327,706,-117,-701],[329,3060,325,709,-115,-704],[656,3060,318,710,-111,-705],[976,3060,314,713,-107,-708],[1292,3060,302,718,-96,-712],[1596,3060,300,722,-94,-717],[1898,3060,300,725,-94,-721],[2200,3060,300,729,-94,-725],[2502,3060,298,734,-94,-730],[2802,3060,299,742,-95,-737],[3103,3060,298,742,-94,-737],[3403,3060,287,741,-94,-736],[3692,3060,282,738,-93,-733],[0,3804,277,729,-92,-724],[279,3804,279,721,-90,-715],[560,3804,275,720,-88,-714],[837,3804,275,718,-88,-712],[1114,3804,250,736,-82,-733],[1366,3804,246,730,-80,-729],[1614,3804,248,700,-80,-702],[1864,3804,249,664,-79,-665],[2115,3804,249,664,-79,-665],[2366,3804,249,664,-79,-665],[2617,3804,310,596,-80,-607],[2929,3804,560,585,-88,-609],[3491,3804,397,579,-96,-613],[0,4542,337,641,-193,-685],[339,4542,337,641,-193,-685],[678,4542,337,641,-193,-685],[1017,4542,527,784,-408,-826],[1546,4542,538,780,-429,-820],[2086,4542,536,734,-427,-776],[2624,4542,519,641,-406,-696],[3145,4542,469,591,-363,-679],[3616,4542,467,623,-361,-679],[0,5328,335,627,-222,-694],[337,5328,327,624,-214,-698],[666,5328,306,624,-191,-700],[974,5328,261,616,-144,-702]]},"pearson":{"name":"Kyle Pearson","lefty":false,"stance":65,"from":67,"real":69,"n":90,"contact":75,"meta":[[0,0,193,804,-71,-801],[195,0,195,804,-72,-801],[392,0,195,804,-72,-801],[589,0,195,804,-72,-801],[786,0,195,804,-72,-801],[983,0,196,804,-72,-801],[1181,0,196,804,-72,-801],[1379,0,197,804,-72,-801],[1578,0,197,804,-72,-801],[1777,0,197,804,-72,-801],[1976,0,197,804,-72,-801],[2175,0,197,804,-72,-801],[2374,0,197,806,-72,-803],[2573,0,197,806,-72,-803],[2772,0,198,806,-72,-803],[2972,0,198,806,-72,-803],[3172,0,199,806,-72,-803],[3373,0,199,806,-72,-803],[3574,0,199,806,-72,-803],[3775,0,198,806,-72,-803],[0,808,198,806,-72,-803],[200,808,198,806,-72,-803],[400,808,198,806,-72,-803],[600,808,198,806,-72,-803],[800,808,199,806,-72,-803],[1001,808,199,809,-72,-805],[1202,808,199,809,-72,-805],[1403,808,201,811,-72,-808],[1606,808,201,811,-72,-808],[1809,808,201,811,-72,-808],[2012,808,201,811,-72,-808],[2215,808,205,813,-74,-810],[2422,808,205,813,-74,-810],[2629,808,207,813,-74,-810],[2838,808,208,813,-74,-810],[3048,808,210,813,-76,-810],[3260,808,212,813,-76,-810],[3474,808,214,811,-78,-808],[3690,808,214,811,-78,-808],[0,1623,214,811,-78,-808],[216,1623,215,809,-79,-805],[433,1623,216,806,-81,-803],[651,1623,216,806,-81,-803],[869,1623,217,802,-82,-799],[1088,1623,219,800,-83,-797],[1309,1623,219,798,-83,-794],[1530,1623,219,796,-83,-792],[1751,1623,221,793,-85,-790],[1974,1623,221,791,-85,-788],[2197,1623,221,787,-87,-784],[2420,1623,223,782,-89,-779],[2645,1623,223,778,-91,-775],[2870,1623,225,774,-96,-770],[3097,1623,225,772,-98,-768],[3324,1623,227,772,-100,-768],[3553,1623,249,763,-105,-759],[3804,1623,254,761,-107,-757],[0,2436,261,756,-109,-753],[263,2436,262,754,-109,-751],[527,2436,262,750,-109,-746],[791,2436,262,750,-109,-746],[1055,2436,260,743,-107,-740],[1317,2436,260,743,-107,-740],[1579,2436,258,743,-107,-740],[1839,2436,260,744,-109,-741],[2101,2436,254,743,-109,-740],[2357,2436,255,743,-109,-740],[2614,2436,282,730,-150,-727],[2898,2436,306,710,-179,-707],[3206,2436,339,674,-212,-671],[3547,2436,345,666,-223,-661],[0,3194,275,667,-153,-663],[277,3194,278,667,-155,-663],[557,3194,278,667,-155,-663],[837,3194,380,726,-102,-733],[1219,3194,380,726,-102,-733],[1601,3194,197,745,-96,-753],[1800,3194,350,719,-242,-727],[2152,3194,350,718,-242,-727],[2504,3194,608,706,-498,-716],[3114,3194,380,715,-273,-725],[3496,3194,592,726,-491,-735],[0,3941,514,730,-419,-740],[516,3941,387,728,-299,-740],[905,3941,387,726,-299,-738],[1294,3941,267,710,-185,-727],[1563,3941,291,699,-190,-718],[1856,3941,321,680,-192,-707],[2179,3941,351,658,-192,-694],[2532,3941,365,645,-194,-687]]},"bjones":{"name":"Bradley Jones","lefty":false,"stance":38,"from":40,"real":42,"n":71,"contact":48,"meta":[[0,0,227,770,-93,-766],[229,0,227,770,-93,-766],[458,0,227,770,-93,-766],[687,0,227,770,-93,-766],[916,0,227,770,-93,-766],[1145,0,227,770,-93,-766],[1374,0,227,770,-93,-766],[1603,0,227,770,-93,-766],[1832,0,225,770,-91,-766],[2059,0,225,770,-91,-766],[2286,0,225,770,-91,-766],[2513,0,225,770,-91,-766],[2740,0,225,770,-91,-766],[2967,0,225,770,-91,-766],[3194,0,227,770,-93,-766],[3423,0,227,770,-93,-766],[3652,0,227,770,-93,-766],[0,772,227,770,-93,-766],[229,772,230,770,-95,-766],[461,772,230,770,-95,-766],[693,772,232,770,-98,-766],[927,772,232,770,-98,-766],[1161,772,232,770,-98,-766],[1395,772,237,763,-103,-759],[1634,772,249,758,-115,-754],[1885,772,261,751,-127,-747],[2148,772,270,741,-136,-738],[2420,772,280,729,-146,-726],[2702,772,280,729,-146,-726],[2984,772,287,710,-150,-707],[3273,772,280,708,-141,-704],[3555,772,263,715,-117,-711],[3820,772,249,732,-95,-728],[0,1544,258,741,-93,-738],[260,1544,261,741,-93,-738],[523,1544,288,703,-89,-697],[813,1544,337,679,-88,-673],[1152,1544,363,677,-88,-671],[1517,1544,366,674,-88,-668],[1885,1544,337,705,-88,-699],[2224,1544,335,705,-86,-699],[2561,1544,323,799,-86,-795],[2886,1544,325,826,-86,-824],[3213,1544,323,820,-83,-819],[3538,1544,347,753,-107,-752],[0,2372,363,650,-124,-652],[365,2372,363,650,-124,-652],[730,2372,363,650,-124,-652],[1095,2372,669,619,-124,-659],[1766,2372,626,607,-131,-668],[2394,2372,387,598,-143,-678],[2783,2372,375,598,-148,-683],[3160,2372,366,607,-146,-685],[0,3024,598,610,-399,-683],[600,3024,638,605,-440,-678],[1240,3024,626,607,-425,-678],[1868,3024,540,658,-342,-728],[2410,3024,428,677,-229,-747],[2840,3024,430,679,-229,-750],[3272,3024,342,634,-127,-704],[3616,3024,347,588,-124,-659],[0,3705,344,579,-117,-652],[346,3705,335,586,-103,-663],[683,3705,325,587,-86,-673],[1010,3705,316,591,-69,-683],[1328,3705,282,605,-21,-702],[1612,3705,265,611,3,-709],[1879,3705,304,614,-28,-716],[2185,3705,330,626,-48,-723],[2517,3705,351,631,-52,-733],[2870,3705,354,634,-48,-738]]},"slewis":{"name":"Steele Lewis","lefty":false,"stance":36,"from":38,"real":40,"n":69,"contact":46,"meta":[[0,0,308,869,-101,-864],[310,0,308,869,-101,-864],[620,0,308,859,-101,-855],[930,0,308,850,-101,-845],[1240,0,307,847,-100,-842],[1549,0,306,845,-99,-840],[1857,0,306,847,-99,-842],[2165,0,306,847,-99,-842],[2473,0,306,852,-99,-847],[2781,0,307,855,-98,-850],[3090,0,306,857,-96,-852],[3398,0,306,862,-96,-857],[3706,0,308,862,-96,-857],[0,871,308,862,-96,-857],[310,871,308,864,-94,-859],[620,871,308,864,-94,-859],[930,871,307,864,-93,-859],[1239,871,308,862,-91,-857],[1549,871,308,862,-91,-857],[1859,871,308,862,-91,-857],[2169,871,308,859,-89,-855],[2479,871,308,857,-89,-852],[2789,871,308,857,-87,-852],[3099,871,308,855,-87,-850],[3409,871,309,855,-85,-850],[3720,871,308,852,-84,-847],[0,1737,308,850,-82,-845],[310,1737,308,845,-82,-840],[620,1737,307,845,-79,-840],[929,1737,307,840,-78,-835],[1238,1737,306,835,-77,-830],[1546,1737,306,835,-77,-830],[1854,1737,304,823,-76,-818],[2160,1737,303,820,-74,-815],[2465,1737,301,814,-72,-811],[2768,1737,293,809,-67,-806],[3063,1737,289,808,-65,-806],[3354,1737,289,806,-65,-803],[3645,1737,271,807,-57,-803],[0,2589,254,803,-47,-801],[256,2589,268,793,-58,-791],[526,2589,311,764,-94,-762],[839,2589,355,724,-133,-723],[1196,2589,356,721,-134,-720],[1554,2589,356,721,-134,-720],[1912,2589,421,664,-11,-664],[2335,2589,421,664,-11,-664],[2758,2589,394,666,-3,-669],[3154,2589,394,666,-3,-669],[3550,2589,440,670,-236,-676],[0,3394,440,670,-236,-676],[442,3394,535,667,-331,-674],[979,3394,565,663,-363,-669],[1546,3394,518,658,-319,-664],[2066,3394,430,650,-233,-659],[2498,3394,430,650,-233,-659],[2930,3394,313,655,-113,-664],[3245,3394,262,642,-57,-652],[3509,3394,240,628,-30,-642],[3751,3394,254,626,-30,-649],[0,4066,295,611,-54,-654],[297,4066,257,611,-16,-654],[556,4066,364,606,-99,-664],[922,4066,423,606,-133,-671],[1347,4066,516,589,-189,-681],[1865,4066,577,592,-219,-688],[2444,4066,620,597,-221,-696],[3066,4066,619,598,-219,-696],[0,4679,604,600,-189,-701]]},"briggs":{"name":"Cory Briggs","lefty":false,"stance":34,"from":36,"real":38,"n":67,"contact":44,"meta":[[0,0,242,812,-72,-805],[244,0,242,812,-72,-805],[488,0,254,795,-84,-789],[744,0,266,780,-96,-774],[1012,0,280,768,-111,-762],[1294,0,295,751,-125,-745],[1591,0,307,734,-137,-728],[1900,0,309,734,-139,-728],[2211,0,321,717,-149,-711],[2534,0,319,725,-144,-719],[2855,0,314,732,-137,-726],[3171,0,307,744,-125,-738],[3480,0,299,754,-113,-748],[3781,0,299,756,-113,-750],[0,814,290,763,-101,-757],[292,814,287,766,-96,-760],[581,814,283,768,-89,-762],[866,814,278,768,-84,-762],[1146,814,278,766,-82,-760],[1426,814,275,766,-79,-760],[1703,814,273,761,-77,-755],[1978,814,271,758,-72,-752],[2251,814,268,756,-72,-750],[2521,814,263,756,-69,-750],[2786,814,263,756,-69,-750],[3051,814,263,756,-69,-750],[3316,814,263,756,-74,-750],[3581,814,261,758,-74,-752],[0,1584,261,761,-77,-755],[263,1584,258,763,-79,-757],[523,1584,256,766,-79,-760],[781,1584,254,766,-79,-760],[1037,1584,251,773,-84,-767],[1290,1584,254,778,-84,-772],[1546,1584,254,785,-84,-779],[1802,1584,258,790,-86,-784],[2062,1584,258,792,-86,-786],[2322,1584,261,792,-86,-786],[2585,1584,290,766,-118,-762],[2877,1584,324,737,-164,-735],[3203,1584,324,688,-197,-687],[3529,1584,302,671,-173,-668],[0,2378,266,671,-106,-675],[268,2378,263,674,-106,-677],[533,2378,425,674,-108,-682],[960,2378,425,674,-108,-682],[1387,2378,505,667,-408,-680],[1894,2378,505,667,-408,-680],[2401,2378,527,669,-434,-682],[2930,2378,527,671,-437,-685],[3459,2378,406,674,-328,-685],[0,3054,345,669,-275,-677],[347,3054,290,662,-226,-668],[639,3054,243,657,-184,-658],[884,3054,251,653,-193,-651],[1137,3054,251,652,-193,-649],[1390,3054,275,640,-210,-639],[1667,3054,285,638,-212,-634],[1954,3054,292,604,-212,-624],[2248,3054,299,558,-212,-615],[2549,3054,338,577,-212,-612],[2889,3054,338,577,-212,-612],[3229,3054,485,577,-243,-615],[0,3725,548,570,-260,-627],[550,3725,604,563,-280,-636],[1156,3725,597,568,-296,-646],[1755,3725,686,565,-313,-651]]},"barnes":{"name":"Heath Barnes","lefty":false,"stance":34,"from":36,"real":38,"n":67,"contact":44,"meta":[[0,0,470,711,-92,-708],[472,0,465,709,-92,-705],[939,0,465,709,-92,-705],[1406,0,430,709,-92,-705],[1838,0,403,709,-92,-705],[2243,0,371,716,-92,-712],[2616,0,332,735,-92,-732],[2950,0,290,754,-91,-751],[3242,0,290,754,-91,-751],[3242,0,290,754,-91,-751],[3800,0,265,781,-90,-777],[0,783,269,779,-90,-776],[271,783,272,771,-90,-767],[545,783,273,761,-89,-758],[820,783,273,761,-89,-758],[1095,783,280,738,-96,-734],[1377,783,294,727,-109,-723],[1673,783,298,718,-114,-715],[1973,783,303,715,-116,-711],[2278,783,300,716,-113,-712],[2580,783,301,716,-113,-712],[2883,783,283,733,-91,-729],[3168,783,270,742,-76,-739],[3440,783,253,748,-59,-745],[3695,783,241,757,-45,-753],[0,1564,227,766,-30,-763],[229,1564,224,766,-28,-763],[455,1564,223,781,-23,-777],[680,1564,227,785,-23,-782],[909,1564,227,785,-21,-782],[1138,1564,230,788,-19,-784],[1370,1564,229,790,-18,-786],[1601,1564,229,790,-18,-786],[1832,1564,237,790,-13,-786],[2071,1564,239,788,-11,-784],[2312,1564,239,785,-10,-782],[2553,1564,232,777,-6,-773],[2787,1564,236,769,-4,-765],[3025,1564,236,766,-4,-763],[3263,1564,260,716,-18,-712],[3525,1564,289,661,-40,-658],[3816,1564,277,667,27,-665],[0,2356,278,665,33,-672],[280,2356,496,656,34,-679],[778,2356,496,656,34,-679],[1276,2356,496,656,34,-679],[1774,2356,504,668,-257,-684],[2280,2356,504,668,-257,-684],[2786,2356,635,678,-383,-690],[3423,2356,578,678,-331,-689],[0,3036,578,679,-331,-689],[580,3036,313,681,-76,-691],[895,3036,243,683,-9,-693],[1140,3036,241,685,22,-698],[1383,3036,308,680,13,-701],[1693,3036,320,680,6,-705],[2015,3036,320,686,6,-705],[2337,3036,314,685,3,-712],[2653,3036,303,684,8,-715],[2958,3036,294,674,15,-715],[3254,3036,282,667,22,-715],[3538,3036,267,667,29,-717],[3807,3036,263,667,32,-717],[3807,3036,263,667,32,-717],[3807,3036,263,667,32,-717],[3807,3036,263,667,32,-717],[3807,3036,263,667,32,-717]]},"acollins":{"name":"Andrew Collins","lefty":false,"stance":59,"from":61,"real":63,"n":90,"contact":69,"meta":[[0,0,355,711,-176,-707],[357,0,362,711,-174,-707],[721,0,351,711,-154,-707],[1074,0,327,750,-123,-747],[1403,0,294,808,-85,-804],[1699,0,297,852,-85,-849],[1998,0,297,876,-85,-873],[2297,0,297,876,-85,-873],[2596,0,330,865,-85,-862],[2928,0,386,848,-86,-844],[3316,0,430,819,-86,-816],[0,878,468,790,-86,-787],[470,878,492,764,-86,-760],[964,878,512,737,-86,-734],[1478,878,527,717,-86,-714],[2007,878,535,711,-85,-707],[2544,878,542,711,-85,-707],[3088,878,542,711,-85,-707],[0,1670,535,711,-85,-707],[537,1670,526,720,-85,-716],[1065,1670,511,739,-85,-736],[1578,1670,492,759,-84,-756],[2072,1670,470,784,-84,-780],[2544,1670,444,803,-84,-800],[2990,1670,417,819,-84,-816],[3409,1670,393,836,-84,-833],[0,2508,366,848,-84,-844],[368,2508,338,856,-84,-853],[708,2508,311,865,-84,-862],[1021,2508,287,867,-84,-864],[1310,2508,271,870,-84,-866],[1583,2508,271,870,-84,-866],[1856,2508,271,867,-84,-864],[2129,2508,271,863,-84,-860],[2402,2508,271,859,-84,-855],[2675,2508,274,852,-84,-849],[2951,2508,274,841,-84,-838],[3227,2508,274,828,-84,-824],[3503,2508,274,819,-84,-816],[3779,2508,276,803,-84,-800],[0,3380,276,788,-84,-785],[278,3380,278,770,-84,-767],[558,3380,280,755,-84,-752],[840,3380,285,739,-84,-736],[1127,3380,285,726,-84,-723],[1414,3380,287,722,-84,-718],[1703,3380,285,720,-82,-716],[1990,3380,278,726,-75,-723],[2270,3380,265,735,-62,-732],[2537,3380,263,744,-62,-740],[2802,3380,258,749,-62,-746],[3062,3380,254,755,-62,-752],[3318,3380,252,759,-62,-756],[3572,3380,263,759,-62,-756],[0,4170,271,759,-62,-756],[273,4170,278,759,-62,-756],[553,4170,280,755,-62,-752],[835,4170,280,755,-62,-752],[1117,4170,280,750,-62,-747],[1399,4170,276,750,-59,-747],[1677,4170,269,750,-57,-747],[1948,4170,263,753,-57,-749],[2213,4170,247,755,-55,-752],[2462,4170,230,757,-51,-754],[2694,4170,236,750,-44,-747],[2932,4170,258,731,-46,-732],[3192,4170,294,686,-59,-692],[3488,4170,313,649,-55,-663],[0,4931,322,638,-51,-670],[324,4931,461,633,-46,-674],[787,4931,360,640,-44,-676],[1149,4931,360,640,-44,-676],[1511,4931,382,658,-223,-679],[1895,4931,521,673,-364,-683],[2418,4931,587,682,-439,-687],[3007,4931,611,689,-470,-692],[0,5622,589,691,-448,-692],[591,5622,512,689,-371,-692],[1105,5622,399,691,-258,-694],[1506,5622,276,692,-139,-696],[1784,5622,267,696,-137,-705],[2053,5622,285,692,-150,-714],[2340,5622,342,686,-152,-723],[2684,5622,373,673,-146,-732],[3059,5622,388,667,-137,-736],[3449,5622,388,658,-128,-738],[0,6320,386,655,-128,-738],[388,6320,382,655,-128,-738],[772,6320,371,651,-128,-734],[1145,6320,382,649,-128,-732]]},"clark":{"name":"Travis Clark","lefty":false,"stance":61,"from":63,"real":65,"n":89,"contact":71,"meta":[[0,0,277,816,-128,-811],[279,0,274,810,-128,-805],[555,0,274,796,-128,-791],[831,0,274,784,-128,-779],[1107,0,275,776,-127,-771],[1384,0,274,776,-126,-771],[1660,0,277,779,-126,-774],[1939,0,277,779,-126,-774],[2218,0,277,779,-126,-774],[2497,0,275,776,-127,-771],[2774,0,275,779,-127,-774],[3051,0,277,776,-128,-771],[3330,0,309,776,-128,-771],[3641,0,344,776,-128,-771],[0,818,369,776,-128,-771],[371,818,386,774,-128,-769],[759,818,400,774,-129,-769],[1161,818,405,774,-129,-769],[1568,818,400,775,-129,-769],[1970,818,390,775,-129,-769],[2362,818,368,775,-129,-769],[2732,818,340,775,-129,-769],[3074,818,313,779,-129,-773],[3389,818,278,788,-129,-781],[3669,818,273,788,-129,-781],[0,1608,275,788,-129,-781],[277,1608,273,790,-129,-784],[552,1608,273,790,-129,-784],[827,1608,275,793,-129,-786],[1104,1608,273,791,-129,-786],[1379,1608,273,796,-129,-791],[1654,1608,272,799,-131,-794],[1928,1608,272,801,-131,-796],[2202,1608,272,804,-131,-799],[2476,1608,274,804,-131,-799],[2752,1608,274,804,-131,-799],[3028,1608,277,801,-131,-796],[3307,1608,278,795,-132,-791],[3587,1608,282,789,-133,-784],[0,2414,283,785,-132,-779],[285,2414,283,778,-132,-771],[570,2414,283,767,-132,-762],[855,2414,282,759,-131,-754],[1139,2414,282,754,-131,-749],[1423,2414,282,753,-131,-747],[1707,2414,282,750,-131,-744],[1991,2414,287,745,-133,-739],[2280,2414,289,743,-133,-737],[2571,2414,293,738,-136,-732],[2866,2414,297,735,-138,-729],[3165,2414,292,739,-136,-733],[3459,2414,292,745,-138,-739],[3753,2414,294,740,-138,-734],[0,3201,299,728,-138,-722],[301,3201,302,723,-136,-717],[605,3201,329,723,-138,-717],[936,3201,349,723,-136,-717],[1287,3201,349,723,-133,-717],[1638,3201,337,723,-131,-717],[1977,3201,324,723,-128,-717],[2303,3201,299,723,-123,-717],[2604,3201,272,743,-118,-737],[2878,3201,249,770,-116,-764],[3129,3201,239,788,-111,-781],[3370,3201,234,805,-103,-799],[3606,3201,239,815,-101,-809],[3847,3201,247,810,-98,-806],[0,4018,262,775,-111,-769],[264,4018,319,705,-163,-699],[585,4018,337,698,-146,-707],[924,4018,332,698,-98,-709],[1258,4018,526,685,-98,-709],[1786,4018,469,672,-98,-704],[2257,4018,469,672,-98,-704],[2728,4018,332,663,-158,-704],[3062,4018,526,681,-348,-723],[0,4795,596,715,-422,-754],[598,4795,582,727,-416,-767],[1182,4795,506,720,-350,-759],[1690,4795,332,705,-188,-742],[2024,4795,262,705,-126,-739],[2288,4795,229,704,-98,-737],[2519,4795,329,703,-76,-734],[2850,4795,366,700,-78,-732],[3218,4795,338,700,-95,-732],[3558,4795,371,703,-126,-734],[0,5524,381,707,-143,-739],[383,5524,379,710,-151,-744],[764,5524,369,714,-153,-752]]},"cayton":{"name":"Daniel Cayton","lefty":false,"stance":62,"from":64,"real":66,"n":90,"contact":72,"meta":[[0,0,245,816,-59,-812],[247,0,245,821,-59,-817],[494,0,247,823,-59,-819],[743,0,249,829,-59,-825],[994,0,251,829,-59,-825],[1247,0,252,826,-59,-822],[1501,0,255,818,-59,-814],[1758,0,258,816,-59,-812],[2018,0,260,810,-59,-807],[2280,0,260,805,-59,-801],[2542,0,263,808,-59,-804],[2807,0,259,804,-58,-800],[3068,0,256,803,-58,-799],[3326,0,264,792,-58,-788],[3592,0,318,769,-58,-765],[0,831,375,743,-58,-739],[377,831,412,715,-58,-711],[791,831,435,715,-58,-711],[1228,831,447,715,-58,-711],[1677,831,448,715,-58,-711],[2127,831,438,715,-58,-711],[2567,831,425,715,-58,-711],[2994,831,399,725,-58,-721],[3395,831,370,748,-58,-744],[0,1581,338,772,-59,-768],[340,1581,304,787,-59,-783],[646,1581,263,797,-59,-794],[911,1581,247,803,-59,-799],[1160,1581,250,805,-59,-801],[1412,1581,252,803,-59,-799],[1666,1581,251,795,-58,-791],[1919,1581,254,787,-58,-783],[2175,1581,256,774,-58,-770],[2433,1581,259,759,-58,-755],[2694,1581,272,748,-71,-744],[2968,1581,282,735,-79,-731],[3252,1581,287,733,-81,-729],[3541,1581,286,733,-79,-729],[0,2388,274,743,-66,-739],[276,2388,269,756,-58,-752],[547,2388,269,775,-58,-773],[818,2388,269,787,-58,-785],[1089,2388,262,796,-58,-794],[1353,2388,260,799,-61,-796],[1615,2388,267,796,-63,-794],[1884,2388,313,782,-63,-779],[2199,2388,360,751,-66,-747],[2561,2388,396,722,-66,-718],[2959,2388,427,702,-66,-698],[3388,2388,452,702,-66,-698],[0,3189,469,702,-68,-698],[471,3189,466,702,-63,-698],[939,3189,466,704,-61,-700],[1407,3189,461,704,-58,-700],[1870,3189,456,702,-58,-698],[2328,3189,447,702,-58,-698],[2777,3189,434,702,-58,-698],[3213,3189,417,699,-58,-695],[3632,3189,396,699,-58,-695],[0,3895,370,699,-58,-695],[372,3895,342,733,-58,-729],[716,3895,311,768,-58,-765],[1029,3895,277,796,-61,-794],[1308,3895,268,827,-58,-825],[1578,3895,610,1120,-57,-1117],[2190,3895,282,829,-55,-827],[2474,3895,287,790,-53,-788],[2763,3895,313,735,-66,-734],[3078,3895,344,655,-86,-654],[3424,3895,344,655,-86,-654],[0,5017,483,665,30,-680],[485,5017,483,665,30,-680],[970,5017,553,658,34,-680],[1525,5017,553,658,34,-680],[2080,5017,259,690,33,-716],[2341,5017,381,751,-81,-775],[2724,5017,564,788,-257,-812],[3290,5017,687,782,-375,-801],[0,5807,717,709,-405,-726],[719,5807,676,707,-364,-724],[1397,5807,528,717,-219,-737],[1927,5807,375,722,-71,-750],[2304,5807,262,722,43,-762],[2568,5807,241,717,61,-770],[2811,5807,374,717,69,-773],[3187,5807,484,709,33,-773],[0,6531,558,702,0,-765],[560,6531,603,694,-22,-757],[1165,6531,629,681,-42,-744],[1796,6531,625,673,-40,-734]]},"matte":{"name":"Phil Matte","lefty":false,"stance":61,"from":63,"real":65,"n":89,"contact":71,"meta":[[0,0,227,768,-83,-764],[229,0,229,768,-85,-764],[460,0,229,768,-85,-764],[691,0,229,773,-85,-769],[922,0,229,775,-85,-771],[1153,0,229,775,-85,-771],[1384,0,227,778,-85,-774],[1613,0,227,780,-85,-776],[1842,0,227,780,-85,-776],[2071,0,227,783,-85,-779],[2300,0,224,783,-83,-779],[2526,0,224,783,-83,-779],[2752,0,224,783,-83,-779],[2978,0,224,785,-83,-782],[3204,0,224,785,-83,-782],[3430,0,222,785,-80,-782],[3654,0,221,785,-80,-782],[0,787,221,785,-80,-782],[223,787,221,785,-80,-782],[446,787,219,785,-80,-782],[667,787,219,788,-80,-784],[888,787,219,788,-80,-784],[1109,787,221,788,-80,-784],[1332,787,222,788,-80,-784],[1556,787,224,788,-83,-784],[1782,787,224,788,-83,-784],[2008,787,224,788,-83,-784],[2234,787,224,788,-83,-784],[2460,787,224,788,-83,-784],[2686,787,224,788,-83,-784],[2912,787,224,788,-83,-784],[3138,787,224,788,-83,-784],[3364,787,224,788,-83,-784],[3590,787,224,788,-83,-784],[3816,787,229,785,-85,-782],[0,1577,229,783,-85,-779],[231,1577,229,783,-85,-779],[462,1577,229,780,-85,-776],[693,1577,232,778,-88,-774],[927,1577,232,775,-88,-771],[1161,1577,232,770,-88,-766],[1395,1577,232,765,-88,-761],[1629,1577,235,760,-88,-756],[1866,1577,235,755,-88,-751],[2103,1577,235,750,-88,-746],[2340,1577,235,747,-88,-743],[2577,1577,240,737,-90,-733],[2819,1577,245,732,-95,-728],[3066,1577,247,727,-98,-723],[3315,1577,255,722,-103,-718],[3572,1577,260,719,-108,-715],[3834,1577,260,717,-108,-713],[0,2362,265,711,-108,-708],[267,2362,260,709,-105,-705],[529,2362,252,711,-98,-708],[783,2362,252,719,-95,-715],[1037,2362,258,722,-95,-718],[1297,2362,260,722,-95,-718],[1559,2362,263,729,-93,-725],[1824,2362,265,729,-93,-725],[2091,2362,261,729,-90,-725],[2354,2362,255,724,-88,-720],[2611,2362,246,727,-85,-720],[2859,2362,246,727,-85,-720],[3107,2362,247,752,-80,-746],[3356,2362,250,755,-77,-748],[3608,2362,255,732,-72,-728],[0,3119,278,678,-77,-680],[280,3119,329,653,-146,-654],[611,3119,329,653,-146,-654],[942,3119,303,640,-75,-669],[1247,3119,518,635,-75,-674],[1767,3119,382,627,-80,-674],[2151,3119,349,630,-182,-677],[2502,3119,505,636,-340,-677],[3009,3119,505,637,-340,-677],[0,3799,620,650,-462,-677],[622,3799,523,646,-371,-674],[1147,3799,426,645,-279,-672],[1575,3799,329,640,-187,-667],[1906,3799,283,631,-144,-659],[2191,3799,286,634,-146,-662],[2479,3799,326,622,-100,-652],[2807,3799,377,620,-113,-649],[3186,3799,388,615,-113,-646],[3576,3799,365,615,-105,-649],[0,4451,293,613,-88,-652],[295,4451,295,612,-88,-652],[592,4451,250,609,-65,-664]]},"latimore":{"name":"F Quincy Latimore II","lefty":false,"stance":62,"from":64,"real":66,"n":89,"contact":72,"meta":[[0,0,272,757,-85,-754],[274,0,272,750,-85,-747],[548,0,272,744,-85,-740],[822,0,272,744,-85,-740],[1096,0,272,738,-85,-734],[1370,0,271,731,-84,-727],[1643,0,284,720,-95,-716],[1929,0,289,714,-100,-710],[2220,0,294,708,-105,-704],[2516,0,294,706,-105,-703],[2812,0,299,702,-109,-698],[3113,0,301,697,-112,-693],[3416,0,306,694,-117,-691],[3724,0,308,694,-119,-691],[0,759,308,694,-119,-691],[310,759,308,694,-119,-691],[620,759,308,694,-119,-691],[930,759,312,694,-120,-691],[1244,759,312,694,-120,-691],[1558,759,311,694,-119,-691],[1871,759,311,694,-119,-691],[2184,759,311,694,-119,-691],[2497,759,310,694,-118,-691],[2809,759,311,694,-117,-691],[3122,759,308,694,-114,-691],[3432,759,308,692,-114,-688],[3742,759,306,694,-112,-691],[0,1455,308,693,-112,-689],[310,1455,307,694,-111,-691],[619,1455,306,697,-109,-693],[927,1455,301,700,-105,-697],[1230,1455,302,703,-103,-699],[1534,1455,301,704,-102,-700],[1837,1455,301,704,-102,-700],[2140,1455,297,706,-99,-703],[2439,1455,296,710,-95,-706],[2737,1455,294,714,-92,-710],[3033,1455,291,715,-90,-711],[3326,1455,290,714,-86,-710],[3618,1455,289,714,-85,-710],[0,2172,286,716,-83,-713],[288,2172,283,719,-79,-715],[573,2172,282,722,-78,-719],[857,2172,282,723,-78,-720],[1141,2172,282,726,-78,-722],[1425,2172,279,726,-78,-722],[1706,2172,282,728,-78,-725],[1990,2172,279,731,-78,-727],[2271,2172,280,732,-82,-728],[2553,2172,277,733,-80,-730],[2832,2172,274,736,-80,-732],[3108,2172,272,736,-80,-732],[3382,2172,269,737,-80,-733],[3653,2172,265,740,-80,-737],[0,2914,260,745,-80,-742],[262,2914,255,749,-78,-745],[519,2914,249,753,-77,-749],[770,2914,246,753,-77,-749],[1018,2914,243,757,-75,-754],[1263,2914,240,764,-73,-760],[1505,2914,235,774,-66,-771],[1742,2914,234,774,-62,-771],[1978,2914,232,776,-58,-772],[2212,2914,233,776,-58,-772],[2447,2914,233,773,-54,-770],[2682,2914,238,765,-54,-761],[2922,2914,276,706,-84,-703],[3200,2914,312,643,-96,-640],[3514,2914,279,624,-54,-620],[3795,2914,282,626,-54,-623],[0,3692,282,626,-54,-623],[284,3692,282,626,-54,-623],[568,3692,396,622,-192,-623],[966,3692,396,622,-192,-623],[1364,3692,568,670,-360,-671],[1934,3692,568,671,-360,-671],[2504,3692,622,669,-413,-669],[3128,3692,583,646,-374,-645],[3713,3692,313,580,-102,-579],[0,4365,303,585,-90,-584],[305,4365,296,586,-80,-586],[603,4365,299,586,-80,-586],[904,4365,289,588,-63,-589],[1195,4365,282,590,-46,-594],[1479,4365,284,590,-15,-608],[1765,4365,314,562,-9,-613],[2081,4365,403,537,-63,-618],[2486,4365,404,537,-65,-618],[2892,4365,465,534,-103,-618]]},"andrews":{"name":"Austin Andrews","lefty":false,"stance":61,"from":63,"real":65,"n":90,"contact":71,"meta":[[0,0,232,798,-50,-794],[234,0,229,795,-50,-791],[465,0,229,798,-50,-794],[696,0,229,795,-50,-791],[927,0,234,793,-50,-789],[1163,0,240,787,-50,-783],[1405,0,240,787,-50,-783],[1647,0,232,787,-50,-783],[1881,0,234,787,-50,-783],[2117,0,229,787,-50,-783],[2348,0,229,791,-50,-787],[2579,0,229,793,-50,-789],[2810,0,229,793,-50,-789],[3041,0,229,795,-50,-791],[3272,0,232,795,-50,-791],[3506,0,232,795,-50,-791],[3740,0,232,798,-50,-794],[0,800,232,801,-50,-797],[234,800,232,799,-50,-795],[468,800,232,798,-50,-794],[702,800,232,801,-50,-797],[936,800,229,803,-50,-799],[1167,800,229,803,-50,-799],[1398,800,229,801,-50,-797],[1629,800,229,799,-50,-795],[1860,800,229,798,-50,-794],[2091,800,229,798,-50,-794],[2322,800,229,798,-50,-794],[2553,800,229,795,-50,-791],[2784,800,229,795,-50,-791],[3015,800,229,790,-50,-786],[3246,800,229,782,-50,-778],[3477,800,229,782,-50,-778],[3708,800,229,782,-50,-778],[0,1605,229,779,-50,-775],[231,1605,229,782,-50,-778],[462,1605,229,784,-50,-780],[693,1605,229,787,-50,-783],[924,1605,229,787,-50,-783],[1155,1605,229,793,-50,-789],[1386,1605,229,793,-50,-789],[1617,1605,229,793,-50,-789],[1848,1605,229,793,-50,-789],[2079,1605,232,793,-50,-789],[2313,1605,232,793,-50,-789],[2547,1605,232,793,-50,-789],[2781,1605,232,793,-50,-789],[3015,1605,232,790,-50,-786],[3249,1605,232,784,-50,-780],[3483,1605,227,776,-49,-772],[3712,1605,229,774,-50,-769],[0,2400,234,769,-56,-765],[236,2400,234,760,-61,-756],[472,2400,240,752,-67,-748],[714,2400,245,738,-72,-734],[961,2400,275,711,-80,-707],[1238,2400,276,711,-80,-707],[1516,2400,293,695,-85,-690],[1811,2400,308,675,-86,-671],[2121,2400,321,656,-89,-652],[2444,2400,336,648,-90,-644],[2782,2400,361,637,-93,-633],[3145,2400,361,635,-93,-631],[3508,2400,362,632,-94,-628],[0,3171,338,626,-91,-622],[340,3171,261,621,-89,-617],[603,3171,210,648,-86,-644],[815,3171,342,662,-210,-658],[1159,3171,340,660,-208,-658],[1501,3171,395,618,-268,-617],[1898,3171,300,624,-162,-628],[2200,3171,441,624,-102,-639],[2643,3171,455,635,-124,-658],[3100,3171,212,684,-121,-712],[3314,3171,212,684,-121,-712],[3528,3171,230,640,-153,-666],[0,3857,364,646,-297,-669],[366,3857,534,648,-475,-671],[902,3857,539,646,-492,-669],[1443,3857,406,643,-361,-663],[1851,3857,411,643,-364,-663],[2264,3857,332,635,-274,-658],[2598,3857,330,625,-260,-652],[2930,3857,332,611,-263,-647],[3264,3857,332,596,-263,-641],[3598,3857,312,567,-242,-639],[0,4507,313,565,-244,-636],[315,4507,306,557,-242,-636],[623,4507,335,558,-277,-639],[960,4507,343,567,-279,-647]]},"dezern":{"name":"Bryan Dezern","lefty":false,"stance":60,"from":62,"real":64,"n":89,"contact":70,"meta":[[0,0,283,781,-84,-776],[285,0,282,778,-84,-773],[569,0,280,776,-84,-771],[851,0,279,776,-84,-771],[1132,0,278,773,-84,-768],[1412,0,275,769,-84,-766],[1689,0,275,769,-84,-766],[1966,0,274,767,-84,-763],[2242,0,275,767,-84,-763],[2519,0,273,764,-84,-760],[2794,0,270,762,-84,-758],[3066,0,270,759,-84,-755],[3338,0,268,759,-84,-755],[3608,0,268,757,-84,-753],[0,783,268,757,-84,-753],[270,783,267,754,-84,-750],[539,783,265,754,-84,-750],[806,783,265,752,-84,-748],[1073,783,265,752,-84,-748],[1340,783,264,752,-84,-748],[1606,783,263,752,-84,-748],[1871,783,263,752,-84,-748],[2136,783,263,752,-84,-748],[2401,783,264,752,-84,-748],[2667,783,264,754,-84,-750],[2933,783,265,754,-84,-750],[3200,783,265,757,-84,-753],[3467,783,265,759,-84,-755],[3734,783,265,759,-84,-755],[0,1544,267,762,-84,-758],[269,1544,265,764,-84,-760],[536,1544,268,764,-84,-760],[806,1544,268,767,-84,-763],[1076,1544,270,769,-84,-766],[1348,1544,270,767,-84,-763],[1620,1544,273,768,-84,-764],[1895,1544,278,767,-84,-763],[2175,1544,278,762,-84,-758],[2455,1544,283,754,-84,-750],[2740,1544,280,744,-84,-740],[3022,1544,283,734,-84,-730],[3307,1544,283,731,-84,-728],[3592,1544,285,711,-84,-707],[0,2315,297,696,-95,-692],[299,2315,311,681,-109,-677],[612,2315,326,681,-124,-677],[940,2315,333,681,-134,-677],[1275,2315,341,681,-145,-677],[1618,2315,344,678,-150,-675],[1964,2315,349,678,-156,-675],[2315,2315,350,678,-157,-675],[2667,2315,349,678,-157,-675],[3018,2315,346,676,-157,-672],[3366,2315,347,676,-157,-672],[3715,2315,342,673,-150,-670],[0,3013,339,671,-142,-667],[341,3013,323,668,-122,-664],[666,3013,326,666,-122,-662],[994,3013,258,661,-51,-657],[1254,3013,263,666,-56,-662],[1519,3013,264,676,-61,-672],[1785,3013,260,668,-64,-664],[2047,3013,291,648,-69,-644],[2340,3013,291,648,-69,-644],[2633,3013,327,640,-78,-637],[2962,3013,306,651,-84,-647],[3270,3013,263,676,-86,-672],[3535,3013,272,688,-88,-685],[3809,3013,274,673,-90,-670],[0,3703,274,673,-90,-670],[276,3703,356,618,-205,-614],[634,3703,366,615,-233,-614],[1002,3703,315,611,-180,-614],[1319,3703,291,616,-134,-622],[1612,3703,461,619,-136,-629],[2075,3703,459,622,-136,-632],[2536,3703,308,667,-145,-682],[2846,3703,306,682,-218,-695],[3154,3703,520,686,-435,-700],[0,4391,624,678,-544,-695],[626,4391,629,652,-559,-672],[1257,4391,629,653,-559,-673],[1888,4391,363,632,-306,-667],[2253,4391,274,624,-222,-662],[2529,4391,404,629,-220,-670],[2935,4391,543,637,-223,-680],[3480,4391,603,649,-206,-685],[0,5071,604,647,-205,-682],[606,5071,644,644,-223,-677]]},"wik":{"name":"Marc Wik","lefty":true,"stance":63,"from":65,"real":67,"n":88,"contact":73,"meta":[[2571,3549,297,844,-130,-841],[871,4414,300,834,-133,-831],[1456,4414,297,830,-130,-828],[291,4414,292,838,-122,-836],[1705,3549,277,852,-103,-851],[2241,2676,271,865,-95,-863],[0,2676,275,871,-95,-869],[0,908,279,887,-95,-885],[1151,0,281,899,-95,-898],[864,0,285,901,-95,-900],[0,0,286,906,-95,-904],[288,0,286,904,-95,-902],[576,0,286,902,-95,-900],[1434,0,286,899,-95,-898],[1722,0,285,898,-95,-897],[2292,0,284,897,-94,-895],[2578,0,283,897,-93,-895],[2009,0,281,898,-95,-895],[2863,0,278,897,-94,-894],[3143,0,277,892,-93,-890],[281,908,275,884,-93,-882],[0,1797,275,877,-93,-875],[1401,2676,275,867,-93,-865],[2514,2676,275,864,-93,-862],[0,3549,275,863,-93,-861],[558,2676,277,868,-91,-866],[2537,1797,278,873,-91,-871],[277,1797,280,876,-92,-874],[559,1797,281,876,-91,-875],[1935,908,280,878,-91,-877],[842,1797,281,876,-91,-875],[1688,1797,281,875,-91,-874],[2817,1797,280,873,-89,-872],[2254,1797,281,874,-91,-873],[1971,1797,281,875,-91,-874],[1125,1797,280,876,-90,-875],[2217,908,279,878,-89,-876],[2498,908,279,878,-89,-876],[1405,908,281,879,-90,-877],[558,908,280,881,-90,-879],[1123,908,280,880,-89,-879],[840,908,281,881,-91,-879],[2779,908,280,878,-91,-876],[1407,1797,279,876,-91,-875],[3099,1797,279,873,-91,-872],[277,2676,279,871,-91,-869],[837,2676,281,868,-93,-867],[1120,2676,279,868,-93,-866],[1678,2676,280,867,-94,-864],[1960,2676,279,866,-95,-863],[2791,2676,283,864,-99,-862],[3076,2676,283,864,-101,-862],[277,3549,285,861,-103,-859],[564,3549,288,858,-108,-857],[854,3549,288,857,-110,-854],[1144,3549,292,854,-114,-851],[1984,3549,292,852,-116,-849],[2278,3549,291,849,-118,-846],[2870,3549,290,844,-120,-841],[0,4414,289,841,-122,-838],[585,4414,284,837,-123,-834],[1173,4414,281,832,-126,-829],[2339,4414,277,828,-129,-825],[2905,4414,267,814,-131,-812],[3174,4414,268,813,-133,-811],[2618,4414,285,825,-137,-823],[1755,4414,290,830,-140,-828],[2047,4414,290,830,-142,-828],[1438,3549,265,853,-146,-851],[1688,908,245,879,-152,-877],[3061,908,250,878,-156,-876],[0,6668,256,660,-164,-659],[1675,5966,292,684,-169,-684],[589,5966,357,693,-171,-694],[2315,5257,587,700,-176,-702],[0,5966,587,700,-176,-702],[0,5257,432,707,-362,-715],[434,5257,433,707,-362,-715],[869,5257,701,706,-630,-718],[1572,5257,741,703,-680,-722],[948,5966,725,689,-700,-722],[1969,5966,704,683,-695,-722],[2675,5966,658,662,-676,-720],[258,6668,634,648,-660,-720],[894,6668,597,630,-632,-716],[1976,6668,526,627,-594,-712],[2504,6668,506,627,-577,-712],[1493,6668,481,629,-552,-714]]},"macenko":{"name":"Mike Macenko","lefty":true,"stance":16,"from":16,"real":26,"n":43,"contact":29,"meta":[[0,0,234,739,-156,-739],[236,0,239,736,-160,-734],[477,0,240,735,-161,-733],[719,0,242,731,-163,-729],[963,0,245,726,-166,-725],[1210,0,252,716,-171,-714],[1464,0,252,714,-171,-712],[1718,0,254,709,-174,-707],[1974,0,259,704,-176,-702],[2235,0,262,692,-178,-691],[2499,0,262,692,-178,-691],[2763,0,262,689,-176,-687],[3027,0,259,687,-173,-686],[3288,0,250,689,-158,-687],[3540,0,249,690,-156,-688],[3791,0,241,692,-143,-691],[0,741,239,696,-136,-694],[241,741,250,692,-136,-691],[493,741,252,691,-136,-689],[747,741,255,682,-136,-681],[1004,741,255,671,-136,-669],[1261,741,240,636,-135,-634],[1503,741,239,627,-135,-626],[1744,741,230,612,-135,-611],[1976,741,225,606,-133,-604],[2203,741,232,606,-126,-605],[2437,741,239,602,-126,-602],[2678,741,262,581,-128,-581],[2942,741,287,510,-130,-512],[3231,741,376,517,-130,-522],[3609,741,360,519,-130,-524],[0,1439,200,641,-130,-644],[202,1439,255,525,-183,-529],[459,1439,404,589,-340,-587],[865,1439,402,606,-342,-604],[1269,1439,364,627,-313,-624],[1635,1439,357,629,-308,-626],[1994,1439,284,659,-241,-656],[2280,1439,214,656,-178,-651],[2496,1439,261,602,-175,-596],[2759,1439,300,561,-168,-552],[3061,1439,295,576,-171,-566],[3358,1439,299,586,-193,-574]]},"helmer":{"name":"Brett Helmer","lefty":true,"stance":33,"from":33,"real":43,"n":52,"contact":46,"meta":[[0,0,233,709,-156,-709],[235,0,233,707,-156,-707],[470,0,234,706,-156,-706],[706,0,234,704,-156,-704],[942,0,234,702,-156,-702],[1178,0,234,702,-156,-702],[1414,0,234,701,-156,-701],[1650,0,235,701,-156,-701],[1887,0,235,701,-156,-701],[2124,0,235,700,-156,-700],[2361,0,235,700,-156,-700],[2598,0,235,701,-156,-701],[2835,0,235,701,-155,-701],[3072,0,235,701,-155,-701],[3309,0,235,702,-155,-702],[3546,0,235,702,-155,-702],[3783,0,236,702,-155,-702],[0,711,236,702,-155,-702],[238,711,236,702,-155,-702],[476,711,236,702,-155,-702],[714,711,236,702,-155,-702],[952,711,236,702,-155,-702],[1190,711,237,702,-155,-702],[1429,711,237,702,-155,-702],[1668,711,236,702,-154,-702],[1906,711,237,702,-154,-701],[2145,711,237,702,-154,-701],[2384,711,238,701,-154,-701],[2624,711,239,700,-155,-700],[2865,711,239,700,-156,-700],[3106,711,239,700,-155,-700],[3347,711,239,700,-154,-700],[3588,711,239,700,-154,-700],[3829,711,239,696,-154,-698],[0,1415,234,654,-153,-659],[236,1415,233,633,-152,-636],[471,1415,254,602,-150,-606],[727,1415,282,584,-149,-588],[1011,1415,300,618,-140,-628],[1313,1415,288,654,-135,-664],[1603,1415,268,686,-131,-696],[1873,1415,204,731,-122,-739],[2079,1415,216,714,-126,-720],[2297,1415,225,667,-126,-674],[2524,1415,295,573,-163,-581],[2821,1415,280,575,-122,-583],[3103,1415,486,579,-113,-585],[3591,1415,425,579,-112,-584],[0,2148,211,582,-108,-587],[213,2148,343,634,-248,-635],[558,2148,412,599,-329,-599],[972,2148,326,600,-253,-600]]},"irvine":{"name":"Drew Irvine","lefty":false,"stance":7,"from":7,"real":48,"n":80,"contact":52,"meta":[[0,0,308,760,-185,-755],[310,0,306,754,-185,-749],[618,0,306,749,-185,-744],[926,0,304,751,-183,-746],[1232,0,304,758,-182,-753],[1538,0,299,767,-176,-762],[1839,0,297,777,-173,-772],[2138,0,295,783,-169,-778],[2435,0,293,784,-167,-779],[2730,0,295,783,-167,-778],[3027,0,298,777,-169,-772],[3327,0,301,770,-171,-765],[0,786,302,765,-171,-760],[304,786,298,767,-167,-762],[604,786,295,774,-162,-769],[901,786,294,781,-159,-776],[1197,786,292,786,-155,-781],[1491,786,291,786,-153,-781],[1784,786,294,783,-155,-778],[2080,786,299,774,-159,-769],[2381,786,302,765,-160,-760],[2685,786,303,760,-160,-755],[2990,786,303,760,-159,-755],[3295,786,301,765,-157,-760],[0,1574,297,774,-153,-769],[299,1574,292,784,-148,-779],[593,1574,290,793,-146,-788],[885,1574,289,798,-146,-793],[1176,1574,294,798,-150,-793],[1472,1574,315,793,-155,-788],[1789,1574,334,784,-162,-779],[2125,1574,351,772,-167,-767],[2478,1574,364,756,-169,-751],[2844,1574,369,744,-167,-739],[3215,1574,369,740,-160,-735],[0,2374,362,739,-150,-734],[364,2374,354,737,-138,-732],[720,2374,338,746,-120,-741],[1060,2374,316,760,-97,-753],[1378,2374,295,774,-76,-767],[1675,2374,279,785,-60,-778],[1956,2374,282,793,-64,-786],[2240,2374,287,797,-71,-790],[2529,2374,292,797,-78,-790],[2823,2374,292,795,-85,-788],[3117,2374,286,788,-90,-781],[3405,2374,276,779,-95,-772],[0,3173,260,765,-97,-759],[262,3173,261,744,-98,-739],[525,3173,255,712,-90,-707],[782,3173,236,663,-73,-661],[1020,3173,225,635,-69,-639],[1247,3173,339,614,-174,-637],[1588,3173,287,607,-57,-642],[1877,3173,489,605,-83,-649],[2368,3173,370,594,-95,-654],[2740,3173,227,592,-97,-656],[2969,3173,355,589,-225,-656],[3326,3173,396,583,-266,-654],[0,3940,417,588,-291,-660],[419,3940,449,589,-326,-661],[870,3940,484,594,-367,-665],[1356,3940,504,594,-394,-663],[1862,3940,504,594,-394,-663],[2368,3940,409,601,-313,-665],[2779,3940,353,608,-264,-668],[3134,3940,330,612,-250,-670],[0,4554,304,615,-231,-670],[306,4554,276,617,-213,-672],[584,4554,262,621,-210,-675],[848,4554,253,625,-210,-679],[1103,4554,250,630,-215,-683],[1355,4554,250,632,-224,-686],[1607,4554,255,635,-238,-688],[1864,4554,260,638,-252,-691],[2126,4554,267,641,-268,-694],[2395,4554,282,645,-284,-698],[2679,4554,299,649,-301,-702],[2980,4554,313,652,-315,-705],[3295,4554,327,656,-329,-707]]},"canthony":{"name":"Cody Anthony","lefty":false,"stance":6,"from":6,"real":32,"n":64,"contact":36,"meta":[[0,0,193,808,-98,-806],[195,0,193,812,-98,-810],[390,0,193,818,-96,-816],[585,0,193,820,-96,-818],[780,0,195,820,-96,-818],[977,0,195,816,-94,-814],[1174,0,197,816,-94,-814],[1373,0,193,811,-90,-808],[1568,0,205,792,-102,-789],[1775,0,213,788,-110,-785],[1990,0,239,776,-128,-773],[0,822,274,756,-145,-753],[276,822,286,749,-150,-746],[564,822,298,739,-154,-736],[864,822,308,736,-154,-733],[1174,822,308,738,-152,-735],[1484,822,299,743,-139,-740],[1785,822,268,759,-104,-756],[2055,822,260,764,-96,-761],[0,1588,252,772,-86,-769],[254,1588,257,776,-86,-773],[513,1588,257,776,-84,-773],[772,1588,263,772,-84,-769],[1037,1588,267,766,-84,-763],[1306,1588,265,764,-84,-761],[1573,1588,263,760,-84,-757],[1838,1588,246,758,-86,-755],[2086,1588,240,758,-88,-755],[0,2366,226,755,-90,-753],[228,2366,201,742,-84,-740],[431,2366,191,738,-80,-736],[624,2366,174,719,-71,-718],[800,2366,218,651,-117,-666],[1020,2366,238,620,-137,-640],[1260,2366,277,519,-139,-566],[1539,2366,236,503,-76,-559],[1777,2366,407,497,-78,-557],[0,3123,187,482,-92,-555],[189,3123,214,476,-121,-557],[405,3123,299,477,-209,-560],[706,3123,477,481,-391,-564],[1185,3123,578,487,-492,-570],[0,3612,583,513,-497,-596],[585,3612,562,565,-478,-646],[1149,3612,384,641,-314,-720],[1535,3612,320,647,-260,-726],[1857,3612,265,645,-230,-724],[2124,3612,205,602,-195,-681],[0,4261,191,575,-193,-654],[193,4261,228,536,-205,-615],[423,4261,260,544,-227,-623],[685,4261,269,546,-236,-625],[956,4261,269,548,-248,-627],[1227,4261,248,550,-273,-629],[1477,4261,244,552,-281,-631],[1723,4261,240,552,-291,-631],[1965,4261,248,552,-314,-631],[0,4838,250,552,-320,-631],[252,4838,252,554,-330,-633],[506,4838,271,554,-353,-638],[779,4838,293,555,-375,-640],[1074,4838,336,551,-418,-643],[1412,4838,386,550,-478,-648],[1800,4838,398,550,-492,-650]]},"sdavis":{"name":"Sarah Davis","lefty":false,"stance":4,"from":4,"real":36,"n":62,"contact":40,"meta":[[1445,0,287,874,-82,-870],[0,0,287,875,-82,-871],[289,0,287,875,-82,-871],[578,0,287,875,-82,-871],[867,0,287,875,-82,-871],[1156,0,287,875,-82,-871],[1734,0,286,874,-82,-870],[2022,0,286,874,-82,-870],[2310,0,285,872,-82,-868],[2597,0,285,867,-82,-863],[2884,0,285,857,-82,-853],[3171,0,283,849,-82,-845],[3456,0,283,849,-82,-845],[0,877,283,841,-82,-837],[285,877,279,834,-78,-830],[566,877,273,826,-72,-822],[841,877,270,822,-69,-818],[1113,877,270,822,-69,-818],[1385,877,269,820,-68,-816],[1913,877,264,819,-67,-815],[1656,877,255,820,-63,-816],[2179,877,245,819,-61,-815],[2426,877,245,819,-61,-815],[2673,877,236,819,-59,-815],[2911,877,226,819,-56,-815],[3139,877,242,819,-54,-815],[3383,877,256,818,-48,-814],[0,1720,256,818,-48,-814],[258,1720,261,817,-46,-813],[521,1720,255,812,-41,-808],[778,1720,244,809,-37,-805],[1024,1720,225,801,-35,-798],[1251,1720,225,801,-35,-798],[1478,1720,199,792,-35,-789],[1679,1720,208,768,-44,-765],[1889,1720,251,733,-82,-730],[2405,1720,318,666,-128,-665],[2725,1720,318,666,-128,-665],[551,2540,321,634,-98,-634],[874,2540,338,630,-35,-636],[1214,2540,530,618,-65,-640],[1577,3792,401,605,-83,-644],[1980,3792,401,605,-83,-644],[2383,3792,245,598,-78,-640],[3123,3792,346,589,-171,-630],[2630,3792,491,591,-312,-632],[2785,2540,556,612,-374,-654],[0,3178,556,612,-374,-654],[0,2540,549,636,-369,-676],[3045,1720,466,650,-286,-685],[2142,1720,261,673,-84,-700],[1746,2540,297,615,-52,-639],[2045,2540,297,615,-52,-639],[1150,3792,425,607,-57,-631],[2102,3178,513,608,-63,-632],[2617,3178,559,608,-70,-632],[0,3792,573,608,-78,-632],[575,3792,573,608,-78,-632],[1555,3178,545,610,-87,-634],[558,3178,515,612,-93,-636],[1075,3178,478,612,-97,-637],[2344,2540,439,614,-100,-639]]},"hendo":{"name":"Drew Henderson","lefty":false,"stance":2,"from":2,"real":20,"n":55,"contact":23,"meta":[[1595,0,263,949,-84,-945],[267,0,266,952,-84,-948],[0,0,265,955,-84,-951],[1860,0,265,949,-84,-945],[2127,0,266,949,-84,-945],[530,957,275,948,-84,-944],[1337,957,287,945,-84,-941],[1626,957,296,943,-84,-938],[1924,957,304,937,-84,-932],[2230,957,308,933,-84,-928],[2540,957,311,929,-84,-924],[0,1908,313,924,-84,-919],[315,1908,323,919,-84,-914],[640,1908,329,913,-83,-908],[971,1908,330,905,-83,-900],[1303,1908,326,896,-82,-891],[1631,1908,320,885,-82,-880],[1953,1908,313,868,-79,-863],[2268,1908,306,827,-70,-822],[2576,1908,295,788,-59,-784],[0,3576,342,729,-106,-725],[1002,3576,363,725,-79,-728],[1109,4307,393,713,-41,-732],[2252,5738,577,698,-50,-742],[1976,5738,274,701,-62,-756],[2545,5025,328,703,-137,-760],[747,5738,543,702,-355,-760],[1292,5738,682,702,-494,-759],[0,5738,745,703,-557,-758],[1827,5025,716,704,-530,-759],[1217,5025,608,707,-434,-761],[0,4307,445,716,-298,-770],[447,4307,331,716,-195,-769],[1973,3576,289,720,-161,-771],[1367,3576,267,724,-134,-775],[344,3576,310,728,-115,-778],[2274,2834,324,733,-95,-783],[1182,2834,352,737,-108,-787],[401,2834,380,739,-134,-789],[783,2834,397,739,-163,-790],[0,2834,399,740,-187,-791],[1536,2834,375,736,-199,-790],[1913,2834,359,734,-199,-789],[656,3576,344,728,-199,-785],[1636,3576,335,723,-199,-782],[2264,3576,330,720,-199,-782],[780,4307,327,715,-199,-778],[1504,4307,327,713,-199,-778],[1833,4307,327,713,-199,-778],[2162,4307,325,711,-199,-777],[2489,4307,322,711,-199,-777],[0,5025,315,711,-199,-777],[317,5025,308,711,-199,-777],[627,5025,299,711,-199,-777],[928,5025,287,711,-199,-777],[535,0,263,950,-84,-946],[800,0,263,950,-84,-946],[1065,0,263,950,-84,-946],[1330,0,263,950,-84,-946],[2395,0,263,949,-84,-945],[0,957,263,949,-84,-945],[265,957,263,949,-84,-945],[807,957,263,948,-84,-944],[1072,957,263,948,-84,-944]]},"celestine":{"name":"Marcus Celestine","lefty":false,"stance":2,"from":2,"real":35,"n":51,"contact":39,"meta":[[0,0,447,936,-195,-933],[1933,0,450,926,-198,-924],[2385,0,448,926,-194,-924],[2835,0,448,920,-194,-918],[1512,938,446,917,-190,-915],[3150,938,445,913,-189,-911],[1960,938,441,915,-183,-913],[0,1860,443,909,-183,-907],[445,1860,439,909,-179,-907],[2940,1860,439,904,-177,-902],[886,1860,435,907,-171,-905],[2148,1860,433,905,-167,-903],[842,2771,431,903,-163,-901],[1323,1860,424,906,-156,-904],[0,2771,422,904,-152,-902],[424,2771,416,904,-146,-902],[1275,2771,414,903,-142,-900],[1749,1860,397,906,-125,-903],[2403,938,385,914,-113,-911],[1129,938,381,918,-109,-915],[746,938,381,919,-111,-916],[0,938,381,920,-111,-917],[1193,0,377,928,-109,-925],[820,0,371,929,-105,-926],[449,0,369,931,-105,-928],[1572,0,359,928,-99,-925],[383,938,361,920,-97,-917],[2790,938,358,914,-90,-911],[2583,1860,355,905,-83,-902],[1691,2771,352,901,-76,-898],[2045,2771,355,896,-77,-893],[2402,2771,367,892,-85,-889],[2771,2771,385,889,-97,-886],[3158,2771,401,867,-99,-864],[0,3677,405,823,-93,-820],[1140,3677,415,776,-103,-773],[2183,3677,473,734,-163,-733],[2110,4502,469,713,-163,-712],[2937,5228,497,705,-69,-717],[0,5228,761,708,-67,-724],[763,5228,761,708,-67,-724],[1526,5228,520,706,-65,-731],[2048,5228,519,706,-63,-731],[2569,5228,366,706,-92,-734],[2581,4502,575,710,-299,-740],[1353,4502,755,714,-489,-743],[536,4502,815,719,-553,-745],[0,4502,534,724,-274,-747],[1557,3677,624,735,-370,-756],[2658,3677,510,734,-260,-755],[407,3677,731,777,-489,-797]]},"seise":{"name":"Chris Seise","lefty":false,"stance":14,"from":3,"real":39,"n":60,"contact":44,"meta":[[993,2579,367,762,-219,-761],[1362,2579,365,762,-219,-761],[1729,2579,366,762,-219,-761],[2097,2579,365,762,-219,-761],[2464,2579,362,762,-217,-761],[2828,2579,362,762,-215,-761],[0,3400,359,762,-211,-761],[361,3400,353,762,-201,-761],[653,2579,338,786,-181,-785],[2077,1747,319,820,-155,-819],[2398,1747,321,820,-157,-819],[1795,0,295,865,-125,-864],[1197,0,296,877,-126,-876],[300,0,297,883,-126,-882],[0,0,298,886,-126,-885],[599,0,297,881,-126,-880],[898,0,297,880,-127,-879],[1495,0,298,866,-128,-865],[283,888,296,854,-128,-853],[878,888,296,841,-130,-840],[2609,888,303,831,-139,-830],[1169,1747,303,825,-139,-824],[1474,1747,303,825,-139,-824],[2311,888,296,835,-134,-834],[581,888,295,848,-134,-847],[2667,0,293,857,-134,-856],[2092,0,289,865,-134,-864],[0,888,281,857,-132,-856],[2383,0,282,859,-132,-858],[1722,888,278,838,-132,-837],[326,1747,279,829,-130,-828],[1779,1747,296,823,-128,-822],[2721,1747,313,820,-126,-819],[0,2579,324,819,-124,-818],[326,2579,325,819,-124,-818],[0,1747,324,830,-119,-829],[2002,888,307,838,-113,-837],[1176,888,282,841,-111,-840],[1460,888,260,841,-114,-840],[607,1747,278,829,-123,-828],[887,1747,280,829,-123,-828],[2193,3400,360,725,-194,-726],[1484,3400,364,732,-154,-739],[1850,3400,341,729,-80,-745],[1418,4164,544,719,-89,-744],[716,3400,382,761,-89,-792],[1100,3400,382,761,-89,-792],[448,4887,370,704,-233,-733],[820,4887,577,704,-433,-733],[2354,4164,673,711,-529,-736],[478,4164,677,720,-535,-740],[2555,3400,476,721,-341,-741],[0,4164,476,721,-341,-741],[1157,4164,259,720,-128,-740],[1964,4164,388,716,-146,-736],[0,4887,446,711,-129,-729],[1399,4887,455,702,-104,-720],[1856,4887,455,700,-98,-718],[2313,4887,455,699,-98,-717],[2770,4887,441,697,-93,-717]]},"martel":{"name":"Jason Martel","lefty":false,"stance":20,"from":3,"real":40,"n":60,"contact":46,"meta":[[591,0,233,808,-100,-807],[826,0,233,808,-100,-807],[1061,0,234,805,-100,-804],[1297,0,236,802,-99,-801],[1535,0,236,801,-99,-800],[1773,0,237,795,-99,-794],[2012,0,240,790,-100,-789],[2254,0,240,786,-99,-785],[2496,0,242,781,-100,-780],[2740,0,248,777,-104,-776],[2990,0,248,777,-104,-776],[3240,0,255,770,-109,-769],[3497,0,257,766,-110,-765],[3756,0,258,763,-109,-762],[524,964,259,760,-108,-759],[785,964,259,757,-106,-756],[1046,964,260,757,-106,-756],[2152,964,256,752,-99,-751],[2410,964,259,750,-99,-748],[3253,964,261,747,-99,-745],[3516,964,262,741,-99,-739],[3780,964,264,733,-100,-731],[0,1727,263,733,-100,-731],[575,1727,259,719,-100,-717],[836,1727,257,717,-100,-715],[1402,1727,252,713,-99,-711],[1656,1727,257,709,-98,-707],[1915,1727,259,707,-97,-705],[2176,1727,259,707,-97,-705],[2437,1727,261,706,-97,-704],[2700,1727,271,702,-95,-700],[2973,1727,297,699,-91,-697],[1095,1727,305,714,-89,-712],[265,1727,308,732,-86,-731],[2671,964,306,749,-83,-748],[1308,964,296,757,-78,-756],[1606,964,296,757,-78,-756],[0,964,270,761,-73,-760],[272,964,250,761,-71,-759],[1904,964,246,756,-67,-754],[2979,964,272,749,-87,-747],[0,0,589,962,-114,-961],[3272,1727,350,699,-154,-700],[3624,1727,349,676,-140,-680],[0,2462,349,675,-140,-680],[1913,2462,470,659,-41,-692],[465,3139,524,656,-43,-695],[2636,3139,287,647,-39,-690],[3832,3139,248,640,-47,-686],[3379,3139,451,643,-243,-689],[2925,3139,452,644,-243,-689],[2385,2462,654,659,-438,-696],[1253,2462,658,660,-440,-695],[3041,2462,628,658,-406,-691],[991,3139,582,656,-357,-688],[1575,3139,529,655,-301,-687],[2106,3139,528,655,-300,-687],[0,3139,463,658,-219,-689],[806,2462,445,663,-195,-694],[351,2462,453,665,-196,-699]]},"cardwell":{"name":"Josh Cardwell","lefty":false,"stance":8,"from":0,"real":33,"n":60,"contact":40,"meta":[[853,0,292,788,-178,-787],[2569,0,294,782,-180,-783],[271,791,297,778,-183,-779],[1144,791,299,776,-185,-777],[1986,791,302,775,-186,-776],[2290,791,303,775,-187,-776],[2595,791,303,775,-185,-776],[570,791,302,777,-184,-778],[3139,0,297,780,-181,-781],[2276,0,291,784,-176,-785],[1431,0,287,786,-173,-787],[1147,0,282,788,-169,-789],[0,0,279,789,-166,-790],[281,0,286,789,-160,-790],[569,0,282,789,-157,-790],[1720,0,277,786,-154,-787],[1999,0,275,786,-153,-787],[2865,0,272,782,-150,-785],[3438,0,270,779,-148,-782],[0,791,269,779,-147,-780],[874,791,268,777,-146,-778],[2900,791,270,775,-145,-776],[0,1572,271,774,-145,-775],[3172,791,271,775,-142,-774],[1445,791,267,776,-137,-775],[1714,791,270,776,-137,-775],[3445,791,273,775,-137,-774],[273,1572,273,773,-136,-772],[548,1572,277,768,-134,-767],[827,1572,278,758,-128,-757],[1107,1572,277,746,-127,-745],[1386,1572,283,737,-131,-736],[1671,1572,297,726,-135,-725],[1970,1572,305,719,-135,-718],[2821,1572,311,714,-137,-713],[3396,1572,313,708,-139,-707],[604,2348,321,697,-145,-698],[1286,2348,349,687,-169,-689],[2007,2348,345,679,-162,-682],[3006,2348,291,671,-40,-677],[847,3058,372,654,-45,-675],[1929,3058,469,636,-50,-673],[3123,3058,209,620,-45,-668],[3334,3058,308,620,-139,-663],[2697,3058,424,623,-248,-665],[2400,3058,295,633,-126,-675],[1597,3058,330,640,-178,-682],[1221,3058,374,651,-233,-686],[406,3058,439,660,-302,-686],[0,3058,404,663,-273,-686],[3299,2348,278,669,-156,-687],[2710,2348,294,672,-156,-689],[2354,2348,354,679,-151,-695],[1637,2348,368,686,-150,-701],[927,2348,357,695,-149,-709],[274,2348,328,702,-153,-716],[0,2348,272,708,-155,-725],[3134,1572,260,711,-153,-730],[2277,1572,260,716,-151,-737],[2539,1572,280,716,-173,-746]]},"chabut":{"name":"David Chabut","lefty":false,"stance":8,"from":0,"real":33,"n":60,"contact":40,"meta":[[2698,767,337,712,-187,-711],[218,1503,323,711,-187,-711],[543,1503,307,711,-187,-711],[852,1503,291,711,-187,-711],[1145,1503,277,711,-187,-711],[1424,1503,259,711,-187,-711],[1685,1503,257,711,-187,-711],[1944,1503,257,711,-187,-711],[2203,1503,257,711,-187,-711],[2441,767,255,713,-187,-713],[1951,767,257,717,-187,-717],[1482,767,257,722,-187,-722],[1223,767,257,726,-187,-726],[964,767,257,729,-187,-729],[705,767,257,730,-187,-730],[215,767,257,733,-187,-733],[2566,0,257,738,-187,-738],[2047,0,257,739,-187,-739],[2306,0,258,739,-187,-739],[1538,0,259,741,-186,-741],[1090,0,262,743,-186,-743],[825,0,263,744,-185,-743],[564,0,259,745,-180,-744],[1799,0,246,740,-171,-739],[474,767,229,732,-157,-731],[2210,767,229,717,-154,-716],[2462,1503,247,704,-166,-703],[2711,1503,254,703,-170,-702],[0,2217,246,702,-160,-701],[0,1503,216,712,-139,-711],[1741,767,208,721,-140,-720],[2825,0,193,736,-139,-736],[1354,0,182,742,-139,-742],[383,0,179,751,-141,-751],[198,0,183,763,-144,-764],[0,0,196,765,-149,-769],[0,767,213,734,-159,-743],[248,2217,253,690,-171,-699],[503,2217,274,650,-166,-662],[1957,2217,289,646,-171,-665],[1670,2921,443,632,-178,-663],[850,3562,438,623,-185,-659],[537,3562,311,624,-191,-658],[0,3562,282,626,-241,-659],[466,2921,406,638,-370,-664],[779,2217,579,648,-551,-667],[1360,2217,595,648,-583,-663],[2248,2217,555,644,-551,-659],[0,2921,464,639,-474,-652],[874,2921,428,637,-440,-650],[1304,2921,364,635,-384,-648],[2115,2921,279,632,-307,-646],[2396,2921,250,629,-283,-644],[2648,2921,248,628,-282,-643],[284,3562,251,625,-282,-643],[1290,3562,256,610,-282,-643],[1548,3562,269,595,-283,-643],[1819,3562,301,572,-284,-644],[2122,3562,384,557,-326,-646],[2508,3562,500,535,-388,-648]]},"fyffe":{"name":"Josh Fyffe","lefty":false,"stance":8,"from":0,"real":33,"n":60,"contact":40,"meta":[[1535,1520,194,703,-109,-703],[1339,1520,194,705,-109,-705],[263,1520,197,708,-110,-708],[462,1520,197,708,-109,-708],[2844,786,198,711,-109,-711],[2333,786,198,713,-108,-713],[1770,786,199,716,-108,-716],[1322,786,203,720,-108,-720],[428,786,206,728,-108,-728],[218,786,208,731,-108,-731],[3042,0,211,733,-106,-733],[0,786,216,732,-106,-732],[636,786,219,726,-105,-727],[857,786,223,724,-109,-724],[1527,786,241,717,-127,-717],[3044,786,254,711,-142,-711],[1731,1520,265,703,-155,-703],[2554,1520,274,696,-165,-696],[0,2232,278,691,-169,-691],[280,2232,278,690,-168,-690],[2281,1520,271,697,-162,-697],[0,1520,261,710,-152,-711],[1082,786,238,724,-131,-725],[2828,0,212,743,-109,-743],[2394,0,206,757,-96,-757],[2179,0,213,770,-96,-770],[1955,0,222,776,-98,-776],[497,0,230,780,-100,-780],[729,0,235,780,-102,-780],[1215,0,242,779,-104,-779],[1707,0,246,778,-107,-777],[966,0,247,780,-111,-779],[248,0,247,782,-116,-781],[0,0,246,784,-120,-783],[1459,0,246,779,-120,-779],[2602,0,224,750,-101,-751],[661,1520,249,708,-126,-712],[1345,2232,320,652,-197,-658],[2124,2232,275,650,-135,-661],[2762,2232,334,643,-86,-664],[0,2925,463,630,-99,-663],[465,2925,307,629,-106,-656],[3098,2232,208,632,-108,-652],[2401,2232,359,650,-261,-670],[1667,2232,455,651,-360,-669],[560,2232,528,674,-443,-690],[2830,1520,504,693,-424,-709],[912,1520,425,707,-354,-723],[1971,786,360,716,-296,-732],[2533,786,309,713,-252,-733],[1998,1520,281,699,-229,-720],[1090,2232,253,662,-202,-689],[774,2925,238,627,-185,-670],[1014,2925,237,603,-178,-676],[1253,2925,246,591,-178,-682],[1501,2925,257,570,-177,-687],[2573,2925,271,558,-175,-692],[2846,2925,299,558,-182,-699],[2242,2925,329,562,-187,-705],[1760,2925,480,569,-288,-716]]},"hartling":{"name":"Scott Hartling","lefty":false,"stance":8,"from":0,"real":33,"n":60,"contact":40,"meta":[[918,2620,377,734,-249,-734],[1297,2620,378,733,-250,-733],[1677,2620,381,732,-253,-732],[2371,1806,358,748,-231,-748],[2414,917,312,822,-187,-822],[680,917,248,880,-125,-878],[732,0,245,908,-125,-906],[0,0,242,915,-124,-913],[244,0,241,914,-123,-912],[487,0,243,910,-122,-908],[979,0,245,899,-122,-897],[930,917,247,878,-122,-878],[1829,917,290,852,-162,-852],[2728,917,338,813,-206,-813],[1993,1806,376,767,-239,-767],[2060,2620,396,731,-259,-731],[0,3367,412,729,-273,-729],[2458,2620,415,731,-274,-729],[414,3367,418,728,-276,-726],[834,3367,418,727,-276,-725],[1254,3367,419,726,-277,-724],[1675,3367,416,726,-274,-724],[2093,3367,417,726,-275,-724],[2512,3367,399,724,-259,-724],[0,2620,399,745,-234,-745],[0,1806,365,812,-177,-812],[1493,917,334,861,-114,-861],[2711,0,343,888,-104,-886],[1603,0,363,891,-108,-889],[1968,0,374,891,-114,-889],[1226,0,375,893,-118,-889],[2344,0,365,889,-120,-885],[0,917,349,887,-122,-883],[351,917,327,882,-120,-878],[1179,917,312,872,-113,-870],[2121,917,291,850,-94,-848],[797,1806,339,794,-143,-792],[322,4098,372,703,-176,-701],[696,4098,319,702,-91,-704],[1471,4098,320,694,-52,-708],[1086,4806,544,681,-58,-708],[2199,4806,280,671,-51,-706],[2481,4806,228,671,-52,-708],[2711,4806,334,671,-162,-715],[1017,4098,452,702,-289,-748],[401,2620,515,741,-360,-785],[1494,1806,497,777,-349,-811],[367,1806,428,795,-287,-827],[1138,1806,354,783,-215,-812],[0,4098,320,706,-178,-731],[1793,4098,300,684,-156,-708],[819,4806,265,682,-119,-708],[1927,4806,270,679,-119,-709],[1632,4806,293,680,-107,-712],[2095,4098,271,683,-80,-717],[2368,4098,271,683,-80,-717],[2641,4098,271,683,-80,-717],[0,4806,271,683,-80,-717],[273,4806,271,683,-80,-717],[546,4806,271,683,-80,-717]]},"pena":{"name":"Dagmar Pena","lefty":false,"stance":8,"from":0,"real":33,"n":60,"contact":40,"meta":[[0,1649,327,777,-178,-777],[1081,836,320,787,-171,-787],[539,836,308,800,-158,-800],[0,836,300,811,-147,-811],[1520,0,287,820,-131,-820],[1000,0,277,828,-118,-828],[493,0,263,832,-102,-832],[0,0,250,834,-90,-834],[252,0,239,833,-78,-833],[758,0,240,829,-78,-829],[1279,0,239,823,-78,-823],[1809,0,236,814,-78,-814],[302,836,235,804,-79,-804],[849,836,230,792,-79,-794],[1869,836,228,779,-80,-781],[550,1649,230,768,-84,-770],[1473,1649,238,755,-94,-757],[242,2428,250,744,-107,-744],[960,2428,261,730,-118,-730],[1697,2428,270,715,-127,-715],[235,3175,273,704,-131,-704],[993,3175,268,701,-128,-701],[510,3175,251,704,-113,-704],[0,3175,233,713,-100,-713],[1462,2428,233,722,-102,-722],[1223,2428,237,730,-104,-730],[718,2428,240,738,-105,-738],[0,2428,240,745,-107,-743],[1713,1649,238,749,-107,-747],[1239,1649,232,756,-107,-754],[782,1649,220,768,-105,-766],[329,1649,219,777,-102,-775],[1403,836,228,783,-107,-781],[1633,836,234,780,-110,-778],[1004,1649,233,767,-107,-765],[494,2428,222,741,-95,-741],[763,3175,228,704,-104,-705],[1263,3175,276,667,-158,-670],[1541,3175,316,664,-148,-671],[1859,3175,291,663,-93,-675],[0,3890,476,643,-95,-680],[492,4535,419,618,-95,-681],[1849,4535,231,610,-97,-683],[1302,4535,246,613,-162,-686],[913,4535,387,616,-307,-688],[1590,3890,517,624,-438,-686],[478,3890,556,631,-491,-683],[1036,3890,552,626,-494,-677],[0,4535,490,620,-437,-670],[1550,4535,297,613,-247,-663],[0,5157,191,609,-144,-658],[834,5157,177,606,-132,-656],[1013,5157,184,606,-139,-656],[614,5157,218,608,-146,-658],[193,5157,218,609,-144,-661],[413,5157,199,609,-143,-664],[1199,5157,205,601,-143,-666],[1406,5157,213,580,-141,-666],[1621,5157,224,557,-141,-666],[1847,5157,252,557,-153,-663]]},"popatak":{"name":"Greg Popatak","lefty":true,"stance":8,"from":0,"real":33,"n":60,"contact":40,"meta":[[867,0,286,776,-161,-776],[558,783,292,750,-161,-750],[1672,783,297,737,-161,-737],[1971,783,299,735,-161,-735],[1112,783,299,743,-161,-743],[259,783,297,755,-161,-755],[2018,0,293,767,-161,-767],[576,0,289,778,-161,-779],[0,0,286,781,-161,-782],[288,0,286,779,-161,-780],[1155,0,286,776,-161,-777],[1443,0,286,772,-159,-773],[1731,0,285,768,-158,-768],[2313,0,283,763,-155,-764],[2598,0,277,762,-148,-762],[2877,0,263,762,-132,-762],[3142,0,257,762,-126,-762],[3401,0,258,761,-126,-761],[0,783,257,757,-124,-757],[852,783,258,749,-124,-749],[1413,783,257,738,-122,-739],[2924,783,255,727,-119,-728],[288,1542,255,716,-117,-717],[2409,1542,251,703,-113,-704],[3212,1542,249,698,-113,-699],[2971,1542,239,700,-110,-700],[2172,1542,235,705,-106,-705],[1930,1542,240,706,-100,-706],[1309,1542,249,709,-100,-709],[806,1542,247,711,-92,-711],[545,1542,259,715,-95,-715],[0,1542,286,719,-100,-719],[3181,783,307,727,-104,-727],[2602,783,320,730,-104,-730],[2272,783,328,733,-101,-733],[3490,783,314,725,-83,-726],[2662,1542,307,701,-76,-702],[0,2917,349,636,-118,-640],[1531,2917,332,629,-101,-643],[2189,2917,294,619,-60,-646],[2485,2917,492,612,-71,-646],[3463,1542,391,661,-72,-699],[1055,1542,252,711,-71,-754],[1560,1542,368,708,-191,-750],[1856,2263,504,639,-334,-679],[936,2917,593,630,-446,-668],[351,2917,583,636,-465,-674],[3277,2263,580,638,-491,-676],[2362,2263,490,639,-411,-675],[2854,2263,421,639,-348,-675],[1171,2263,361,641,-295,-675],[890,2263,279,643,-217,-675],[610,2263,278,649,-216,-681],[0,2263,296,652,-232,-686],[298,2263,310,652,-245,-690],[1534,2263,320,640,-251,-690],[1865,2917,322,626,-254,-690],[2979,2917,318,604,-255,-690],[3299,2917,305,582,-251,-690],[3606,2917,298,551,-262,-688]]},"ramos":{"name":"Adrian Ramos","lefty":false,"stance":8,"from":0,"real":33,"n":60,"contact":40,"meta":[[1745,1488,321,664,-194,-664],[1423,1488,320,665,-192,-665],[1104,1488,317,672,-190,-672],[524,1488,315,681,-188,-681],[3233,757,309,694,-184,-694],[2414,757,302,705,-179,-705],[1341,757,294,717,-172,-717],[278,757,285,727,-165,-727],[3083,0,274,738,-157,-738],[2046,0,268,746,-153,-746],[991,0,259,751,-146,-751],[0,0,254,755,-143,-755],[256,0,245,755,-137,-755],[503,0,244,754,-136,-754],[749,0,240,752,-134,-752],[1252,0,238,750,-133,-748],[2316,0,239,744,-135,-742],[2839,0,242,739,-138,-737],[3640,0,244,730,-140,-728],[816,757,249,722,-145,-720],[1903,757,252,710,-149,-708],[2718,757,256,701,-153,-699],[3544,757,256,692,-154,-690],[0,1488,256,684,-156,-682],[841,1488,261,680,-153,-678],[258,1488,264,682,-148,-680],[3802,757,260,687,-138,-685],[2976,757,255,696,-129,-692],[2157,757,255,706,-125,-702],[1637,757,264,714,-130,-709],[1067,757,272,722,-135,-717],[0,757,276,729,-139,-724],[3359,0,279,735,-145,-730],[2557,0,280,742,-150,-737],[1492,0,275,749,-153,-744],[1769,0,275,748,-146,-743],[565,757,249,727,-120,-724],[2068,1488,332,663,-203,-665],[2402,1488,354,625,-222,-642],[2758,1488,273,605,-102,-647],[3033,1488,503,584,-122,-654],[3538,1488,461,555,-155,-658],[1818,2174,293,535,-186,-660],[2664,2174,306,528,-200,-660],[1320,2174,496,540,-394,-658],[0,2174,658,549,-567,-652],[660,2174,658,546,-587,-640],[2113,2174,549,534,-500,-625],[2972,2174,341,522,-306,-611],[3315,2174,316,516,-279,-603],[443,2725,357,510,-278,-597],[802,2725,448,508,-273,-597],[1252,2725,467,508,-257,-600],[0,2725,441,511,-235,-607],[1721,2725,374,502,-202,-615],[2097,2725,266,475,-160,-623],[2365,2725,249,458,-123,-629],[2616,2725,346,436,-189,-633],[2964,2725,502,430,-302,-637],[3468,2725,577,427,-318,-640]]},"robinson":{"name":"Jordan Robinson","lefty":false,"stance":8,"from":0,"real":33,"n":60,"contact":40,"meta":[[1352,1644,355,802,-113,-802],[0,2453,356,797,-113,-797],[690,2453,353,796,-113,-796],[1045,2453,348,795,-113,-795],[1395,2453,339,795,-111,-795],[358,2453,330,797,-111,-797],[2280,1644,318,799,-111,-799],[1973,1644,305,801,-111,-801],[536,1644,288,804,-110,-804],[0,1644,270,807,-110,-807],[2250,828,248,810,-108,-810],[1231,828,241,812,-108,-812],[488,828,240,813,-107,-813],[0,828,241,814,-108,-814],[1762,0,241,815,-108,-815],[730,828,242,813,-109,-813],[243,828,243,814,-110,-814],[2005,0,246,815,-113,-815],[2253,0,245,815,-113,-816],[1515,0,245,816,-115,-817],[515,0,247,820,-117,-821],[764,0,248,820,-118,-821],[1014,0,248,818,-120,-819],[1264,0,249,818,-123,-819],[2500,0,251,815,-125,-816],[974,828,255,813,-127,-814],[1474,828,259,811,-129,-812],[2500,828,262,809,-129,-810],[272,1644,262,806,-127,-807],[826,1644,263,804,-126,-805],[1709,1644,262,802,-124,-803],[1091,1644,259,803,-122,-804],[1735,828,257,811,-119,-811],[257,0,256,821,-117,-821],[0,0,255,826,-113,-826],[1994,828,254,811,-107,-812],[1736,2453,253,775,-101,-776],[2126,3981,309,698,-135,-701],[0,4694,308,688,-102,-693],[1360,4694,333,685,-98,-698],[1695,4694,432,679,-96,-700],[2129,4694,211,670,-95,-694],[2342,4694,347,665,-219,-689],[2025,3252,539,711,-409,-733],[880,3981,626,706,-496,-725],[310,4694,602,688,-477,-700],[914,4694,444,688,-328,-693],[2437,3981,245,693,-134,-698],[1884,3981,240,702,-95,-705],[1508,3981,374,704,-94,-707],[446,3981,432,708,-99,-710],[0,3981,444,711,-113,-712],[1587,3252,436,713,-127,-714],[1155,3252,430,716,-137,-717],[733,3252,420,720,-139,-721],[338,3252,393,723,-132,-724],[0,3252,336,727,-125,-730],[2497,2453,254,730,-113,-733],[1991,2453,238,733,-127,-740],[2231,2453,264,733,-148,-745]]},"scoggins":{"name":"Casey Scoggins","lefty":true,"stance":8,"from":0,"real":34,"n":60,"contact":41,"meta":[[537,0,317,751,-185,-750],[856,0,317,749,-185,-748],[1711,0,322,738,-194,-737],[2314,0,326,729,-200,-728],[212,755,329,718,-205,-717],[2625,755,333,709,-209,-708],[0,1476,333,708,-211,-707],[1362,1476,336,705,-214,-705],[2004,1476,340,704,-216,-704],[2346,1476,343,703,-217,-703],[2691,1476,345,703,-217,-703],[695,2186,346,702,-216,-702],[1043,2186,346,701,-214,-701],[2066,2186,346,699,-211,-699],[2414,2186,347,698,-210,-698],[315,2891,350,696,-211,-696],[667,2891,348,694,-208,-694],[1017,2891,345,694,-205,-694],[1364,2891,340,693,-200,-692],[1706,2891,334,692,-195,-691],[2322,2891,326,690,-189,-689],[2763,2186,320,697,-183,-696],[1751,2186,313,700,-177,-699],[0,2186,307,703,-171,-702],[1700,1476,302,705,-167,-704],[679,1476,296,706,-163,-705],[2960,755,294,709,-162,-708],[2044,755,296,710,-159,-709],[1464,755,300,712,-158,-711],[948,755,299,715,-157,-714],[2930,0,295,720,-156,-719],[2642,0,286,726,-154,-725],[2035,0,277,736,-153,-735],[1175,0,275,744,-151,-743],[0,0,271,753,-147,-751],[273,0,262,753,-141,-751],[1452,0,257,744,-138,-742],[1766,755,276,711,-152,-711],[1270,3590,315,666,-178,-667],[2761,3590,300,660,-109,-662],[1872,3590,301,665,-107,-667],[2399,3590,360,664,-107,-666],[2175,3590,222,665,-110,-667],[1587,3590,283,666,-171,-669],[872,3590,396,670,-295,-673],[405,3590,465,677,-380,-679],[0,3590,403,680,-332,-682],[2924,2891,316,683,-256,-685],[2650,2891,272,688,-218,-690],[2042,2891,278,692,-226,-694],[0,2891,313,697,-266,-699],[1391,2186,358,701,-315,-703],[309,2186,384,703,-343,-705],[977,1476,383,706,-345,-707],[335,1476,342,708,-309,-709],[2342,755,281,710,-248,-712],[747,755,199,716,-164,-717],[0,755,210,719,-177,-722],[543,755,202,718,-175,-728],[1249,755,213,714,-173,-732]]},"carter":{"name":"Zach Carter","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[2326,807,281,726,-172,-726],[2609,807,282,724,-173,-724],[2047,807,277,727,-167,-727],[1773,807,272,730,-162,-730],[1533,807,238,746,-129,-746],[630,807,214,757,-107,-757],[212,807,212,767,-107,-767],[0,807,210,774,-107,-774],[2644,0,208,778,-107,-778],[2039,0,203,781,-107,-781],[2244,0,198,779,-107,-779],[2854,0,198,777,-107,-777],[3054,0,198,777,-107,-777],[3254,0,196,777,-107,-777],[2444,0,198,779,-107,-779],[1608,0,200,782,-107,-782],[3452,0,200,777,-107,-777],[426,807,202,766,-107,-766],[1308,807,223,748,-128,-748],[3184,807,288,695,-194,-695],[0,1583,307,671,-218,-671],[309,1583,321,668,-235,-668],[632,1583,324,667,-238,-667],[958,1583,314,666,-229,-666],[2893,807,289,709,-203,-709],[846,807,254,751,-165,-751],[1810,0,227,782,-127,-782],[1153,0,239,799,-129,-799],[431,0,244,804,-129,-804],[677,0,241,804,-131,-804],[920,0,231,804,-143,-804],[0,0,214,805,-150,-805],[216,0,213,805,-164,-805],[1394,0,212,794,-169,-794],[1102,807,204,751,-161,-753],[1274,1583,291,664,-245,-667],[2305,1583,302,603,-206,-607],[3301,1583,298,593,-160,-604],[1621,2256,508,576,-164,-603],[1315,2256,304,577,-167,-600],[828,2256,228,583,-181,-606],[2502,2847,483,567,-426,-590],[1981,2847,519,569,-462,-590],[1578,2847,401,570,-356,-593],[2986,2256,236,574,-208,-595],[2131,2256,227,576,-213,-595],[1058,2256,255,581,-225,-598],[280,2256,253,586,-237,-602],[2609,1583,256,602,-249,-617],[1567,1583,298,656,-289,-671],[1867,1583,436,634,-424,-653],[2867,1583,432,601,-416,-631],[3224,2256,349,573,-328,-625],[0,2256,278,589,-249,-615],[535,2256,291,584,-250,-600],[0,2847,419,572,-255,-591],[421,2847,535,572,-256,-591],[958,2847,618,572,-255,-593],[2360,2256,624,576,-256,-600],[2987,2847,417,562,-223,-600]]},"day":{"name":"Nick Day","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1019,804,287,741,-152,-741],[0,804,280,747,-146,-747],[2917,0,240,768,-115,-768],[2001,0,220,779,-99,-779],[1601,0,202,789,-86,-789],[1200,0,202,796,-86,-796],[400,0,199,800,-86,-800],[0,0,198,802,-87,-802],[200,0,198,801,-87,-801],[601,0,196,800,-87,-800],[799,0,199,799,-87,-799],[1000,0,198,797,-87,-797],[1404,0,195,790,-87,-791],[1805,0,194,783,-89,-784],[2223,0,194,775,-89,-776],[2722,0,193,771,-89,-772],[3159,0,195,763,-91,-763],[3621,0,198,753,-96,-753],[282,804,199,747,-99,-747],[483,804,200,745,-102,-745],[1308,804,225,741,-106,-741],[1535,804,246,738,-108,-738],[1783,804,256,734,-108,-734],[2041,804,263,731,-108,-731],[2653,804,273,725,-114,-725],[2928,804,281,714,-119,-714],[3563,804,293,704,-122,-704],[0,1553,310,697,-125,-697],[662,1553,331,693,-129,-693],[312,1553,348,696,-132,-697],[3211,804,350,714,-134,-714],[2306,804,345,728,-134,-727],[685,804,332,745,-135,-743],[2419,0,301,773,-123,-774],[3356,0,263,754,-94,-756],[995,1553,319,690,-150,-693],[291,2252,330,630,-161,-637],[1339,2252,476,622,-70,-644],[623,2252,504,627,-73,-644],[1817,2252,207,621,-69,-642],[1129,2252,208,627,-68,-644],[2729,1553,400,652,-260,-669],[3131,1553,507,651,-374,-666],[1316,1553,560,663,-439,-678],[1878,1553,496,663,-382,-682],[2376,1553,351,655,-245,-679],[0,2252,289,635,-178,-669],[2026,2252,299,604,-169,-657],[3267,2252,353,584,-169,-649],[2216,2889,443,570,-169,-644],[2661,2889,454,570,-169,-644],[956,2889,443,574,-168,-651],[544,2889,410,575,-164,-663],[1401,2889,411,572,-161,-668],[3485,2889,406,564,-118,-672],[3117,2889,366,565,-51,-672],[1814,2889,400,571,-52,-677],[0,2889,542,581,-141,-687],[2327,2252,514,588,-82,-696],[2843,2252,422,586,36,-699]]},"greinert":{"name":"Chris Greinert","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[2410,0,304,749,-192,-749],[0,770,307,739,-194,-739],[309,770,312,739,-201,-739],[623,770,317,739,-204,-739],[942,770,321,739,-208,-739],[1265,770,320,739,-207,-739],[1587,770,317,739,-204,-739],[1906,770,316,739,-202,-739],[2224,770,318,739,-202,-739],[2823,770,317,738,-201,-738],[3142,770,319,738,-201,-738],[3463,770,315,737,-197,-737],[0,1511,314,736,-194,-736],[316,1511,311,736,-190,-736],[909,1511,310,734,-188,-734],[1221,1511,308,734,-186,-734],[1531,1511,302,732,-181,-732],[1835,1511,300,731,-180,-731],[2137,1511,291,730,-171,-730],[629,1511,278,736,-160,-736],[2962,0,250,747,-136,-747],[1696,0,221,754,-108,-754],[1013,0,208,760,-97,-760],[1223,0,220,759,-99,-759],[3214,0,237,747,-97,-747],[3453,0,241,744,-96,-744],[2165,0,243,750,-93,-750],[2716,0,244,749,-90,-750],[1919,0,244,752,-87,-753],[1445,0,249,759,-81,-759],[504,0,246,765,-78,-765],[254,0,248,767,-82,-767],[0,0,252,768,-88,-768],[752,0,259,763,-91,-763],[2544,770,277,739,-108,-740],[324,2935,324,668,-140,-672],[650,2935,340,666,-77,-672],[2224,2935,398,658,-51,-673],[3188,2935,545,651,-54,-674],[2963,2935,223,655,-46,-673],[992,2935,339,665,-168,-676],[1333,2935,538,665,-359,-676],[3047,2249,632,670,-447,-676],[2086,2249,661,673,-475,-677],[1294,2249,526,676,-346,-680],[597,2249,448,680,-272,-682],[225,2249,370,681,-200,-684],[3574,1511,319,684,-154,-688],[3328,1511,244,689,-83,-693],[2654,1511,218,700,-56,-704],[2430,1511,222,702,-56,-712],[2874,1511,228,697,-54,-715],[3104,1511,222,693,-46,-720],[0,2249,223,684,-39,-724],[1047,2249,245,679,0,-733],[1822,2249,262,674,2,-734],[2749,2249,296,672,2,-736],[0,2935,322,669,-12,-737],[2624,2935,337,657,-22,-740],[1873,2935,349,664,-35,-745]]},"kashner":{"name":"Jarod Kashner","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[0,0,215,847,-128,-847],[217,0,215,845,-128,-845],[434,0,215,839,-128,-839],[651,0,215,836,-128,-836],[868,0,215,829,-128,-829],[1085,0,214,825,-127,-825],[1301,0,212,817,-126,-817],[1515,0,211,813,-126,-813],[1728,0,216,805,-131,-805],[1946,0,221,801,-136,-801],[0,849,228,792,-141,-792],[230,849,230,785,-143,-785],[462,849,239,776,-152,-776],[703,849,243,771,-156,-771],[948,849,252,765,-163,-765],[1202,849,258,761,-169,-761],[1462,849,268,754,-178,-754],[1732,849,282,747,-191,-747],[590,1643,292,736,-200,-736],[1829,1643,301,729,-209,-729],[610,2389,317,709,-213,-709],[1267,2389,335,693,-220,-693],[0,3118,350,684,-228,-684],[772,3118,359,680,-230,-680],[1498,3118,363,677,-230,-677],[446,3804,357,673,-220,-673],[929,2389,336,694,-194,-694],[0,2389,311,727,-145,-727],[313,2389,295,726,-112,-726],[1519,1643,308,730,-116,-730],[884,1643,316,734,-119,-734],[1202,1643,315,734,-119,-735],[287,1643,301,738,-113,-739],[0,1643,285,744,-102,-745],[1604,2389,329,690,-146,-692],[1516,3804,348,662,-164,-667],[1765,4480,267,653,-46,-675],[0,5796,503,622,-63,-682],[1048,5796,425,616,-75,-683],[1475,5796,262,616,-106,-680],[1739,5796,438,616,-299,-679],[505,5796,541,622,-412,-680],[1470,5142,577,633,-468,-684],[984,5142,484,639,-397,-690],[653,5142,329,643,-248,-694],[431,5142,220,646,-150,-699],[238,5142,191,651,-96,-704],[928,4480,391,655,-147,-711],[473,4480,453,656,-162,-716],[0,4480,471,660,-155,-722],[1057,3804,457,668,-154,-732],[0,3804,444,674,-163,-739],[352,3118,418,683,-204,-752],[1133,3118,363,680,-211,-756],[1863,3118,299,676,-200,-759],[805,3804,250,673,-186,-761],[1866,3804,219,661,-159,-761],[1321,4480,215,654,-148,-759],[1538,4480,225,654,-147,-759],[0,5142,236,652,-145,-758]]},"lindsay":{"name":"Tyler Lindsay","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[0,0,238,846,-131,-846],[240,0,237,846,-131,-846],[479,0,236,845,-131,-845],[717,0,235,844,-130,-844],[954,0,232,842,-129,-842],[1188,0,232,839,-129,-839],[1422,0,230,834,-128,-834],[1654,0,228,831,-127,-831],[1884,0,228,828,-127,-828],[2114,0,225,825,-125,-825],[2341,0,228,822,-128,-822],[2571,0,231,818,-130,-818],[2804,0,230,816,-129,-816],[3036,0,230,815,-127,-815],[3268,0,227,813,-125,-813],[0,848,225,811,-124,-811],[227,848,228,810,-127,-810],[457,848,227,809,-127,-809],[912,848,228,808,-129,-808],[686,848,224,809,-127,-809],[1142,848,232,808,-127,-808],[1376,848,241,806,-124,-806],[1619,848,245,804,-121,-804],[1866,848,260,801,-120,-801],[2128,848,277,800,-120,-800],[2407,848,288,800,-121,-800],[2697,848,297,797,-120,-797],[2996,848,293,795,-119,-795],[3291,848,280,793,-117,-792],[0,1661,268,791,-120,-790],[270,1661,254,784,-124,-783],[526,1661,246,773,-129,-772],[774,1661,248,760,-131,-759],[1024,1661,239,741,-126,-742],[1265,1661,281,707,-162,-708],[624,3137,325,645,-208,-650],[1779,3137,310,610,-161,-626],[2091,3137,402,583,-111,-622],[3020,3137,507,564,-119,-619],[2714,3137,304,568,-117,-616],[2495,3137,217,570,-120,-616],[664,2454,477,677,-382,-720],[1548,1661,529,704,-434,-742],[2079,1661,508,697,-416,-733],[1462,3137,315,623,-248,-659],[1182,3137,278,631,-230,-668],[951,3137,229,643,-194,-680],[355,3137,267,651,-172,-688],[0,3137,353,660,-230,-697],[3236,2454,396,666,-260,-706],[2855,2454,379,672,-270,-716],[3119,1661,301,681,-268,-724],[2589,1661,269,693,-263,-728],[2860,1661,257,693,-255,-730],[419,2454,243,680,-244,-733],[1143,2454,275,677,-276,-737],[0,2454,417,681,-416,-742],[2395,2454,458,675,-453,-742],[1420,2454,482,677,-471,-744],[1904,2454,489,677,-473,-744]]},"marable":{"name":"William Marable","lefty":true,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[0,0,192,824,-119,-824],[1678,0,231,798,-152,-798],[2356,0,255,784,-172,-784],[993,826,264,773,-179,-773],[2012,826,267,767,-182,-767],[1745,826,265,768,-179,-768],[2127,0,227,792,-141,-792],[1467,0,209,801,-124,-801],[1042,0,209,812,-124,-812],[406,0,209,818,-124,-818],[194,0,210,820,-124,-820],[617,0,210,818,-122,-818],[829,0,211,814,-121,-814],[1253,0,212,808,-119,-808],[1911,0,214,796,-117,-796],[2613,0,216,784,-116,-784],[0,1606,256,753,-149,-753],[792,1606,272,738,-162,-738],[1656,1606,286,724,-173,-724],[2235,1606,290,717,-176,-717],[1944,1606,289,720,-169,-720],[1066,1606,279,733,-152,-733],[258,1606,258,751,-126,-751],[2776,826,243,759,-107,-759],[2281,826,240,767,-103,-767],[1503,826,240,772,-101,-772],[749,826,242,775,-101,-775],[2831,0,244,778,-101,-778],[250,826,248,777,-103,-777],[0,826,248,778,-103,-778],[500,826,247,777,-104,-777],[1259,826,242,773,-104,-773],[2523,826,251,763,-120,-763],[518,1606,272,750,-134,-750],[1347,1606,307,726,-154,-726],[483,2361,335,662,-163,-666],[2527,1606,277,663,-77,-672],[0,2361,481,663,-80,-675],[2291,2361,371,656,-77,-669],[2085,3026,216,649,-83,-662],[2303,3026,368,649,-214,-659],[0,3026,643,653,-476,-660],[1081,2361,639,657,-482,-667],[1722,2361,567,657,-419,-671],[645,3026,453,653,-317,-674],[2664,2361,340,654,-216,-675],[820,2361,259,658,-132,-673],[1100,3026,254,653,-125,-667],[0,3681,267,646,-138,-658],[576,3681,280,644,-151,-655],[269,3681,305,646,-177,-655],[1356,3026,349,651,-225,-663],[1707,3026,376,651,-252,-667],[2673,3026,392,648,-268,-667],[858,3681,404,630,-285,-665],[1264,3681,403,602,-293,-659],[2726,3681,375,570,-303,-655],[2361,3681,363,572,-323,-656],[2011,3681,348,578,-345,-662],[1669,3681,340,586,-372,-670]]},"ottrando":{"name":"Anthony Ottrando","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[2802,808,276,752,-142,-752],[2086,808,273,761,-140,-761],[1530,808,276,775,-143,-775],[793,808,275,782,-143,-782],[0,808,275,789,-143,-789],[2863,0,275,791,-143,-791],[1934,0,275,795,-143,-795],[1380,0,273,801,-141,-801],[827,0,274,803,-140,-803],[551,0,274,804,-140,-804],[0,0,274,806,-138,-806],[276,0,273,805,-136,-805],[1103,0,275,802,-136,-802],[1655,0,277,796,-136,-798],[515,808,276,785,-134,-787],[1808,808,276,768,-133,-770],[3080,808,270,749,-129,-750],[386,1599,284,730,-143,-730],[1476,1599,302,706,-165,-706],[2548,1599,314,688,-178,-688],[637,2333,321,667,-187,-667],[1280,2333,323,660,-189,-660],[960,2333,318,666,-186,-667],[2864,1599,310,677,-179,-679],[1780,1599,289,704,-160,-706],[672,1599,270,729,-141,-731],[2562,808,238,754,-113,-756],[1285,808,243,778,-109,-778],[277,808,236,788,-102,-787],[2211,0,227,795,-100,-793],[2440,0,211,795,-93,-794],[2653,0,208,795,-93,-793],[3140,0,213,790,-100,-789],[1070,808,213,780,-97,-780],[2361,808,199,759,-88,-761],[944,1599,270,714,-160,-716],[2945,2333,319,647,-201,-652],[0,3010,268,643,-100,-663],[2462,2333,481,651,-111,-679],[1605,2333,467,653,-115,-685],[442,2333,193,668,-119,-689],[1216,1599,258,713,-205,-735],[0,1599,384,732,-341,-753],[2071,1599,475,696,-446,-717],[0,2333,440,675,-420,-698],[2074,2333,386,652,-338,-690],[270,3010,424,617,-329,-672],[696,3010,454,584,-324,-652],[1152,3010,423,553,-298,-629],[2415,3010,462,541,-354,-617],[404,3655,516,535,-433,-611],[922,3655,525,533,-462,-611],[2879,3010,473,541,-417,-619],[1577,3010,425,548,-329,-630],[2004,3010,409,544,-277,-641],[0,3655,402,536,-253,-641],[2238,3655,371,523,-203,-640],[2611,3655,345,521,-145,-638],[1888,3655,348,525,-102,-643],[1449,3655,437,533,-98,-652]]},"zachmann":{"name":"Jacob Zachmann","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1133,763,243,726,-160,-726],[1418,1497,265,702,-180,-702],[0,2210,281,686,-193,-686],[1991,1497,270,693,-181,-693],[293,1497,248,710,-158,-710],[505,763,219,728,-129,-728],[1173,0,216,739,-128,-739],[1997,0,206,733,-127,-733],[726,763,201,727,-124,-727],[2089,763,201,722,-122,-722],[1378,763,201,724,-120,-724],[929,763,202,727,-119,-728],[0,763,204,732,-115,-734],[1581,763,210,723,-120,-723],[543,1497,247,706,-157,-706],[283,2210,278,684,-190,-684],[883,2210,301,672,-213,-672],[1186,2210,325,669,-230,-669],[1513,2210,337,668,-230,-668],[1852,2210,345,667,-228,-667],[0,2898,347,665,-221,-665],[349,2898,332,663,-201,-663],[563,2210,318,684,-186,-684],[1685,1497,304,695,-170,-694],[792,1497,294,706,-158,-706],[0,1497,291,711,-150,-711],[1793,763,294,723,-146,-723],[206,763,297,730,-142,-730],[1696,0,299,737,-139,-736],[872,0,299,743,-139,-742],[577,0,293,753,-138,-752],[0,0,286,761,-140,-761],[288,0,287,758,-151,-762],[1391,0,303,739,-161,-741],[1088,1497,328,705,-180,-702],[1156,3565,364,640,-197,-635],[1928,3565,336,638,-159,-633],[1433,4212,304,631,-43,-629],[0,4852,556,627,-41,-629],[753,4852,376,625,-33,-629],[558,4852,193,626,-24,-628],[1131,4852,316,625,-149,-625],[904,4212,527,633,-367,-630],[0,4212,471,638,-317,-633],[0,3565,287,645,-134,-636],[1811,2898,279,647,-124,-636],[1526,2898,283,649,-62,-638],[683,2898,419,651,-74,-640],[1104,2898,420,650,-67,-640],[289,3565,427,645,-79,-638],[473,4212,429,637,-82,-631],[1739,4212,430,628,-81,-627],[1809,4852,421,609,-83,-623],[1648,5481,385,592,-83,-626],[1449,4852,358,617,-83,-634],[1522,3565,404,640,-81,-643],[718,3565,436,641,-72,-648],[0,5481,479,600,-73,-652],[481,5481,555,598,-111,-650],[1038,5481,608,596,-127,-648]]},"alston":{"name":"Tanai Alston","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[0,0,202,864,-91,-864],[204,0,201,864,-91,-863],[407,0,198,864,-91,-864],[607,0,196,864,-89,-864],[805,0,197,864,-90,-864],[1004,0,198,864,-91,-864],[1204,0,202,857,-93,-857],[1408,0,202,847,-93,-847],[1612,0,203,835,-94,-835],[1817,0,207,824,-100,-824],[2026,0,230,807,-125,-807],[2736,0,260,784,-158,-784],[1905,866,277,765,-177,-765],[2625,866,286,751,-188,-751],[3154,866,290,737,-194,-737],[0,1640,293,728,-198,-728],[1173,1640,293,719,-198,-719],[884,1640,287,720,-193,-720],[607,1640,275,726,-182,-726],[3446,866,264,732,-173,-732],[2913,866,239,741,-151,-741],[2410,866,213,757,-122,-756],[2184,866,224,762,-127,-761],[1456,866,231,768,-131,-767],[975,866,240,770,-135,-769],[482,866,244,771,-137,-770],[3237,0,250,772,-141,-771],[0,866,248,772,-141,-771],[728,866,245,771,-141,-771],[1217,866,237,770,-139,-771],[250,866,230,772,-139,-773],[2998,0,237,779,-137,-780],[2258,0,239,790,-132,-791],[2499,0,235,789,-121,-790],[1689,866,214,767,-93,-768],[1769,1640,269,688,-135,-693],[1352,2370,335,613,-115,-628],[1689,2370,463,599,-104,-628],[2708,3010,551,577,-129,-626],[1925,3010,351,582,-138,-628],[2809,1640,292,681,-139,-723],[2369,1640,438,686,-278,-725],[286,2370,401,635,-242,-671],[689,2370,299,629,-146,-665],[0,2370,284,638,-137,-674],[3384,1640,265,639,-119,-678],[3103,1640,279,666,-131,-710],[1468,1640,299,710,-146,-754],[295,1640,310,728,-146,-777],[2040,1640,327,688,-146,-754],[990,2370,360,614,-146,-691],[3261,3010,403,565,-146,-653],[2278,3010,428,579,-139,-658],[2619,2370,489,596,-117,-661],[3110,2370,513,593,-75,-656],[477,3010,513,588,-12,-651],[992,3010,465,586,82,-649],[1459,3010,464,586,119,-649],[0,3010,475,593,127,-656],[2154,2370,463,597,149,-664]]},"cheatham":{"name":"Edmund Cheatham","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1649,789,226,704,-114,-703],[524,789,216,705,-114,-703],[742,789,211,705,-114,-703],[955,789,213,705,-114,-703],[1170,789,233,705,-114,-703],[1405,789,242,705,-113,-703],[2153,789,256,703,-113,-701],[2683,789,266,701,-113,-701],[2411,789,270,702,-112,-702],[2951,789,267,701,-113,-701],[3220,789,251,701,-112,-701],[3473,789,239,701,-112,-701],[3714,789,218,700,-109,-700],[491,1503,197,698,-106,-698],[0,1503,195,699,-102,-698],[690,1503,200,697,-102,-696],[0,789,203,712,-100,-711],[3161,0,204,719,-99,-718],[2719,0,206,725,-98,-723],[2927,0,232,723,-116,-723],[3647,0,252,713,-133,-713],[1877,789,274,704,-151,-704],[892,1503,285,697,-156,-697],[197,1503,292,699,-153,-699],[3367,0,278,719,-121,-718],[2443,0,274,732,-101,-730],[2177,0,264,752,-71,-750],[1897,0,278,758,-69,-756],[1603,0,292,763,-69,-761],[1291,0,310,771,-69,-769],[649,0,318,780,-69,-778],[326,0,321,786,-68,-784],[0,0,324,787,-68,-785],[969,0,320,772,-67,-770],[205,789,317,709,-63,-711],[3628,1503,316,611,-62,-616],[3306,1503,320,613,-23,-622],[393,2204,418,607,-9,-628],[813,2204,566,590,-9,-634],[1694,2204,285,584,-33,-636],[1381,2204,311,586,-52,-636],[2872,1503,432,623,-170,-669],[2337,1503,533,653,-270,-698],[1179,1503,618,688,-355,-731],[1799,1503,536,673,-272,-713],[0,2204,391,608,-128,-646],[1981,2204,336,584,-73,-621],[2319,2204,342,582,-76,-618],[2663,2204,353,581,-76,-617],[3018,2204,388,578,-68,-615],[3408,2204,408,575,-54,-615],[0,2814,400,575,-33,-617],[402,2814,367,573,-9,-619],[771,2814,349,555,22,-619],[1122,2814,329,537,78,-620],[1453,2814,313,517,126,-620],[3003,2814,354,506,127,-622],[3359,2814,485,506,59,-623],[2420,2814,581,510,13,-629],[1768,2814,650,514,-1,-636]]},"weseloh":{"name":"Kyle Weseloh","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[2681,0,220,726,-92,-726],[2903,0,212,724,-92,-724],[0,766,212,718,-92,-718],[704,766,217,714,-92,-714],[348,1486,260,704,-92,-704],[610,1486,269,704,-92,-704],[923,766,290,705,-92,-704],[1215,766,309,705,-92,-704],[1526,766,328,705,-91,-704],[1856,766,372,705,-90,-704],[2230,766,378,705,-90,-704],[2610,766,377,705,-90,-704],[2989,766,362,705,-90,-704],[0,1486,346,705,-90,-704],[881,1486,302,703,-88,-703],[1185,1486,265,703,-88,-703],[214,766,220,717,-88,-717],[2249,0,194,736,-88,-736],[1109,0,195,745,-88,-744],[248,0,196,759,-86,-758],[678,0,198,754,-91,-754],[2012,0,235,738,-128,-738],[436,766,266,717,-161,-717],[1731,1486,278,694,-178,-694],[2011,1486,278,691,-178,-690],[1452,1486,277,698,-171,-697],[3117,0,263,719,-144,-718],[2445,0,234,735,-106,-734],[1306,0,224,745,-88,-744],[1783,0,227,740,-86,-739],[878,0,229,748,-86,-748],[446,0,230,755,-86,-756],[0,0,246,764,-86,-765],[1532,0,249,744,-84,-743],[1315,2193,263,642,-98,-640],[954,2849,285,615,-120,-613],[627,2849,325,622,-129,-621],[3007,2193,400,629,-35,-632],[2227,2193,533,636,-32,-639],[2762,2193,243,632,-33,-637],[3291,1486,261,654,-59,-655],[2866,1486,423,666,-212,-669],[2291,1486,573,672,-353,-670],[0,2193,653,654,-436,-650],[655,2193,658,645,-447,-639],[1580,2193,645,638,-430,-632],[0,2849,625,624,-403,-622],[1241,2849,589,595,-364,-607],[0,3475,545,553,-306,-582],[964,3475,513,536,-248,-565],[2903,3475,502,527,-205,-569],[1931,3475,488,532,-167,-578],[2421,3475,480,532,-130,-586],[1479,3475,450,535,-79,-589],[547,3475,415,548,1,-603],[2886,2849,369,557,63,-612],[2185,2849,356,571,101,-625],[1832,2849,351,580,132,-634],[2543,2849,341,561,178,-637],[3257,2849,294,554,281,-635]]},"levesque":{"name":"Gary Levesque","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1450,921,302,854,-138,-854],[746,921,280,867,-138,-867],[216,921,258,878,-138,-878],[3015,0,261,886,-138,-886],[476,921,268,876,-138,-876],[1754,921,268,851,-138,-851],[1617,1805,271,816,-139,-816],[1155,2654,312,768,-180,-768],[3077,2654,334,732,-204,-732],[0,3435,346,730,-216,-730],[725,3435,345,728,-215,-728],[1072,3435,343,727,-210,-727],[1417,3435,339,727,-202,-727],[1758,3435,322,727,-182,-727],[863,2654,290,776,-146,-776],[1890,1805,267,804,-121,-803],[222,1805,231,827,-87,-825],[0,1805,220,847,-78,-845],[1028,921,215,862,-75,-860],[0,921,214,882,-73,-880],[2795,0,218,890,-71,-888],[2348,0,229,895,-70,-893],[2106,0,240,898,-68,-896],[1857,0,247,901,-67,-899],[1381,0,253,910,-65,-908],[910,0,250,912,-65,-910],[667,0,241,914,-64,-912],[434,0,231,916,-65,-914],[0,0,217,919,-71,-917],[219,0,213,917,-82,-915],[1162,0,217,912,-87,-910],[1636,0,219,908,-91,-906],[2579,0,214,892,-89,-890],[1245,921,203,859,-78,-857],[2159,1805,223,796,-91,-796],[2447,3435,301,721,-157,-721],[735,4167,314,708,-108,-713],[1412,4167,363,702,-107,-716],[2404,4167,555,677,-111,-719],[2961,4167,370,674,-121,-720],[1777,4167,238,679,-139,-721],[2017,4167,385,679,-294,-720],[2750,3435,495,711,-406,-752],[0,2654,473,779,-386,-818],[2817,1805,369,794,-285,-832],[475,2654,386,777,-308,-815],[2684,2654,391,740,-319,-776],[0,4167,377,711,-312,-744],[1051,4167,359,706,-300,-735],[379,4167,354,709,-298,-737],[2082,3435,363,723,-307,-749],[348,3435,375,729,-317,-755],[2293,2654,389,741,-329,-766],[1889,2654,402,746,-339,-771],[1469,2654,418,767,-348,-793],[2384,1805,431,796,-358,-822],[455,1805,498,826,-420,-852],[2654,921,579,849,-497,-875],[2024,921,628,850,-543,-878],[955,1805,660,817,-569,-845]]},"mueller":{"name":"Mossy Mueller","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1275,0,237,818,-136,-818],[1514,0,237,814,-134,-814],[1753,0,239,804,-133,-804],[1994,0,242,796,-134,-796],[1360,950,260,782,-149,-782],[0,1742,266,777,-153,-777],[268,1742,264,776,-151,-776],[2881,950,260,778,-147,-778],[875,950,249,783,-136,-783],[3517,0,237,790,-126,-790],[2238,0,234,793,-126,-793],[2474,0,231,793,-124,-793],[3060,0,228,792,-124,-792],[3290,0,225,792,-124,-792],[0,950,217,790,-121,-790],[219,950,213,788,-120,-788],[434,950,214,785,-118,-785],[650,950,223,785,-117,-785],[1126,950,232,783,-115,-783],[1622,950,239,781,-114,-781],[1863,950,246,780,-115,-780],[2111,950,251,780,-117,-780],[2364,950,255,780,-119,-780],[2621,950,258,779,-120,-779],[3143,950,262,778,-124,-778],[3407,950,264,778,-128,-778],[534,1742,275,775,-136,-775],[811,1742,283,774,-142,-774],[1096,1742,290,772,-149,-772],[1388,1742,294,769,-153,-769],[1684,1742,291,769,-156,-769],[1977,1742,284,766,-157,-766],[2263,1742,287,758,-158,-758],[2883,1742,298,746,-159,-746],[0,2521,321,698,-176,-698],[2144,3221,324,658,-144,-660],[1345,3221,315,661,-90,-665],[1662,3221,480,659,-91,-670],[2470,3221,442,652,-88,-671],[3308,3221,253,649,-88,-670],[2914,3221,392,652,-224,-673],[323,2521,573,698,-406,-719],[3183,1742,634,706,-471,-726],[772,3221,571,677,-415,-696],[0,3221,427,682,-280,-701],[1516,2521,349,687,-210,-705],[1206,2521,308,688,-178,-705],[1867,2521,304,687,-151,-703],[2173,2521,328,687,-125,-701],[2810,2521,339,684,-112,-696],[429,3221,341,682,-112,-691],[3151,2521,338,684,-118,-691],[3491,2521,329,684,-133,-691],[2503,2521,305,687,-155,-694],[898,2521,306,698,-181,-704],[2552,1742,329,748,-200,-755],[2707,0,351,793,-217,-800],[908,0,365,847,-227,-856],[495,0,411,894,-267,-905],[0,0,493,948,-344,-960]]},"kaminski":{"name":"Adam Kaminski","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1884,795,305,732,-145,-731],[0,1544,318,716,-159,-715],[320,1544,326,716,-168,-715],[648,1544,328,716,-169,-715],[978,1544,323,716,-159,-715],[1303,1544,302,716,-136,-715],[805,795,274,742,-108,-741],[2116,0,267,766,-100,-765],[1311,0,266,786,-100,-785],[525,0,262,792,-100,-791],[0,0,262,793,-100,-792],[264,0,259,793,-100,-792],[789,0,258,790,-99,-790],[1049,0,260,790,-99,-789],[1579,0,265,784,-99,-783],[1846,0,268,774,-99,-773],[2385,0,272,758,-99,-757],[530,795,273,743,-99,-742],[2467,795,289,718,-113,-717],[1896,1544,325,708,-149,-707],[2223,1544,333,704,-159,-703],[2558,1544,339,703,-165,-702],[0,2262,340,698,-164,-697],[342,2262,329,696,-153,-695],[673,2262,312,691,-131,-690],[1607,1544,287,709,-106,-708],[2191,795,274,725,-94,-724],[1610,795,272,733,-94,-732],[1081,795,270,741,-96,-740],[0,795,267,747,-96,-746],[2659,0,263,750,-94,-749],[269,795,259,746,-93,-745],[1353,795,255,738,-96,-737],[2758,795,277,717,-125,-716],[1865,2262,307,671,-160,-670],[2247,3634,322,664,-176,-663],[1469,3634,331,665,-178,-665],[974,2962,329,669,-134,-670],[1221,2262,290,673,-80,-677],[1802,3634,443,665,-80,-686],[0,4305,302,662,-77,-690],[304,4305,309,660,-181,-693],[1422,4305,484,656,-353,-699],[1305,2962,587,669,-454,-717],[2374,4305,577,653,-447,-710],[1908,4305,464,654,-338,-715],[845,4305,304,659,-183,-720],[615,4305,228,660,-112,-724],[1151,4305,269,657,-104,-725],[2571,3634,455,663,-107,-727],[951,3634,516,666,-112,-729],[0,2962,525,670,-114,-729],[1894,2962,512,669,-114,-727],[2174,2262,498,671,-112,-727],[2408,2962,481,669,-103,-725],[0,3634,476,669,-96,-725],[478,3634,471,668,-88,-724],[527,2962,445,670,-82,-724],[1513,2262,350,672,-78,-724],[987,2262,232,674,-77,-724]]},"churchill":{"name":"Chase Churchill","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1901,939,328,818,-226,-818],[924,939,327,820,-226,-820],[1253,939,328,820,-229,-820],[2231,939,332,816,-233,-816],[298,1773,335,802,-237,-802],[1298,1773,339,794,-240,-794],[2025,1773,339,785,-238,-785],[590,2582,339,781,-237,-781],[2713,1773,335,782,-231,-782],[635,1773,330,798,-222,-798],[2565,939,322,811,-211,-811],[1583,939,316,820,-203,-820],[303,939,306,828,-192,-828],[2570,0,303,834,-187,-834],[1678,0,294,839,-176,-839],[1974,0,294,838,-175,-838],[2270,0,298,835,-178,-835],[0,939,301,832,-183,-832],[611,939,311,821,-191,-821],[967,1773,329,798,-208,-798],[931,2582,340,779,-219,-779],[2787,2582,351,762,-229,-762],[2203,3366,355,745,-233,-745],[1664,4130,359,730,-238,-730],[0,4870,353,727,-235,-727],[2560,3366,344,743,-230,-743],[1548,2582,323,774,-212,-774],[0,1773,296,807,-190,-807],[1410,0,266,848,-167,-848],[886,0,218,903,-131,-903],[667,0,217,923,-135,-923],[223,0,219,931,-140,-931],[0,0,221,937,-142,-937],[444,0,221,926,-144,-926],[1106,0,302,852,-229,-852],[2366,1773,345,784,-270,-785],[355,4870,353,727,-271,-729],[2025,4130,273,730,-152,-734],[1398,4130,264,733,-152,-744],[1406,5599,323,713,-166,-760],[1731,5599,228,709,-190,-763],[1961,5599,498,704,-455,-763],[2461,5599,645,704,-599,-763],[0,4130,672,738,-626,-795],[1012,3366,474,760,-441,-814],[702,3366,308,761,-288,-816],[1873,2582,254,773,-222,-828],[1273,2582,273,779,-235,-834],[1639,1773,384,786,-254,-841],[0,2582,588,782,-290,-837],[2129,2582,656,773,-308,-828],[0,3366,700,762,-319,-818],[1488,3366,713,747,-331,-804],[674,4130,722,734,-340,-791],[2300,4130,727,729,-345,-791],[1333,4870,722,724,-339,-791],[0,5599,715,722,-333,-791],[2057,4870,711,723,-329,-791],[717,5599,687,722,-317,-789],[710,4870,621,725,-300,-789]]},"fisk":{"name":"Francis Fisk","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[584,2380,302,709,-111,-709],[0,2380,281,716,-111,-716],[1318,1630,255,725,-113,-725],[516,1630,236,734,-113,-734],[2374,855,238,751,-115,-751],[1885,855,239,755,-116,-755],[1396,855,241,760,-118,-760],[905,855,243,762,-120,-762],[660,855,243,764,-121,-764],[1150,855,244,762,-123,-762],[1639,855,244,757,-123,-757],[2126,855,246,753,-125,-753],[0,1630,252,748,-133,-748],[254,1630,260,745,-141,-745],[754,1630,276,733,-159,-733],[1032,1630,284,726,-168,-726],[2458,1630,290,717,-176,-717],[283,2380,299,713,-185,-713],[888,2380,304,702,-191,-702],[833,4482,313,685,-204,-685],[1841,4482,319,676,-210,-676],[2162,4482,324,674,-215,-674],[2488,4482,328,674,-220,-674],[0,5171,331,674,-224,-674],[333,5171,325,674,-218,-674],[660,5171,320,674,-213,-674],[1532,4482,307,683,-200,-683],[1194,2380,288,700,-179,-700],[2194,1630,262,724,-152,-724],[0,855,256,773,-149,-773],[1566,0,254,793,-149,-793],[787,0,253,814,-149,-814],[260,0,252,838,-146,-838],[0,0,258,853,-144,-853],[514,0,271,837,-148,-838],[2266,0,305,780,-186,-780],[1484,2380,326,696,-210,-695],[0,3791,315,689,-168,-689],[1812,2380,313,693,-146,-696],[1148,4482,382,685,-144,-703],[1657,5171,270,673,-141,-703],[1929,5171,337,669,-264,-705],[2268,5171,542,669,-469,-707],[982,5171,673,674,-592,-710],[1575,1630,617,725,-514,-760],[1822,0,442,791,-338,-829],[1042,0,262,805,-153,-843],[1306,0,258,798,-148,-836],[258,855,400,770,-161,-808],[1493,3791,609,688,-189,-727],[317,3791,639,689,-201,-729],[595,3098,652,690,-212,-730],[2127,2380,659,691,-220,-731],[1249,3098,660,690,-225,-732],[1911,3098,637,690,-237,-734],[0,3098,593,691,-243,-736],[958,3791,533,689,-252,-736],[2104,3791,433,688,-258,-737],[0,4482,412,687,-259,-739],[414,4482,417,686,-259,-741]]},"worlow":{"name":"Isaiah Worlow","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1510,790,289,742,-174,-741],[995,790,273,747,-160,-746],[2529,0,243,757,-130,-757],[1136,0,229,768,-116,-768],[245,0,222,780,-116,-780],[469,0,215,779,-114,-779],[926,0,208,773,-114,-773],[1630,0,233,763,-114,-763],[0,790,254,753,-114,-753],[499,790,256,748,-114,-748],[256,790,241,752,-114,-752],[2774,0,220,756,-114,-756],[1865,0,213,763,-114,-763],[2080,0,219,763,-114,-763],[2301,0,226,761,-113,-761],[2996,0,231,755,-113,-755],[757,790,236,748,-114,-748],[1270,790,238,743,-115,-743],[1801,790,242,734,-116,-734],[2566,790,251,722,-123,-722],[1233,1545,266,715,-134,-715],[2759,1545,282,710,-143,-710],[217,2267,295,703,-149,-703],[799,2267,300,698,-151,-698],[514,2267,283,700,-130,-700],[1766,1545,269,713,-116,-713],[2819,790,268,722,-114,-722],[2297,790,267,725,-113,-725],[559,1545,265,717,-111,-717],[1501,1545,263,714,-107,-713],[2045,790,250,729,-104,-729],[3229,0,230,755,-102,-755],[686,0,238,779,-99,-779],[0,0,243,788,-97,-788],[1367,0,261,768,-100,-768],[2240,1545,306,712,-147,-713],[2496,2267,325,683,-150,-686],[2181,2267,313,684,-92,-691],[0,2973,394,675,-92,-696],[2536,2973,440,651,-93,-703],[2978,2973,239,649,-95,-708],[2168,2973,366,654,-222,-713],[1666,2973,500,660,-358,-718],[1042,2973,622,664,-483,-723],[396,2973,644,673,-514,-732],[2823,2267,568,678,-442,-737],[1730,2267,449,687,-332,-744],[1376,2267,352,692,-241,-749],[1101,2267,273,697,-166,-754],[0,2267,215,704,-114,-761],[3043,1545,212,709,-115,-765],[2548,1545,209,711,-113,-767],[2037,1545,201,713,-107,-770],[1037,1545,194,716,-102,-773],[3089,790,182,720,-93,-777],[3273,790,181,720,-92,-778],[0,1545,181,720,-94,-779],[183,1545,184,720,-98,-779],[369,1545,188,720,-104,-779],[826,1545,209,717,-129,-778]]},"slicker":{"name":"Kyle Slicker","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[0,0,231,750,-138,-750],[233,0,231,749,-138,-749],[466,0,231,748,-138,-748],[699,0,231,747,-138,-747],[1167,0,232,746,-139,-746],[932,0,233,747,-140,-747],[1401,0,235,744,-140,-744],[1638,0,235,744,-140,-744],[1875,0,236,744,-140,-744],[2113,0,236,744,-140,-744],[2594,0,238,740,-140,-740],[2351,0,241,741,-140,-741],[2834,0,241,740,-140,-740],[3077,0,241,739,-140,-739],[3320,0,243,736,-140,-737],[0,752,245,735,-140,-736],[247,752,245,733,-138,-733],[494,752,244,730,-136,-730],[740,752,240,727,-129,-727],[982,752,234,724,-121,-724],[1218,752,222,718,-107,-718],[1878,752,215,713,-100,-713],[2758,752,217,707,-100,-708],[0,1489,218,703,-100,-704],[683,1489,218,698,-100,-699],[903,1489,224,698,-99,-699],[452,1489,229,699,-95,-699],[220,1489,230,701,-94,-701],[2977,752,231,705,-92,-705],[2528,752,228,708,-90,-707],[2310,752,216,712,-87,-711],[2095,752,213,713,-85,-712],[1442,752,214,718,-80,-717],[1658,752,218,717,-81,-717],[3210,752,232,705,-83,-706],[2729,1489,269,667,-109,-668],[1120,2857,302,618,-95,-617],[1424,2857,341,616,-76,-620],[2296,2857,545,603,-67,-626],[3055,2857,427,592,-61,-629],[2843,2857,210,595,-49,-633],[1767,2857,527,611,-356,-638],[468,2857,650,624,-473,-647],[2902,2194,625,630,-453,-652],[1986,2194,420,645,-259,-665],[1754,2194,230,650,-76,-670],[0,2194,220,661,-32,-681],[2099,1489,313,670,-35,-690],[1129,1489,360,675,-39,-695],[1491,1489,378,675,-40,-693],[3000,1489,372,665,-39,-683],[667,2194,332,659,-36,-677],[1001,2194,265,659,-35,-677],[3374,1489,208,663,-35,-681],[1871,1489,226,671,-44,-690],[2414,1489,313,670,-126,-692],[222,2194,443,661,-243,-691],[1268,2194,484,653,-277,-690],[2408,2194,492,634,-272,-689],[0,2857,466,629,-241,-688]]},"carucci":{"name":"Mark Carucci","lefty":false,"stance":8,"from":0,"real":33,"n":60,"contact":40,"meta":[[334,2947,334,688,-209,-688],[0,2947,332,691,-208,-691],[2166,2224,330,697,-207,-697],[1837,2224,327,702,-205,-702],[1510,2224,325,706,-204,-706],[1187,2224,321,711,-202,-711],[867,2224,318,715,-200,-715],[267,2224,315,719,-198,-719],[1104,1493,312,724,-195,-724],[258,1493,310,728,-193,-728],[1465,750,306,732,-190,-732],[1159,750,304,734,-187,-734],[578,750,300,737,-183,-737],[278,750,298,739,-180,-739],[2286,0,296,741,-177,-741],[1991,0,293,743,-173,-743],[1699,0,290,744,-169,-744],[1131,0,287,746,-165,-746],[565,0,285,747,-161,-747],[0,0,282,748,-157,-748],[284,0,279,748,-153,-748],[852,0,277,747,-150,-747],[1420,0,277,745,-148,-744],[0,750,276,741,-147,-740],[880,750,277,737,-147,-736],[1773,750,276,732,-146,-731],[570,1493,276,727,-146,-726],[1418,1493,274,723,-146,-722],[1956,1493,271,721,-144,-720],[2229,1493,267,721,-142,-720],[0,2224,265,721,-140,-720],[1694,1493,260,723,-136,-722],[848,1493,254,726,-130,-725],[2301,750,250,729,-125,-728],[2051,750,248,730,-122,-729],[0,1493,256,729,-128,-727],[584,2224,281,716,-147,-715],[1713,3640,326,646,-147,-646],[1818,4290,323,620,-110,-624],[1672,4934,322,590,-111,-616],[1996,4934,466,581,-114,-613],[1289,4934,381,594,-110,-615],[662,4934,223,609,-104,-621],[1245,4290,285,627,-165,-630],[525,4290,419,640,-304,-637],[1985,2947,543,648,-433,-643],[1374,2947,609,649,-507,-644],[0,3640,633,648,-540,-644],[635,3640,621,648,-537,-643],[2041,3640,568,644,-488,-641],[0,4290,523,642,-439,-640],[1258,3640,453,648,-369,-647],[988,2947,384,657,-302,-658],[670,2947,316,660,-222,-672],[946,4290,297,637,-182,-681],[2143,4290,280,619,-148,-680],[1532,4290,284,621,-123,-672],[0,4934,321,619,-128,-659],[323,4934,337,614,-128,-650],[887,4934,400,601,-127,-645]]},"mcgray":{"name":"Nathan McGray","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[0,834,259,800,-123,-800],[2524,834,274,786,-137,-786],[2800,834,274,784,-136,-784],[1063,834,258,790,-122,-791],[2472,0,222,810,-86,-810],[1218,0,211,818,-76,-818],[613,0,209,826,-77,-826],[407,0,204,827,-77,-827],[1017,0,199,823,-77,-823],[2024,0,219,812,-77,-812],[2964,0,246,803,-77,-803],[519,834,264,795,-77,-795],[1323,834,275,790,-76,-790],[1600,834,276,789,-76,-789],[261,834,256,800,-76,-800],[2245,0,225,812,-76,-812],[824,0,191,824,-76,-824],[0,0,198,832,-76,-832],[200,0,205,830,-76,-830],[3212,0,225,802,-88,-802],[3377,834,264,776,-126,-776],[0,1636,298,745,-155,-745],[300,1636,322,742,-173,-742],[624,1636,336,739,-183,-739],[962,1636,330,735,-176,-735],[1294,1636,298,733,-145,-733],[3643,834,262,771,-100,-771],[3439,0,246,802,-76,-802],[1431,0,255,816,-76,-816],[2696,0,266,806,-76,-806],[785,834,276,793,-76,-793],[3076,834,299,782,-76,-782],[2217,834,305,787,-76,-787],[3687,0,306,801,-76,-801],[1688,0,334,813,-73,-814],[1878,834,337,789,-67,-792],[3066,1636,319,706,-50,-714],[2105,3091,344,669,-71,-678],[2451,3091,398,667,-2,-680],[2851,3091,476,662,-9,-675],[3618,3091,254,656,-19,-666],[3329,3091,287,660,-48,-668],[3572,2383,439,694,-188,-700],[0,3091,510,693,-259,-699],[798,3091,424,679,-182,-682],[1224,3091,303,679,-71,-680],[1813,3091,290,673,-61,-673],[1529,3091,282,674,-50,-673],[512,3091,284,680,-42,-680],[3288,2383,282,699,-17,-702],[1594,1636,411,712,-128,-719],[2007,1636,513,711,-214,-731],[2522,1636,542,708,-226,-742],[3387,1636,546,706,-210,-752],[0,2383,546,706,-210,-752],[548,2383,546,706,-210,-752],[1096,2383,546,705,-210,-751],[1644,2383,546,705,-210,-751],[2192,2383,546,705,-210,-751],[2740,2383,546,705,-210,-751]]},"boland":{"name":"Joe Boland","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1348,854,353,730,-117,-730],[1703,854,410,730,-119,-730],[2115,854,449,730,-120,-730],[2566,854,464,728,-120,-728],[3032,854,467,728,-119,-728],[3501,854,469,727,-119,-727],[0,1600,464,726,-118,-726],[466,1600,443,725,-115,-725],[911,1600,425,725,-115,-725],[1338,1600,403,725,-113,-725],[1743,1600,368,725,-113,-725],[2344,1600,337,723,-112,-723],[2683,1600,266,723,-110,-723],[2113,1600,229,725,-110,-725],[547,854,235,741,-109,-741],[2972,0,238,754,-108,-754],[1725,0,244,762,-108,-762],[1971,0,245,761,-105,-761],[2218,0,247,761,-104,-761],[2722,0,248,756,-103,-756],[3502,0,264,752,-119,-752],[0,854,274,744,-129,-745],[784,854,281,739,-136,-740],[1067,854,279,738,-136,-739],[276,854,269,742,-128,-743],[3768,0,254,750,-116,-750],[2467,0,253,759,-115,-759],[1475,0,248,779,-119,-779],[1229,0,244,790,-120,-790],[985,0,242,802,-122,-802],[741,0,242,815,-126,-815],[248,0,246,839,-128,-839],[0,0,246,852,-128,-852],[496,0,243,818,-122,-819],[3212,0,288,753,-174,-756],[1215,2328,312,673,-210,-678],[399,2328,334,677,-240,-682],[1806,2328,401,666,-160,-680],[3461,2328,552,654,-172,-678],[753,3031,226,642,-172,-678],[357,3031,394,650,-354,-689],[2512,2328,536,664,-494,-703],[735,2328,478,675,-453,-710],[1529,2328,275,672,-269,-707],[2209,2328,301,666,-261,-701],[0,3031,355,651,-252,-687],[981,3031,353,641,-283,-675],[1336,3031,413,617,-341,-653],[3050,2328,409,659,-341,-698],[0,2328,397,701,-341,-743],[2951,1600,398,710,-348,-754],[3351,1600,516,702,-464,-748],[1751,3031,697,586,-639,-632],[2450,3031,713,586,-654,-632],[3165,3031,713,586,-654,-632],[0,3684,713,586,-654,-632],[715,3684,713,586,-654,-632],[1430,3684,713,586,-654,-632],[2145,3684,713,586,-654,-632],[2860,3684,713,586,-654,-632]]},"kirkwood":{"name":"Daniel Kirkwood","lefty":true,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[587,868,209,831,-106,-831],[3119,0,207,837,-105,-837],[2148,0,207,844,-105,-844],[1520,0,207,846,-105,-846],[682,0,207,848,-106,-848],[1101,0,207,847,-106,-847],[1729,0,206,846,-105,-846],[1310,0,208,847,-105,-847],[891,0,208,848,-105,-848],[1937,0,209,845,-105,-845],[2357,0,212,843,-105,-843],[2571,0,212,839,-105,-839],[371,868,214,835,-105,-835],[798,868,214,826,-105,-826],[1014,868,215,820,-105,-820],[1541,868,228,809,-118,-809],[2072,868,259,792,-149,-792],[3362,868,320,738,-208,-738],[0,1706,350,732,-233,-732],[352,1706,372,730,-250,-730],[726,1706,389,730,-263,-730],[1117,1706,387,728,-258,-728],[1506,1706,385,726,-256,-726],[1893,1706,377,723,-241,-723],[2514,1706,374,721,-226,-721],[2890,1706,347,720,-195,-720],[3035,868,325,747,-169,-747],[2333,868,292,786,-128,-786],[1771,868,299,800,-129,-800],[1231,868,308,815,-136,-815],[3328,0,320,836,-143,-836],[2785,0,332,838,-147,-838],[0,0,337,866,-151,-862],[339,0,341,856,-157,-854],[0,868,369,836,-186,-833],[2627,868,406,783,-222,-779],[3239,1706,421,680,-237,-676],[2692,4441,294,660,-93,-665],[2988,4441,550,654,-103,-663],[444,2440,403,669,-105,-679],[2272,1706,240,722,-102,-731],[0,2440,442,673,-345,-678],[849,2440,536,666,-469,-665],[1387,2440,634,664,-556,-662],[2023,2440,671,661,-583,-657],[2696,2440,671,661,-583,-657],[0,3115,671,661,-583,-657],[673,3115,671,661,-583,-657],[1346,3115,671,661,-583,-657],[2019,3115,671,661,-583,-657],[2692,3115,671,661,-583,-657],[0,3778,671,661,-583,-657],[673,3778,671,661,-583,-657],[1346,3778,671,661,-583,-657],[2019,3778,671,661,-583,-657],[2692,3778,671,661,-583,-657],[0,4441,671,661,-583,-657],[673,4441,671,661,-583,-657],[1346,4441,671,661,-583,-657],[2019,4441,671,661,-583,-657]]},"cyoder":{"name":"Carlin Yoder","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1755,0,240,809,-107,-809],[984,0,240,812,-107,-812],[509,0,237,814,-107,-814],[748,0,234,814,-105,-814],[1226,0,260,812,-105,-812],[1997,0,276,809,-105,-809],[0,842,287,806,-103,-806],[289,842,287,806,-100,-806],[578,842,281,806,-100,-806],[861,842,258,806,-95,-806],[2275,0,236,807,-95,-807],[1121,842,234,806,-93,-806],[1357,842,236,804,-93,-804],[1595,842,237,801,-93,-801],[1834,842,240,797,-93,-797],[2076,842,242,794,-95,-794],[2320,842,244,790,-97,-790],[0,1650,247,787,-101,-787],[249,1650,251,780,-105,-780],[502,1650,248,772,-105,-772],[752,1650,246,764,-105,-764],[1579,1650,248,756,-105,-756],[1829,1650,267,746,-107,-746],[2098,1650,284,734,-107,-734],[589,2439,313,716,-107,-716],[1929,2439,320,711,-103,-711],[2290,4584,320,706,-100,-706],[2384,1650,301,723,-95,-723],[1000,1650,264,761,-95,-761],[252,0,255,830,-95,-830],[0,0,250,840,-95,-840],[1488,0,265,811,-121,-811],[1266,1650,311,759,-172,-759],[1416,5296,344,690,-210,-691],[1029,5296,385,696,-257,-701],[662,5296,365,698,-226,-705],[397,5296,263,699,-74,-711],[1762,5296,417,688,-85,-716],[1514,2439,413,712,-95,-751],[0,5296,395,706,-267,-726],[0,2439,587,718,-456,-725],[904,2439,608,716,-481,-720],[2251,2439,454,711,-333,-711],[1824,3159,454,710,-333,-710],[2280,3159,454,710,-333,-710],[0,3872,454,710,-333,-710],[456,3872,454,710,-333,-710],[912,3872,454,710,-333,-710],[1368,3872,454,710,-333,-710],[1824,3872,454,710,-333,-710],[2280,3872,456,710,-335,-710],[0,4584,456,710,-335,-710],[458,4584,456,710,-335,-710],[916,4584,456,710,-335,-710],[1374,4584,456,710,-335,-710],[1832,4584,456,710,-335,-710],[0,3159,454,711,-333,-711],[456,3159,454,711,-333,-711],[912,3159,454,711,-333,-711],[1368,3159,454,711,-333,-711]]},"hendrickson":{"name":"Steven Hendrickson","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[612,0,233,684,-147,-684],[847,0,241,684,-153,-684],[1090,0,242,684,-154,-684],[1334,0,238,684,-150,-684],[1574,0,228,684,-142,-684],[1804,0,218,684,-133,-684],[2024,0,209,684,-125,-684],[2235,0,201,684,-118,-684],[2438,0,201,684,-118,-684],[0,717,207,684,-124,-684],[209,717,218,684,-133,-684],[429,717,231,684,-143,-684],[662,717,241,684,-151,-684],[905,717,249,681,-156,-682],[1156,717,253,681,-156,-682],[1411,717,250,681,-152,-682],[1977,717,244,680,-144,-680],[0,1403,232,677,-132,-677],[234,1403,215,675,-115,-675],[451,1403,228,670,-97,-670],[681,1403,249,667,-87,-667],[1273,1403,268,664,-85,-663],[1885,1403,275,661,-82,-660],[2162,1403,281,659,-78,-657],[0,2082,283,655,-74,-653],[971,2082,283,652,-69,-650],[969,2739,287,648,-65,-646],[1258,2739,288,645,-59,-643],[1548,2739,312,642,-78,-639],[285,2082,330,653,-95,-650],[1543,1403,340,664,-108,-659],[932,1403,339,665,-114,-657],[617,2082,352,653,-116,-645],[1862,2739,353,633,-119,-625],[0,3391,358,628,-126,-619],[360,3391,371,625,-132,-618],[1337,3391,367,618,-85,-618],[305,4021,386,608,7,-618],[1499,4021,498,604,-1,-621],[2271,4021,272,601,-12,-624],[1173,4021,324,606,-51,-632],[693,4021,478,607,-199,-638],[1706,3391,520,617,-238,-643],[733,3391,335,624,-60,-640],[1070,3391,265,621,7,-632],[2228,3391,267,613,10,-621],[1999,4021,270,602,14,-609],[2217,2739,280,629,17,-636],[2223,717,289,680,20,-687],[0,0,300,715,25,-724],[302,0,308,710,34,-725],[1663,717,312,681,43,-713],[1579,2082,321,650,41,-703],[1902,2082,321,650,41,-703],[2225,2082,321,650,41,-703],[0,2739,321,650,41,-703],[323,2739,321,650,41,-703],[646,2739,321,650,41,-703],[1256,2082,321,651,41,-704],[0,4021,303,609,82,-685]]},"kpfl":{"name":"Kyle Pearson (FL)","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[3361,0,277,693,-140,-693],[960,773,282,684,-147,-684],[1469,773,282,680,-147,-680],[462,773,274,690,-137,-690],[2854,0,262,706,-123,-706],[2366,0,247,717,-108,-717],[1893,0,232,736,-90,-736],[1418,0,235,748,-91,-748],[705,0,237,767,-93,-767],[234,0,235,769,-93,-769],[0,0,232,771,-93,-771],[471,0,232,768,-93,-768],[944,0,234,764,-93,-764],[1180,0,236,752,-93,-752],[1655,0,236,740,-92,-740],[2127,0,237,730,-91,-730],[2615,0,237,711,-91,-711],[0,773,235,693,-90,-693],[0,1468,256,669,-112,-669],[487,1468,266,665,-122,-665],[996,1468,277,663,-134,-663],[1275,1468,281,662,-140,-662],[1558,1468,282,660,-143,-660],[2098,1468,274,657,-138,-657],[3118,1468,263,655,-129,-655],[1842,1468,254,659,-121,-659],[755,1468,239,665,-107,-665],[258,1468,227,669,-97,-669],[2932,773,224,676,-91,-676],[1244,773,223,682,-90,-682],[738,773,220,689,-90,-689],[237,773,223,692,-98,-692],[3118,0,241,695,-116,-694],[3543,773,271,670,-144,-670],[723,2139,299,648,-170,-648],[1024,2139,315,648,-188,-648],[404,2139,317,650,-162,-650],[3383,1468,260,653,-66,-653],[0,2139,402,652,-71,-665],[2928,1468,188,656,-82,-675],[3158,773,383,671,-277,-689],[1753,773,548,677,-431,-696],[2303,773,627,677,-499,-694],[2374,1468,552,657,-410,-678],[1341,2139,466,642,-320,-664],[1809,2139,377,621,-231,-644],[2188,2139,377,621,-231,-644],[2567,2139,377,621,-231,-644],[2946,2139,377,621,-231,-644],[3325,2139,377,621,-231,-644],[0,2793,377,621,-231,-644],[379,2793,377,621,-231,-644],[758,2793,377,621,-231,-644],[1137,2793,377,621,-231,-644],[1516,2793,377,621,-231,-644],[1895,2793,377,621,-231,-644],[2274,2793,377,621,-231,-644],[2653,2793,377,621,-231,-644],[3032,2793,377,621,-231,-644],[3411,2793,377,621,-231,-644]]},"ramirez":{"name":"Ryan Ramirez","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[3378,0,283,833,-130,-833],[3101,0,275,835,-128,-835],[2614,0,255,839,-128,-839],[2359,0,253,840,-128,-840],[1648,0,238,842,-127,-842],[1888,0,237,842,-126,-842],[1409,0,237,843,-126,-843],[937,0,236,845,-125,-845],[233,0,234,846,-123,-846],[469,0,233,846,-122,-846],[0,0,231,847,-119,-847],[704,0,231,846,-118,-846],[1175,0,232,845,-116,-845],[2127,0,230,842,-114,-842],[2871,0,228,836,-109,-836],[0,849,230,828,-109,-828],[232,849,234,820,-111,-820],[841,849,258,806,-133,-806],[1790,849,277,796,-151,-796],[310,1679,299,772,-168,-772],[933,1679,322,742,-184,-742],[1603,1679,328,730,-188,-730],[1933,1679,347,726,-183,-726],[2674,1679,349,724,-174,-724],[1257,1679,344,739,-152,-739],[611,1679,320,764,-112,-764],[0,1679,308,774,-92,-774],[2757,849,293,788,-65,-788],[2451,849,304,794,-64,-794],[1453,849,335,800,-64,-800],[1101,849,350,805,-64,-805],[468,849,371,808,-63,-808],[2069,849,380,796,-58,-795],[3052,849,379,775,-55,-775],[2282,1679,390,726,-66,-726],[1145,2455,421,694,-97,-695],[2184,2455,383,689,-59,-697],[0,3154,476,673,-17,-697],[1344,3154,657,659,-17,-699],[2003,3154,466,654,-15,-701],[1000,3154,342,665,-20,-711],[3126,2455,389,678,-76,-726],[0,2455,517,697,-235,-738],[3025,1679,617,700,-364,-738],[519,2455,624,695,-424,-723],[1568,2455,614,692,-417,-718],[2569,2455,555,680,-362,-702],[478,3154,520,673,-328,-695],[2471,3154,439,653,-256,-675],[2912,3154,412,648,-233,-670],[3326,3154,380,640,-206,-663],[0,3829,370,633,-197,-660],[372,3829,370,633,-197,-660],[744,3829,370,633,-197,-660],[1116,3829,370,633,-197,-660],[1488,3829,370,633,-197,-660],[1860,3829,371,633,-198,-660],[2233,3829,370,633,-197,-660],[2605,3829,370,633,-197,-660],[2977,3829,370,633,-197,-660]]},"cowles":{"name":"Tyler Cowles","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[233,0,218,785,-86,-785],[453,0,220,783,-87,-783],[909,0,220,781,-87,-781],[1131,0,219,780,-86,-780],[1352,0,216,780,-84,-780],[1570,0,214,780,-83,-780],[1786,0,213,780,-82,-780],[2001,0,212,780,-81,-780],[2215,0,212,779,-81,-779],[227,792,220,776,-87,-776],[449,792,230,774,-96,-774],[681,792,238,773,-103,-773],[921,792,243,768,-107,-769],[1166,792,256,763,-120,-764],[1651,792,270,759,-134,-759],[1923,792,276,756,-140,-756],[2201,792,289,748,-153,-748],[481,1573,296,741,-160,-741],[779,1573,301,735,-165,-735],[1328,1573,309,726,-173,-726],[2166,1573,313,717,-177,-717],[291,2323,318,712,-180,-712],[918,2323,320,706,-177,-706],[1555,2323,316,705,-170,-705],[611,2323,305,709,-155,-708],[0,2323,289,716,-135,-715],[1897,1573,267,723,-110,-721],[1639,1573,256,725,-99,-723],[1082,1573,244,729,-89,-727],[247,1573,232,747,-84,-745],[1424,792,225,762,-82,-760],[0,792,225,779,-79,-777],[0,0,231,790,-77,-788],[675,0,232,783,-77,-781],[0,1573,245,748,-85,-746],[1240,2323,313,706,-153,-705],[1456,3041,336,643,-138,-648],[1794,3041,341,639,-63,-660],[0,3709,578,630,-65,-670],[1928,4341,293,618,-63,-677],[580,3709,270,627,-86,-679],[547,3041,519,650,-326,-675],[1873,2323,601,668,-404,-685],[0,3041,545,666,-356,-678],[1068,3041,386,645,-202,-652],[2137,3041,256,633,-74,-639],[852,3709,239,625,-55,-631],[1093,3709,239,625,-55,-631],[1334,3709,239,625,-55,-631],[1575,3709,239,625,-55,-631],[1816,3709,239,625,-55,-631],[2057,3709,239,625,-55,-631],[0,4341,239,625,-55,-631],[241,4341,239,625,-55,-631],[482,4341,239,625,-55,-631],[723,4341,239,625,-55,-631],[964,4341,239,625,-55,-631],[1205,4341,239,625,-55,-631],[1446,4341,239,625,-55,-631],[1687,4341,239,625,-55,-631]]},"kampfer":{"name":"Joseph Kampfer","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[1401,814,249,776,-126,-776],[2152,814,259,772,-126,-772],[2639,814,266,769,-126,-769],[1892,814,258,774,-126,-775],[3554,0,245,780,-126,-781],[3318,0,234,783,-126,-784],[2822,0,237,789,-126,-790],[1945,0,239,793,-126,-794],[1212,0,242,804,-126,-804],[968,0,242,806,-126,-806],[230,0,244,808,-126,-808],[476,0,244,808,-126,-808],[722,0,244,808,-125,-808],[1456,0,243,801,-125,-801],[1701,0,242,796,-125,-796],[3061,0,255,788,-140,-788],[767,814,270,777,-159,-776],[2907,814,278,766,-170,-766],[672,1596,297,729,-198,-729],[1510,1596,299,722,-202,-722],[1811,1596,297,720,-201,-720],[2110,1596,289,720,-194,-719],[971,1596,272,727,-181,-727],[3449,814,228,764,-135,-764],[1652,814,238,776,-137,-776],[0,814,246,780,-140,-780],[511,814,254,778,-142,-777],[3187,814,260,766,-144,-765],[1245,1596,263,724,-145,-723],[2697,1596,281,712,-144,-711],[2401,1596,294,714,-142,-713],[385,1596,285,746,-140,-745],[248,814,261,779,-136,-778],[0,0,228,812,-126,-813],[2413,814,224,771,-120,-772],[3379,1596,308,692,-164,-694],[0,2346,339,685,-142,-690],[392,3033,487,673,-130,-696],[1929,3033,357,656,-128,-691],[3254,3033,224,645,-125,-687],[2288,3033,371,649,-262,-698],[1398,3033,529,661,-418,-715],[2661,3033,591,648,-486,-708],[881,3033,515,664,-429,-727],[0,3033,390,674,-312,-732],[341,2346,321,680,-251,-734],[664,2346,322,680,-252,-734],[988,2346,322,680,-252,-734],[1312,2346,323,680,-253,-734],[1637,2346,323,680,-253,-734],[1962,2346,335,679,-265,-733],[2299,2346,345,679,-275,-733],[2646,2346,379,679,-308,-733],[3027,2346,394,679,-323,-733],[3423,2346,398,679,-328,-733],[2980,1596,397,712,-329,-766],[0,1596,383,748,-316,-802],[1039,814,360,777,-295,-831],[2186,0,328,793,-267,-845],[2516,0,304,793,-244,-840]]},"kmiller":{"name":"Kyle Miller","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[0,1565,313,713,-166,-713],[1278,1565,307,704,-156,-704],[976,1565,300,709,-148,-709],[2739,798,293,714,-141,-714],[1871,798,255,744,-105,-744],[806,798,251,755,-102,-755],[2233,0,245,773,-102,-773],[1485,0,243,780,-102,-780],[503,0,240,787,-102,-787],[745,0,239,787,-102,-787],[1244,0,239,781,-102,-781],[1730,0,237,776,-101,-776],[538,798,266,760,-134,-760],[1059,798,273,755,-141,-755],[2128,798,304,724,-179,-724],[315,1565,313,713,-190,-713],[2257,1565,327,700,-209,-700],[2586,1565,332,700,-216,-700],[0,2280,339,700,-224,-700],[341,2280,341,700,-226,-700],[1914,1565,341,701,-209,-701],[684,2280,340,700,-197,-700],[1587,1565,325,704,-176,-704],[2434,798,303,720,-153,-720],[1603,798,266,745,-117,-745],[1334,798,267,755,-117,-755],[268,798,268,763,-116,-763],[0,798,266,765,-114,-765],[2480,0,266,769,-108,-769],[1969,0,262,775,-105,-775],[986,0,256,785,-106,-785],[246,0,255,791,-110,-791],[0,0,244,796,-116,-796],[2748,0,286,767,-180,-767],[630,1565,344,711,-238,-709],[1837,2280,370,643,-262,-641],[1076,3627,349,639,-234,-639],[1841,3627,320,636,-92,-639],[2163,3627,449,632,-102,-639],[2614,3627,235,631,-101,-639],[1427,3627,412,638,-318,-644],[2209,2280,528,643,-439,-646],[1026,2280,433,651,-363,-651],[1461,2280,374,650,-311,-648],[2739,2280,266,643,-212,-643],[0,2982,266,643,-212,-643],[268,2982,267,643,-212,-643],[537,2982,267,643,-212,-643],[806,2982,267,643,-212,-643],[1075,2982,267,643,-212,-643],[1344,2982,267,643,-212,-643],[1613,2982,267,643,-212,-643],[1882,2982,267,643,-212,-643],[2151,2982,267,643,-212,-643],[2420,2982,267,643,-212,-643],[2689,2982,267,643,-212,-643],[0,3627,267,643,-212,-643],[269,3627,267,643,-212,-643],[538,3627,267,643,-212,-643],[807,3627,267,643,-212,-643]]},"tlambright":{"name":"Terry Lambright","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[0,1548,280,739,-109,-739],[282,1548,277,739,-109,-739],[2360,779,258,746,-109,-746],[2113,779,245,749,-109,-749],[1383,779,227,753,-109,-753],[914,779,211,755,-109,-755],[215,779,209,761,-109,-761],[0,779,213,767,-108,-767],[2734,0,214,769,-107,-769],[2516,0,216,770,-106,-770],[2062,0,217,773,-106,-773],[1165,0,219,775,-104,-775],[1386,0,222,775,-102,-775],[1610,0,223,775,-102,-775],[1835,0,225,775,-101,-775],[468,0,228,776,-101,-776],[698,0,229,776,-102,-776],[0,0,231,777,-102,-777],[233,0,233,777,-103,-777],[929,0,234,776,-104,-776],[2281,0,233,773,-104,-773],[2950,0,231,768,-104,-768],[426,779,229,760,-104,-760],[1886,779,225,751,-103,-749],[2620,779,224,743,-102,-741],[829,1548,235,736,-101,-734],[1066,1548,246,732,-100,-730],[1583,1548,258,730,-97,-727],[1843,1548,260,730,-94,-727],[1314,1548,267,732,-92,-729],[561,1548,266,737,-87,-734],[2846,779,263,743,-83,-739],[1127,779,254,754,-76,-751],[657,779,255,756,-76,-753],[1612,779,272,752,-75,-749],[2105,1548,270,718,-70,-715],[2180,2289,329,632,-111,-629],[1851,2289,327,634,-38,-648],[0,2954,505,619,-38,-660],[2511,2289,482,620,-46,-668],[2377,1548,265,701,-49,-741],[2644,1548,370,696,-152,-739],[0,2289,571,663,-353,-712],[573,2289,642,657,-428,-711],[1217,2289,632,638,-423,-703],[507,2954,601,619,-398,-693],[1110,2954,577,591,-356,-677],[1689,2954,562,556,-334,-650],[2253,2954,549,544,-324,-637],[0,3575,538,541,-310,-634],[540,3575,533,536,-286,-632],[1075,3575,533,536,-286,-632],[1610,3575,533,536,-286,-632],[2145,3575,533,536,-286,-632],[0,4118,531,536,-284,-632],[533,4118,531,536,-284,-632],[1066,4118,531,536,-284,-632],[1599,4118,531,536,-284,-632],[2132,4118,531,536,-284,-632],[2665,4118,531,536,-284,-632]]},"baum":{"name":"Canaan Baum","lefty":true,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[2012,0,179,712,-104,-712],[2193,0,176,712,-104,-712],[2371,0,200,707,-104,-707],[2791,0,222,701,-104,-701],[806,739,251,687,-104,-687],[1844,739,274,675,-104,-675],[2120,739,295,675,-104,-675],[2417,739,307,675,-104,-675],[2726,739,316,675,-103,-675],[0,1441,316,675,-102,-675],[318,1441,302,675,-102,-675],[622,1441,291,675,-102,-675],[915,1441,269,675,-102,-675],[558,739,246,689,-102,-689],[2573,0,216,703,-102,-703],[1340,0,177,719,-102,-719],[958,0,182,731,-102,-731],[0,0,187,737,-102,-737],[189,0,193,733,-102,-733],[1142,0,196,729,-102,-729],[1796,0,214,714,-113,-714],[0,739,242,700,-138,-700],[1336,739,260,682,-152,-682],[1911,1441,274,667,-163,-667],[2457,1441,278,659,-161,-659],[1415,1441,232,670,-111,-670],[1186,1441,227,675,-103,-675],[1598,739,244,679,-102,-679],[1649,1441,260,670,-102,-670],[2187,1441,268,665,-100,-664],[1059,739,275,683,-99,-682],[1519,0,275,717,-95,-716],[384,0,283,732,-89,-732],[669,0,287,732,-85,-734],[244,739,312,690,-108,-693],[1817,2755,367,610,-163,-612],[1183,2755,302,612,-69,-617],[2186,2755,392,601,-48,-615],[0,3392,522,579,-55,-605],[2072,3392,344,566,-66,-598],[2418,3392,319,552,-116,-598],[524,3392,520,579,-318,-627],[1515,3392,555,575,-351,-622],[1046,3392,467,579,-274,-622],[2580,2755,344,595,-176,-630],[1487,2755,328,611,-204,-643],[900,2755,281,613,-216,-645],[618,2755,280,617,-224,-648],[336,2755,280,625,-231,-657],[2737,1441,291,635,-241,-667],[0,2118,296,635,-247,-667],[298,2118,315,635,-266,-667],[615,2118,335,635,-286,-667],[952,2118,335,635,-286,-667],[1289,2118,335,635,-286,-667],[1626,2118,335,635,-286,-667],[1963,2118,334,635,-285,-667],[2299,2118,334,635,-285,-667],[2635,2118,334,635,-285,-667],[0,2755,334,635,-285,-667]]},"hathaway":{"name":"Jake Hathaway","lefty":true,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[934,1602,369,749,-263,-749],[662,2373,368,748,-262,-748],[1305,1602,365,749,-260,-749],[1672,1602,364,749,-259,-749],[2038,1602,354,749,-249,-749],[2394,1602,347,749,-242,-749],[0,2373,338,749,-233,-749],[1032,2373,333,748,-228,-748],[340,2373,320,749,-217,-749],[296,1602,305,761,-202,-761],[0,1602,294,769,-191,-769],[2500,806,282,778,-179,-778],[2225,806,273,782,-168,-782],[722,806,263,787,-158,-787],[0,806,248,794,-141,-794],[2302,0,240,797,-132,-797],[1837,0,228,799,-120,-799],[1378,0,224,801,-114,-801],[1154,0,222,802,-112,-802],[0,0,226,804,-114,-804],[228,0,228,804,-116,-804],[458,0,229,804,-117,-804],[689,0,230,803,-118,-803],[921,0,231,803,-119,-803],[1604,0,231,801,-119,-801],[2067,0,233,798,-121,-798],[2544,0,234,796,-121,-796],[250,806,234,793,-121,-793],[486,806,234,789,-121,-789],[1476,806,233,784,-119,-784],[1711,806,233,784,-118,-784],[1242,806,232,786,-117,-785],[987,806,253,787,-134,-786],[1946,806,277,783,-151,-782],[603,1602,329,750,-183,-750],[1518,3838,344,703,-184,-703],[1864,3838,327,698,-128,-701],[2573,3838,297,689,-114,-703],[1214,4551,429,671,-109,-706],[2638,4551,230,659,-104,-707],[2227,4551,409,663,-282,-711],[1645,4551,580,668,-455,-718],[582,4551,630,678,-511,-728],[0,4551,580,684,-465,-735],[2193,3838,378,697,-277,-747],[1220,3838,296,704,-200,-752],[971,3838,247,707,-156,-753],[704,3838,265,709,-145,-754],[1814,3124,356,711,-154,-754],[2172,3124,447,711,-166,-754],[2260,2373,482,712,-173,-753],[1367,2373,493,713,-176,-753],[0,3124,487,712,-180,-753],[489,3124,457,712,-183,-753],[0,3838,390,711,-183,-752],[392,3838,310,711,-183,-752],[948,3124,284,712,-183,-753],[1234,3124,287,712,-184,-753],[1523,3124,289,712,-184,-753],[1862,2373,396,713,-288,-753]]},"castillo":{"name":"Orlando Castillo","lefty":false,"stance":8,"from":0,"real":31,"n":60,"contact":38,"meta":[[2842,0,238,789,-115,-789],[2364,0,237,808,-114,-808],[1888,0,237,814,-115,-814],[1650,0,236,818,-115,-818],[1175,0,235,823,-115,-823],[940,0,233,825,-115,-825],[469,0,233,827,-115,-827],[0,0,232,828,-114,-828],[234,0,233,828,-114,-828],[704,0,234,827,-114,-827],[1412,0,236,822,-114,-822],[2127,0,235,812,-112,-812],[2603,0,237,801,-112,-801],[3082,0,244,789,-119,-789],[270,830,269,776,-144,-776],[1066,830,292,758,-167,-758],[2393,830,313,733,-190,-733],[2708,830,328,729,-206,-729],[3038,830,337,727,-217,-727],[0,1610,343,727,-225,-727],[345,1610,348,725,-232,-725],[981,1610,360,722,-239,-722],[1343,1610,363,719,-238,-719],[1708,1610,362,715,-234,-715],[2370,1610,358,711,-224,-711],[3027,1610,343,706,-207,-706],[2730,1610,295,709,-146,-709],[1878,830,247,745,-93,-745],[808,830,256,760,-90,-760],[1360,830,261,755,-88,-755],[2127,830,264,737,-85,-737],[2072,1610,296,714,-83,-714],[695,1610,284,725,-83,-725],[1623,830,253,748,-83,-748],[541,830,265,769,-83,-770],[0,830,268,778,-81,-780],[1940,3716,320,655,-120,-657],[554,3716,342,659,-68,-663],[898,3716,483,658,-38,-671],[1383,3716,555,657,-35,-679],[2262,3716,403,653,-39,-683],[0,2339,387,691,-205,-720],[2732,3032,570,664,-385,-691],[2052,3032,678,668,-493,-695],[795,3032,710,675,-526,-698],[231,3032,562,681,-384,-703],[1002,2339,381,689,-215,-705],[389,2339,310,690,-147,-704],[1385,2339,259,687,-97,-701],[1646,2339,249,687,-56,-700],[2135,2339,273,685,-56,-698],[3123,2339,264,684,-51,-698],[0,3032,229,682,-42,-698],[2410,2339,219,685,-44,-703],[1897,2339,236,686,-54,-707],[701,2339,299,690,-108,-713],[2631,2339,490,685,-284,-722],[1507,3032,543,673,-325,-727],[0,3716,552,663,-320,-731],[2667,3716,527,648,-287,-733]]},"sterry":{"name":"Zachary Sterry","lefty":true,"stance":8,"from":0,"real":31,"n":60,"contact":39,"meta":[[2229,0,301,929,-182,-929],[1400,0,293,936,-174,-936],[264,0,287,938,-168,-938],[553,0,314,938,-195,-938],[3083,0,304,918,-186,-916],[0,942,314,904,-196,-902],[882,942,328,884,-212,-882],[1503,942,338,869,-224,-867],[2145,942,350,850,-238,-848],[2796,942,377,809,-263,-809],[0,1848,385,791,-270,-791],[750,1848,393,781,-277,-781],[1145,1848,398,780,-280,-780],[1545,1848,403,778,-282,-778],[1950,1848,404,776,-281,-776],[2356,1848,406,773,-281,-773],[2764,1848,406,773,-280,-771],[3172,1848,406,770,-278,-768],[0,2641,404,768,-276,-766],[406,2641,396,766,-268,-764],[804,2641,386,766,-258,-764],[1538,2641,377,762,-249,-762],[387,1848,361,782,-233,-782],[3175,942,347,805,-219,-805],[2497,942,297,847,-173,-847],[1212,942,289,870,-170,-870],[598,942,282,891,-171,-889],[3389,0,277,908,-173,-906],[2809,0,272,920,-177,-916],[1960,0,267,930,-182,-926],[1695,0,263,935,-183,-931],[1137,0,261,937,-185,-933],[0,0,262,940,-189,-936],[869,0,266,938,-195,-934],[2532,0,275,927,-204,-923],[316,942,280,904,-209,-900],[1843,942,300,863,-229,-861],[1192,2641,344,763,-273,-762],[1613,4150,358,718,-249,-721],[2513,4150,558,706,-238,-723],[3073,4150,354,704,-247,-725],[1917,2641,288,741,-287,-766],[1973,4150,538,716,-542,-740],[968,4150,643,721,-654,-743],[328,4150,638,736,-644,-754],[2207,2641,514,739,-515,-756],[2723,2641,327,737,-323,-752],[3052,2641,327,737,-323,-752],[0,3411,327,737,-323,-752],[329,3411,327,737,-323,-752],[658,3411,327,737,-323,-752],[987,3411,327,737,-323,-752],[1316,3411,327,737,-323,-752],[1645,3411,327,737,-323,-752],[1974,3411,326,737,-323,-752],[2302,3411,326,737,-323,-752],[2630,3411,326,737,-323,-752],[2958,3411,326,737,-323,-752],[3286,3411,326,737,-323,-752],[0,4150,326,737,-323,-752]]},"olivera":{"name":"Orlando Olivera","lefty":false,"stance":7,"from":0,"real":22,"n":53,"contact":28,"meta":[[1790,0,216,787,-79,-787],[2256,0,218,785,-81,-785],[2476,0,217,784,-81,-784],[2695,0,217,780,-81,-780],[2914,0,217,777,-81,-777],[3133,0,216,774,-81,-774],[260,807,217,772,-81,-772],[479,807,217,770,-81,-770],[698,807,220,765,-83,-763],[1176,807,226,761,-85,-759],[1404,807,230,756,-85,-756],[1890,807,236,750,-87,-750],[2128,807,240,745,-87,-745],[2370,807,248,743,-89,-743],[1636,807,252,753,-89,-753],[920,807,254,763,-89,-763],[0,807,258,773,-89,-773],[1530,0,258,788,-89,-788],[1026,0,258,801,-87,-801],[256,0,258,804,-87,-804],[516,0,256,804,-85,-804],[0,0,254,805,-83,-805],[774,0,250,804,-79,-804],[1286,0,242,801,-71,-801],[2008,0,246,787,-73,-787],[2620,807,278,737,-100,-737],[0,2242,335,646,-162,-646],[1440,2242,315,640,-123,-638],[2986,2890,441,595,-67,-632],[3161,807,291,686,-61,-722],[2900,807,259,735,-123,-749],[0,1582,512,658,-376,-671],[780,1582,635,651,-499,-664],[301,2890,541,630,-405,-642],[2853,2242,358,636,-222,-646],[2540,2242,311,638,-191,-648],[1757,2242,274,640,-177,-650],[857,2242,308,642,-218,-652],[2404,1582,370,647,-234,-658],[1965,2890,356,628,-236,-662],[0,2890,299,632,-236,-666],[1167,2242,271,642,-230,-668],[514,1582,264,654,-224,-671],[2776,1582,393,647,-357,-681],[1417,1582,474,648,-436,-687],[1893,1582,509,648,-470,-695],[337,2242,518,645,-477,-701],[2033,2242,505,640,-462,-707],[844,2890,420,629,-363,-715],[1266,2890,374,629,-307,-715],[1642,2890,321,629,-246,-715],[2323,2890,329,627,-240,-713],[2654,2890,330,625,-228,-711]]},"ussery":{"name":"Adam Ussery","lefty":false,"stance":18,"from":0,"real":28,"n":50,"contact":34,"meta":[[1916,772,293,712,-178,-713],[760,772,278,729,-160,-730],[1740,0,240,760,-120,-761],[992,0,244,765,-120,-766],[496,0,244,766,-120,-767],[0,0,246,770,-120,-770],[248,0,246,770,-120,-770],[742,0,248,766,-120,-765],[1238,0,248,763,-118,-763],[1488,0,250,761,-118,-760],[1982,0,250,755,-118,-754],[2234,0,252,749,-118,-748],[0,772,252,745,-116,-744],[254,772,250,739,-114,-738],[506,772,252,733,-114,-732],[1040,772,252,725,-112,-724],[1664,772,250,716,-110,-715],[2211,772,252,708,-110,-707],[2465,772,251,702,-108,-701],[0,1519,250,693,-106,-692],[252,1519,248,682,-103,-681],[502,1519,248,676,-101,-675],[704,2214,250,654,-93,-653],[431,2214,271,656,-89,-655],[2279,1519,288,660,-83,-659],[1976,1519,301,665,-78,-664],[1171,1519,350,669,-114,-668],[752,1519,417,674,-175,-673],[1523,1519,451,669,-215,-668],[956,2214,477,653,-241,-652],[1201,2874,477,635,-243,-634],[2200,2874,464,631,-228,-632],[279,2874,369,638,-133,-645],[275,3518,316,629,-64,-659],[1680,2874,518,633,-72,-663],[650,2874,549,636,-81,-668],[2228,2214,406,647,-89,-679],[1294,772,368,720,-163,-752],[0,2214,429,658,-257,-690],[1435,2214,469,652,-298,-684],[1906,2214,320,648,-149,-678],[0,2874,277,642,-105,-672],[0,3518,273,631,-101,-661],[593,3518,271,623,-95,-653],[866,3518,261,613,-81,-645],[1404,3518,265,597,-81,-639],[1129,3518,273,599,-81,-660],[1671,3518,294,558,-81,-654],[1967,3518,305,526,-79,-634],[2274,3518,338,499,-75,-616]]},"dyoder":{"name":"David Yoder","lefty":false,"stance":7,"from":0,"real":27,"n":50,"contact":33,"meta":[[2022,0,280,764,-150,-764],[1086,0,277,766,-147,-766],[540,0,274,768,-144,-768],[0,0,268,772,-138,-772],[270,0,268,770,-138,-770],[816,0,268,768,-138,-768],[1365,0,266,766,-138,-766],[2304,0,266,764,-138,-764],[2923,0,272,756,-144,-756],[0,774,273,752,-147,-752],[617,774,274,748,-150,-748],[893,774,276,745,-152,-745],[1171,774,276,743,-154,-743],[1449,774,277,738,-157,-738],[2063,774,278,734,-160,-734],[2776,774,280,729,-164,-729],[3058,774,281,727,-167,-725],[338,1528,285,723,-171,-721],[963,1528,294,721,-172,-719],[1259,1528,309,720,-173,-718],[1570,1528,315,719,-174,-717],[1887,1528,321,719,-174,-717],[2210,1528,325,719,-174,-717],[2537,1528,332,719,-175,-717],[625,1528,336,722,-173,-722],[0,1528,336,727,-171,-727],[1728,774,333,738,-165,-738],[275,774,340,750,-158,-750],[2572,0,349,760,-155,-760],[1633,0,387,766,-185,-766],[2343,774,431,730,-229,-730],[2871,1528,460,649,-258,-651],[0,2257,367,643,-165,-651],[744,2257,281,630,-71,-651],[369,2257,373,634,-85,-682],[1027,2257,262,629,-90,-685],[774,2902,403,598,-258,-658],[0,2902,499,608,-391,-666],[2623,2257,522,618,-435,-674],[1291,2257,403,628,-330,-682],[1696,2257,331,628,-265,-682],[2029,2257,306,626,-248,-682],[2337,2257,284,620,-234,-678],[501,2902,271,606,-230,-670],[1179,2902,269,573,-232,-651],[1925,2902,276,554,-234,-643],[2551,2902,280,542,-234,-635],[2833,2902,290,542,-234,-635],[2203,2902,346,544,-232,-639],[1450,2902,473,556,-299,-656]]},"bpearson":{"name":"Billy Pearson","lefty":false,"stance":2,"from":2,"real":23,"n":52,"contact":27,"meta":[[1391,801,364,726,-178,-723],[1106,1544,368,717,-182,-714],[1476,1544,372,717,-184,-714],[1850,1544,370,714,-182,-712],[2222,1544,357,712,-169,-710],[2123,801,349,722,-159,-720],[1800,0,297,768,-107,-766],[1215,0,297,790,-107,-788],[286,0,293,798,-107,-796],[0,0,284,799,-107,-797],[1514,0,284,782,-107,-781],[2099,0,303,765,-104,-763],[2581,1544,395,710,-102,-709],[1140,2265,434,681,-102,-680],[1576,2265,447,679,-100,-678],[2025,2265,474,676,-98,-675],[2501,2265,469,675,-95,-673],[0,2976,460,673,-93,-671],[462,2976,404,671,-86,-669],[766,2265,372,701,-86,-699],[2404,0,280,752,-80,-750],[995,0,218,792,-75,-790],[581,0,412,797,-77,-796],[359,801,306,736,-167,-736],[1149,2976,549,665,-193,-667],[0,3651,518,638,-147,-637],[2240,2976,449,640,-80,-638],[1072,3651,489,615,-97,-640],[544,4892,565,579,-135,-642],[2486,4892,399,574,-157,-645],[1111,4892,302,578,-167,-650],[2011,4291,423,586,-289,-660],[833,4291,534,592,-404,-664],[1563,3651,554,615,-431,-669],[520,3651,550,622,-431,-670],[1700,2976,538,661,-431,-711],[0,2265,453,709,-364,-759],[455,2265,309,704,-242,-754],[868,2976,279,667,-216,-716],[2119,3651,238,606,-178,-656],[2359,3651,295,605,-161,-655],[2656,3651,373,601,-183,-653],[0,4291,405,599,-192,-653],[407,4291,424,593,-196,-651],[1369,4291,421,588,-188,-651],[2436,4291,406,583,-178,-651],[2100,4892,384,575,-169,-651],[1740,4892,358,576,-167,-653],[1415,4892,323,578,-169,-656],[0,4892,288,581,-172,-658],[290,4892,252,580,-178,-658],[1792,4291,217,588,-184,-656],[2686,0,355,746,-169,-743],[0,801,357,741,-171,-738],[667,801,359,736,-173,-733],[1028,801,361,731,-175,-728],[1757,801,364,726,-178,-723],[2474,801,364,721,-178,-718],[0,1544,365,719,-179,-716],[367,1544,367,719,-181,-716],[736,1544,368,719,-182,-716]]},"ccampbell":{"name":"Cole Campbell","lefty":false,"stance":16,"from":16,"real":36,"n":66,"contact":40,"meta":[[0,0,334,766,-65,-763],[336,0,334,766,-65,-763],[672,0,318,774,-65,-771],[992,0,308,782,-65,-779],[1302,0,283,787,-65,-784],[1587,0,237,806,-62,-803],[1826,0,237,809,-62,-806],[2065,0,238,811,-62,-808],[2305,0,244,811,-60,-808],[2551,0,242,811,-58,-808],[2795,0,246,806,-57,-803],[0,813,267,790,-76,-787],[269,813,286,782,-97,-779],[557,813,305,769,-116,-766],[864,813,324,750,-140,-747],[1190,813,327,747,-143,-744],[1519,813,329,747,-148,-744],[1850,813,317,744,-139,-741],[2169,813,307,750,-129,-747],[2478,813,292,763,-116,-760],[2772,813,238,787,-68,-784],[0,1605,227,795,-57,-792],[229,1605,220,809,-58,-806],[451,1605,226,798,-60,-795],[679,1605,239,766,-61,-763],[920,1605,280,731,-62,-728],[1202,1605,315,720,-62,-717],[1519,1605,323,718,-62,-715],[1844,1605,326,712,-62,-709],[2172,1605,303,720,-60,-717],[2477,1605,300,723,-60,-720],[2779,1605,281,777,-57,-774],[0,2416,278,819,-57,-816],[280,2416,281,814,-57,-811],[563,2416,283,777,-54,-774],[848,2416,284,691,-49,-688],[1134,2416,308,656,-73,-653],[1444,2416,278,651,-46,-648],[1724,2416,335,648,-68,-648],[2061,2416,302,643,-6,-648],[2365,2416,458,619,-12,-648],[2825,2416,284,615,-9,-650],[0,3237,286,613,-9,-648],[288,3237,301,615,-45,-650],[591,3237,522,623,-261,-658],[1115,3237,595,629,-336,-661],[1712,3237,682,640,-434,-669],[2396,3237,653,658,-427,-682],[0,3897,616,664,-395,-688],[618,3897,548,671,-338,-693],[1168,3897,355,680,-164,-701],[1525,3897,350,680,-159,-701],[1877,3897,334,683,-145,-704],[2213,3897,305,690,-121,-709],[2520,3897,294,690,-113,-709],[2816,3897,278,693,-100,-712],[0,4592,262,698,-84,-717],[264,4592,257,701,-79,-720],[523,4592,251,703,-73,-722],[776,4592,246,704,-65,-723],[1024,4592,241,704,-60,-723],[1267,4592,254,704,-70,-723],[1523,4592,326,704,-140,-723],[1851,4592,356,704,-167,-723],[2209,4592,375,704,-183,-723],[2586,4592,364,705,-170,-725]]},"tavarez":{"name":"Misael Tavarez","lefty":false,"stance":8,"from":8,"real":29,"n":80,"contact":33,"meta":[[0,0,253,890,-100,-887],[255,0,250,890,-98,-887],[507,0,250,887,-97,-884],[759,0,249,887,-96,-884],[1010,0,248,885,-95,-882],[1260,0,245,879,-95,-876],[1507,0,244,877,-94,-874],[1753,0,242,874,-93,-871],[1997,0,245,867,-100,-864],[2244,0,245,865,-100,-862],[2491,0,250,860,-105,-857],[2743,0,250,857,-105,-854],[2995,0,247,855,-102,-852],[0,892,243,857,-98,-854],[245,892,233,860,-90,-857],[480,892,233,862,-90,-859],[715,892,230,865,-90,-862],[947,892,228,870,-90,-867],[1177,892,228,872,-90,-869],[1407,892,225,875,-90,-872],[1634,892,220,877,-90,-874],[1856,892,220,877,-90,-874],[2078,892,220,880,-92,-877],[2300,892,223,880,-95,-877],[2525,892,225,882,-97,-879],[2752,892,225,882,-97,-879],[2979,892,220,862,-90,-859],[0,1776,223,862,-90,-859],[225,1776,228,834,-90,-831],[455,1776,315,753,-160,-752],[772,1776,333,743,-170,-742],[1107,1776,350,740,-145,-742],[1459,1776,370,730,-92,-742],[1831,1776,523,720,-95,-742],[2356,1776,363,713,-98,-742],[2721,1776,222,712,-99,-744],[2945,1776,285,715,-162,-747],[0,2640,285,715,-167,-747],[287,2640,445,752,-337,-787],[734,2640,423,765,-315,-802],[1159,2640,335,778,-235,-817],[1496,2640,305,782,-210,-822],[1803,2640,297,760,-202,-799],[2102,2640,318,715,-175,-754],[2422,2640,380,720,-152,-757],[2804,2640,410,722,-165,-759],[0,3424,470,725,-202,-762],[472,3424,514,732,-242,-769],[988,3424,479,734,-255,-771],[1469,3424,498,740,-253,-774],[1969,3424,388,744,-210,-779],[2359,3424,352,744,-197,-779],[2713,3424,260,747,-167,-784],[2975,3424,253,747,-165,-784],[0,4173,250,747,-165,-784],[252,4173,316,745,-243,-784],[570,4173,392,745,-327,-784],[964,4173,417,745,-355,-784],[1383,4173,463,745,-405,-784],[1848,4173,483,742,-435,-784],[2333,4173,490,743,-447,-784],[0,4922,497,745,-462,-787],[499,4922,510,747,-467,-787],[1011,4922,520,744,-472,-787],[1533,4922,535,748,-482,-789],[2070,4922,540,756,-480,-789],[2612,4922,547,759,-482,-789],[0,5683,547,765,-477,-792],[549,5683,548,770,-472,-792],[1099,5683,545,772,-467,-792],[1646,5683,535,775,-457,-792],[2183,5683,515,778,-442,-792],[2700,5683,502,778,-432,-792],[0,6463,490,778,-422,-792],[492,6463,458,780,-398,-792],[952,6463,447,780,-390,-792],[1401,6463,430,780,-377,-792],[1833,6463,377,780,-337,-792],[2212,6463,377,780,-337,-792],[2591,6463,323,780,-295,-792]]},"tucker":{"name":"Monty Tucker","lefty":false,"stance":68,"from":70,"real":72,"n":99,"contact":78,"meta":[[0,0,325,794,-172,-789],[327,0,330,794,-177,-789],[659,0,327,794,-177,-789],[988,0,327,794,-180,-789],[988,0,327,794,-180,-789],[988,0,327,794,-180,-789],[1981,0,320,794,-172,-789],[2303,0,317,794,-170,-789],[2622,0,303,809,-156,-804],[2927,0,297,832,-147,-827],[3226,0,289,848,-139,-842],[3517,0,291,850,-142,-845],[3810,0,284,865,-131,-860],[0,867,286,871,-134,-865],[288,867,294,865,-139,-860],[584,867,297,862,-142,-856],[883,867,304,853,-149,-848],[1189,867,308,850,-149,-845],[1499,867,314,830,-157,-825],[1815,867,327,819,-165,-814],[2144,867,327,809,-167,-804],[2473,867,334,804,-172,-799],[2809,867,340,796,-175,-791],[3151,867,340,796,-175,-791],[3493,867,350,794,-183,-789],[0,1740,345,794,-180,-789],[347,1740,345,794,-180,-789],[694,1740,345,793,-180,-787],[1041,1740,343,794,-177,-789],[1386,1740,343,793,-177,-787],[1731,1740,340,804,-172,-799],[2073,1740,330,814,-167,-809],[2405,1740,327,827,-162,-822],[2734,1740,318,844,-157,-837],[3054,1740,308,851,-146,-845],[3364,1740,304,851,-142,-845],[3670,1740,283,882,-121,-876],[0,2624,267,897,-103,-891],[269,2624,253,905,-88,-899],[524,2624,258,915,-91,-909],[784,2624,261,928,-91,-922],[1047,2624,261,926,-91,-919],[1310,2624,261,931,-91,-924],[1573,2624,261,928,-91,-922],[1836,2624,262,931,-92,-924],[2100,2624,263,931,-93,-924],[2365,2624,263,931,-93,-924],[2630,2624,263,931,-93,-924],[2895,2624,261,928,-93,-922],[3158,2624,257,926,-92,-919],[3417,2624,257,923,-93,-917],[3676,2624,258,920,-93,-914],[0,3557,253,915,-93,-909],[255,3557,253,918,-93,-911],[510,3557,251,910,-93,-904],[763,3557,251,908,-93,-901],[1016,3557,248,905,-93,-899],[1266,3557,245,902,-92,-896],[1513,3557,240,901,-91,-896],[1755,3557,243,899,-93,-894],[2000,3557,243,899,-93,-894],[2245,3557,245,896,-93,-891],[2492,3557,245,896,-91,-891],[2739,3557,247,896,-89,-891],[2988,3557,245,896,-88,-891],[3235,3557,248,896,-91,-891],[3485,3557,244,896,-87,-891],[3731,3557,242,892,-87,-888],[0,4477,240,891,-83,-886],[242,4477,238,886,-80,-881],[482,4477,245,883,-80,-878],[729,4477,245,878,-80,-873],[976,4477,245,853,-75,-848],[1223,4477,266,822,-88,-818],[1491,4477,320,777,-134,-773],[1813,4477,327,735,-144,-761],[2142,4477,327,735,-144,-761],[2471,4477,487,665,-85,-753],[2960,4477,487,665,-85,-753],[3449,4477,487,665,-85,-753],[0,5370,446,629,-258,-755],[448,5370,446,629,-258,-755],[896,5370,570,628,-382,-761],[1468,5370,570,626,-382,-761],[2040,5370,640,662,-460,-802],[2682,5370,629,711,-456,-848],[3313,5370,562,740,-400,-873],[0,6112,461,726,-309,-860],[463,6112,325,699,-185,-833],[790,6112,325,702,-185,-835],[1117,6112,217,661,-96,-781],[1336,6112,194,667,-78,-781],[1532,6112,280,672,-96,-784],[1814,6112,357,675,-116,-787],[2173,6112,404,679,-134,-791],[2579,6112,407,679,-134,-791],[2988,6112,465,685,-157,-796],[3455,6112,473,692,-162,-802],[0,6840,460,694,-167,-804]]}};   /* DW 2026-11-30: Juno players' Runway swings */ { const BX={herren:[0.5,0], collins:[1.0,0], rscott:[1.0,0], walsh:[1.0,0.75], honeycutt:[2.5,0], macenko:[0,-0.65,1.23], helmer:[0.25,-1.0,1.16], anninos:[1.5,0], streets:[1.5,0], tucker:[1.5,0], seise:[1.5,0], martel:[1.5,0], cardwell:[1.5+5/12,-3/12], chabut:[1.5,-5/12], fyffe:[1.5+3/12,-3/12], hartling:[1.5+4/12,-3/12], pena:[1.5+4/12,-3/12], popatak:[1.5+3/12,-3/12], ramos:[1.5+1/12,-3/12], robinson:[1.5+1/12,-3/12], scoggins:[1.5,-3/12], carter:[1.5,-6/12], day:[1.5,-3/12], greinert:[1.5,-3/12], kashner:[1.5,-3/12], lindsay:[1.5,-5/12], marable:[1.5,-3/12], ottrando:[1.5,-4/12], zachmann:[1.5,-3/12], alston:[1.5,-3/12], cheatham:[1.5,-3/12], weseloh:[1.5,-3/12], levesque:[1.5,0], mueller:[1.5,-3/12], kaminski:[1.5,-3/12], churchill:[1.5,-5/12], fisk:[1.5,-3/12], worlow:[1.5,-3/12], slicker:[1.5,-3/12], carucci:[1.5,-3/12], mcgray:[1.5,-3/12], boland:[1.5,-5/12], kirkwood:[1.5,-3/12], cyoder:[1.5,-3/12], hendrickson:[1.5,0], kpfl:[1.5,0], ramirez:[1.5,4/12], cowles:[1.5,0], kampfer:[1.5,0], kmiller:[1.5,0], tlambright:[1.5,0], baum:[1.5,0], vanderhoof:[1.5,0], hathaway:[1.5,0], castillo:[1.5,-3/12], sterry:[1.5,-3/12], olivera:[1.5,0], ussery:[1.5,0], dyoder:[1.5,0]}; for(const k in BX) if(window.__RW[k]){ window.__RW[k].back=BX[k][0]; window.__RW[k].side=BX[k][1]; if(BX[k][2]) window.__RW[k].size=BX[k][2]; /* sizeplate 2026-12-11 */ } }   if(window.__RW.collins) window.__RW.collins.side=-2/12;   /* collins2in 2026-12-07 */   /* DW 2026-12-01: where each one stands in the box: feet back toward the catcher, and away from the plate (Walsh) */
const SPR = {   // swing timing per player: stance waggle frames, leg-lift start, swing start, frames
  walsh:{ stance:5, from:5, real:37, n:84, fps:30, sfps:12, load:200, contact:43 },
  fcw:{ stance:14, from:14, real:28, n:84, fps:30, sfps:12, load:200, contact:34 },
  rainer:{ stance:15, from:15, real:32, n:82, fps:30, sfps:12, load:200, contact:38 },
  greg:{ stance:27, from:27, real:38, n:70, fps:30, sfps:12, load:200, contact:44 },
  farmer:{ stance:10, from:10, real:28, n:80, fps:30, sfps:12, load:200, contact:34 },
  guillen:{ stance:7, from:7, real:18, n:84, fps:30, sfps:12, load:200, contact:24 },
  harris:{ stance:9, from:9, real:28, n:84, fps:30, sfps:12, load:200, contact:34 },
  herren:{ stance:18, from:18, real:32, n:84, fps:30, sfps:12, load:200, contact:38 },
  jwilliams:{ stance:9, from:9, real:22, n:84, fps:30, sfps:12, load:200, contact:28 },
  valencia:{ stance:8, from:8, real:30, n:84, fps:30, sfps:12, load:200, contact:36 },
  nevoso:{ stance:10, from:10, real:27, n:84, fps:30, sfps:12, load:200, contact:33 },
  jerry:{ stance:30, from:30, real:40, n:87, fps:30, sfps:12, load:200, contact:53 },   /* DW 2026-12-17: Jerry's new swing (head toward the pitcher) */
  honeycutt:{ stance:50, from:50, real:58, n:87, fps:30, sfps:12, load:200, contact:64 },
  collins:{ stance:48, from:48, real:61, n:90, fps:30, sfps:12, load:200, contact:67 },
  rscott:{ stance:23, from:23, real:50, n:79, fps:30, sfps:12, load:200, contact:56 },
  dickens:{ stance:34, from:34, real:56, n:85, fps:30, sfps:12, load:200, contact:62 },
  anninos:{ stance:39, from:39, real:60, n:89, fps:30, sfps:12, load:200, contact:66 },
  streets:{ stance:32, from:32, real:51, n:80, fps:30, sfps:12, load:200, contact:57 },
  branch:{ stance:31, from:31, real:47, n:76, fps:30, sfps:12, load:200, contact:53 },
  wolf:{ stance:20, from:20, real:38, n:79, fps:40, sfps:30, load:200, contact:45 },   /* DW 2026-12-17: Wolf's new swing; stance at real speed, swing sped up evenly */
  campbell:{ stance:44, from:44, real:60, n:89, fps:30, sfps:12, load:200, contact:66 },
  vanderhoof:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:40, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Jarred Vanderhoof #27 Dan Smith (DW 2026-12-24), Easton Hype Fire */
  riley:{ stance:35, from:35, real:45, n:74, fps:30, sfps:12, load:200, contact:51 },
  dawe:{ stance:35, from:35, real:52, n:81, fps:30, sfps:12, load:200, contact:58 },
  ffry:{ stance:32, from:32, real:50, n:79, fps:30, sfps:12, load:200, contact:56 },
  bennett:{ stance:43, from:43, real:59, n:88, fps:30, sfps:12, load:200, contact:65 },
  arlis:{ stance:60, from:60, real:73, n:98, fps:30, sfps:12, load:200, contact:79 },
  storey:{ stance:44, from:44, real:57, n:86, fps:30, sfps:12, load:200, contact:63 },
  acevedo:{ stance:29, from:29, real:55, n:84, fps:30, sfps:12, load:200, contact:61 },
  jfry:{ stance:38, from:38, real:53, n:82, fps:30, sfps:12, load:200, contact:59 },
  harvey:{ stance:56, from:56, real:72, n:99, fps:30, sfps:12, load:200, contact:78 },
  ervine:{ stance:22, from:22, real:45, n:74, fps:30, sfps:12, load:200, contact:51 },
  jmiller:{ stance:27, from:27, real:39, n:68, fps:30, sfps:12, load:200, contact:45 },
  yoder:{ stance:39, from:39, real:57, n:86, fps:30, sfps:12, load:200, contact:63 },
  capparelli:{ stance:22, from:22, real:34, n:63, fps:30, sfps:12, load:200, contact:40 },
  radich:{ stance:31, from:31, real:42, n:64, fps:30, sfps:12, load:200, contact:48 },   /* DW 2026-12-21: new swing from the Texas game, with his Axe bat */
  erickson:{ stance:17, from:17, real:32, n:61, fps:30, sfps:12, load:200, contact:38 },
  abrigo:{ stance:31, from:31, real:46, n:75, fps:30, sfps:12, load:200, contact:52 },
  marshburn:{ stance:30, from:30, real:42, n:71, fps:30, sfps:12, load:200, contact:48 },
  center:{ stance:45, from:45, real:66, n:90, fps:30, sfps:12, load:200, contact:72 },
  matusik:{ stance:53, from:53, real:66, n:90, fps:30, sfps:12, load:200, contact:72 },
  mack:{ stance:46, from:46, real:65, n:90, fps:30, sfps:12, load:200, contact:71 },
  reckart:{ stance:56, from:56, real:68, n:90, fps:30, sfps:12, load:200, contact:74 },
  yates:{ stance:58, from:58, real:69, n:90, fps:30, sfps:12, load:200, contact:75 },
  ewilliams:{ stance:53, from:53, real:69, n:90, fps:30, sfps:12, load:200, contact:75 },
  pearson:{ stance:52, from:52, real:69, n:90, fps:30, sfps:12, load:200, contact:75 },
  bjones:{ stance:29, from:29, real:42, n:71, fps:30, sfps:12, load:200, contact:48 },
  slewis:{ stance:30, from:30, real:40, n:69, fps:30, sfps:12, load:200, contact:46 },
  briggs:{ stance:26, from:26, real:38, n:67, fps:30, sfps:12, load:200, contact:44 },
  barnes:{ stance:17, from:17, real:38, n:67, fps:30, sfps:12, load:200, contact:44 },
  acollins:{ stance:48, from:48, real:63, n:90, fps:30, sfps:12, load:200, contact:69 },
  clark:{ stance:47, from:47, real:65, n:89, fps:30, sfps:12, load:200, contact:71 },
  cayton:{ stance:44, from:44, real:66, n:90, fps:30, sfps:12, load:200, contact:72 },
  matte:{ stance:53, from:53, real:65, n:89, fps:30, sfps:12, load:200, contact:71 },
  latimore:{ stance:50, from:50, real:66, n:89, fps:30, sfps:12, load:200, contact:72 },
  andrews:{ stance:53, from:53, real:65, n:90, fps:30, sfps:12, load:200, contact:71 },
  dezern:{ stance:54, from:54, real:64, n:89, fps:30, sfps:12, load:200, contact:70 },
  wik:{ stance:52, from:52, real:67, n:88, fps:30, sfps:12, load:200, contact:73 },
  macenko:{ stance:16, from:16, real:26, n:43, fps:24, sfps:12, load:200, contact:29 },   helmer:{ stance:33, from:33, real:43, n:52, fps:24, sfps:12, load:200, contact:46 },   irvine:{ stance:7, from:7, real:48, n:80, fps:30, sfps:12, load:200, contact:52 },   /* Drew Irvine (DW 2026-12-17) */   canthony:{ stance:6, from:6, real:32, n:64, fps:30, sfps:12, load:200, contact:36 },   /* Cody Anthony Creator Team (DW 2026-12-17) */   sdavis:{ stance:4, from:4, real:36, n:62, fps:30, sfps:12, load:200, contact:40 },   /* Sarah Davis Creator Team (DW 2026-12-18) */   hendo:{ stance:1, from:2, real:20, n:55, fps:24, sfps:12, load:200, contact:23, preload:1, hold:18, idle:[55,56,57,58,59,60,61,62,63], idleMs:2200 },   /* Drew "Hendo" Henderson Creator Team (DW 2026-12-20) */   bpearson:{ stance:2, from:2, real:23, n:52, fps:30, sfps:12, load:200, contact:27, preload:1, hold:21, idle:[52,53,54,55,56,57,58,59,60], idleMs:2200 },   /* Billy "Wild Bill" Pearson #52 Creator Team, JPS uniform (DW 2026-12-21) */   ccampbell:{ stance:16, from:16, real:36, n:66, fps:30, sfps:12, load:200, contact:40 },   /* Cole Campbell Creator Team (DW 2026-12-17) */   tavarez:{ stance:8, from:8, real:29, n:80, fps:30, sfps:12, load:200, contact:33 },   /* Misael Tavarez Creator Team (DW 2026-12-17) */
  tucker:{ stance:56, from:56, real:72, n:99, fps:30, sfps:12, load:200, contact:78 },   celestine:{ stance:2, from:2, real:35, n:51, fps:30, sfps:2, load:200, contact:39 },   /* Marcus "Big Chef" Celestine Creator Team (DW 2026-12-21) */
  olivera:{ stance:7, from:0, real:22, n:53, fps:25, sfps:12, load:200, contact:28, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:600 },   /* Orlando Olivera #9 I-57 Roofing (DW 2026-12-23), DeMarini El Mero Mero */
  dyoder:{ stance:7, from:0, real:27, n:50, fps:25, sfps:12, load:200, contact:33, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7], idleMs:700 },   /* David Yoder #7 I-57 Roofing (DW 2026-12-23), Miken KP23 */
  ussery:{ stance:18, from:0, real:28, n:50, fps:25, sfps:12, load:200, contact:34, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18], idleMs:1100 },   /* Adam Ussery #4 I-57 Roofing (DW 2026-12-23), Louisville Slugger Genesis */
  sterry:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:39, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Zachary Sterry #5 Envy AA (DW 2026-12-24), Axe Fury OGKP, orange */
  castillo:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Orlando Castillo #16 Envy AA (DW 2026-12-24), DeMarini El Mero Mero, light blue */
  hathaway:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Jake Hathaway #1 Anarchy (DW 2026-12-24), Juno MR-3, red and green */
  mcgray:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Nathan McGray #4 Envy AA (DW 2026-12-24), Miken KP23, light blue */
  boland:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Joe Boland #52 Envy AA (DW 2026-12-24), Boombah Pure Rook */
  kirkwood:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Daniel Kirkwood #3 Envy AA (DW 2026-12-24), Dirty South DK03 */
  cyoder:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Carlin Yoder #30 Envy AA (DW 2026-12-24), Mizuno Crush light green */
  hendrickson:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Steven Hendrickson #23 WestPoint (DW 2026-12-24), Axe Fury, forest green */
  kpfl:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Kyle Pearson (FL) #15 WestPoint (DW 2026-12-24), his own Axe OG */
  ramirez:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Ryan Ramirez #2 WestPoint (DW 2026-12-24), Boombah Pure Rook */
  cowles:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Tyler Cowles #12 WestPoint (DW 2026-12-24), Victus Vandal, red */
  kampfer:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Joseph Kampfer #41 WestPoint (DW 2026-12-24), his signature Axe Fury Bravo */
  kmiller:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Kyle Miller #18 WestPoint (DW 2026-12-24), Worth Silverback Jeremy Fry, gray */
  tlambright:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Terry Lambright #13 WestPoint (DW 2026-12-24), his own Mizuno Lambright signature */
  baum:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Canaan Baum #33 WestPoint (DW 2026-12-24), Mizuno Crush, mint */
  carucci:{ stance:8, from:0, real:33, n:60, fps:25, sfps:12, load:200, contact:40, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Mark Carucci #2 Juno Athletics (DW 2026-12-24), blue Juno MR-3 prototype */
  levesque:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Gary Levesque #23 Anarchy (DW 2026-12-24), his green and pink graffiti bat */
  mueller:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Mossy Mueller #2 Anarchy (DW 2026-12-24), Juno MR-3, red */
  kaminski:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Adam Kaminski #47 Anarchy (DW 2026-12-24), Axe Fury, John Radich model */
  churchill:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Chase Churchill #99 Anarchy (DW 2026-12-24), Juno MR-1, black and pink */
  fisk:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Francis Fisk #34 Anarchy (DW 2026-12-24), DeMarini Vanilla Gorilla 2027, black and purple */
  worlow:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Isaiah Worlow #15 Anarchy (DW 2026-12-24), the bat from the film, none picked yet */
  slicker:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Kyle Slicker #98 Anarchy (DW 2026-12-24), his own Anarchy Slick */
  carter:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Zach Carter #77 Greinert (DW 2026-12-24), Greinert one piece, black and red */
  day:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Nick Day #32 Greinert (DW 2026-12-24), Miken KP23, navy and lime (he said any Miken) */
  greinert:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Chris Greinert #33 Greinert (DW 2026-12-24), his Greinert Cancer Sucks one piece */
  kashner:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Jarod Kashner #15 Greinert (DW 2026-12-24), Miken Two Towers (he said any Easton or Miken) */
  lindsay:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Tyler Lindsay #3 Greinert (DW 2026-12-24), his Boombah Pure, purple */
  marable:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* William Marable #95 Greinert (DW 2026-12-24), Greinert one piece, black and red */
  ottrando:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Anthony Ottrando #5 Greinert (DW 2026-12-24), Combat Country Club, maroon */
  zachmann:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Jacob Zachmann #1 Greinert (DW 2026-12-24), Louisville Genesis (he said any Louisville) */
  alston:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Tanai Alston #6 Primetime (DW 2026-12-24), Easton Tantrum, red */
  cheatham:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Edmund Cheatham #25 Primetime (DW 2026-12-24), his Axe Fury Mac Rio, red */
  weseloh:{ stance:8, from:0, real:31, n:60, fps:25, sfps:12, load:200, contact:38, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Kyle Weseloh #12 Primetime (DW 2026-12-24), Victus Vandalized, black and green */
  cardwell:{ stance:8, from:0, real:33, n:60, fps:25, sfps:12, load:200, contact:40, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Josh Cardwell #16 Worshams (DW 2026-12-24), Miken Psycho Throwback */
  chabut:{ stance:8, from:0, real:33, n:60, fps:25, sfps:12, load:200, contact:40, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* David Chabut #77 Worshams (DW 2026-12-24), DeMarini Vanilla Gorilla, cream */
  fyffe:{ stance:8, from:0, real:33, n:60, fps:25, sfps:12, load:200, contact:40, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Josh Fyffe #1 Worshams (DW 2026-12-24), DeMarini Vanilla Gorilla, black (he said any DeMarini) */
  hartling:{ stance:8, from:0, real:33, n:60, fps:25, sfps:12, load:200, contact:40, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Scott Hartling #42 Worshams (DW 2026-12-24), Louisville Genesis, teal */
  pena:{ stance:8, from:0, real:33, n:60, fps:25, sfps:12, load:200, contact:40, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Dagmar Pena #1 Worshams (DW 2026-12-24), DeMarini El Mero Mero */
  popatak:{ stance:8, from:0, real:33, n:60, fps:25, sfps:12, load:200, contact:40, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Greg Popatak #25 Worshams (DW 2026-12-24), Axe Radich Fury */
  ramos:{ stance:8, from:0, real:33, n:60, fps:25, sfps:12, load:200, contact:40, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Adrian Ramos #7 Worshams (DW 2026-12-24), Worth 2Legit */
  robinson:{ stance:8, from:0, real:33, n:60, fps:25, sfps:12, load:200, contact:40, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Jordan Robinson #3 Worshams (DW 2026-12-24), DeMarini Twisted Mistress, silver */
  scoggins:{ stance:8, from:0, real:34, n:60, fps:25, sfps:12, load:200, contact:41, preload:1, waggle:1, idle:[0,1,2,3,4,5,6,7,8], idleMs:700 },   /* Casey Scoggins #8 Worshams (DW 2026-12-24), Pure One by Boombah, lime */
  martel:{ stance:20, from:3, real:40, n:60, fps:30, sfps:12, load:200, contact:46, preload:1, waggle:1, idle:[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20], idleMs:600 },   /* Jason Martel #17 Envy AA (DW 2026-12-23), DeMarini Kingpin */
  seise:{ stance:14, from:3, real:39, n:60, fps:30, sfps:12, load:200, contact:44, preload:1, waggle:1, idle:[3,4,5,6,7,8,9,10,11,12,13,14], idleMs:530 },   /* Chris Seise #6 Envy AA (DW 2026-12-23): his own bat waggle before the pitch and for the first 42% of its flight, then the leg lift */
  gc:{ stance:34, from:36, real:38, n:70, fps:30 },
  jw:{ stance:38, from:40, real:42, n:75, fps:30 },   /* Jerry Williams: hands go at 42, contact 48 */
  b2:{ stance:8, from:9,  real:21, n:51 },
  b4:{ stance:7, from:8,  real:18, n:41 } };
/* batload 2026-12-23 (Debo'sChickenShack, Frontliner21: "My batter was gone in the challenge"): a player picture whose download stalled was never asked for again, and
   the game started without him after 25 s. Now a stalled, failed or empty download is asked for again (the first copy to arrive wins), and no pitch is thrown until he is there. */
function picScript(url, has, ok, fail){ let n=0, over=false; const T=[], MAX=6, end=f=>{ if(over) return; over=true; T.forEach(clearTimeout); f(); };
  const go=()=>{ if(over) return; if(n>=MAX) return void end(fail); const me=n++; let next=false; const again=ms=>{ if(!next && !over){ next=true; T.push(setTimeout(go,ms)); } };
    const sc=document.createElement('script'); sc.src=url+(me?(url.includes('?')?'&':'?')+'r='+me+'-'+Date.now().toString(36):'');
    sc.onload=()=>{ if(has()) end(ok); else again(1000*(me+1)); }; sc.onerror=()=>again(1000*(me+1)); document.head.appendChild(sc); T.push(setTimeout(()=>again(0),12000+6000*me)); };
  go(); }
function batMissing(){ try{ if(window.__rpWatch) return false; const R=window.__RW&&window.__RW[HITTER.sheet]; return !!(R && !R.img && dbWants(R.name)); }catch(e){ return false; } }   /* a replay viewer follows the hitter's game, so it never waits */
function rwLoad(k){ const R=window.__RW[k]; if(!R || R.img || R.ld) return; R.ld=1; if(R.bake) return void R.bake(R);   /* pure 2026-12-22: a user's own hitter is painted here, not downloaded (js/pure-swing.js) */
  const go=()=>{ const tk=R.tok; const gi=new Image(); gi.src=window.__RWSRC[k]; Promise.race([gi.decode?gi.decode():new Promise((r,x)=>{ gi.onload=r; gi.onerror=x; }), new Promise((r,x)=>setTimeout(()=>x(new Error('picture not ready in 20 s')),20000))]).then(()=>{ R.bad=0; return typeof rwBatMask==='function'?rwBatMask(k):null; }).then(mk=>{ if(R.tok!==tk) return; if(window.__RWS&&window.__RWS[k]) gi.__s=window.__RWS[k];   /* phonever: sheet already made smaller (phone/players) */ let c=gi; try{ if(mk){ c=batTint(gi,mk,BAT_COLORS[BATCOL[R.name]]); if(gi.__s) c.__s=gi.__s; } }catch(e){ console.warn('bat colour',e); } try{ if(gi.__s && NIGHT && PHONE_LITE){ const cv=document.createElement('canvas'); cv.width=c.width; cv.height=c.height; const g=cv.getContext('2d'); g.filter='brightness(0.86) saturate(1.05)'; g.drawImage(c,0,0); cv.__s=gi.__s; c=cv; } }catch(e){} try{ if(NIGHT&&!PHONE_LITE){ const cv=document.createElement('canvas'); cv.width=gi.width; cv.height=gi.height; const g=cv.getContext('2d'); g.filter='brightness(0.86) saturate(1.05)'; g.drawImage(c,0,0); if(c.__s) cv.__s=c.__s;   /* xlite 2026-12-18: keep the half-size mark (Extra Light uses the phone sheets on computers) */ c=cv; } }catch(e){} try{ c=liteImg(c,0.5,NIGHT?'brightness(0.86) saturate(1.05)':''); }catch(e){} if(c!==gi) c.src='rw:'+k+':'+c.width; if(window.__LOOK&&window.__LOOK.on&&!PHONE_LITE) c.__cl=1;   /* better look 2026-12-24: clean the cut-out's edges (js/gl2d.js) */ R.img=c;
      /* big pictures: keep only the last 3 swings in memory (the current batter, the next one and one more) */ const L=window.__RWLIVE||(window.__RWLIVE=[]); const j=L.indexOf(k); if(j>=0) L.splice(j,1); L.push(k);
      while(L.length>3){ const i=L.findIndex(q=>q!==HITTER.sheet); if(i<0) break; const q=L.splice(i,1)[0], Q=window.__RW[q]; if(Q){ Q.img=null; Q.ld=0; } } }).catch(e=>{ if(R.tok!==tk) return; R.bad=(R.bad|0)+1; console.warn('swing picture not ready: '+k,e); if(R.bad%2===0 && window.__RWSRC) delete window.__RWSRC[k];   /* a damaged copy: download it again */ setTimeout(()=>{ if(R.tok===tk && !R.img) R.ld=0; },Math.min(5000,1000*R.bad)); }); };
  if(window.__RWSRC && window.__RWSRC[k]) return go(); const rp=window.__PH?window.__PH('players/rw_'+k+'.js'):'players/rw_'+k+'.js', tk0=R.tok;   /* phonever: half-size copy on phones */   /* new pictures load fresh, not from the browser's old copy */ picScript((window.__PARKS_BASE||'')+rp+window.__AV(rp), ()=>!!(window.__RWSRC&&window.__RWSRC[k]), ()=>{ if(R.tok===tk0 && !R.img) go(); }, ()=>{ if(R.tok===tk0) R.ld=0; console.warn('swing picture missing: players/rw_'+k+'.js'); }); }
function rwKey(n){ for(const k in window.__RW) if(window.__RW[k].name===n) return k; return null; }
function sprCell(idx){ { const R=window.__RW[HITTER.sheet]; if(R){ if(R.img) return {img:R.img, r:R.meta[Math.min(idx,R.meta.length-1)], idx}; if(dbWants(R.name)) rwLoad(HITTER.sheet);   /* hitnow 2026-12-14 */ window.__batWait=R.name||HITTER.sheet; window.__batWaitT=performance.now(); idx=Math.min(40,Math.round(idx*18/R.real)); return {img:(window.__blankImg||(window.__blankImg=Object.assign(document.createElement('canvas'),{width:1,height:1,src:'blank:'}))), r:META.batter4[idx], idx}; }   /* noflash: no stand-in batter */ }
  if(HITTER.sheet==='jw'){ if(IMG.jerry) return {img:IMG.jerry, r:META.jerry[idx], idx}; if(window.__ldJerry) window.__ldJerry(); window.__batWait='Jerry Williams'; window.__batWaitT=performance.now(); idx=Math.min(40,Math.round(idx*18/42)); return {img:(window.__blankImg||(window.__blankImg=Object.assign(document.createElement('canvas'),{width:1,height:1,src:'blank:'}))), r:META.batter4[idx], idx}; }
  if(HITTER.sheet==='gc'){ if(IMG.greg) return {img:IMG.greg, r:META.greg[idx], idx}; if(window.__ldGreg) window.__ldGreg(); window.__batWait='Greg Connell'; window.__batWaitT=performance.now(); idx=Math.min(40,Math.round(idx*18/38)); return {img:(window.__blankImg||(window.__blankImg=Object.assign(document.createElement('canvas'),{width:1,height:1,src:'blank:'}))), r:META.batter4[idx], idx}; }   /* until his picture loads */
  if(HITTER.sheet==='b4') return {img:IMG.batter4, r:META.batter4[idx], idx};
  return idx<16 ? {img:IMG.batterA, r:META.batterA[idx], idx} : {img:IMG.batterB, r:META.batterB[idx-16], idx}; }
const SWING_CONTACT_MS = LOAD_MS + (24-SWING_REAL)*1000/15;
let swingAt=null;
const SWING_LAG_MS = 8;   /* exacttime 2026-12-20: the old frame-based contact came on average ~8 ms after the key; keep that average so nobody's timing moves, only the frame jitter goes */
/* DW 2026-11-16: the 7 swings from the original game, same keys (top row or keypad).
   la/sd = launch angle center and spread; ev = exit speed factor; win = timing window factor (smaller = harder);
   aim = where it tries to go (gap / line / hole / center); spin = backspin chance factor. Timing still steers it. */
const SWINGS = {
  line:  {key:0, name:'Line drive',   la:12, sd:7,  ev:1.00, win:1.00},
  cut:   {key:4, name:'Cut/Backspin Power', la:24, sd:10, ev:0.98, win:0.85, spin:2.2, cut:1.6},
  hole:  {key:2, name:'Hit a hole',   la:1,  sd:7,  ev:0.95, win:1.05, aim:'hole'},
  keep:  {key:3, name:'Keep it in',   la:8,  sd:8,  ev:0.92, win:1.15, aim:'center'},
  power: {key:8, name:'Middle power', la:30, sd:11, ev:1.04, win:0.80, spin:1.3},
  gap:   {key:5, name:'Gap and Go Power',   la:20, sd:8,  ev:1.00, win:0.95, aim:'gap'},
  pull:  {key:6, name:'Pull/push for hit', la:18, sd:10, ev:1.00, win:0.90, aim:'line'},
  ppL:   {key:7, name:'Power to LF', la:28, sd:10, ev:1.04, win:0.80, spin:1.3, aim:'pp', side:-1},
  ppR:   {key:9, name:'Power to RF', la:28, sd:10, ev:1.04, win:0.80, spin:1.3, aim:'pp', side:1} };   /* dirkeys 2026-12-17 (DW): 7 = left field, 9 = right field for every hitter (righty 7 pull / 9 push, lefty 9 pull / 7 push) */   /* DW 2026-12-05 pullpow */
if(!window.__derbyOn) SWINGS.pull.ev=0.96;
/* bpkeys 2026-12-17 (DW): in batting practice and games the hit keys go for hits, not homers (the derby keeps them as they were).
   Line drive = a hit, Pull/push for hit = paint the line, Gap and Go = the outfield gap (a homer is OK). Measured (Kyle Pearson, Champ Stadium, no wind):
   HR% line 36 -> 6, pull/push for hit 49 -> ~10 (DW: about 10%), gap 46 -> 24. */
if(!window.__derbyOn){ Object.assign(SWINGS.line,{ev:0.90, la:8, sd:5}); Object.assign(SWINGS.pull,{ev:0.865, la:10.2}); Object.assign(SWINGS.gap,{ev:0.97, la:14}); SWINGS.gap.name='Gap and Go'; }
__every(()=>{ try{ const t=window.__derbyOn?'Gap and Go Power':'Gap and Go';   /* bpkeys: the label says Power only in the derby */
  document.querySelectorAll('.sw[data-s="gap"], #keyOv button[data-s="gap"]').forEach(e=>{ const v='<b>5</b>'+t; if(e.innerHTML!==v){ e.innerHTML=v; e.title=t+': perfect = 15 ms early (pull gap) or 15 ms late (other gap)'+(window.__derbyOn?'':'. Aims for the outfield gap; a homer is a bonus'); } }); }catch(e){} },500);
{ const st=document.createElement('style'); st.textContent=['keep','pull','line','hole'].map(k=>'html.dbPad #keyOv button[data-s="'+k+'"]').join(',')+'{display:none}'; document.head.appendChild(st); }   /* padfit 2026-12-22 (DW): the swing pad is only as tall as the buttons it shows */
__every(()=>{ try{ const on=!!window.__derbyOn; document.documentElement.classList.toggle('dbPad',on);   /* DW 12-17 + 12-21: hide the removed derby swings (0 Line drive, 2 Hit a hole, 3 Keep it in, 6 Pull/push for hit) */
  document.querySelectorAll('.sw[data-s="keep"], .sw[data-s="pull"], .sw[data-s="line"], .sw[data-s="hole"], #keyOv button[data-s="keep"], #keyOv button[data-s="pull"], #keyOv button[data-s="line"], #keyOv button[data-s="hole"], #touch button[data-key="2"], #touch button[data-key="3"], #touch button[data-key="6"], #touch button[data-key="0"]').forEach(e=>{ const v=on?'hidden':''; if(e.style.visibility!==v) e.style.visibility=v; });
}catch(e){} }, 300);
__every(()=>{ try{ const h=HAND(); if(!h) return;   /* pullpush 2026-12-17 (DW): 9 = push power for a righty, pull power for a lefty; 7 the reverse */
  const L7=h<0?'Pull power LF':'Push power LF', L9=h>0?'Pull power RF':'Push power RF', T7=h<0?'Pull power to left field: perfect = 30 ms early':'Push power to left field: perfect = 30 ms late', T9=h>0?'Pull power to right field: perfect = 30 ms early':'Push power to right field: perfect = 30 ms late';
  document.querySelectorAll('.sw[data-s="ppL"]').forEach(e=>{ const v='<b>7</b>'+L7; if(e.innerHTML!==v){ e.innerHTML=v; e.title=T7; } }); document.querySelectorAll('.sw[data-s="ppR"]').forEach(e=>{ const v='<b>9</b>'+L9; if(e.innerHTML!==v){ e.innerHTML=v; e.title=T9; } });
  document.querySelectorAll('#touch button[data-pp="L"]').forEach(e=>{ const v=h<0?'Pull pwr':'Push pwr'; if(e.textContent!==v) e.textContent=v; }); document.querySelectorAll('#touch button[data-pp="R"]').forEach(e=>{ const v=h>0?'Pull pwr':'Push pwr'; if(e.textContent!==v) e.textContent=v; });
  SWINGS.ppL.name=h<0?'Pull power':'Push power'; SWINGS.ppR.name=h>0?'Pull power':'Push power'; }catch(e){} },250);
__every(()=>{ try{ const h=HAND(); document.querySelectorAll('.sw[data-s="ppL"]').forEach(e=>{ const v=''; if(e.style.display!==v) e.style.display=v; }); document.querySelectorAll('.sw[data-s="ppR"]').forEach(e=>{ const v=''; if(e.style.display!==v) e.style.display=v; }); }catch(e){} },250);   /* pphand: show only the batter's own pull-power button */   /* DW 2026-12-05: Pull/push paints the line in a game, so less power (full power in the derby) */
const SWING_BY_KEY = Object.fromEntries(Object.entries(SWINGS).map(([k,v])=>[String(v.key),k]));
let swingType='line';
/* derbykeys2 2026-12-21 (DW, v774: "remove Line Drive, Push Pull for hit, Keep it in, and hole from derby keys"): in the derby 0, 2, 3 and 6 do nothing (no swing at all); games and BP keep them */
function derbyGone(t){ return !!window.__derbyOn && (t==='line' || t==='hole' || t==='keep' || t==='pull'); }
document.querySelectorAll('.sw').forEach(b=>b.onclick=()=>{ if(!derbyGone(b.dataset.s)) swingKey(b.dataset.s); b.blur(); });
function markSwing(t){ document.querySelectorAll('.sw').forEach(b=>b.classList.toggle('active', b.dataset.s===t)); }
let PITCH_CALL=true; try{ PITCH_CALL=localStorage.getItem('sbPitchCall')!=='0'; }catch(e){}
function ballWhy(r){ if(!r||r.isStrike) return []; const w=[];
  if(r.hitPlate) w.push('hit the plate');
  if(r.peakHeight>STRIKE_MAX_APEX_FT) w.push('too high ('+r.peakHeight.toFixed(1)+' ft)'); else if(r.peakHeight<STRIKE_MIN_APEX_FT) w.push('flat ('+r.peakHeight.toFixed(1)+' ft)');
  try{ const u=Math.abs(zoneU(r.offsetIn, r.depthIn)); if(u>1) w.push((u>1.8?'way ':'')+(r.offsetIn*HAND()<0?'inside':'outside')); }catch(e){}   /* DW 2026-11-22: way inside / way outside */
  if(!r.hitPlate){ if(r.depthIn<0) w.push('short'); else if(r.depthIn<=rearEdgeIn(r.offsetIn)) w.push('never crossed the plate'); else if(r.depthIn>PLATE_BACK_IN+ZONE_DEEP_IN) w.push('heavy'); }   /* DW 2026-11-22 wording */
  return w; }
/* DW 2026-11-22: "strike down the middle", "inside strike", "outside strike", "deep strike" from where it actually landed (the announcer used to pick one at random) */
function strikeWhy(r){ if(!r||!r.isStrike) return {loc:'',deep:false}; let u=0; try{ u=zoneU(r.offsetIn, r.depthIn); }catch(e){}
  const loc=Math.abs(u)<0.4?'middle':(r.offsetIn*HAND()<0?'inside':'outside'), deep=r.depthIn>PLATE_BACK_IN+0.65*ZONE_DEEP_IN; return {loc,deep}; }
function strikeCall(r){ const w=strikeWhy(r); if(w.deep) return ANN.pick(['Deep strike.','Strike, deep in the zone.']);   /* DW 2026-11-22: deep is its own call */
  if(w.loc==='middle') return w.deep?ANN.pick(['Deep strike, right down the middle.','Strike, down the middle and deep.']):ANN.pick(['Strike down the middle.','Right down the middle, strike.']);
  const S_=w.loc==='inside'?'Inside':'Outside'; return w.deep?ANN.pick(['Deep strike, on the '+w.loc+' corner.','Deep '+w.loc+' strike.']):ANN.pick([S_+' strike.','Strike, on the '+w.loc+' corner.']); }
function pitchCallShow(strike, r, taken){ if(!PITCH_CALL) return; let el=$('pitchCall'); if(!el){ el=document.createElement('div'); el.id='pitchCall';
    el.style.cssText="position:fixed;left:50%;top:118px;transform:translateX(-50%);z-index:60;pointer-events:none;padding:8px 22px;border-radius:10px;font:800 26px/1 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.06em;color:#fff;box-shadow:0 4px 18px rgba(0,0,0,.45);transition:opacity .4s"; document.body.appendChild(el); }
  const why=ballWhy(r), sw=strike?strikeWhy(r):null, sTxt=sw&&sw.loc?': '+(sw.deep?'DEEP, ':'')+(sw.loc==='middle'?'DOWN THE MIDDLE':sw.loc.toUpperCase()):''; el.textContent=strike?(sw&&sw.deep?'DEEP STRIKE':sw&&sw.loc?(sw.loc==='middle'?'STRIKE DOWN THE MIDDLE':sw.loc.toUpperCase()+' STRIKE'):'STRIKE'):(taken?'BALL':'YOU HIT A BALL')+(why.length?': '+why.join(', ').toUpperCase():'');   /* DW 2026-11-22: 'OUTSIDE STRIKE' */ el.style.background=strike?'rgba(196,30,46,.92)':'rgba(24,110,60,.92)'; el.style.opacity='1'; clearTimeout(el._t); el._t=setTimeout(()=>{ el.style.opacity='0'; },3200); }
function setPitchCall(on){ PITCH_CALL=!!on; const b=$('btnCall'); if(b){ b.textContent='Pitch call: '+(on?'on':'off'); b.setAttribute('aria-pressed',on); } try{ localStorage.setItem('sbPitchCall',on?'1':'0'); }catch(e){} if(!on){ const el=$('pitchCall'); if(el) el.style.opacity='0'; } }
setTimeout(()=>{ const b=$('btnCall'); if(b){ b.onclick=e=>{ setPitchCall(!PITCH_CALL); e.target.blur(); }; setPitchCall(PITCH_CALL); } },0);   /* DW: default on */
setTimeout(()=>{ try{ const on=$('rrOn'), box=$('rrBox'); if(!on) return; on.checked=!!RUNRULE.on;
  const draw=()=>{ box.innerHTML=RUNRULE.r.map((q,i)=>'<input type="number" min="1" max="99" data-i="'+i+'" data-k="0" value="'+q[0]+'" style="width:44px"> after <input type="number" min="1" max="7" data-i="'+i+'" data-k="1" value="'+q[1]+'" style="width:38px">').join(', '); box.style.opacity=RUNRULE.on?1:0.5; };
  const save=()=>{ try{ localStorage.setItem('sbRunRule',JSON.stringify(RUNRULE)); }catch(e){} };
  draw(); on.onchange=()=>{ RUNRULE.on=on.checked; save(); draw(); };
  box.addEventListener('change',e=>{ const t=e.target; if(t.dataset.i==null) return; const v=Math.max(1,Math.min(t.dataset.k==='0'?99:7,Math.round(+t.value)||1)); t.value=v; RUNRULE.r[+t.dataset.i][+t.dataset.k]=v; save(); });
  for(const ev of ['keydown','keyup','keypress']) box.addEventListener(ev,e=>e.stopPropagation()); }catch(e){} },0);   /* DW: you can type in what you want */
function swingKey(type){
  if(batterMode==='swing') return;
  if(window.__derbyOn && (!type || type==='line' || type==='keep' || type==='pull' || type==='hole')){   /* DW 12-17, 12-21: none of these in the HR derby */
    const cpu=!!(window.__cpuSw || window.__RPsk);
    if(cpu) type='power'; }   /* the computer hitter uses Middle power; players' keys and buttons stop at derbyGone() */
  swingType = type || 'line'; markSwing(swingType);
  startSwing(); S.swung=true; if(REC){ REC.swings++; $('btnRec').textContent=`Recording… swing ${Math.min(REC.swings,3)} of 3`; }
  if(ball && !ball.done){ const ev=window.event; swingAt=window.__gameTime(window.__pressTs || (ev && ev.timeStamp) || 0); if(performance.now()-swingAt>40) batterSwingStart=swingAt;   /* lagswing 2026-12-22: the press came through late, so the swing picture catches up to it */ }   /* exacttime2 2026-12-21: __pressTs = the finger, controller or lobby key press behind this call */   /* exacttime 2026-12-20 (DW): the swing time is the key press itself, not the next picture frame (frames are 16.7 ms apart, so the ms used to move in ~17 ms steps and depended on the screen's frame rate) */
}


/* ===== Hitting (DW 2026-11-16): he can hit any pitch; he only swings through it when it's way off =====
   Way off = way over his head, way short, way long, way inside, way outside, or a swing that's way early/late.
   Everything else is contact; timing and location decide how hard, how high and which way it goes. */
const HIT = { missTimingMs:320, goodTimingMs:300, shortIn:-24, longIn:30, sideIn:26, overHeadFt:12 };
function wayOff(res){
  if(res.peakHeight > HIT.overHeadFt) return 'way over his head';
  if(res.depthIn < HIT.shortIn) return 'way short';
  if(res.depthIn > PLATE_BACK_IN+ZONE_DEEP_IN+HIT.longIn) return 'way long';
  if(res.offsetIn < -HIT.sideIn) return HAND()>0?'way inside':'way outside';
  if(res.offsetIn > HIT.sideIn) return HAND()>0?'way outside':'way inside';
  return null;
}
function gauss(){ let u=0,v=0; while(!u)u=Math.random(); while(!v)v=Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
/* DW 2026-11-22: the higher the pitcher's level the more knuckleballs; wind cuts it, a crosswind most */
const KNUCK={ lvlLo:0.6, lvlHi:1.4, crossPerMph:0.04, alongPerMph:0.015, floor:0.25 };
function knuckleRate(p){ const lv=(S.control||50)/99, wm=(typeof windSelect!=='undefined' && windSelect.value!=='calm' && typeof F3D!=='undefined' && F3D.mph)||0, wd=((typeof F3D!=='undefined'&&F3D.dir)||0)*Math.PI/180;
  const wf=Math.max(KNUCK.floor, 1-KNUCK.crossPerMph*Math.abs(Math.sin(wd))*wm-KNUCK.alongPerMph*Math.abs(Math.cos(wd))*wm);
  const ti=TIERS.indexOf('E+')-((typeof tierOf==='function')?tierOf(S.control||50):Math.round((99-(S.control||50))*29/98)); if(ti<0) return 0;   /* knucklvl 2026-12-05: E and below never knuckle */
  const lf=0.15+(KNUCK.lvlHi-0.15)*ti/TIERS.indexOf('E+');   /* E+ 0.15 ... Elite+ 1.4 */
  return Math.max(0.02, Math.min(0.9, p*lf*wf*(window.ballP?ballP().knuck:1))); }   /* DW 2026-11-23: the Dudley Hardcore (Sandy Springs) knuckles a lot more */
/* DW 2026-11-22: TEST STATS DATABASE. Every pitch and plate appearance is logged; at the end of a game the box score asks whether to save the game
   to the test stats database (this browser's storage). Menu > Rules > Test stats shows batting, pitching, swing-type and game lists, and a spray chart. */
const TS={ log:[], pa:[], cur:null, saved:false, KEY:window.__derbyOn?'sbTestStatsDerby':window.__bpOn?'sbTestStatsBp':'sbTestStats', CUR:window.__derbyOn?'sbTsDerbyCur':window.__bpOn?'sbTsBpCur':'sbTsCur' };
function tsPitcherName(){ try{ const _n=rpName(fldTeam()); if(_n) return _n; const R=fldTeam().roster||{}; return (R._pitcher&&R._pitcher.name)||(R.P&&R.P.name)||'Pitcher'; }catch(e){ return 'Pitcher'; } }
function tsPersist(){ try{ localStorage.setItem(TS.CUR, JSON.stringify({log:TS.log, pa:TS.pa})); }catch(e){} }
function tsPitch(r){ try{ const b=curBatter(); TS.cur={inn:S.inning, h:S.half?1:0, b:b.name, bh:b.lefty?'L':'R', p:tsPitcherName(), c:S.balls+'-'+S.strikes, o:S.outs, kn:r.knuckle?1:0, st:r.isStrike?1:0,
    off:Math.round(r.offsetIn||0), dep:Math.round(r.depthIn||0), ap:Math.round((r.peakHeight||0)*10)/10, why:(r.isStrike?[]:ballWhy(r)).join('/'), sw:0, out:'take'}; TS.log.push(TS.cur); tsPersist(); }catch(e){} }
function tsSwing(kind, bb){ try{ const c=TS.cur; if(!c) return; c.sw=1; c.out=kind; c.sty=swingType; if(bb){ c.ev=bb.ev; c.la=bb.la; c.spr=bb.spray; c.q=Math.round(bb.q*100)/100; c.mis=bb.mishit||''; } tsPersist(); }catch(e){} }
function tsPlay(res, playOuts){ try{ const c=TS.cur; if(!c) return; c.res=res.foul?'FOUL':(S.paText||''); c.dist=res.dist|0; c.x=Math.round(res.x||0); c.y=Math.round(res.y||0); c.po=playOuts|0; c.rs=(res.runners&&res.runners.runs||[]).length; tsPersist(); }catch(e){} }
function tsPA(){ try{ if(!S.paText) return; const b=curBatter(), c=TS.cur||{}; TS.pa.push({b:b.name, bt:S.half?1:0, p:c.p||tsPitcherName(), res:S.paText, inn:S.inning, po:/STRIKEOUT|FOUL OUT/.test(S.paText)?1:(c.po|0), rs:c.rs|0, la:c.la, ev:c.ev, x:c.x, y:c.y, spr:c.spr, bh:b.lefty?'L':'R', sty:c.sty||''}); tsPersist(); }catch(e){} }
function tsReset(){ TS.log=[]; TS.pa=[]; TS.cur=null; TS.saved=false; tsPersist(); }
function tsGames(){ try{ return JSON.parse(localStorage.getItem(TS.KEY)||'[]'); }catch(e){ return []; } }
function tsThisGame(){ const box={}; for(const k in S.box) box[k]=Object.assign({},S.box[k]); const tm=[TEAMS[0].name,TEAMS[1].name], ros=TEAMS.map(t=>t.lineup.map(p=>p.name));
  return {id:Date.now(), date:new Date().toLocaleString(), teams:tm, runs:[teamRuns(0),teamRuns(1)], ros, box, log:TS.log, pa:TS.pa}; }
function tsSave(){ const g=tsGames(); g.push(tsThisGame()); try{ localStorage.setItem(TS.KEY, JSON.stringify(g)); TS.saved=true; return true; }catch(e){ return false; } }
/* ---- the numbers ---- */
const r3=v=>isFinite(v)?v.toFixed(3).replace(/^0(?=\.)/,''):'', pc=v=>isFinite(v)?(100*v).toFixed(1)+'%':'', f1=v=>isFinite(v)?v.toFixed(1):'', f2=v=>isFinite(v)?v.toFixed(2):'';
function laType(la,R){ const t=la==null?'':la<8?'GB':la<22?'LD':la<45?'FB':'PU'; if(t==='FB' && /^(POPOUT|FLYOUT|BLOOP OUT) TO (P|C|1B|2B|MI|SS|3B)$/.test(R||'')) return 'PU'; if(t==='PU' && /^(FLYOUT|POPOUT) TO (LF|CF|RF)$/.test(R||'')) return 'FB'; return t; }   /* DW 2026-11-23: caught by an infielder = pop-up, by an outfielder = fly ball */
function tsBat(games, team){ const M={}, get=(n,t)=>M[n]||(M[n]={Name:n, Team:t, G:new Set(), pa:0,ab:0,h:0,b1:0,b2:0,b3:0,hr:0,bb:0,k:0,kl:0,fo:0,sf:0,roe:0,gidp:0,gbo:0,gbh:0,r:0,rbi:0, pit:0,sw:0,swS:0,strk:0,ball:0,chase:0,con:0,miss:0,foul:0,kn:0,fpS:0,fpN:0, bip:0,gb:0,ld:0,fb:0,pu:0,pull:0,cent:0,oppo:0,evS:0,evN:0,evMax:0,laS:0,hard:0,dS:0});
  for(const g of games){ for(let t=0;t<2;t++){ if(team!=null && g.teams[t]!==team) continue; for(const n of g.ros[t]){ const x=get(n,g.teams[t]); const bx=g.box[n]||{}; x.r+=bx.R|0; x.rbi+=bx.RBI|0; } }
    for(const q of g.pa){ const tn=g.teams[q.bt]; if(team!=null && tn!==team) continue; const x=get(q.b,tn); x.G.add(g.id); x.pa++; const R=q.res;
      if(R==='WALK'){ x.bb++; continue; } if(/STRIKEOUT/.test(R)){ x.k++; x.ab++; if(/LOOKING/.test(R)) x.kl++; continue; } if(R==='FOUL OUT'){ x.fo++; x.k++; x.ab++; continue; }
      if(/^FLYOUT|^POPOUT|^BLOOP OUT/.test(R) && q.rs>0 && q.po===1){ x.sf++; } else x.ab++;
      if(/^SINGLE/.test(R)){ x.h++; x.b1++; } else if(/^DOUBLE|GROUND-RULE/.test(R)){ x.h++; x.b2++; } else if(/^TRIPLE/.test(R)){ x.h++; x.b3++; } else if(/^HOME RUN TO|INSIDE-THE-PARK/.test(R)){ x.h++; x.hr++; } else if(/^SAFE ON/.test(R)) x.roe++;
      if(/^GROUNDOUT/.test(R) && q.po>=2) x.gidp++;
      if(q.la!=null){ x.bip++; const ty=laType(q.la,q.res); x[ty.toLowerCase()]++; if(ty==='GB'){ if(/^SINGLE|^DOUBLE|^TRIPLE|GROUND-RULE|INSIDE-THE-PARK/.test(R)) x.gbh++; else if(!/^SAFE ON/.test(R)) x.gbo++; } const pull=(q.bh==='L'?1:-1)*(q.spr||0); if(pull>15) x.pull++; else if(pull<-15) x.oppo++; else x.cent++; if(q.ev){ x.evS+=q.ev; x.evN++; x.evMax=Math.max(x.evMax,q.ev); x.laS+=q.la; if(q.ev>=95) x.hard++; } } }
    for(const c of g.log){ const tn=g.teams[c.h]; if(team!=null && tn!==team) continue; const x=get(c.b,tn); x.pit++; if(c.st) x.strk++; else x.ball++; if(c.kn) x.kn++; if(c.c==='1-1'){ x.fpN++; if(c.sw) x.fpS++; }
      if(c.sw){ x.sw++; if(c.st) x.swS++; else x.chase++; if(c.out==='miss') x.miss++; else { x.con++; if(c.res==='FOUL') x.foul++; } } } }
  return Object.values(M).filter(x=>x.pa||x.pit).map(x=>{ const tb=x.b1+2*x.b2+3*x.b3+4*x.hr, avg=x.h/x.ab, obp=(x.h+x.bb)/(x.ab+x.bb+x.sf), slg=tb/x.ab;
    return {Name:x.Name, Team:x.Team, G:x.G.size, PA:x.pa, AB:x.ab, R:x.r, H:x.h, '1B':x.b1, '2B':x.b2, '3B':x.b3, HR:x.hr, RBI:x.rbi, BB:x.bb, SO:x.k, 'SO look':x.kl, 'Foul out':x.fo, SF:x.sf, ROE:x.roe, GIDP:x.gidp, 'GB out':x.gbo, 'GB hit':x.gbh, TB:tb, XBH:x.b2+x.b3+x.hr,
      AVG:r3(avg), OBP:r3(obp), SLG:r3(slg), OPS:r3(obp+slg), RP7:obp<1?f1(7*slg/(1-obp)):'', ISO:r3(slg-avg), BABIP:r3((x.h-x.hr)/(x.ab-x.k-x.hr+x.sf)), 'BB%':pc(x.bb/x.pa), 'K%':pc(x.k/x.pa), 'AB/HR':x.hr?f1(x.ab/x.hr):'',
      Pitches:x.pit, 'P/PA':f2(x.pit/x.pa), 'Swing%':pc(x.sw/x.pit), 'Strike swing%':pc(x.swS/x.sw), 'Z-Swing%':pc(x.swS/x.strk), 'Chase%':pc(x.chase/x.ball), 'Contact%':pc(x.con/x.sw), 'Whiff%':pc(x.miss/x.sw), 'Foul%':pc(x.foul/x.sw), '1st pitch swing%':pc(x.fpS/x.fpN), 'Knuckles seen%':pc(x.kn/x.pit),
      'GB%':pc(x.gb/x.bip), 'LD%':pc(x.ld/x.bip), 'FB%':pc(x.fb/x.bip), 'PU%':pc(x.pu/x.bip), 'HR/FB':pc(x.hr/x.fb), 'Pull%':pc(x.pull/x.bip), 'Cent%':pc(x.cent/x.bip), 'Oppo%':pc(x.oppo/x.bip), 'Avg EV':f1(x.evS/x.evN), 'Max EV':x.evMax||'', 'Avg LA':f1(x.laS/x.evN), 'Hard hit%':pc(x.hard/x.evN)}; }); }
function tsPit(games, team){ const M={}, get=(n,t)=>M[n]||(M[n]={Name:n, Team:t, G:new Set(), outs:0, bf:0, h:0, hr:0, bb:0, k:0, r:0, pit:0, st:0, kn:0, fpN:0, fpS:0, sw:0, miss:0, con:0, bip:0, gb:0, ld:0, fb:0, pu:0, evS:0, evN:0, short:0, heavy:0, way:0, plate:0, ab:0, sf:0});
  for(const g of games){ const ps=[null,null]; for(const c of g.log){ const ft=1-c.h, tn=g.teams[ft]; ps[ft]=c.p; if(team!=null && tn!==team) continue; const x=get(c.p,tn); x.G.add(g.id); x.pit++; if(c.st) x.st++; if(c.kn) x.kn++; if(c.c==='1-1'){ x.fpN++; if(c.st) x.fpS++; }
      const w=c.why||''; if(/short|never crossed/.test(w)) x.short++; if(/heavy/.test(w)) x.heavy++; if(/way /.test(w)) x.way++; if(/hit the plate/.test(w)) x.plate++; if(c.sw){ x.sw++; if(c.out==='miss') x.miss++; else x.con++; } }
    for(let ft=0;ft<2;ft++){ if(ps[ft] && (team==null || g.teams[ft]===team)) get(ps[ft],g.teams[ft]).r+=g.runs[1-ft]; }
    for(const q of g.pa){ const ft=1-q.bt, tn=g.teams[ft]; if(team!=null && tn!==team) continue; const x=get(q.p,tn); x.bf++; x.outs+=q.po|0; const R=q.res;
      if(R==='WALK'){ x.bb++; continue; } if(/STRIKEOUT|FOUL OUT/.test(R)){ x.k++; x.ab++; continue; } if(/^FLYOUT|^POPOUT|^BLOOP OUT/.test(R) && q.rs>0 && q.po===1) x.sf++; else x.ab++;
      if(/^SINGLE|^DOUBLE|^TRIPLE|GROUND-RULE|^HOME RUN TO|INSIDE-THE-PARK/.test(R)) x.h++; if(/^HOME RUN TO|INSIDE-THE-PARK/.test(R)) x.hr++;
      if(q.la!=null){ x.bip++; x[laType(q.la,q.res).toLowerCase()]++; if(q.ev){ x.evS+=q.ev; x.evN++; } } } }
  return Object.values(M).filter(x=>x.pit||x.bf).map(x=>{ const ip=x.outs/3; return {Name:x.Name, Team:x.Team, G:x.G.size, IP:Math.floor(x.outs/3)+'.'+(x.outs%3), BF:x.bf, H:x.h, R:x.r, 'RA/7':f2(x.r*7/ip), HR:x.hr, BB:x.bb, SO:x.k, WHIP:f2((x.h+x.bb)/ip), BAA:r3(x.h/x.ab), 'H/7':f1(x.h*7/ip), 'BB/7':f1(x.bb*7/ip), 'SO/7':f1(x.k*7/ip), 'HR/7':f1(x.hr*7/ip), 'K/BB':x.bb?f2(x.k/x.bb):'',
    Pitches:x.pit, 'P/BF':f2(x.pit/x.bf), 'Strike%':pc(x.st/x.pit), '1st pitch strike%':pc(x.fpS/x.fpN), 'Knuckle%':pc(x.kn/x.pit), 'Swing%':pc(x.sw/x.pit), 'Whiff%':pc(x.miss/x.sw), 'Short%':pc(x.short/x.pit), 'Heavy%':pc(x.heavy/x.pit), 'Way off%':pc(x.way/x.pit), 'Hit plate%':pc(x.plate/x.pit),
    'GB%':pc(x.gb/x.bip), 'LD%':pc(x.ld/x.bip), 'FB%':pc(x.fb/x.bip), 'PU%':pc(x.pu/x.bip), 'GB/FB':x.fb?f2(x.gb/x.fb):'', 'Avg EV against':f1(x.evS/x.evN)}; }); }
function tsSwingTypes(games, team){ const M={}; for(const g of games) for(const c of g.log){ const tn=g.teams[c.h]; if(team!=null && tn!==team) continue; if(!c.sw) continue; const k=(SWINGS[c.sty]||{}).name||c.sty||'?'; const x=M[k]||(M[k]={Swing:k, sw:0, miss:0, con:0, foul:0, bip:0, h:0, b2:0, b3:0, hr:0, mis:0, evS:0, evN:0, laS:0, gb:0, ld:0, fb:0, pu:0, hard:0, strike:0});
    x.sw++; if(c.st) x.strike++; if(c.out==='miss'){ x.miss++; continue; } x.con++; if(c.mis) x.mis++; if(c.res==='FOUL'){ x.foul++; continue; } x.bip++; const R=c.res||''; if(/^SINGLE|^DOUBLE|^TRIPLE|GROUND-RULE|^HOME RUN TO|INSIDE-THE-PARK/.test(R)) x.h++; if(/^DOUBLE|GROUND-RULE/.test(R)) x.b2++; if(/^TRIPLE/.test(R)) x.b3++; if(/^HOME RUN TO|INSIDE-THE-PARK/.test(R)) x.hr++;
    if(c.la!=null){ x[laType(c.la).toLowerCase()]++; x.laS+=c.la; } if(c.ev){ x.evS+=c.ev; x.evN++; if(c.ev>=95) x.hard++; } }
  return Object.values(M).map(x=>({Swing:x.Swing, Swings:x.sw, 'At strikes%':pc(x.strike/x.sw), 'Whiff%':pc(x.miss/x.sw), 'Contact%':pc(x.con/x.sw), 'Pulled it off%':pc((x.con-x.mis)/x.con), 'Foul%':pc(x.foul/x.con), 'Balls in play':x.bip, H:x.h, '2B':x.b2, '3B':x.b3, HR:x.hr, 'AVG on BIP':r3(x.h/x.bip), 'SLG on BIP':r3((x.h+x.b2+2*x.b3+3*x.hr)/x.bip), 'HR%':pc(x.hr/x.bip),
    'Avg EV':f1(x.evS/x.evN), 'Avg LA':f1(x.laS/(x.gb+x.ld+x.fb+x.pu)), 'Hard hit%':pc(x.hard/x.evN), 'GB%':pc(x.gb/x.bip), 'LD%':pc(x.ld/x.bip), 'FB%':pc(x.fb/x.bip), 'PU%':pc(x.pu/x.bip)})); }
/* ---- the viewer ---- */
function tsRen(games, both){ return games.map(g0=>{ const g=JSON.parse(JSON.stringify(g0)), L=t=>both?'Both teams':g0.teams[t]+' total';
    for(const q of g.pa){ q.b=L(q.bt); q.p=L(1-q.bt); } for(const c of g.log){ c.b=L(c.h); c.p=L(1-c.h); c.sty=L(c.h); }
    const box={}; for(let t=0;t<2;t++) for(const n of g0.ros[t]){ const bx=g0.box[n]||{}, k=L(t), o=box[k]||(box[k]={R:0,RBI:0}); o.R+=bx.R|0; o.RBI+=bx.RBI|0; }
    g.box=box; g.ros=both?[[L(0)],[]]:[[L(0)],[L(1)]]; if(both) g.teams=['',''].map((_,i)=>g0.teams[i]===g0.teams[1-i]?g0.teams[i]:'');   /* one row for both */
    return g; }); }
function tsTotals(fn, games, team){ const out=[]; const ts=[...new Set(games.flatMap(g=>g.teams))].filter(t=>!team||t===team);
  for(const t of ts) for(const r of fn(tsRen(games,false),t)){ r._tot=1; out.push(r); }
  if(!team && ts.length>1){ for(const r of fn(tsRen(games,true),null)){ r._tot=2; r.Team=''; if('Name' in r) r.Name='Both teams'; out.push(r); } }
  return out; }
function tsView(){ let W=document.getElementById('tsWrap'); if(!W){ W=document.createElement('div'); W.id='tsWrap'; document.body.appendChild(W);
    const st=document.createElement('style'); st.textContent=`#tsWrap{position:fixed;inset:0;z-index:9999;background:#0b1117;color:#e8edf2;font:13px/1.35 system-ui,sans-serif;display:flex;flex-direction:column;padding:12px 16px;box-sizing:border-box}
#tsWrap .tsBar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px} #tsWrap .tsTitle{margin:0 12px 0 0;font:800 24px 'Barlow Condensed',system-ui;letter-spacing:.05em}
#tsWrap button,#tsWrap select{font:inherit;background:#1d2733;color:#e8edf2;border:1px solid #3a4a5c;border-radius:8px;padding:5px 11px;cursor:pointer} #tsWrap button.on{background:#e0283a;color:#fff;border-color:#ff4d5a}
#tsWrap .tsBody{flex:1;overflow:auto;border:1px solid #2a3542;border-radius:8px} #tsWrap table{border-collapse:collapse;white-space:nowrap} #tsWrap th{position:sticky;top:0;background:#16202b;cursor:pointer;padding:6px 8px;text-align:right;border-bottom:1px solid #3a4a5c}
#tsWrap td{padding:4px 8px;text-align:right;border-bottom:1px solid #1c2631} #tsWrap td:first-child,#tsWrap th:first-child,#tsWrap td:nth-child(2),#tsWrap th:nth-child(2){text-align:left} #tsWrap th:first-child,#tsWrap td:first-child{position:sticky;left:0;background:#0f161e} #tsWrap tr:hover td{background:#18222d}
#tsWrap .note{opacity:.75;padding:10px} #tsWrap tr.tsTot1 td{font-weight:700;background:#142231;border-top:2px solid #3a4a5c} #tsWrap tr.tsTot2 td{font-weight:800;background:#1d2d40;color:#ff4d5a} #tsToast{position:fixed;top:54px;left:50%;transform:translateX(-50%);z-index:10000;background:#e0283a;color:#fff;font:700 15px system-ui;padding:8px 16px;border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,.5);transition:opacity .4s} #tsWrap select,#tsWrap button{width:auto!important;max-width:none!important;height:auto!important;min-width:0!important;display:inline-block!important;margin:0!important;flex:none!important;position:static!important}
#tsWrap canvas{width:760px!important;height:auto!important;max-width:100%!important;aspect-ratio:760/620} #tsWrap textarea{width:100%;height:120px;margin-top:8px;background:#0f161e;color:#e8edf2;border:1px solid #3a4a5c;border-radius:6px}`; document.head.appendChild(st); }
  const games=tsGames(), live=TS.log.length?[tsThisGame()]:[]; let tab=W.dataset.tab||'Batting', src=W.dataset.src||'saved', team=W.dataset.team||'', sortK=W.dataset.sort||'', who=W.dataset.who||'';
  const G=()=>src==='saved'?games:src==='live'?live:games.concat(TS.saved?[]:live), teams=[...new Set(G().flatMap(g=>g.teams))];
  const rowsFor=()=>{ const tm=team||null, fn=tab==='Batting'?tsBat:tab==='Pitching'?tsPit:tab==='Swing types'?tsSwingTypes:null;
    if(fn){ const r=fn(G(),tm); return r.length?r.concat(tsTotals(fn,G(),tm)):r; }
    const gs=G().filter(g=>!tm||g.teams.includes(tm)), r=gs.map(g=>({Game:g.date, Visitors:g.teams[0]+' '+g.runs[0], Home:g.teams[1]+' '+g.runs[1], Pitches:g.log.length, PA:g.pa.length, id:g.id}));
    if(r.length){ const tms=[...new Set(gs.flatMap(g=>g.teams))].filter(t=>!tm||t===tm);   /* DW 2026-11-22: totals */
      for(const t of tms){ let runs=0, opp=0, w=0, l=0, pit=0, pa=0, n=0; for(const g of gs){ const i=g.teams.indexOf(t); if(i<0) continue; n++; runs+=g.runs[i]; opp+=g.runs[1-i]; if(g.runs[i]>g.runs[1-i]) w++; else if(g.runs[i]<g.runs[1-i]) l++; pit+=g.log.filter(c=>c.h===i).length; pa+=g.pa.filter(q=>q.bt===i).length; }
        r.push({Game:t+' total', Visitors:n+(n===1?' game, ':' games, ')+w+'-'+l, Home:'Runs '+runs+', allowed '+opp, Pitches:pit, PA:pa, _tot:1}); }
      if(!tm && tms.length>1) r.push({Game:'Both teams', Visitors:gs.length+(gs.length===1?' game':' games'), Home:'Runs '+gs.reduce((a,g)=>a+g.runs[0]+g.runs[1],0), Pitches:gs.reduce((a,g)=>a+g.log.length,0), PA:gs.reduce((a,g)=>a+g.pa.length,0), _tot:2}); }
    return r; };
  const draw=()=>{ W.dataset.tab=tab; W.dataset.src=src; W.dataset.team=team; W.dataset.sort=sortK; W.dataset.who=who; const rows=rowsFor();
    const tabs=['Batting','Pitching','Swing types','Spray chart','Games'].map(t=>`<button data-tab="${t}" class="${t===tab?'on':''}">${t}</button>`).join('');
    let body='';
    if(tab==='Spray chart'){ const names=[...new Set(G().flatMap(g=>g.pa.filter(q=>!team||g.teams[q.bt]===team).map(q=>q.b)))].sort(); body=`<div style="padding:10px"><select id="tsWho"><option value="">Everyone</option>${names.map(n=>`<option ${n===who?'selected':''}>${n}</option>`).join('')}</select>
      <span style="margin-left:12px"><b style="color:#9aa7b4">●</b> out <b style="color:#3ddc84">●</b> single <b style="color:#4aa8ff">●</b> double <b style="color:#c77dff">●</b> triple <b style="color:#ff4d4d">●</b> home run <b style="color:#ff4d5a">●</b> safe on error / other</span><br><canvas id="tsSpray" width="760" height="620" style="max-width:100%;margin-top:8px;background:#0b1a10;border-radius:8px"></canvas></div>`; }
    else if(!rows.length) body='<div class="note">No games yet. At the end of a game the box score asks whether to save it here. "This game" shows the game you are playing now.</div>';
    else { let cols=Object.keys(rows[0]).filter(k=>k!=='id'&&k!=='_tot'); const tots=rows.filter(r=>r._tot); rows.splice(0,rows.length,...rows.filter(r=>!r._tot)); if(sortK && cols.includes(sortK)){ const num=v=>{ const n=parseFloat(String(v).replace('%','')); return isNaN(n)?-1e9:n; }; rows.sort((a,b)=>typeof a[sortK]==='string'&&isNaN(parseFloat(a[sortK]))?String(a[sortK]).localeCompare(String(b[sortK])):num(b[sortK])-num(a[sortK])); }
      rows.push(...tots); body=`<table><thead><tr>${cols.map(c=>`<th data-k="${c}">${c}</th>`).join('')}${tab==='Games'?'<th></th>':''}</tr></thead><tbody>${rows.map(r=>`<tr${r._tot?` class="tsTot${r._tot}"`:''}>${cols.map(c=>`<td>${r[c]??''}</td>`).join('')}${tab==='Games'&&src!=='live'&&!r._tot?`<td><button data-del="${r.id}">Delete</button></td>`:''}</tr>`).join('')}</tbody></table>`; }
    W.innerHTML=`<div class="tsBar"><b class="tsTitle">TEST STATS</b>${tabs}<select id="tsSrc"><option value="saved" ${src==='saved'?'selected':''}>Saved games (${games.length})</option><option value="live" ${src==='live'?'selected':''}>This game</option><option value="all" ${src==='all'?'selected':''}>Saved + this game</option></select>
      <select id="tsTeam"><option value="">Both teams</option>${teams.map(t=>`<option ${t===team?'selected':''}>${t}</option>`).join('')}</select><button id="tsCsv">Copy as CSV</button><span style="flex:1"></span><button id="tsX">Close ✕</button></div><div class="tsBody">${body}</div><div id="tsMsg"></div>`;
    W.querySelector('#tsX').onclick=()=>{ W.remove(); try{ const mb=document.getElementById('btnMenu'); if(mb && !document.querySelector('header.open')){ mb.setAttribute('aria-expanded','false'); mb.innerHTML='&#9662; Menu'; } }catch(e){} }; W.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{ tab=b.dataset.tab; sortK=''; draw(); });
    W.querySelector('#tsSrc').onchange=e=>{ src=e.target.value; draw(); }; W.querySelector('#tsTeam').onchange=e=>{ team=e.target.value; draw(); };
    W.querySelectorAll('th[data-k]').forEach(th=>th.onclick=()=>{ sortK=th.dataset.k; draw(); });
    W.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{ const id=Number(b.dataset.del); const g=tsGames().filter(x=>x.id!==id); try{ localStorage.setItem(TS.KEY, JSON.stringify(g)); }catch(e){} games.splice(0,games.length,...g); draw(); });
    W.querySelector('#tsCsv').onclick=()=>{ const toast=m=>{ let t=document.getElementById('tsToast'); if(!t){ t=document.createElement('div'); t.id='tsToast'; W.appendChild(t); } t.textContent=m; t.style.opacity='1'; clearTimeout(t._h); t._h=setTimeout(()=>{ t.style.opacity='0'; },2600); };
      const rs=tab==='Spray chart'?tsSprayRows(G(),team,who):rowsFor(); if(!rs.length){ toast('Nothing to copy on this page yet.'); return; } const cols=Object.keys(rs[0]).filter(k=>k!=='id'&&k!=='_tot'); const csv=[cols.join(',')].concat(rs.map(r=>cols.map(c=>{ const v=String(r[c]??''); return /[,"]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; }).join(','))).join('\n');
      let ok=false; const ta=document.createElement('textarea'); ta.value=csv; W.querySelector('#tsMsg').innerHTML=''; W.querySelector('#tsMsg').appendChild(ta); ta.select(); try{ ok=document.execCommand('copy'); }catch(e){} try{ if(navigator.clipboard) navigator.clipboard.writeText(csv).catch(()=>{}); }catch(e){}
      const m=document.createElement('div'); m.className='note'; m.textContent=ok?'Copied. Paste it into a sheet.':'Select the text below and copy it.'; W.querySelector('#tsMsg').prepend(m); toast(ok?'Copied '+rs.length+' rows. Paste it into a sheet.':'Could not copy by itself: the text is at the bottom of this page to select and copy.'); };
    if(tab==='Spray chart'){ W.querySelector('#tsWho').onchange=e=>{ who=e.target.value; draw(); }; tsSprayDraw(W.querySelector('#tsSpray'), G(), team, who); } };
  draw(); }
function tsSprayRows(games, team, who){ const out=[]; for(const gm of games) for(const q of gm.pa){ if(q.x==null||(!q.x&&!q.y)||/FOUL/.test(q.res)) continue; if(team && gm.teams[q.bt]!==team) continue; if(who && q.b!==who) continue;
    out.push({Game:gm.date, Batter:q.b, Team:gm.teams[q.bt], Result:q.res, Type:laType(q.la,q.res), x:Math.round(q.x), y:Math.round(q.y), Distance:Math.round(Math.hypot(q.x,q.y)), 'Outs on play':q.po|0, EV:q.ev||'', LA:q.la??''}); } return out; }
function tsSprayDraw(cv, games, team, who){ const g=cv.getContext('2d'), Wc=cv.width, Hc=cv.height, k=Hc/440, ox=Wc/2, oy=Hc-24, P=(x,y)=>[ox+x*k, oy-y*k];
  let L=325, C=385; try{ if(typeof PARK!=='undefined'&&PARK){ L=PARK.LF||L; C=PARK.CF||C; } }catch(e){}
  g.fillStyle='#0b1a10'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#2f6b3a'; g.lineWidth=2; g.beginPath(); const fr=a=>{ const t=Math.abs(a)/45; return C+(L-C)*t; }; for(let a=-45;a<=45;a+=1){ const r=fr(a), rad=a*Math.PI/180, [x,y]=P(r*Math.sin(rad), r*Math.cos(rad)); a===-45?g.moveTo(x,y):g.lineTo(x,y); } g.stroke();
  g.strokeStyle='#8a7a5a'; g.beginPath(); const b=75/Math.SQRT2; [[0,0],[b,b],[0,2*b],[-b,b],[0,0]].forEach(([x,y],i)=>{ const [X,Y]=P(x,y); i?g.lineTo(X,Y):g.moveTo(X,Y); }); g.stroke();
  g.strokeStyle='#d8d8d8'; g.lineWidth=1; g.beginPath(); [[-1,1],[1,1]].forEach(([sx])=>{ const [x0,y0]=P(0,0), [x1,y1]=P(sx*L*Math.SQRT1_2, L*Math.SQRT1_2); g.moveTo(x0,y0); g.lineTo(x1,y1); }); g.stroke();
  let n=0; for(const gm of games) for(const q of gm.pa){ if(q.x==null||(!q.x&&!q.y)||/FOUL/.test(q.res)) continue; if(team && gm.teams[q.bt]!==team) continue; if(who && q.b!==who) continue; const R=q.res;
    const col=/^SINGLE/.test(R)?'#3ddc84':/^DOUBLE|GROUND-RULE/.test(R)?'#4aa8ff':/^TRIPLE/.test(R)?'#c77dff':/^HOME RUN TO|INSIDE-THE-PARK/.test(R)?'#ff4d4d':/OUT/.test(R)?'#9aa7b4':'#ff4d5a'; const [X,Y]=P(q.x,q.y); g.fillStyle=col; g.beginPath(); g.arc(X,Y,4,0,Math.PI*2); g.fill(); n++; }
  g.fillStyle='#e8edf2'; g.font='13px system-ui'; g.fillText(n+' balls in play (where each one first landed)',12,20); }
/* end-of-game question in the box score, and the button in Menu > Rules */
document.addEventListener('click',e=>{ const y=e.target.closest&&e.target.closest('.tsYes'), n=e.target.closest&&e.target.closest('.tsNo'); if(!y&&!n) return; e.stopPropagation(); const box=e.target.closest('.tsAsk');
  if(y){ const ok=tsSave(); if(box) box.innerHTML=ok?'SAVED TO THE TEST STATS DATABASE.':'COULD NOT SAVE (THIS BROWSER IS FULL OR BLOCKS STORAGE).'; } else { TS.saved=true; if(box) box.innerHTML='NOT SAVED.'; } }, true);
setTimeout(()=>{ try{ const o=JSON.parse(localStorage.getItem(TS.CUR)||'null'); const fresh=S.inning===1&&!S.half&&!S.outs&&!S.order&&!teamRuns(0)&&!teamRuns(1); if(o && !fresh){ TS.log=o.log||[]; TS.pa=o.pa||[]; TS.cur=TS.log[TS.log.length-1]||null; } else tsReset(); }catch(e){}
  const b=document.getElementById('btnTestStats'); if(b) b.onclick=e=>{ e.target.blur(); try{ document.querySelector('header').classList.remove('open'); }catch(_){} tsView(); }; },0);

window.__pullDeg=e=>e<=15?e*0.8:e<=45?12+(e-15)*14/30:e<=120?26+(e-45)*14/75:e<=150?40+(e-120)/6:45+(e-150)*0.3;   /* pulltime 2026-12-12 */ /* ms early (or late) -> degrees; 45 ms = 26 deg; DW 2026-12-12: about 15% pulled and 15% pushed for average timing */   /* DW 2026-12-02: ms early -> degrees of pull */
/* keyperfect 2026-12-17 (DW): every swing key has its own perfect. Middle power, backspin and the rest: right on time. Pull power (7 righty / 9 lefty): 30 ms early.
   Push power (9 righty / 7 lefty): 30 ms late. Gap and go: 15 ms early (pull gap) or 15 ms late (other gap), whichever the swing is closer to. d0 = ms vs on time (pitch location counted). */
window.__keyPerfect=function(d0){ const SW=SWINGS[swingType]||{}; if(SW.aim==='pp') return ((SW.side||HAND())===HAND())?-30:30; if(SW.aim==='gap') return d0<0?-15:15; return 0; };
const CURVE_KEYS={power:1, ppL:1, ppR:1, gap:1, cut:1};
/* swrate 2026-12-17 (DW): in BP and games (not the derby) a better swing rating means fewer accidental homers on the keys that aren't trying for one.
   Line Drive, Pull/push for hit and Hit a Hole use the average of that swing's rating and Keep It In; Keep It In uses its own; Gap and Go its own.
   Returns RF: 1 = Major (no change), below 1 = tighter and lower launch, above 1 = looser and higher. */
window.__swRate=function(){ try{ if(window.__derbyOn || window.__swRateOff) return 1; const N={line:'Line Drive', gap:'Gap and Go', pull:'Pull/Push', hole:'Hit a Hole', keep:'Keep It In'}[swingType]; if(!N) return 1;
  const b=curBatter(), A=(b&&b.abil)||{}, val=n=>{ const t=A[n]; return (t&&TIER_VALUE[t]!=null)?TIER_VALUE[t]:TIER_VALUE['Major']; };
  let v=val(N); if(swingType==='line'||swingType==='pull'||swingType==='hole') v=(v+val('Keep It In'))/2;
  const m=TIER_VALUE['Major'], K=window.__swRateK??0.6;
  return v>=m ? 1-K*(v-m)/(99-m) : 1+K*(m-v)/(m-1); }catch(e){ return 1; } };
/* withpitch 2026-12-17 (DW): going with the pitch is rewarded, going against it costs. Pull power (7 righty / 9 lefty) likes inside pitches,
   push power (9 righty / 7 lefty) likes outside pitches: up to +/-6 mph exit speed (DW picked 6) at the edge of the zone (11 in off center), nothing within 3 in.
   Gap and Go Power: half (pull gap likes inside, the other gap outside). Middle power: likes the middle. Other swings: no change. Balls past the edge count as the edge. */
window.__gwPitch=function(insIn,KP){ if(window.__gwOff) return 0; const SW=SWINGS[swingType]||{}; let A=0, pull=0;
  const a=Math.abs(insIn), A0=window.__gwA??6;
  if(swingType==='power') return A0*(a<=3?1:Math.max(-1,1-(a-3)/4));   /* DW 2026-12-17: Middle power: +6 right down the middle (within 3 in), 0 at 7 in, -6 at the edge (11 in) */
  if(SW.aim==='pp'){ A=A0; pull=((SW.side||HAND())===HAND())?1:-1; } else if(SW.aim==='gap'){ A=A0/2; pull=KP<0?1:-1; } else return 0;
  const m=Math.max(0,Math.min(1,(a-3)/8))*Math.sign(insIn); return A*pull*m; };
/* scottrate 2026-12-23 (DW): home runs per at-bat to use in the HR derby for a hitter with too few baseball-field at-bats. Scott is 5 for 20 (25%); hitters like him drop to about 17.5%. Derby only: his real stats and regular games are unchanged. */
/* yoderrate 2026-12-23 (DW): "Give David Yoder half of his softball field home run percentage for his baseball field percentage". Used on every baseball field, derby and regular games; his real stats shown (1 for 99) are unchanged. */
const BF_HR_RATE={'Tyler Lindsay':0.08, 'Jacob Zachmann':0.08 /* no baseball-field stats: the 8% minimum */, 'Chase Churchill':0.08, 'Mossy Mueller':0.08, 'Isaiah Worlow':0.10 /* DW 2026-12-24 */, 'David Yoder':111/528/2 /* 21.0% on softball fields, so 10.5% */,
  'Jerry Williams':0.09 /* DW 2026-12-24: "make jerry williams 9% power" (real: 3 for 87, 3.4%) */,
  'Mark Carucci':0.08 /* DW 2026-12-24: 8% in real events (no baseball-field at-bats of his own) */};
/* hitnowrate 2026-12-24 (DW): "give him 16% power in hit now but 8% in real events". Used only in the Hit Now practice screen. */
const HITNOW_HR_RATE={'Mark Carucci':0.16};
const IS_HITNOW=/[?&]hn=1(&|$)/.test(location.search);   /* the lobby adds hn=1 only when it opens Hit Now, so an event somebody names "Hit Now" doesn't count */
function dwHrRate(b){ return (IS_HITNOW&&HITNOW_HR_RATE[b.name])||(window.__derbyOn&&DERBY_HR_RATE[b.name])||BF_HR_RATE[b.name]||0; }
const DERBY_HR_RATE={'Robbie Scott':0.175,
  'Chris Seise':0.185 /* DW 2026-12-23: real rate is 7 for 46 (15.2%), "Seise has more raw power, increase him to 18.5%" */};
/* derbymin 2026-12-24 (DW): "all men players that go in the derby should have a minimum 8% power". Derby only; real stats shown and regular games are unchanged. */
const DERBY_MIN_HR=0.08;
function derbyMinRate(b){ try{ return window.__derbyOn && b && !(window.__WOMEN&&window.__WOMEN.has(String(b.name).trim().toLowerCase())) ? DERBY_MIN_HR : 0; }catch(e){ return 0; } }
function derbyBasePw(b, batterValue, soft){   /* daypow 2026-12-20: the hitter's power before the daily roll (moved out of battedBall, same math) */
  let pw = (b&&b.power!=null) ? TUNE.powW*b.power+(1-TUNE.powW)*batterValue : batterValue;
  const BF=parkLine(b,soft), bfOK=BF&&Number(BF.AB)>=1;   /* realratio 2026-12-13 (DW): real ratios at any number of at-bats (was 30+) */
  if(bfOK){ const fix=BF===b.bf&&dwHrRate(b), hrR=Math.max(fix||Number(BF.HR)/Number(BF.AB),derbyMinRate(b)); pw = (1-TUNE.bfW)*pw + TUNE.bfW*Math.max(30,Math.min(99, 40+170*hrR)); }
  else if(b&&!b.bf&&dwHrRate(b)) pw = (1-TUNE.bfW)*pw + TUNE.bfW*(40+170*dwHrRate(b));   /* no baseball-field at-bats, but DW set his rate */
  else if(derbyMinRate(b)) pw = Math.max(pw, (1-TUNE.bfW)*pw + TUNE.bfW*(40+170*derbyMinRate(b)));   /* no baseball-field at-bats: the minimum can only raise him */
  pw -= 4*Math.max(0,1-Math.abs(pw-70)/20);   /* nocut 2026-12-13: DW removed the temporary Honeycutt/Harris -7% */   /* crosswind 2026-12-07 (DW): mid power hitters slightly less distance */
  return pw; }
window.__fieldPower=function(b,soft){ return TIERS[tierOf(derbyBasePw(b,TIER_VALUE[TIERS[tierOf(b.bat)]],!!soft))]; };   /* softfields 2026-12-22 (DW): his power level on baseball fields or softball fields, for the player pages */
window.__DAYPOW_CAP = 98.2;   /* daypow 2026-12-20 (DW): Kyle Pearson's derby power before the daily roll; nobody may go over it */
window.__dayPowTable = [[5,-6,'Cold day'],[20,-3,'Off day'],[40,-1,'Slightly off'],[60,0,'Normal day'],[80,1,'Slightly up'],[95,3,'Good day'],[100,6,'Hot day']];   /* DW 2026-12-20: roll 1-5 -6, 6-20 -3, 21-40 -1, 41-60 0, 61-80 +1, 81-95 +3, 96-100 +6 */
window.__dayKey = function(t){ const d=new Date((t==null?Date.now():t)-60000);   /* the day turns over at 12:01 AM ET */
  try{ return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(d); }catch(e){ return d.toISOString().slice(0,10); } };
window.__dayRoll = function(name, key){   /* same roll on every computer: a hash of the ET day + hitter's name, 1-100 */
  let h=2166136261>>>0; const s=String(key||window.__dayKey())+'|'+String(name||'');
  for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; }
  h^=h>>>16; h=Math.imul(h,0x85ebca6b)>>>0; h^=h>>>13; h=Math.imul(h,0xc2b2ae35)>>>0; h^=h>>>16;
  return 1+((h>>>0)%100); };
{ const _dk=new WeakMap();
  window.__dayPow = function(name){   /* the day is locked when a derby starts, so an event that runs past midnight keeps one roll */
    let key=null; try{ const st=(typeof DB!=='undefined'&&DB&&DB.st)||null; if(st){ key=_dk.get(st); if(!key){ key=window.__dayKey(); _dk.set(st,key); } } }catch(e){}
    if(!key) key=window.__dayKey();
    const roll=window.__dayRoll(name,key), row=window.__dayPowTable.find(r=>roll<=r[0]);
    return {roll, add:row[1], label:row[2], key}; }; }
function battedBall(res, dMs, batterValue){
  const SPRq=window.__SPR||{}, FREE=SPRq.free??45, insIn=-res.offsetIn*HAND(), tgtMs=-insIn*(SPRq.loc??4), dT0=dMs-tgtMs, KP=window.__keyPerfect?window.__keyPerfect(dT0):0, dT=dT0-KP, FREEq=(swingType==='power'&&dT<0)?FREE+15:FREE;   /* pptime 2026-12-14 (DW): pull power's sweet spot is ~30 ms early; pure power can pull up to 60 ms early free */   /* DW 2026-11-23: inside pitch = meet it out front (early, pulled); outside = let it get deep (late, pushed). Timing is judged against what THIS pitch needs */
  window.__lastTiming={d:dT, ins:insIn, lbl:Math.abs(dT)<=15?'perfect timing':Math.abs(dT)<=FREEq?'good timing':Math.abs(dT)<=FREE*2?'ok timing':'bad timing'};
  const qt = Math.max(0, 1-Math.max(0,Math.abs(dT)-FREEq)/(HIT.goodTimingMs*(SWINGS[swingType]||SWINGS.line).win));   /* DW 2026-11-23 whole field: free window each way */                  // timing quality
  const dd = (res.depthIn-(PLATE_BACK_IN+ZONE_DEEP_IN/2))/12;                 // ft deeper (+) or shorter (-) than the middle of the zone
  const ql = Math.max(0, 1 - (Math.abs(res.offsetIn)/HIT.sideIn*0.2 + Math.abs(dd)*0.15 + Math.max(0,res.peakHeight-10)*0.2));
  const bad = !res.isStrike;   /* DW: chasing a pitch that isn't a strike makes worse contact and a less controlled hit */
  const kn = !!res.knuckle;   /* DW: a knuckleball is harder to square up than a spinner */
  const PBK = window.__derbyOn ? (window.__PBk||{w:20,q:0.16,e:0.27,cap:0.14,gb:0.2}) : {w:15,q:0.05,e:0.08,cap:0.04,gb:0.6};   /* steep 2026-12-17 (DW): in the derby, timing within 20 ms is squared up much more often */
  const PERF = Math.abs(dT)<=PBK.w && res.isStrike;   /* perfecthr 2026-12-16 (DW): perfect timing should give a few more home runs */
  const q = Math.min(1, Math.max(0, (PERF?PBK.q:0) + 0.6*qt + 0.4*ql + gauss()*0.06 - (bad ? 0.15+0.15*Math.random() : 0) - (kn ? 0.015+0.06*(res.kq||0.6)+0.02*Math.random() : 0)));   /* DW: a really good knuckler costs the hitter a little vs a tumbler */
  const BF=parkLine(curBatter()), bfOK=BF&&Number(BF.AB)>=1;   /* realratio 2026-12-13 (DW): real ratios at any number of at-bats (was 30+) */   /* DW 2026-11-19: Deaconess plays like the non-baseball fields, so it uses that line */   /* DW 2026-11-18: lean on his real baseball-field line too (home runs per at-bat -> pop, average -> how often he squares it up) */
  let pw = derbyBasePw(curBatter(), batterValue);   /* daypow 2026-12-20: the power math is unchanged, just moved into derbyBasePw (below) so the derby box can use it too */
  if(window.__derbyOn && window.__dayPow){ const DP=window.__dayPow(curBatter()&&curBatter().name); pw=Math.min(window.__DAYPOW_CAP, pw+DP.add); window.__lastDayPow=DP; }   /* daypow 2026-12-20 (DW): HR Derby only. Daily 1-100 roll at 12:01 AM ET gives -6..+6 power; nobody goes over Kyle Pearson's 98.2 */   /* DW 2026-11-18: exit speed follows the Power rating */
  const evMax = TUNE.ev0 + TUNE.evK*pw/99, evMin = evMax*TUNE.evMinF;                  // DW: pros hit 90-118 mph; Rec tops out about 84
  const SW = SWINGS[swingType] || SWINGS.line;
  let ev = Math.min(118, Math.round(Math.max(evMin-6, Math.min(evMax*SW.ev+1, (evMin + (evMax-evMin)*q + gauss()*2.5)*SW.ev))));   // DW: never over 118
  { const GW=window.__gwPitch?window.__gwPitch(insIn,KP):0; if(GW) ev=Math.min(118, Math.round(ev+GW)); window.__lastGW=GW; }   /* withpitch 2026-12-17 (DW) */
  const eMs = SW.aim==='pp' ? Math.min(0,dT) : swingType==='power' ? (dMs>=-60?0:dMs<-100?dMs:(dMs+60)*2.5) : Math.min(0,dMs);   /* pptime: early roll-over judged from each swing's own sweet spot */
  const RF=window.__swRate?window.__swRate():1;   /* swrate 2026-12-17 */
  let la = SW.la + gauss()*SW.sd + dd*6 + eMs/HIT.goodTimingMs*12 + gauss()*18*(1-q);   // deep pitches get under it, early swings roll over
  if(RF!==1) la = SW.la + (la-SW.la)*RF + (RF-1)*(window.__swRateLA??12);   /* swrate: a good rating keeps the launch near what the key asks for */
  la = Math.round(Math.max(-8, Math.min(70, la)));
  // DW: timing decides the direction. Lefty: early pulls to right field (+), on time goes up the middle-right,
  // late goes the other way to left (-), about 30 deg per 0.1 s; a righty is the mirror. Location only nudges it.
  let spray = HAND()*(dMs<0 ? window.__pullDeg(-dMs) : (0 - Math.max(window.__pullDeg(dMs), dMs/100*((window.__SPR||{}).deg??45)))) - res.offsetIn*0.35 + gauss()*((window.__SPR||{}).noise??4);   // DW 2026-11-19: more forgiving: on time = up the middle, 45 deg per 0.1 s early (pull) or late (push)   // offsetIn<0 = toward the lefty's box, so inside pulls either way
  // the swing's aim: gap = the gap on the side the timing sends it, line = down that line (pull early / push late), hole = between infielders, center = up the middle
  const raw=spray, side = Math.sign(spray)||HAND();
  if(SW.aim==='gap'){ const gs=KP<0?HAND():-HAND(); spray = gs*(21+gauss()*5*RF)*0.6 + spray*0.4; }   /* keyperfect: early = pull gap, late = the other gap */
  if(SW.aim==='pp'){ const ppOK = qt>0.6 && !bad && Math.abs(dT)<=45, PS=SW.side||HAND();   /* pptime: on time (dT 30) is still a good pull */ spray = ppOK ? PS*(35+gauss()*5) + (spray-PS*35)*0.1 : PS*Math.abs(spray)*0.6 + spray*0.4; }   /* DW 2026-12-05: pull power into the pull field; late or a bad pitch goes where the timing sends it */   /* DW 2026-12-02: timing decides; the gap swing only leans */
  const lineGood = SW.aim==='line' && qt>0.6 && !bad;   // DW 2026-11-19: key 6 only finds the line when the timing is fairly right on a good pitch
  if(SW.aim==='line')   spray = lineGood ? side*(35+gauss()*5*RF) + (spray-side*35)*0.2 : side*(38+gauss()*11*RF) + (spray-side*38)*0.35;    // hugs the line; mistimed or a bad pitch = often foul
  if(SW.aim==='hole')   spray = side*(14+Math.random()*12) + gauss()*3;        // 3B/SS hole or 1B/2B hole
  if(SW.aim==='center') spray = spray*0.55;
  { const T=bfTend(); if(T){   /* real tendencies: each hitter's own mix of grounders, liners, flies and pop-ups (from his baseball-field line) pulls the launch toward his kind of swing */
      const ty=pickType(T.mix), LA={GB:[-6,6],LD:[7,19],FB:[20,TUNE.fbTop],PU:[44,64]}[ty], laT=LA[0]+Math.random()*(LA[1]-LA[0]);
      const wP=(TUNE.wP[swingType]??0.5)*(ty==='PU'&&q>0.75?0.3:1);
      la = la*(1-wP) + laT*wP;
      /* nopull 2026-12-13 (DW): no pull/oppo habit; direction comes only from timing and the swing key */
      la = Math.round(Math.max(-8,Math.min(70,la))); } }
  { let k=1; try{ const T=bfTend(); if(T) k=Math.max(0.4,Math.min(1.8,T.gb/0.32)); }catch(e){} const pg=Math.min(0.85,(TUNE.gbAdd*k+(SW.aim==='hole'?TUNE.gbHoleSwing:0))*(1-0.5*q))*(PERF?PBK.gb:1);
    if(la>=8 && Math.random()<pg){ la=Math.round(-6+Math.random()*13); }
    else if(la>=8 && !window.__derbyOn && !window.__bpOn && Math.random()<((typeof HR_LIMIT!=='undefined'&&HR_LIMIT>0)?0.085:0.04)){ la=Math.round(-6+Math.random()*13); } }   /* DW 2026-11-25: 5% more grounders */   /* DW 2026-11-23: more grounders, by each hitter's own ground-out rate, and more when he's trying to hit a hole */
  if(la<8 && Math.abs(spray)<44 && Math.random()<(SW.aim==='hole'?TUNE.gbHoleAim:TUNE.gbHole)){ try{ const L=(window.FIELD3D&&FIELD3D.FIELDERS&&FIELD3D.FIELDERS.list||[]).filter(f=>f.kind==='IF').map(f=>Math.atan2(f.x,f.y)*180/Math.PI).sort((a,b)=>a-b);
      if(L.length>=2){ const H=[]; for(let i=0;i+1<L.length;i++) H.push((L[i]+L[i+1])/2); let best=H[0]; for(const h of H) if(Math.abs(h-spray)<Math.abs(best-spray)) best=h; spray=best+gauss()*2.5; } }catch(e){} }   /* DW 2026-11-23: seeing-eye grounders through the holes */
  if(bad){ if(Math.random()<0.45) spray=raw; spray += gauss()*12; la += gauss()*10; la=Math.round(Math.max(-8,Math.min(70,la))); }   /* off the plate: often can't hit it where he wants */
  if(!bad && Math.abs(dT)<=15) spray=Math.max(-(window.__fairCap??43), Math.min(window.__fairCap??43, spray));   /* fairtime 2026-12-20 (DW): right on time never drifts foul; fouls only come from a missed execution roll below */
  /* DW 2026-11-18: the swing is what he is TRYING to do. Whether he pulls it off depends on how good he is, how good the pitch was
     (location, timing, knuckler), and he can still top it, pop it up, hit a lazy fly, bloop it or foul it off. */
  let skill0=batterValue/99; if(bfOK){ const av=Number(BF.H)/Number(BF.AB); skill0=(1-TUNE.bfW)*skill0 + TUNE.bfW*Math.max(0.2,Math.min(1,(av-0.40)/0.36)); }
  const pExec=Math.max(0.12, Math.min(TUNE.execMax+(PERF?PBK.cap:0), (PERF?PBK.e:0) + TUNE.exec0 + TUNE.execS*skill0 + TUNE.execQ*q - (kn?0.07:0) - (bad?0.1:0) - (swingType==='cut'?0.08:0)));   /* cutmiss 2026-12-13 (DW): the backspin swing mishits more */
  let mishit=null, evMul=1; const gwF=Math.max(-1,Math.min(1,(window.__lastGW||0)/(window.__gwA??6)))*(window.__gwM??0.15);   /* withpitch: up to 15% fewer (with) or more (against) mishits */
  if(Math.random()>Math.min(1,pExec*(1+gwF))){
    const w=[['topped',0.30],['popup',0.17],['weakfly',0.21],['blooper',0.15],['foul',0.17]]; let r=Math.random()*w.reduce((a,b)=>a+b[1],0); for(const [k,v] of w){ r-=v; if(r<=0){ mishit=k; break; } } mishit=mishit||'topped';
    if(mishit==='topped'){ la=-7+Math.random()*12; evMul=0.72+0.22*Math.random(); spray+=gauss()*10; }
    else if(mishit==='popup'){ la=54+Math.random()*18; evMul=0.6+0.2*Math.random(); spray=spray*0.5+gauss()*14; }
    else if(mishit==='weakfly'){ la=30+Math.random()*16; evMul=0.68+0.16*Math.random(); }
    else if(mishit==='blooper'){ la=20+Math.random()*14; evMul=0.55+0.15*Math.random(); spray+=gauss()*8; }
    else { const sd=Math.sign(spray)||HAND(); spray=sd*(48+Math.random()*24); la=Math.max(-5,la+gauss()*14); evMul=0.7+0.3*Math.random(); try{ if(window.__lastTiming) window.__lastTiming.lbl='fouled it off'; window.__swFoul&&window.__swFoul(); }catch(e){} }   /* fairtime: the CONTACT box says why */
    la=Math.round(Math.max(-8,Math.min(75,la))); }
  /* timecurve4 2026-12-17 (DW: +5 -> 75/65/50/40/30/25/15; sim tops out ~70 at perfect, ~42% on tonight's timing). timecurve3 (DW's chart 70/60/45/35/25/20/10 at 0-20/30/45/60/75/90/120 ms; ~38% on tonight's timing). timecurve2: ~50% HR overall with no wind on tonight's real timing; full chance out to 20 ms early or late. timecurve: perfect is best and every ms off costs more, early or late (derby + Hit Now). TF = share of the perfect-timing HR chance kept */
  if(!mishit && window.__derbyOn && CURVE_KEYS[swingType]){ const TF=(dT>0&&SW.aim==='pp'&&KP>0)?(window.__TFPL||[[0,1],[20,1],[30,1],[45,.77],[60,.73],[120,1],[150,0]]):(dT>0&&swingType==='power')?(window.__TFL||[[0,1],[20,1],[30,1],[45,.77],[60,.73],[75,1],[150,1]]):(window.__TF||[[0,1],[20,1],[30,1],[45,.77],[60,.62],[75,.47],[90,.4],[120,.28],[150,.5],[400,.5]]), a=Math.abs(dT)*(swingType==='cut'?2:1); let f=0;   /* backspin: half the window */   /* late side: the ball already slices foul past 60 ms, so it keeps more of what is left */
    for(let i=0;i<TF.length;i++){ if(a<=TF[i][0]){ const p=TF[i-1]||TF[i]; f=p[0]===TF[i][0]?TF[i][1]:p[1]+(TF[i][1]-p[1])*(a-p[0])/(TF[i][0]-p[0]); break; } }
    f*=(window.__TFk||{ppL:0.81,ppR:0.81})[swingType]??1;   /* 7/9 aim at the shorter line: same top HR chance as middle power */ f=Math.min(1,f*(1+gwF));   /* withpitch */
    const tMiss=Math.random()>f;
    if(tMiss && swingType==='cut' && Math.random()<(window.__cutPGL??0.65)){ const r3=Math.random(); if(r3<1/3){ mishit='popup'; la=52+Math.random()*18; evMul=0.6+0.2*Math.random(); } else if(r3<2/3){ mishit='topped'; la=-6+Math.random()*12; evMul=0.72+0.22*Math.random(); } else { mishit='liner'; la=8+Math.random()*10; evMul=0.85+0.1*Math.random(); } la=Math.round(la); }   /* backspin missed: MORE OFTEN a pop-up, grounder or line drive (DW 12-17: not every one; ~2 in 3, the rest are normal misses) */
    else if(tMiss){ if(dT<0 && Math.random()<0.6){ mishit='topped'; la=-7+Math.random()*14; evMul=0.72+0.22*Math.random(); } else if(Math.random()<0.5){ mishit='weakfly'; la=26+Math.random()*20; evMul=0.66+0.14*Math.random(); } else { mishit='popup'; la=50+Math.random()*20; evMul=0.6+0.2*Math.random(); spray=spray*0.6+gauss()*10; }
      la=Math.round(la); } }
  /* wayoff 2026-12-20 (DW: "how did a 249 ms go over cf?"): more than 150 ms off can't be a home run. The ball goes where the timing sends it
     (no key bends it back fair) and the contact is weak: foul, topped, pop-up or a lazy fly. */
  if(Math.abs(dT)>(window.__wayOffMs??150)){ const r4=Math.random();
    if(mishit!=='foul'){ spray=raw+gauss()*6; if(r4<0.3){ mishit='topped'; la=-7+Math.random()*12; evMul=0.6+0.2*Math.random(); } else if(r4<0.55){ mishit='popup'; la=55+Math.random()*15; evMul=0.5+0.15*Math.random(); } else if(r4<0.8){ mishit='weakfly'; la=28+Math.random()*16; evMul=0.45+0.12*Math.random(); } else { mishit='foul'; const sd=Math.sign(spray)||HAND(); spray=sd*(48+Math.random()*24); la=Math.max(-5,la+gauss()*14); evMul=0.6+0.2*Math.random(); } }
    la=Math.round(Math.max(-8,Math.min(75,la))); }
  const DPERF = !!window.__derbyOn && Math.abs(dT)<=15;   /* hardperf 2026-12-21 (DW): perfect timing in the HR derby never makes a weak hit */
  if(!DPERF && !mishit && la>=15 && !bad && Math.random()<TUNE.sky*({power:1.8,cut:1.4,pull:1.2,line:0.8,gap:0.8,keep:0.2,hole:0.1}[swingType]??1)){   /* DW 2026-11-24: the towering fly down the line */
    la=Math.round(43+Math.random()*8); evMul*=0.88+0.05*Math.random();   /* DW 2026-11-24: a skied ball does not jump off the bat like a long one */ const sd=Math.sign(spray)||HAND(); spray=sd*(29+Math.random()*13); }
  /* hardperf 2026-12-21 (DW): in the HR derby, within 15 ms of perfect = no grounders, pop-ups, weak flies, bloopers or fouls. Anything that would have been weak is a hard line drive instead (the home run chance is unchanged: those weak hits never went out) */
  if(DPERF && (mishit || la<8 || la>45)){ mishit=null; la=Math.round(8+Math.random()*4); evMul=0.95+0.05*Math.random(); spray=Math.max(-(window.__fairCap??43),Math.min(window.__fairCap??43,spray)); try{ if(window.__lastTiming) window.__lastTiming.lbl='perfect timing'; }catch(e){} }
  /* perfdir 2026-12-21 (DW): perfect timing (within 15 ms of the key's own perfect) sends the ball where the key aims: 7 leftish, 8 centerish, 9 rightish, 5 into a gap (early = pull gap, late = other gap). Location, the late side of the window and the corner skyball no longer move it; a missed execution roll (mishit) still can. */
  if(!mishit && Math.abs(dT)<=15 && (!bad || window.__derbyOn)){ const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    if(swingType==='power') spray=cl(gauss()*5,-10,10);
    else if(SW.aim==='pp'){ const PS=SW.side||HAND(); spray=PS*cl(35+gauss()*5,25,42); }
    else if(SW.aim==='gap'){ const gs=KP<0?HAND():-HAND(); spray=gs*cl(22+gauss()*4,15,30); } }
  spray = Math.round(Math.max(-75, Math.min(75, spray)));
  if(Math.abs(spray)>45 && mishit){ try{ if(window.__lastTiming) window.__lastTiming.lbl='fouled it off'; window.__swFoul&&window.__swFoul(); }catch(e){} }   /* fairtime 2026-12-20: any missed swing that goes foul says so in the CONTACT box */
  // DW: top hitters can put extra backspin on it (~+20 ft) and cut it through a wind blowing in
  const skill=batterValue/99;
  const spin = (q>0.6 && Math.random() < Math.min(0.95,0.45*skill*skill*(SW.spin||1))) ? 0.6+0.4*Math.random() : 0;
  // DW: anyone can still cut one through the wind and get it out, it's just rare (better hitters and the Cut swing more often)
  const cut = Math.random() < 0.12*(0.4+0.6*skill*skill)*(SW.cut||1) ? 0.75+0.25*Math.random() : 0.15*skill*Math.random();
  if(la<8 && mishit!=='topped') evMul*=SW.aim==='hole'?TUNE.gbEvHole[0]+TUNE.gbEvHole[1]*Math.random():TUNE.gbEv[0]+TUNE.gbEv[1]*Math.random();   /* DW 2026-11-23: most grounders are not 108 mph rockets; playable ones the infield can get to */
  const evF=Math.round(Math.max(30, ev*evMul));
  /* DW: the stronger the hitter, the more his no-spin line drives and flies knuckle on the way out */
  const hcBat=window.ballP?ballP().bat:1, hcLine=hcBat>1 && evF>=90 && la>=5 && la<=20;   /* DW 2026-11-25: Hard Core ball: hard line drives dance most, more often and bigger */
  const hcF=hcBat>1 ? Math.max(0,Math.min(1,(evF-70)/40)) : 0;   /* hcspeed 2026-12-18 (DW): Hard Core knuckles more the harder it's hit: 0 at 70 mph, full at 110+ (how often and how big) */
  const knB = (!spin && la>=4 && la<=45 && Math.random() < (0.08+0.5*skill*skill*Math.max(0.3,q))*hcBat*(1+0.8*hcF)*(hcLine?1.15:1)) ? (0.45+0.55*Math.random())*(1+0.6*hcF)*(hcLine?1.1:1) : 0;
  return { ev:evF, la, spray, q, spin, cut, knuckle:knB, mishit, swing:SW.name };
}
function resolveContact(now){
  S.contactDone=true;
  const p=pendingResult; if(!p || !ball){ reportSwingNoBall(); return; }
  const ballFront = ball.t0 + p.flight.tFront*1000, d = now - ballFront;      // + = late
  let reason = wayOff(p.result);
  if(!reason && Math.abs(d) > HIT.missTimingMs*(SWINGS[swingType]||SWINGS.line).win) reason = d<0 ? 'way early' : 'way late';
  try{ window.__tmRecord && window.__tmRecord(d, p.result, reason, ball); }catch(e){}
  if(!reason && ball.done && now-ball.landAt>150) reason = 'way late';
  if(reason){ tsSwing('miss'); try{ window.__ctMiss={t:performance.now(), d, why:reason, wu:!!ball.__wu}; }catch(e){}   /* ctmiss 2026-12-17 (DW): the timing box shows on a miss too */
    if(ball.done){ S.lastResult=null; ANN.say(S.strikes>=2?'Swing and a miss, strike two!':'Swing and a miss.', true); addStrike(`${$('log').innerHTML} <b>Swing and miss</b> (${reason}).`); renderCount(); }
    else S.swingOutcome={miss:true, reason};
    return; }
  // contact
  const bb = battedBall(p.result, d, S.batter); tsSwing('contact', bb);
  const t=(now-ball.t0)/1000, pos=p.flight.at(Math.min(t,ball.holdT!=null?ball.holdT:p.flight.T));
  if(!ball.done){ S.totalPitches++; if(p.result.isStrike) S.strikeCount++; }
  try{ pitchCallShow(!!p.result.isStrike, p.result); }catch(e){}
  ball.hit=true; ball.done=true; S.pitchInFlight=false; updateStats();
  const v=bb.ev*1.4667, la=bb.la*Math.PI/180, sp=bb.spray*Math.PI/180;
  S.batted={t0:now, X:pos.X, Y:Math.max(1.5,liftY(pos.Y,pos.u)), Z:pos.Z, vx:v*Math.cos(la)*Math.sin(sp), vy:v*Math.sin(la), vz:v*Math.cos(la)*Math.cos(sp)};
  playCrackHit(bb);
  const dK=(window.__lastTiming&&window.__lastTiming.d!=null)?window.__lastTiming.d:d;   /* keyperfect: early/late from this swing key's own perfect */
  const timing = (window.__lastTiming&&window.__lastTiming.lbl?window.__lastTiming.lbl+' for this pitch, ':'')+(Math.abs(dK)<=15 ? 'on time' : `${(Math.abs(dK)/1000).toFixed(2)} s ${dK<0?'early':'late'}`);   /* DW 2026-11-23: perfect / good / ok / bad timing */
  const MISH={topped:'topped it',popup:'got under it',weakfly:'lifted it without much on it',blooper:'blooped it',foul:'fouled it off',liner:'lined it instead of backspin'};
  log(`${bb.swing}${bb.mishit?' (tried, but '+MISH[bb.mishit]+')':''}${p.result.knuckle?' off a knuckler':''}${bb.knuckle?', ball knuckling':''}: <b>contact</b> (${timing}). ${bb.ev} mph off the bat, ${bb.la}° launch, ${bb.spray===0?'straightaway':Math.abs(bb.spray)+'° to '+(bb.spray>0?'right':'left')}.`);
  S.lastResult=null; S.hitInfo=bb;
  setTimeout(()=>showField3D(bb), 380);
}
function reportSwingNoBall(){ /* swung with nothing to hit: just the animation */ }
/* Crack of the bat: DW's own recording (C2289, night game), cut at contact. Solid contact plays it full and bright; weak contact quieter, lower and duller. */
const CRACK_SRC=__MEDIA["batter-screen_31_6"]; let __crackBuf=null, __crackLoading=false;
function loadCrack(){ if(__crackBuf||__crackLoading) return; __crackLoading=true;
  try{ if(!__audioCtx) __audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    const bin=Uint8Array.from(atob(CRACK_SRC.split(',')[1]),c=>c.charCodeAt(0)).buffer;
    const ok=b=>{ if(b){ __crackBuf=b; __crackRsReset(); } __crackLoading=false; }, bad=()=>{ __crackLoading=false; };
    const pr=__audioCtx.decodeAudioData(bin, ok, bad); if(pr&&pr.catch) pr.catch(bad);
    setTimeout(()=>{ if(!__crackBuf) __crackLoading=false; }, 2500); }catch(e){ __crackLoading=false; } }   /* crackretry 2026-12-21 (Chanser/Zurrk, phones: "weird clicking sound, a refresh fixes it"): on iPhone the decode sometimes never answers, which left the normal crack unloaded for the whole visit and every hit played the stand-in noise click. Now a stuck or failed load is tried again on the next tap or hit. */
function audioKeepAlive(){ try{ if(!__audioCtx || audioKeepAlive.on) return; const a=__audioCtx, o=a.createOscillator(), g=a.createGain(); o.frequency.value=40; g.gain.value=0.00002; o.connect(g).connect(a.destination); o.start(); audioKeepAlive.on=true; }catch(e){} }   /* DW: a silent tone keeps the sound card awake so the first crack after a long wait isn't late */
__every(()=>{ if(__audioCtx && __audioCtx.state==='suspended') __audioCtx.resume().catch(()=>{}); }, 4000);
window.__sbAudio=()=>{ if(!__audioCtx) __audioCtx=new (window.AudioContext||window.webkitAudioContext)(); if(__audioCtx.state==='suspended') __audioCtx.resume().catch(()=>{}); return __audioCtx; };   /* the 3D park plays its impact sounds through the same (kept-awake) audio */
addEventListener('keydown',()=>{ loadCrack(); if(__audioCtx && __audioCtx.state==='suspended') __audioCtx.resume(); audioKeepAlive(); });
addEventListener('pointerdown',()=>{ loadCrack(); if(__audioCtx && __audioCtx.state==='suspended') __audioCtx.resume(); audioKeepAlive(); });
const BIGCRACK_SRC=__MEDIA["batter-screen_31_7"];
let __bigBuf=null, __bigLoading=false;
function loadBigCrack(){ if(__bigBuf||__bigLoading) return; __bigLoading=true; try{ if(!__audioCtx) __audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  const bin=Uint8Array.from(atob(BIGCRACK_SRC.split(',')[1]),c=>c.charCodeAt(0)).buffer; __audioCtx.decodeAudioData(bin,b=>{ __bigBuf=b; },()=>{ __bigLoading=false; }); setTimeout(()=>{ if(!__bigBuf) __bigLoading=false; },2500); }catch(e){ __bigLoading=false; } }
addEventListener('pointerdown',loadBigCrack); addEventListener('keydown',loadBigCrack);
/* DW 2026-11-22: 420 ft or more (carry on flat ground, before any fence) = the big crack from his clip, played as recorded */
/* crack450 2026-12-13 (DW): 450+ ft home runs get their own crack */
const C450_SRC=__MEDIA["batter-screen_31_8"];
let __c450Buf=null, __c450Loading=false;
function loadC450(){ if(__c450Buf||__c450Loading) return; __c450Loading=true; try{ if(!__audioCtx) __audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  const bin=Uint8Array.from(atob(C450_SRC.split(',')[1]),c=>c.charCodeAt(0)).buffer; __audioCtx.decodeAudioData(bin,b=>{ __c450Buf=b; },()=>{ __c450Loading=false; }); setTimeout(()=>{ if(!__c450Buf) __c450Loading=false; },2500); }catch(e){ __c450Loading=false; } }
addEventListener('pointerdown',loadC450); addEventListener('keydown',loadC450);
/* phonecrack 2026-12-19 (Yoder report, Android): phone and tablet speakers can't play the low part of the crack and it is only a tenth of a second long, so under the crowd and announcer it sounded quiet. On touch devices: lift the 2-4 kHz "crack" part, play it louder through a limiter (no clipping), and dip the crowd/music for a moment like a wall hit does. Computers are unchanged. */
const __crackTouch=(()=>{ try{ return matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches; }catch(e){ return false; } })();
function crackOut(a){ if(!__crackTouch) return a.destination;
  try{ window.__impDuck&&window.__impDuck(); }catch(e){}
  const pk=a.createBiquadFilter(); pk.type='peaking'; pk.frequency.value=3000; pk.Q.value=0.9; pk.gain.value=6;
  const hp=a.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=250; hp.Q.value=0.7;
  const g=a.createGain(); g.gain.value=2.2;
  const c=a.createDynamicsCompressor(); c.threshold.value=-8; c.knee.value=4; c.ratio.value=12; c.attack.value=0.002; c.release.value=0.12;
  hp.connect(pk).connect(g).connect(c).connect(a.destination); return hp; }
/* firstcrack 2026-12-22 ("Not hefty", phone: "the first swing every at bat sounds like hitting with a stick"): in the lobby the game page reloads for every at bat, and the crack sounds only started decoding on the first tap, so on a phone the first contact often came before any crack was ready and played the stand-in noise. Now all three cracks decode as soon as the page loads, in an offline audio context (no tap needed, works before sound is unlocked). */
setTimeout(function(){ try{ const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext; if(!OC) return; let sr=44100; try{ if(!__audioCtx) __audioCtx=new (window.AudioContext||window.webkitAudioContext)(); sr=__audioCtx.sampleRate||44100; }catch(e){} const oc=new OC(1,1,sr);   /* decode at the speaker's own rate so nothing is resampled at play time */
  const dec=(src,set)=>{ try{ const bin=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)).buffer; const pr=oc.decodeAudioData(bin,b=>{ if(b) set(b); },()=>{}); if(pr&&pr.catch) pr.catch(()=>{}); }catch(e){} };
  dec(CRACK_SRC,b=>{ if(!__crackBuf){ __crackBuf=b; __crackRsReset(); } });
  dec(BIGCRACK_SRC,b=>{ if(!__bigBuf) __bigBuf=b; });
  dec(C450_SRC,b=>{ if(!__c450Buf) __c450Buf=b; });
}catch(e){} },0);   /* after the whole script has run (__audioCtx is declared further down) */
function playCrackHit(bb){ let carry=0;
  try{ const F=window.FIELD3D; if(F && F.simulate){ const o={spin:bb.spin||0,cut:bb.cut||0}, gc=F.simulate(bb.ev,bb.la,bb.spray,true,undefined,undefined,o), c=gc&&gc.landed?gc.landed.dist:0;
      if(c>=450){ const gh=F.simulate(bb.ev,bb.la,bb.spray,false,undefined,undefined,o); if(gh && gh.hr && !gh.foul){ window.__lastCarry=c; loadC450(); if(__c450Buf){ const a=__audioCtx; if(a.state==='suspended') a.resume(); const src=a.createBufferSource(); src.buffer=__c450Buf; const g=a.createGain(); g.gain.value=1.0; src.connect(g).connect(crackOut(a)); src.start(); window.__c450Played=(window.__c450Played|0)+1; return; } } } } }catch(e){}   /* crack450 2026-12-13 */
  try{ const F=window.FIELD3D; if(F && F.simulate){ const g=F.simulate(bb.ev,bb.la,bb.spray,true,undefined,undefined,{spin:bb.spin||0,cut:bb.cut||0}); carry=g&&g.landed?g.landed.dist:0; } }catch(e){}   /* bigcrack 2026-12-20 (DW2 "the cool crack never happened"): 420+ is measured like the distance the game shows, WITH the hitter's backspin; the no-spin carry almost never reached 420, so the big crack and big cheer had stopped playing */
  window.__lastCarry=carry;
  if(carry>=420){ if(window.__bigClip) window.__bigRec=true; loadBigCrack(); if(__bigBuf){ try{ const a=__audioCtx; if(a.state==='suspended') a.resume(); const src=a.createBufferSource(); src.buffer=__bigBuf; const g=a.createGain(); g.gain.value=1.0; src.connect(g).connect(crackOut(a)); src.start(); return; }catch(e){} } }
  playCrack(bb.q); }
/* iphonecrack 2026-12-21 (Zurrk/DW: "weird sound on contact" on iPhone, the 420+/450+ cracks were fine): those big cracks play at normal speed; the normal crack was sped up/slowed down with playbackRate, which Safari on iPhone resamples badly. On touch devices the pitch change is now done here in plain JS (smooth interpolation, cached per speed) and the clip plays at normal speed, so it sounds like it does on a computer. */
let __crackRs={}; function __crackRsReset(){ __crackRs={}; }
function __crackAt(rate){ const k=Math.round(rate*100); if(__crackRs[k]) return __crackRs[k]; const b=__crackBuf, r=k/100; if(r===1) return b;
  const n=Math.max(1,Math.floor((b.length-1)/r)), o=__audioCtx.createBuffer(b.numberOfChannels,n,b.sampleRate);
  for(let c=0;c<b.numberOfChannels;c++){ const x=b.getChannelData(c), y=o.getChannelData(c), L=x.length;
    for(let i=0;i<n;i++){ const t=i*r, j=t|0, f=t-j, x0=x[j>0?j-1:0], x1=x[j], x2=x[j+1<L?j+1:L-1], x3=x[j+2<L?j+2:L-1];
      y[i]=x1+0.5*f*(x2-x0+f*(2*x0-5*x1+4*x2-x3+f*(3*(x1-x2)+x3-x0))); }
    const fi=Math.min(n,Math.round(b.sampleRate*0.002)), fo=Math.min(n,Math.round(b.sampleRate*0.012)); for(let i=0;i<fi;i++) y[i]*=i/fi; for(let i=0;i<fo;i++) y[n-1-i]*=i/fo; }   /* 2 ms fade in, 12 ms fade out: no click at either end */
  return (__crackRs[k]=o); }
function playCrack(q){
  if(!__crackBuf){ loadCrack();   /* crackretry: not loaded (yet): use a real recorded crack, quieter, instead of the noise click */
    const alt=__bigBuf||__c450Buf; if(alt){ try{ const a=__audioCtx; if(a.state==='suspended') a.resume(); const src=a.createBufferSource(); src.buffer=alt; const g=a.createGain(), t=a.currentTime; g.gain.setValueAtTime(0.25+0.45*q,t); g.gain.setValueAtTime(0.25+0.45*q,t+0.22); g.gain.linearRampToValueAtTime(0,t+0.32); src.connect(g).connect(crackOut(a)); src.start(t); src.stop(t+0.34); return; }catch(e){} } }
  if(__crackBuf){ try{ const a=__audioCtx; if(a.state==='suspended') a.resume();
      const src=a.createBufferSource(); const nbf=!!(window.ballP&&ballP().dull), rate=(0.86+0.16*q)*(nbf?0.78:1); if(__crackTouch){ src.buffer=__crackAt(rate); } else { src.buffer=__crackBuf; src.playbackRate.value=rate; }   /* DW 2026-11-21: the non-baseball-field ball sounds duller: lower and darker */
      const lp=a.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=nbf?(900+2600*q*q):(1800+12000*q*q); lp.Q.value=0.5;
      const g=a.createGain(); g.gain.value=0.35+0.65*q; src.connect(lp).connect(g).connect(crackOut(a)); src.start(); return; }catch(e){} }
  try{ if(!__audioCtx) __audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    const a=__audioCtx, t=a.currentTime, n=a.sampleRate*0.12, buf=a.createBuffer(1,n,a.sampleRate), dd=buf.getChannelData(0);
    for(let i=0;i<n;i++) dd[i]=(Math.random()*2-1)*Math.exp(-i/(n*0.12));
    const src=a.createBufferSource(); src.buffer=buf; const bp=a.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1800+1400*q; bp.Q.value=0.9;
    const g=a.createGain(); g.gain.value=0.6+0.4*q; src.connect(bp).connect(g).connect(crackOut(a)); src.start(t);
  }catch(e){}
}
/* 3D view: the night park, loaded once into the iframe; it plays the flight and reports back */
let FIELD_READY=false;
function initField3D(){
  const el=$('field3d'); if(!el) return;
  if(typeof window.mountField3D!=='function'){ setTimeout(initField3D,200); return; }   // the 3D park's code sits at the end of the page
  /* DW 2026-11-16: the park now runs right inside this page (no separate frame), so nothing can block it */
  $('hud3d').textContent='Hit view: starting…';
  try{ window.mountField3D(el); }catch(e){ $('hud3d').textContent='Hit view error: '+e.message; }
  setTimeout(()=>{ if(!F3D.ready && !F3D.err) $('hud3d').textContent='Hit view: still not ready after 10 s'; },10000);

}
function showField3D(bb){ try{ if(typeof F3D!=='undefined' && F3D.ready) F3D.call('setAlign',{strikes:S.strikes, hand:HAND()}); }catch(e){}   /* lefty3d 2026-12-04 */ window.__outs0=S.outs|0;
  const el=$('field3d'); if(FIELD_VIEW) setFieldView(false);
  if(!F3D.ready && (bb.wait||0)<8){ bb.wait=(bb.wait||0)+1; setTimeout(()=>showField3D(bb),500); return; }   // give it up to 4 s
  if(!F3D.ready){ log('The 3D park did not start ('+($('hud3d').textContent)+'), so this hit was scored without the flight view.'); finishPlay({hr:false,foul:Math.abs(bb.spray)>45,wall:false,dist:0}, bb); return; }
  el.classList.add('show'); S.playing=true; F3D.shownAt=performance.now(); rpHitShown();
  if(POPOUT) $('popBox').classList.add('away');   // DW: pop-out goes away on contact
  F3D.onDone = res=>{ rpEnd(); F3D.shownAt=0; PERF.last=0; if(POPOUT) $('popBox').classList.remove('away'); else if(!window.__drillOn){ el.classList.remove('show'); F3D.call('setActive', false); } finishPlay(res,bb); };   /* DW 2026-11-25: the drill stays on the field */
  F3D.call('setActive', true);
  F3D.call('hit', bb.ev, bb.la, bb.spray, {spin:bb.spin, cut:bb.cut, hand:HAND(), knuckle:bb.knuckle||0});
  S._fieldShown=true; try{ const cc=window.__derbyOn?'':contactCall(bb); if(cc) ANN.say(cc, true); }catch(e){}   /* DW 2026-11-22: called live on the big field in both layouts */   /* DW 2026-11-22: on the full field screen the announcer calls it as it happens */
}
function hrScoreCall(){ try{ if(typeof HR_LIMIT!=='undefined' && HR_LIMIT>0 && (S.hrs|0)>=HR_LIMIT) return '';
  const n=1+[1,2,3].filter(k=>S.bases[k]).length, b0=S.runs|0, fl=(S.other&&S.other.runs)|0, b1=b0+n, T=batTeam().name;
  const what=n===4?'A grand slam,':n===1?'A solo shot,':(['','','A two run homer,','A three run homer,'][n]);
  if(b1>fl) return what+(b0>fl?' making it '+b1+' to '+fl+'.':b0===fl?' and '+T+' takes the lead, '+b1+' to '+fl+'.':' and '+T+' goes ahead, '+b1+' to '+fl+'.');
  if(b1===fl) return what+' and that ties it at '+fl+'.';
  return what+' and that cuts the lead to '+(fl-b1)+'.'; }catch(e){ return ''; } }   /* DW 2026-11-22 */
function contactCall(bb){ const s=bb.spray, la=bb.la, ev=bb.ev, fc=s>15?'right':s<-15?'left':'center', f=s>24?'right':s<-24?'left':s>7?'right center':s<-7?'left center':'center', P=ANN.pick;   /* DW 2026-11-22: left center / right center */
  if(Math.abs(s)>45) return '';   /* DW 2026-11-22: the foul is called when it lands */
  let first=0, atIF=null; const spotN=s<-29?['third',88,'third baseman']:s<-8?['short',125,'shortstop']:s<=11.5?['the middle',127,'middle infielder']:s<=29?['second',120,'second baseman']:['first',88,'first baseman'];
  try{ const F=window.FIELD3D; if(F&&F.simulate){ const g=F.simulate(ev,la,s,true,undefined,undefined,{spin:bb.spin||0,cut:bb.cut||0}); first=g&&g.landed?g.landed.dist:0; const sm=(g&&(g.samples||g.pts))||[]; for(const q of sm){ if(Math.hypot(q.x,q.y)>=spotN[1]-4){ atIF=q.h; break; } } } }catch(e){}
  if(la<8 && first>=spotN[1]-6 && atIF!=null && atIF<=8.5) return ev>=85?P([`Hard liner toward ${spotN[0]}!`,`Line drive toward ${spotN[0]}!`]):P([`Soft liner toward ${spotN[0]}.`,`Low line drive toward ${spotN[0]}.`]);   /* DW 2026-11-22: reaches the infielder in the air */
  if(la<8 && first>=95) return ev>=85?P([`Line drive into ${f} field!`,`Lined hard to ${f}!`,`A low liner into ${f}!`]):P([`Line drive to ${f}.`,`Low liner into ${f}.`]);   /* DW 2026-11-22 */
  if(la<8){ const spot=s<-29?'to third':s<-8?'to short':s<=11.5?'up the middle':s<=29?'to second':'to first';
    return ev>=85?P([`Hard ground ball ${spot}!`,`Smoked on the ground ${spot}!`]):P([`Ground ball ${spot}.`,`Bouncer ${spot}.`]); }
  if(la<22) return ev>=85?P([`Line drive into ${f} field!`,`Lined hard to ${f}!`]):P([`Looping liner to ${f}.`,`Soft line drive to ${f}.`]);
  if(la<45 && first>0 && first<spotN[1]+35) return la>=35?P([`Popped up toward ${spotN[0]}.`,`Pop up, ${spotN[0]}.`]):P([`Blooper toward ${spotN[0]}.`,`A little bleeder toward ${spotN[0]}.`,`Mishit, looping toward ${spotN[0]}.`]);   /* DW 2026-11-23: not a fly ball if an infielder can get it */
  if(la<45){ let deep=false; try{ const F=window.FIELD3D, o={spin:bb.spin||0,cut:bb.cut||0}; const g=F.simulate(ev,la,s,false,undefined,undefined,o); deep=!!(g&&(g.hr||(g.wallAt&&!g.wallAt.bounced))); if(!deep){ const g2=F.simulate(ev+6,la,s,false,undefined,undefined,o); deep=!!(g2&&g2.hr); } }catch(e){ deep=ev>=95; }   /* DW 2026-11-22: only near the fence */
    return deep?P([`Drilled deep to ${f}!`,`Big fly ball to ${f}, it's got a chance!`]):first>=0.8*((window.__fenceR&&window.__fenceR(s))||350)?P([`Fly ball to deep ${f}.`,`Fly ball, ${f} field, he's going back.`]):P([`Fly ball to ${f}.`,`Lifted to ${f} field.`]); }
  if(first>=0.8*((window.__fenceR&&window.__fenceR(s))||350)) return P([`High fly ball, deep to ${f}!`,`Sky high to deep ${f}, it's got a chance!`]);   /* DW 2026-11-24: not a pop up when it carries */
  if(first>=220) return P([`High fly ball to ${f}.`,`Lofted high to ${f} field.`]);
  return P(['Popped up.',`High pop up, ${fc} side.`]); }
function defApply(res){ try{ const d=res&&res.def; if(!d) return; const R=fldTeam().roster, add=(pos,k)=>{ const p=R[pos]; if(!p||!p.name) return; const x=BOX(p.name); x[k]=(x[k]|0)+1; };
    (d.po||[]).forEach(q=>add(q,'PO')); (d.a||[]).forEach(q=>add(q,'A')); (d.e||[]).forEach(q=>add(q,'E')); if(d.roe){ const x=BOX(curBatter().name); x.ROE=(x.ROE|0)+1; } }catch(e){} }
function applyRunners(res){ defApply(res); S.liveAdd=0; const b=curBatter(), me={name:b.name, speed:b.speed}; const R=res.runners;
  if(res.foul) return 0; const X=BOX(b.name); X.PA++;
  if(res.hr && HR_LIMIT>0 && (S.hrs|0)>=HR_LIMIT){ res.hrOut=true; X.AB++; return 1; }   /* over the limit: batter is out, nobody moves */
  if(res.hr){ S.hrs=(S.hrs|0)+1; const on=[1,2,3].filter(k=>S.bases[k]).map(k=>S.bases[k].name); S.runs+=on.length+1; scored(on.concat([b.name])); X.AB++; hitOf(X,4); X.RBI+=on.length+1; S.bases=[null,null,null,null]; return 0; }
  if(res.grd){ const sc=[2,3].filter(k=>S.bases[k]).map(k=>S.bases[k].name); S.runs+=sc.length; scored(sc); X.AB++; hitOf(X,2); X.RBI+=sc.length; S.bases=[null,null,me,S.bases[1]]; return 0; }
  if(R){ S.bases=R.bases.map(x=>x||null); S.runs+=R.runs.length; scored(R.runs);
    const bOut=R.outs.some(o=>o.name===b.name), sf=res.caught&&!res.bobble&&R.runs.length>0;
    if(!sf) X.AB++; if(!bOut && R.outs.length===0){ const bb=R.bases.findIndex(q=>q&&q.name===b.name); hitOf(X, bb>0?bb:(R.runs.includes(b.name)?4:1)); } if(R.outs.length<2) X.RBI+=R.runs.length;   /* no RBI on a double play; sac fly isn't an at-bat */
    return R.outs.length; }
  X.AB++; if(res.caught||res.outAt1st) return 1; hitOf(X,1); S.bases[1]=me; return 0; }
function finishPlay(res, bb){
  S.batted=null; S.battedPos=null; S.playing=false; ball=null;
  let playOuts=applyRunners(res); if(res.endInn && !res.foul && !res.hr && (S.outs|0)+playOuts<3) playOuts=3-(S.outs|0);   /* DW 2026-12-01: the field called the 3rd out, the board agrees */
  const field = bb.spray>15 ? 'right' : bb.spray<-15 ? 'left' : 'center';
  { const nm=curBatter().name, pos=(res.caughtBy&&/\(([^)]+)\)/.exec(res.caughtBy)||[])[1], bi=S.bases.findIndex(q=>q&&q.name===nm);
    S.paText = res.foul ? (S.strikes>=2?'FOUL OUT':null)
      : res.caught ? `${bb.la<12?'LINEOUT':/^(LF|CF|RF)$/.test(pos||'')?'FLYOUT':pos?(bb.la>=35?'POPOUT':'BLOOP OUT'):(bb.la>=50?'POPOUT':'FLYOUT')} TO ${pos||ofSide(bb.spray)}`
      : res.outAt1st ? `GROUNDOUT TO ${ifSide(bb.spray)}`
      : res.grd ? `GROUND-RULE DOUBLE TO ${ofSide(bb.spray)}`
      : res.hrOut ? `HOME RUN FOR OUT TO ${ofSide(bb.spray)}`
      : res.hr ? `HOME RUN TO ${ofSide(bb.spray)}`
      : bi>0 ? `${['','SINGLE','DOUBLE','TRIPLE'][bi]} TO ${bb.la<8&&Math.abs(bb.spray)<45&&(res.dist||0)<160?ifSide(bb.spray):ofSide(bb.spray)}`
      : (res.runners&&res.runners.runs&&res.runners.runs.includes(nm)) ? `INSIDE-THE-PARK HR`
      : playOuts>0 ? `OUT ON A BALL TO ${ofSide(bb.spray)}` : `SAFE ON A BALL TO ${ofSide(bb.spray)}`; }
  tsPlay(res, playOuts);
  if(res.foul){
    if(S.strikes>=2){ S.outs++; S.ks++; strikeoutStat(); S._foulOut=true; log(`Foul ball (${bb.ev} mph). <b>Foul with two strikes, foulout.</b> New batter up.`); newBatter(); }
    else { S.strikes++; log(`Foul ball, ${bb.ev} mph off the bat. Count ${CB()}-${CS()}.`); }
  } else if(res.caught){
    S.outs+=playOuts; log(`<b>Caught</b> by the ${res.caughtBy} in ${field}, out (${bb.ev} mph, ${bb.la}°). ${res.fielding||''} New batter up.`); newBatter();
  } else if(res.outAt1st){
    S.outs+=playOuts; log(`<b>Out at 1st</b> on a ball to ${field} (${bb.ev} mph, ${bb.la}°). ${res.fielding||''} New batter up.`); newBatter();
  } else if(res.grd){
    log(`<b>Ground-rule double</b> to ${field}: bounced over the fence (${bb.ev} mph, ${bb.la}°). New batter up.`); newBatter();
  } else if(res.hrOut){
    S.outs+=playOuts; log(`<b>HOME RUN FOR OUT</b> to ${field}, ${res.dist} ft. ${batTeam().name} is over the limit of ${HR_LIMIT} home run${HR_LIMIT===1?'':'s'}, so the batter is out and the runners stay where they are. New batter up.`); newBatter();
  } else if(res.hr){
    log(`<b>HOME RUN</b> to ${field}, ${res.dist} ft (${bb.ev} mph, ${bb.la}°${bb.spin?', put extra backspin on it':''}).${HR_LIMIT>0?` ${batTeam().name} home run ${S.hrs} of ${HR_LIMIT}.`:''} New batter up.`); newBatter();
  } else {
    S.outs+=playOuts; log(`<b>In play</b> to ${field}: ${res.wall?(res.wallBounce?'off the wall on the bounce at ':'off the wall at '):''}${res.dist} ft${res.hop!=null?', first bounce '+res.hop+' ft':''} (${bb.ev} mph, ${bb.la}°). ${res.fielding?res.fielding+' ':''}New batter up.`); newBatter();
  }
  curBatterPrev=curBatterPrev||curBatter(); { const shown=S._fieldShown; S._fieldShown=false; const rule=res.hrOut;   /* DW 2026-11-22: no re-announcing the play once the plate view is back; rule calls only */
    if(!shown || rule) ANN.say(annHit(res,bb,field), true); else S._foulOut=false; } curBatterPrev=null;
  { const el=$('lastHit'), what = res.hrOut?'Home run for out (over the limit)':res.hr?(res.eyeHit?'HR off the eye':'Home run'):res.outAt1st?'Out at 1st':res.safeAt1st?'Single':res.caught?'Caught, out':res.foul?'Foul ball':res.grd?'Ground-rule double':res.hr?(res.eyeHit?'HR off the eye':'Home run'):res.wall?(res.wallBounce?'Off the wall (bounce)':'Off the wall'):'In play';
    const call = PITCH_CALL && pendingResult&&pendingResult.result ? (pendingResult.result.isStrike?'Pitch was a strike':'Pitch was a ball') : '';   // DW: what it would have been if he'd let it go
    el.textContent = `Last hit: ${res.foul?'':res.dist+' ft · '}${what} · ${bb.swing||'Line drive'}${call?' · '+call:''}`; if(document.documentElement.classList.contains('phoneUI')) el.textContent=(res.foul?'':res.dist+' ft · ')+what;   /* lessinfo 2026-12-23 (DW): phones show only how far and what it was */ el.hidden=false; if(window.__windFit) window.__windFit(); }
  renderCount(); updateStats();
}

/* ===== Flight model: real gravity between the hand and the landing spot ===== */
function plateHit(X,Z){ const fz=PLATE_FRONT_Z, hw=8.5/12, sq=fz-8.5/12, ax=Math.abs(X), E=0.1;   /* home plate: square front half, triangle back to the tip at Z=0 */
  if(Z>fz || Z<0) return null; const w=Z>=sq?hw:hw*Z/Math.max(1e-6,sq); if(ax>w) return null;
  const dEdge=Math.min(w-ax, fz-Z); return dEdge<E?'edge':'plate'; }
function mkBounce(L,vx,vz,vyl){ const segs=[]; let t0=0, X=L.X, Z=L.Z, vY=Math.abs(vyl), hx=vx, hz=vz;
  const surf=plateHit(X,Z); let e, k;
  if(surf==='edge'){ e=0.55+0.1*Math.random(); k=0.85; const kick=(0.35+0.45*Math.random())*Math.hypot(hx,hz)*(Math.random()<0.5?-1:1); hx+=kick; }   /* ricochet */
  else if(surf==='plate'){ e=0.14; k=0.35; }   /* thud */
  else { e=0.34+0.06*Math.random(); k=0.45; hx+=(Math.random()-0.5)*0.15*Math.hypot(hx,hz); }   /* dirt */
  for(let n=0;n<4;n++){ hx*=k; hz*=k; vY*=e; if(vY<1.2) break; const d=2*vY/G; segs.push({t0,d,X,Z,hx,hz,vY}); X+=hx*d; Z+=hz*d; t0+=d; e=0.32; k=0.6; }
  const sp=Math.hypot(hx,hz), dec=14, tr=Math.min(sp/dec, 1.2), ux=sp?hx/sp:0, uz=sp?hz/sp:0;
  const pos=t=>{ for(const g of segs){ if(t<g.t0+g.d){ const u=t-g.t0; return {X:g.X+g.hx*u, Y:Math.max(0,g.vY*u-0.5*G*u*u), Z:g.Z+g.hz*u, u:1}; } }
    const u=Math.min(Math.max(0,t-t0),tr), dd=sp*u-0.5*dec*u*u; return {X:X+ux*dd, Y:0, Z:Z+uz*dd, u:1}; };
  return t=>{ const o=pos(t); return o.Z<-6?null:o; }; }   /* past -6 ft the catcher has it */   /* DW 2026-11-22 */
function buildFlight(result){
  const R = (RPX.next && RPX.next.rel) ? {X:RPX.next.rel.X, Y:RPX.next.rel.Y, Z:RELEASE_3D.Z} : (RPX.next && RPX.next.lefty) ? {X:-RELEASE_3D.X, Y:RELEASE_3D.Y, Z:RELEASE_3D.Z} : {X:RELEASE_3D.X, Y:RELEASE_3D.Y, Z:RELEASE_3D.Z}; { const _k=window.__pitK?window.__pitK(RPX.next||null,null):[1,1]; if(_k[1]!==1||_k[0]!==1){ R.X=PITCHER_FEET.X+(R.X-PITCHER_FEET.X)*_k[0]; R.Y=R.Y*_k[1]; } if(PIT_ON){ const _o=pitPlant(RPX.next||null,_k); R.X+=_o.dX; R.Y+=_o.dY; } }   /* pitsize: release point follows his size */
  const L = { X: -result.offsetIn/12, Z: PLATE_FRONT_Z - result.depthIn/12 }; // inside (toward the lefty) = +X
  const bonus = ARC_BONUS_FT[ZONE_ROW[S.target]] ?? 0;
  const H = Math.max(result.peakHeight + bonus, R.Y+0.05); // drawn apex = calibrated apex + visual arc bonus
  /* DW 2026-12-02: real physics. The air moves with the wind (mph -> ft/s); the ball feels drag through the air, not over the ground. */
  const wxA=-(+result.windSide||0)/0.9*1.4667, wzA=-(+result.windDepth||0)/0.9*1.4667, PK=PITCH_DRAG_K, DT=1/240;
  const gw=[Math.random()*6.28, 0.5+Math.random()*0.6];
  const fly=(v0,wind)=>{ let x=R.X,y=R.Y,z=R.Z,vx=v0[0],vy=v0[1],vz=v0[2],t=0,apex=y,tA=0; const pts=[[x,y,z]];
    for(let n=0;n<2400;n++){ const hf=Math.min(1,0.55+0.45*Math.max(0,y)/8), g=wind?hf*(1+0.18*Math.sin(6.283*gw[1]*t+gw[0])):0, rx=vx-wxA*g, rz=vz-wzA*g, sp=Math.hypot(rx,vy,rz);
      vx+=-PK*sp*rx*DT; vy+=(-G-PK*sp*vy)*DT; vz+=-PK*sp*rz*DT; const ny=y+vy*DT;
      if(ny<=0){ const k=y/(y-ny); x+=vx*DT*k; z+=vz*DT*k; t+=DT*k; pts.push([x,0,z]); return {pts,T:t,apex,tA,land:[x,z],ve:[vx,vy,vz]}; }
      x+=vx*DT; y=ny; z+=vz*DT; t+=DT; if(y>apex){ apex=y; tA=t; } pts.push([x,y,z]); }
    return {pts,T:t,apex,tA,land:[x,z],ve:[vx,vy,vz]}; };
  const tUp0=Math.sqrt(2*(H-R.Y)/G), T0=tUp0+Math.sqrt(2*H/G); const v=[(L.X-R.X)/T0, G*tUp0, (L.Z-R.Z)/T0];
  const wind=!!(wxA||wzA); let F=null;
  for(let i=0;i<40;i++){ F=fly(v,wind); const ex=L.X-F.land[0], ez=L.Z-F.land[1], ey=H-F.apex; if(Math.abs(ex)<0.002&&Math.abs(ez)<0.002&&Math.abs(ey)<0.002) break;
    v[1]+=ey*G/Math.max(4,v[1]); v[0]+=ex/F.T; v[2]+=ez/F.T; }
  const P=F.pts, T=F.T, dx=L.X-R.X, dz=L.Z-R.Z;
  let tFront=T; for(let i=1;i<P.length;i++){ if(P[i][2]<=PLATE_FRONT_Z){ const k=(P[i-1][2]-PLATE_FRONT_Z)/((P[i-1][2]-P[i][2])||1e-9); tFront=Math.min(T,(i-1+k)*DT); break; } }
  const mph=Math.hypot(v[0],v[1],v[2])*0.681818;
  return { R, L, H, T, tFront, vy:v[1], dx, dz, mph, tUp:F.tA, v0:v.slice(), pts:P, phys:true,
    wX:0, wZ:0, bn:null, knuckle:!!result.knuckle, wob:(()=>{ const k=(0.05+0.05*Math.random())*(result.kq||1)*1.5*(window.ballP?ballP().wob:1); return [(0.18+Math.random()*0.14)*k, 1.6+Math.random()*1.4, Math.random()*6.28, (0.1+Math.random()*0.08)*k, 2.2+Math.random()*1.5, Math.random()*6.28]; })(),
    at(t){ if(t>T){ if(!this.bn) this.bn=mkBounce(L,F.ve[0],F.ve[2],F.ve[1]); return this.bn(t-T); }
      const tl=(P.length-2)*DT, fi=Math.max(0,Math.min(P.length-1.000001,t/DT)), i=t>=tl?P.length-2:fi|0, k=t>=tl?Math.min(1,(t-tl)/Math.max(1e-9,T-tl)):fi-i, p0=P[i], p1=P[Math.min(P.length-1,i+1)], u=Math.min(t,T)/T;   /* the last step is a part step (to the ground) */
      let X=p0[0]+(p1[0]-p0[0])*k, Y=Math.max(0,p0[1]+(p1[1]-p0[1])*k); const Z=p0[2]+(p1[2]-p0[2])*k;
      if(this.knuckle){ const w=this.wob, env=4*u*(1-u); X+=env*w[0]*Math.sin(6.283*w[1]*t+w[2]); if(Y>0.3) Y+=env*w[3]*Math.sin(6.283*w[4]*t+w[5]); }   /* knuckler: no spin, a little random dance, same landing spot */
      return { X, Y, Z, u }; } };
}
const PITCH_DRAG_K=0.0029;   /* 1/ft: 0.5*rho*A*Cd/m for a 12 in softball (Cd 0.4) */

/* ===== Drawing ===== */
const cv=$('cv'), ctx=(window.__mkCvCtx&&window.__mkCvCtx(cv))||cv.getContext('2d');   /* gpudraw 2026-12-05 */
(()=>{ if(ctx.__gl) return;   /* gpudraw: GL2D sizes itself */ /* nativeres 2026-12-05: draw at the screen's real pixel size; game code keeps 1920x1080 units */
  let S=1; window.__cvS=1; const st=ctx.setTransform.bind(ctx), gt=ctx.getTransform.bind(ctx);
  ctx.setTransform=function(a,b,c,d,e,f){ if(a===undefined) return st(S,0,0,S,0,0); if(typeof a==='object' && a) return st(a.a*S,a.b*S,a.c*S,a.d*S,a.e*S,a.f*S); return st(a*S,b*S,c*S,d*S,e*S,f*S); };
  ctx.resetTransform=function(){ st(S,0,0,S,0,0); };
  ctx.getTransform=function(){ const m=gt(); return new DOMMatrix([m.a/S,m.b/S,m.c/S,m.d/S,m.e/S,m.f/S]); };
  const fit=()=>{ const w=cv.clientWidth; if(!w) return; let k=w*(window.devicePixelRatio||1)/1920; const lite=(function(){ try{ return localStorage.getItem('sbLite')==='1'; }catch(e){ return false; } })(); k=Math.max(0.5,Math.min(lite?0.75:1,lite?k*0.7:k)); if(window.__XLITE) k=Math.max(0.4,Math.min(0.5,k*0.5));   /* xlite 2026-12-18: Extra Light draws half size */   /* litefix 2026-12-16 (DW jitter, Iris Xe laptop): Light graphics only capped at 1440 px wide, so in a laptop-sized window it drew the same pixels as full graphics. Now it also draws 30% smaller than the window. */   /* smooth 2026-12-10: Light graphics */   /* noflash 2026-12-05: never above 1920x1080 (jitter on scaled screens) */ try{ if(PHONE_LITE) k=Math.min(k,1); }catch(e){}
    const W=Math.round(1920*k), H=Math.round(1080*k); if(Math.abs(W-cv.width)<=cv.width*0.02) return;   /* fitcalm 2026-12-05: ignore tiny size wobbles */ S=W/1920; window.__cvS=S; cv.width=W; cv.height=H; st(S,0,0,S,0,0); };
  window.__cvFit=fit; fit(); try{ new ResizeObserver(fit).observe(cv); }catch(e){} addEventListener('resize',fit);   /* also catches a move to a screen with a different zoom */
})();
function lerp(a,b,t){return a+(b-a)*t;}
function drawScreenPoly(pts, fill, stroke){
  ctx.beginPath(); pts.forEach((p,i)=> i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath();
  if(fill){ctx.fillStyle=fill; ctx.fill();} if(stroke){ctx.strokeStyle=stroke; ctx.stroke();}
}

function drawShadow(sil, x, y, ky, alpha){ // x,y: feet point of the sprite box origin already offset
  ctx.save(); ctx.globalAlpha=alpha;
  try{ ctx.filter='blur(1.5px)'; }catch(e){}
  ctx.translate(x.ax,x.ay); ctx.transform(1,0,-SUN.sx,-ky,0,0);  // skew the silhouette onto the ground away from the sun
  ctx.drawImage(sil, y.ox, y.oy, y.w, y.h);
  ctx.restore();
}
const SOFT=6, softCache=new Map();
function softSil(sil){ let c=softCache.get(sil); if(c) return c;
  c=document.createElement('canvas'); c.width=sil.width+2*SOFT; c.height=sil.height+2*SOFT; const g=c.getContext('2d');
  try{ g.filter='blur(3px)'; }catch(e){} g.drawImage(sil,SOFT,SOFT); softCache.set(sil,c); return c; }
function nightShadows(sil, feet, box, X, Z, noPool){ // faint stadium-light shadows fanning out from the feet
  const f=project(X,0,Z);
  const sb=softSil(sil), px=box.w/sil.width;                      // blurred once per frame cell, then reused (fast on phones)
  for(const L of LIGHTS){ const g=project(X+2*L.sx,0,Z+2*L.sz), dx=(g.x-f.x)/2, dy=(g.y-f.y)/2;
    ctx.save(); ctx.globalAlpha=L.a;
    ctx.translate(feet.ax,feet.ay); ctx.transform(1,0,-dx/f.s,-dy/f.s,0,0); ctx.drawImage(sb, box.ox-SOFT*px, box.oy-SOFT*px, box.w+2*SOFT*px, box.h+2*SOFT*px); ctx.restore(); }
  if(!noPool){ ctx.save(); ctx.translate(feet.ax,feet.ay); ctx.scale(1,.2); const rg=ctx.createRadialGradient(0,0,0,0,0,f.s*1.1);
  rg.addColorStop(0,'rgba(0,0,0,.42)'); rg.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(0,0,f.s*1.1,0,Math.PI*2); ctx.fill(); ctx.restore(); }
}
/* goldhand 2026-12-24: gold balls laid over the yellow one in the pitchers' pictures (media/gold-hand.js, made by tools/gold_hand.py). Loads once, only when a derby uses the moneyball. */
function goldHand(){ const G=window.__GOLDHAND; if(G){ if(!G.img){ G.img=new Image(); G.img.src=G.src; } return G.img.complete&&G.img.naturalWidth?G:null; }
  if(!goldHand.ask){ goldHand.ask=1; const f='media/gold-hand.js'; picScript((window.__PARKS_BASE||'')+f+(window.__AV?window.__AV(f):''), ()=>!!window.__GOLDHAND, goldHand, ()=>{ goldHand.ask=0; }); } return null; }
function drawBall(p, X,Y,Z, still, bspin){
  const q=project(X,Y,Z);   /* cleanup3 2026-12-14: ball steering removed (DW rejected it 2026-12-06) */
  const r=Math.max(1.2, q.s*BALL_DIAM_FT/2), SP=(window.__goldBall&&window.__goldOf&&window.BALL_SPIN)?window.__goldOf(window.BALL_SPIN):window.BALL_SPIN;
  if(r>2.5 && SP && SP.complete && SP.naturalWidth){   // DW 2026-11-19: the real ball (from his video), turning with its backspin; a knuckler's seams barely turn
    const a=bspin?p*55:still?0.9+p*0.5:p*24,   /* realratio 2026-12-13: backspin on a batted ball shows (fast; seams on the side facing the hitter roll downward) */   /* DW 2026-11-22: tumblers spin more */ n=((Math.floor(a/(Math.PI*2)*36)%36)+36)%36, R=r*64/56;
    const sm=ctx.imageSmoothingQuality; ctx.imageSmoothingQuality='high';
    ctx.drawImage(SP,(n%6)*128,Math.floor(n/6)*128,128,128,q.x-R,q.y-R,R*2,R*2); ctx.imageSmoothingQuality=sm; return; }
  const g=ctx.createRadialGradient(q.x-r*.35,q.y-r*.35,r*.1,q.x,q.y,r);
  g.addColorStop(0,'#f6ff8a'); g.addColorStop(.55,'#dcf02e'); g.addColorStop(1,'#93a812');
  ctx.beginPath(); ctx.arc(q.x,q.y,r,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();
}
window.__steerOn=false; try{ localStorage.removeItem('sbSteer'); }catch(e){}   /* cleanup3 2026-12-14 */
function drawBallShadow(X,Y,Z){
  const SK=window.__ballShK??0.6;
  if(NIGHT){ { const q=project(X,0,Z), hy=Math.max(0,Y), r=q.s*BALL_DIAM_FT/2*Math.max(SK,0.6)*1.25/(1+hy*0.06), al=Math.max(0.12,0.42-hy*0.03);   /* pvshadow 2026-12-04 */
      ctx.save(); ctx.translate(q.x,q.y); ctx.scale(1,.42); const gr=ctx.createRadialGradient(0,0,0,0,0,r); gr.addColorStop(0,`rgba(0,0,0,${al})`); gr.addColorStop(0.6,`rgba(0,0,0,${al*0.7})`); gr.addColorStop(1,'rgba(0,0,0,0)'); ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fillStyle=gr; ctx.fill(); ctx.restore(); }
    for(const L of LIGHTS.slice(0,2)){ const q=project(X+Y*L.sx,0,Z+Y*L.sz), r=q.s*BALL_DIAM_FT/2*SK, a=Math.max(.08,.3-Y*.02);
      ctx.save(); ctx.translate(q.x,q.y); ctx.scale(1,.42); ctx.beginPath(); ctx.arc(0,0,r*1.1,0,Math.PI*2); ctx.fillStyle=`rgba(0,0,0,${a})`; ctx.fill(); ctx.restore(); } return; }
  const gx=X+Y*SUN.sx, gz=Z+Y*SUN.sz;
  const q=project(gx,0,gz), r=q.s*BALL_DIAM_FT/2*SK;
  const fade=Math.max(.18,.55-Y*.03);
  ctx.save(); ctx.translate(q.x,q.y); ctx.scale(1,.42);
  ctx.beginPath(); ctx.arc(0,0,r*1.05,0,Math.PI*2); ctx.fillStyle=`rgba(0,0,0,${fade})`; ctx.fill(); ctx.restore();
}

/* lagswing 2026-12-22 (Cody Johnson, iPhone): when the phone falls behind, the ball could land and be called a take before a press that was already
   waiting got its turn, so the swing never counted. After a slow stretch the landing waits a moment (2 frames, 60 ms) for a waiting press, and a swing that reaches
   the ball before it lands is always settled before the landing. Nothing changes while frames are on time. */
function landNow(now){ if(swingAt!==null && !S.contactDone){ const due=swingAt+SWING_CONTACT_MS+SWING_LAG_MS; if(due<=now && due<ball.t0+ball.flight.T*1000){ resolveContact(due); if(!ball || ball.hit || ball.done) return false; } }
  if(!S.swung && (ball.__lw || window.__slowAgo()<150)){ const n0=performance.now(); if(!ball.__lw){ ball.__lw=1; ball.__lt=n0; return false; } if(++ball.__lw<=2 || n0-ball.__lt<60) return false; }
  return true; }
function frame(ts){
  if(window.__pzSkip && window.__pzSkip('bat')){ requestAnimationFrame(frame); return; }   /* cleanup1 2026-12-14 */
  if(F3D.shownAt && performance.now()-F3D.shownAt>450){ meterFrame(performance.now()); requestAnimationFrame(frame); return; }   // DW (smoothness): the 3D view covers this screen, so give it the whole frame
  window.__pitchAir=!!(ball && !ball.done && !ball.hit && performance.now()>=ball.t0);   /* phlag 2026-12-22: phones rest the fielders layer while the pitch is in the air */
  if(window.__XLITE){ const n0=performance.now(); if(n0-(frame.__xl||0)<29){   /* xlite 2026-12-18: draw 30 times a second, but the pitch landing and swing contact are still checked every frame (same timing as full graphics) */
      try{ if(ball && !ball.hit && !ball.done && ball.holdT==null && (n0-ball.t0)/1000>=ball.flight.T && landNow(n0)){ ball.done=true; onLanded(); } }catch(e){}
      if(swingAt!==null && !S.contactDone && n0 >= swingAt + SWING_CONTACT_MS + SWING_LAG_MS) resolveContact(swingAt + SWING_CONTACT_MS + SWING_LAG_MS);
      requestAnimationFrame(frame); return; }
    frame.__xl=n0; }
  const now=(typeof ts==='number' && isFinite(ts))?ts:performance.now();   /* smooth 2026-12-20: the screen's frame time (even steps), see the pause script in index.html */
  perfTick(now);
  // ease the camera crop toward the chosen view
  const v=VIEWS[VIEW]; for(const k of ['x','y','w','h']) viewCur[k]=lerp(viewCur[k],v[k],.18);
  const sc=1920/viewCur.w;
  snapBoard();   /* last frame, before it is cleared: the left board screen */
  ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,1920,1080);
  ctx.setTransform(sc,0,0,sc,-viewCur.x*sc,-viewCur.y*sc);
  ctx.drawImage(bgLeveled((PV.moved && IMG_BG_LIVE) || IMG.field),0,0,1920,1080);   // DW (smoothness): the rotated park picture is made once, not every frame
  ctx.translate(960,540); ctx.rotate(-LEVEL_RAD); ctx.scale(LEVEL_ZOOM,LEVEL_ZOOM); ctx.translate(-960,-540);
  lbOverlay();   /* boardovl 2026-12-14 */
  if(window.__frOn) frOverlay();   /* finalround 2026-12-20 */
  placeBoard();   // video board screens
  placeFielders();   // live fielders from the 3D park, under the pitcher and batter
  placeFlag();   // live waving flag: its own small 3D canvas laid over this one (no GPU read-back, so no stutter)

  // strike landing window on the ground: from the plate's back edges to 21 in behind the back point, as wide as the plate plus a ball's radius each side
  if(SHOW_ZONE){
    const z1=-ZONE_DEEP_IN/12, h=8.5/12;
    const pL=project(-h,0,h), p0=project(0,0,0), pR=project(h,0,h), yB=project(0,0,z1).y;
    const pts=[zonePt(-1,pL.y),[pL.x,pL.y],[p0.x,p0.y],[pR.x,pR.y],zonePt(1,pR.y),zonePt(1,yB),zonePt(-1,yB)];
    ctx.lineWidth=1.5; ctx.setLineDash([6,5]);
    drawScreenPoly(pts,'rgba(83,184,255,.13)','rgba(83,184,255,.55)');
    ctx.setLineDash([]);
  }

  // ---- pitcher
  let pf = 0;
  pf = pitcherFrameAt(now);
  const _rc=pitcherAnim?pitcherAnim.clip:rpIdle(), _PF=_rc?_rc.fr:META.pitcher, _PI=_rc?RPX.img[_rc.id]:IMG.pitcher;   /* DW 2026-11-26: a real pitcher when picked */
  const _K=window.__pitK?window.__pitK(_rc,_PF):[1,1], pq=pitPlant(_rc,_K), ps0=pq.s/PITCHER_SPRITE_PX_PER_FT, ps=ps0*_K[1], psx=ps0*_K[0], pr=_PF[Math.min(pf,_PF.length-1)];
  if(NIGHT) nightShadows(silhouette(_PI,pr), {ax:pq.x, ay:pq.y}, {ox:pr[4]*psx, oy:pr[5]*ps, w:pr[2]*psx, h:pr[3]*ps}, PITCHER_FEET.X+pq.dX, PITCHER_FEET.Z);
  else drawShadow(silhouette(_PI,pr), {ax:pq.x, ay:pq.y}, {ox:pr[4]*psx, oy:pr[5]*ps, w:pr[2]*psx, h:pr[3]*ps}, 0.22*14.8/pq.d, .5);
  { const pb=pitcherBlendAt(now), P2=pb.nf!=null && pb.f===pf ? _PF[pb.nf] : null;
    drawBlend([_PI,pr[0],pr[1],pr[2],pr[3], pq.x+pr[4]*psx, pq.y+pr[5]*ps, pr[2]*psx, pr[3]*ps],
              P2 && [_PI,P2[0],P2[1],P2[2],P2[3], pq.x+P2[4]*psx, pq.y+P2[5]*ps, P2[2]*psx, P2[3]*ps], pb.a||0); }
  if(_rc && (pitcherAnim?window.__goldBall:window.__dbMoneyNext&&window.__dbMoneyNext())){ const gh=goldHand(), gb=gh&&gh.at[_rc.id]&&gh.at[_rc.id][pf];   /* goldhand 2026-12-24 (DW): the moneyball is gold in his hand too, from the moment it is the next pitch */
    if(gb) ctx.drawImage(gh.img,gb[0],gb[1],gb[2],gb[3], pq.x+(pr[4]+gb[4])*psx, pq.y+(pr[5]+gb[5])*ps, gb[2]*psx, gb[3]*ps); }
  window.__pitDX=pq.dX; if(window.__derbyOn && window.__drawLS) try{ window.__drawLS(ctx, project); }catch(e){}   /* DW 2026-11-23: the derby L-screen in front of the pitcher */

  // ---- landing marks fade after 1 s
  const PMK=window.__pitchMark||'dot';
  S.landingSpots = S.landingSpots.filter(pt=>now-pt.time<(PMK==='mark'?1600:1000));
  if(PMK==='mark') for(const pt of S.landingSpots){   /* a ball-sized scuff: dark dent with a dusty rim, fades out */
    const q=project(pt.X,0,pt.Z), a=Math.max(0,1-(now-pt.time)/1600), r=q.s*0.17; ctx.save(); ctx.translate(q.x,q.y); ctx.scale(1,.38); ctx.globalAlpha=a;
    ctx.beginPath(); ctx.arc(0,0,r*1.35,0,Math.PI*2); ctx.fillStyle='rgba(215,200,170,.45)'; ctx.fill();
    ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fillStyle='rgba(45,35,25,.75)'; ctx.fill();
    ctx.beginPath(); ctx.arc(-r*.25,-r*.25,r*.45,0,Math.PI*2); ctx.fillStyle='rgba(90,75,55,.6)'; ctx.fill(); ctx.restore(); }
  if(PMK==='dot') for(const pt of S.landingSpots){
    const q=project(pt.X,0,pt.Z); ctx.save(); ctx.translate(q.x,q.y); ctx.scale(1,.38);
    ctx.beginPath(); ctx.arc(0,0,q.s*.28,0,Math.PI*2); ctx.fillStyle=pt.strike?'rgba(83,184,255,.8)':'rgba(255,107,94,.8)'; ctx.fill();
    ctx.lineWidth=2; ctx.strokeStyle='rgba(0,0,0,.6)'; ctx.stroke(); ctx.restore();
  }

  // ---- height guide: the pitch's path, plus a measuring pole standing under its highest point (same camera as everything else)
  if(SHOW_GUIDE && S.guideFlight){
    const f=S.guideFlight, ua=f.tUp/f.T, AX=f.R.X+f.dx*ua, AZ=f.R.Z+f.dz*ua;
    ctx.save(); ctx.setLineDash([3,5]); ctx.lineWidth=1.5; ctx.strokeStyle='rgba(233,240,59,.55)'; ctx.beginPath();
    for(let i=0;i<=60;i++){ const p=f.at(f.T*i/60), q=project(p.X,liftY(p.Y,p.u),p.Z); i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y); }
    ctx.stroke(); ctx.setLineDash([]);
    const L_=y=>liftY(y,ua), g=project(AX,0,AZ), top=project(AX,L_(10),AZ), lo=project(AX,L_(STRIKE_MIN_APEX_FT),AZ);
    ctx.lineWidth=5; ctx.strokeStyle='rgba(83,184,255,.55)'; ctx.beginPath(); ctx.moveTo(lo.x,lo.y); ctx.lineTo(top.x,top.y); ctx.stroke(); // strike band
    ctx.lineWidth=1.5; ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.moveTo(g.x,g.y); ctx.lineTo(top.x,top.y); ctx.stroke();
    ctx.font='800 24px system-ui,sans-serif'; ctx.textBaseline='middle'; ctx.lineJoin='round';
    const label=(t,x,y)=>{ ctx.save(); ctx.lineWidth=5; ctx.strokeStyle='rgba(0,0,0,.85)'; ctx.strokeText(t,x,y); ctx.fillStyle='#ff4d5a'; ctx.fillText(t,x,y); ctx.restore(); };
    for(let ft=1; ft<=10; ft++){ const q=project(AX,L_(ft),AZ), w=(ft%2?3:6); ctx.beginPath(); ctx.moveTo(q.x-w,q.y); ctx.lineTo(q.x+w,q.y); ctx.stroke(); if(ft%2===0||ft===STRIKE_MIN_APEX_FT) label(ft+' ft', q.x+10, q.y); }
    const a=project(AX,L_(f.H),AZ); ctx.beginPath(); ctx.arc(a.x,a.y,4,0,Math.PI*2); ctx.fillStyle='#e9f03b'; ctx.fill();
    label(f.H.toFixed(1)+' ft peak', a.x-190, a.y);
    ctx.restore();
  }

  // ---- ball (shadow first; drawn behind the batter while it is deeper than him)
  let ballPos=null;
  if(ball){
    const t=(now-ball.t0)/1000;
    if(t>=0){
      const f=ball.flight, land=t>=f.T && !ball.done && !ball.hit && ball.holdT==null && landNow(now); ballPos = ball.hit ? null : f.at(ball.holdT!=null?Math.min(t,ball.holdT):ball.__lw?Math.min(t,f.T):t);
      if(ballPos) drawBallShadow(ballPos.X,liftY(ballPos.Y,ballPos.u),ballPos.Z);
      if(land){ ball.done=true; onLanded(); }   /* DW 2026-11-22: lands even if the frame came late */
    }
  }
  const ballBehindBatter = ballPos && ballPos.Z > BATTER_FEET.Z+0.6;
  if(ballPos && ballBehindBatter) (window.__steerP=1, drawBall((now-ball.t0)/1000, ballPos.X,liftY(ballPos.Y,ballPos.u),ballPos.Z, ball.flight.knuckle), window.__steerP=0);

  // ---- swing reaches the hitting zone: decide contact
  if(swingAt!==null && !S.contactDone && now >= swingAt + SWING_CONTACT_MS + SWING_LAG_MS) resolveContact(swingAt + SWING_CONTACT_MS + SWING_LAG_MS);   /* exacttime: contact at the exact key time (+ the old average frame wait), not whenever the next frame happened to come */
  // ---- batted ball leaving the bat (before the 3D view takes over)
  if(S.batted){ const bt=(now-S.batted.t0)/1000, B=S.batted;
    if(bt<0.45){ const X=B.X+B.vx*bt, Y=B.Y+B.vy*bt-16*bt*bt, Z=B.Z+B.vz*bt; drawBallShadow(X,Y,Z); S.battedPos={X,Y,Z}; } else S.battedPos=null; }
  /* DW 2026-11-17: a pulled ball goes out past the hitter, so once it is deeper than him he hides it */
  const battedBehind = S.battedPos && S.battedPos.Z > BATTER_FEET.Z+0.6;
  if(battedBehind) (window.__steerP=2, drawBall((now-S.batted.t0)/1000, S.battedPos.X, S.battedPos.Y, S.battedPos.Z, S.hitInfo&&S.hitInfo.knuckle, S.hitInfo&&S.hitInfo.spin), window.__steerP=0);

  // ---- batter (exact pixel placement from the video) + cast shadow
  const bc=batterCell(now), r=bc.r;
  withPlateCam(()=>{ withHitter(()=>{
  if(HITTER.sheet==='b4'||HITTER.sheet==='gc'||HITTER.sheet==='jw'||window.__RW[HITTER.sheet]){ drawB4(bc); return; }
  const bfeet={ax:BATTER_ORIGIN.x+983*K, ay:1890*K};
  // the batter's real shadow from the same video frame (keeps both feet planted on the turf)
  const st=BATTER_STAB[bc.idx]||[0,0];
  if(NIGHT){ nightShadows(silhouette(bc.img,r), {ax:1250+BATTER_SHIFT_PX+st[0], ay:913+st[1]}, {ox:BATTER_ORIGIN.x+r[4]-1250-BATTER_SHIFT_PX, oy:BATTER_ORIGIN.y+r[5]-913, w:r[2], h:r[3]}, BATTER_FEET.X, BATTER_FEET.Z, true);
    if(bc.idx<20) for(const [x,y,rx,ry,al] of [[1215,940,110,18,.6],[1288,895,92,15,.55]]){   // a dark pocket right under each shoe while the feet are planted
      ctx.save(); ctx.translate(x+BATTER_SHIFT_PX,y); ctx.scale(1,ry/rx); const rg=ctx.createRadialGradient(0,0,0,0,0,rx); rg.addColorStop(0,`rgba(0,0,0,${al})`); rg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(0,0,rx,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
  else { const i=bc.idx, sx=(i%8)*460, sy=Math.floor(i/8)*150; ctx.drawImage(IMG.bshade, sx,sy,460,150, 1000+BATTER_SHIFT_PX,780,920,300); }
  if(!NIGHT && bc.idx<20){ // soft contact shadow under each shoe while the feet are planted
    ctx.save(); try{ctx.filter='blur(3px)';}catch(e){}
    for(const [x,y,rx,ry,al] of [[1332,895,40,6,.6],[1342,891,26,4,.45]]){
      ctx.beginPath(); ctx.ellipse(x+BATTER_SHIFT_PX,y,rx,ry,0,0,Math.PI*2); ctx.fillStyle=`rgba(0,0,0,${al})`; ctx.fill(); }
    ctx.restore();
  }
  { const n=bc.nx, rn=n&&n.r, sn=n&&(BATTER_STAB[n.idx]||[0,0]);
    drawBlend([bc.img,r[0],r[1],r[2],r[3], BATTER_ORIGIN.x+r[4]+st[0], BATTER_ORIGIN.y+r[5]+st[1], r[2], r[3]],
              n && [n.img,rn[0],rn[1],rn[2],rn[3], BATTER_ORIGIN.x+rn[4]+sn[0], BATTER_ORIGIN.y+rn[5]+sn[1], rn[2], rn[3]], bc.a||0); }
  }); });

  if(ballPos && !ballBehindBatter) (window.__steerP=1, drawBall((now-ball.t0)/1000, ballPos.X,liftY(ballPos.Y,ballPos.u),ballPos.Z, ball.flight.knuckle), window.__steerP=0);
  if(S.battedPos && !battedBehind) (window.__steerP=2, drawBall((now-S.batted.t0)/1000, S.battedPos.X, S.battedPos.Y, S.battedPos.Z, S.hitInfo&&S.hitInfo.knuckle, S.hitInfo&&S.hitInfo.spin), window.__steerP=0);
  if(ball && ball.done && now-ball.landAt>350) ball=null;

  meterFrame(now);
  requestAnimationFrame(frame);
}



/* ===== Speed meter (DW 2026-11-18): press M to show how smoothly the game is drawing on this computer ===== */
const METER={on:false, el:null, dts:[], js:[], last:0, gpu:null};
function meterGpu(){ if(METER.gpu) return METER.gpu; try{ const c=window.__fieldCanvas, gl=c&&(c.getContext('webgl2')||c.getContext('webgl')); const x=gl&&gl.getExtension('WEBGL_debug_renderer_info');
  const s=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):(gl?gl.getParameter(gl.RENDERER):'unknown'); METER.gpu={s, soft:/swiftshader|llvmpipe|basic render|software|warp/i.test(s)}; }catch(e){ METER.gpu={s:'unknown',soft:false}; } return METER.gpu; }
function meterFrame(t0){ const n=performance.now(); if(METER.last){ METER.dts.push(n-METER.last); if(METER.dts.length>120) METER.dts.shift(); } METER.last=n; METER.js.push(n-t0); if(METER.js.length>120) METER.js.shift();
  if(!METER.on || (METER.k=(METER.k||0)+1)%15) return;
  const d=METER.dts.slice().sort((a,b)=>a-b), med=d[d.length>>1]||0, p90=d[Math.floor(d.length*.9)]||0, js=METER.js.reduce((a,b)=>a+b,0)/Math.max(1,METER.js.length), g=meterGpu(), fps=1000/Math.max(1,METER.dts.reduce((a,b)=>a+b,0)/Math.max(1,METER.dts.length));
  const col=fps>=50?'#5be37d':fps>=30?'#ffd23f':'#ff6b5e';
  METER.el.innerHTML='<b style="color:'+col+';font-size:18px">'+fps.toFixed(0)+' fps</b><br>frame '+med.toFixed(1)+' ms (slow ones '+p90.toFixed(0)+' ms)<br>game drawing '+js.toFixed(1)+' ms a frame<br>graphics: '+(g.soft?'<b style="color:#ff6b5e">SOFTWARE (graphics card not used)</b>':'graphics card')+'<br><span style="opacity:.7">'+String(g.s).replace(/[<>&]/g,'').slice(0,70)+'</span><br>window '+innerWidth+'x'+innerHeight+' @'+(devicePixelRatio||1).toFixed(2)+'x &middot; flag '+((window.__flagHold||window.__LITE)&&window.__flagFeed?'still':window.__flagFeed?'live':'off')+(window.__fieldFps?'<br>3D park detail '+Math.round(window.__fieldFps.pr*100)+'%':'')+'<br>batter screen: '+((window.__gfx&&window.__gfx.name)||'Classic')+' '+cv.width+'x'+cv.height+(ctx.__gl?' &middot; '+Math.round(ctx.__bytes()/1048576)+' MB pictures':'')+'<br>3D picture '+(window.__fieldBuf||'?')+' &middot; replay recording '+(REPLAY_ON?'ON':'off')+(window.__XLITE?' &middot; Extra Light':window.__LITE?' &middot; smooth mode':''); }
addEventListener('keydown',e=>{ if(e.code!=='KeyM' || e.ctrlKey || e.altKey || e.metaKey || (e.target && /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
  METER.on=!METER.on; if(!METER.el){ METER.el=document.createElement('div'); METER.el.style.cssText='position:absolute;left:10px;top:10px;z-index:50;background:rgba(0,0,0,.72);color:#fff;font:12px/1.45 system-ui,sans-serif;padding:8px 11px;border-radius:8px;pointer-events:none;max-width:360px'; $('stage').appendChild(METER.el); }
  METER.el.style.display=METER.on?'':'none'; if(METER.on) METER.el.textContent='Measuring…'; });
/* ===== Replay (DW 2026-11-17): the last at-bat, the pitch from the batter's view then the hit in the 3D park ===== */
const RP={ clips:[], cur:null, rec:null, pend:[] };
let REPLAY_ON=false; try{ REPLAY_ON=localStorage.getItem('sbReplay')==='1'; }catch(e){}   /* DW 2026-11-19 (stutter): recording video of every pitch and hit is off unless asked for */
function rpStart(canvas, tag){ try{ const big=tag==='hit' && window.__bigRec; if(!REPLAY_ON && !big) return null; if(!canvas || !window.MediaRecorder || !canvas.captureStream) return null; if(window.__phone && !big) return null;   /* DW 2026-11-18: no replay recording on a phone (saves memory) */ const st=canvas.captureStream(30);
  if(big && __audioCtx && __bigBuf){ try{ const a=__audioCtx, dst=a.createMediaStreamDestination(); st.addTrack(dst.stream.getAudioTracks()[0]); const src=a.createBufferSource(); src.buffer=__bigBuf; src.connect(dst); src.start(a.currentTime+0.05); }catch(e){} }   /* DW 2026-11-22: the big crack on the clip */
  const mt=(big?['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus']:[]).concat(['video/webm;codecs=vp8','video/webm;codecs=vp9','video/webm']).find(t=>MediaRecorder.isTypeSupported(t))||'';
  const r=new MediaRecorder(st, mt?{mimeType:mt, videoBitsPerSecond:big?2e7:2.5e6}:{}), ch=[]; r.ondataavailable=e=>{ if(e.data&&e.data.size) ch.push(e.data); };
  const job={r,ch,tag,done:null}; job.done=new Promise(res=>{ r.onstop=()=>res(ch.length?new Blob(ch,{type:ch[0].type||'video/webm'}):null); }); r.start(250); return job; }catch(e){ return null; } }
function rpStop(job, delay=0){ if(!job) return; setTimeout(()=>{ try{ if(job.r.state!=='inactive') job.r.stop(); }catch(e){} }, delay); }
const PF={frames:[], on:false, t0:0, gen:0};   /* DW 2026-11-23: the pitch, for the big home run clip */
const PE={cfg:null, tried:false, cur:null};   /* DW 2026-11-23: the pitch encoded live, full size, for the big home run clip */
function peInit(){ if(PE.tried) return; PE.tried=true; if(window.__phone || typeof VideoEncoder==='undefined' || typeof VideoFrame==='undefined') return;
  const test=window.__stitchCodec, base=test?{width:1280,height:720,bitrate:8e6,framerate:30}:{width:1920,height:1080,bitrate:16e6,framerate:30};
  const list=test?[{codec:'vp09.00.40.08'}]:[{codec:'avc1.640028',avc:{format:'avc'},hardwareAcceleration:'prefer-hardware'},{codec:'avc1.4d0028',avc:{format:'avc'},hardwareAcceleration:'prefer-hardware'}];
  (async()=>{ for(const c of list){ const cf=Object.assign({},base,c); try{ if((await VideoEncoder.isConfigSupported(cf)).supported){ PE.cfg=cf; break; } }catch(e){} } })(); }
setTimeout(peInit,4000);
function peFree(E){ if(!E) return; try{ if(E.ve.state!=='closed') E.ve.close(); }catch(e){} E.chunks=[]; if(PE.cur===E) PE.cur=null; }
function peStart(cv){ peFree(PE.cur); if(!PE.cfg || PE.bad) return null; try{ const cf=PE.cfg, E={cfg:cf, W:cf.width, H:cf.height, chunks:[], n:0, last:-1, t0:performance.now(), bad:false};
    E.sink=(c,m)=>E.chunks.push([c,m]); E.ve=new VideoEncoder({output:(c,m)=>E.sink(c,m), error:e=>{ E.bad=true; PE.bad=true; console.warn('pitch encoder',e); }}); E.ve.configure(cf);
    E.oc=(typeof OffscreenCanvas!=='undefined')?new OffscreenCanvas(E.W,E.H):Object.assign(document.createElement('canvas'),{width:E.W,height:E.H}); E.g=E.oc.getContext('2d'); E.cv=cv; PE.cur=E; return E; }catch(e){ PE.bad=true; return null; } }
function peGrab(E,now){ if(!E || E.bad || E.ve.state!=='configured') return; if(now-E.last<31 || E.ve.encodeQueueSize>3) return; E.last=now;
  try{ const cv=E.cv; if(cv.width===E.W && cv.height===E.H) E.g.drawImage(cv,0,0); else { const k=Math.max(E.W/cv.width,E.H/cv.height), dw=cv.width*k, dh=cv.height*k; E.g.drawImage(cv,(E.W-dw)/2,(E.H-dh)/2,dw,dh); }
    const vf=new VideoFrame(E.oc,{timestamp:Math.round((now-E.t0)*1000), duration:33333}); E.ve.encode(vf,{keyFrame:E.n%60===0}); vf.close(); E.n++; }catch(e){ E.bad=true; } }
function pfStart(){ try{ PF.frames.forEach(o=>{ try{ o.b.close(); }catch(e){} }); }catch(e){} PF.frames=[]; if(window.__phone || typeof createImageBitmap!=='function' || !window.__bigClip) return; const cv=$('cv'); if(!cv) return; const E=peStart(cv);
  const g=++PF.gen; PF.on=true; PF.endAt=0; PF.t0=performance.now(); let last=0, busy=false; const W=Math.min(640,cv.width), H=Math.round(W*cv.height/cv.width);
  const step=()=>{ if(!PF.on || g!==PF.gen) return; const now=performance.now(); if(!S.pitchInFlight && !S.playing){ PF.endAt=PF.endAt||now; } else PF.endAt=0; if(now-PF.t0>30000 || (PF.endAt && now-PF.endAt>1500)){ PF.on=false; pfFree(); return; }
    if(E && !E.bad){ peGrab(E,now); } else if(now-last>=41 && !busy){ last=now; busy=true; createImageBitmap(cv,{resizeWidth:W,resizeHeight:H,resizeQuality:'medium'}).then(b=>{ busy=false; if(g!==PF.gen){ b.close(); return; } PF.frames.push({t:now,b}); if(PF.frames.length>160){ const tail=96, old=PF.frames.slice(0,-tail), keep=[]; old.forEach((o,i)=>{ if(i%2===0) keep.push(o); else { try{ o.b.close(); }catch(e){} } }); PF.frames=keep.concat(PF.frames.slice(-tail)); } }   /* DW 2026-11-23: keep the whole pitch */).catch(()=>{ busy=false; }); }
    requestAnimationFrame(step); }; requestAnimationFrame(step); }
function pfStop(){ PF.on=false; }
function pfFree(){ try{ peFree(PE.cur); }catch(e){} PF.gen++; PF.frames.forEach(o=>{ try{ o.b.close(); }catch(e){} }); PF.frames=[]; }
/* mp4-muxer 5.1.3, MIT License, Copyright (c) 2023 Vanilagy */
"use strict";
var Mp4Muxer = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __accessCheck = (obj, member, msg) => {
    if (!member.has(obj))
      throw TypeError("Cannot " + msg);
  };
  var __privateGet = (obj, member, getter) => {
    __accessCheck(obj, member, "read from private field");
    return getter ? getter.call(obj) : member.get(obj);
  };
  var __privateAdd = (obj, member, value) => {
    if (member.has(obj))
      throw TypeError("Cannot add the same private member more than once");
    member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  };
  var __privateSet = (obj, member, value, setter) => {
    __accessCheck(obj, member, "write to private field");
    setter ? setter.call(obj, value) : member.set(obj, value);
    return value;
  };
  var __privateWrapper = (obj, member, setter, getter) => ({
    set _(value) {
      __privateSet(obj, member, value, setter);
    },
    get _() {
      return __privateGet(obj, member, getter);
    }
  });
  var __privateMethod = (obj, member, method) => {
    __accessCheck(obj, member, "access private method");
    return method;
  };

  // src/index.ts
  var src_exports = {};
  __export(src_exports, {
    ArrayBufferTarget: () => ArrayBufferTarget,
    FileSystemWritableFileStreamTarget: () => FileSystemWritableFileStreamTarget,
    Muxer: () => Muxer,
    StreamTarget: () => StreamTarget
  });

  // src/misc.ts
  var bytes = new Uint8Array(8);
  var view = new DataView(bytes.buffer);
  var u8 = (value) => {
    return [(value % 256 + 256) % 256];
  };
  var u16 = (value) => {
    view.setUint16(0, value, false);
    return [bytes[0], bytes[1]];
  };
  var i16 = (value) => {
    view.setInt16(0, value, false);
    return [bytes[0], bytes[1]];
  };
  var u24 = (value) => {
    view.setUint32(0, value, false);
    return [bytes[1], bytes[2], bytes[3]];
  };
  var u32 = (value) => {
    view.setUint32(0, value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var i32 = (value) => {
    view.setInt32(0, value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var u64 = (value) => {
    view.setUint32(0, Math.floor(value / 2 ** 32), false);
    view.setUint32(4, value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5], bytes[6], bytes[7]];
  };
  var fixed_8_8 = (value) => {
    view.setInt16(0, 2 ** 8 * value, false);
    return [bytes[0], bytes[1]];
  };
  var fixed_16_16 = (value) => {
    view.setInt32(0, 2 ** 16 * value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var fixed_2_30 = (value) => {
    view.setInt32(0, 2 ** 30 * value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var ascii = (text, nullTerminated = false) => {
    let bytes2 = Array(text.length).fill(null).map((_, i) => text.charCodeAt(i));
    if (nullTerminated)
      bytes2.push(0);
    return bytes2;
  };
  var last = (arr) => {
    return arr && arr[arr.length - 1];
  };
  var lastPresentedSample = (samples) => {
    let result = void 0;
    for (let sample of samples) {
      if (!result || sample.presentationTimestamp > result.presentationTimestamp) {
        result = sample;
      }
    }
    return result;
  };
  var intoTimescale = (timeInSeconds, timescale, round = true) => {
    let value = timeInSeconds * timescale;
    return round ? Math.round(value) : value;
  };
  var rotationMatrix = (rotationInDegrees) => {
    let theta = rotationInDegrees * (Math.PI / 180);
    let cosTheta = Math.cos(theta);
    let sinTheta = Math.sin(theta);
    return [
      cosTheta,
      sinTheta,
      0,
      -sinTheta,
      cosTheta,
      0,
      0,
      0,
      1
    ];
  };
  var IDENTITY_MATRIX = rotationMatrix(0);
  var matrixToBytes = (matrix) => {
    return [
      fixed_16_16(matrix[0]),
      fixed_16_16(matrix[1]),
      fixed_2_30(matrix[2]),
      fixed_16_16(matrix[3]),
      fixed_16_16(matrix[4]),
      fixed_2_30(matrix[5]),
      fixed_16_16(matrix[6]),
      fixed_16_16(matrix[7]),
      fixed_2_30(matrix[8])
    ];
  };
  var deepClone = (x) => {
    if (!x)
      return x;
    if (typeof x !== "object")
      return x;
    if (Array.isArray(x))
      return x.map(deepClone);
    return Object.fromEntries(Object.entries(x).map(([key, value]) => [key, deepClone(value)]));
  };
  var isU32 = (value) => {
    return value >= 0 && value < 2 ** 32;
  };

  // src/box.ts
  var box = (type, contents, children) => ({
    type,
    contents: contents && new Uint8Array(contents.flat(10)),
    children
  });
  var fullBox = (type, version, flags, contents, children) => box(
    type,
    [u8(version), u24(flags), contents ?? []],
    children
  );
  var ftyp = (details) => {
    let minorVersion = 512;
    if (details.fragmented)
      return box("ftyp", [
        ascii("iso5"),
        // Major brand
        u32(minorVersion),
        // Minor version
        // Compatible brands
        ascii("iso5"),
        ascii("iso6"),
        ascii("mp41")
      ]);
    return box("ftyp", [
      ascii("isom"),
      // Major brand
      u32(minorVersion),
      // Minor version
      // Compatible brands
      ascii("isom"),
      details.holdsAvc ? ascii("avc1") : [],
      ascii("mp41")
    ]);
  };
  var mdat = (reserveLargeSize) => ({ type: "mdat", largeSize: reserveLargeSize });
  var free = (size) => ({ type: "free", size });
  var moov = (tracks, creationTime, fragmented = false) => box("moov", null, [
    mvhd(creationTime, tracks),
    ...tracks.map((x) => trak(x, creationTime)),
    fragmented ? mvex(tracks) : null
  ]);
  var mvhd = (creationTime, tracks) => {
    let duration = intoTimescale(Math.max(
      0,
      ...tracks.filter((x) => x.samples.length > 0).map((x) => {
        const lastSample = lastPresentedSample(x.samples);
        return lastSample.presentationTimestamp + lastSample.duration;
      })
    ), GLOBAL_TIMESCALE);
    let nextTrackId = Math.max(...tracks.map((x) => x.id)) + 1;
    let needsU64 = !isU32(creationTime) || !isU32(duration);
    let u32OrU64 = needsU64 ? u64 : u32;
    return fullBox("mvhd", +needsU64, 0, [
      u32OrU64(creationTime),
      // Creation time
      u32OrU64(creationTime),
      // Modification time
      u32(GLOBAL_TIMESCALE),
      // Timescale
      u32OrU64(duration),
      // Duration
      fixed_16_16(1),
      // Preferred rate
      fixed_8_8(1),
      // Preferred volume
      Array(10).fill(0),
      // Reserved
      matrixToBytes(IDENTITY_MATRIX),
      // Matrix
      Array(24).fill(0),
      // Pre-defined
      u32(nextTrackId)
      // Next track ID
    ]);
  };
  var trak = (track, creationTime) => box("trak", null, [
    tkhd(track, creationTime),
    mdia(track, creationTime)
  ]);
  var tkhd = (track, creationTime) => {
    let lastSample = lastPresentedSample(track.samples);
    let durationInGlobalTimescale = intoTimescale(
      lastSample ? lastSample.presentationTimestamp + lastSample.duration : 0,
      GLOBAL_TIMESCALE
    );
    let needsU64 = !isU32(creationTime) || !isU32(durationInGlobalTimescale);
    let u32OrU64 = needsU64 ? u64 : u32;
    let matrix;
    if (track.info.type === "video") {
      matrix = typeof track.info.rotation === "number" ? rotationMatrix(track.info.rotation) : track.info.rotation;
    } else {
      matrix = IDENTITY_MATRIX;
    }
    return fullBox("tkhd", +needsU64, 3, [
      u32OrU64(creationTime),
      // Creation time
      u32OrU64(creationTime),
      // Modification time
      u32(track.id),
      // Track ID
      u32(0),
      // Reserved
      u32OrU64(durationInGlobalTimescale),
      // Duration
      Array(8).fill(0),
      // Reserved
      u16(0),
      // Layer
      u16(0),
      // Alternate group
      fixed_8_8(track.info.type === "audio" ? 1 : 0),
      // Volume
      u16(0),
      // Reserved
      matrixToBytes(matrix),
      // Matrix
      fixed_16_16(track.info.type === "video" ? track.info.width : 0),
      // Track width
      fixed_16_16(track.info.type === "video" ? track.info.height : 0)
      // Track height
    ]);
  };
  var mdia = (track, creationTime) => box("mdia", null, [
    mdhd(track, creationTime),
    hdlr(track.info.type === "video" ? "vide" : "soun"),
    minf(track)
  ]);
  var mdhd = (track, creationTime) => {
    let lastSample = lastPresentedSample(track.samples);
    let localDuration = intoTimescale(
      lastSample ? lastSample.presentationTimestamp + lastSample.duration : 0,
      track.timescale
    );
    let needsU64 = !isU32(creationTime) || !isU32(localDuration);
    let u32OrU64 = needsU64 ? u64 : u32;
    return fullBox("mdhd", +needsU64, 0, [
      u32OrU64(creationTime),
      // Creation time
      u32OrU64(creationTime),
      // Modification time
      u32(track.timescale),
      // Timescale
      u32OrU64(localDuration),
      // Duration
      u16(21956),
      // Language ("und", undetermined)
      u16(0)
      // Quality
    ]);
  };
  var hdlr = (componentSubtype) => fullBox("hdlr", 0, 0, [
    ascii("mhlr"),
    // Component type
    ascii(componentSubtype),
    // Component subtype
    u32(0),
    // Component manufacturer
    u32(0),
    // Component flags
    u32(0),
    // Component flags mask
    ascii("mp4-muxer-hdlr", true)
    // Component name
  ]);
  var minf = (track) => box("minf", null, [
    track.info.type === "video" ? vmhd() : smhd(),
    dinf(),
    stbl(track)
  ]);
  var vmhd = () => fullBox("vmhd", 0, 1, [
    u16(0),
    // Graphics mode
    u16(0),
    // Opcolor R
    u16(0),
    // Opcolor G
    u16(0)
    // Opcolor B
  ]);
  var smhd = () => fullBox("smhd", 0, 0, [
    u16(0),
    // Balance
    u16(0)
    // Reserved
  ]);
  var dinf = () => box("dinf", null, [
    dref()
  ]);
  var dref = () => fullBox("dref", 0, 0, [
    u32(1)
    // Entry count
  ], [
    url()
  ]);
  var url = () => fullBox("url ", 0, 1);
  var stbl = (track) => {
    const needsCtts = track.compositionTimeOffsetTable.length > 1 || track.compositionTimeOffsetTable.some((x) => x.sampleCompositionTimeOffset !== 0);
    return box("stbl", null, [
      stsd(track),
      stts(track),
      stss(track),
      stsc(track),
      stsz(track),
      stco(track),
      needsCtts ? ctts(track) : null
    ]);
  };
  var stsd = (track) => fullBox("stsd", 0, 0, [
    u32(1)
    // Entry count
  ], [
    track.info.type === "video" ? videoSampleDescription(
      VIDEO_CODEC_TO_BOX_NAME[track.info.codec],
      track
    ) : soundSampleDescription(
      AUDIO_CODEC_TO_BOX_NAME[track.info.codec],
      track
    )
  ]);
  var videoSampleDescription = (compressionType, track) => box(compressionType, [
    Array(6).fill(0),
    // Reserved
    u16(1),
    // Data reference index
    u16(0),
    // Pre-defined
    u16(0),
    // Reserved
    Array(12).fill(0),
    // Pre-defined
    u16(track.info.width),
    // Width
    u16(track.info.height),
    // Height
    u32(4718592),
    // Horizontal resolution
    u32(4718592),
    // Vertical resolution
    u32(0),
    // Reserved
    u16(1),
    // Frame count
    Array(32).fill(0),
    // Compressor name
    u16(24),
    // Depth
    i16(65535)
    // Pre-defined
  ], [
    VIDEO_CODEC_TO_CONFIGURATION_BOX[track.info.codec](track)
  ]);
  var avcC = (track) => track.info.decoderConfig && box("avcC", [
    // For AVC, description is an AVCDecoderConfigurationRecord, so nothing else to do here
    ...new Uint8Array(track.info.decoderConfig.description)
  ]);
  var hvcC = (track) => track.info.decoderConfig && box("hvcC", [
    // For HEVC, description is a HEVCDecoderConfigurationRecord, so nothing else to do here
    ...new Uint8Array(track.info.decoderConfig.description)
  ]);
  var vpcC = (track) => {
    if (!track.info.decoderConfig) {
      return null;
    }
    let decoderConfig = track.info.decoderConfig;
    if (!decoderConfig.colorSpace) {
      throw new Error(`'colorSpace' is required in the decoder config for VP9.`);
    }
    let parts = decoderConfig.codec.split(".");
    let profile = Number(parts[1]);
    let level = Number(parts[2]);
    let bitDepth = Number(parts[3]);
    let chromaSubsampling = 0;
    let thirdByte = (bitDepth << 4) + (chromaSubsampling << 1) + Number(decoderConfig.colorSpace.fullRange);
    let colourPrimaries = 2;
    let transferCharacteristics = 2;
    let matrixCoefficients = 2;
    return fullBox("vpcC", 1, 0, [
      u8(profile),
      // Profile
      u8(level),
      // Level
      u8(thirdByte),
      // Bit depth, chroma subsampling, full range
      u8(colourPrimaries),
      // Colour primaries
      u8(transferCharacteristics),
      // Transfer characteristics
      u8(matrixCoefficients),
      // Matrix coefficients
      u16(0)
      // Codec initialization data size
    ]);
  };
  var av1C = () => {
    let marker = 1;
    let version = 1;
    let firstByte = (marker << 7) + version;
    return box("av1C", [
      firstByte,
      0,
      0,
      0
    ]);
  };
  var soundSampleDescription = (compressionType, track) => box(compressionType, [
    Array(6).fill(0),
    // Reserved
    u16(1),
    // Data reference index
    u16(0),
    // Version
    u16(0),
    // Revision level
    u32(0),
    // Vendor
    u16(track.info.numberOfChannels),
    // Number of channels
    u16(16),
    // Sample size (bits)
    u16(0),
    // Compression ID
    u16(0),
    // Packet size
    fixed_16_16(track.info.sampleRate)
    // Sample rate
  ], [
    AUDIO_CODEC_TO_CONFIGURATION_BOX[track.info.codec](track)
  ]);
  var esds = (track) => {
    let description = new Uint8Array(track.info.decoderConfig.description);
    return fullBox("esds", 0, 0, [
      // https://stackoverflow.com/a/54803118
      u32(58753152),
      // TAG(3) = Object Descriptor ([2])
      u8(32 + description.byteLength),
      // length of this OD (which includes the next 2 tags)
      u16(1),
      // ES_ID = 1
      u8(0),
      // flags etc = 0
      u32(75530368),
      // TAG(4) = ES Descriptor ([2]) embedded in above OD
      u8(18 + description.byteLength),
      // length of this ESD
      u8(64),
      // MPEG-4 Audio
      u8(21),
      // stream type(6bits)=5 audio, flags(2bits)=1
      u24(0),
      // 24bit buffer size
      u32(130071),
      // max bitrate
      u32(130071),
      // avg bitrate
      u32(92307584),
      // TAG(5) = ASC ([2],[3]) embedded in above OD
      u8(description.byteLength),
      // length
      ...description,
      u32(109084800),
      // TAG(6)
      u8(1),
      // length
      u8(2)
      // data
    ]);
  };
  var dOps = (track) => {
    let preskip = 3840;
    let gain = 0;
    const description = track.info.decoderConfig?.description;
    if (description) {
      if (description.byteLength < 18) {
        throw new TypeError("Invalid decoder description provided for Opus; must be at least 18 bytes long.");
      }
      const view2 = ArrayBuffer.isView(description) ? new DataView(description.buffer, description.byteOffset, description.byteLength) : new DataView(description);
      preskip = view2.getUint16(10, true);
      gain = view2.getInt16(14, true);
    }
    return box("dOps", [
      u8(0),
      // Version
      u8(track.info.numberOfChannels),
      // OutputChannelCount
      u16(preskip),
      u32(track.info.sampleRate),
      // InputSampleRate
      fixed_8_8(gain),
      // OutputGain
      u8(0)
      // ChannelMappingFamily
    ]);
  };
  var stts = (track) => {
    return fullBox("stts", 0, 0, [
      u32(track.timeToSampleTable.length),
      // Number of entries
      track.timeToSampleTable.map((x) => [
        // Time-to-sample table
        u32(x.sampleCount),
        // Sample count
        u32(x.sampleDelta)
        // Sample duration
      ])
    ]);
  };
  var stss = (track) => {
    if (track.samples.every((x) => x.type === "key"))
      return null;
    let keySamples = [...track.samples.entries()].filter(([, sample]) => sample.type === "key");
    return fullBox("stss", 0, 0, [
      u32(keySamples.length),
      // Number of entries
      keySamples.map(([index]) => u32(index + 1))
      // Sync sample table
    ]);
  };
  var stsc = (track) => {
    return fullBox("stsc", 0, 0, [
      u32(track.compactlyCodedChunkTable.length),
      // Number of entries
      track.compactlyCodedChunkTable.map((x) => [
        // Sample-to-chunk table
        u32(x.firstChunk),
        // First chunk
        u32(x.samplesPerChunk),
        // Samples per chunk
        u32(1)
        // Sample description index
      ])
    ]);
  };
  var stsz = (track) => fullBox("stsz", 0, 0, [
    u32(0),
    // Sample size (0 means non-constant size)
    u32(track.samples.length),
    // Number of entries
    track.samples.map((x) => u32(x.size))
    // Sample size table
  ]);
  var stco = (track) => {
    if (track.finalizedChunks.length > 0 && last(track.finalizedChunks).offset >= 2 ** 32) {
      return fullBox("co64", 0, 0, [
        u32(track.finalizedChunks.length),
        // Number of entries
        track.finalizedChunks.map((x) => u64(x.offset))
        // Chunk offset table
      ]);
    }
    return fullBox("stco", 0, 0, [
      u32(track.finalizedChunks.length),
      // Number of entries
      track.finalizedChunks.map((x) => u32(x.offset))
      // Chunk offset table
    ]);
  };
  var ctts = (track) => {
    return fullBox("ctts", 0, 0, [
      u32(track.compositionTimeOffsetTable.length),
      // Number of entries
      track.compositionTimeOffsetTable.map((x) => [
        // Time-to-sample table
        u32(x.sampleCount),
        // Sample count
        u32(x.sampleCompositionTimeOffset)
        // Sample offset
      ])
    ]);
  };
  var mvex = (tracks) => {
    return box("mvex", null, tracks.map(trex));
  };
  var trex = (track) => {
    return fullBox("trex", 0, 0, [
      u32(track.id),
      // Track ID
      u32(1),
      // Default sample description index
      u32(0),
      // Default sample duration
      u32(0),
      // Default sample size
      u32(0)
      // Default sample flags
    ]);
  };
  var moof = (sequenceNumber, tracks) => {
    return box("moof", null, [
      mfhd(sequenceNumber),
      ...tracks.map(traf)
    ]);
  };
  var mfhd = (sequenceNumber) => {
    return fullBox("mfhd", 0, 0, [
      u32(sequenceNumber)
      // Sequence number
    ]);
  };
  var fragmentSampleFlags = (sample) => {
    let byte1 = 0;
    let byte2 = 0;
    let byte3 = 0;
    let byte4 = 0;
    let sampleIsDifferenceSample = sample.type === "delta";
    byte2 |= +sampleIsDifferenceSample;
    if (sampleIsDifferenceSample) {
      byte1 |= 1;
    } else {
      byte1 |= 2;
    }
    return byte1 << 24 | byte2 << 16 | byte3 << 8 | byte4;
  };
  var traf = (track) => {
    return box("traf", null, [
      tfhd(track),
      tfdt(track),
      trun(track)
    ]);
  };
  var tfhd = (track) => {
    let tfFlags = 0;
    tfFlags |= 8;
    tfFlags |= 16;
    tfFlags |= 32;
    tfFlags |= 131072;
    let referenceSample = track.currentChunk.samples[1] ?? track.currentChunk.samples[0];
    let referenceSampleInfo = {
      duration: referenceSample.timescaleUnitsToNextSample,
      size: referenceSample.size,
      flags: fragmentSampleFlags(referenceSample)
    };
    return fullBox("tfhd", 0, tfFlags, [
      u32(track.id),
      // Track ID
      u32(referenceSampleInfo.duration),
      // Default sample duration
      u32(referenceSampleInfo.size),
      // Default sample size
      u32(referenceSampleInfo.flags)
      // Default sample flags
    ]);
  };
  var tfdt = (track) => {
    return fullBox("tfdt", 1, 0, [
      u64(intoTimescale(track.currentChunk.startTimestamp, track.timescale))
      // Base Media Decode Time
    ]);
  };
  var trun = (track) => {
    let allSampleDurations = track.currentChunk.samples.map((x) => x.timescaleUnitsToNextSample);
    let allSampleSizes = track.currentChunk.samples.map((x) => x.size);
    let allSampleFlags = track.currentChunk.samples.map(fragmentSampleFlags);
    let allSampleCompositionTimeOffsets = track.currentChunk.samples.map((x) => intoTimescale(x.presentationTimestamp - x.decodeTimestamp, track.timescale));
    let uniqueSampleDurations = new Set(allSampleDurations);
    let uniqueSampleSizes = new Set(allSampleSizes);
    let uniqueSampleFlags = new Set(allSampleFlags);
    let uniqueSampleCompositionTimeOffsets = new Set(allSampleCompositionTimeOffsets);
    let firstSampleFlagsPresent = uniqueSampleFlags.size === 2 && allSampleFlags[0] !== allSampleFlags[1];
    let sampleDurationPresent = uniqueSampleDurations.size > 1;
    let sampleSizePresent = uniqueSampleSizes.size > 1;
    let sampleFlagsPresent = !firstSampleFlagsPresent && uniqueSampleFlags.size > 1;
    let sampleCompositionTimeOffsetsPresent = uniqueSampleCompositionTimeOffsets.size > 1 || [...uniqueSampleCompositionTimeOffsets].some((x) => x !== 0);
    let flags = 0;
    flags |= 1;
    flags |= 4 * +firstSampleFlagsPresent;
    flags |= 256 * +sampleDurationPresent;
    flags |= 512 * +sampleSizePresent;
    flags |= 1024 * +sampleFlagsPresent;
    flags |= 2048 * +sampleCompositionTimeOffsetsPresent;
    return fullBox("trun", 1, flags, [
      u32(track.currentChunk.samples.length),
      // Sample count
      u32(track.currentChunk.offset - track.currentChunk.moofOffset || 0),
      // Data offset
      firstSampleFlagsPresent ? u32(allSampleFlags[0]) : [],
      track.currentChunk.samples.map((_, i) => [
        sampleDurationPresent ? u32(allSampleDurations[i]) : [],
        // Sample duration
        sampleSizePresent ? u32(allSampleSizes[i]) : [],
        // Sample size
        sampleFlagsPresent ? u32(allSampleFlags[i]) : [],
        // Sample flags
        // Sample composition time offsets
        sampleCompositionTimeOffsetsPresent ? i32(allSampleCompositionTimeOffsets[i]) : []
      ])
    ]);
  };
  var mfra = (tracks) => {
    return box("mfra", null, [
      ...tracks.map(tfra),
      mfro()
    ]);
  };
  var tfra = (track, trackIndex) => {
    let version = 1;
    return fullBox("tfra", version, 0, [
      u32(track.id),
      // Track ID
      u32(63),
      // This specifies that traf number, trun number and sample number are 32-bit ints
      u32(track.finalizedChunks.length),
      // Number of entries
      track.finalizedChunks.map((chunk) => [
        u64(intoTimescale(chunk.startTimestamp, track.timescale)),
        // Time
        u64(chunk.moofOffset),
        // moof offset
        u32(trackIndex + 1),
        // traf number
        u32(1),
        // trun number
        u32(1)
        // Sample number
      ])
    ]);
  };
  var mfro = () => {
    return fullBox("mfro", 0, 0, [
      // This value needs to be overwritten manually from the outside, where the actual size of the enclosing mfra box
      // is known
      u32(0)
      // Size
    ]);
  };
  var VIDEO_CODEC_TO_BOX_NAME = {
    "avc": "avc1",
    "hevc": "hvc1",
    "vp9": "vp09",
    "av1": "av01"
  };
  var VIDEO_CODEC_TO_CONFIGURATION_BOX = {
    "avc": avcC,
    "hevc": hvcC,
    "vp9": vpcC,
    "av1": av1C
  };
  var AUDIO_CODEC_TO_BOX_NAME = {
    "aac": "mp4a",
    "opus": "Opus"
  };
  var AUDIO_CODEC_TO_CONFIGURATION_BOX = {
    "aac": esds,
    "opus": dOps
  };

  // src/target.ts
  var isTarget = Symbol("isTarget");
  var Target = class {
  };
  isTarget;
  var ArrayBufferTarget = class extends Target {
    constructor() {
      super(...arguments);
      this.buffer = null;
    }
  };
  var StreamTarget = class extends Target {
    constructor(options) {
      super();
      this.options = options;
      if (typeof options !== "object") {
        throw new TypeError("StreamTarget requires an options object to be passed to its constructor.");
      }
      if (options.onData) {
        if (typeof options.onData !== "function") {
          throw new TypeError("options.onData, when provided, must be a function.");
        }
        if (options.onData.length < 2) {
          throw new TypeError(
            "options.onData, when provided, must be a function that takes in at least two arguments (data and position). Ignoring the position argument, which specifies the byte offset at which the data is to be written, can lead to broken outputs."
          );
        }
      }
      if (options.chunked !== void 0 && typeof options.chunked !== "boolean") {
        throw new TypeError("options.chunked, when provided, must be a boolean.");
      }
      if (options.chunkSize !== void 0 && (!Number.isInteger(options.chunkSize) || options.chunkSize <= 0)) {
        throw new TypeError("options.chunkSize, when provided, must be a positive integer.");
      }
    }
  };
  var FileSystemWritableFileStreamTarget = class extends Target {
    constructor(stream, options) {
      super();
      this.stream = stream;
      this.options = options;
      if (!(stream instanceof FileSystemWritableFileStream)) {
        throw new TypeError("FileSystemWritableFileStreamTarget requires a FileSystemWritableFileStream instance.");
      }
      if (options !== void 0 && typeof options !== "object") {
        throw new TypeError("FileSystemWritableFileStreamTarget's options, when provided, must be an object.");
      }
      if (options) {
        if (options.chunkSize !== void 0 && (!Number.isInteger(options.chunkSize) || options.chunkSize <= 0)) {
          throw new TypeError("options.chunkSize, when provided, must be a positive integer");
        }
      }
    }
  };

  // src/writer.ts
  var _helper, _helperView;
  var Writer = class {
    constructor() {
      this.pos = 0;
      __privateAdd(this, _helper, new Uint8Array(8));
      __privateAdd(this, _helperView, new DataView(__privateGet(this, _helper).buffer));
      /**
       * Stores the position from the start of the file to where boxes elements have been written. This is used to
       * rewrite/edit elements that were already added before, and to measure sizes of things.
       */
      this.offsets = /* @__PURE__ */ new WeakMap();
    }
    /** Sets the current position for future writes to a new one. */
    seek(newPos) {
      this.pos = newPos;
    }
    writeU32(value) {
      __privateGet(this, _helperView).setUint32(0, value, false);
      this.write(__privateGet(this, _helper).subarray(0, 4));
    }
    writeU64(value) {
      __privateGet(this, _helperView).setUint32(0, Math.floor(value / 2 ** 32), false);
      __privateGet(this, _helperView).setUint32(4, value, false);
      this.write(__privateGet(this, _helper).subarray(0, 8));
    }
    writeAscii(text) {
      for (let i = 0; i < text.length; i++) {
        __privateGet(this, _helperView).setUint8(i % 8, text.charCodeAt(i));
        if (i % 8 === 7)
          this.write(__privateGet(this, _helper));
      }
      if (text.length % 8 !== 0) {
        this.write(__privateGet(this, _helper).subarray(0, text.length % 8));
      }
    }
    writeBox(box2) {
      this.offsets.set(box2, this.pos);
      if (box2.contents && !box2.children) {
        this.writeBoxHeader(box2, box2.size ?? box2.contents.byteLength + 8);
        this.write(box2.contents);
      } else {
        let startPos = this.pos;
        this.writeBoxHeader(box2, 0);
        if (box2.contents)
          this.write(box2.contents);
        if (box2.children) {
          for (let child of box2.children)
            if (child)
              this.writeBox(child);
        }
        let endPos = this.pos;
        let size = box2.size ?? endPos - startPos;
        this.seek(startPos);
        this.writeBoxHeader(box2, size);
        this.seek(endPos);
      }
    }
    writeBoxHeader(box2, size) {
      this.writeU32(box2.largeSize ? 1 : size);
      this.writeAscii(box2.type);
      if (box2.largeSize)
        this.writeU64(size);
    }
    measureBoxHeader(box2) {
      return 8 + (box2.largeSize ? 8 : 0);
    }
    patchBox(box2) {
      let endPos = this.pos;
      this.seek(this.offsets.get(box2));
      this.writeBox(box2);
      this.seek(endPos);
    }
    measureBox(box2) {
      if (box2.contents && !box2.children) {
        let headerSize = this.measureBoxHeader(box2);
        return headerSize + box2.contents.byteLength;
      } else {
        let result = this.measureBoxHeader(box2);
        if (box2.contents)
          result += box2.contents.byteLength;
        if (box2.children) {
          for (let child of box2.children)
            if (child)
              result += this.measureBox(child);
        }
        return result;
      }
    }
  };
  _helper = new WeakMap();
  _helperView = new WeakMap();
  var _target, _buffer, _bytes, _maxPos, _ensureSize, ensureSize_fn;
  var ArrayBufferTargetWriter = class extends Writer {
    constructor(target) {
      super();
      __privateAdd(this, _ensureSize);
      __privateAdd(this, _target, void 0);
      __privateAdd(this, _buffer, new ArrayBuffer(2 ** 16));
      __privateAdd(this, _bytes, new Uint8Array(__privateGet(this, _buffer)));
      __privateAdd(this, _maxPos, 0);
      __privateSet(this, _target, target);
    }
    write(data) {
      __privateMethod(this, _ensureSize, ensureSize_fn).call(this, this.pos + data.byteLength);
      __privateGet(this, _bytes).set(data, this.pos);
      this.pos += data.byteLength;
      __privateSet(this, _maxPos, Math.max(__privateGet(this, _maxPos), this.pos));
    }
    finalize() {
      __privateMethod(this, _ensureSize, ensureSize_fn).call(this, this.pos);
      __privateGet(this, _target).buffer = __privateGet(this, _buffer).slice(0, Math.max(__privateGet(this, _maxPos), this.pos));
    }
  };
  _target = new WeakMap();
  _buffer = new WeakMap();
  _bytes = new WeakMap();
  _maxPos = new WeakMap();
  _ensureSize = new WeakSet();
  ensureSize_fn = function(size) {
    let newLength = __privateGet(this, _buffer).byteLength;
    while (newLength < size)
      newLength *= 2;
    if (newLength === __privateGet(this, _buffer).byteLength)
      return;
    let newBuffer = new ArrayBuffer(newLength);
    let newBytes = new Uint8Array(newBuffer);
    newBytes.set(__privateGet(this, _bytes), 0);
    __privateSet(this, _buffer, newBuffer);
    __privateSet(this, _bytes, newBytes);
  };
  var _target2, _sections;
  var StreamTargetWriter = class extends Writer {
    constructor(target) {
      super();
      __privateAdd(this, _target2, void 0);
      __privateAdd(this, _sections, []);
      __privateSet(this, _target2, target);
    }
    write(data) {
      __privateGet(this, _sections).push({
        data: data.slice(),
        start: this.pos
      });
      this.pos += data.byteLength;
    }
    flush() {
      if (__privateGet(this, _sections).length === 0)
        return;
      let chunks = [];
      let sorted = [...__privateGet(this, _sections)].sort((a, b) => a.start - b.start);
      chunks.push({
        start: sorted[0].start,
        size: sorted[0].data.byteLength
      });
      for (let i = 1; i < sorted.length; i++) {
        let lastChunk = chunks[chunks.length - 1];
        let section = sorted[i];
        if (section.start <= lastChunk.start + lastChunk.size) {
          lastChunk.size = Math.max(lastChunk.size, section.start + section.data.byteLength - lastChunk.start);
        } else {
          chunks.push({
            start: section.start,
            size: section.data.byteLength
          });
        }
      }
      for (let chunk of chunks) {
        chunk.data = new Uint8Array(chunk.size);
        for (let section of __privateGet(this, _sections)) {
          if (chunk.start <= section.start && section.start < chunk.start + chunk.size) {
            chunk.data.set(section.data, section.start - chunk.start);
          }
        }
        __privateGet(this, _target2).options.onData?.(chunk.data, chunk.start);
      }
      __privateGet(this, _sections).length = 0;
    }
    finalize() {
    }
  };
  _target2 = new WeakMap();
  _sections = new WeakMap();
  var DEFAULT_CHUNK_SIZE = 2 ** 24;
  var MAX_CHUNKS_AT_ONCE = 2;
  var _target3, _chunkSize, _chunks, _writeDataIntoChunks, writeDataIntoChunks_fn, _insertSectionIntoChunk, insertSectionIntoChunk_fn, _createChunk, createChunk_fn, _flushChunks, flushChunks_fn;
  var ChunkedStreamTargetWriter = class extends Writer {
    constructor(target) {
      super();
      __privateAdd(this, _writeDataIntoChunks);
      __privateAdd(this, _insertSectionIntoChunk);
      __privateAdd(this, _createChunk);
      __privateAdd(this, _flushChunks);
      __privateAdd(this, _target3, void 0);
      __privateAdd(this, _chunkSize, void 0);
      /**
       * The data is divided up into fixed-size chunks, whose contents are first filled in RAM and then flushed out.
       * A chunk is flushed if all of its contents have been written.
       */
      __privateAdd(this, _chunks, []);
      __privateSet(this, _target3, target);
      __privateSet(this, _chunkSize, target.options?.chunkSize ?? DEFAULT_CHUNK_SIZE);
      if (!Number.isInteger(__privateGet(this, _chunkSize)) || __privateGet(this, _chunkSize) < 2 ** 10) {
        throw new Error("Invalid StreamTarget options: chunkSize must be an integer not smaller than 1024.");
      }
    }
    write(data) {
      __privateMethod(this, _writeDataIntoChunks, writeDataIntoChunks_fn).call(this, data, this.pos);
      __privateMethod(this, _flushChunks, flushChunks_fn).call(this);
      this.pos += data.byteLength;
    }
    finalize() {
      __privateMethod(this, _flushChunks, flushChunks_fn).call(this, true);
    }
  };
  _target3 = new WeakMap();
  _chunkSize = new WeakMap();
  _chunks = new WeakMap();
  _writeDataIntoChunks = new WeakSet();
  writeDataIntoChunks_fn = function(data, position) {
    let chunkIndex = __privateGet(this, _chunks).findIndex((x) => x.start <= position && position < x.start + __privateGet(this, _chunkSize));
    if (chunkIndex === -1)
      chunkIndex = __privateMethod(this, _createChunk, createChunk_fn).call(this, position);
    let chunk = __privateGet(this, _chunks)[chunkIndex];
    let relativePosition = position - chunk.start;
    let toWrite = data.subarray(0, Math.min(__privateGet(this, _chunkSize) - relativePosition, data.byteLength));
    chunk.data.set(toWrite, relativePosition);
    let section = {
      start: relativePosition,
      end: relativePosition + toWrite.byteLength
    };
    __privateMethod(this, _insertSectionIntoChunk, insertSectionIntoChunk_fn).call(this, chunk, section);
    if (chunk.written[0].start === 0 && chunk.written[0].end === __privateGet(this, _chunkSize)) {
      chunk.shouldFlush = true;
    }
    if (__privateGet(this, _chunks).length > MAX_CHUNKS_AT_ONCE) {
      for (let i = 0; i < __privateGet(this, _chunks).length - 1; i++) {
        __privateGet(this, _chunks)[i].shouldFlush = true;
      }
      __privateMethod(this, _flushChunks, flushChunks_fn).call(this);
    }
    if (toWrite.byteLength < data.byteLength) {
      __privateMethod(this, _writeDataIntoChunks, writeDataIntoChunks_fn).call(this, data.subarray(toWrite.byteLength), position + toWrite.byteLength);
    }
  };
  _insertSectionIntoChunk = new WeakSet();
  insertSectionIntoChunk_fn = function(chunk, section) {
    let low = 0;
    let high = chunk.written.length - 1;
    let index = -1;
    while (low <= high) {
      let mid = Math.floor(low + (high - low + 1) / 2);
      if (chunk.written[mid].start <= section.start) {
        low = mid + 1;
        index = mid;
      } else {
        high = mid - 1;
      }
    }
    chunk.written.splice(index + 1, 0, section);
    if (index === -1 || chunk.written[index].end < section.start)
      index++;
    while (index < chunk.written.length - 1 && chunk.written[index].end >= chunk.written[index + 1].start) {
      chunk.written[index].end = Math.max(chunk.written[index].end, chunk.written[index + 1].end);
      chunk.written.splice(index + 1, 1);
    }
  };
  _createChunk = new WeakSet();
  createChunk_fn = function(includesPosition) {
    let start = Math.floor(includesPosition / __privateGet(this, _chunkSize)) * __privateGet(this, _chunkSize);
    let chunk = {
      start,
      data: new Uint8Array(__privateGet(this, _chunkSize)),
      written: [],
      shouldFlush: false
    };
    __privateGet(this, _chunks).push(chunk);
    __privateGet(this, _chunks).sort((a, b) => a.start - b.start);
    return __privateGet(this, _chunks).indexOf(chunk);
  };
  _flushChunks = new WeakSet();
  flushChunks_fn = function(force = false) {
    for (let i = 0; i < __privateGet(this, _chunks).length; i++) {
      let chunk = __privateGet(this, _chunks)[i];
      if (!chunk.shouldFlush && !force)
        continue;
      for (let section of chunk.written) {
        __privateGet(this, _target3).options.onData?.(
          chunk.data.subarray(section.start, section.end),
          chunk.start + section.start
        );
      }
      __privateGet(this, _chunks).splice(i--, 1);
    }
  };
  var FileSystemWritableFileStreamTargetWriter = class extends ChunkedStreamTargetWriter {
    constructor(target) {
      super(new StreamTarget({
        onData: (data, position) => target.stream.write({
          type: "write",
          data,
          position
        }),
        chunkSize: target.options?.chunkSize
      }));
    }
  };

  // src/muxer.ts
  var GLOBAL_TIMESCALE = 1e3;
  var SUPPORTED_VIDEO_CODECS = ["avc", "hevc", "vp9", "av1"];
  var SUPPORTED_AUDIO_CODECS = ["aac", "opus"];
  var TIMESTAMP_OFFSET = 2082844800;
  var FIRST_TIMESTAMP_BEHAVIORS = ["strict", "offset", "cross-track-offset"];
  var _options, _writer, _ftypSize, _mdat, _videoTrack, _audioTrack, _creationTime, _finalizedChunks, _nextFragmentNumber, _videoSampleQueue, _audioSampleQueue, _finalized, _validateOptions, validateOptions_fn, _writeHeader, writeHeader_fn, _computeMoovSizeUpperBound, computeMoovSizeUpperBound_fn, _prepareTracks, prepareTracks_fn, _generateMpeg4AudioSpecificConfig, generateMpeg4AudioSpecificConfig_fn, _createSampleForTrack, createSampleForTrack_fn, _addSampleToTrack, addSampleToTrack_fn, _validateTimestamp, validateTimestamp_fn, _finalizeCurrentChunk, finalizeCurrentChunk_fn, _finalizeFragment, finalizeFragment_fn, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn, _ensureNotFinalized, ensureNotFinalized_fn;
  var Muxer = class {
    constructor(options) {
      __privateAdd(this, _validateOptions);
      __privateAdd(this, _writeHeader);
      __privateAdd(this, _computeMoovSizeUpperBound);
      __privateAdd(this, _prepareTracks);
      // https://wiki.multimedia.cx/index.php/MPEG-4_Audio
      __privateAdd(this, _generateMpeg4AudioSpecificConfig);
      __privateAdd(this, _createSampleForTrack);
      __privateAdd(this, _addSampleToTrack);
      __privateAdd(this, _validateTimestamp);
      __privateAdd(this, _finalizeCurrentChunk);
      __privateAdd(this, _finalizeFragment);
      __privateAdd(this, _maybeFlushStreamingTargetWriter);
      __privateAdd(this, _ensureNotFinalized);
      __privateAdd(this, _options, void 0);
      __privateAdd(this, _writer, void 0);
      __privateAdd(this, _ftypSize, void 0);
      __privateAdd(this, _mdat, void 0);
      __privateAdd(this, _videoTrack, null);
      __privateAdd(this, _audioTrack, null);
      __privateAdd(this, _creationTime, Math.floor(Date.now() / 1e3) + TIMESTAMP_OFFSET);
      __privateAdd(this, _finalizedChunks, []);
      // Fields for fragmented MP4:
      __privateAdd(this, _nextFragmentNumber, 1);
      __privateAdd(this, _videoSampleQueue, []);
      __privateAdd(this, _audioSampleQueue, []);
      __privateAdd(this, _finalized, false);
      __privateMethod(this, _validateOptions, validateOptions_fn).call(this, options);
      options.video = deepClone(options.video);
      options.audio = deepClone(options.audio);
      options.fastStart = deepClone(options.fastStart);
      this.target = options.target;
      __privateSet(this, _options, {
        firstTimestampBehavior: "strict",
        ...options
      });
      if (options.target instanceof ArrayBufferTarget) {
        __privateSet(this, _writer, new ArrayBufferTargetWriter(options.target));
      } else if (options.target instanceof StreamTarget) {
        __privateSet(this, _writer, options.target.options?.chunked ? new ChunkedStreamTargetWriter(options.target) : new StreamTargetWriter(options.target));
      } else if (options.target instanceof FileSystemWritableFileStreamTarget) {
        __privateSet(this, _writer, new FileSystemWritableFileStreamTargetWriter(options.target));
      } else {
        throw new Error(`Invalid target: ${options.target}`);
      }
      __privateMethod(this, _prepareTracks, prepareTracks_fn).call(this);
      __privateMethod(this, _writeHeader, writeHeader_fn).call(this);
    }
    addVideoChunk(sample, meta, timestamp, compositionTimeOffset) {
      if (!(sample instanceof EncodedVideoChunk)) {
        throw new TypeError("addVideoChunk's first argument (sample) must be of type EncodedVideoChunk.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addVideoChunk's second argument (meta), when provided, must be an object.");
      }
      if (timestamp !== void 0 && (!Number.isFinite(timestamp) || timestamp < 0)) {
        throw new TypeError(
          "addVideoChunk's third argument (timestamp), when provided, must be a non-negative real number."
        );
      }
      if (compositionTimeOffset !== void 0 && !Number.isFinite(compositionTimeOffset)) {
        throw new TypeError(
          "addVideoChunk's fourth argument (compositionTimeOffset), when provided, must be a real number."
        );
      }
      let data = new Uint8Array(sample.byteLength);
      sample.copyTo(data);
      this.addVideoChunkRaw(
        data,
        sample.type,
        timestamp ?? sample.timestamp,
        sample.duration,
        meta,
        compositionTimeOffset
      );
    }
    addVideoChunkRaw(data, type, timestamp, duration, meta, compositionTimeOffset) {
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("addVideoChunkRaw's first argument (data) must be an instance of Uint8Array.");
      }
      if (type !== "key" && type !== "delta") {
        throw new TypeError("addVideoChunkRaw's second argument (type) must be either 'key' or 'delta'.");
      }
      if (!Number.isFinite(timestamp) || timestamp < 0) {
        throw new TypeError("addVideoChunkRaw's third argument (timestamp) must be a non-negative real number.");
      }
      if (!Number.isFinite(duration) || duration < 0) {
        throw new TypeError("addVideoChunkRaw's fourth argument (duration) must be a non-negative real number.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addVideoChunkRaw's fifth argument (meta), when provided, must be an object.");
      }
      if (compositionTimeOffset !== void 0 && !Number.isFinite(compositionTimeOffset)) {
        throw new TypeError(
          "addVideoChunkRaw's sixth argument (compositionTimeOffset), when provided, must be a real number."
        );
      }
      __privateMethod(this, _ensureNotFinalized, ensureNotFinalized_fn).call(this);
      if (!__privateGet(this, _options).video)
        throw new Error("No video track declared.");
      if (typeof __privateGet(this, _options).fastStart === "object" && __privateGet(this, _videoTrack).samples.length === __privateGet(this, _options).fastStart.expectedVideoChunks) {
        throw new Error(`Cannot add more video chunks than specified in 'fastStart' (${__privateGet(this, _options).fastStart.expectedVideoChunks}).`);
      }
      let videoSample = __privateMethod(this, _createSampleForTrack, createSampleForTrack_fn).call(this, __privateGet(this, _videoTrack), data, type, timestamp, duration, meta, compositionTimeOffset);
      if (__privateGet(this, _options).fastStart === "fragmented" && __privateGet(this, _audioTrack)) {
        while (__privateGet(this, _audioSampleQueue).length > 0 && __privateGet(this, _audioSampleQueue)[0].decodeTimestamp <= videoSample.decodeTimestamp) {
          let audioSample = __privateGet(this, _audioSampleQueue).shift();
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
        }
        if (videoSample.decodeTimestamp <= __privateGet(this, _audioTrack).lastDecodeTimestamp) {
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
        } else {
          __privateGet(this, _videoSampleQueue).push(videoSample);
        }
      } else {
        __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
      }
    }
    addAudioChunk(sample, meta, timestamp) {
      if (!(sample instanceof EncodedAudioChunk)) {
        throw new TypeError("addAudioChunk's first argument (sample) must be of type EncodedAudioChunk.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addAudioChunk's second argument (meta), when provided, must be an object.");
      }
      if (timestamp !== void 0 && (!Number.isFinite(timestamp) || timestamp < 0)) {
        throw new TypeError(
          "addAudioChunk's third argument (timestamp), when provided, must be a non-negative real number."
        );
      }
      let data = new Uint8Array(sample.byteLength);
      sample.copyTo(data);
      this.addAudioChunkRaw(data, sample.type, timestamp ?? sample.timestamp, sample.duration, meta);
    }
    addAudioChunkRaw(data, type, timestamp, duration, meta) {
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("addAudioChunkRaw's first argument (data) must be an instance of Uint8Array.");
      }
      if (type !== "key" && type !== "delta") {
        throw new TypeError("addAudioChunkRaw's second argument (type) must be either 'key' or 'delta'.");
      }
      if (!Number.isFinite(timestamp) || timestamp < 0) {
        throw new TypeError("addAudioChunkRaw's third argument (timestamp) must be a non-negative real number.");
      }
      if (!Number.isFinite(duration) || duration < 0) {
        throw new TypeError("addAudioChunkRaw's fourth argument (duration) must be a non-negative real number.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addAudioChunkRaw's fifth argument (meta), when provided, must be an object.");
      }
      __privateMethod(this, _ensureNotFinalized, ensureNotFinalized_fn).call(this);
      if (!__privateGet(this, _options).audio)
        throw new Error("No audio track declared.");
      if (typeof __privateGet(this, _options).fastStart === "object" && __privateGet(this, _audioTrack).samples.length === __privateGet(this, _options).fastStart.expectedAudioChunks) {
        throw new Error(`Cannot add more audio chunks than specified in 'fastStart' (${__privateGet(this, _options).fastStart.expectedAudioChunks}).`);
      }
      let audioSample = __privateMethod(this, _createSampleForTrack, createSampleForTrack_fn).call(this, __privateGet(this, _audioTrack), data, type, timestamp, duration, meta);
      if (__privateGet(this, _options).fastStart === "fragmented" && __privateGet(this, _videoTrack)) {
        while (__privateGet(this, _videoSampleQueue).length > 0 && __privateGet(this, _videoSampleQueue)[0].decodeTimestamp <= audioSample.decodeTimestamp) {
          let videoSample = __privateGet(this, _videoSampleQueue).shift();
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
        }
        if (audioSample.decodeTimestamp <= __privateGet(this, _videoTrack).lastDecodeTimestamp) {
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
        } else {
          __privateGet(this, _audioSampleQueue).push(audioSample);
        }
      } else {
        __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
      }
    }
    /** Finalizes the file, making it ready for use. Must be called after all video and audio chunks have been added. */
    finalize() {
      if (__privateGet(this, _finalized)) {
        throw new Error("Cannot finalize a muxer more than once.");
      }
      if (__privateGet(this, _options).fastStart === "fragmented") {
        for (let videoSample of __privateGet(this, _videoSampleQueue))
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
        for (let audioSample of __privateGet(this, _audioSampleQueue))
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
        __privateMethod(this, _finalizeFragment, finalizeFragment_fn).call(this, false);
      } else {
        if (__privateGet(this, _videoTrack))
          __privateMethod(this, _finalizeCurrentChunk, finalizeCurrentChunk_fn).call(this, __privateGet(this, _videoTrack));
        if (__privateGet(this, _audioTrack))
          __privateMethod(this, _finalizeCurrentChunk, finalizeCurrentChunk_fn).call(this, __privateGet(this, _audioTrack));
      }
      let tracks = [__privateGet(this, _videoTrack), __privateGet(this, _audioTrack)].filter(Boolean);
      if (__privateGet(this, _options).fastStart === "in-memory") {
        let mdatSize;
        for (let i = 0; i < 2; i++) {
          let movieBox2 = moov(tracks, __privateGet(this, _creationTime));
          let movieBoxSize = __privateGet(this, _writer).measureBox(movieBox2);
          mdatSize = __privateGet(this, _writer).measureBox(__privateGet(this, _mdat));
          let currentChunkPos = __privateGet(this, _writer).pos + movieBoxSize + mdatSize;
          for (let chunk of __privateGet(this, _finalizedChunks)) {
            chunk.offset = currentChunkPos;
            for (let { data } of chunk.samples) {
              currentChunkPos += data.byteLength;
              mdatSize += data.byteLength;
            }
          }
          if (currentChunkPos < 2 ** 32)
            break;
          if (mdatSize >= 2 ** 32)
            __privateGet(this, _mdat).largeSize = true;
        }
        let movieBox = moov(tracks, __privateGet(this, _creationTime));
        __privateGet(this, _writer).writeBox(movieBox);
        __privateGet(this, _mdat).size = mdatSize;
        __privateGet(this, _writer).writeBox(__privateGet(this, _mdat));
        for (let chunk of __privateGet(this, _finalizedChunks)) {
          for (let sample of chunk.samples) {
            __privateGet(this, _writer).write(sample.data);
            sample.data = null;
          }
        }
      } else if (__privateGet(this, _options).fastStart === "fragmented") {
        let startPos = __privateGet(this, _writer).pos;
        let mfraBox = mfra(tracks);
        __privateGet(this, _writer).writeBox(mfraBox);
        let mfraBoxSize = __privateGet(this, _writer).pos - startPos;
        __privateGet(this, _writer).seek(__privateGet(this, _writer).pos - 4);
        __privateGet(this, _writer).writeU32(mfraBoxSize);
      } else {
        let mdatPos = __privateGet(this, _writer).offsets.get(__privateGet(this, _mdat));
        let mdatSize = __privateGet(this, _writer).pos - mdatPos;
        __privateGet(this, _mdat).size = mdatSize;
        __privateGet(this, _mdat).largeSize = mdatSize >= 2 ** 32;
        __privateGet(this, _writer).patchBox(__privateGet(this, _mdat));
        let movieBox = moov(tracks, __privateGet(this, _creationTime));
        if (typeof __privateGet(this, _options).fastStart === "object") {
          __privateGet(this, _writer).seek(__privateGet(this, _ftypSize));
          __privateGet(this, _writer).writeBox(movieBox);
          let remainingBytes = mdatPos - __privateGet(this, _writer).pos;
          __privateGet(this, _writer).writeBox(free(remainingBytes));
        } else {
          __privateGet(this, _writer).writeBox(movieBox);
        }
      }
      __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
      __privateGet(this, _writer).finalize();
      __privateSet(this, _finalized, true);
    }
  };
  _options = new WeakMap();
  _writer = new WeakMap();
  _ftypSize = new WeakMap();
  _mdat = new WeakMap();
  _videoTrack = new WeakMap();
  _audioTrack = new WeakMap();
  _creationTime = new WeakMap();
  _finalizedChunks = new WeakMap();
  _nextFragmentNumber = new WeakMap();
  _videoSampleQueue = new WeakMap();
  _audioSampleQueue = new WeakMap();
  _finalized = new WeakMap();
  _validateOptions = new WeakSet();
  validateOptions_fn = function(options) {
    if (typeof options !== "object") {
      throw new TypeError("The muxer requires an options object to be passed to its constructor.");
    }
    if (!(options.target instanceof Target)) {
      throw new TypeError("The target must be provided and an instance of Target.");
    }
    if (options.video) {
      if (!SUPPORTED_VIDEO_CODECS.includes(options.video.codec)) {
        throw new TypeError(`Unsupported video codec: ${options.video.codec}`);
      }
      if (!Number.isInteger(options.video.width) || options.video.width <= 0) {
        throw new TypeError(`Invalid video width: ${options.video.width}. Must be a positive integer.`);
      }
      if (!Number.isInteger(options.video.height) || options.video.height <= 0) {
        throw new TypeError(`Invalid video height: ${options.video.height}. Must be a positive integer.`);
      }
      const videoRotation = options.video.rotation;
      if (typeof videoRotation === "number" && ![0, 90, 180, 270].includes(videoRotation)) {
        throw new TypeError(`Invalid video rotation: ${videoRotation}. Has to be 0, 90, 180 or 270.`);
      } else if (Array.isArray(videoRotation) && (videoRotation.length !== 9 || videoRotation.some((value) => typeof value !== "number"))) {
        throw new TypeError(`Invalid video transformation matrix: ${videoRotation.join()}`);
      }
      if (options.video.frameRate !== void 0 && (!Number.isInteger(options.video.frameRate) || options.video.frameRate <= 0)) {
        throw new TypeError(
          `Invalid video frame rate: ${options.video.frameRate}. Must be a positive integer.`
        );
      }
    }
    if (options.audio) {
      if (!SUPPORTED_AUDIO_CODECS.includes(options.audio.codec)) {
        throw new TypeError(`Unsupported audio codec: ${options.audio.codec}`);
      }
      if (!Number.isInteger(options.audio.numberOfChannels) || options.audio.numberOfChannels <= 0) {
        throw new TypeError(
          `Invalid number of audio channels: ${options.audio.numberOfChannels}. Must be a positive integer.`
        );
      }
      if (!Number.isInteger(options.audio.sampleRate) || options.audio.sampleRate <= 0) {
        throw new TypeError(
          `Invalid audio sample rate: ${options.audio.sampleRate}. Must be a positive integer.`
        );
      }
    }
    if (options.firstTimestampBehavior && !FIRST_TIMESTAMP_BEHAVIORS.includes(options.firstTimestampBehavior)) {
      throw new TypeError(`Invalid first timestamp behavior: ${options.firstTimestampBehavior}`);
    }
    if (typeof options.fastStart === "object") {
      if (options.video) {
        if (options.fastStart.expectedVideoChunks === void 0) {
          throw new TypeError(`'fastStart' is an object but is missing property 'expectedVideoChunks'.`);
        } else if (!Number.isInteger(options.fastStart.expectedVideoChunks) || options.fastStart.expectedVideoChunks < 0) {
          throw new TypeError(`'expectedVideoChunks' must be a non-negative integer.`);
        }
      }
      if (options.audio) {
        if (options.fastStart.expectedAudioChunks === void 0) {
          throw new TypeError(`'fastStart' is an object but is missing property 'expectedAudioChunks'.`);
        } else if (!Number.isInteger(options.fastStart.expectedAudioChunks) || options.fastStart.expectedAudioChunks < 0) {
          throw new TypeError(`'expectedAudioChunks' must be a non-negative integer.`);
        }
      }
    } else if (![false, "in-memory", "fragmented"].includes(options.fastStart)) {
      throw new TypeError(`'fastStart' option must be false, 'in-memory', 'fragmented' or an object.`);
    }
  };
  _writeHeader = new WeakSet();
  writeHeader_fn = function() {
    __privateGet(this, _writer).writeBox(ftyp({
      holdsAvc: __privateGet(this, _options).video?.codec === "avc",
      fragmented: __privateGet(this, _options).fastStart === "fragmented"
    }));
    __privateSet(this, _ftypSize, __privateGet(this, _writer).pos);
    if (__privateGet(this, _options).fastStart === "in-memory") {
      __privateSet(this, _mdat, mdat(false));
    } else if (__privateGet(this, _options).fastStart === "fragmented") {
    } else {
      if (typeof __privateGet(this, _options).fastStart === "object") {
        let moovSizeUpperBound = __privateMethod(this, _computeMoovSizeUpperBound, computeMoovSizeUpperBound_fn).call(this);
        __privateGet(this, _writer).seek(__privateGet(this, _writer).pos + moovSizeUpperBound);
      }
      __privateSet(this, _mdat, mdat(true));
      __privateGet(this, _writer).writeBox(__privateGet(this, _mdat));
    }
    __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
  };
  _computeMoovSizeUpperBound = new WeakSet();
  computeMoovSizeUpperBound_fn = function() {
    if (typeof __privateGet(this, _options).fastStart !== "object")
      return;
    let upperBound = 0;
    let sampleCounts = [
      __privateGet(this, _options).fastStart.expectedVideoChunks,
      __privateGet(this, _options).fastStart.expectedAudioChunks
    ];
    for (let n of sampleCounts) {
      if (!n)
        continue;
      upperBound += (4 + 4) * Math.ceil(2 / 3 * n);
      upperBound += 4 * n;
      upperBound += (4 + 4 + 4) * Math.ceil(2 / 3 * n);
      upperBound += 4 * n;
      upperBound += 8 * n;
    }
    upperBound += 4096;
    return upperBound;
  };
  _prepareTracks = new WeakSet();
  prepareTracks_fn = function() {
    if (__privateGet(this, _options).video) {
      __privateSet(this, _videoTrack, {
        id: 1,
        info: {
          type: "video",
          codec: __privateGet(this, _options).video.codec,
          width: __privateGet(this, _options).video.width,
          height: __privateGet(this, _options).video.height,
          rotation: __privateGet(this, _options).video.rotation ?? 0,
          decoderConfig: null
        },
        // The fallback contains many common frame rates as factors
        timescale: __privateGet(this, _options).video.frameRate ?? 57600,
        samples: [],
        finalizedChunks: [],
        currentChunk: null,
        firstDecodeTimestamp: void 0,
        lastDecodeTimestamp: -1,
        timeToSampleTable: [],
        compositionTimeOffsetTable: [],
        lastTimescaleUnits: null,
        lastSample: null,
        compactlyCodedChunkTable: []
      });
    }
    if (__privateGet(this, _options).audio) {
      __privateSet(this, _audioTrack, {
        id: __privateGet(this, _options).video ? 2 : 1,
        info: {
          type: "audio",
          codec: __privateGet(this, _options).audio.codec,
          numberOfChannels: __privateGet(this, _options).audio.numberOfChannels,
          sampleRate: __privateGet(this, _options).audio.sampleRate,
          decoderConfig: null
        },
        timescale: __privateGet(this, _options).audio.sampleRate,
        samples: [],
        finalizedChunks: [],
        currentChunk: null,
        firstDecodeTimestamp: void 0,
        lastDecodeTimestamp: -1,
        timeToSampleTable: [],
        compositionTimeOffsetTable: [],
        lastTimescaleUnits: null,
        lastSample: null,
        compactlyCodedChunkTable: []
      });
      if (__privateGet(this, _options).audio.codec === "aac") {
        let guessedCodecPrivate = __privateMethod(this, _generateMpeg4AudioSpecificConfig, generateMpeg4AudioSpecificConfig_fn).call(
          this,
          2,
          // Object type for AAC-LC, since it's the most common
          __privateGet(this, _options).audio.sampleRate,
          __privateGet(this, _options).audio.numberOfChannels
        );
        __privateGet(this, _audioTrack).info.decoderConfig = {
          codec: __privateGet(this, _options).audio.codec,
          description: guessedCodecPrivate,
          numberOfChannels: __privateGet(this, _options).audio.numberOfChannels,
          sampleRate: __privateGet(this, _options).audio.sampleRate
        };
      }
    }
  };
  _generateMpeg4AudioSpecificConfig = new WeakSet();
  generateMpeg4AudioSpecificConfig_fn = function(objectType, sampleRate, numberOfChannels) {
    let frequencyIndices = [96e3, 88200, 64e3, 48e3, 44100, 32e3, 24e3, 22050, 16e3, 12e3, 11025, 8e3, 7350];
    let frequencyIndex = frequencyIndices.indexOf(sampleRate);
    let channelConfig = numberOfChannels;
    let configBits = "";
    configBits += objectType.toString(2).padStart(5, "0");
    configBits += frequencyIndex.toString(2).padStart(4, "0");
    if (frequencyIndex === 15)
      configBits += sampleRate.toString(2).padStart(24, "0");
    configBits += channelConfig.toString(2).padStart(4, "0");
    let paddingLength = Math.ceil(configBits.length / 8) * 8;
    configBits = configBits.padEnd(paddingLength, "0");
    let configBytes = new Uint8Array(configBits.length / 8);
    for (let i = 0; i < configBits.length; i += 8) {
      configBytes[i / 8] = parseInt(configBits.slice(i, i + 8), 2);
    }
    return configBytes;
  };
  _createSampleForTrack = new WeakSet();
  createSampleForTrack_fn = function(track, data, type, timestamp, duration, meta, compositionTimeOffset) {
    let presentationTimestampInSeconds = timestamp / 1e6;
    let decodeTimestampInSeconds = (timestamp - (compositionTimeOffset ?? 0)) / 1e6;
    let durationInSeconds = duration / 1e6;
    let adjusted = __privateMethod(this, _validateTimestamp, validateTimestamp_fn).call(this, presentationTimestampInSeconds, decodeTimestampInSeconds, track);
    presentationTimestampInSeconds = adjusted.presentationTimestamp;
    decodeTimestampInSeconds = adjusted.decodeTimestamp;
    if (meta?.decoderConfig) {
      if (track.info.decoderConfig === null) {
        track.info.decoderConfig = meta.decoderConfig;
      } else {
        Object.assign(track.info.decoderConfig, meta.decoderConfig);
      }
    }
    let sample = {
      presentationTimestamp: presentationTimestampInSeconds,
      decodeTimestamp: decodeTimestampInSeconds,
      duration: durationInSeconds,
      data,
      size: data.byteLength,
      type,
      // Will be refined once the next sample comes in
      timescaleUnitsToNextSample: intoTimescale(durationInSeconds, track.timescale)
    };
    return sample;
  };
  _addSampleToTrack = new WeakSet();
  addSampleToTrack_fn = function(track, sample) {
    if (__privateGet(this, _options).fastStart !== "fragmented") {
      track.samples.push(sample);
    }
    const sampleCompositionTimeOffset = intoTimescale(sample.presentationTimestamp - sample.decodeTimestamp, track.timescale);
    if (track.lastTimescaleUnits !== null) {
      let timescaleUnits = intoTimescale(sample.decodeTimestamp, track.timescale, false);
      let delta = Math.round(timescaleUnits - track.lastTimescaleUnits);
      track.lastTimescaleUnits += delta;
      track.lastSample.timescaleUnitsToNextSample = delta;
      if (__privateGet(this, _options).fastStart !== "fragmented") {
        let lastTableEntry = last(track.timeToSampleTable);
        if (lastTableEntry.sampleCount === 1) {
          lastTableEntry.sampleDelta = delta;
          lastTableEntry.sampleCount++;
        } else if (lastTableEntry.sampleDelta === delta) {
          lastTableEntry.sampleCount++;
        } else {
          lastTableEntry.sampleCount--;
          track.timeToSampleTable.push({
            sampleCount: 2,
            sampleDelta: delta
          });
        }
        const lastCompositionTimeOffsetTableEntry = last(track.compositionTimeOffsetTable);
        if (lastCompositionTimeOffsetTableEntry.sampleCompositionTimeOffset === sampleCompositionTimeOffset) {
          lastCompositionTimeOffsetTableEntry.sampleCount++;
        } else {
          track.compositionTimeOffsetTable.push({
            sampleCount: 1,
            sampleCompositionTimeOffset
          });
        }
      }
    } else {
      track.lastTimescaleUnits = 0;
      if (__privateGet(this, _options).fastStart !== "fragmented") {
        track.timeToSampleTable.push({
          sampleCount: 1,
          sampleDelta: intoTimescale(sample.duration, track.timescale)
        });
        track.compositionTimeOffsetTable.push({
          sampleCount: 1,
          sampleCompositionTimeOffset
        });
      }
    }
    track.lastSample = sample;
    let beginNewChunk = false;
    if (!track.currentChunk) {
      beginNewChunk = true;
    } else {
      let currentChunkDuration = sample.presentationTimestamp - track.currentChunk.startTimestamp;
      if (__privateGet(this, _options).fastStart === "fragmented") {
        let mostImportantTrack = __privateGet(this, _videoTrack) ?? __privateGet(this, _audioTrack);
        if (track === mostImportantTrack && sample.type === "key" && currentChunkDuration >= 1) {
          beginNewChunk = true;
          __privateMethod(this, _finalizeFragment, finalizeFragment_fn).call(this);
        }
      } else {
        beginNewChunk = currentChunkDuration >= 0.5;
      }
    }
    if (beginNewChunk) {
      if (track.currentChunk) {
        __privateMethod(this, _finalizeCurrentChunk, finalizeCurrentChunk_fn).call(this, track);
      }
      track.currentChunk = {
        startTimestamp: sample.presentationTimestamp,
        samples: []
      };
    }
    track.currentChunk.samples.push(sample);
  };
  _validateTimestamp = new WeakSet();
  validateTimestamp_fn = function(presentationTimestamp, decodeTimestamp, track) {
    const strictTimestampBehavior = __privateGet(this, _options).firstTimestampBehavior === "strict";
    const noLastDecodeTimestamp = track.lastDecodeTimestamp === -1;
    const timestampNonZero = decodeTimestamp !== 0;
    if (strictTimestampBehavior && noLastDecodeTimestamp && timestampNonZero) {
      throw new Error(
        `The first chunk for your media track must have a timestamp of 0 (received DTS=${decodeTimestamp}).Non-zero first timestamps are often caused by directly piping frames or audio data from a MediaStreamTrack into the encoder. Their timestamps are typically relative to the age of thedocument, which is probably what you want.

If you want to offset all timestamps of a track such that the first one is zero, set firstTimestampBehavior: 'offset' in the options.
`
      );
    } else if (__privateGet(this, _options).firstTimestampBehavior === "offset" || __privateGet(this, _options).firstTimestampBehavior === "cross-track-offset") {
      if (track.firstDecodeTimestamp === void 0) {
        track.firstDecodeTimestamp = decodeTimestamp;
      }
      let baseDecodeTimestamp;
      if (__privateGet(this, _options).firstTimestampBehavior === "offset") {
        baseDecodeTimestamp = track.firstDecodeTimestamp;
      } else {
        baseDecodeTimestamp = Math.min(
          __privateGet(this, _videoTrack)?.firstDecodeTimestamp ?? Infinity,
          __privateGet(this, _audioTrack)?.firstDecodeTimestamp ?? Infinity
        );
      }
      decodeTimestamp -= baseDecodeTimestamp;
      presentationTimestamp -= baseDecodeTimestamp;
    }
    if (decodeTimestamp < track.lastDecodeTimestamp) {
      throw new Error(
        `Timestamps must be monotonically increasing (DTS went from ${track.lastDecodeTimestamp * 1e6} to ${decodeTimestamp * 1e6}).`
      );
    }
    track.lastDecodeTimestamp = decodeTimestamp;
    return { presentationTimestamp, decodeTimestamp };
  };
  _finalizeCurrentChunk = new WeakSet();
  finalizeCurrentChunk_fn = function(track) {
    if (__privateGet(this, _options).fastStart === "fragmented") {
      throw new Error("Can't finalize individual chunks if 'fastStart' is set to 'fragmented'.");
    }
    if (!track.currentChunk)
      return;
    track.finalizedChunks.push(track.currentChunk);
    __privateGet(this, _finalizedChunks).push(track.currentChunk);
    if (track.compactlyCodedChunkTable.length === 0 || last(track.compactlyCodedChunkTable).samplesPerChunk !== track.currentChunk.samples.length) {
      track.compactlyCodedChunkTable.push({
        firstChunk: track.finalizedChunks.length,
        // 1-indexed
        samplesPerChunk: track.currentChunk.samples.length
      });
    }
    if (__privateGet(this, _options).fastStart === "in-memory") {
      track.currentChunk.offset = 0;
      return;
    }
    track.currentChunk.offset = __privateGet(this, _writer).pos;
    for (let sample of track.currentChunk.samples) {
      __privateGet(this, _writer).write(sample.data);
      sample.data = null;
    }
    __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
  };
  _finalizeFragment = new WeakSet();
  finalizeFragment_fn = function(flushStreamingWriter = true) {
    if (__privateGet(this, _options).fastStart !== "fragmented") {
      throw new Error("Can't finalize a fragment unless 'fastStart' is set to 'fragmented'.");
    }
    let tracks = [__privateGet(this, _videoTrack), __privateGet(this, _audioTrack)].filter((track) => track && track.currentChunk);
    if (tracks.length === 0)
      return;
    let fragmentNumber = __privateWrapper(this, _nextFragmentNumber)._++;
    if (fragmentNumber === 1) {
      let movieBox = moov(tracks, __privateGet(this, _creationTime), true);
      __privateGet(this, _writer).writeBox(movieBox);
    }
    let moofOffset = __privateGet(this, _writer).pos;
    let moofBox = moof(fragmentNumber, tracks);
    __privateGet(this, _writer).writeBox(moofBox);
    {
      let mdatBox = mdat(false);
      let totalTrackSampleSize = 0;
      for (let track of tracks) {
        for (let sample of track.currentChunk.samples) {
          totalTrackSampleSize += sample.size;
        }
      }
      let mdatSize = __privateGet(this, _writer).measureBox(mdatBox) + totalTrackSampleSize;
      if (mdatSize >= 2 ** 32) {
        mdatBox.largeSize = true;
        mdatSize = __privateGet(this, _writer).measureBox(mdatBox) + totalTrackSampleSize;
      }
      mdatBox.size = mdatSize;
      __privateGet(this, _writer).writeBox(mdatBox);
    }
    for (let track of tracks) {
      track.currentChunk.offset = __privateGet(this, _writer).pos;
      track.currentChunk.moofOffset = moofOffset;
      for (let sample of track.currentChunk.samples) {
        __privateGet(this, _writer).write(sample.data);
        sample.data = null;
      }
    }
    let endPos = __privateGet(this, _writer).pos;
    __privateGet(this, _writer).seek(__privateGet(this, _writer).offsets.get(moofBox));
    let newMoofBox = moof(fragmentNumber, tracks);
    __privateGet(this, _writer).writeBox(newMoofBox);
    __privateGet(this, _writer).seek(endPos);
    for (let track of tracks) {
      track.finalizedChunks.push(track.currentChunk);
      __privateGet(this, _finalizedChunks).push(track.currentChunk);
      track.currentChunk = null;
    }
    if (flushStreamingWriter) {
      __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
    }
  };
  _maybeFlushStreamingTargetWriter = new WeakSet();
  maybeFlushStreamingTargetWriter_fn = function() {
    if (__privateGet(this, _writer) instanceof StreamTargetWriter) {
      __privateGet(this, _writer).flush();
    }
  };
  _ensureNotFinalized = new WeakSet();
  ensureNotFinalized_fn = function() {
    if (__privateGet(this, _finalized)) {
      throw new Error("Cannot add new video or audio chunks after the file has been finalized.");
    }
  };
  return __toCommonJS(src_exports);
})();
if (typeof module === "object" && typeof module.exports === "object") Object.assign(module.exports, Mp4Muxer)

window.Mp4Muxer=Mp4Muxer;
async function stitchCFR(blob){ const E=RP.pe; RP.pe=null; const fr=PF.frames.slice(); if(!blob || typeof VideoEncoder==='undefined' || typeof AudioEncoder==='undefined' || !window.Mp4Muxer){ peFree(E); return null; }
  const live=!!(E && !E.bad && E.chunks.length>5 && E.ve.state==='configured'), FPS=30, SR=48000, test=window.__stitchCodec;   /* test hook: headless Chromium has no H.264/AAC */
  let vc=null, ve=null, W=1920, H=1080, err=null;
  if(live){ vc=E.cfg; W=E.W; H=E.H; try{ await E.ve.flush(); }catch(e){} }
  else { peFree(E); if(test){ W=1280; H=720; }
    const vcfgs=(test?[{codec:'vp09.00.40.08'}]:[{codec:'avc1.640028'},{codec:'avc1.4d0028'},{codec:'avc1.42e028'}]).map(c=>Object.assign({width:W,height:H,bitrate:test?8e6:16e6,framerate:FPS},c,c.codec.startsWith('avc')?{avc:{format:'avc'}}:{}));
    for(const c of vcfgs){ try{ if((await VideoEncoder.isConfigSupported(c)).supported){ vc=c; break; } }catch(e){} } if(!vc) return null; }
  const acfg=test?{codec:'opus',sampleRate:SR,numberOfChannels:2,bitrate:128000}:{codec:'mp4a.40.2',sampleRate:SR,numberOfChannels:2,bitrate:192000};
  let aok=false; try{ aok=(await AudioEncoder.isConfigSupported(acfg)).supported; }catch(e){}
  const muxer=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(), video:{codec:vc.codec.startsWith('avc')?'avc':'vp9', width:W, height:H, frameRate:FPS}, audio:aok?{codec:test?'opus':'aac', numberOfChannels:2, sampleRate:SR}:undefined, fastStart:'in-memory', firstTimestampBehavior:'offset'});
  let base=0, first=0;
  if(live){ ve=E.ve; first=E.chunks[0][0].timestamp; for(const [c,m] of E.chunks) muxer.addVideoChunk(c,m); base=E.chunks[E.chunks.length-1][0].timestamp+Math.round(1e6/FPS); E.chunks=[]; E.sink=(c,m)=>muxer.addVideoChunk(c,m); }
  else { ve=new VideoEncoder({output:(c,m)=>muxer.addVideoChunk(c,m), error:e=>{ err=e; }}); ve.configure(vc); }
  const C=document.createElement('canvas'); C.width=W; C.height=H; const g=C.getContext('2d'); g.fillStyle='#000'; g.imageSmoothingQuality='high';
  const fit=(img,w,h)=>{ if(!w||!h) return; const k=Math.max(W/w,H/h), dw=w*k, dh=h*k; g.drawImage(img,(W-dw)/2,(H-dh)/2,dw,dh); };
  let n=0; const emit=async(kf)=>{ const vf=new VideoFrame(C,{timestamp:base+Math.round(n*1e6/FPS), duration:Math.round(1e6/FPS)}); ve.encode(vf,{keyFrame:kf||n%60===0}); vf.close(); n++; while(ve.encodeQueueSize>8) await new Promise(r=>setTimeout(r,5)); };
  g.fillRect(0,0,W,H);
  if(!live && fr.length>=6){ const t0=fr[0].t, Tp=fr[fr.length-1].t-t0+40; let j=0; for(let k=0;k*1000/FPS<Tp;k++){ const T=k*1000/FPS; while(j+1<fr.length && fr[j+1].t-t0<=T) j++; fit(fr[j].b,fr[j].b.width,fr[j].b.height); await emit(); } }
  const nPitch=n, pitchSec=live?(base-first)/1e6:nPitch/FPS;
  const url=URL.createObjectURL(blob), v=document.createElement('video'); v.src=url; v.playsInline=true; v.preload='auto'; v.muted=true; v.volume=0; v.style.cssText='position:fixed;right:0;bottom:0;width:4px;height:4px;opacity:.02;pointer-events:none;z-index:1'; document.body.appendChild(v);
  try{ await new Promise((res,rej)=>{ v.onloadeddata=res; v.onerror=rej; setTimeout(rej,8000); });
    await new Promise(res=>{ let out=0, fin=false; const end=()=>{ if(!fin){ fin=true; res(); } };
      const take=async(mt)=>{ fit(v,v.videoWidth,v.videoHeight); while(out*1000/FPS<=mt*1000){ await emit(out===0); out++; } };
      if(v.requestVideoFrameCallback){ const cb=(now,meta)=>{ if(fin) return; take(meta.mediaTime).then(()=>{ if(!fin) v.requestVideoFrameCallback(cb); }); }; v.requestVideoFrameCallback(cb); }
      else { const tick=()=>{ if(fin) return; take(v.currentTime).then(()=>requestAnimationFrame(tick)); }; requestAnimationFrame(tick); }
      v.onended=()=>setTimeout(end,150); setTimeout(end,90000); v.play().catch(end); });
  } catch(e){ console.error('stitch hit video',e); }
  v.remove();
  if(n-nPitch<15){ URL.revokeObjectURL(url); try{ ve.close(); }catch(e){} return null; }   /* the flight didn't come through: let the old way try */
  try{ await ve.flush(); }catch(e){ err=err||e; } try{ ve.close(); }catch(e){}
  if(aok){ try{ const total=Math.round((pitchSec+(n-nPitch)/FPS)*SR), L=new Float32Array(total), R=new Float32Array(total), off=Math.round(pitchSec*SR);
      try{ const ab=await blob.arrayBuffer(), dec=await new OfflineAudioContext(2,1,SR).decodeAudioData(ab), c0=dec.getChannelData(0), c1=dec.numberOfChannels>1?dec.getChannelData(1):c0; const m=Math.max(0,Math.min(c0.length,total-off)); L.set(c0.subarray(0,m),off); R.set(c1.subarray(0,m),off); }catch(e){ console.warn('stitch audio decode',e); }
      const ae=new AudioEncoder({output:(c,m)=>muxer.addAudioChunk(c,m), error:e=>{ err=err||e; }}); ae.configure(acfg);
      for(let i=0;i<total;i+=1024){ const k=Math.min(1024,total-i), d=new Float32Array(k*2); d.set(L.subarray(i,i+k),0); d.set(R.subarray(i,i+k),k); const ad=new AudioData({format:'f32-planar', sampleRate:SR, numberOfFrames:k, numberOfChannels:2, timestamp:Math.round(i*1e6/SR), data:d}); ae.encode(ad); ad.close(); }
      await ae.flush(); ae.close(); }catch(e){ console.error('stitch audio',e); } }
  muxer.finalize(); URL.revokeObjectURL(url); if(err) console.warn('stitch encoder',err);
  fr.forEach(o=>{ try{ o.b.close(); }catch(e){} }); PF.frames=[]; window.__stitchInfo={frames:n, pitch:nPitch, pitchSec:+pitchSec.toFixed(2), live, W, H, codec:vc.codec, audio:aok};
  return new Blob([muxer.target.buffer],{type:'video/mp4'}); }
async function stitchPitch(blob){ try{ const b=await stitchCFR(blob); if(b && b.size>50000) return b; }catch(e){ console.error('stitchCFR',e); } const fr=PF.frames.slice(); if(fr.length<6 || !blob) return null;
  const url=URL.createObjectURL(blob), v=document.createElement('video'); v.src=url; v.playsInline=true; v.preload='auto'; v.style.cssText='position:fixed;right:0;bottom:0;width:4px;height:4px;opacity:.02;pointer-events:none;z-index:1'; document.body.appendChild(v); setTimeout(()=>v.remove(),95000);
  await new Promise((res,rej)=>{ v.onloadedmetadata=res; v.onerror=rej; setTimeout(rej,8000); });
  const C=document.createElement('canvas'); C.width=v.videoWidth||1280; C.height=v.videoHeight||720; const g=C.getContext('2d'), st=C.captureStream(30);
  try{ const a=__audioCtx||new (window.AudioContext||window.webkitAudioContext)(); if(a.state==='suspended') await a.resume(); const src=a.createMediaElementSource(v), dst=a.createMediaStreamDestination(); src.connect(dst); const tr=dst.stream.getAudioTracks()[0]; if(tr) st.addTrack(tr); }catch(e){}
  const mt=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'';
  const r=new MediaRecorder(st, mt?{mimeType:mt, videoBitsPerSecond:8e6}:{}), ch=[]; r.ondataavailable=e=>{ if(e.data&&e.data.size) ch.push(e.data); };
  const done=new Promise(res=>{ r.onstop=()=>res(ch.length?new Blob(ch,{type:ch[0].type||'video/webm'}):null); });
  const fit=(img,w,h)=>{ const k=Math.max(C.width/w,C.height/h), dw=w*k, dh=h*k; g.drawImage(img,(C.width-dw)/2,(C.height-dh)/2,dw,dh); };
  g.fillStyle='#000'; g.fillRect(0,0,C.width,C.height); r.start(250);
  for(let i=0;i<fr.length;i++){ fit(fr[i].b,fr[i].b.width,fr[i].b.height); const dt=i+1<fr.length?Math.min(120,fr[i+1].t-fr[i].t):41; await new Promise(res=>setTimeout(res,dt)); }
  await new Promise(res=>{ let stop=false; const draw=()=>{ if(stop) return; try{ fit(v,v.videoWidth,v.videoHeight); }catch(e){} requestAnimationFrame(draw); }; v.onended=()=>{ stop=true; res(); }; setTimeout(()=>{ stop=true; res(); },60000); v.play().then(draw).catch(()=>{ stop=true; res(); }); });
  r.stop(); const out=await done; URL.revokeObjectURL(url); fr.forEach(o=>{ try{ o.b.close(); }catch(e){} }); PF.frames=[]; return out; }
function rpBegin(){ pfStart(); RP.pend=[]; const j=rpStart($('cv'),'pitch'); if(j) RP.pend.push(j); RP.pitchJob=j; RP.hitJob=null; }
function rpHitShown(){ pfStop(); const j=rpStart(window.__fieldCanvas,'hit'); if(j) RP.pend.push(j); RP.hitJob=j; rpStop(RP.pitchJob, 500); }
async function rpEnd(delay=0){ if(!window.__bigRec) pfFree(); else { RP.pe=PE.cur; PE.cur=null; } const bigJ=window.__bigRec?RP.hitJob:null; window.__bigRec=false; const jobs=RP.pend; RP.pend=[]; jobs.forEach(j=>rpStop(j, j.tag==='hit'?200:delay)); const blobs=(await Promise.all(jobs.map(j=>j.done))).filter(Boolean);
  if(!blobs.length) return; RP.clips.forEach(u=>URL.revokeObjectURL(u)); RP.clips=blobs.map(b=>URL.createObjectURL(b)); $('btnReplay').disabled=false;
  if(bigJ){ try{ let b=await bigJ.done; try{ const sb=await stitchPitch(b); if(sb && sb.size>50000) b=sb; }catch(e){} if(b){ const ext=(b.type||'').includes('mp4')?'mp4':'webm', stamp=new Date().toISOString().slice(0,19).replace(/[-:T]/g,'').replace(/^(\d{8})/,'$1_'), name='big_home_run_'+stamp+'.'+ext, a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); a.remove();
      log($('log').innerHTML+' <b>Big home run saved:</b> '+name+' is in your Downloads folder.'); } }catch(e){ console.error('big HR clip',e); } } }   /* DW 2026-11-22 */
function rpPlay(){ if(!RP.clips.length) return; const v=$('replayVid'); let i=0; v.hidden=false;
  const next=()=>{ if(i>=RP.clips.length){ v.hidden=true; v.removeAttribute('src'); v.load(); return; } v.src=RP.clips[i++]; v.play().catch(()=>{}); };
  v.onended=next; v.onclick=()=>{ i=RP.clips.length; next(); }; next(); }
$('btnReplay').onclick=e=>{ e.target.blur(); rpPlay(); };
{ const b=$('btnReplayRec'); if(b){ b.textContent='Replay recording: '+(REPLAY_ON?'on':'off'); b.setAttribute('aria-pressed',REPLAY_ON); if(!REPLAY_ON) $('btnReplay').style.display='none';
  b.onclick=()=>{ try{ if(typeof saveGame==='function') saveGame(); localStorage.setItem('sbReplay',REPLAY_ON?'0':'1'); }catch(_){} location.reload(); }; } }
/* ===== Pitch sequence ===== */
let pendingResult=null;
/* DW 2026-11-19: when the game opens (or a new park loads) the pitcher waits until everything is drawn and has settled a second, then "Play Ball!" */
const PB={ok:false, t0:performance.now(), timer:null}; if(window.__homeHold) PB.timer=1;   /* DW 2026-11-23: wait for the home screen */
/* warmup 2026-12-08: everything loaded and pre-drawn before Play Ball (DW lobby test) */
const WARM={done:new WeakMap(), q:[], busy:false};
function warmCells(img, cells){ if(!img || !cells || WARM.done.get(img)===cells.length) return; WARM.done.set(img,cells.length); for(const r of cells) if(r && r[2]>0 && r[3]>0) WARM.q.push([img,r]); }
function warmQueue(){ try{ const R=window.__RW&&window.__RW[HITTER.sheet]; if(R&&R.img) warmCells(R.img,R.meta); const t=fldTeam(), n=rpName(t); if(n) for(const c of window.__RP[n]) if(RPX.img[c.id]) warmCells(RPX.img[c.id],c.fr); }catch(e){} }
function warmStep(){ warmQueue(); if(!WARM.q.length) return; if(PB.ok && (S.playing||S.pitchInFlight)) return;   /* never during a pitch */
  const t0=performance.now(); ctx.save(); try{ ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1;   /* smooth 2026-12-20 (DW jitter): warm with a plain transform. The frame leaves the park zoom/level on ctx, which put this 1x1 spot off screen, so GPU drawing skipped it and every new swing frame (and its blurred shadow) went to the graphics card in the middle of the swing */
    while(WARM.q.length && performance.now()-t0<6){ const [img,r]=WARM.q.shift(); try{ ctx.drawImage(img,r[0],r[1],r[2],r[3],0,0,1,1); if(NIGHT){ const sb=softSil(silhouette(img,r)); ctx.drawImage(sb,0,0,1,1); } else silhouette(img,r); }catch(e){} } } finally{ ctx.restore(); } }
setInterval(warmStep,40);
function warmReady(){ try{ rpWarm(); const t=fldTeam(), n=rpName(t); if(n && !window.__RP[n].every(c=>RPX.img[c.id])) return false;
    const R=window.__RW&&window.__RW[HITTER.sheet]; if(R && !R.img){ rwLoad(HITTER.sheet); return false; } warmQueue(); return WARM.q.length===0; }catch(e){ return true; } }
window.__warmState=()=>({q:WARM.q.length, ready:warmReady()});
function checkPlayBall(){ if(PB.ok || PB.timer) return;
  const has3D=typeof F3D!=='undefined', bgGen=typeof BG_GEN!=='undefined' && BG_GEN;
  const drawn = !has3D || (F3D.ready && (!bgGen || (PB.bgN||0)>=1)   /* hitnow 2026-12-14: play on the first park picture; the 3.5 s safety re-render still replaces it quietly */ && (typeof PV==='undefined' || !PV.moved || IMG_BG_LIVE));
  if((drawn && warmReady()) || (performance.now()-PB.t0>25000 && !batMissing())) PB.timer=setTimeout(()=>{ const I=window.__intro; if(!I || I.done) playBall(); else { I.rdy=true; if(I.go) I.go(); } }, 1000); }
/* ===== Pre-game graphics: matchup, visitors' lineup, then the defense in the field view ===== */
function introStart(){ const I=window.__intro={done:false, rdy:false, stage:0}; const D=document, esc=t=>String(t==null?'':t).replace(/[<&>]/g,'');
  const rgb=k=>{ const c=UNI_COLORS[k]||[40,60,90]; return 'rgb('+c.join(',')+')'; }, V=TEAMS[0], H=TEAMS[1], vc=rgb(UNI0.batShirt), hc=rgb(UNI0.fldShirt);
  /* the two team menus (only teams with a full roster are listed) */
  try{ const names=TEAMS.map(t=>t.name).sort(), mk=(lab,cur,isVis)=>{ const l=D.createElement('label'); l.title='Changing a team starts a new game'; l.textContent=lab+' '; const sel=D.createElement('select'); sel.id=isVis?'selVis':'selHome'; sel.innerHTML=names.map(n=>'<option>'+esc(n)+'</option>').join(''); sel.value=cur; l.appendChild(sel);
      sel.onchange=()=>{ try{ let v=isVis?sel.value:TEAMS[0].name, h=isVis?TEAMS[1].name:sel.value; if(v===h){ if(isVis) h=TEAMS[0].name; else v=TEAMS[1].name; } window.teamsPick(v,h); localStorage.removeItem(SAVE_KEY); }catch(_){} location.reload(); }; return l; };
    const pw=$('parkWrap'); pw.before(mk('Visitors',V.name,true), mk('Home',H.name,false)); }catch(e){}
  const st=D.createElement('style'); st.textContent=`.intro{position:fixed;inset:0;z-index:58;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#22344a 0%,#0c121a 70%);font-family:'Barlow Condensed',system-ui,sans-serif;color:#fff;overflow:hidden;transition:opacity .5s}
.intro.out{opacity:0;pointer-events:none}.intro .pane{display:none;width:100%;max-width:1100px;padding:16px;box-sizing:border-box}.intro .pane.on{display:block;animation:inUp .5s both}
@keyframes inUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
.inMatch{display:flex;align-items:center;justify-content:center;gap:clamp(6px,2vw,26px)}
.inCard{flex:1;max-width:340px;aspect-ratio:3/4;border-radius:16px;background:linear-gradient(160deg,#1b222c,#0b0f14);border:3px solid #c9d1da;box-shadow:0 14px 40px rgba(0,0,0,.6),inset 0 0 0 5px #10151c;display:flex;flex-direction:column;overflow:hidden;transform:rotate(-3deg)}
.inCard.home{transform:rotate(3deg)}.inCard .top{background:var(--c);padding:8px 6px;text-align:center;font:700 clamp(18px,3.2vw,34px)/1 'Barlow Condensed',sans-serif;letter-spacing:.06em;text-shadow:0 2px 3px rgba(0,0,0,.5)}
.inCard .logo{flex:1;display:flex;align-items:center;justify-content:center;font:900 clamp(60px,13vw,170px)/1 Georgia,serif;font-style:italic;color:var(--c);text-shadow:0 0 0 #fff,3px 3px 0 #fff,-2px -2px 0 #fff,2px -2px 0 #fff,-2px 2px 0 #fff,0 10px 22px rgba(0,0,0,.7)}
.inCard .side{padding:6px;text-align:center;font:600 clamp(12px,1.8vw,18px)/1 'Barlow Condensed',sans-serif;letter-spacing:.25em;color:#aab6c4}
.inDia{width:clamp(110px,19vw,230px);aspect-ratio:1;transform:rotate(45deg);background:linear-gradient(135deg,#27313d,#0e1319);border:3px solid #c9d1da;box-shadow:0 10px 30px rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;flex:none;z-index:2;margin:0 clamp(-30px,-2vw,-8px)}
.inDia>div{transform:rotate(-45deg);text-align:center;line-height:1.05}.inDia b{display:block;font-size:clamp(22px,4.2vw,50px);font-weight:700}.inDia span{display:block;font-size:clamp(13px,2.2vw,26px);font-weight:700;letter-spacing:.05em}.inDia i{display:block;font-style:normal;font-size:clamp(9px,1.3vw,14px);letter-spacing:.14em;color:#aab6c4;margin-top:4px;max-width:9em}
.inLine{max-width:520px;margin:0 auto;border-radius:10px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.6)}.inLine .hd{background:var(--c);padding:10px 14px;display:flex;justify-content:space-between;align-items:baseline;font-weight:700;letter-spacing:.05em;text-shadow:0 2px 3px rgba(0,0,0,.45)}.inLine .hd b{font-size:clamp(22px,4vw,34px)}.inLine .hd span{font-size:clamp(13px,2vw,18px)}
.inLine .row{display:flex;align-items:center;background:linear-gradient(#f4f6f8,#d9dee4);color:#10161c;margin-top:2px;font:700 clamp(15px,2.6vw,23px)/1 'Barlow Condensed',sans-serif;letter-spacing:.04em;animation:inUp .35s both}
.inLine .row .n{width:2em;text-align:center;color:#5b6775}.inLine .row .ps{width:2.6em;text-align:center;background:#10161c;color:#fff;padding:7px 0}.inLine .row .nm{flex:1;padding:7px 12px;text-transform:uppercase}.inLine .row .no{width:3em;text-align:right;padding-right:12px;color:#5b6775}
.inSkip{position:absolute;right:16px;bottom:14px;font:600 14px system-ui;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:8px;padding:6px 14px;cursor:pointer}.inLoad{position:absolute;left:16px;bottom:18px;font:500 13px system-ui;color:#aab6c4}
.inCap{position:fixed;left:50%;top:86px;transform:translateX(-50%);z-index:57;background:rgba(12,18,26,.88);border:2px solid #c9d1da;border-radius:10px;padding:8px 22px;font:700 clamp(18px,3vw,30px)/1 'Barlow Condensed',sans-serif;letter-spacing:.08em;color:#fff;pointer-events:none;white-space:nowrap}`; D.head.appendChild(st);
  try{ if(!((S.inning||1)===1 && !S.half && !S.outs && !S.order && !S.runs && !Object.values(S.box||{}).some(x=>x&&x.PA))){ I.done=true; return; } }catch(e){}
  const mono=t=>t.name.split(' ').map(w=>w[0]).join('').slice(0,3).toUpperCase(); let park='Melbourne Night'; try{ park=$('selPark').selectedOptions[0].textContent.split(' (LF')[0]; }catch(e){}
  const card=(t,c,home)=>'<div class="inCard'+(home?' home':'')+'" style="--c:'+c+'"><div class="top">'+esc(t.cap||t.name.toUpperCase())+'</div><div class="logo">'+((typeof teamLogoKey==='function'&&teamLogoKey(t.name))?teamLogoImg(t.name,'clamp(90px,17vw,220px)').replace('margin-right:.4em;',''):esc(mono(t)))+'</div><div class="side">'+(home?'HOME':'VISITORS')+'</div></div>';
  const rows=V.lineup.map((p,i)=>'<div class="row" style="animation-delay:'+(0.15+i*0.09).toFixed(2)+'s"><span class="n">'+(i+1)+'</span><span class="ps">'+esc(p.pos||'EH')+'</span><span class="nm">'+esc(p.name)+'</span><span class="no">'+(p.prof&&p.prof.no?'#'+esc(p.prof.no):'')+'</span></div>').join('');
  const el=D.createElement('div'); el.className='intro'; el.innerHTML='<div class="pane on" id="inP1"><div class="inMatch">'+card(V,vc,false)+'<div class="inDia"><div><span>'+new Date().getFullYear()+'</span><b>MATCHUP</b><i>'+esc(park.toUpperCase())+'</i></div></div>'+card(H,hc,true)+'</div></div>'
    +'<div class="pane" id="inP2"><div class="inLine" style="--c:'+vc+'"><div class="hd"><b>'+((typeof teamLogoImg==='function')?teamLogoImg(V.name,'1.3em'):'')+esc(V.cap||V.name.toUpperCase())+'</b><span>STARTING LINEUP</span></div>'+rows+'</div></div><span class="inLoad"></span><button class="inSkip" type="button">Skip</button>';
  D.body.appendChild(el); const T=[]; const later=(f,ms)=>T.push(setTimeout(f,ms));
  const finish=()=>{ if(I.done) return; I.done=true; T.forEach(clearTimeout); el.classList.add('out'); setTimeout(()=>el.remove(),600); try{ D.querySelectorAll('.inCap').forEach(e=>e.remove()); F3D.call('defTags',false); }catch(e){} if(I.fv){ I.fv=false; try{ setFieldView(false); }catch(e){} } playBall(); };
  const field=()=>{ if(I.done || I.stage>=3) return; I.stage=3; el.classList.add('out'); let ok=false; try{ if(!FIELD_VIEW){ setFieldView(true); I.fv=FIELD_VIEW; } ok=FIELD_VIEW; }catch(e){}
    if(!ok){ finish(); return; } try{ sendDefense(); }catch(e){} later(()=>{ try{ F3D.call('defTags',true); }catch(e){} },350);
    const cap=D.createElement('div'); cap.className='inCap'; cap.textContent=(fldTeam().cap||fldTeam().name.toUpperCase())+' DEFENSE'; D.body.appendChild(cap); later(()=>{ try{ F3D.call('defTags','flash'); }catch(e){} },7000); later(finish,8000); };
  I.go=()=>{ if(I.done) return; if(I.skip){ finish(); return; } if(I.stage===2 && I.rdy && I.shown) field(); };
  el.querySelector('.inSkip').onclick=()=>{ I.skip=true; el.querySelector('.inLoad').textContent='Loading the park...'; if(I.rdy) finish(); else el.querySelector('.inSkip').style.display='none'; };
  later(()=>{ el.querySelector('#inP1').classList.remove('on'); el.querySelector('#inP2').classList.add('on'); I.stage=2; },4500);
  later(()=>{ I.shown=true; if(!I.rdy) el.querySelector('.inLoad').textContent='Loading the park...'; I.go(); },11000);
  later(()=>{ if(!I.done && !I.rdy){ I.rdy=true; I.go(); } },40000); }
function sprWarm(){ try{ const h=S.half?1:0, o=1-h; if(window.__RAWSPR && !SPRSETS[o] && !(PHONE_LITE && /[?&]mp=1/.test(location.search))){   /* bootlog 2026-12-13: phones in the lobby skip the other side's set */ const keep=Object.assign({},UNI); for(const q of ['Shirt','Pants','Stripe','Hat','Pipe','Stripe2']){ UNI['bat'+q]=o?UNI0['fld'+q]:UNI0['bat'+q]; UNI['fld'+q]=o?UNI0['bat'+q]:UNI0['fld'+q]; } try{ SPRSETS[o]=sprBuild(); }catch(e){} Object.assign(UNI,keep); }
    const g=$('cv').getContext('2d'); for(const set of [IMG,SPRSETS[0],SPRSETS[1]]){ if(!set) continue; for(const k of ['batterA','batterB','batter4','pitcher']){ const im=set[k]; if(im&&im.width) g.drawImage(im,0,0,1,1,0,0,1,1); } } }catch(e){ console.error('sprWarm',e); } }   /* DW 2026-11-22: every batter sheet drawn once before Play Ball, so the first swing doesn't stall */
function playBall(){ sprWarm(); PB.ok=true; const el=document.createElement('div'); el.className='playball pbPulse'; el.textContent='Play Ball!';
  el.style.left=(innerWidth/2)+'px'; el.style.top=(innerHeight*0.17)+'px'; document.body.appendChild(el); try{ ANN.say('Play ball!', true); }catch(e){}
  setTimeout(()=>el.classList.add('go'),2400); setTimeout(()=>el.remove(),3200); }
__every(checkPlayBall,300);
try{ const tb=$('teamBox'); if(tb){ const st=document.createElement('style'); st.textContent='#teamBox{pointer-events:auto;cursor:pointer}#teamBox:hover caption{color:#6fb4ff}'; document.head.appendChild(st); tb.title='Click for the box score'; tb.addEventListener('click',e=>{ if(e.target.closest('.pname')) return; e.stopPropagation(); showBox(true); }); } }catch(e){}
setTimeout(()=>{ try{ const pw=$('parkWrap'), ref=$('selVis'), l=document.createElement('label'); if(ref && ref.parentElement){ l.className=ref.parentElement.className; l.style.cssText=ref.parentElement.style.cssText; } l.title='Distance between the bases. Softball fields start at 70 ft, baseball fields at 75 ft (the page reloads; your game resumes)'; l.append('Bases ');
    const sel=document.createElement('select'); sel.id='selBases'; if(ref){ sel.className=ref.className; sel.style.cssText=ref.style.cssText; } sel.innerHTML=[70,75,80,85,90].map(v=>'<option value="'+v+'">'+v+' ft</option>').join(''); sel.value=String(BASE_FT); l.appendChild(sel);
    sel.onchange=()=>{ try{ saveGame(); }catch(_){} try{ localStorage.setItem(BASE_KEY,sel.value); }catch(_){} location.reload(); }; pw.after(l); }catch(e){} },40);
/* Menu: Board photo = Wide (16:9 picture fills the board) or Classic (picture panel beside the numbers) */
try{ window.__vbWide = localStorage.getItem('sbBoardWide')!=='0'; }catch(e){ window.__vbWide=true; }
setTimeout(()=>{ try{ const pw=$('parkWrap'), ref=$('selVis'), l=document.createElement('label'); if(ref && ref.parentElement){ l.className=ref.parentElement.className; l.style.cssText=ref.parentElement.style.cssText; } l.title='How the batter photo shows on the video board'; l.append('Board photo ');
    const sel=document.createElement('select'); sel.id='selBoard'; if(ref){ sel.className=ref.className; sel.style.cssText=ref.style.cssText; } sel.innerHTML='<option value="1">Wide</option><option value="0">Classic</option>'; sel.value=window.__vbWide?'1':'0'; l.appendChild(sel);
    sel.onchange=()=>{ window.__vbWide=sel.value==='1'; try{ localStorage.setItem('sbBoardWide',sel.value); }catch(_){} try{ lastCardName=null; sendCard(); }catch(_){} }; pw.after(l); }catch(e){} },50);
/* DW 2026-11-19: warn when the browser is not using the graphics card (the game then stutters), with how to fix it */
{ const tm=setInterval(()=>{ if(typeof F3D==='undefined' || !F3D.ready) return; clearInterval(tm);
    let force=false; try{ force=new URL(location.href).searchParams.get('gpuwarn')==='1'; }catch(e){}
    let g=null; try{ METER.gpu=null; g=meterGpu(); }catch(e){} if(!force && !(g && g.soft)) return;
    const ua=navigator.userAgent, edge=/Edg\//.test(ua), ff=/Firefox\//.test(ua), saf=/Safari\//.test(ua)&&!/Chrome\//.test(ua);
    const steps = edge ? ['Type edge://settings/system in the address bar and press Enter.','Turn on "Use graphics acceleration when available".','Click Restart, then open the game again.']
      : ff ? ['Open Settings and scroll to Performance.','Untick "Use recommended performance settings", then tick "Use hardware acceleration when available".','Close Firefox completely, reopen it and open the game again.']
      : saf ? ['Close other heavy apps and tabs.','Restart Safari and open the game again.']
      : ['Type chrome://settings/system in the address bar and press Enter.','Turn on "Use graphics acceleration when available".','Click Relaunch, then open the game again.'];
    const tip='How to fix: '+steps.map((t,i)=>(i+1)+') '+t).join('  ')+'  If it is already on, close the browser completely and reopen it.';
    const el=document.createElement('div'); el.id='gpuWarn'; el.title=tip; el.setAttribute('role','alert');
    el.style.cssText='position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:45;background:rgba(120,20,12,.93);color:#fff;font:600 13px/1.4 system-ui,sans-serif;padding:8px 12px;border-radius:8px;border:1px solid rgba(255,255,255,.45);max-width:min(560px,86%);text-align:left;box-shadow:0 4px 16px rgba(0,0,0,.6)';
    el.innerHTML='<div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1">&#9888; Your browser is not using your graphics card, so the game may stutter. <u style="cursor:pointer" id="gpuWarnHow">How to fix</u></div><button type="button" id="gpuWarnX" title="Hide this warning" style="font-size:12px;padding:1px 7px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.5);color:#fff;border-radius:5px;cursor:pointer">&#10005;</button></div><ol id="gpuWarnSteps" style="display:none;margin:6px 0 0;padding-left:20px;font-weight:400">'+steps.map(t=>'<li>'+t.replace(/[<>&]/g,'')+'</li>').join('')+'<li>If it is already on, close the browser completely and reopen it.</li><li>Still slow? Try a different browser: Google Chrome or Microsoft Edge work best.</li></ol>';
    $('stage').appendChild(el);
    el.querySelector('#gpuWarnHow').onclick=()=>{ const o=el.querySelector('#gpuWarnSteps'); o.style.display=o.style.display==='none'?'':'none'; };
    el.querySelector('#gpuWarnX').onclick=()=>el.remove();
  },500); }
/* DW 2026-11-22: the computer picks the pitch spot (on by default). It waits for the play, the announcer and any intro to finish. */
let AUTOPITCH=true; try{ AUTOPITCH=localStorage.getItem('sbAutoPitch')!=='0'; }catch(e){}
function autoPick(){ const b=S.balls|0, k=S.strikes|0, R=Math.random, col=()=>{ const x=R(); return x<0.4?2:x<0.7?1:3; };
  let pz=0.6, ph=0.15, pl=0.17, pw=0.08;                      // strike zone / high / low / waste
  if(k>b){ pz=0.4; ph=0.22; pl=0.26; pw=0.12; }               // ahead: expand
  if(b>=2 && b>k){ pz=0.82; ph=0.07; pl=0.09; pw=0.02; }      // behind: throw strikes
  if(b===3){ pz=0.92; ph=0.03; pl=0.05; pw=0; }
  const x=R(), c=col(); if(x<pz) return b===3&&R()<0.6?2:c; if(x<pz+ph) return 3+c; if(x<pz+ph+pl) return 6+c; return 10; }
{ let idleAt=0; __every(()=>{ try{
    const busy=!AUTOPITCH || window.__psbOn || !PB.ok || batMissing() || S.pitchInFlight || S.playing || ball || window.__playLive || gameFinal() || document.hidden || document.querySelector('.intro,.playball,#teamPick,header.open,#recView') || window.__paused || window.__pbWarm || ($('boxWrap') && !$('boxWrap').hidden) || [...document.querySelectorAll('.tsView,#tsView')].some(e=>e.offsetParent);   /* DW 2026-11-22: not while the box score is up */   /* DW 2026-11-22: no pitches while the menu (or the recording viewer) is open */
    if(busy){ idleAt=0; const rn=Date.now();
      try{ const pb=document.getElementById('pauseBanner'), quiet=window.__paused && !(pb && pb.style.display!=='none') && !(window.__slRec && window.__slRec.playing) && !document.getElementById('recView');
        if(quiet){ if(!window.__qpAt) window.__qpAt=rn; else if(rn-window.__qpAt>4000){ window.__qpAt=0; window.__setPaused(false,true); } } else window.__qpAt=0;   /* DW 2026-11-22: pitcher stuck after Test stats */
        if(window.__pbWarm){ if(!window.__pwAt) window.__pwAt=rn; else if(rn-window.__pwAt>15000){ window.__pwAt=0; window.__pbWarm=false; } } else window.__pwAt=0; }catch(e){}
      if(S.pitchInFlight) window.__pifAt=Date.now(); return; } const now=performance.now(); if(!idleAt){ idleAt=now+(window.__derbyOn?Math.max(300,2700-(Date.now()-(window.__pifAt||0))):1800+Math.random()*900); return; }   /* takegap 2026-12-15 (DW): derby, after a take or a swing-and-miss wait ~2.7 s from the end of the pitch (a ball in play already takes longer) */
    if(now<idleAt) return; if(!window.__derbyOn && window.speechSynthesis && speechSynthesis.speaking && now<idleAt+6000) return;   /* DW 2026-12-02: derby, no waiting */
    idleAt=0; selectTarget(autoPick()); }catch(e){} },200); }
setTimeout(()=>{ try{ const ab=$('annBtn'); if(!ab||$('btnAutoPitch')) return; const bt=document.createElement('button'); bt.id='btnAutoPitch'; bt.type='button'; bt.title='The computer picks where each pitch goes. Turn it off to pick with Q W E / A S D / Z X C / F';
  const set=v=>{ AUTOPITCH=v; bt.textContent='Computer pitches: '+(v?'on':'off'); bt.setAttribute('aria-pressed',v); try{ localStorage.setItem('sbAutoPitch',v?'1':'0'); }catch(e){} };
  bt.onclick=e=>{ set(!AUTOPITCH); e.target.blur(); }; set(AUTOPITCH); ab.parentNode.insertBefore(bt,ab.nextSibling); }catch(e){} },0);
function throwPitch(){ return window.__rpTP ? window.__rpTP(__throwPitch0, this, arguments) : __throwPitch0.apply(this, arguments); }   /* dbreplay 2026-12-11 */
function __throwPitch0(){ if(typeof FIELD_VIEW!=="undefined" && FIELD_VIEW) setFieldView(false);
  if(!PB.ok) return;   // still getting the park ready
  if(S.pitchInFlight || S.playing) return;
  if(gameFinal()){ log(finalText()); showBox(true); return; }   /* the game is over: no more pitches until New game */
  S.pitchInFlight=true; rpBegin();
  /* DW 2026-11-18: knuckleball (no spin, dances a little, harder to hit) vs spinner. Knuckles come a lot on the first pitch and when the pitcher is ahead */
  S.paPitches=(S.paPitches||0); const first=S.paPitches===0; S.paPitches++;
  const pKn=Math.max(0.1,Math.min(0.85, 0.3 + (first?0.3:0) + (S.strikes>S.balls?0.25:0) - (S.balls>S.strikes?0.15:0)));
  const knuckle=Math.random()<knuckleRate(pKn);
  const result=resolvePitch(S.target,S.control,S.accuracy,S.experience,S.batter,{knuckle}); result.knuckle=knuckle; tsPitch(result); /* DW: a higher-rated pitcher's knuckler moves more, and more again against weaker hitters */ result.kq=knuckle?Math.max(0.15,Math.min(1.4, 0.2+0.6*S.control/99+1.4*expEdge(S.control,S.experience,S.batter))):0; result.windSide=PITCH_WIND.side; result.windDepth=PITCH_WIND.depth; result.windWx=PITCH_WIND.wx||0;
  RPX.next=rpPick();
  const flight=buildFlight(result);
  pendingResult={result,flight};
  $('verdict').className='verdict';
  $('hudPitch').innerHTML=`Pitch · <b>…</b>`;
  const now=performance.now();
  const nf=rollFakes(), rc=RPX.next, plan=rc?rpTimeline(rc,nf):buildTimeline(nf); RPX.next=null;
  pendingResult.fakes=nf;
  pitcherAnim={start:now, timeline:plan.tl, clip:rc};
  ball={ t0: now + plan.releaseAt, flight, done:false };
  S.guideFlight = flight;
  swingAt=null; S.swung=false; S.contactDone=false; S.swingOutcome=null; S.batted=null; S.battedPos=null;
}
function pitchLandSound(kind){ try{ const a=window.__landCtx||(window.__landCtx=new (window.AudioContext||window.webkitAudioContext)()); if(a.state==='suspended') a.resume(); const R=a.sampleRate, t0=a.currentTime;
  const burst=(dur,decay,ftype,freq,q,vol)=>{ const n=Math.floor(R*dur), b=a.createBuffer(1,n,R), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(R*decay));
    const src=a.createBufferSource(); src.buffer=b; const fl=a.createBiquadFilter(); fl.type=ftype; fl.frequency.value=freq; fl.Q.value=q||0.7; const g=a.createGain(); g.gain.value=vol; src.connect(fl).connect(g).connect(a.destination); src.start(t0); };
  const tone=(f0,f1,dur,vol)=>{ const o=a.createOscillator(), g=a.createGain(); o.frequency.setValueAtTime(f0,t0); o.frequency.exponentialRampToValueAtTime(f1,t0+dur); g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(0.001,t0+dur); o.connect(g).connect(a.destination); o.start(t0); o.stop(t0+dur+0.02); };
  if(kind==='edge'){ burst(0.06,0.006,'highpass',2600,0.8,0.9); tone(1300,700,0.05,0.35); burst(0.1,0.02,'lowpass',700,0.7,0.35); }   /* sharp tick off the edge */
  else if(kind==='plate'){ tone(210,95,0.12,0.75); burst(0.1,0.018,'lowpass',1400,0.9,0.55); }                                  /* hard rubber thud */
  else { burst(0.16,0.03,'lowpass',650,0.7,0.85); tone(120,60,0.1,0.35); }                                                          /* soft dirt thump */
}catch(e){} }   /* DW 2026-11-22 */
function onLanded(){
  setTimeout(()=>{ if(!S.playing && !S.batted && RP.pend.length && !RP.hitJob) rpEnd(); }, 1300);   /* no hit: the replay is just the pitch */
  const {result,flight}=pendingResult;
  ball.landAt=performance.now();
  try{ const lp=flight.at(flight.T); pitchLandSound(plateHit(lp.X,lp.Z)||'dirt'); }catch(e){}   /* DW 2026-11-22: hear it land */
  S.lastResult=result;
  const aimedLabel=zoneLabel(S.target);
  const verdict=result.isStrike?'STRIKE':'BALL';
  const side = result.offsetIn*HAND()<0?'inside':'outside';
  const inch=v=>v<0.05?'less than 0.1':v.toFixed(1);
  const kTxt = (result.knuckle ? `Knuckleball (danced ${inch(flight.wob[0]*12)} in side to side, ${inch(flight.wob[3]*12)} in up and down). ` : 'Spinner (tumbler, no knuckle movement). ')
    + (result.windSide||result.windDepth ? `Wind moved it ${inch(Math.abs(result.windSide))} in toward ${result.windWx>0?'first':'third'} base and ${inch(Math.abs(result.windDepth))} in ${result.windDepth>0?'deeper':'shorter'}. ` : 'No wind on the pitch. ');
  const fakeTxt = kTxt + (pendingResult.fakes ? `${pendingResult.fakes} fake${pendingResult.fakes>1?'s':''}. ` : 'No fake. ');
  const depthDesc = result.depthIn<0 ? `${Math.abs(result.depthIn).toFixed(1)} in short of the plate` : result.depthIn<=rearEdgeIn(result.offsetIn) ? 'short of the back of the plate' : result.depthIn<=PLATE_BACK_IN ? 'just behind the plate' : `${(result.depthIn-PLATE_BACK_IN).toFixed(1)} in past the plate${result.depthIn>PLATE_BACK_IN+ZONE_DEEP_IN?' (too deep)':''}`;
  if(result.hitPlate){
    playPlateClink();
    log(`${fakeTxt}Aimed <b>${aimedLabel}</b>: hit the plate, ${Math.abs(result.offsetIn).toFixed(1)} in ${side}. <b>BALL</b> (automatic).`);
  } else {
    log(`${fakeTxt}Aimed <b>${aimedLabel}</b>${result.gotAway?` (got away: came in ${result.gotAway.includes('zone')?result.gotAway:'like a '+result.gotAway})`:''}: apex ${flight.H.toFixed(1)} ft${result.peakHeight>10?' (over 10 ft)':result.peakHeight<STRIKE_MIN_APEX_FT?` (under ${STRIKE_MIN_APEX_FT} ft)`:''}, ${depthDesc}, ${Math.abs(result.offsetIn).toFixed(1)} in ${side}, ${flight.mph.toFixed(0)} mph out of the hand, ${flight.T.toFixed(2)} s in the air. <b>${verdict}</b>.`);
  }
  const vd=$('verdict'); vd.textContent=verdict; vd.className='verdict show '+(result.isStrike?'s':'b');
  $('hudPitch').innerHTML=document.documentElement.classList.contains('phoneUI')?`${result.knuckle?'Knuckle':'Spinner'} · <b>${flight.H.toFixed(1)} ft</b>`:`${result.knuckle?'Knuckle':'Spinner'} · ${zoneLabel(S.target)} · apex <b>${flight.H.toFixed(1)} ft</b> · ${flight.mph.toFixed(0)} mph`;   /* lessinfo 2026-12-23 */
  S.pitchInFlight=false; S.totalPitches++; if(result.isStrike) S.strikeCount++;
  S.landingSpots.push({X:flight.L.X, Z:flight.L.Z, strike:result.isStrike, time:performance.now()});
  updateStats();
  if(S.swingOutcome && S.swingOutcome.miss){ const m=S.swingOutcome; S.swingOutcome=null; S.lastResult=null;
    ANN.say(S.strikes>=2?ANN.pick(['Swing and a miss, strike two!','He swings and misses. Strikeout.']):ANN.pick(['Swing and a miss.','Swung on and missed.','He came up empty.'])+' '+`${CB()} and ${CS()+1}.`, true);
    addStrike(`${$('log').innerHTML} <b>Swing and miss</b> (${m.reason}).`); renderCount(); }
  else if(!S.swung && !S.batted) autoTake();   // DW: no Take button any more, a pitch he lets go counts by itself
}
function ballWord(r){ const w=ballWhy(r), m=x=>w.some(q=>q.indexOf(x)>=0);   /* DW 2026-11-30 */
  return m('too high')?'High':m('flat')?((+r.mph||0)>=29?'Too fast':'Low'):m('inside')?'Inside':m('outside')?'Outside':m('heavy')?'Heavy':(m('short')||m('never crossed')||m('hit the plate'))?'Short':'Ball'; }
function pType(r){ return r&&r.knuckle?'Knuckleball. ':'Spinner. '; }   /* DW 2026-11-22 */
function autoTake(){ const r=S.lastResult; if(r==null) return; const pre=$('log').innerHTML;
  if(r.isStrike){ ANN.say(pType(r)+(S.strikes>=2?'Called strike two! He goes down looking.':strikeCall(r)+' '+`${CB()} and ${CS()+1}.`), true); addStrike(pre+' Took a strike.'); }
  else { S.balls++; if(S.balls>=4){ S.walks++; const _bl=!!(S.bases[1]&&S.bases[2]&&S.bases[3]); walkBatter(); S.paText='WALK'; try{ pitchCallShow(false, r, true); }catch(e){} try{ walkDiamond(); }catch(e){} ANN.say('Ball three'+(ballWord(r)!=='Ball'?', '+ballWord(r).toLowerCase():'')+'. He takes his base. '+basesSay(_bl), true); log(pre+' <b>Ball three'+(ballWhy(r).length?' ('+ballWhy(r).join(', ')+')':'')+', walk.</b> New batter up.'); newBatter(); } else { try{ pitchCallShow(false, r, true); }catch(e){} ANN.say(ballWord(r)+'. '+ANN.count()+'.', true); log(pre+` Took a ball${ballWhy(r).length?' ('+ballWhy(r).join(', ')+')':''}. Count ${CB()}-${CS()}.`); } }
  S.lastResult=null; renderCount(); updateStats(); }


/* ===== Dan Smith lineup (DW 2026-11-17) ===== */
const ROSTER={
"P": {
"name": "Faron Fry",
"lefty": false,
"range": 77,
"arm": 85,
"field": 82,
"fieldTier": "Major-",
"firstStep": 77,
"diving": 82,
"hands": 82,
"throwAcc": 85,
"error": 82,
"speed": 72,
"tiers": {
"Range": "Watch List+",
"Arm": "Major",
"Speed": "Watch List-",
"First Step": "Watch List+",
"Diving": "Major-",
"Hands": "Major-",
"Throw Accuracy": "Major",
"Error %": "Major-",
"P": "Major-"
}
},
"C": {
"name": "Ryan Harvey",
"lefty": false,
"range": 60,
"arm": 85,
"field": 85,
"fieldTier": "Major",
"firstStep": 60,
"diving": 85,
"hands": 85,
"throwAcc": 85,
"error": 85,
"speed": 35,
"tiers": {
"Range": "AA-",
"Arm": "Major",
"Speed": "C",
"First Step": "AA-",
"Diving": "Major",
"Hands": "Major",
"Throw Accuracy": "Major",
"Error %": "Major",
"C": "Major"
}
},
"1B": {
"name": "Austyn Dawe",
"lefty": false,
"range": 60,
"arm": 82,
"field": 85,
"fieldTier": "Major",
"firstStep": 60,
"diving": 85,
"hands": 85,
"throwAcc": 82,
"error": 85,
"speed": 35,
"tiers": {
"Range": "AA-",
"Arm": "Major-",
"Speed": "C",
"First Step": "AA-",
"Diving": "Major",
"Hands": "Major",
"Throw Accuracy": "Major-",
"Error %": "Major",
"1B": "Major"
}
},
"2B": {
"name": "Tyler Ervine",
"lefty": false,
"range": 60,
"arm": 82,
"field": 65,
"fieldTier": "AA",
"firstStep": 60,
"diving": 65,
"hands": 65,
"throwAcc": 82,
"error": 65,
"speed": 55,
"tiers": {
"Range": "AA-",
"Arm": "Major-",
"Speed": "A",
"First Step": "AA-",
"Diving": "AA",
"Hands": "AA",
"Throw Accuracy": "Major-",
"Error %": "AA",
"2B": "AA"
}
},
"MI": {
"name": "Jeremy Fry",
"lefty": false,
"range": 82,
"arm": 92,
"field": 99,
"fieldTier": "Elite+",
"firstStep": 82,
"diving": 99,
"hands": 99,
"throwAcc": 92,
"error": 99,
"speed": 65,
"tiers": {
"Range": "Major-",
"Arm": "Elite-",
"Speed": "AA",
"First Step": "Major-",
"Diving": "Elite+",
"Hands": "Elite+",
"Throw Accuracy": "Elite-",
"Error %": "Elite+",
"MI": "Elite+"
}
},
"SS": {
"name": "Joe Bennett",
"lefty": false,
"range": 85,
"arm": 92,
"field": 85,
"fieldTier": "Major",
"firstStep": 85,
"diving": 85,
"hands": 85,
"throwAcc": 92,
"error": 85,
"speed": 85,
"tiers": {
"Range": "Major",
"Arm": "Elite-",
"Speed": "Major",
"First Step": "Major",
"Diving": "Major",
"Hands": "Major",
"Throw Accuracy": "Elite-",
"Error %": "Major",
"SS": "Major"
}
},
"3B": {
"name": "Joey Miller",
"lefty": true,
"range": 96,
"arm": 89,
"field": 99,
"fieldTier": "Elite+",
"firstStep": 96,
"diving": 99,
"hands": 99,
"throwAcc": 89,
"error": 99,
"speed": 92,
"tiers": {
"Range": "Elite",
"Arm": "Major+",
"Speed": "Elite-",
"First Step": "Elite",
"Diving": "Elite+",
"Hands": "Elite+",
"Throw Accuracy": "Major+",
"Error %": "Elite+",
"3B": "Elite+"
}
},
"LF": {
"name": "Tyler Storey",
"lefty": false,
"range": 75,
"arm": 65,
"field": 75,
"fieldTier": "Watch List",
"firstStep": 75,
"diving": 75,
"hands": 75,
"throwAcc": 65,
"error": 75,
"speed": 75,
"tiers": {
"Range": "Watch List",
"Arm": "AA",
"Speed": "Watch List",
"First Step": "Watch List",
"Diving": "Watch List",
"Hands": "Watch List",
"Throw Accuracy": "AA",
"Error %": "Watch List",
"LF": "Watch List"
}
},
"CF": {
"name": "Brandon Yoder",
"lefty": true,
"range": 99,
"arm": 55,
"field": 99,
"fieldTier": "Elite+",
"firstStep": 99,
"diving": 99,
"hands": 99,
"throwAcc": 55,
"error": 99,
"speed": 99,
"tiers": {
"Range": "Elite+",
"Arm": "A",
"Speed": "Elite+",
"First Step": "Elite+",
"Diving": "Elite+",
"Hands": "Elite+",
"Throw Accuracy": "A",
"Error %": "Elite+",
"CF": "Elite+"
}
},
"RF": {
"name": "Arlis Miller",
"lefty": false,
"range": 92,
"arm": 75,
"field": 99,
"fieldTier": "Elite+",
"firstStep": 92,
"diving": 99,
"hands": 99,
"throwAcc": 75,
"error": 99,
"speed": 85,
"tiers": {
"Range": "Elite-",
"Arm": "Watch List",
"Speed": "Major",
"First Step": "Elite-",
"Diving": "Elite+",
"Hands": "Elite+",
"Throw Accuracy": "Watch List",
"Error %": "Elite+",
"RF": "Elite+"
}
},
"_batter": {
"name": "Ryan Harvey",
"speed": 85,
"speedTier": "Major"
},
"_pitcher": {
"name": "Faron Fry",
"control": "Major",
"accuracy": 85,
"experience": 85
},
"_lineup": [
{
"name": "Arlis Miller",
"lefty": false,
"speed": 85,
"power": 82,
"eye": 75,
"bat": 86,
"pos": "RF",
"bf": {"GM": 90, "PA": 435, "AB": 390, "H": 246, "1B": 70, "2B": 51, "3B": 30, "HR": 95, "RBI": 239, "R": 261, "BB": 45, "K": 6, "IF 1B": 4, "GR 2B": 0, "GO": 27, "GIDP": 1, "OF FLY OUT": 82, "IF POP OUT": 0, "LINE OUT": 10, "FOUL OUT": 0, "SAC FLY": 0, "FC": 2, "AVG": ".631", "OBP": ".669", "SLG": "1.646", "HR%": "21.8%", "BIP OUTS": 120, "GO%": "23.3%", "OF FLY%": "68.3%", "IF POP%": "0.0%", "LINE%": "8.3%", "y26": {"GM": 25, "PA": 120, "AB": 110, "H": 73, "1B": 15, "2B": 16, "3B": 11, "HR": 31, "RBI": 76, "R": 75, "BB": 10, "K": 0}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Arlis",
"last": "Miller",
"ht": "6' 1\"",
"wt": "205",
"prv": "Major",
"pos1": "Outfield",
"pos2": "",
"no": "7",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "60",
"OB": "251",
"PA": "337",
"OBA": ".745",
"H": "218",
"AB": "304",
"AVG": ".717",
"1B": "75",
"2B": "42",
"3B": "16",
"HR": "85",
"RBI": "214",
"R": "223",
"BB": "33"
},
"abil": {
"Power": "Major-",
"Line Drive": "Major+",
"Gap and Go": "Major+",
"Cut/Backspin": "AA+",
"Pull/Push": "Major+",
"Hit a Hole": "Major+",
"Keep It In": "Major+",
"Batter's Eye": "Watch List",
"Placement": "Major+",
"On Base %": "Major+",
"Range": "Elite+",
"Arm": "Watch List",
"Error %": "Elite+",
"Speed": "Major",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "A",
"2B": "A",
"MI": "B",
"SS": "B",
"3B": "B",
"LF": "Elite-",
"CF": "Major",
"RF": "Elite+"
}
},
{
"name": "Jeremy Fry",
"lefty": false,
"speed": 65,
"power": 55,
"eye": 82,
"bat": 82,
"pos": "MI",
"bf": {"GM": 95, "PA": 452, "AB": 373, "H": 252, "1B": 102, "2B": 62, "3B": 16, "HR": 72, "RBI": 227, "R": 278, "BB": 76, "K": 3, "IF 1B": 3, "GR 2B": 0, "GO": 26, "GIDP": 0, "OF FLY OUT": 60, "IF POP OUT": 5, "LINE OUT": 8, "FOUL OUT": 1, "SAC FLY": 3, "FC": 7, "AVG": ".676", "OBP": ".726", "SLG": "1.507", "HR%": "15.9%", "BIP OUTS": 99, "GO%": "26.3%", "OF FLY%": "60.6%", "IF POP%": "5.1%", "LINE%": "8.1%", "y26": {"GM": 25, "PA": 121, "AB": 104, "H": 68, "1B": 38, "2B": 12, "3B": 3, "HR": 15, "RBI": 61, "R": 71, "BB": 16, "K": 1}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Jeremy",
"last": "Fry",
"ht": "5' 10\"",
"wt": "175",
"prv": "Major",
"pos1": "Infield",
"pos2": "Pitcher",
"no": "21",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "60",
"OB": "236",
"PA": "333",
"OBA": ".709",
"H": "197",
"AB": "294",
"AVG": ".670",
"1B": "102",
"2B": "39",
"3B": "6",
"HR": "50",
"RBI": "175",
"R": "207",
"BB": "39"
},
"abil": {
"Power": "A",
"Line Drive": "Major+",
"Gap and Go": "Watch List",
"Cut/Backspin": "A",
"Pull/Push": "Major+",
"Hit a Hole": "Major+",
"Keep It In": "Major+",
"Batter's Eye": "Major-",
"Placement": "Major+",
"On Base %": "Major+",
"Range": "Elite+",
"Arm": "Elite-",
"Error %": "Elite+",
"Speed": "AA",
"Control": "AA",
"Deception": "AA",
"Experience": "B"
},
"field": {
"P": "AA",
"C": "Major",
"1B": "AA",
"2B": "Elite",
"MI": "Elite+",
"SS": "Elite+",
"3B": "Elite-",
"LF": "AA",
"CF": "A",
"RF": "AA"
}
},
{
"name": "Tyler Ervine",
"lefty": false,
"speed": 55,
"power": 96,
"eye": 62,
"bat": 92,
"pos": "2B",
"bf": {"GM": 83, "PA": 378, "AB": 342, "H": 243, "1B": 81, "2B": 33, "3B": 8, "HR": 121, "RBI": 282, "R": 239, "BB": 31, "K": 2, "IF 1B": 3, "GR 2B": 0, "GO": 17, "GIDP": 2, "OF FLY OUT": 51, "IF POP OUT": 12, "LINE OUT": 3, "FOUL OUT": 1, "SAC FLY": 6, "FC": 9, "AVG": ".711", "OBP": ".725", "SLG": "1.915", "HR%": "32.0%", "BIP OUTS": 85, "GO%": "22.4%", "OF FLY%": "60.0%", "IF POP%": "14.1%", "LINE%": "3.5%", "y26": {"GM": 25, "PA": 115, "AB": 104, "H": 77, "1B": 22, "2B": 14, "3B": 1, "HR": 40, "RBI": 81, "R": 76, "BB": 11, "K": 1}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Tyler",
"last": "Ervine",
"ht": "6' 4\"",
"wt": "255",
"prv": "Major",
"pos1": "Infield",
"pos2": "",
"no": "28",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "60",
"OB": "247",
"PA": "316",
"OBA": ".782",
"H": "223",
"AB": "292",
"AVG": ".764",
"1B": "86",
"2B": "30",
"3B": "1",
"HR": "106",
"RBI": "235",
"R": "229",
"BB": "24"
},
"abil": {
"Power": "Elite",
"Line Drive": "Elite-",
"Gap and Go": "A-",
"Cut/Backspin": "Major",
"Pull/Push": "Elite-",
"Hit a Hole": "Elite-",
"Keep It In": "Elite-",
"Batter's Eye": "AA-",
"Placement": "Elite-",
"On Base %": "Elite-",
"Range": "AA",
"Arm": "Major-",
"Error %": "AA",
"Speed": "A",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "Elite",
"2B": "AA",
"MI": "A",
"SS": "B",
"3B": "AA",
"LF": "C",
"CF": "D",
"RF": "C"
}
},
{
"name": "Joe Bennett",
"lefty": false,
"speed": 85,
"power": 92,
"eye": 38,
"bat": 86,
"pos": "SS",
"bf": {"GM": 78, "PA": 349, "AB": 325, "H": 212, "1B": 70, "2B": 37, "3B": 15, "HR": 90, "RBI": 217, "R": 198, "BB": 18, "K": 3, "IF 1B": 4, "GR 2B": 0, "GO": 23, "GIDP": 1, "OF FLY OUT": 56, "IF POP OUT": 3, "LINE OUT": 6, "FOUL OUT": 1, "SAC FLY": 6, "FC": 10, "AVG": ".652", "OBP": ".659", "SLG": "1.689", "HR%": "25.8%", "BIP OUTS": 89, "GO%": "27.0%", "OF FLY%": "62.9%", "IF POP%": "3.4%", "LINE%": "6.7%", "y26": {"GM": 17, "PA": 75, "AB": 72, "H": 49, "1B": 16, "2B": 8, "3B": 0, "HR": 25, "RBI": 49, "R": 47, "BB": 3, "K": 0}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Joseph",
"last": "Bennett",
"ht": "6' 3\"",
"wt": "240",
"prv": "Major",
"pos1": "Infield",
"pos2": "Outfield",
"no": "99",
"tourn": "10",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "52",
"OB": "205",
"PA": "276",
"OBA": ".743",
"H": "199",
"AB": "270",
"AVG": ".737",
"1B": "70",
"2B": "37",
"3B": "1",
"HR": "91",
"RBI": "204",
"R": "186",
"BB": "6"
},
"abil": {
"Power": "Elite-",
"Line Drive": "Major+",
"Gap and Go": "AA+",
"Cut/Backspin": "Elite-",
"Pull/Push": "Major+",
"Hit a Hole": "Major+",
"Keep It In": "Major+",
"Batter's Eye": "C+",
"Placement": "Major+",
"On Base %": "Major+",
"Range": "Major",
"Arm": "Elite-",
"Error %": "Major",
"Speed": "Major",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "AA",
"1B": "AA+",
"2B": "Major",
"MI": "Major",
"SS": "Major",
"3B": "Major",
"LF": "Major",
"CF": "Major",
"RF": "Major"
}
},
{
"name": "Austyn Dawe",
"lefty": false,
"speed": 35,
"power": 92,
"eye": 62,
"bat": 77,
"pos": "1B",
"bf": {"GM": 89, "PA": 402, "AB": 379, "H": 254, "1B": 86, "2B": 45, "3B": 8, "HR": 115, "RBI": 261, "R": 221, "BB": 21, "K": 7, "IF 1B": 3, "GR 2B": 0, "GO": 31, "GIDP": 1, "OF FLY OUT": 56, "IF POP OUT": 4, "LINE OUT": 18, "FOUL OUT": 0, "SAC FLY": 2, "FC": 2, "AVG": ".670", "OBP": ".684", "SLG": "1.741", "HR%": "28.6%", "BIP OUTS": 110, "GO%": "29.1%", "OF FLY%": "50.9%", "IF POP%": "3.6%", "LINE%": "16.4%", "y26": {"GM": 25, "PA": 108, "AB": 101, "H": 66, "1B": 21, "2B": 7, "3B": 4, "HR": 34, "RBI": 71, "R": 59, "BB": 7, "K": 0}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Austyn",
"last": "Dawe",
"ht": "6' 3\"",
"wt": "275",
"prv": "Major",
"pos1": "Infield",
"pos2": "",
"no": "4",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "60",
"OB": "224",
"PA": "308",
"OBA": ".727",
"H": "200",
"AB": "284",
"AVG": ".704",
"1B": "72",
"2B": "32",
"3B": "4",
"HR": "92",
"RBI": "221",
"R": "198",
"BB": "24"
},
"abil": {
"Power": "Elite-",
"Line Drive": "Watch List",
"Gap and Go": "AA-",
"Cut/Backspin": "Major+",
"Pull/Push": "Watch List",
"Hit a Hole": "Watch List",
"Keep It In": "Watch List",
"Batter's Eye": "AA-",
"Placement": "Watch List",
"On Base %": "Watch List",
"Range": "Major",
"Arm": "Major-",
"Error %": "Major",
"Speed": "C",
"Control": "AA-",
"Deception": "AA-",
"Experience": "A"
},
"field": {
"P": "AA-",
"C": "Major",
"1B": "Major",
"2B": "AA-",
"MI": "A",
"SS": "A",
"3B": "AA+",
"LF": "C",
"CF": "D",
"RF": "C"
}
},
{
"name": "Tyler Storey",
"lefty": false,
"speed": 75,
"power": 85,
"eye": 58,
"bat": 70,
"pos": "LF",
"bf": {"GM": 75, "PA": 320, "AB": 292, "H": 189, "1B": 66, "2B": 45, "3B": 7, "HR": 71, "RBI": 192, "R": 183, "BB": 25, "K": 5, "IF 1B": 3, "GR 2B": 0, "GO": 17, "GIDP": 2, "OF FLY OUT": 51, "IF POP OUT": 9, "LINE OUT": 7, "FOUL OUT": 1, "SAC FLY": 3, "FC": 6, "AVG": ".647", "OBP": ".669", "SLG": "1.579", "HR%": "22.2%", "BIP OUTS": 86, "GO%": "22.1%", "OF FLY%": "59.3%", "IF POP%": "10.5%", "LINE%": "8.1%", "y26": {"GM": 21, "PA": 83, "AB": 76, "H": 52, "1B": 19, "2B": 10, "3B": 4, "HR": 19, "RBI": 57, "R": 48, "BB": 7, "K": 1}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Tyler",
"last": "Storey",
"ht": "6' 0\"",
"wt": "230",
"prv": "Major",
"pos1": "Outfield",
"pos2": "",
"no": "3",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "48",
"OB": "153",
"PA": "219",
"OBA": ".699",
"H": "137",
"AB": "203",
"AVG": ".675",
"1B": "52",
"2B": "22",
"3B": "4",
"HR": "59",
"RBI": "144",
"R": "127",
"BB": "16"
},
"abil": {
"Power": "Major",
"Line Drive": "AA+",
"Gap and Go": "AA-",
"Cut/Backspin": "AA+",
"Pull/Push": "AA+",
"Hit a Hole": "AA+",
"Keep It In": "AA+",
"Batter's Eye": "A+",
"Placement": "AA+",
"On Base %": "AA+",
"Range": "Watch List",
"Arm": "AA",
"Error %": "Watch List",
"Speed": "Watch List",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "A",
"2B": "B",
"MI": "B",
"SS": "B",
"3B": "B",
"LF": "Watch List",
"CF": "Watch List",
"RF": "Watch List"
}
},
{
"name": "Ryan Harvey",
"lefty": false,
"speed": 35,
"power": 99,
"eye": 52,
"bat": 52,
"pos": "C",
"bf": {"GM": 64, "PA": 273, "AB": 266, "H": 154, "1B": 47, "2B": 19, "3B": 1, "HR": 87, "RBI": 184, "R": 141, "BB": 6, "K": 4, "IF 1B": 0, "GR 2B": 0, "GO": 10, "GIDP": 1, "OF FLY OUT": 66, "IF POP OUT": 14, "LINE OUT": 5, "FOUL OUT": 1, "SAC FLY": 1, "FC": 2, "AVG": ".579", "OBP": ".586", "SLG": "1.639", "HR%": "31.9%", "BIP OUTS": 96, "GO%": "11.5%", "OF FLY%": "68.8%", "IF POP%": "14.6%", "LINE%": "5.2%", "y26": {"GM": 15, "PA": 56, "AB": 52, "H": 26, "1B": 11, "2B": 3, "3B": 0, "HR": 12, "RBI": 30, "R": 25, "BB": 3, "K": 1}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Ryan",
"last": "Harvey",
"ht": "6' 5\"",
"wt": "305",
"prv": "Major",
"pos1": "DH",
"pos2": "Outfield",
"no": "35",
"tourn": "8",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "39",
"OB": "133",
"PA": "197",
"OBA": ".675",
"H": "121",
"AB": "185",
"AVG": ".654",
"1B": "33",
"2B": "10",
"3B": "0",
"HR": "78",
"RBI": "160",
"R": "124",
"BB": "12"
},
"abil": {
"Power": "Elite+",
"Line Drive": "C+",
"Gap and Go": "C+",
"Cut/Backspin": "Elite",
"Pull/Push": "C+",
"Hit a Hole": "C+",
"Keep It In": "C+",
"Batter's Eye": "A-",
"Placement": "C+",
"On Base %": "C+",
"Range": "Major",
"Arm": "Major",
"Error %": "Major",
"Speed": "C",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "Major",
"2B": "Major",
"MI": "Major",
"SS": "Major",
"3B": "Major",
"LF": "Major",
"CF": "Major",
"RF": "Major"
}
},
{
"name": "Faron Fry",
"lefty": false,
"speed": 72,
"power": 79,
"eye": 75,
"bat": 80,
"pos": "P",
"bf": {"GM": 79, "PA": 301, "AB": 252, "H": 136, "1B": 44, "2B": 38, "3B": 6, "HR": 48, "RBI": 130, "R": 146, "BB": 48, "K": 2, "IF 1B": 2, "GR 2B": 0, "GO": 27, "GIDP": 2, "OF FLY OUT": 61, "IF POP OUT": 7, "LINE OUT": 5, "FOUL OUT": 2, "SAC FLY": 1, "FC": 5, "AVG": ".540", "OBP": ".611", "SLG": "1.310", "HR%": "15.9%", "BIP OUTS": 102, "GO%": "28.4%", "OF FLY%": "59.8%", "IF POP%": "6.9%", "LINE%": "4.9%", "y26": {"GM": 19, "PA": 69, "AB": 60, "H": 30, "1B": 10, "2B": 7, "3B": 1, "HR": 12, "RBI": 30, "R": 34, "BB": 9, "K": 0}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Faron",
"last": "Fry",
"ht": "6' 3\"",
"wt": "208",
"prv": "Major",
"pos1": "Infield",
"pos2": "Pitcher",
"no": "22",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "53",
"OB": "164",
"PA": "227",
"OBA": ".722",
"H": "141",
"AB": "204",
"AVG": ".691",
"1B": "56",
"2B": "29",
"3B": "3",
"HR": "53",
"RBI": "148",
"R": "145",
"BB": "23"
},
"abil": {
"Power": "Watch List+",
"Line Drive": "Major-",
"Gap and Go": "Watch List+",
"Cut/Backspin": "AA+",
"Pull/Push": "Major-",
"Hit a Hole": "Major-",
"Keep It In": "Major-",
"Batter's Eye": "Watch List",
"Placement": "Major-",
"On Base %": "Major-",
"Range": "Major-",
"Arm": "Major",
"Error %": "Major-",
"Speed": "Watch List-",
"Control": "Major-",
"Deception": "Major-",
"Experience": "A"
},
"field": {
"P": "Major-",
"C": "Major",
"1B": "Major-",
"2B": "Elite-",
"MI": "Elite-",
"SS": "Watch List",
"3B": "Watch List",
"LF": "AA",
"CF": "A",
"RF": "AA"
}
},
{
"name": "Joey Miller",
"lefty": true,
"speed": 92,
"power": 55,
"eye": 89,
"bat": 96,
"pos": "3B",
"bf": {"GM": 61, "PA": 194, "AB": 160, "H": 98, "1B": 37, "2B": 30, "3B": 14, "HR": 17, "RBI": 76, "R": 102, "BB": 33, "K": 2, "IF 1B": 2, "GR 2B": 0, "GO": 14, "GIDP": 0, "OF FLY OUT": 28, "IF POP OUT": 3, "LINE OUT": 1, "FOUL OUT": 0, "SAC FLY": 1, "FC": 5, "AVG": ".613", "OBP": ".675", "SLG": "1.294", "HR%": "8.8%", "BIP OUTS": 46, "GO%": "30.4%", "OF FLY%": "60.9%", "IF POP%": "6.5%", "LINE%": "2.2%", "y26": {"GM": 18, "PA": 50, "AB": 40, "H": 26, "1B": 10, "2B": 5, "3B": 2, "HR": 9, "RBI": 20, "R": 30, "BB": 10, "K": 1}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Joseph",
"last": "Miller",
"ht": "6' 0\"",
"wt": "215",
"prv": "Major",
"pos1": "Infield",
"pos2": "",
"no": "6",
"tourn": "9",
"bats": "L",
"throws": "L"
},
"conf": {
"GM": "30",
"OB": "71",
"PA": "91",
"OBA": ".780",
"H": "58",
"AB": "78",
"AVG": ".744",
"1B": "27",
"2B": "14",
"3B": "4",
"HR": "13",
"RBI": "47",
"R": "57",
"BB": "13"
},
"abil": {
"Power": "A",
"Line Drive": "Elite+",
"Gap and Go": "Elite",
"Cut/Backspin": "A",
"Pull/Push": "Elite+",
"Hit a Hole": "Elite+",
"Keep It In": "Elite+",
"Batter's Eye": "Major+",
"Placement": "Elite+",
"On Base %": "Elite+",
"Range": "Elite+",
"Arm": "Major+",
"Error %": "Elite+",
"Speed": "Elite-",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "Elite+",
"2B": "Elite-",
"MI": "Major",
"SS": "Major",
"3B": "Elite+",
"LF": "AA",
"CF": "AA-",
"RF": "AA"
}
},
{
"name": "Brandon Yoder",
"lefty": true,
"speed": 99,
"power": 62,
"eye": 75,
"bat": 62,
"pos": "CF",
"bf": {"GM": 95, "PA": 392, "AB": 358, "H": 195, "1B": 46, "2B": 71, "3B": 28, "HR": 50, "RBI": 180, "R": 199, "BB": 32, "K": 7, "IF 1B": 5, "GR 2B": 0, "GO": 38, "GIDP": 0, "OF FLY OUT": 72, "IF POP OUT": 9, "LINE OUT": 5, "FOUL OUT": 3, "SAC FLY": 2, "FC": 13, "AVG": ".545", "OBP": ".579", "SLG": "1.318", "HR%": "12.8%", "BIP OUTS": 124, "GO%": "30.6%", "OF FLY%": "58.1%", "IF POP%": "7.3%", "LINE%": "4.0%", "y26": {"GM": 25, "PA": 98, "AB": 90, "H": 50, "1B": 13, "2B": 14, "3B": 6, "HR": 17, "RBI": 49, "R": 54, "BB": 8, "K": 2}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Brandon",
"last": "Yoder",
"ht": "5' 11\"",
"wt": "180",
"prv": "Major",
"pos1": "Outfield",
"pos2": "",
"no": "24",
"tourn": "11",
"bats": "L",
"throws": "L"
},
"conf": {
"GM": "60",
"OB": "186",
"PA": "282",
"OBA": ".660",
"H": "158",
"AB": "254",
"AVG": ".622",
"1B": "54",
"2B": "44",
"3B": "8",
"HR": "52",
"RBI": "139",
"R": "163",
"BB": "28"
},
"abil": {
"Power": "AA-",
"Line Drive": "AA-",
"Gap and Go": "Elite-",
"Cut/Backspin": "AA",
"Pull/Push": "AA-",
"Hit a Hole": "AA-",
"Keep It In": "AA-",
"Batter's Eye": "Watch List",
"Placement": "AA-",
"On Base %": "AA-",
"Range": "Elite+",
"Arm": "A",
"Error %": "Elite+",
"Speed": "Elite+",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "B",
"2B": "C",
"MI": "C",
"SS": "D",
"3B": "D",
"LF": "Elite+",
"CF": "Elite+",
"RF": "Elite+"
}
}
]
}, LINEUP=ROSTER._lineup;
/* ===== DW 2026-11-20: Resmondo, the home team (lineup as DW gave it; ratings from his sheet) ===== */
const ROSTER_RES={"P": {"name": "Travis Clark", "lefty": false, "range": 77, "arm": 55, "field": 96, "fieldTier": "Elite", "firstStep": 77, "diving": 96, "hands": 96, "throwAcc": 55, "error": 96, "speed": 58, "tiers": {"Range": "Watch List+", "Arm": "A", "Speed": "A+", "First Step": "Watch List+", "Diving": "Elite", "Hands": "Elite", "Throw Accuracy": "A", "Error %": "Elite", "P": "Elite"}}, "1B": {"name": "Kyle Pearson", "lefty": false, "range": 72, "arm": 65, "field": 89, "fieldTier": "Major+", "firstStep": 72, "diving": 89, "hands": 89, "throwAcc": 65, "error": 89, "speed": 55, "tiers": {"Range": "Watch List-", "Arm": "AA", "Speed": "A", "First Step": "Watch List-", "Diving": "Major+", "Hands": "Major+", "Throw Accuracy": "AA", "Error %": "Major+", "1B": "Major+"}}, "LF": {"name": "Bradley Jones", "lefty": false, "range": 80, "arm": 69, "field": 85, "fieldTier": "Major", "firstStep": 80, "diving": 85, "hands": 85, "throwAcc": 69, "error": 85, "speed": 75, "tiers": {"Range": "Watch List+", "Arm": "AA+", "Speed": "Watch List", "First Step": "Watch List+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "AA+", "Error %": "Major", "LF": "Major"}}, "SS": {"name": "Tyler Marshburn", "lefty": false, "range": 86, "arm": 96, "field": 96, "fieldTier": "Elite", "firstStep": 86, "diving": 96, "hands": 96, "throwAcc": 96, "error": 96, "speed": 75, "tiers": {"Range": "Major", "Arm": "Elite", "Speed": "Watch List", "First Step": "Major", "Diving": "Elite", "Hands": "Elite", "Throw Accuracy": "Elite", "Error %": "Elite", "SS": "Elite"}}, "RF": {"name": "Jeremy Yates", "lefty": false, "range": 78, "arm": 75, "field": 85, "fieldTier": "Major", "firstStep": 78, "diving": 85, "hands": 85, "throwAcc": 75, "error": 85, "speed": 72, "tiers": {"Range": "Watch List+", "Arm": "Watch List", "Speed": "Watch List-", "First Step": "Watch List+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Watch List", "Error %": "Major", "RF": "Major"}}, "C": {"name": "Everett Williams", "lefty": false, "range": 60, "arm": 55, "field": 85, "fieldTier": "Major", "firstStep": 60, "diving": 85, "hands": 85, "throwAcc": 55, "error": 85, "speed": 35, "tiers": {"Range": "AA-", "Arm": "A", "Speed": "C", "First Step": "AA-", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "A", "Error %": "Major", "C": "Major"}}, "2B": {"name": "Daniel Cayton", "lefty": false, "range": 77, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 77, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 69, "tiers": {"Range": "Watch List+", "Arm": "Major", "Speed": "AA+", "First Step": "Watch List+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "2B": "Major"}}, "3B": {"name": "Jason Matusik", "lefty": false, "range": 58, "arm": 92, "field": 65, "fieldTier": "AA", "firstStep": 58, "diving": 65, "hands": 65, "throwAcc": 92, "error": 65, "speed": 52, "tiers": {"Range": "A+", "Arm": "Elite-", "Speed": "A-", "First Step": "A+", "Diving": "AA", "Hands": "AA", "Throw Accuracy": "Elite-", "Error %": "AA", "3B": "AA"}}, "CF": {"name": "Cory Briggs", "lefty": false, "range": 85, "arm": 75, "field": 85, "fieldTier": "Major", "firstStep": 85, "diving": 85, "hands": 85, "throwAcc": 75, "error": 85, "speed": 85, "tiers": {"Range": "Major", "Arm": "Watch List", "Speed": "Major", "First Step": "Major", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Watch List", "Error %": "Major", "CF": "Major"}}, "MI": {"name": "Heath Barnes", "lefty": false, "range": 96, "arm": 92, "field": 96, "fieldTier": "Elite", "firstStep": 96, "diving": 96, "hands": 96, "throwAcc": 92, "error": 96, "speed": 96, "tiers": {"Range": "Elite", "Arm": "Elite-", "Speed": "Elite", "First Step": "Elite", "Diving": "Elite", "Hands": "Elite", "Throw Accuracy": "Elite-", "Error %": "Elite", "MI": "Elite"}}, "_batter": {"name": "Travis Clark", "speed": 58, "speedTier": "A+"}, "_pitcher": {"name": "Travis Clark", "control": "Elite", "accuracy": 96, "experience": 96}, "_lineup": [{"name": "Travis Clark", "lefty": false, "speed": 58, "power": 89, "eye": 92, "bat": 98, "pos": "P", "bf": {"GM": 92, "PA": 439, "AB": 384, "H": 264, "1B": 90, "2B": 52, "3B": 6, "HR": 116, "RBI": 286, "R": 282, "BB": 53, "K": 4, "IF 1B": 4, "GR 2B": 0, "GO": 15, "GIDP": 2, "OF FLY OUT": 62, "IF POP OUT": 9, "LINE OUT": 11, "FOUL OUT": 2, "SAC FLY": 2, "FC": 6, "AVG": ".688", "OBP": ".722", "SLG": "1.760", "HR%": "26.4%", "BIP OUTS": 99, "GO%": "17.2%", "OF FLY%": "62.6%", "IF POP%": "9.1%", "LINE%": "11.1%", "y26": {"GM": 25, "PA": 127, "AB": 108, "H": 77, "1B": 32, "2B": 12, "3B": 0, "HR": 33, "RBI": 81, "R": 82, "BB": 19, "K": 3}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Travis", "last": "Clark", "ht": "6' 6\"", "wt": "260", "prv": "Major", "pos1": "Pitcher", "pos2": "Outfield", "no": "8", "tourn": "12", "bats": "R", "throws": "R"}, "conf": {"GM": "57", "OB": "250", "PA": "308", "OBA": ".812", "H": "202", "AB": "260", "AVG": ".777", "1B": "101", "2B": "21", "3B": "0", "HR": "80", "RBI": "194", "R": "215", "BB": "48"}, "abil": {"Power": "Major+", "Line Drive": "Elite", "Gap and Go": "B", "Cut/Backspin": "Elite", "Pull/Push": "Elite", "Hit a Hole": "Elite", "Keep It In": "Elite", "Batter's Eye": "Elite-", "Placement": "Elite", "On Base %": "Elite", "Range": "Elite", "Arm": "A", "Error %": "Elite", "Speed": "A+", "Control": "Elite", "Deception": "Elite", "Experience": "Elite"}, "field": {"P": "Elite", "C": "Elite", "1B": "Major", "2B": "AA", "MI": "A", "SS": "B", "3B": "AA", "LF": "A", "CF": "B", "RF": "A"}, "htIn": 78}, {"name": "Kyle Pearson", "lefty": false, "speed": 55, "power": 96, "eye": 69, "bat": 98, "pos": "1B", "bf": {"GM": 96, "PA": 481, "AB": 411, "H": 315, "1B": 73, "2B": 56, "3B": 10, "HR": 176, "RBI": 390, "R": 341, "BB": 68, "K": 2, "IF 1B": 4, "GR 2B": 0, "GO": 17, "GIDP": 2, "OF FLY OUT": 51, "IF POP OUT": 1, "LINE OUT": 10, "FOUL OUT": 0, "SAC FLY": 2, "FC": 6, "AVG": ".766", "OBP": ".796", "SLG": "2.236", "HR%": "36.6%", "BIP OUTS": 81, "GO%": "23.5%", "OF FLY%": "63.0%", "IF POP%": "1.2%", "LINE%": "12.3%", "y26": {"GM": 26, "PA": 127, "AB": 108, "H": 81, "1B": 18, "2B": 13, "3B": 1, "HR": 49, "RBI": 108, "R": 87, "BB": 19, "K": 2}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Kyle", "last": "Pearson", "ht": "6' 4\"", "wt": "250", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "23", "tourn": "11", "bats": "R", "throws": "R"}, "conf": {"GM": "56", "OB": "247", "PA": "304", "OBA": ".813", "H": "220", "AB": "277", "AVG": ".794", "1B": "92", "2B": "28", "3B": "1", "HR": "99", "RBI": "238", "R": "214", "BB": "27"}, "abil": {"Power": "Elite", "Line Drive": "Elite", "Gap and Go": "A-", "Cut/Backspin": "Elite", "Pull/Push": "Elite", "Hit a Hole": "Elite", "Keep It In": "Elite", "Batter's Eye": "AA+", "Placement": "Elite", "On Base %": "Elite", "Range": "Major+", "Arm": "AA", "Error %": "Major+", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "Major+", "2B": "AA", "MI": "A", "SS": "B", "3B": "AA", "LF": "B", "CF": "B", "RF": "B"}, "htIn": 76}, {"name": "Bradley Jones", "lefty": false, "speed": 75, "power": 79, "eye": 62, "bat": 88, "pos": "LF", "bf": {"GM": 90, "PA": 425, "AB": 393, "H": 289, "1B": 112, "2B": 61, "3B": 11, "HR": 105, "RBI": 276, "R": 284, "BB": 30, "K": 4, "IF 1B": 11, "GR 2B": 0, "GO": 26, "GIDP": 3, "OF FLY OUT": 43, "IF POP OUT": 5, "LINE OUT": 8, "FOUL OUT": 1, "SAC FLY": 2, "FC": 7, "AVG": ".735", "OBP": ".751", "SLG": "1.748", "HR%": "24.7%", "BIP OUTS": 85, "GO%": "34.1%", "OF FLY%": "50.6%", "IF POP%": "5.9%", "LINE%": "9.4%", "y26": {"GM": 20, "PA": 89, "AB": 81, "H": 58, "1B": 28, "2B": 8, "3B": 1, "HR": 21, "RBI": 61, "R": 55, "BB": 7, "K": 0}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Bradley", "last": "Jones", "ht": "6' 0\"", "wt": "235", "prv": "Major", "pos1": "Outfield", "pos2": "Infield", "no": "13", "tourn": "12", "bats": "R", "throws": "R"}, "conf": {"GM": "59", "OB": "248", "PA": "332", "OBA": ".747", "H": "222", "AB": "306", "AVG": ".725", "1B": "102", "2B": "36", "3B": "1", "HR": "83", "RBI": "230", "R": "228", "BB": "26"}, "abil": {"Power": "Watch List+", "Line Drive": "Elite-", "Gap and Go": "A+", "Cut/Backspin": "Watch List+", "Pull/Push": "Elite-", "Hit a Hole": "Elite-", "Keep It In": "Elite-", "Batter's Eye": "AA-", "Placement": "Elite-", "On Base %": "Elite-", "Range": "Major", "Arm": "AA+", "Error %": "Major", "Speed": "Watch List", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "Watch List", "2B": "Major-", "MI": "Watch List", "SS": "AA", "3B": "Watch List", "LF": "Major", "CF": "Major-", "RF": "Major"}, "htIn": 72}, {"name": "Tyler Marshburn", "lefty": false, "speed": 75, "power": 79, "eye": 89, "bat": 77, "pos": "SS", "bf": {"GM": 98, "PA": 467, "AB": 410, "H": 271, "1B": 99, "2B": 61, "3B": 9, "HR": 102, "RBI": 246, "R": 298, "BB": 57, "K": 7, "IF 1B": 5, "GR 2B": 0, "GO": 29, "GIDP": 4, "OF FLY OUT": 69, "IF POP OUT": 3, "LINE OUT": 8, "FOUL OUT": 5, "SAC FLY": 0, "FC": 9, "AVG": ".661", "OBP": ".702", "SLG": "1.600", "HR%": "21.8%", "BIP OUTS": 113, "GO%": "29.2%", "OF FLY%": "61.1%", "IF POP%": "2.7%", "LINE%": "7.1%", "y26": {"GM": 27, "PA": 133, "AB": 122, "H": 69, "1B": 26, "2B": 14, "3B": 3, "HR": 26, "RBI": 57, "R": 69, "BB": 11, "K": 4}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Tyler", "last": "Marshburn", "ht": "6' 1\"", "wt": "225", "prv": "Major", "pos1": "Outfield", "pos2": "Infield", "no": "10", "tourn": "12", "bats": "R", "throws": "R"}, "conf": {"GM": "64", "OB": "258", "PA": "355", "OBA": ".727", "H": "210", "AB": "307", "AVG": ".684", "1B": "83", "2B": "36", "3B": "8", "HR": "83", "RBI": "213", "R": "218", "BB": "48"}, "abil": {"Power": "Watch List+", "Line Drive": "Watch List", "Gap and Go": "Watch List-", "Cut/Backspin": "Major", "Pull/Push": "Watch List", "Hit a Hole": "Watch List", "Keep It In": "Watch List", "Batter's Eye": "Major+", "Placement": "Watch List", "On Base %": "Watch List", "Range": "Elite", "Arm": "Elite", "Error %": "Elite", "Speed": "Watch List", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "Major", "2B": "Elite", "MI": "Elite", "SS": "Elite", "3B": "Elite", "LF": "Major+", "CF": "Major", "RF": "Major+"}, "htIn": 73}, {"name": "Jeremy Yates", "lefty": true, "speed": 72, "power": 82, "eye": 48, "bat": 71, "pos": "RF", "bf": {"GM": 79, "PA": 355, "AB": 334, "H": 226, "1B": 62, "2B": 42, "3B": 9, "HR": 113, "RBI": 234, "R": 221, "BB": 18, "K": 4, "IF 1B": 6, "GR 2B": 0, "GO": 25, "GIDP": 0, "OF FLY OUT": 57, "IF POP OUT": 7, "LINE OUT": 6, "FOUL OUT": 1, "SAC FLY": 3, "FC": 5, "AVG": ".677", "OBP": ".687", "SLG": "1.871", "HR%": "31.8%", "BIP OUTS": 95, "GO%": "26.3%", "OF FLY%": "60.0%", "IF POP%": "7.4%", "LINE%": "6.3%", "y26": {"GM": 23, "PA": 93, "AB": 83, "H": 49, "1B": 10, "2B": 10, "3B": 2, "HR": 27, "RBI": 55, "R": 55, "BB": 10, "K": 3}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Jeremy", "last": "Yates", "ht": "6' 3\"", "wt": "240", "prv": "Major", "pos1": "Outfield", "pos2": "Infield", "no": "30", "tourn": "12", "bats": "L", "throws": "R"}, "conf": {"GM": "51", "OB": "172", "PA": "248", "OBA": ".694", "H": "158", "AB": "234", "AVG": ".675", "1B": "59", "2B": "29", "3B": "5", "HR": "65", "RBI": "170", "R": "159", "BB": "14"}, "abil": {"Power": "Major-", "Line Drive": "Watch List-", "Gap and Go": "Watch List-", "Cut/Backspin": "Elite-", "Pull/Push": "Watch List-", "Hit a Hole": "Watch List-", "Keep It In": "Watch List-", "Batter's Eye": "B+", "Placement": "Watch List-", "On Base %": "Watch List-", "Range": "Major", "Arm": "Watch List", "Error %": "Major", "Speed": "Watch List-", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "AA", "2B": "B", "MI": "B", "SS": "B", "3B": "B", "LF": "Major", "CF": "Watch List", "RF": "Major"}, "htIn": 75}, {"name": "Everett Williams", "lefty": true, "speed": 35, "power": 92, "eye": 52, "bat": 85, "pos": "C", "bf": {"GM": 72, "PA": 299, "AB": 257, "H": 181, "1B": 68, "2B": 28, "3B": 3, "HR": 82, "RBI": 192, "R": 192, "BB": 39, "K": 1, "IF 1B": 10, "GR 2B": 0, "GO": 20, "GIDP": 0, "OF FLY OUT": 33, "IF POP OUT": 5, "LINE OUT": 4, "FOUL OUT": 2, "SAC FLY": 3, "FC": 8, "AVG": ".704", "OBP": ".736", "SLG": "1.794", "HR%": "27.4%", "BIP OUTS": 62, "GO%": "32.3%", "OF FLY%": "53.2%", "IF POP%": "8.1%", "LINE%": "6.5%", "y26": {"GM": 22, "PA": 98, "AB": 87, "H": 63, "1B": 26, "2B": 10, "3B": 0, "HR": 27, "RBI": 61, "R": 64, "BB": 10, "K": 1}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Everett", "last": "Williams", "ht": "5' 10\"", "wt": "250", "prv": "Major", "pos1": "Outfield", "pos2": "Utility", "no": "36", "tourn": "12", "bats": "L", "throws": "R"}, "conf": {"GM": "48", "OB": "181", "PA": "240", "OBA": ".754", "H": "166", "AB": "225", "AVG": ".738", "1B": "65", "2B": "22", "3B": "1", "HR": "78", "RBI": "184", "R": "168", "BB": "15"}, "abil": {"Power": "Elite-", "Line Drive": "Major", "Gap and Go": "A-", "Cut/Backspin": "Elite-", "Pull/Push": "Major", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "A-", "Placement": "Major", "On Base %": "Major", "Range": "Major", "Arm": "A", "Error %": "Major", "Speed": "C", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "AA", "2B": "AA", "MI": "B", "SS": "C", "3B": "B", "LF": "A", "CF": "A+", "RF": "Watch List-"}, "htIn": 70}, {"name": "Daniel Cayton", "lefty": false, "speed": 69, "power": 89, "eye": 55, "bat": 87, "pos": "2B", "bf": {"GM": 64, "PA": 286, "AB": 261, "H": 169, "1B": 53, "2B": 40, "3B": 9, "HR": 67, "RBI": 159, "R": 144, "BB": 22, "K": 6, "IF 1B": 4, "GR 2B": 1, "GO": 12, "GIDP": 2, "OF FLY OUT": 44, "IF POP OUT": 15, "LINE OUT": 6, "FOUL OUT": 4, "SAC FLY": 3, "FC": 3, "AVG": ".648", "OBP": ".668", "SLG": "1.640", "HR%": "23.4%", "BIP OUTS": 79, "GO%": "17.7%", "OF FLY%": "55.7%", "IF POP%": "19.0%", "LINE%": "7.6%", "y26": {"GM": 21, "PA": 96, "AB": 88, "H": 59, "1B": 19, "2B": 19, "3B": 1, "HR": 20, "RBI": 57, "R": 48, "BB": 7, "K": 4}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Daniel", "last": "Cayton", "ht": "6' 0\"", "wt": "210", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "23", "tourn": "12", "bats": "R", "throws": "R"}, "conf": {"GM": "56", "OB": "213", "PA": "283", "OBA": ".753", "H": "195", "AB": "265", "AVG": ".736", "1B": "79", "2B": "31", "3B": "3", "HR": "82", "RBI": "197", "R": "181", "BB": "18"}, "abil": {"Power": "Major+", "Line Drive": "Major+", "Gap and Go": "AA-", "Cut/Backspin": "Major", "Pull/Push": "Major+", "Hit a Hole": "Major+", "Keep It In": "Major+", "Batter's Eye": "A", "Placement": "Major+", "On Base %": "Major+", "Range": "Major", "Arm": "Major", "Error %": "Major", "Speed": "AA+", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "A", "2B": "Major", "MI": "Major", "SS": "Major-", "3B": "Watch List+", "LF": "AA", "CF": "A", "RF": "AA"}, "htIn": 72}, {"name": "Jason Matusik", "lefty": false, "speed": 52, "power": 75, "eye": 69, "bat": 77, "pos": "3B", "bf": {"GM": 70, "PA": 303, "AB": 269, "H": 176, "1B": 66, "2B": 34, "3B": 5, "HR": 71, "RBI": 174, "R": 183, "BB": 34, "K": 4, "IF 1B": 1, "GR 2B": 0, "GO": 17, "GIDP": 2, "OF FLY OUT": 48, "IF POP OUT": 5, "LINE OUT": 3, "FOUL OUT": 2, "SAC FLY": 0, "FC": 8, "AVG": ".654", "OBP": ".693", "SLG": "1.610", "HR%": "23.4%", "BIP OUTS": 75, "GO%": "25.3%", "OF FLY%": "64.0%", "IF POP%": "6.7%", "LINE%": "4.0%", "y26": {"GM": 20, "PA": 88, "AB": 73, "H": 43, "1B": 17, "2B": 12, "3B": 0, "HR": 14, "RBI": 37, "R": 48, "BB": 15, "K": 2}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Jason", "last": "Matusik", "ht": "6' 4\"", "wt": "235", "prv": "Major", "pos1": "Infield", "pos2": "Outfield", "no": "2", "tourn": "12", "bats": "R", "throws": "R"}, "conf": {"GM": "54", "OB": "182", "PA": "257", "OBA": ".708", "H": "160", "AB": "235", "AVG": ".681", "1B": "69", "2B": "32", "3B": "1", "HR": "58", "RBI": "148", "R": "158", "BB": "22"}, "abil": {"Power": "Watch List", "Line Drive": "Watch List+", "Gap and Go": "AA+", "Cut/Backspin": "Major-", "Pull/Push": "Watch List+", "Hit a Hole": "Watch List+", "Keep It In": "Watch List+", "Batter's Eye": "AA+", "Placement": "Watch List+", "On Base %": "Watch List+", "Range": "AA", "Arm": "Elite-", "Error %": "AA", "Speed": "A-", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "AA", "2B": "AA", "MI": "A", "SS": "B", "3B": "AA", "LF": "Major", "CF": "AA", "RF": "Watch List"}, "htIn": 76}, {"name": "Cory Briggs", "lefty": false, "speed": 85, "power": 85, "eye": 92, "bat": 76, "pos": "CF", "bf": {"GM": 75, "PA": 307, "AB": 247, "H": 136, "1B": 52, "2B": 28, "3B": 9, "HR": 47, "RBI": 145, "R": 148, "BB": 55, "K": 1, "IF 1B": 5, "GR 2B": 0, "GO": 16, "GIDP": 2, "OF FLY OUT": 69, "IF POP OUT": 6, "LINE OUT": 8, "FOUL OUT": 1, "SAC FLY": 5, "FC": 2, "AVG": ".551", "OBP": ".622", "SLG": "1.308", "HR%": "15.3%", "BIP OUTS": 101, "GO%": "17.8%", "OF FLY%": "68.3%", "IF POP%": "5.9%", "LINE%": "7.9%", "y26": {"GM": 27, "PA": 113, "AB": 93, "H": 49, "1B": 19, "2B": 11, "3B": 3, "HR": 16, "RBI": 56, "R": 54, "BB": 19, "K": 1}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Cory", "last": "Briggs", "ht": "5' 11\"", "wt": "195", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "6", "tourn": "12", "bats": "R", "throws": "R"}, "conf": {"GM": "59", "OB": "204", "PA": "278", "OBA": ".734", "H": "159", "AB": "233", "AVG": ".682", "1B": "58", "2B": "27", "3B": "4", "HR": "70", "RBI": "170", "R": "177", "BB": "45"}, "abil": {"Power": "Major", "Line Drive": "Watch List-", "Gap and Go": "AA", "Cut/Backspin": "Major+", "Pull/Push": "Watch List-", "Hit a Hole": "Watch List-", "Keep It In": "Watch List-", "Batter's Eye": "Elite-", "Placement": "Watch List-", "On Base %": "Watch List-", "Range": "Major", "Arm": "Watch List", "Error %": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "A", "2B": "Major", "MI": "Watch List", "SS": "Watch List-", "3B": "Major-", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 71}, {"name": "Phil Matte", "lefty": false, "speed": 45, "power": 96, "eye": 58, "bat": 75, "pos": "EH", "bf": {"GM": 71, "PA": 313, "AB": 278, "H": 196, "1B": 64, "2B": 35, "3B": 6, "HR": 91, "RBI": 224, "R": 192, "BB": 33, "K": 3, "IF 1B": 2, "GR 2B": 0, "GO": 18, "GIDP": 0, "OF FLY OUT": 41, "IF POP OUT": 5, "LINE OUT": 4, "FOUL OUT": 0, "SAC FLY": 2, "FC": 5, "AVG": ".705", "OBP": ".732", "SLG": "1.856", "HR%": "29.1%", "BIP OUTS": 68, "GO%": "26.5%", "OF FLY%": "60.3%", "IF POP%": "7.4%", "LINE%": "5.9%", "y26": {"GM": 11, "PA": 53, "AB": 46, "H": 35, "1B": 7, "2B": 2, "3B": 0, "HR": 26, "RBI": 46, "R": 42, "BB": 7, "K": 0}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Phil", "last": "Matte", "ht": "6' 1", "wt": "230", "prv": "Major", "pos1": "Outfield", "pos2": "Utility", "no": "3", "tourn": "6", "bats": "R", "throws": "R"}, "conf": {"GM": "25", "OB": "82", "PA": "112", "OBA": ".732", "H": "74", "AB": "104", "AVG": ".712", "1B": "28", "2B": "8", "3B": "0", "HR": "38", "RBI": "90", "R": "73", "BB": "8"}, "abil": {"Power": "Elite", "Line Drive": "AA+", "Gap and Go": "B-", "Cut/Backspin": "Major+", "Pull/Push": "AA+", "Hit a Hole": "AA+", "Keep It In": "AA+", "Batter's Eye": "A+", "Placement": "AA+", "On Base %": "AA+", "Range": "Major", "Arm": "A", "Error %": "Major", "Speed": "B", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "AA", "2B": "A", "MI": "A", "SS": "A", "3B": "AA", "LF": "A", "CF": "B", "RF": "A"}, "htIn": 73}, {"name": "Heath Barnes", "lefty": false, "speed": 96, "power": 62, "eye": 65, "bat": 77, "pos": "MI", "bf": {"GM": 89, "PA": 368, "AB": 327, "H": 203, "1B": 57, "2B": 60, "3B": 19, "HR": 67, "RBI": 177, "R": 212, "BB": 41, "K": 6, "IF 1B": 6, "GR 2B": 0, "GO": 17, "GIDP": 1, "OF FLY OUT": 70, "IF POP OUT": 8, "LINE OUT": 7, "FOUL OUT": 1, "SAC FLY": 0, "FC": 10, "AVG": ".621", "OBP": ".663", "SLG": "1.535", "HR%": "18.2%", "BIP OUTS": 103, "GO%": "17.5%", "OF FLY%": "68.0%", "IF POP%": "7.8%", "LINE%": "6.8%", "y26": {"GM": 26, "PA": 107, "AB": 96, "H": 61, "1B": 16, "2B": 21, "3B": 7, "HR": 17, "RBI": 46, "R": 64, "BB": 11, "K": 3}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Heath", "last": "Barnes", "ht": "6' 0\"", "wt": "180", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "51", "tourn": "12", "bats": "R", "throws": "R"}, "conf": {"GM": "63", "OB": "206", "PA": "295", "OBA": ".698", "H": "182", "AB": "271", "AVG": ".672", "1B": "60", "2B": "60", "3B": "6", "HR": "56", "RBI": "158", "R": "185", "BB": "24"}, "abil": {"Power": "AA-", "Line Drive": "Major-", "Gap and Go": "Elite", "Cut/Backspin": "Watch List+", "Pull/Push": "Major-", "Hit a Hole": "Major-", "Keep It In": "Major-", "Batter's Eye": "AA", "Placement": "Major-", "On Base %": "Major-", "Range": "Elite", "Arm": "Elite-", "Error %": "Elite", "Speed": "Elite", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "A", "2B": "Elite+", "MI": "Elite", "SS": "Elite-", "3B": "Major-", "LF": "AA", "CF": "AA-", "RF": "AA"}, "htIn": 72}]};
const T4={"Juno Athletics":{"P":{"name": "Mason Farmer", "lefty": false, "range": 84, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 84, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 82, "tiers": {"Range": "Major", "Arm": "Major", "Speed": "Major-", "First Step": "Major", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "P": "Major"}},"C":{"name": "Filip Cabell-Washington", "lefty": false, "range": 70, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 70, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 55, "tiers": {"Range": "AA+", "Arm": "Major", "Speed": "A", "First Step": "AA+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "C": "Major"}},"1B":{"name": "Don Walsh", "lefty": false, "range": 70, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 70, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 55, "tiers": {"Range": "AA+", "Arm": "Major", "Speed": "A", "First Step": "AA+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "1B": "Major"}},"2B":{"name": "Matthew Valencia", "lefty": false, "range": 70, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 70, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 55, "tiers": {"Range": "AA+", "Arm": "Major", "Speed": "A", "First Step": "AA+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "2B": "Major"}},"MI":{"name": "Johnathon Williams", "lefty": false, "range": 65, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 65, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 45, "tiers": {"Range": "AA", "Arm": "Major", "Speed": "B", "First Step": "AA", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "MI": "Major"}},"SS":{"name": "Daniel Herren", "lefty": false, "range": 75, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 75, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 65, "tiers": {"Range": "Watch List", "Arm": "Major", "Speed": "AA", "First Step": "Watch List", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "SS": "Major"}},"3B":{"name": "Greg Connell", "lefty": false, "range": 75, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 75, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 65, "tiers": {"Range": "Watch List", "Arm": "Major", "Speed": "AA", "First Step": "Watch List", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "3B": "Major"}},"LF":{"name": "Buddy Wolf", "lefty": false, "range": 72, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 72, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 58, "tiers": {"Range": "Watch List-", "Arm": "Major", "Speed": "A+", "First Step": "Watch List-", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "LF": "Major"}},"CF":{"name": "Henry Campbell", "lefty": false, "range": 87, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 87, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 89, "tiers": {"Range": "Major+", "Arm": "Major", "Speed": "Major+", "First Step": "Major+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "CF": "Major"}},"RF":{"name": "William Scott", "lefty": false, "range": 75, "arm": 85, "field": 85, "fieldTier": "Major", "firstStep": 75, "diving": 85, "hands": 85, "throwAcc": 85, "error": 85, "speed": 65, "tiers": {"Range": "Watch List", "Arm": "Major", "Speed": "AA", "First Step": "Watch List", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Major", "Error %": "Major", "RF": "Major"}},"_pitcher":{"name": "Mason Farmer", "control": "D", "accuracy": 25, "experience": 25},"_lineup":[{"name": "Mason Farmer", "lefty": false, "speed": 82, "power": 89, "eye": 58, "bat": 88, "pos": "P", "bf": {"GM": 49, "PA": 173, "AB": 160, "H": 91, "1B": 23, "2B": 22, "3B": 7, "HR": 39, "RBI": 88, "R": 83, "BB": 13, "K": 3, "IF 1B": 2, "GR 2B": 0, "GO": 9, "GIDP": 0, "OF FLY OUT": 40, "IF POP OUT": 6, "LINE OUT": 4, "FOUL OUT": 0, "SAC FLY": 0, "FC": 3, "AVG": ".569", "OBP": ".601", "SLG": "1.525", "HR%": "22.5%", "BIP OUTS": 59, "GO%": "15.3%", "OF FLY%": "67.8%", "IF POP%": "10.2%", "LINE%": "6.8%", "y26": {"GM": 11, "PA": 39, "AB": 35, "H": 20, "1B": 4, "2B": 3, "3B": 0, "HR": 13, "RBI": 27, "R": 18, "BB": 4, "K": 0}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Mason", "last": "Farmer", "ht": "5' 10\"", "wt": "185", "prv": "Major", "pos1": "Pitcher", "pos2": "Utility", "no": "00", "tourn": "10", "htGuess": false, "bats": "L", "throws": "R"}, "conf": {"GM": "55", "OB": "189", "PA": "250", "OBA": ".756", "H": "171", "AB": "232", "AVG": ".737", "1B": "58", "2B": "37", "3B": "4", "HR": "72", "RBI": "179", "R": "159", "BB": "18"}, "abil": {"Power": "Major+", "Line Drive": "Major+", "Gap and Go": "Major", "Cut/Backspin": "Watch List+", "Pull/Push": "Major+", "Hit a Hole": "Major+", "Keep It In": "Major+", "Batter's Eye": "A+", "Placement": "Major+", "On Base %": "Major+", "Arm": "Major", "Speed": "Major-", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 70},{"name": "Johnathon Williams", "lefty": false, "speed": 45, "power": 92, "eye": 92, "bat": 86, "pos": "MI", "bf": {"GM": 55, "PA": 237, "AB": 192, "H": 115, "1B": 32, "2B": 32, "3B": 2, "HR": 49, "RBI": 126, "R": 123, "BB": 40, "K": 3, "IF 1B": 0, "GR 2B": 0, "GO": 11, "GIDP": 2, "OF FLY OUT": 43, "IF POP OUT": 6, "LINE OUT": 7, "FOUL OUT": 2, "SAC FLY": 3, "FC": 1, "AVG": ".599", "OBP": ".654", "SLG": "1.552", "HR%": "20.7%", "BIP OUTS": 69, "GO%": "18.8%", "OF FLY%": "62.3%", "IF POP%": "8.7%", "LINE%": "10.1%", "y26": {"GM": 11, "PA": 42, "AB": 35, "H": 20, "1B": 7, "2B": 5, "3B": 0, "HR": 8, "RBI": 21, "R": 23, "BB": 7, "K": 0}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Johnathon", "last": "Williams", "ht": "6' 5\"", "wt": "275", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "07", "tourn": "10", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "49", "OB": "175", "PA": "226", "OBA": ".774", "H": "138", "AB": "189", "AVG": ".730", "1B": "39", "2B": "30", "3B": "3", "HR": "66", "RBI": "142", "R": "157", "BB": "37"}, "abil": {"Power": "Elite-", "Line Drive": "Major-", "Gap and Go": "Major", "Cut/Backspin": "Elite-", "Pull/Push": "Major-", "Hit a Hole": "Major-", "Keep It In": "Major-", "Batter's Eye": "Elite-", "Placement": "Major-", "On Base %": "Major-", "Arm": "Major", "Speed": "B", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "D", "CF": "D", "RF": "D"}, "htIn": 77},{"name": "Daniel Herren", "lefty": false, "speed": 65, "power": 85, "eye": 92, "bat": 89, "pos": "SS", "bf": {"GM": 29, "PA": 126, "AB": 105, "H": 61, "1B": 27, "2B": 11, "3B": 6, "HR": 17, "RBI": 53, "R": 72, "BB": 18, "K": 5, "IF 1B": 1, "GR 2B": 0, "GO": 6, "GIDP": 3, "OF FLY OUT": 25, "IF POP OUT": 0, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 3, "FC": 2, "AVG": ".581", "OBP": ".627", "SLG": "1.286", "HR%": "13.5%", "BIP OUTS": 36, "GO%": "25.0%", "OF FLY%": "69.4%", "IF POP%": "0.0%", "LINE%": "5.6%", "y26": {"GM": 7, "PA": 21, "AB": 20, "H": 8, "1B": 5, "2B": 2, "3B": 0, "HR": 1, "RBI": 6, "R": 7, "BB": 0, "K": 0}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Daniel", "last": "Herren", "ht": "6' 0\"", "wt": "215", "prv": "Major", "pos1": "Infield", "pos2": "", "no": "23", "tourn": "8", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "41", "OB": "156", "PA": "203", "OBA": ".768", "H": "125", "AB": "172", "AVG": ".727", "1B": "46", "2B": "26", "3B": "3", "HR": "50", "RBI": "104", "R": "139", "BB": "31"}, "abil": {"Power": "Major", "Line Drive": "Major+", "Gap and Go": "Major-", "Cut/Backspin": "Watch List+", "Pull/Push": "Major+", "Hit a Hole": "Major+", "Keep It In": "Major+", "Batter's Eye": "Elite-", "Placement": "Major+", "On Base %": "Major+", "Arm": "Major", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 72},{"name": "Henry Campbell", "lefty": true, "speed": 89, "power": 92, "eye": 45, "bat": 84, "pos": "CF", "bf": {"GM": 20, "PA": 80, "AB": 74, "H": 44, "1B": 18, "2B": 12, "3B": 4, "HR": 10, "RBI": 38, "R": 35, "BB": 5, "K": 1, "IF 1B": 2, "GR 2B": 0, "GO": 6, "GIDP": 0, "OF FLY OUT": 8, "IF POP OUT": 2, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 1, "FC": 5, "AVG": ".595", "OBP": ".613", "SLG": "1.270", "HR%": "12.5%", "BIP OUTS": 19, "GO%": "31.6%", "OF FLY%": "42.1%", "IF POP%": "10.5%", "LINE%": "15.8%", "y26": {"GM": 13, "PA": 53, "AB": 49, "H": 28, "1B": 11, "2B": 6, "3B": 3, "HR": 8, "RBI": 27, "R": 21, "BB": 3, "K": 1}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Henry", "last": "Campbell", "ht": "6' 4\"", "wt": "195", "prv": "Major", "pos1": "Outfield", "pos2": "Outfield", "no": "4", "tourn": "3", "htGuess": false, "bats": "L", "throws": "R"}, "conf": {"GM": "15", "OB": "47", "PA": "63", "OBA": ".746", "H": "44", "AB": "60", "AVG": ".733", "1B": "11", "2B": "11", "3B": "2", "HR": "20", "RBI": "54", "R": "44", "BB": "3"}, "abil": {"Power": "Elite-", "Line Drive": "Major", "Gap and Go": "Elite-", "Cut/Backspin": "Watch List-", "Pull/Push": "Major", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "B", "Placement": "Major", "On Base %": "Major", "Arm": "Major", "Speed": "Major+", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "D", "2B": "D", "MI": "D", "SS": "D", "3B": "D", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 76},{"name": "Buddy Wolf", "lefty": true, "speed": 58, "power": 99, "eye": 72, "bat": 79, "pos": "LF", "bf": {"GM": 50, "PA": 177, "AB": 153, "H": 88, "1B": 30, "2B": 9, "3B": 5, "HR": 44, "RBI": 98, "R": 92, "BB": 21, "K": 5, "IF 1B": 0, "GR 2B": 0, "GO": 10, "GIDP": 0, "OF FLY OUT": 31, "IF POP OUT": 8, "LINE OUT": 0, "FOUL OUT": 1, "SAC FLY": 3, "FC": 6, "AVG": ".575", "OBP": ".616", "SLG": "1.562", "HR%": "24.9%", "BIP OUTS": 49, "GO%": "20.4%", "OF FLY%": "63.3%", "IF POP%": "16.3%", "LINE%": "0.0%", "y26": {"GM": 9, "PA": 29, "AB": 24, "H": 13, "1B": 4, "2B": 3, "3B": 0, "HR": 6, "RBI": 16, "R": 14, "BB": 3, "K": 1}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Buddy", "last": "Wolf", "ht": "6' 4\"", "wt": "240", "prv": "Major", "pos1": "Outfield", "pos2": "Outfield", "no": "94", "tourn": "10", "htGuess": false, "bats": "L", "throws": "L"}, "conf": {"GM": "47", "OB": "172", "PA": "229", "OBA": ".751", "H": "150", "AB": "207", "AVG": ".725", "1B": "42", "2B": "26", "3B": "1", "HR": "81", "RBI": "186", "R": "149", "BB": "22"}, "abil": {"Power": "Elite+", "Line Drive": "Watch List-", "Gap and Go": "AA", "Cut/Backspin": "Elite", "Pull/Push": "Watch List-", "Hit a Hole": "Watch List-", "Keep It In": "Watch List-", "Batter's Eye": "Watch List-", "Placement": "Watch List-", "On Base %": "Watch List-", "Arm": "Major", "Speed": "A+", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "D", "2B": "D", "MI": "D", "SS": "D", "3B": "D", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 76},{"name": "Filip Cabell-Washington", "lefty": false, "speed": 55, "power": 75, "eye": 89, "bat": 90, "pos": "C", "bf": {"GM": 33, "PA": 139, "AB": 115, "H": 62, "1B": 25, "2B": 20, "3B": 1, "HR": 16, "RBI": 54, "R": 66, "BB": 24, "K": 3, "IF 1B": 4, "GR 2B": 0, "GO": 7, "GIDP": 0, "OF FLY OUT": 35, "IF POP OUT": 2, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 0, "FC": 1, "AVG": ".539", "OBP": ".619", "SLG": "1.148", "HR%": "11.5%", "BIP OUTS": 47, "GO%": "14.9%", "OF FLY%": "74.5%", "IF POP%": "4.3%", "LINE%": "6.4%", "y26": {"GM": 11, "PA": 40, "AB": 37, "H": 17, "1B": 8, "2B": 7, "3B": 0, "HR": 2, "RBI": 9, "R": 14, "BB": 3, "K": 2}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Filip", "last": "Cabell-Washington", "ht": "6' 2\"", "wt": "240", "prv": "Major", "pos1": "Infield", "pos2": "Utility", "no": "27", "tourn": "10", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "56", "OB": "205", "PA": "269", "OBA": ".762", "H": "166", "AB": "230", "AVG": ".722", "1B": "78", "2B": "29", "3B": "1", "HR": "58", "RBI": "145", "R": "176", "BB": "39"}, "abil": {"Power": "Watch List", "Line Drive": "Elite-", "Gap and Go": "AA", "Cut/Backspin": "Major", "Pull/Push": "Elite-", "Hit a Hole": "Elite-", "Keep It In": "Elite-", "Batter's Eye": "Major+", "Placement": "Elite-", "On Base %": "Elite-", "Arm": "Major", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 74},{"name": "Don Walsh", "lefty": true, "speed": 55, "power": 96, "eye": 42, "bat": 76, "pos": "1B", "bf": {"GM": 42, "PA": 173, "AB": 166, "H": 108, "1B": 35, "2B": 16, "3B": 7, "HR": 50, "RBI": 124, "R": 101, "BB": 7, "K": 0, "IF 1B": 2, "GR 2B": 0, "GO": 19, "GIDP": 2, "OF FLY OUT": 17, "IF POP OUT": 3, "LINE OUT": 4, "FOUL OUT": 1, "SAC FLY": 0, "FC": 5, "AVG": ".651", "OBP": ".665", "SLG": "1.735", "HR%": "28.9%", "BIP OUTS": 45, "GO%": "46.7%", "OF FLY%": "37.8%", "IF POP%": "6.7%", "LINE%": "8.9%", "y26": {"GM": 7, "PA": 29, "AB": 26, "H": 14, "1B": 4, "2B": 4, "3B": 1, "HR": 5, "RBI": 12, "R": 16, "BB": 3, "K": 0}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Don", "last": "Walsh", "ht": "6' 4\"", "wt": "255", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "99", "tourn": "6", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "30", "OB": "104", "PA": "142", "OBA": ".732", "H": "99", "AB": "137", "AVG": ".723", "1B": "25", "2B": "18", "3B": "4", "HR": "52", "RBI": "109", "R": "94", "BB": "5"}, "abil": {"Power": "Elite", "Line Drive": "Watch List-", "Gap and Go": "Watch List+", "Cut/Backspin": "Watch List", "Pull/Push": "Watch List-", "Hit a Hole": "Watch List-", "Keep It In": "Watch List-", "Batter's Eye": "B-", "Placement": "Watch List-", "On Base %": "Watch List-", "Arm": "Major", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "D", "CF": "D", "RF": "D"}, "htIn": 76},{"name": "Greg Connell", "lefty": false, "speed": 65, "power": 92, "eye": 45, "bat": 76, "pos": "3B", "bf": {"GM": 75, "PA": 343, "AB": 326, "H": 196, "1B": 74, "2B": 37, "3B": 1, "HR": 84, "RBI": 201, "R": 180, "BB": 17, "K": 2, "IF 1B": 3, "GR 2B": 0, "GO": 29, "GIDP": 4, "OF FLY OUT": 65, "IF POP OUT": 5, "LINE OUT": 10, "FOUL OUT": 3, "SAC FLY": 0, "FC": 8, "AVG": ".601", "OBP": ".621", "SLG": "1.494", "HR%": "24.5%", "BIP OUTS": 113, "GO%": "29.2%", "OF FLY%": "57.5%", "IF POP%": "4.4%", "LINE%": "8.8%", "y26": {"GM": 12, "PA": 48, "AB": 46, "H": 25, "1B": 10, "2B": 5, "3B": 0, "HR": 10, "RBI": 25, "R": 20, "BB": 2, "K": 1}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Greg", "last": "Connell", "ht": "6' 1\"", "wt": "220", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "14", "tourn": "10", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "53", "OB": "199", "PA": "276", "OBA": ".721", "H": "187", "AB": "264", "AVG": ".708", "1B": "67", "2B": "31", "3B": "3", "HR": "86", "RBI": "180", "R": "178", "BB": "12"}, "abil": {"Power": "Elite-", "Line Drive": "Watch List", "Gap and Go": "AA-", "Cut/Backspin": "Elite", "Pull/Push": "Watch List", "Hit a Hole": "Watch List", "Keep It In": "Watch List", "Batter's Eye": "B", "Placement": "Watch List", "On Base %": "Watch List", "Arm": "Major", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "D", "CF": "D", "RF": "D"}, "htIn": 73},{"name": "William Scott", "lefty": false, "speed": 65, "power": 85, "eye": 85, "bat": 74, "pos": "RF", "bf": {"GM": 28, "PA": 100, "AB": 88, "H": 48, "1B": 20, "2B": 10, "3B": 3, "HR": 15, "RBI": 51, "R": 41, "BB": 12, "K": 1, "IF 1B": 1, "GR 2B": 0, "GO": 9, "GIDP": 0, "OF FLY OUT": 24, "IF POP OUT": 0, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 0, "FC": 4, "AVG": ".545", "OBP": ".600", "SLG": "1.239", "HR%": "15.0%", "BIP OUTS": 36, "GO%": "25.0%", "OF FLY%": "66.7%", "IF POP%": "0.0%", "LINE%": "8.3%", "y26": {"GM": 0, "PA": 0, "AB": 0, "H": 0, "1B": 0, "2B": 0, "3B": 0, "HR": 0, "RBI": 0, "R": 0, "BB": 0, "K": 0}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "William", "last": "Scott", "ht": "6' 3\"", "wt": "220", "prv": "Major", "pos1": "Outfield", "pos2": "Outfield", "no": "09", "tourn": "1", "htGuess": false, "bats": "L", "throws": "R"}, "conf": {"GM": "1", "OB": "0", "PA": "0", "OBA": "", "H": "0", "AB": "0", "AVG": "", "1B": "0", "2B": "0", "3B": "0", "HR": "0", "RBI": "0", "R": "0", "BB": "0"}, "abil": {"Power": "Major", "Line Drive": "Major", "Gap and Go": "Major", "Cut/Backspin": "Major", "Pull/Push": "Major", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "Major", "Placement": "Major", "On Base %": "Major", "Arm": "Major", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "D", "2B": "D", "MI": "D", "SS": "D", "3B": "D", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 75},{"name": "Matthew Valencia", "lefty": true, "speed": 55, "power": 72, "eye": 69, "bat": 81, "pos": "2B", "bf": {"GM": 32, "PA": 118, "AB": 110, "H": 67, "1B": 24, "2B": 14, "3B": 4, "HR": 25, "RBI": 78, "R": 59, "BB": 8, "K": 2, "IF 1B": 0, "GR 2B": 0, "GO": 10, "GIDP": 1, "OF FLY OUT": 27, "IF POP OUT": 1, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 0, "FC": 0, "AVG": ".609", "OBP": ".636", "SLG": "1.491", "HR%": "21.2%", "BIP OUTS": 42, "GO%": "26.2%", "OF FLY%": "64.3%", "IF POP%": "2.4%", "LINE%": "7.1%", "y26": {"GM": 10, "PA": 28, "AB": 27, "H": 13, "1B": 4, "2B": 6, "3B": 0, "HR": 3, "RBI": 9, "R": 12, "BB": 1, "K": 2}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Matthew", "last": "Valencia", "ht": "6' 0\"", "wt": "225", "prv": "Major", "pos1": "Infield", "pos2": "Outfield", "no": "15", "tourn": "10", "htGuess": false, "bats": "L", "throws": "L"}, "conf": {"GM": "57", "OB": "166", "PA": "231", "OBA": ".719", "H": "145", "AB": "210", "AVG": ".690", "1B": "57", "2B": "35", "3B": "2", "HR": "51", "RBI": "131", "R": "141", "BB": "21"}, "abil": {"Power": "Watch List-", "Line Drive": "Major", "Gap and Go": "Major", "Cut/Backspin": "AA-", "Pull/Push": "Major", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "AA+", "Placement": "Major", "On Base %": "Major", "Arm": "Major", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 72},{"name": "William Harris", "lefty": false, "speed": 89, "power": 89, "eye": 52, "bat": 63, "pos": "EH", "bf": {"GM": 43, "PA": 166, "AB": 153, "H": 94, "1B": 30, "2B": 17, "3B": 11, "HR": 36, "RBI": 103, "R": 86, "BB": 9, "K": 1, "IF 1B": 0, "GR 2B": 0, "GO": 15, "GIDP": 0, "OF FLY OUT": 33, "IF POP OUT": 3, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 4, "FC": 3, "AVG": ".614", "OBP": ".620", "SLG": "1.575", "HR%": "21.7%", "BIP OUTS": 53, "GO%": "28.3%", "OF FLY%": "62.3%", "IF POP%": "5.7%", "LINE%": "3.8%", "y26": {"GM": 12, "PA": 40, "AB": 37, "H": 23, "1B": 6, "2B": 3, "3B": 2, "HR": 12, "RBI": 26, "R": 19, "BB": 1, "K": 1}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "William", "last": "Harris", "ht": "6' 1\"", "wt": "195", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "13", "tourn": "10", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "58", "OB": "176", "PA": "259", "OBA": ".680", "H": "161", "AB": "244", "AVG": ".660", "1B": "50", "2B": "24", "3B": "10", "HR": "77", "RBI": "187", "R": "154", "BB": "15"}, "abil": {"Power": "Major+", "Line Drive": "A+", "Gap and Go": "AA+", "Cut/Backspin": "Watch List+", "Pull/Push": "A+", "Hit a Hole": "A+", "Keep It In": "A+", "Batter's Eye": "A-", "Placement": "A+", "On Base %": "A+", "Arm": "Major", "Speed": "Major+", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "D", "CF": "D", "RF": "D"}, "htIn": 73}],"_bench":[{"name": "Jason Branch", "lefty": false, "speed": 65, "power": 58, "eye": 82, "bat": 47, "pos": "BN", "bf": {"GM": 33, "PA": 141, "AB": 125, "H": 85, "1B": 33, "2B": 22, "3B": 4, "HR": 26, "RBI": 77, "R": 79, "BB": 16, "K": 2, "IF 1B": 2, "GR 2B": 0, "GO": 12, "GIDP": 1, "OF FLY OUT": 20, "IF POP OUT": 2, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 0, "FC": 2, "AVG": ".680", "OBP": ".716", "SLG": "1.544", "HR%": "18.4%", "BIP OUTS": 35, "GO%": "37.1%", "OF FLY%": "57.1%", "IF POP%": "5.7%", "LINE%": "0.0%", "y26": {"GM": 4, "PA": 11, "AB": 11, "H": 7, "1B": 4, "2B": 3, "3B": 0, "HR": 0, "RBI": 2, "R": 6, "BB": 0, "K": 0}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Jason", "last": "Branch", "ht": "6' 0\"", "wt": "220", "prv": "Major", "pos1": "Infield", "pos2": "Outfield", "no": "45", "tourn": "2", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "12", "OB": "26", "PA": "43", "OBA": ".605", "H": "21", "AB": "38", "AVG": ".553", "1B": "8", "2B": "4", "3B": "2", "HR": "7", "RBI": "25", "R": "22", "BB": "5"}, "abil": {"Power": "A+", "Line Drive": "B", "Gap and Go": "Watch List+", "Cut/Backspin": "Watch List+", "Pull/Push": "B", "Hit a Hole": "B", "Keep It In": "B", "Batter's Eye": "Major-", "Placement": "B", "On Base %": "B", "Arm": "Major", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 72},{"name": "Nicholas Guillen", "lefty": false, "speed": 82, "power": 55, "eye": 52, "bat": 50, "pos": "BN", "bf": {"GM": 21, "PA": 78, "AB": 72, "H": 42, "1B": 20, "2B": 14, "3B": 3, "HR": 5, "RBI": 29, "R": 36, "BB": 5, "K": 0, "IF 1B": 0, "GR 2B": 0, "GO": 7, "GIDP": 1, "OF FLY OUT": 19, "IF POP OUT": 2, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 1, "FC": 1, "AVG": ".583", "OBP": ".603", "SLG": "1.069", "HR%": "6.4%", "BIP OUTS": 29, "GO%": "27.6%", "OF FLY%": "65.5%", "IF POP%": "6.9%", "LINE%": "0.0%", "y26": {"GM": 7, "PA": 23, "AB": 22, "H": 11, "1B": 7, "2B": 2, "3B": 0, "HR": 2, "RBI": 5, "R": 10, "BB": 1, "K": 0}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Nicholas", "last": "Guillen", "ht": "5' 11\"", "wt": "200", "prv": "Major", "pos1": "Infield", "pos2": "Outfield", "no": "72", "tourn": "8", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "42", "OB": "92", "PA": "153", "OBA": ".601", "H": "83", "AB": "144", "AVG": ".576", "1B": "39", "2B": "14", "3B": "4", "HR": "26", "RBI": "85", "R": "74", "BB": "9"}, "abil": {"Power": "A", "Line Drive": "A-", "Gap and Go": "AA-", "Cut/Backspin": "AA+", "Pull/Push": "A-", "Hit a Hole": "A-", "Keep It In": "A-", "Batter's Eye": "A-", "Placement": "A-", "On Base %": "A-", "Arm": "Major", "Speed": "Major-", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 71},{"name": "Cody Herring", "lefty": false, "speed": 79, "power": 42, "eye": 85, "bat": 70, "pos": "BN", "bf": {"GM": 17, "PA": 57, "AB": 51, "H": 24, "1B": 9, "2B": 4, "3B": 4, "HR": 7, "RBI": 27, "R": 25, "BB": 5, "K": 0, "IF 1B": 2, "GR 2B": 0, "GO": 5, "GIDP": 0, "OF FLY OUT": 15, "IF POP OUT": 1, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 1, "FC": 2, "AVG": ".471", "OBP": ".509", "SLG": "1.118", "HR%": "12.3%", "BIP OUTS": 24, "GO%": "20.8%", "OF FLY%": "62.5%", "IF POP%": "4.2%", "LINE%": "12.5%", "y26": {"GM": 11, "PA": 37, "AB": 34, "H": 15, "1B": 6, "2B": 2, "3B": 3, "HR": 4, "RBI": 15, "R": 16, "BB": 2, "K": 0}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Cody", "last": "Herring", "ht": "6' 4\"", "wt": "190", "prv": "Major", "pos1": "Outfield", "pos2": "Utility", "no": "6", "tourn": "7", "htGuess": false, "bats": "L", "throws": "R"}, "conf": {"GM": "33", "OB": "72", "PA": "110", "OBA": ".655", "H": "58", "AB": "96", "AVG": ".604", "1B": "26", "2B": "16", "3B": "8", "HR": "8", "RBI": "40", "R": "68", "BB": "14"}, "abil": {"Power": "B-", "Line Drive": "Watch List+", "Gap and Go": "Elite", "Cut/Backspin": "B-", "Pull/Push": "Watch List+", "Hit a Hole": "Watch List+", "Keep It In": "Watch List+", "Batter's Eye": "Major", "Placement": "Watch List+", "On Base %": "Watch List+", "Arm": "Major", "Speed": "Watch List+", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 76},{"name": "Erik Nevoso", "lefty": true, "speed": 85, "power": 72, "eye": 96, "bat": 62, "pos": "BN", "bf": {"GM": 37, "PA": 133, "AB": 112, "H": 61, "1B": 22, "2B": 13, "3B": 6, "HR": 20, "RBI": 69, "R": 62, "BB": 19, "K": 5, "IF 1B": 1, "GR 2B": 0, "GO": 11, "GIDP": 1, "OF FLY OUT": 22, "IF POP OUT": 4, "LINE OUT": 1, "FOUL OUT": 0, "SAC FLY": 2, "FC": 2, "AVG": ".545", "OBP": ".602", "SLG": "1.304", "HR%": "15.0%", "BIP OUTS": 39, "GO%": "30.8%", "OF FLY%": "56.4%", "IF POP%": "10.3%", "LINE%": "2.6%", "y26": {"GM": 10, "PA": 32, "AB": 25, "H": 12, "1B": 3, "2B": 4, "3B": 2, "HR": 3, "RBI": 13, "R": 14, "BB": 7, "K": 1}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Erik", "last": "Nevoso", "ht": "6' 5\"", "wt": "210", "prv": "Major", "pos1": "Outfield", "pos2": "Outfield", "no": "84", "tourn": "9", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "53", "OB": "154", "PA": "225", "OBA": ".684", "H": "114", "AB": "185", "AVG": ".616", "1B": "45", "2B": "19", "3B": "5", "HR": "45", "RBI": "126", "R": "128", "BB": "40"}, "abil": {"Power": "Watch List-", "Line Drive": "A", "Gap and Go": "AA-", "Cut/Backspin": "AA", "Pull/Push": "A", "Hit a Hole": "A", "Keep It In": "A", "Batter's Eye": "Elite", "Placement": "A", "On Base %": "A", "Arm": "Major", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "D", "2B": "D", "MI": "D", "SS": "D", "3B": "D", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 77},{"name": "Michal Rainer", "lefty": false, "speed": 75, "power": 75, "eye": 96, "bat": 72, "pos": "BN", "bf": {"GM": 43, "PA": 177, "AB": 147, "H": 87, "1B": 28, "2B": 24, "3B": 4, "HR": 31, "RBI": 91, "R": 95, "BB": 30, "K": 3, "IF 1B": 4, "GR 2B": 0, "GO": 13, "GIDP": 1, "OF FLY OUT": 34, "IF POP OUT": 3, "LINE OUT": 0, "FOUL OUT": 1, "SAC FLY": 0, "FC": 1, "AVG": ".592", "OBP": ".661", "SLG": "1.442", "HR%": "17.5%", "BIP OUTS": 51, "GO%": "27.5%", "OF FLY%": "66.7%", "IF POP%": "5.9%", "LINE%": "0.0%", "y26": {"GM": 12, "PA": 41, "AB": 35, "H": 18, "1B": 7, "2B": 6, "3B": 1, "HR": 4, "RBI": 15, "R": 17, "BB": 6, "K": 1}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Michal", "last": "Rainer", "ht": "6' 2\"", "wt": "215", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "1", "tourn": "10", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "58", "OB": "195", "PA": "273", "OBA": ".714", "H": "148", "AB": "226", "AVG": ".655", "1B": "48", "2B": "36", "3B": "7", "HR": "57", "RBI": "157", "R": "161", "BB": "47"}, "abil": {"Power": "Watch List", "Line Drive": "AA+", "Gap and Go": "Major+", "Cut/Backspin": "Watch List", "Pull/Push": "AA+", "Hit a Hole": "AA+", "Keep It In": "AA+", "Batter's Eye": "Elite", "Placement": "AA+", "On Base %": "AA+", "Arm": "Major", "Speed": "Watch List", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "D", "CF": "D", "RF": "D"}, "htIn": 74},{"name": "Jerry Williams", "lefty": true, "speed": 48, "power": 45, "eye": 55, "bat": 39, "pos": "BN", "bf": {"GM": 30, "PA": 99, "AB": 87, "H": 40, "1B": 21, "2B": 13, "3B": 3, "HR": 3, "RBI": 21, "R": 36, "BB": 11, "K": 2, "IF 1B": 0, "GR 2B": 0, "GO": 10, "GIDP": 1, "OF FLY OUT": 26, "IF POP OUT": 2, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 1, "FC": 3, "AVG": ".460", "OBP": ".515", "SLG": ".782", "HR%": "3.0%", "BIP OUTS": 41, "GO%": "26.8%", "OF FLY%": "63.4%", "IF POP%": "4.9%", "LINE%": "4.9%", "y26": {"GM": 4, "PA": 9, "AB": 9, "H": 5, "1B": 3, "2B": 2, "3B": 0, "HR": 0, "RBI": 2, "R": 2, "BB": 0, "K": 0}}, "prof": {"team": "Juno Athletics", "class": "Major", "first": "Jerry", "last": "Williams", "ht": "5' 7\"", "wt": "185", "prv": "Major", "pos1": "Pitcher", "pos2": "Outfield", "no": "1", "tourn": "10", "htGuess": false, "bats": "L", "throws": "R"}, "conf": {"GM": "34", "OB": "51", "PA": "94", "OBA": ".543", "H": "45", "AB": "88", "AVG": ".511", "1B": "25", "2B": "10", "3B": "0", "HR": "10", "RBI": "34", "R": "48", "BB": "6"}, "abil": {"Power": "B", "Line Drive": "B", "Gap and Go": "A", "Cut/Backspin": "A-", "Pull/Push": "B", "Hit a Hole": "B", "Keep It In": "B", "Batter's Eye": "A", "Placement": "B", "On Base %": "B", "Arm": "Major", "Speed": "B+", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "D", "1B": "D", "2B": "D", "MI": "D", "SS": "D", "3B": "D", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 67}],"_batter":{"name":"Mason Farmer","speed":82,"speedTier":"Major-"}},"Shore OL":{"P":{"name": "Carlos Abrigo", "lefty": false, "range": 70, "arm": 65, "field": 85, "fieldTier": "Major", "firstStep": 70, "diving": 85, "hands": 85, "throwAcc": 65, "error": 85, "speed": 55, "tiers": {"Range": "AA+", "Arm": "AA", "Speed": "A", "First Step": "AA+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "AA", "Error %": "Major", "P": "Major"}},"C":{"name": "Brandon Streets", "lefty": false, "range": 65, "arm": 45, "field": 85, "fieldTier": "Major", "firstStep": 65, "diving": 85, "hands": 85, "throwAcc": 45, "error": 85, "speed": 45, "tiers": {"Range": "AA", "Arm": "B", "Speed": "B", "First Step": "AA", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "B", "Error %": "Major", "C": "Major"}},"1B":{"name": "Ryan Honeycutt", "lefty": false, "range": 70, "arm": 55, "field": 85, "fieldTier": "Major", "firstStep": 70, "diving": 85, "hands": 85, "throwAcc": 55, "error": 85, "speed": 55, "tiers": {"Range": "AA+", "Arm": "A", "Speed": "A", "First Step": "AA+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "A", "Error %": "Major", "1B": "Major"}},"2B":{"name": "Cody Collins", "lefty": false, "range": 66, "arm": 55, "field": 85, "fieldTier": "Major", "firstStep": 66, "diving": 85, "hands": 85, "throwAcc": 55, "error": 85, "speed": 48, "tiers": {"Range": "AA", "Arm": "A", "Speed": "B+", "First Step": "AA", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "A", "Error %": "Major", "2B": "Major"}},"MI":{"name": "Tyler Dickens", "lefty": false, "range": 75, "arm": 75, "field": 85, "fieldTier": "Major", "firstStep": 75, "diving": 85, "hands": 85, "throwAcc": 75, "error": 85, "speed": 65, "tiers": {"Range": "Watch List", "Arm": "Watch List", "Speed": "AA", "First Step": "Watch List", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "Watch List", "Error %": "Major", "MI": "Major"}},"SS":{"name": "Robbie Scott", "lefty": false, "range": 88, "arm": 65, "field": 85, "fieldTier": "Major", "firstStep": 88, "diving": 85, "hands": 85, "throwAcc": 65, "error": 85, "speed": 92, "tiers": {"Range": "Major+", "Arm": "AA", "Speed": "Elite-", "First Step": "Major+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "AA", "Error %": "Major", "SS": "Major"}},"3B":{"name": "Bryan Dezern", "lefty": false, "range": 85, "arm": 62, "field": 85, "fieldTier": "Major", "firstStep": 85, "diving": 85, "hands": 85, "throwAcc": 62, "error": 85, "speed": 85, "tiers": {"Range": "Major", "Arm": "AA-", "Speed": "Major", "First Step": "Major", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "AA-", "Error %": "Major", "3B": "Major"}},"LF":{"name": "Chris Anninos", "lefty": false, "range": 75, "arm": 55, "field": 85, "fieldTier": "Major", "firstStep": 75, "diving": 85, "hands": 85, "throwAcc": 55, "error": 85, "speed": 65, "tiers": {"Range": "Watch List", "Arm": "A", "Speed": "AA", "First Step": "Watch List", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "A", "Error %": "Major", "LF": "Major"}},"CF":{"name": "John Radich", "lefty": false, "range": 75, "arm": 55, "field": 85, "fieldTier": "Major", "firstStep": 75, "diving": 85, "hands": 85, "throwAcc": 55, "error": 85, "speed": 65, "tiers": {"Range": "Watch List", "Arm": "A", "Speed": "AA", "First Step": "Watch List", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "A", "Error %": "Major", "CF": "Major"}},"RF":{"name": "Chad Erickson", "lefty": false, "range": 87, "arm": 55, "field": 85, "fieldTier": "Major", "firstStep": 87, "diving": 85, "hands": 85, "throwAcc": 55, "error": 85, "speed": 89, "tiers": {"Range": "Major+", "Arm": "A", "Speed": "Major+", "First Step": "Major+", "Diving": "Major", "Hands": "Major", "Throw Accuracy": "A", "Error %": "Major", "RF": "Major"}},"_pitcher":{"name": "Carlos Abrigo", "control": "D", "accuracy": 25, "experience": 25},"_lineup":[{"name": "Ryan Honeycutt", "lefty": true, "speed": 55, "power": 89, "eye": 96, "bat": 97, "pos": "1B", "bf": {"GM": 54, "PA": 223, "AB": 197, "H": 130, "1B": 40, "2B": 44, "3B": 1, "HR": 45, "RBI": 134, "R": 126, "BB": 23, "K": 2, "IF 1B": 0, "GR 2B": 0, "GO": 23, "GIDP": 0, "OF FLY OUT": 31, "IF POP OUT": 3, "LINE OUT": 4, "FOUL OUT": 0, "SAC FLY": 2, "FC": 2, "AVG": ".660", "OBP": ".686", "SLG": "1.579", "HR%": "20.2%", "BIP OUTS": 61, "GO%": "37.7%", "OF FLY%": "50.8%", "IF POP%": "4.9%", "LINE%": "6.6%", "y26": {"GM": 3, "PA": 12, "AB": 11, "H": 7, "1B": 3, "2B": 2, "3B": 0, "HR": 2, "RBI": 5, "R": 3, "BB": 0, "K": 0}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Ryan", "last": "Honeycutt", "ht": "6' 0\"", "wt": "230", "prv": "Major", "pos1": "Outfield", "pos2": "Infield", "no": "33", "tourn": "4", "htGuess": false, "bats": "L", "throws": "R"}, "conf": {"GM": "19", "OB": "88", "PA": "110", "OBA": ".800", "H": "69", "AB": "91", "AVG": ".758", "1B": "28", "2B": "11", "3B": "1", "HR": "29", "RBI": "68", "R": "80", "BB": "19"}, "abil": {"Power": "Major+", "Line Drive": "Elite", "Gap and Go": "AA", "Cut/Backspin": "Major-", "Pull/Push": "Elite", "Hit a Hole": "Elite", "Keep It In": "Elite", "Batter's Eye": "Elite", "Placement": "Elite", "On Base %": "Elite", "Arm": "A", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 72},{"name": "John Radich", "lefty": false, "speed": 65, "power": 96, "eye": 75, "bat": 91, "pos": "CF", "bf": {"GM": 57, "PA": 252, "AB": 213, "H": 144, "1B": 49, "2B": 32, "3B": 7, "HR": 56, "RBI": 143, "R": 147, "BB": 39, "K": 3, "IF 1B": 4, "GR 2B": 0, "GO": 11, "GIDP": 2, "OF FLY OUT": 47, "IF POP OUT": 3, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 0, "FC": 3, "AVG": ".676", "OBP": ".726", "SLG": "1.681", "HR%": "22.2%", "BIP OUTS": 63, "GO%": "20.6%", "OF FLY%": "74.6%", "IF POP%": "4.8%", "LINE%": "0.0%", "y26": {"GM": 14, "PA": 63, "AB": 55, "H": 40, "1B": 16, "2B": 13, "3B": 3, "HR": 8, "RBI": 31, "R": 35, "BB": 8, "K": 0}}, "prof": {"team": "Shore OL", "class": "Major", "first": "John", "last": "Radich", "ht": "6' 4\"", "wt": "235", "prv": "Major", "pos1": "Outfield", "pos2": "Infield", "no": "13", "tourn": "8", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "43", "OB": "181", "PA": "232", "OBA": ".780", "H": "157", "AB": "208", "AVG": ".755", "1B": "46", "2B": "32", "3B": "3", "HR": "76", "RBI": "165", "R": "157", "BB": "24"}, "abil": {"Power": "Elite", "Line Drive": "Major+", "Gap and Go": "Major-", "Cut/Backspin": "Elite-", "Pull/Push": "Major+", "Hit a Hole": "Major+", "Keep It In": "Major+", "Batter's Eye": "Watch List", "Placement": "Major+", "On Base %": "Major+", "Arm": "A", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 76},{"name": "Joseph Capparelli", "lefty": false, "speed": 55, "power": 96, "eye": 55, "bat": 79, "pos": "EH", "bf": {"GM": 49, "PA": 185, "AB": 171, "H": 114, "1B": 38, "2B": 21, "3B": 4, "HR": 51, "RBI": 137, "R": 102, "BB": 9, "K": 0, "IF 1B": 2, "GR 2B": 0, "GO": 3, "GIDP": 0, "OF FLY OUT": 36, "IF POP OUT": 9, "LINE OUT": 4, "FOUL OUT": 0, "SAC FLY": 5, "FC": 2, "AVG": ".667", "OBP": ".665", "SLG": "1.731", "HR%": "27.6%", "BIP OUTS": 52, "GO%": "5.8%", "OF FLY%": "69.2%", "IF POP%": "17.3%", "LINE%": "7.7%", "y26": {"GM": 14, "PA": 58, "AB": 54, "H": 35, "1B": 12, "2B": 5, "3B": 3, "HR": 15, "RBI": 42, "R": 31, "BB": 3, "K": 0}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Joseph", "last": "Capparelli", "ht": "6' 3\"", "wt": "220", "prv": "Major", "pos1": "", "pos2": "", "no": "34", "tourn": "9", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "49", "OB": "198", "PA": "266", "OBA": ".744", "H": "180", "AB": "248", "AVG": ".726", "1B": "57", "2B": "26", "3B": "5", "HR": "92", "RBI": "199", "R": "164", "BB": "18"}, "abil": {"Power": "Elite", "Line Drive": "Watch List", "Gap and Go": "AA-", "Cut/Backspin": "Watch List", "Pull/Push": "Watch List", "Hit a Hole": "Watch List", "Keep It In": "Watch List", "Batter's Eye": "A", "Placement": "Watch List", "On Base %": "Watch List", "Arm": "A+", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 75},{"name": "Robbie Scott", "lefty": false, "speed": 92, "power": 69, "eye": 72, "bat": 81, "pos": "SS", "bf": {"GM": 10, "PA": 22, "AB": 20, "H": 13, "1B": 2, "2B": 3, "3B": 3, "HR": 5, "RBI": 25, "R": 15, "BB": 2, "K": 0, "IF 1B": 0, "GR 2B": 0, "GO": 2, "GIDP": 0, "OF FLY OUT": 3, "IF POP OUT": 0, "LINE OUT": 0, "FOUL OUT": 0, "SAC FLY": 0, "FC": 2, "AVG": ".650", "OBP": ".682", "SLG": "1.850", "HR%": "22.7%", "BIP OUTS": 5, "GO%": "40.0%", "OF FLY%": "60.0%", "IF POP%": "0.0%", "LINE%": "0.0%", "y26": {"GM": 10, "PA": 22, "AB": 20, "H": 13, "1B": 2, "2B": 3, "3B": 3, "HR": 5, "RBI": 25, "R": 15, "BB": 2, "K": 0}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Robbie", "last": "Scott", "ht": "5' 11\"", "wt": "175", "prv": "Major", "pos1": "Infield", "pos2": "Outfield", "no": "2", "tourn": "8", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "36", "OB": "107", "PA": "149", "OBA": ".718", "H": "93", "AB": "135", "AVG": ".689", "1B": "27", "2B": "25", "3B": "11", "HR": "30", "RBI": "92", "R": "92", "BB": "14"}, "abil": {"Power": "AA+", "Line Drive": "Major", "Gap and Go": "Elite+", "Cut/Backspin": "A-", "Pull/Push": "Major", "Hit a Hole": "Major", "Keep It In": "Major", "Batter's Eye": "Watch List-", "Placement": "Major", "On Base %": "Major", "Arm": "AA", "Speed": "Elite-", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 71},{"name": "Tyler Dickens", "lefty": false, "speed": 65, "power": 72, "eye": 45, "bat": 78, "pos": "MI", "bf": {"GM": 54, "PA": 216, "AB": 198, "H": 115, "1B": 38, "2B": 27, "3B": 13, "HR": 37, "RBI": 110, "R": 110, "BB": 15, "K": 3, "IF 1B": 2, "GR 2B": 0, "GO": 12, "GIDP": 1, "OF FLY OUT": 45, "IF POP OUT": 6, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 3, "FC": 10, "AVG": ".581", "OBP": ".602", "SLG": "1.409", "HR%": "17.1%", "BIP OUTS": 67, "GO%": "19.4%", "OF FLY%": "67.2%", "IF POP%": "9.0%", "LINE%": "4.5%", "y26": {"GM": 14, "PA": 57, "AB": 52, "H": 29, "1B": 11, "2B": 5, "3B": 7, "HR": 6, "RBI": 26, "R": 28, "BB": 5, "K": 0}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Tyler", "last": "Dickens", "ht": "6' 5\"", "wt": "240", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "22", "tourn": "9", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "49", "OB": "183", "PA": "260", "OBA": ".704", "H": "171", "AB": "248", "AVG": ".690", "1B": "77", "2B": "24", "3B": "10", "HR": "60", "RBI": "151", "R": "154", "BB": "12"}, "abil": {"Power": "Watch List-", "Line Drive": "Major-", "Gap and Go": "AA+", "Cut/Backspin": "Watch List-", "Pull/Push": "Major-", "Hit a Hole": "Major-", "Keep It In": "Major-", "Batter's Eye": "B", "Placement": "Major-", "On Base %": "Major-", "Arm": "Watch List", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "D", "CF": "D", "RF": "D"}, "htIn": 77},{"name": "Chris Anninos", "lefty": false, "speed": 65, "power": 82, "eye": 62, "bat": 68, "pos": "LF", "bf": {"GM": 63, "PA": 244, "AB": 213, "H": 136, "1B": 51, "2B": 34, "3B": 2, "HR": 49, "RBI": 144, "R": 134, "BB": 30, "K": 2, "IF 1B": 1, "GR 2B": 0, "GO": 14, "GIDP": 1, "OF FLY OUT": 46, "IF POP OUT": 9, "LINE OUT": 1, "FOUL OUT": 1, "SAC FLY": 1, "FC": 1, "AVG": ".638", "OBP": ".680", "SLG": "1.507", "HR%": "20.1%", "BIP OUTS": 71, "GO%": "21.1%", "OF FLY%": "64.8%", "IF POP%": "12.7%", "LINE%": "1.4%", "y26": {"GM": 14, "PA": 55, "AB": 48, "H": 27, "1B": 15, "2B": 6, "3B": 0, "HR": 6, "RBI": 23, "R": 28, "BB": 7, "K": 2}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Chris", "last": "Anninos", "ht": "6' 2\"", "wt": "230", "prv": "Major", "pos1": "Outfield", "pos2": "Utility", "no": "06", "tourn": "8", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "47", "OB": "172", "PA": "248", "OBA": ".694", "H": "152", "AB": "228", "AVG": ".667", "1B": "66", "2B": "21", "3B": "0", "HR": "65", "RBI": "148", "R": "155", "BB": "20"}, "abil": {"Power": "Major-", "Line Drive": "AA", "Gap and Go": "B+", "Cut/Backspin": "Major-", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "AA-", "Placement": "AA", "On Base %": "AA", "Arm": "A", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 74},{"name": "Cody Collins", "lefty": false, "speed": 48, "power": 79, "eye": 85, "bat": 63, "pos": "2B", "bf": {"GM": 51, "PA": 188, "AB": 163, "H": 87, "1B": 47, "2B": 24, "3B": 1, "HR": 15, "RBI": 65, "R": 78, "BB": 23, "K": 4, "IF 1B": 0, "GR 2B": 0, "GO": 17, "GIDP": 0, "OF FLY OUT": 41, "IF POP OUT": 9, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 2, "FC": 4, "AVG": ".534", "OBP": ".585", "SLG": ".969", "HR%": "8.0%", "BIP OUTS": 69, "GO%": "24.6%", "OF FLY%": "59.4%", "IF POP%": "13.0%", "LINE%": "2.9%", "y26": {"GM": 13, "PA": 46, "AB": 39, "H": 23, "1B": 14, "2B": 7, "3B": 0, "HR": 2, "RBI": 15, "R": 21, "BB": 7, "K": 0}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Cody", "last": "Collins", "ht": "5' 11\"", "wt": "225", "prv": "Major", "pos1": "Infield", "pos2": "Utility", "no": "16", "tourn": "9", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "48", "OB": "160", "PA": "234", "OBA": ".684", "H": "131", "AB": "205", "AVG": ".639", "1B": "54", "2B": "23", "3B": "1", "HR": "53", "RBI": "131", "R": "129", "BB": "29"}, "abil": {"Power": "Watch List+", "Line Drive": "A+", "Gap and Go": "A+", "Cut/Backspin": "Watch List", "Pull/Push": "A+", "Hit a Hole": "A+", "Keep It In": "A+", "Batter's Eye": "Major", "Placement": "A+", "On Base %": "A+", "Arm": "A", "Speed": "B+", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 71},{"name": "Carlos Abrigo", "lefty": false, "speed": 55, "power": 82, "eye": 38, "bat": 60, "pos": "P", "bf": {"GM": 33, "PA": 116, "AB": 108, "H": 60, "1B": 21, "2B": 13, "3B": 3, "HR": 23, "RBI": 76, "R": 51, "BB": 6, "K": 1, "IF 1B": 1, "GR 2B": 0, "GO": 12, "GIDP": 1, "OF FLY OUT": 20, "IF POP OUT": 7, "LINE OUT": 3, "FOUL OUT": 1, "SAC FLY": 2, "FC": 3, "AVG": ".556", "OBP": ".569", "SLG": "1.370", "HR%": "19.8%", "BIP OUTS": 43, "GO%": "30.2%", "OF FLY%": "46.5%", "IF POP%": "16.3%", "LINE%": "7.0%", "y26": {"GM": 13, "PA": 46, "AB": 42, "H": 18, "1B": 7, "2B": 5, "3B": 1, "HR": 5, "RBI": 24, "R": 18, "BB": 3, "K": 0}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Carlos", "last": "Abrigo", "ht": "6' 0\"", "wt": "", "prv": "Major", "pos1": "Pitcher", "pos2": "DH", "no": "00", "tourn": "9", "htGuess": true, "bats": "R", "throws": "R"}, "conf": {"GM": "48", "OB": "157", "PA": "238", "OBA": ".660", "H": "151", "AB": "232", "AVG": ".651", "1B": "62", "2B": "18", "3B": "6", "HR": "65", "RBI": "163", "R": "138", "BB": "6"}, "abil": {"Power": "Major-", "Line Drive": "A+", "Gap and Go": "A-", "Cut/Backspin": "AA+", "Pull/Push": "A+", "Hit a Hole": "A+", "Keep It In": "A+", "Batter's Eye": "C+", "Placement": "A+", "On Base %": "A+", "Arm": "AA", "Speed": "A", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 72},{"name": "Brandon Streets", "lefty": true, "speed": 45, "power": 85, "eye": 85, "bat": 55, "pos": "C", "bf": {"GM": 39, "PA": 162, "AB": 136, "H": 81, "1B": 32, "2B": 21, "3B": 3, "HR": 25, "RBI": 70, "R": 87, "BB": 26, "K": 4, "IF 1B": 1, "GR 2B": 0, "GO": 14, "GIDP": 1, "OF FLY OUT": 32, "IF POP OUT": 0, "LINE OUT": 2, "FOUL OUT": 0, "SAC FLY": 0, "FC": 2, "AVG": ".596", "OBP": ".660", "SLG": "1.346", "HR%": "15.4%", "BIP OUTS": 49, "GO%": "30.6%", "OF FLY%": "65.3%", "IF POP%": "0.0%", "LINE%": "4.1%", "y26": {"GM": 13, "PA": 43, "AB": 39, "H": 18, "1B": 9, "2B": 7, "3B": 0, "HR": 2, "RBI": 12, "R": 16, "BB": 4, "K": 0}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Brandon", "last": "Streets", "ht": "6' 6\"", "wt": "240", "prv": "Major", "pos1": "Catcher", "pos2": "Infield", "no": "21", "tourn": "9", "htGuess": true, "bats": "R", "throws": "R"}, "conf": {"GM": "45", "OB": "128", "PA": "193", "OBA": ".663", "H": "105", "AB": "170", "AVG": ".618", "1B": "38", "2B": "18", "3B": "0", "HR": "49", "RBI": "111", "R": "107", "BB": "23"}, "abil": {"Power": "Major", "Line Drive": "B+", "Gap and Go": "A-", "Cut/Backspin": "Watch List+", "Pull/Push": "B+", "Hit a Hole": "B+", "Keep It In": "B+", "Batter's Eye": "Major", "Placement": "B+", "On Base %": "B+", "Arm": "B", "Speed": "B", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "D", "CF": "D", "RF": "D"}, "htIn": 78},{"name": "Chad Erickson", "lefty": true, "speed": 89, "power": 55, "eye": 79, "bat": 62, "pos": "RF", "bf": {"GM": 57, "PA": 226, "AB": 189, "H": 108, "1B": 46, "2B": 32, "3B": 10, "HR": 20, "RBI": 81, "R": 117, "BB": 35, "K": 0, "IF 1B": 5, "GR 2B": 0, "GO": 17, "GIDP": 0, "OF FLY OUT": 46, "IF POP OUT": 4, "LINE OUT": 6, "FOUL OUT": 0, "SAC FLY": 2, "FC": 6, "AVG": ".571", "OBP": ".633", "SLG": "1.164", "HR%": "8.8%", "BIP OUTS": 73, "GO%": "23.3%", "OF FLY%": "63.0%", "IF POP%": "5.5%", "LINE%": "8.2%", "y26": {"GM": 14, "PA": 45, "AB": 34, "H": 17, "1B": 10, "2B": 5, "3B": 2, "HR": 0, "RBI": 8, "R": 21, "BB": 11, "K": 0}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Chad", "last": "Erickson", "ht": "6' 0\"", "wt": "240", "prv": "Major", "pos1": "Outfield", "pos2": "Infield", "no": "10", "tourn": "9", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "49", "OB": "150", "PA": "231", "OBA": ".649", "H": "126", "AB": "207", "AVG": ".609", "1B": "69", "2B": "21", "3B": "1", "HR": "35", "RBI": "93", "R": "127", "BB": "24"}, "abil": {"Power": "A", "Line Drive": "AA", "Gap and Go": "A-", "Cut/Backspin": "AA+", "Pull/Push": "AA", "Hit a Hole": "AA", "Keep It In": "AA", "Batter's Eye": "Watch List+", "Placement": "AA", "On Base %": "AA", "Arm": "A", "Speed": "Major+", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "D", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 72},{"name": "Bryan Dezern", "lefty": false, "speed": 85, "power": 45, "eye": 45, "bat": 50, "pos": "3B", "bf": {"GM": 49, "PA": 184, "AB": 167, "H": 97, "1B": 43, "2B": 19, "3B": 8, "HR": 27, "RBI": 88, "R": 88, "BB": 16, "K": 2, "IF 1B": 1, "GR 2B": 0, "GO": 11, "GIDP": 2, "OF FLY OUT": 37, "IF POP OUT": 5, "LINE OUT": 5, "FOUL OUT": 1, "SAC FLY": 1, "FC": 3, "AVG": ".581", "OBP": ".614", "SLG": "1.275", "HR%": "14.7%", "BIP OUTS": 60, "GO%": "21.7%", "OF FLY%": "61.7%", "IF POP%": "8.3%", "LINE%": "8.3%", "y26": {"GM": 8, "PA": 27, "AB": 25, "H": 11, "1B": 8, "2B": 2, "3B": 0, "HR": 1, "RBI": 9, "R": 11, "BB": 2, "K": 0}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Bryan", "last": "Dezern", "ht": "5' 10\"", "wt": "190", "prv": "Major", "pos1": "Infield", "pos2": "Utility", "no": "13", "tourn": "7", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "29", "OB": "63", "PA": "109", "OBA": ".578", "H": "58", "AB": "104", "AVG": ".558", "1B": "31", "2B": "15", "3B": "1", "HR": "11", "RBI": "35", "R": "50", "BB": "5"}, "abil": {"Power": "B", "Line Drive": "A+", "Gap and Go": "Watch List", "Cut/Backspin": "AA", "Pull/Push": "A+", "Hit a Hole": "A+", "Keep It In": "A+", "Batter's Eye": "B", "Placement": "A+", "On Base %": "A+", "Arm": "AA-", "Speed": "Major", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 70}],"_bench":[{"name": "Patrick Center", "lefty": false, "speed": 48, "power": 75, "eye": 45, "bat": 90, "pos": "BN", "bf": {"GM": 71, "PA": 290, "AB": 270, "H": 155, "1B": 64, "2B": 42, "3B": 7, "HR": 42, "RBI": 145, "R": 142, "BB": 17, "K": 3, "IF 1B": 1, "GR 2B": 0, "GO": 24, "GIDP": 3, "OF FLY OUT": 65, "IF POP OUT": 3, "LINE OUT": 8, "FOUL OUT": 0, "SAC FLY": 3, "FC": 3, "AVG": ".574", "OBP": ".593", "SLG": "1.248", "HR%": "14.5%", "BIP OUTS": 103, "GO%": "26.2%", "OF FLY%": "63.1%", "IF POP%": "2.9%", "LINE%": "7.8%", "y26": {"GM": 14, "PA": 56, "AB": 56, "H": 29, "1B": 15, "2B": 8, "3B": 2, "HR": 4, "RBI": 24, "R": 25, "BB": 0, "K": 1}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Patrick", "last": "Center", "ht": "6' 0\"", "wt": "200", "prv": "Major", "pos1": "Utility", "pos2": "Utility", "no": "42", "tourn": "7", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "41", "OB": "152", "PA": "204", "OBA": ".745", "H": "143", "AB": "195", "AVG": ".733", "1B": "59", "2B": "33", "3B": "3", "HR": "48", "RBI": "131", "R": "121", "BB": "9"}, "abil": {"Power": "Watch List", "Line Drive": "Elite", "Gap and Go": "Major+", "Cut/Backspin": "Watch List+", "Pull/Push": "Elite", "Hit a Hole": "Elite", "Keep It In": "Elite", "Batter's Eye": "B", "Placement": "Elite", "On Base %": "Elite", "Arm": "A", "Speed": "B+", "Control": "Major", "Deception": "Major", "Experience": "Major"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 72},{"name": "Marc Wik", "lefty": true, "speed": 65, "power": 82, "eye": 42, "bat": 76, "pos": "BN", "bf": {"GM": 56, "PA": 230, "AB": 213, "H": 134, "1B": 41, "2B": 38, "3B": 11, "HR": 44, "RBI": 124, "R": 123, "BB": 13, "K": 3, "IF 1B": 4, "GR 2B": 0, "GO": 21, "GIDP": 1, "OF FLY OUT": 35, "IF POP OUT": 4, "LINE OUT": 4, "FOUL OUT": 3, "SAC FLY": 4, "FC": 4, "AVG": ".629", "OBP": ".639", "SLG": "1.531", "HR%": "19.1%", "BIP OUTS": 65, "GO%": "33.8%", "OF FLY%": "53.8%", "IF POP%": "6.2%", "LINE%": "6.2%", "y26": {"GM": 14, "PA": 61, "AB": 56, "H": 37, "1B": 10, "2B": 9, "3B": 3, "HR": 15, "RBI": 42, "R": 33, "BB": 5, "K": 2}}, "prof": {"team": "Shore OL", "class": "Major", "first": "Marc", "last": "Wik", "ht": "6' 1\"", "wt": "230", "prv": "Major", "pos1": "Utility", "pos2": "Utility", "no": "92", "tourn": "8", "htGuess": false, "bats": "L", "throws": "R"}, "conf": {"GM": "37", "OB": "131", "PA": "186", "OBA": ".704", "H": "124", "AB": "179", "AVG": ".693", "1B": "43", "2B": "26", "3B": "5", "HR": "50", "RBI": "124", "R": "118", "BB": "7"}, "abil": {"Power": "Major-", "Line Drive": "Watch List+", "Gap and Go": "Major", "Cut/Backspin": "Watch List+", "Pull/Push": "Watch List+", "Hit a Hole": "Watch List+", "Keep It In": "Watch List+", "Batter's Eye": "B-", "Placement": "Watch List+", "On Base %": "Watch List+", "Arm": "AA", "Speed": "AA", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "Major", "C": "Major", "1B": "Major", "2B": "Major", "MI": "Major", "SS": "Major", "3B": "Major", "LF": "Major", "CF": "Major", "RF": "Major"}, "htIn": 73}],"_batter":{"name":"Ryan Honeycutt","speed":55,"speedTier":"A"}},"Resmondo bench":[{"name": "Austin Andrews", "lefty": false, "speed": 92, "power": 45, "eye": 92, "bat": 36, "pos": "BN", "bf": {"GM": 49, "PA": 181, "AB": 164, "H": 91, "1B": 36, "2B": 30, "3B": 5, "HR": 20, "RBI": 70, "R": 82, "BB": 17, "K": 2, "IF 1B": 4, "GR 2B": 0, "GO": 22, "GIDP": 2, "OF FLY OUT": 29, "IF POP OUT": 4, "LINE OUT": 6, "FOUL OUT": 1, "SAC FLY": 0, "FC": 3, "AVG": ".555", "OBP": ".597", "SLG": "1.165", "HR%": "11.0%", "BIP OUTS": 63, "GO%": "38.1%", "OF FLY%": "46.0%", "IF POP%": "6.3%", "LINE%": "9.5%", "y26": {"GM": 1, "PA": 1, "AB": 1, "H": 0, "1B": 0, "2B": 0, "3B": 0, "HR": 0, "RBI": 1, "R": 1, "BB": 0, "K": 0}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Austin", "last": "Andrews", "ht": "5' 11\"", "wt": "185", "prv": "Major", "pos1": "Outfield", "pos2": "Utility", "no": "0", "tourn": "2", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "8", "OB": "17", "PA": "31", "OBA": ".548", "H": "12", "AB": "26", "AVG": ".462", "1B": "7", "2B": "2", "3B": "0", "HR": "3", "RBI": "7", "R": "13", "BB": "5"}, "abil": {"Power": "B", "Line Drive": "C+", "Gap and Go": "B-", "Cut/Backspin": "AA-", "Pull/Push": "C+", "Hit a Hole": "C+", "Keep It In": "C+", "Batter's Eye": "Elite-", "Placement": "C+", "On Base %": "C+", "Arm": "Watch List", "Speed": "Elite-", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "B", "2B": "AA", "MI": "AA", "SS": "A", "3B": "B", "LF": "Elite-", "CF": "Elite-", "RF": "Elite-"}, "htIn": 71},{"name": "F Quincy Latimore II", "lefty": false, "speed": 89, "power": 75, "eye": 62, "bat": 79, "pos": "BN", "bf": {"GM": 29, "PA": 126, "AB": 117, "H": 71, "1B": 21, "2B": 15, "3B": 5, "HR": 30, "RBI": 76, "R": 68, "BB": 9, "K": 1, "IF 1B": 2, "GR 2B": 0, "GO": 9, "GIDP": 0, "OF FLY OUT": 26, "IF POP OUT": 2, "LINE OUT": 3, "FOUL OUT": 1, "SAC FLY": 0, "FC": 4, "AVG": ".607", "OBP": ".635", "SLG": "1.590", "HR%": "23.8%", "BIP OUTS": 40, "GO%": "22.5%", "OF FLY%": "65.0%", "IF POP%": "5.0%", "LINE%": "7.5%", "y26": {"GM": 19, "PA": 87, "AB": 80, "H": 43, "1B": 12, "2B": 11, "3B": 2, "HR": 18, "RBI": 47, "R": 42, "BB": 7, "K": 1}}, "prof": {"team": "Resmondo", "class": "Major", "first": "F Quincy", "last": "Latimore II", "ht": "5' 10\"", "wt": "200", "prv": "Major", "pos1": "Outfield", "pos2": "Outfield", "no": "22", "tourn": "11", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "46", "OB": "142", "PA": "198", "OBA": ".717", "H": "126", "AB": "182", "AVG": ".692", "1B": "50", "2B": "27", "3B": "2", "HR": "47", "RBI": "121", "R": "125", "BB": "16"}, "abil": {"Power": "Watch List", "Line Drive": "Major-", "Gap and Go": "Watch List+", "Cut/Backspin": "AA", "Pull/Push": "Major-", "Hit a Hole": "Major-", "Keep It In": "Major-", "Batter's Eye": "AA-", "Placement": "Major-", "On Base %": "Major-", "Arm": "Watch List", "Speed": "Major+", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "A", "1B": "A", "2B": "AA", "MI": "A", "SS": "A", "3B": "A", "LF": "Major+", "CF": "Major", "RF": "Major+"}, "htIn": 70},{"name": "Steele Lewis", "lefty": false, "speed": 82, "power": 89, "eye": 48, "bat": 79, "pos": "BN", "bf": {"GM": 78, "PA": 340, "AB": 316, "H": 203, "1B": 60, "2B": 45, "3B": 13, "HR": 85, "RBI": 200, "R": 186, "BB": 24, "K": 0, "IF 1B": 5, "GR 2B": 0, "GO": 17, "GIDP": 1, "OF FLY OUT": 70, "IF POP OUT": 7, "LINE OUT": 10, "FOUL OUT": 1, "SAC FLY": 0, "FC": 3, "AVG": ".642", "OBP": ".668", "SLG": "1.674", "HR%": "25.0%", "BIP OUTS": 105, "GO%": "17.1%", "OF FLY%": "66.7%", "IF POP%": "6.7%", "LINE%": "9.5%", "y26": {"GM": 18, "PA": 78, "AB": 71, "H": 44, "1B": 14, "2B": 11, "3B": 4, "HR": 15, "RBI": 36, "R": 38, "BB": 7, "K": 0}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Steele", "last": "Lewis", "ht": "6' 0\"", "wt": "245", "prv": "Major", "pos1": "Outfield", "pos2": "Outfield", "no": "19", "tourn": "10", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "47", "OB": "165", "PA": "227", "OBA": ".727", "H": "153", "AB": "215", "AVG": ".712", "1B": "56", "2B": "23", "3B": "6", "HR": "68", "RBI": "154", "R": "146", "BB": "12"}, "abil": {"Power": "Major+", "Line Drive": "Watch List+", "Gap and Go": "AA+", "Cut/Backspin": "Major+", "Pull/Push": "Watch List+", "Hit a Hole": "Watch List+", "Keep It In": "Watch List+", "Batter's Eye": "B+", "Placement": "Watch List+", "On Base %": "Watch List+", "Arm": "AA+", "Speed": "Major-", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "A", "2B": "A", "MI": "B+", "SS": "B", "3B": "A", "LF": "Major", "CF": "Major-", "RF": "Major"}, "htIn": 72},{"name": "Bubba Mack", "lefty": false, "speed": 45, "power": 79, "eye": 65, "bat": 50, "pos": "BN", "bf": {"GM": 76, "PA": 322, "AB": 285, "H": 181, "1B": 69, "2B": 34, "3B": 3, "HR": 75, "RBI": 179, "R": 174, "BB": 34, "K": 1, "IF 1B": 5, "GR 2B": 0, "GO": 23, "GIDP": 0, "OF FLY OUT": 49, "IF POP OUT": 8, "LINE OUT": 11, "FOUL OUT": 0, "SAC FLY": 3, "FC": 6, "AVG": ".635", "OBP": ".668", "SLG": "1.565", "HR%": "23.3%", "BIP OUTS": 91, "GO%": "25.3%", "OF FLY%": "53.8%", "IF POP%": "8.8%", "LINE%": "12.1%", "y26": {"GM": 20, "PA": 81, "AB": 74, "H": 37, "1B": 13, "2B": 7, "3B": 2, "HR": 15, "RBI": 38, "R": 37, "BB": 7, "K": 0}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Bubba", "last": "Mack", "ht": "6' 1\"", "wt": "250", "prv": "Major", "pos1": "Infield", "pos2": "Infield", "no": "25", "tourn": "10", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "39", "OB": "122", "PA": "194", "OBA": ".629", "H": "106", "AB": "178", "AVG": ".596", "1B": "38", "2B": "18", "3B": "2", "HR": "48", "RBI": "113", "R": "111", "BB": "16"}, "abil": {"Power": "Watch List+", "Line Drive": "B", "Gap and Go": "A", "Cut/Backspin": "Major+", "Pull/Push": "B", "Hit a Hole": "B", "Keep It In": "B", "Batter's Eye": "AA", "Placement": "B", "On Base %": "B", "Arm": "Major", "Speed": "B", "Control": "D", "Deception": "D", "Experience": "D"}, "field": {"P": "D", "C": "Major", "1B": "Major", "2B": "Major", "MI": "AA", "SS": "A", "3B": "Major", "LF": "B", "CF": "B", "RF": "B"}, "htIn": 73},{"name": "Bradley Reckart", "lefty": false, "speed": 45, "power": 62, "eye": 89, "bat": 73, "pos": "BN", "bf": {"GM": 39, "PA": 144, "AB": 113, "H": 65, "1B": 41, "2B": 16, "3B": 2, "HR": 6, "RBI": 51, "R": 78, "BB": 30, "K": 2, "IF 1B": 1, "GR 2B": 0, "GO": 12, "GIDP": 1, "OF FLY OUT": 26, "IF POP OUT": 2, "LINE OUT": 3, "FOUL OUT": 0, "SAC FLY": 1, "FC": 1, "AVG": ".575", "OBP": ".660", "SLG": ".912", "HR%": "4.2%", "BIP OUTS": 44, "GO%": "29.5%", "OF FLY%": "59.1%", "IF POP%": "4.5%", "LINE%": "6.8%", "y26": {"GM": 7, "PA": 28, "AB": 26, "H": 13, "1B": 9, "2B": 4, "3B": 0, "HR": 0, "RBI": 7, "R": 13, "BB": 2, "K": 1}}, "prof": {"team": "Resmondo", "class": "Major", "first": "Bradley", "last": "Reckart", "ht": "6' 0\"", "wt": "220", "prv": "Major", "pos1": "Utility", "pos2": "Utility", "no": "16", "tourn": "12", "htGuess": false, "bats": "R", "throws": "R"}, "conf": {"GM": "37", "OB": "114", "PA": "163", "OBA": ".699", "H": "91", "AB": "140", "AVG": ".650", "1B": "50", "2B": "12", "3B": "1", "HR": "28", "RBI": "83", "R": "100", "BB": "23"}, "abil": {"Power": "AA-", "Line Drive": "Watch List", "Gap and Go": "B+", "Cut/Backspin": "Major-", "Pull/Push": "Watch List", "Hit a Hole": "Watch List", "Keep It In": "Watch List", "Batter's Eye": "Major+", "Placement": "Watch List", "On Base %": "Watch List", "Arm": "A", "Speed": "B", "Control": "AA", "Deception": "AA", "Experience": "Major"}, "field": {"P": "AA", "C": "Major", "1B": "AA", "2B": "AA", "MI": "A", "SS": "A", "3B": "AA", "LF": "A", "CF": "A", "RF": "A"}, "htIn": 72}]};   /* DW 2026-11-26: Juno Athletics, Shore OL, Resmondo's bench (players who said no are not in it) */
const TV_={}; ['Elite+','Elite','Elite-','Major+','Major','Major-','Watch List+','Watch List','Watch List-','AA+','AA','AA-','A+','A','A-','B+','B','B-','C+','C','C-','D+','D','D-','E+','E','E-','Rec+','Rec','Rec-'].forEach((t,i)=>TV_[t]=Math.round(99-i*98/29));
const DW_LU={"Juno Athletics": [["Filip Cabell-Washington", "C"], ["Greg Connell", "EH"], ["Don Walsh", "1B"], ["Daniel Herren", "MI"], ["Buddy Wolf", "RF"], ["Johnathon Williams", "3B"], ["Mason Farmer", "P"], ["Matthew Valencia", "LF"], ["Michal Rainer", "SS"], ["William Harris", "2B"], ["Erik Nevoso", "CF"]], "Shore OL": [["Marc Wik", "2B"], ["John Radich", "1B"], ["Joseph Capparelli", "C"], ["Ryan Honeycutt", "EH"], ["Chris Anninos", "RF"], ["Tyler Dickens", "SS"], ["Patrick Center", "P"], ["Carlos Abrigo", "MI"], ["Cody Collins", "3B"], ["Robbie Scott", "LF"], ["Chad Erickson", "CF"]]};   /* DW 2026-11-30 lineups */
try{ if(!localStorage.getItem('sbJS1130')){ const a=JSON.parse(localStorage.getItem('sbLineups')||'{}')||{}; delete a['Juno Athletics']; delete a['Shore OL']; localStorage.setItem('sbLineups',JSON.stringify(a)); localStorage.setItem('sbJS1130','1'); window.__js1130=1; } }catch(e){}
const TEAM_UNI={'Dan Smith':{Shirt:'Red',Pants:'White',Stripe:'Red',Stripe2:'Navy',Pipe:'Stripe with outline',Hat:'Navy'},'Resmondo':{Shirt:'Light blue',Pants:'White',Stripe:'Royal blue',Pipe:'Wide stripe',Hat:'Royal blue'},'Juno Athletics':{Shirt:'Orange',Pants:'Black',Stripe:'Same as pants',Hat:'Black'},'Shore OL':{Shirt:'Gold',Pants:'Black',Stripe:'Same as shirt',Hat:'Red'}};   /* DW 2026-11-30: Juno = John Williams' uniform; DW 2026-12-01: Shore OL gold shirt + black pants */
const FPOS=['P','C','1B','2B','MI','SS','3B','LF','CF','RF'];
function fielderFor(p,pos){ const t=(p.field||{})[pos]; if(!t) return null; const fv=TV_[t]??50, sp=p.speed??50, rng=Math.round((fv+sp)/2), arm=TV_[(p.abil||{}).Arm]??50, nr=v=>Object.keys(TV_).reduce((a,b)=>Math.abs(TV_[b]-v)<Math.abs(TV_[a]-v)?b:a);
  return {name:p.name,lefty:false,range:rng,arm,field:fv,fieldTier:t,firstStep:rng,diving:fv,hands:fv,throwAcc:arm,error:fv,speed:sp,tiers:{Range:nr(rng),Arm:(p.abil||{}).Arm,Speed:(p.abil||{}).Speed,'First Step':nr(rng),Diving:t,Hands:t,'Throw Accuracy':(p.abil||{}).Arm,'Error %':t,[pos]:t}}; }
function teamSetLineup(t,list){ try{ const pool=new Map(t.all.map(p=>[p.name,p])), L=(list||[]).map(x=>pool.get(x[0])?[pool.get(x[0]),x[1]]:null).filter(Boolean);
  if(L.length<10 || !FPOS.every(q=>L.filter(x=>x[1]===q).length===1) || L.some(x=>!FPOS.includes(x[1]) && x[1]!=='EH')) return false;
  for(const p of t.all) p.pos='BN'; for(const [p,q] of L) p.pos=q; t.lineup=L.map(x=>x[0]); const R=t.roster, D0=t.rosterDef;
  for(const q of FPOS){ const p=L.find(x=>x[1]===q)[0]; R[q]=(D0[q] && D0[q].name===p.name) ? D0[q] : (fielderFor(p,q) || Object.assign({},D0[q],{name:p.name})); }
  const pp=L.find(x=>x[1]==='P')[0], A=pp.abil||{}; R._pitcher=(D0._pitcher && D0._pitcher.name===pp.name) ? D0._pitcher : {name:pp.name, control:A.Control||'Major', accuracy:TV_[A.Control]??85, experience:TV_[A.Experience]??85};
  const b=t.lineup[0]; R._batter={name:b.name, speed:b.speed, speedTier:(b.abil||{}).Speed||'Major'}; return true; }catch(e){ console.error('lineup',e); return false; } }
window.teamSetLineup=teamSetLineup; window.TEAM_UNI=TEAM_UNI;
window.teamsPick=function(v,h){ try{ localStorage.setItem('sbVisTeam',v); localStorage.setItem('sbHomeTeam',h); localStorage.setItem('sbVisitors',v); let u={}; try{ u=JSON.parse(localStorage.getItem('sbUniform')||'{}')||{}; }catch(e){}
  const a=TEAM_UNI[v], b=TEAM_UNI[h]; if(a){ u.batShirt=a.Shirt; u.batPants=a.Pants; u.batStripe=a.Stripe||'Same as shirt'; u.batHat=a.Hat||'Same as shirt'; if(a.Pipe){ u.batPipe=a.Pipe; u.batStripe2=a.Stripe2||'White'; } } if(b){ u.fldShirt=b.Shirt; u.fldPants=b.Pants; u.fldStripe=b.Stripe||'Same as shirt'; u.fldHat=b.Hat||'Same as shirt'; if(b.Pipe){ u.fldPipe=b.Pipe; u.fldStripe2=b.Stripe2||'White'; } } localStorage.setItem('sbUniform',JSON.stringify(u)); }catch(e){} };   /* each team in its own colours */
const TEAMS=[{name:'Dan Smith', cap:'DAN SMITH', roster:ROSTER, lineup:ROSTER._lineup.slice(), bench:[]}, {name:'Resmondo', cap:'RESMONDO', roster:ROSTER_RES, lineup:ROSTER_RES._lineup.slice(), bench:T4['Resmondo bench']},
  {name:'Juno Athletics', cap:'JUNO', roster:T4['Juno Athletics'], lineup:T4['Juno Athletics']._lineup.slice(), bench:T4['Juno Athletics']._bench}, {name:'Shore OL', cap:'SHORE OL', roster:T4['Shore OL'], lineup:T4['Shore OL']._lineup.slice(), bench:T4['Shore OL']._bench}];
{ const X=['William Scott','Cody Herring'], J=TEAMS.find(t=>t.name==='Juno Athletics'); if(J){ J.lineup=J.lineup.filter(p=>!X.includes(p.name)); J.bench=(J.bench||[]).filter(p=>!X.includes(p.name)); } }   /* DW 2026-12-01: red in the sheet = not in the game */
/* DW 2026-12-05 Salary Cap Tournament: while one is on, its drafted teams join TEAMS (players copied from their real teams), each in its drafted uniform */
try{ const CA=JSON.parse(localStorage.getItem('sbCapActive')||'null');
  if(CA&&Array.isArray(CA.teams)){ const src=new Map(); TEAMS.forEach(t=>(t.lineup.concat(t.bench||[])).forEach(p=>{ if(p&&!src.has(p.name)) src.set(p.name,{p,t}); })); (window.__GUESTS||[]).forEach(p=>{ if(p&&!src.has(p.name)) src.set(p.name,{p,t:null}); });
    CA.teams.forEach(ct=>{ if(!ct||TEAMS.some(t=>t.name===ct.name)) return; const L=(ct.order||[]).map(n=>src.get(n)).filter(Boolean); if(L.length<10) return; const base=L.map(x=>x.t).find(Boolean)||TEAMS[0];
      const lineup=L.map(x=>Object.assign({},x.p,{pos:(ct.pos||{})[x.p.name]||'EH'}));
      TEAMS.push({name:ct.name, cap:String(ct.name).toUpperCase(), roster:Object.assign({},base.roster), lineup, bench:[], capDef:lineup.map(p=>[p.name,p.pos]), capTeam:1});
      const U=ct.uni; if(U&&U.rgb){ const nm=k=>ct.name+' '+k, n=U.nPipe|0; TEAM_UNI[ct.name]={Shirt:nm('shirt'),Pants:nm('pants'),Hat:nm('hat'),Stripe:n?nm('stripe'):'Same as pants',Stripe2:nm('stripe2'),Pipe:n?nm('piping'):'None'}; } else if(TEAM_UNI[base.name]) TEAM_UNI[ct.name]=TEAM_UNI[base.name]; }); } }catch(e){ console.error('cap teams',e); }

TEAMS.forEach(t=>{ t.rosterDef={...t.roster}; t.all=t.lineup.concat(t.bench||[]); t.def=t.lineup.map(p=>[p.name,p.pos]); if(DW_LU[t.name] && teamSetLineup(t,DW_LU[t.name])) t.def=DW_LU[t.name]; let sv=null; try{ sv=(JSON.parse(localStorage.getItem('sbLineups')||'{}')||{})[t.name]; }catch(e){} if(sv) teamSetLineup(t,sv); t.lineup0=t.all.slice(); }); TEAMS.forEach(t=>{ if(t.capDef && teamSetLineup(t,t.capDef)) t.lineup0=t.all.slice(); });   /* DW 2026-11-26: his saved lineup is the team's lineup */
try{ const nm=TEAMS.map(t=>t.name); let v=localStorage.getItem('sbVisTeam'), h=localStorage.getItem('sbHomeTeam'); if(!nm.includes(v)) v=localStorage.getItem('sbVisitors')==='Resmondo'?'Resmondo':'Dan Smith'; if(!nm.includes(h)||h===v) h=(v==='Dan Smith')?'Resmondo':(v==='Resmondo'?'Dan Smith':nm.find(n=>n!==v));
  const V=TEAMS.find(t=>t.name===v), Hh=TEAMS.find(t=>t.name===h), rest=TEAMS.filter(t=>t!==V&&t!==Hh); TEAMS.splice(0,TEAMS.length,V,Hh,...rest); }catch(e){}   /* [0] visitors, [1] home, then the others */   /* DW 2026-11-24: the real lineups, kept for the home screen */
   /* the Visitors / Home menus */
for(const t of TEAMS) for(const p of t.lineup0) p.teamName=t.name;
setTimeout(()=>{ try{ if(window.__derbySetup) window.__derbySetup(); if(window.__bpSetup) window.__bpSetup(); }catch(e){ console.error('derby',e); } try{ if(LINEUP[0]!==batTeam().lineup[0]) newGame(); }catch(e){}   /* teams were switched and no saved game put them in place */
  try{ if(window.__homeHold) window.__homeIntro=1; else if(!window.__derbyOn && !window.__bpOn) introStart(); }catch(e){ console.error('intro',e); try{ window.__intro={done:true}; }catch(_){} } },0);
function otherStart(){ return {order:TEAMS[1].lineup.length-1, runs:0, innRuns:[], hrs:0, fresh:1}; }
let HR_LIMIT=16; try{ const v=localStorage.getItem('sbHrLimit'); if(v!==null && v!=='') HR_LIMIT=parseInt(v)||0; }catch(e){}
S.hrs=0; function teamHrs(i){ return (i===(S.half?1:0)?S.hrs:(S.other||{}).hrs)|0; }
S.half=0; S.other=otherStart();   /* half 0 = top (visitors bat), 1 = bottom (home bats). S.order/runs/innRuns belong to the team at bat; S.other holds the team in the field */
function batTeam(){ return TEAMS[S.half?1:0]; } function fldTeam(){ return TEAMS[S.half?0:1]; }
function teamRuns(i){ return i===(S.half?1:0)?S.runs:S.other.runs; }
function scoreText(){ return `${TEAMS[0].name} ${teamRuns(0)}, ${TEAMS[1].name} ${teamRuns(1)}`; }
let GLOVES={}; try{ GLOVES=JSON.parse(localStorage.getItem('sbGloves')||'{}')||{}; }catch(e){}
const GLOVE_NAMES={tan:'Tan', brown:'Brown', dark:'Dark brown', black:'Black', red:'Red', blue:'Blue', grey:'Grey'};
window.__jerseyNo=n=>{ try{ for(const t of TEAMS){ const p=t.lineup.find(q=>q.name===n); if(p) return (p.prof||{}).no||p.no||''; } }catch(e){} return ''; };   /* DW 2026-12-22: the real number on a runner's back */
function sendDefense(){ try{ if(typeof F3D==='undefined' || !F3D.ready) return; const r=fldTeam().roster, o={}; for(const k in r) if(k[0]!=='_') o[k]=Object.assign({},r[k],{glove:GLOVES[r[k].name]||'tan', no:((fldTeam().lineup.find(p=>p.name===r[k].name)||{}).prof||{}).no||''}); F3D.call('setDefense',{roster:o, half:S.half?1:0}); }catch(e){} }
const SPRSETS={};
function sprBuild(){ const R=window.__RAWSPR; if(!R) return null; let a=uniRecolor(R.a,'bat',MM(META.batterA,R.a)), b=uniRecolor(R.b,'bat',MM(META.batterB,R.b)), b4=uniRecolor(R.b4,'bat',MM(META.batter4,R.b4)), p=uniRecolor(R.p,'fld');
  const o={batter4:NIGHT?relightTop(b4,META.batter4):b4, batterA:NIGHT?relightTop(a,META.batterA):a, batterB:NIGHT?relightTop(b,META.batterB):b, pitcher:NIGHT?pitMatch(relight(p),R.p):p};
  if(PHONE_LITE){ o.batterA=liteImg(o.batterA,0.5); o.batterB=liteImg(o.batterB,0.5); o.batter4=liteImg(o.batter4,0.5); } return o; }
function sidesUniform(){ const h=S.half?1:0; for(const q of ['Shirt','Pants','Stripe','Hat','Pipe','Stripe2']){ UNI['bat'+q]=h?UNI0['fld'+q]:UNI0['bat'+q]; UNI['fld'+q]=h?UNI0['bat'+q]:UNI0['fld'+q]; }
  try{ if(!window.__RAWSPR) return; const set=SPRSETS[h]||(SPRSETS[h]=sprBuild()); if(set) Object.assign(IMG,set); }catch(e){ console.error('sides uniform',e); } }
function applySides(){ LINEUP.splice(0,LINEUP.length,...batTeam().lineup); if(typeof applyPitcher==='function'){ try{ const _p=window.rpPitcherFor(fldTeam()), A=_p&&_p.abil; applyPitcher(A&&A.Control ? {name:_p.name, control:A.Control, accuracy:TV_[A.Control]??85, experience:TV_[A.Experience]??85} : fldTeam().roster._pitcher); }catch(e){} } rpWarm(); sidesUniform(); sendDefense(); }
let RUNRULE={on:true, r:[[30,3],[20,4],[15,5]]}; try{ const o=JSON.parse(localStorage.getItem('sbRunRule')||'null'); if(o && Array.isArray(o.r)) RUNRULE=o; }catch(e){}
function rrNeed(inn){ let need=Infinity; if(RUNRULE.on) for(const [x,n] of RUNRULE.r){ if(x>0 && n>0 && inn>=n) need=Math.min(need,x); } return need; }   /* runs ahead needed to end it after this many innings */
function rrFinal(){ if(!RUNRULE.on) return false; const v=teamRuns(0), h=teamRuns(1);
  if(S.half===1) return h-v>=rrNeed(S.inning);   /* home team ahead by enough: no need to finish (or play) the bottom half */
  const vs=S.innStart|0; return S.inning>1 && Math.abs(h-vs)>=rrNeed(S.inning-1); }   /* checked on the score when the last full inning ended */
function rrN(){ return S.half===1?rrNeed(S.inning):rrNeed(S.inning-1); }
function endCall(){ const v=teamRuns(0), h=teamRuns(1), w=(v>h?TEAMS[0]:TEAMS[1]).name, hi=Math.max(v,h), lo=Math.min(v,h);
  return rrFinal()&&isFinite(rrN()) ? `That is the ball game. ${w} wins by the ${rrN()} run rule, ${hi} to ${lo}.` : `That is the ball game. ${w} wins it, ${hi} to ${lo}.`; }   /* DW 2026-11-22 */
function gameFinal(){ const v=teamRuns(0), h=teamRuns(1); return (S.half===1 && S.inning>=7 && h>v) || (S.half===0 && S.inning>7 && h!==v) || rrFinal(); }
function finalText(){ const v=teamRuns(0), h=teamRuns(1); return `<b>FINAL: ${scoreText()}.</b> ${(v>h?TEAMS[0]:TEAMS[1]).name} wins. Press New game to play again.`; }
function dueCall(){ const T=batTeam(), L=T.lineup, n=L.length||1, nm=[0,1,2].map(k=>L[(S.order+k)%n]).filter(Boolean).map(p=>p.name);
  return (S.half?'Bottom':'Top')+' of the '+innLabel(S.inning).toLowerCase()+'. Due up '+(nm.length>1?nm.slice(0,-1).join(', ')+' and '+nm[nm.length-1]:nm[0]||'')+'.'; }   /* DW 2026-11-22 */
function introHalf(noField,now){ try{ const o1=now?0:1; const D=document, esc=t=>String(t==null?'':t).replace(/[<&>]/g,''), T=batTeam(), F=fldTeam(), c='rgb('+(UNI_COLORS[UNI0.fldShirt]||[0,119,200]).join(',')+')'; PB.ok=false;
    const nL=T.lineup.length||1, due=new Set([0,1,2].map(k=>(((S.order+o1+k)%nL)+nL)%nL));   /* the order moves on right after this card is built */
    const rows=T.lineup.map((p,i)=>'<div class="row'+(noField&&due.has(i)?' due':'')+'" style="animation-delay:'+(0.15+i*0.09).toFixed(2)+'s'+(noField&&due.has(i)?';background:linear-gradient(#cfe6ff,#ff4d5a)':(noField?';opacity:.7':''))+'"><span class="n">'+(i+1)+'</span><span class="ps">'+esc(p.pos||'EH')+'</span><span class="nm">'+esc(p.name)+(noField&&i===(((S.order+o1)%nL)+nL)%nL?' &#9664; DUE UP':'')+'</span><span class="no">'+(p.prof&&p.prof.no?'#'+esc(p.prof.no):'')+'</span></div>').join('');
    const el=D.createElement('div'); el.className='intro out'; el.innerHTML='<div class="pane on"><div class="inLine" style="--c:'+c+'"><div class="hd"><b>'+teamLogoImg(T.name,'1.25em')+esc(T.cap||T.name.toUpperCase())+'</b><span>'+(noField?(S.half?'BOTTOM ':'TOP ')+innLabel(S.inning):'STARTING LINEUP')+'</span></div>'+rows+'</div></div><button class="inSkip" type="button">Skip</button>';
    let done=false, fv=false; const TM=[], later=(f,ms)=>TM.push(setTimeout(f,ms));
    const fin=()=>{ if(done) return; done=true; TM.forEach(clearTimeout); el.remove(); try{ D.querySelectorAll('.inCap').forEach(e=>e.remove()); F3D.call('defTags',false); }catch(e){} if(fv){ try{ setFieldView(false); }catch(e){} } PB.ok=true; if(!now) try{ ANN.say(dueCall(), true); }catch(e){} };
    const field=()=>{ if(done) return; el.classList.add('out'); try{ if(!FIELD_VIEW){ setFieldView(true); fv=FIELD_VIEW; } }catch(e){} if(!FIELD_VIEW){ fin(); return; } try{ sendDefense(); }catch(e){} later(()=>{ try{ F3D.call('defTags',true); }catch(e){} },350);
      const cap=D.createElement('div'); cap.className='inCap'; cap.textContent=(F.cap||F.name.toUpperCase())+' DEFENSE'; D.body.appendChild(cap); later(()=>{ try{ F3D.call('defTags','flash'); }catch(e){} },7000); later(fin,8000); };
    const start=()=>{ if(done) return; if(S.playing || S.pitchInFlight){ later(start,400); return; } D.body.appendChild(el); requestAnimationFrame(()=>el.classList.remove('out')); later(noField?fin:field,noField?6000:7000); };
    el.querySelector('.inSkip').onclick=fin; later(start,now?0:3200); if(now) el.dataset.now='1'; later(fin,45000); }catch(e){ PB.ok=true; } }
addEventListener('keydown',e=>{ if((e.key!=='l'&&e.key!=='L') || e.ctrlKey||e.altKey||e.metaKey || /INPUT|SELECT|TEXTAREA/.test((e.target&&e.target.tagName)||'')) return;
  const open=document.querySelector('.intro'); if(open){ const b=open.querySelector('.inSkip'); if(b) b.click(); } else if(!S.playing && !S.pitchInFlight && !gameFinal()) introHalf(true,true); e.preventDefault(); },true);   /* DW 2026-11-22: L shows (or closes) the lineup */
function swapSides(){ const o=S.other||otherStart(); S.other={order:S.order, runs:S.runs, innRuns:S.innRuns, hrs:S.hrs|0, lob:S.lob|0}; S.hrs=o.hrs|0; S.lob=o.lob|0;
  S.half=S.half?0:1; if(!S.half) S.inning++; S.order=o.order; S.runs=o.runs; S.innRuns=o.innRuns||[]; S.innStart=S.runs; applySides(); if(o.fresh) S.order=LINEUP.length-1;   /* DW 2026-12-01: leadoff man first (the next line moves on one) */ if(!gameFinal()){ if(S.half===1 && S.inning===1) introHalf(false); else setTimeout(()=>{ try{ if(!gameFinal()) ANN.say(dueCall(), false); }catch(e){} },2600); }   /* DW 2026-11-22: between innings just say the next 2 (L shows the lineup) */   /* the home team's first time up: its lineup, then the visitors in the field */
  const vis=teamRuns(0), home=teamRuns(1); let fin='';
  if(gameFinal()) fin=` <b>${rrFinal()?'Run rule. ':''}FINAL after ${S.half?S.inning:S.inning-1}: ${scoreText()}.</b> Press New game to play again.`; if(fin) setTimeout(()=>{ if(gameFinal()) showBox(true); }, 3500);
  log($('log').innerHTML+` <b>Three outs, side retired.</b> ${S.half?'Bottom':'Top'} of the ${innLabel(S.inning).toLowerCase()}, ${batTeam().name} batting. ${scoreText()}.`+fin);
  ANN.say(fin?endCall():`And that will retire the side. ${batTeam().name} coming to bat.`); }
const POSFULL={EH:'extra hitter',P:'pitcher',C:'catcher','1B':'first baseman','2B':'second baseman',MI:'middle infielder',SS:'shortstop','3B':'third baseman',LF:'left fielder',CF:'center fielder',RF:'right fielder'};
S.order=0; S.bases=[null,null,null,null]; S.runs=0; let lastRunnersSent='';
function sendRunners(){ const j=JSON.stringify(S.bases); if(F3D.ready && j!==lastRunnersSent && !S.playing){ lastRunnersSent=j; F3D.call('setRunners', S.bases); } }
function basesText(){ const o=[1,2,3].filter(b=>S.bases[b]).map(b=>['','1st','2nd','3rd'][b]); return o.length?o.join(' & '):'bases empty'; }
S.box={}; S.inning=1; S.innRuns=[]; S.innStart=0; S.paLog={}; S.paText=null;   /* DW 2026-11-18: innings and each man's at-bats for the board's batter card */
function innLabel(i){ const s=['TH','ST','ND','RD'][(i%100>10&&i%100<14)?0:Math.min(i%10,4)%4]||'TH'; return i+(i%10>3||i%10===0?'TH':s); }
function ofSide(sp){ return sp<-15?'LF':sp>15?'RF':'CF'; }
function ifSide(sp){ return sp<-30?'3B':sp<-10?'SS':sp<10?'MI':sp<30?'2B':'1B'; }
function boardLS(){ const bi=S.half?1:0, n=Math.max(7,S.inning); return TEAMS.map((t,i)=>{ const src=i===bi?(()=>{ const a=S.innRuns.slice(); a[S.inning-1]=S.runs-S.innStart; return a; })():((S.other||{}).innRuns||[]).slice();
    return {name:t.cap, up:i===bi, inn:Array.from({length:n},(_,k)=>(k<S.inning-1 || (k===S.inning-1 && (i===0 || S.half===1)))?(src[k]|0):null), r:teamRuns(i), hr:teamHrs(i), lob:(i===bi?S.lob:(S.other||{}).lob)|0}; }); }
function boardLine(n){ const x=BOX(n); return `${x.H}-${x.AB}`; }
let lastCardName=null;
function sendCard(){ try{ if(typeof F3D==='undefined' || !F3D.ready) return; const b=curBatter(), c=b.conf||{}, L=line(c), f=v=>v>=1?v.toFixed(3):v.toFixed(3).slice(1);
  const obp=Number(L.OBP)||parseFloat(L.OBP)||0, slg=parseFloat(L.SLG)||0;
  S.innRuns[S.inning-1]=S.runs-S.innStart; let hits=0; for(const p of LINEUP) hits+=(S.box[p.name]||{}).H||0;
  const X=BOX(b.name); const d={bug:{balls:CB(), strikes:CS(), half:S.half?1:0, inning:S.inning, vn:TEAMS[0].cap, hn:TEAMS[1].cap, vis:teamRuns(0), home:teamRuns(1), outs:S.outs, bases:[!!S.bases[1],!!S.bases[2],!!S.bases[3]], lim:HR_LIMIT, hrv:teamHrs(0), hrh:teamHrs(1)}, team:batTeam().cap, name:b.name, pos:b.pos, obp:f(obp), hr:L.HR, rbi:L.RBI, today:{H:X.H,AB:X.AB,HR:X.HR,RBI:X.RBI}, pa:(S.paLog[b.name]||[]).map(r=>({inn:innLabel(r.inn), txt:r.txt})),
    lineup:LINEUP.map(p=>({name:p.name, line:boardLine(p.name), up:p.name===b.name})), innings:S.innRuns.slice(), runs:S.runs, hits, outs:S.outs}; try{ d.ls=boardLS(); }catch(e){}
  if(b.name!==lastCardName && photoFor(b.name)){ d.photo=photoPick(b.name); d.real=true; lastCardName=b.name; }   /* DW: his profile picture goes on the board when he has one */
  else if(b.name!==lastCardName){ try{ const _g=b.name==='Greg Connell'&&IMG.greg, img=_g?IMG.greg:b.lefty?IMG.batterA:IMG.batter4, rr=_g?META.greg[0]:b.lefty?META.batterA[0]:META.batter4[0];   /* his stance, waist up */
      if(img&&rr){ const h=Math.round(rr[3]*0.55), k=Math.min(1,700/h), cc=document.createElement('canvas'); cc.width=Math.round(rr[2]*k); cc.height=Math.round(h*k); cc.getContext('2d').drawImage(img,rr[0],rr[1],rr[2],h,0,0,cc.width,cc.height); d.photo=cc.toDataURL('image/png'); } }catch(e){} lastCardName=b.name; }
  F3D.call('setBoardCard', d); }catch(e){} }
function BOX(n){ return S.box[n]||(S.box[n]={PA:0,AB:0,R:0,H:0,'1B':0,'2B':0,'3B':0,HR:0,RBI:0,BB:0,K:0}); }
function hitOf(x,b){ x.H++; x[['','1B','2B','3B','HR'][Math.max(1,Math.min(4,b))]]++; }
function scored(names){ for(const n of names) BOX(n).R++; }
function strikeoutStat(){ const x=BOX(curBatter().name); x.PA++; x.AB++; x.K++; try{ const c=fldTeam().roster.C; if(c&&c.name){ const y=BOX(c.name); y.PO=(y.PO|0)+1; } }catch(e){} }   /* a strikeout is the catcher's putout, as in the big leagues */
function renderBox(){ const el=$('teamBox'); if(!el) return; try{ $('stage').classList.toggle('lefty', !!curBatter().lefty); }catch(e){} const cols=['OB','PA','1B','2B','3B','HR','RBI','R','BB'], tot=Object.fromEntries(cols.map(c=>[c,0])), up=curBatter().name;   /* DW: Batter, On Base, PA, 1B, 2B, 3B, HR, RBI, Runs, BB */
  const rows=LINEUP.map(p=>{ const x=Object.assign({},BOX(p.name)); x.OB=x.H+x.BB; cols.forEach(c=>tot[c]+=x[c]); return `<tr${p.name===up?' class="up"':''}><td><span class="pname" data-name="${p.name}">${p.name}</span></td>${cols.map(c=>`<td>${x[c]}</td>`).join('')}</tr>`; }).join('');
  el.innerHTML=`<table><caption>${batTeam().cap} · THIS GAME</caption><tr><th>Batter</th>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rows}<tr class="tot"><td>Team OB% <span class="obp">${(()=>{ const v=tot.PA?tot.OB/tot.PA:0; return v>=1?'1.000':v.toFixed(3).slice(1); })()}</span></td>${cols.map(c=>`<td>${tot[c]}</td>`).join('')}</tr></table>`; }
function basesSay(wasLoaded){ const b=S.bases, k=(b[1]?1:0)+(b[2]?2:0)+(b[3]?4:0); if(wasLoaded) return 'That forces in a run, and the bases are still loaded.';
  return ({1:'Runner on first.',2:'Runner on second.',3:'First and second.',4:'Runner on third.',5:'Runners on the corners.',6:'Second and third.',7:'Bases loaded.'})[k]||''; }   /* DW 2026-11-22 */
function walkDiamond(){ const D=document, b=S.bases, on=i=>b[i]?'#ff4d5a':'rgba(255,255,255,.18)'; D.querySelectorAll('.wkDia').forEach(e=>e.remove());
  const el=D.createElement('div'); el.className='wkDia'; el.style.cssText='position:fixed;left:50%;top:22%;transform:translate(-50%,-50%) scale(.85);z-index:9000;pointer-events:none;opacity:0;transition:opacity .2s,transform .2s;background:rgba(12,18,26,.82);border:2px solid #c9d1da;border-radius:14px;padding:10px 14px 6px;text-align:center;font:800 14px system-ui,sans-serif;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.6)';
  const sq=(x,y,c)=>'<rect x="'+(x-11)+'" y="'+(y-11)+'" width="22" height="22" transform="rotate(45 '+x+' '+y+')" fill="'+c+'" stroke="#fff" stroke-width="2"/>';
  el.innerHTML='<svg width="120" height="92" viewBox="0 0 120 92">'+sq(60,18,on(2))+sq(98,52,on(1))+sq(22,52,on(3))+'<path d="M52 80 h16 v6 l-8 6 l-8 -6 z" fill="#fff"/></svg><div style="letter-spacing:.06em">WALK</div>';
  D.body.appendChild(el); requestAnimationFrame(()=>{ el.style.opacity='1'; el.style.transform='translate(-50%,-50%) scale(1)'; });
  setTimeout(()=>{ el.style.opacity='0'; setTimeout(()=>el.remove(),250); },1500); }
function walkBatter(){ const b=curBatter(), me={name:b.name, speed:b.speed}; BOX(b.name).BB++; BOX(b.name).PA++; if(S.bases[1]){ if(S.bases[2]){ if(S.bases[3]){ S.runs++; scored([S.bases[3].name]); BOX(b.name).RBI++; } S.bases[3]=S.bases[2]; } S.bases[2]=S.bases[1]; } S.bases[1]=me; }
function curBatter(){ return LINEUP[S.order%LINEUP.length]; }
function tierOf(v){ let best=0,bd=1e9; TIERS.forEach((t,i)=>{ const d=Math.abs(TIER_VALUE[t]-v); if(d<bd){bd=d;best=i;} }); return best; }
/* DW 2026-11-19: the stat line a park plays by: baseball fields (big parks) or non-baseball fields (season minus baseball fields; Deaconess) */
const DERBY_SOFT_STATS=false;   /* DW 2026-12-22: the HR derby uses baseball-field stats on every field for now. true = softball fields (NONBF_PARKS) use SOFT_STATS in the derby again */
const NONBF_PARKS=['dea','deaReal','dea2Real','swe','swe2','lv','lv2','cin','cin2'];   /* softball fields. softfields 2026-12-22 (DW): these follow Deaconess; Sandy Springs stays a baseball field for power for now (DW), and so does The Pif Field (DW 12-22) */
/* softfields 2026-12-22 (DW: "the same 2023 through 2026"): Conference season totals 2023-2026 with every team (by player ID) minus the 2023-2026 baseball-field games */
const SOFT_STATS={"Josh Cardwell":{"GM":138,"PA":674,"AB":643,"H":469,"1B":165,"2B":61,"3B":2,"HR":241,"RBI":559,"R":445,"BB":34},"David Chabut":{"GM":36,"PA":164,"AB":156,"H":116,"1B":46,"2B":23,"3B":0,"HR":47,"RBI":107,"R":100,"BB":8},"Josh Fyffe":{"GM":122,"PA":611,"AB":559,"H":413,"1B":145,"2B":70,"3B":13,"HR":185,"RBI":440,"R":402,"BB":56},"Scott Hartling":{"GM":115,"PA":527,"AB":497,"H":369,"1B":128,"2B":57,"3B":10,"HR":174,"RBI":394,"R":369,"BB":33},"Dagmar Pena":{"GM":118,"PA":560,"AB":531,"H":371,"1B":127,"2B":50,"3B":9,"HR":185,"RBI":439,"R":340,"BB":30},"Greg Popatak":{"GM":79,"PA":347,"AB":309,"H":224,"1B":106,"2B":67,"3B":1,"HR":50,"RBI":148,"R":225,"BB":39},"Adrian Ramos":{"GM":65,"PA":279,"AB":259,"H":168,"1B":70,"2B":23,"3B":13,"HR":62,"RBI":155,"R":166,"BB":21},"Jordan Robinson":{"GM":118,"PA":535,"AB":488,"H":319,"1B":116,"2B":57,"3B":12,"HR":134,"RBI":338,"R":304,"BB":48},"Casey Scoggins":{"GM":66,"PA":262,"AB":257,"H":157,"1B":83,"2B":37,"3B":11,"HR":26,"RBI":102,"R":128,"BB":7},"Zach Carter":{"GM":53,"PA":227,"AB":220,"H":141,"1B":55,"2B":23,"3B":9,"HR":54,"RBI":148,"R":122,"BB":7},"Nick Day":{"GM":138,"PA":656,"AB":619,"H":448,"1B":179,"2B":63,"3B":3,"HR":203,"RBI":460,"R":399,"BB":37},"Chris Greinert":{"GM":152,"PA":771,"AB":739,"H":473,"1B":193,"2B":66,"3B":5,"HR":209,"RBI":512,"R":420,"BB":35},"Jarod Kashner":{"GM":71,"PA":286,"AB":258,"H":163,"1B":80,"2B":23,"3B":2,"HR":58,"RBI":123,"R":153,"BB":28},"Tyler Lindsay":{"GM":32,"PA":146,"AB":134,"H":89,"1B":41,"2B":20,"3B":2,"HR":26,"RBI":84,"R":87,"BB":12},"William Marable":{"GM":129,"PA":531,"AB":462,"H":250,"1B":165,"2B":54,"3B":15,"HR":16,"RBI":152,"R":227,"BB":69},"Anthony Ottrando":{"GM":77,"PA":330,"AB":286,"H":175,"1B":82,"2B":26,"3B":5,"HR":62,"RBI":165,"R":187,"BB":44},"Jacob Zachmann":{"GM":30,"PA":107,"AB":88,"H":55,"1B":16,"2B":14,"3B":1,"HR":24,"RBI":78,"R":59,"BB":19},"Tanai Alston":{"GM":109,"PA":447,"AB":396,"H":235,"1B":112,"2B":48,"3B":6,"HR":69,"RBI":206,"R":234,"BB":51},"Edmund Cheatham":{"GM":69,"PA":249,"AB":232,"H":128,"1B":81,"2B":15,"3B":6,"HR":26,"RBI":80,"R":111,"BB":19},"Kyle Weseloh":{"GM":43,"PA":179,"AB":161,"H":106,"1B":41,"2B":10,"3B":2,"HR":53,"RBI":125,"R":107,"BB":18},"Gary Levesque":{"GM":29,"PA":130,"AB":128,"H":91,"1B":41,"2B":24,"3B":2,"HR":24,"RBI":87,"R":78,"BB":2},"Mossy Mueller":{"GM":47,"PA":206,"AB":194,"H":120,"1B":64,"2B":20,"3B":1,"HR":35,"RBI":88,"R":101,"BB":12},"Adam Kaminski":{"GM":95,"PA":447,"AB":371,"H":238,"1B":99,"2B":47,"3B":5,"HR":87,"RBI":234,"R":262,"BB":77},"Chase Churchill":{"GM":26,"PA":86,"AB":75,"H":39,"1B":15,"2B":9,"3B":2,"HR":13,"RBI":38,"R":40,"BB":11},"Francis Fisk":{"GM":93,"PA":390,"AB":339,"H":235,"1B":82,"2B":26,"3B":0,"HR":127,"RBI":311,"R":249,"BB":51},"Isaiah Worlow":{"GM":73,"PA":343,"AB":289,"H":176,"1B":100,"2B":28,"3B":2,"HR":46,"RBI":141,"R":204,"BB":55},"Kyle Slicker":{"GM":87,"PA":396,"AB":371,"H":251,"1B":93,"2B":50,"3B":2,"HR":106,"RBI":242,"R":231,"BB":25},"Nathan McGray":{"GM":43,"PA":185,"AB":175,"H":103,"1B":32,"2B":23,"3B":1,"HR":47,"RBI":116,"R":93,"BB":11},"Joe Boland":{"GM":146,"PA":732,"AB":633,"H":464,"1B":159,"2B":52,"3B":7,"HR":246,"RBI":523,"R":501,"BB":104},"Daniel Kirkwood":{"GM":130,"PA":640,"AB":569,"H":401,"1B":232,"2B":73,"3B":8,"HR":88,"RBI":289,"R":390,"BB":72},"Carlin Yoder":{"GM":81,"PA":371,"AB":319,"H":219,"1B":93,"2B":59,"3B":6,"HR":61,"RBI":178,"R":227,"BB":53},"Steven Hendrickson":{"GM":94,"PA":405,"AB":373,"H":221,"1B":88,"2B":44,"3B":6,"HR":83,"RBI":244,"R":227,"BB":36},"Kyle Pearson (FL)":{"GM":143,"PA":695,"AB":643,"H":471,"1B":149,"2B":84,"3B":10,"HR":228,"RBI":503,"R":471,"BB":56},"Ryan Ramirez":{"GM":128,"PA":627,"AB":573,"H":398,"1B":155,"2B":36,"3B":4,"HR":203,"RBI":508,"R":370,"BB":57},"Tyler Cowles":{"GM":130,"PA":630,"AB":537,"H":368,"1B":167,"2B":68,"3B":4,"HR":129,"RBI":345,"R":371,"BB":93},"Joseph Kampfer":{"GM":142,"PA":650,"AB":627,"H":417,"1B":205,"2B":97,"3B":15,"HR":100,"RBI":328,"R":361,"BB":24},"Kyle Miller":{"GM":80,"PA":220,"AB":211,"H":128,"1B":48,"2B":21,"3B":4,"HR":55,"RBI":134,"R":121,"BB":12},"Terry Lambright":{"GM":140,"PA":708,"AB":658,"H":505,"1B":205,"2B":89,"3B":16,"HR":195,"RBI":492,"R":474,"BB":53},"Canaan Baum":{"GM":123,"PA":545,"AB":461,"H":291,"1B":112,"2B":71,"3B":6,"HR":102,"RBI":294,"R":328,"BB":85},"Jarred Vanderhoof":{"GM":22,"PA":110,"AB":103,"H":73,"1B":27,"2B":24,"3B":1,"HR":21,"RBI":67,"R":78,"BB":7},"Jake Hathaway":{"GM":129,"PA":644,"AB":589,"H":422,"1B":164,"2B":89,"3B":23,"HR":146,"RBI":359,"R":394,"BB":55},"Orlando Castillo":{"GM":154,"PA":720,"AB":695,"H":473,"1B":226,"2B":78,"3B":4,"HR":165,"RBI":443,"R":414,"BB":27},"Zachary Sterry":{"GM":49,"PA":216,"AB":204,"H":142,"1B":70,"2B":14,"3B":2,"HR":56,"RBI":130,"R":134,"BB":15},"Adam Ussery":{"GM":156,"PA":747,"AB":695,"H":462,"1B":219,"2B":99,"3B":10,"HR":134,"RBI":407,"R":439,"BB":54},"David Yoder":{"GM":128,"PA":603,"AB":528,"H":367,"1B":171,"2B":77,"3B":8,"HR":111,"RBI":336,"R":368,"BB":78},"Orlando Olivera":{"GM":139,"PA":695,"AB":660,"H":482,"1B":171,"2B":72,"3B":8,"HR":231,"RBI":564,"R":451,"BB":37},"Jason Martel":{"GM":111,"PA":538,"AB":478,"H":334,"1B":162,"2B":39,"3B":3,"HR":130,"RBI":316,"R":334,"BB":62},"Chris Seise":{"GM":31,"PA":152,"AB":150,"H":106,"1B":45,"2B":22,"3B":3,"HR":36,"RBI":96,"R":90,"BB":2},"Cole Campbell":{"GM":34,"PA":117,"AB":97,"H":61,"1B":28,"2B":11,"3B":2,"HR":20,"RBI":57,"R":70,"BB":20},"Arlis Miller":{"GM":139,"PA":776,"AB":695,"H":517,"1B":184,"2B":127,"3B":22,"HR":184,"RBI":492,"R":544,"BB":81},"Jeremy Fry":{"GM":134,"PA":728,"AB":636,"H":446,"1B":213,"2B":97,"3B":13,"HR":123,"RBI":384,"R":481,"BB":95},"Tyler Ervine":{"GM":127,"PA":697,"AB":660,"H":500,"1B":203,"2B":75,"3B":1,"HR":221,"RBI":559,"R":506,"BB":42},"Joe Bennett":{"GM":140,"PA":763,"AB":759,"H":551,"1B":191,"2B":104,"3B":10,"HR":246,"RBI":536,"R":507,"BB":10},"Austyn Dawe":{"GM":131,"PA":736,"AB":703,"H":504,"1B":202,"2B":107,"3B":7,"HR":188,"RBI":491,"R":489,"BB":35},"Tyler Storey":{"GM":117,"PA":614,"AB":574,"H":386,"1B":168,"2B":57,"3B":6,"HR":155,"RBI":373,"R":363,"BB":43},"Ryan Harvey":{"GM":130,"PA":664,"AB":648,"H":475,"1B":143,"2B":50,"3B":7,"HR":275,"RBI":582,"R":441,"BB":17},"Faron Fry":{"GM":123,"PA":578,"AB":534,"H":381,"1B":163,"2B":69,"3B":3,"HR":146,"RBI":359,"R":372,"BB":45},"Joey Miller":{"GM":94,"PA":390,"AB":336,"H":233,"1B":83,"2B":68,"3B":13,"HR":69,"RBI":234,"R":249,"BB":55},"Brandon Yoder":{"GM":138,"PA":684,"AB":632,"H":436,"1B":154,"2B":120,"3B":22,"HR":140,"RBI":386,"R":432,"BB":54},"Andrew Collins":{"GM":131,"PA":672,"AB":628,"H":458,"1B":169,"2B":69,"3B":4,"HR":216,"RBI":526,"R":452,"BB":46},"Josh Riley":{"GM":142,"PA":817,"AB":730,"H":543,"1B":231,"2B":80,"3B":4,"HR":228,"RBI":545,"R":582,"BB":88},"Anthony Sebastian Acevedo":{"GM":110,"PA":546,"AB":512,"H":383,"1B":152,"2B":98,"3B":9,"HR":124,"RBI":373,"R":376,"BB":36},"Travis Clark":{"GM":135,"PA":746,"AB":660,"H":504,"1B":282,"2B":78,"3B":3,"HR":141,"RBI":420,"R":512,"BB":88},"Kyle Pearson":{"GM":112,"PA":658,"AB":584,"H":495,"1B":234,"2B":74,"3B":3,"HR":184,"RBI":470,"R":492,"BB":76},"Bradley Jones":{"GM":135,"PA":785,"AB":740,"H":548,"1B":268,"2B":89,"3B":10,"HR":181,"RBI":563,"R":546,"BB":47},"Tyler Marshburn":{"GM":153,"PA":863,"AB":744,"H":554,"1B":251,"2B":96,"3B":10,"HR":197,"RBI":562,"R":582,"BB":119},"Jeremy Yates":{"GM":121,"PA":670,"AB":655,"H":500,"1B":194,"2B":92,"3B":19,"HR":195,"RBI":484,"R":474,"BB":18},"Everett Williams":{"GM":95,"PA":506,"AB":469,"H":356,"1B":160,"2B":45,"3B":6,"HR":145,"RBI":402,"R":351,"BB":40},"Daniel Cayton":{"GM":173,"PA":911,"AB":855,"H":609,"1B":251,"2B":110,"3B":7,"HR":241,"RBI":607,"R":601,"BB":59},"Jason Matusik":{"GM":116,"PA":597,"AB":556,"H":408,"1B":183,"2B":59,"3B":5,"HR":161,"RBI":394,"R":403,"BB":41},"Cory Briggs":{"GM":109,"PA":551,"AB":506,"H":371,"1B":142,"2B":81,"3B":7,"HR":141,"RBI":358,"R":374,"BB":50},"Phil Matte":{"GM":101,"PA":534,"AB":507,"H":394,"1B":147,"2B":54,"3B":4,"HR":189,"RBI":493,"R":390,"BB":29},"Heath Barnes":{"GM":143,"PA":740,"AB":688,"H":491,"1B":143,"2B":141,"3B":21,"HR":186,"RBI":508,"R":490,"BB":52},"Austin Andrews":{"GM":98,"PA":448,"AB":407,"H":250,"1B":110,"2B":55,"3B":14,"HR":71,"RBI":192,"R":247,"BB":41},"F Quincy Latimore II":{"GM":84,"PA":386,"AB":365,"H":269,"1B":118,"2B":48,"3B":1,"HR":102,"RBI":251,"R":254,"BB":21},"Steele Lewis":{"GM":125,"PA":677,"AB":664,"H":519,"1B":207,"2B":85,"3B":6,"HR":221,"RBI":502,"R":485,"BB":13},"Bubba Mack":{"GM":120,"PA":639,"AB":593,"H":431,"1B":203,"2B":55,"3B":1,"HR":172,"RBI":406,"R":416,"BB":49},"Bradley Reckart":{"GM":94,"PA":428,"AB":355,"H":234,"1B":135,"2B":27,"3B":4,"HR":68,"RBI":217,"R":246,"BB":74},"Mason Farmer":{"GM":139,"PA":631,"AB":603,"H":428,"1B":152,"2B":88,"3B":12,"HR":176,"RBI":449,"R":393,"BB":28},"Johnathon Williams":{"GM":170,"PA":853,"AB":713,"H":524,"1B":184,"2B":92,"3B":7,"HR":241,"RBI":532,"R":575,"BB":145},"Daniel Herren":{"GM":127,"PA":674,"AB":568,"H":409,"1B":144,"2B":88,"3B":5,"HR":172,"RBI":371,"R":445,"BB":109},"Henry Campbell":{"GM":62,"PA":290,"AB":261,"H":182,"1B":74,"2B":45,"3B":5,"HR":58,"RBI":148,"R":187,"BB":30},"Buddy Wolf":{"GM":136,"PA":723,"AB":650,"H":488,"1B":160,"2B":82,"3B":7,"HR":239,"RBI":589,"R":494,"BB":76},"Filip Cabell-Washington":{"GM":134,"PA":695,"AB":577,"H":453,"1B":190,"2B":77,"3B":5,"HR":181,"RBI":442,"R":492,"BB":118},"Don Walsh":{"GM":142,"PA":722,"AB":707,"H":504,"1B":190,"2B":86,"3B":8,"HR":220,"RBI":513,"R":446,"BB":15},"Greg Connell":{"GM":151,"PA":824,"AB":784,"H":566,"1B":242,"2B":99,"3B":5,"HR":220,"RBI":534,"R":554,"BB":40},"Matthew Valencia":{"GM":122,"PA":533,"AB":468,"H":340,"1B":137,"2B":53,"3B":11,"HR":139,"RBI":357,"R":342,"BB":65},"William Harris":{"GM":143,"PA":644,"AB":613,"H":413,"1B":147,"2B":70,"3B":18,"HR":178,"RBI":453,"R":386,"BB":35},"Jason Branch":{"GM":59,"PA":270,"AB":247,"H":174,"1B":95,"2B":23,"3B":6,"HR":50,"RBI":122,"R":178,"BB":23},"Nicholas Guillen":{"GM":150,"PA":643,"AB":583,"H":374,"1B":172,"2B":76,"3B":6,"HR":120,"RBI":349,"R":356,"BB":61},"Erik Nevoso":{"GM":89,"PA":390,"AB":346,"H":226,"1B":80,"2B":37,"3B":3,"HR":106,"RBI":242,"R":229,"BB":46},"Michal Rainer":{"GM":133,"PA":663,"AB":564,"H":374,"1B":136,"2B":77,"3B":15,"HR":146,"RBI":364,"R":383,"BB":99},"Jerry Williams":{"GM":109,"PA":389,"AB":363,"H":220,"1B":113,"2B":49,"3B":6,"HR":52,"RBI":175,"R":197,"BB":27},"Ryan Honeycutt":{"GM":112,"PA":560,"AB":524,"H":409,"1B":188,"2B":65,"3B":2,"HR":154,"RBI":424,"R":403,"BB":39},"John Radich":{"GM":118,"PA":629,"AB":550,"H":408,"1B":117,"2B":76,"3B":7,"HR":208,"RBI":439,"R":427,"BB":79},"Joseph Capparelli":{"GM":138,"PA":667,"AB":640,"H":471,"1B":145,"2B":78,"3B":12,"HR":236,"RBI":516,"R":400,"BB":32},"Robbie Scott":{"GM":26,"PA":127,"AB":115,"H":80,"1B":25,"2B":22,"3B":8,"HR":25,"RBI":67,"R":77,"BB":12},"Tyler Dickens":{"GM":129,"PA":674,"AB":646,"H":475,"1B":202,"2B":77,"3B":4,"HR":192,"RBI":452,"R":421,"BB":31},"Chris Anninos":{"GM":139,"PA":719,"AB":656,"H":463,"1B":181,"2B":73,"3B":7,"HR":202,"RBI":456,"R":471,"BB":64},"Cody Collins":{"GM":141,"PA":638,"AB":560,"H":369,"1B":125,"2B":63,"3B":7,"HR":174,"RBI":410,"R":374,"BB":80},"Carlos Abrigo":{"GM":148,"PA":712,"AB":687,"H":489,"1B":193,"2B":61,"3B":7,"HR":228,"RBI":536,"R":453,"BB":27},"Brandon Streets":{"GM":108,"PA":553,"AB":477,"H":340,"1B":135,"2B":55,"3B":7,"HR":143,"RBI":348,"R":363,"BB":76},"Chad Erickson":{"GM":144,"PA":711,"AB":651,"H":416,"1B":182,"2B":70,"3B":18,"HR":146,"RBI":363,"R":389,"BB":62},"Bryan Dezern":{"GM":128,"PA":612,"AB":572,"H":371,"1B":160,"2B":96,"3B":9,"HR":106,"RBI":294,"R":316,"BB":41},"Patrick Center":{"GM":120,"PA":600,"AB":578,"H":422,"1B":174,"2B":90,"3B":3,"HR":155,"RBI":388,"R":383,"BB":25},"Marc Wik":{"GM":126,"PA":638,"AB":629,"H":463,"1B":175,"2B":111,"3B":15,"HR":162,"RBI":428,"R":415,"BB":13},"William Scott":{"GM":78,"PA":330,"AB":315,"H":197,"1B":79,"2B":36,"3B":4,"HR":78,"RBI":214,"R":197,"BB":15},"Cody Herring":{"GM":56,"PA":212,"AB":193,"H":132,"1B":55,"2B":32,"3B":12,"HR":33,"RBI":95,"R":144,"BB":20},"Drew Henderson":{"GM":28,"PA":112,"AB":92,"H":64,"1B":18,"2B":13,"3B":0,"HR":33,"RBI":91,"R":73,"BB":20},"Billy Pearson":{"GM":31,"PA":110,"AB":106,"H":72,"1B":20,"2B":8,"3B":3,"HR":41,"RBI":73,"R":68,"BB":4},"Misael Tavarez":{"GM":91,"PA":421,"AB":401,"H":294,"1B":103,"2B":59,"3B":5,"HR":127,"RBI":287,"R":266,"BB":20},"Cody Anthony":{"GM":77,"PA":262,"AB":229,"H":148,"1B":59,"2B":19,"3B":4,"HR":66,"RBI":190,"R":150,"BB":34}};
function softLine(b){ return b&&SOFT_STATS[b.name]||null; }
function parkLine(b,soft){ if(!b) return null; if(soft==null) soft=!(window.__derbyOn&&!DERBY_SOFT_STATS)&&NONBF_PARKS.includes(typeof PARK_ID!=='undefined'?PARK_ID:''); return soft ? softLine(b) : (b.bf||null); }
function bfLine(b){ const f=b.bf; if(!f) return ''; const pct=v=>parseFloat(v)||0;
  return `<br><small><b>2023-2026 on baseball fields</b> · ${f.GM} G · ${f.AVG} AVG · ${f.HR} HR · ${f.RBI} RBI · OBP ${f.OBP} · SLG ${f.SLG}</small><br><small>Outs: ${f.GO} ground (${f.GIDP} DP) · ${f['OF FLY OUT']} fly · ${f['IF POP OUT']} pop-up · ${f['LINE OUT']} line</small>`; }   /* nopull 2026-12-13 */
/* DW: each hitter's real baseball-field tendencies shape his batted balls */
/* DW 2026-11-18: knobs for tuning the hitting physics to real baseball-field stats */
const TUNE={ sky:0.07, gbAdd:0.26, gbHole:0, gbHoleSwing:0.35, gbHoleAim:0.55, gbEv:[0.76,0.20], gbEvHole:[0.86,0.12], bfW:0.6, ev0:89, evK:32, evMinF:0.80, powW:0.7, fbTop:38, exec0:0.36, execS:0.36, execQ:0.26, execMax:0.93,
  wP:{line:0.65, gap:0.5, cut:0.45, pull:0.5, power:0.35, ppL:0.35, ppR:0.35, hole:0.15, keep:0.15} };
function pickType(m){ let r=Math.random()*(m.GB+m.LD+m.FB+m.PU); for(const k of ['GB','LD','FB','PU']){ r-=m[k]; if(r<=0) return k; } return 'LD'; }
function bfTend(){ const f=curBatter().bf; if(!f) return null; const outs=Math.max(1,f['BIP OUTS']||1);
  const n=k=>Number(f[k])||0, mix={ GB:n('GO')+n('GIDP')+n('IF 1B')*1+n('1B')*0.4+n('FC'), LD:n('LINE OUT')+n('1B')*0.5+n('2B')*0.6+n('3B')*0.6, FB:n('OF FLY OUT')+n('SAC FLY')+n('HR')+n('2B')*0.4+n('3B')*0.4+n('1B')*0.1, PU:n('IF POP OUT') };
  return { gb:((f.GO||0)+(f.GIDP||0))/outs, pop:(f['IF POP OUT']||0)/outs, line:(f['LINE OUT']||0)/outs, hr:(parseFloat(f['HR%'])||0)/100,
    mix }; }   /* nopull 2026-12-13 (DW): no pull/oppo stats */
const DS_HT={'Arlis Miller':73,'Jeremy Fry':70,'Tyler Ervine':76,'Joe Bennett':75,'Austyn Dawe':75,'Tyler Storey':72,'Ryan Harvey':77,'Faron Fry':75,'Joey Miller':72,'Brandon Yoder':71};   /* inches, from the sheet's HT column */
const TALL_IN=73;
/* hitnow 2026-12-14: in the derby, don't fetch the swing pictures of a default-lineup hitter who isn't in this derby (Hit Now loaded Arlis, 3.7 MB, for nothing). He still loads the moment he really bats (sprCell). */
function dbWants(n){ try{ if(!window.__derbyOn) return true; const D=window.__DB; if(D&&D.st&&D.st.list&&D.st.list.some(q=>q.name===n)) return true;
  const L=JSON.parse(localStorage.getItem('sbDerbyPlayers')||'null'); if(!Array.isArray(L)) return true; if(L.includes(n)) return true; if(n==='Mike Macenko' && localStorage.getItem('sbDbMac')) return true; return false; }catch(e){ return true; } }
function hitterFor(b){ { const k=b&&rwKey(b.name); if(k){ b.lefty=!!window.__RW[k].lefty; if(dbWants(b.name)) rwLoad(k); return k+(b.lefty?'L':'R'); } }   /* DW 2026-11-30: his own Runway swing, batting the way he does on film */
  if(b && b.name==='Greg Connell') return b.lefty?'gcL':'gcR'; if(b && b.name==='Jerry Williams') return b.lefty===false?'jwR':'jwL';   /* DW 2026-11-26: his own swing */
  const h=b.htIn||DS_HT[b.name]||0; if(!h) return b.lefty?'b2L':'b2R'; const tall=h>=TALL_IN; return b.lefty?(tall?'b2L':'b4L'):(tall?'b2R':'b4R'); }
function setUpBatter(announce){ const b=curBatter();
  $('hitterSelect').value = hitterFor(b); HITTER=HITTERS[$('hitterSelect').value]||HITTERS.b2L; try{ if(window.__pbSet) window.__pbSet(b); }catch(e){} batterMode='stance'; batterT0=performance.now();
  batSelect.value=tierOf(b.bat); S.batter=TIER_VALUE[TIERS[Number(batSelect.value)]]; updateAway();
  if(F3D.ready) F3D.call('setBatter',{name:b.name, speed:b.speed});
  $('nowBat').innerHTML=`<small>Now batting · ${S.order%LINEUP.length+1} of ${LINEUP.length}</small><br><b class="pname" data-name="${b.name}">${b.name}</b> ${b.pos} · bats ${b.lefty?'L':'R'}<br><small>Power ${TIERS[tierOf(b.power)]} · Eye ${TIERS[tierOf(b.eye)]} · Speed ${TIERS[tierOf(b.speed)]}</small>${bfLine(b)}`;
  if(announce) announceBatter(b);
  try{ const on=[1,2,3].filter(k=>S.bases[k]).length, left=HR_LIMIT>0?HR_LIMIT-(S.hrs|0):99, key=S.inning+'|'+S.half+'|'+S.order;   /* DW 2026-11-20: two on, plenty of home runs left, a good power hitter up: the manager yells for a three-run homer */
    if(announce && on===2 && left>=4 && tierOf(b.power)<=5 && S._gm3!==key && !gameFinal()){ S._gm3=key; setTimeout(()=>shout('Give me three!',1.35,1.15,null),300);   /* DW 2026-11-22: spoken only, queued right after the batter is announced (the computer waits for speech before pitching) */ } }catch(e){}
}
const NICKNAMES={"Josh Cardwell": "Cardi, Cwell", "David Chabut": "Chewy", "Dagmar Pena": "Swaggy", "Greg Popatak": "Pop", "Adrian Ramos": "AR", "Jordan Robinson": "JRob", "Chris Greinert": "GMan, CG", "Jarod Kashner": "Kash", "Anthony Ottrando": "Otto", "Jacob Zachmann": "Church Leaguer", "Tanai Alston": "Cap", "Edmund Cheatham": "Cheat, General", "Adam Kaminski": "Kam, AK", "Francis Fisk": "Tank, Scruff", "Nathan McGray": "Nate", "Joe Boland": "Jobo", "Daniel Kirkwood": "DK", "Ryan Ramirez": "Rook", "Tyler Cowles": "TC", "Joseph Kampfer": "Joey", "Kyle Miller": "Cheese", "Canaan Baum": "CB, CBaum, What What", "David Yoder": "Davy", "Orlando Olivera": "O", "Josh Miron": "Too Hefty", "Marcus Celestine": "Big Chef", "Billy Pearson": "Wild Bill", "Drew Henderson": "Hendo", "Anthony Sebastian Acevedo": "Weehoo, Tigre, Wiggle", "Joseph Bennett": "Yeeyee", "Joe Bennett": "Yeeyee", "Andrew Collins": "AC03, Drew", "Tyler Ervine": "Erv", "Justin Mucciarelli": "Mooch", "Josh Riley": "Riles, 9R", "Tyler Storey": "Story", "Jason Branch": "JB", "Filip Cabell-Washington": "Flip", "Greg Connell": "Connie", "Nicholas Guillen": "Nico", "William Harris": "Bishop", "Daniel Herren": "Smiley", "Erik Nevoso": "E", "Matthew Valencia": "Matty V, Matty Ice, Iceman", "Don Walsh": "BDD", "Jerry Williams": "Sport", "Johnathon Williams": "Johndre the Giant", "Austin Andrews": "Double A", "Heath Barnes": "Heater", "Cory Briggs": "Briggsy", "Daniel Cayton": "Bama", "Travis Clark": "Blaster", "Bradley Jones": "Badman", "F Quincy Latimore II": "Q", "Bubba Mack": "Bubba", "Tyler Marshburn": "Marsh", "Jason Matusik": "Moose", "Kyle Pearson": "KP, KP23", "Everett Williams": "E", "Joseph Capparelli": "Capp, CappDaddy", "Patrick Center": "PKC", "Ryan Honeycutt": "YEAHO", "Brandon Streets": "Streets"};   /* from '2026 A+ Players' column DO, rebuilt into the game */
const COMMON_LAST=new Set('smith johnson williams brown jones miller davis garcia rodriguez wilson martinez anderson taylor thomas hernandez moore martin jackson thompson white lopez lee gonzalez harris clark lewis robinson walker perez hall young allen sanchez wright king scott green baker adams nelson hill ramirez campbell mitchell roberts carter phillips evans turner torres parker collins edwards stewart flores morris nguyen murphy rivera cook rogers morgan peterson cooper reed bailey bell gomez kelly howard ward cox diaz richardson wood watson brooks bennett gray james reyes cruz hughes price myers long foster sanders ross morales powell sullivan russell ortiz jenkins gutierrez perry butler barnes fisher henderson coleman simmons patterson jordan reynolds hamilton graham kim gonzales alexander ramos wallace griffin west cole hayes chavez gibson bryant ellis stevens murray ford marshall owens mcdonald harrison ruiz kennedy wells alvarez woods mendoza castillo olson webb washington tucker freeman burns henry vasquez snyder simpson crawford jimenez porter mason shaw gordon wagner hunter romero hicks dixon hunt palmer robertson black holmes stone meyer boyd mills warren fox rose rice moreno schmidt patel ferguson nichols herrera medina ryan fernandez weaver daniels stephens gardner payne kelley dunn pierce arnold tran spencer peters hawkins grant hansen castro hoffman hart elliott cunningham knight bradley fry davis'.split(' '));

/* nicknames 2026-12-18 (DW): "every 3rd time a player gets loaded have brodie use their nickname" (derby "Now up" call + the lobby turn intro); more than one nickname take turns */
window.__hitName=function(name){ try{ const nk=String(NICKNAMES[name]||'').split(',').map(x=>x.trim()).filter(Boolean), k='sbNickN_'+name, n=(parseInt(localStorage.getItem(k)||'0',10)||0)+1; localStorage.setItem(k,String(n)); if(!nk.length || n%3) return name; return nk[(n/3-1)%nk.length]; }catch(e){ return name; } };
function batterNick(b){ const n=NICKNAMES[b.name]||(b.prof&&b.prof.nick)||''; return String(n).trim(); }
function batterCallName(b,k){ const nk=batterNick(b).split(',').map(x=>x.trim()).filter(Boolean), w=String(b.name||'').trim().split(/\s+/).filter(x=>!/^(ii|iii|iv|jr\.?|sr\.?)$/i.test(x));
  const first=(w.length>1&&w[0].length===1?w[1]:w[0])||'', last=w[w.length-1]||first, j=k-2;   /* DW 2026-12-01: nicknames in order, then last, first, last from then on */
  if(j<nk.length) return nk[j]; return j===nk.length+1?first:last; }
function announceBatter(b){ let k=1; try{ k=((BOX(b.name).PA)|0)+1; }catch(e){}   /* DW 2026-11-23 */
  const i=(LINEUP.indexOf(b)>=0?LINEUP.indexOf(b):(S.order%LINEUP.length))+1, ORD=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'], pos=POSFULL[b.pos]||'extra hitter';
  if(k<=1){ ANN.say((i===1?'Leading off, ':'Batting '+(ORD[i]||i)+', ')+pos+' '+b.name+'.', true); return; }   /* DW 2026-12-01: "Left Fielder Tyler Storey" */
  const nm=batterCallName(b,k); ANN.say(ANN.pick([`Here's ${nm}.`,`Up next, ${nm}.`,`Now batting, ${nm}.`,`${nm} steps in.`]), true); }
/* the pitcher: Faron Fry */
applyPitcher(fldTeam().roster._pitcher);
function applyPitcher(fp){ if(fp){ tierSelect.value=TIERS.indexOf(fp.control); updateControlDisplay(); S.accuracy=fp.accuracy; S.experience=fp.experience; $('accRange').value=fp.accuracy; $('accVal').textContent=fp.accuracy; $('expRange').value=fp.experience; $('expVal').textContent=fp.experience; updateAway(); } }


/* ===== DW 2026-11-17: text on/off, player pages ===== */
let TEXT_ON=true; try{ TEXT_ON=localStorage.getItem('sbText')!=='off'; }catch(e){}
function setText(on){ TEXT_ON=on; $('stage').classList.toggle('notext',!on); const b=$('btnText'); b.textContent='Text: '+(on?'on':'off'); b.setAttribute('aria-pressed',on); try{ localStorage.setItem('sbText',on?'on':'off'); }catch(e){} }
$('btnText').onclick=()=>setText(!TEXT_ON); setText(TEXT_ON);
/* DW 2026-11-20: Screen fit / fill width. Fill zooms the 16:9 picture to the window's width and trims the top and bottom evenly (at most 13% each) */
let FILL=false;   /* f11menu 2026-12-05: fill width removed */
function fitFill(){ const st=$('stage'); document.body.classList.toggle('fillw',FILL); if(!FILL){ st.style.removeProperty('--crop'); return; }
  const w=st.getBoundingClientRect().width, h=w*9/16, avail=innerHeight-76; st.style.setProperty('--crop', Math.max(0,Math.min(h*0.13,(h-avail)/2)).toFixed(1)+'px'); }
function setFill(on){ FILL=on; $('btnFill').textContent='F11 - Fill Screen'; try{ localStorage.setItem('sbFill',on?'1':'0'); }catch(e){} fitFill(); requestAnimationFrame(()=>requestAnimationFrame(fitFill)); }
$('btnFill').onclick=e=>{ try{ if(document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); }catch(_){} e.target.blur(); }; $('btnFill').title='Fill the whole screen (same as the F11 key). Press again or Esc to go back'; addEventListener('resize',fitFill); setFill(FILL);
/* wind readout, upper right, on the real (photo) parks: they have no flag to read */
{ const pid=(typeof PARK_ID!=='undefined'?PARK_ID:'night'); if(NIGHT){ const el=document.createElement('div'); el.className='chip windchip'+(/^(tgt|lv)/.test(pid)?' tgwind':'')   /* lv 2026-12-21 (DW): on Las Vegas too, so the net and the scenery show */; el.id='windChip'; $('stage').appendChild(el);   /* DW 12-21: on Target Smash the wind/weather/ball line sat over the flying targets: move it to the bottom right */
  /* windrow 2026-12-22 (DW): the bottom wind line sits at the same height as the last-hit distance, slid sideways when needed so the two (and the batter box) never overlap; if there is no room it goes one row up. Measures only when something changed */
  if(el.classList.contains('tgwind')){ let k0=''; const st=$('stage'), fit=()=>{ try{ if(document.documentElement.classList.contains('phoneUI')) return;
      const lh=$('lastHit'), nb=$('nowBat'), k=[lh.hidden,lh.textContent,nb&&nb.hidden,nb&&nb.textContent,el.textContent,st.className,innerWidth,innerHeight].join('|'); if(k===k0) return;
      const s=st.getBoundingClientRect(), w=el.offsetWidth; if(!s.width||!w) return; k0=k;
      const boxes=[lh,nb].filter(Boolean).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0), floor=s.bottom-10, wh=el.offsetHeight; let lo=10, hi=s.width-10;
      for(const r of boxes){ if(r.top>=floor||r.bottom<=floor-wh) continue; if((r.left+r.right)/2>s.left+s.width/2) hi=Math.min(hi,r.left-s.left-10); else lo=Math.max(lo,r.right-s.left+10); }
      const room=hi-lo>=w, c=room?Math.max(lo+w/2,Math.min(hi-w/2,s.width/2)):s.width/2, up=room?10:Math.max(34,...boxes.map(r=>s.bottom-r.top+6));
      el.style.left=c.toFixed(1)+'px'; el.style.bottom=up.toFixed(1)+'px'; }catch(e){} };
    window.__windFit=fit; __every(fit,250); }
  let last=''; __every(()=>{ try{ const Wd=window.FIELD3D&&window.FIELD3D.wind; if(!Wd) return; const m=Math.round(Wd.mph), a=((Wd.dir%360)+540)%360-180, side=x=>x<-15?'left':x>15?'right':'center'; let t;
    t=m<3?'calm':m+' mph '+windWords(a);
    const WX=window.FIELD3D.WEATHER, wx=WX?' <span class="wx">\u00b7 '+Math.round(WX.temp)+'\u00b0F \u00b7 '+Math.round(WX.hum)+'% humidity</span>':'';   /* wxchip 2026-12-07 */
    let bl=''; try{ const B=window.ballP&&window.ballP(); if(B&&B.name) bl=' <span class="wx ballnm">\u00b7 Ball: '+String(B.name).replace(/\s*\(.*\)\s*$/,'').replace(/[<>&]/g,'')+(B.cor?' ('+B.cor+' COR / '+B.comp+')':'')+'</span>';   /* ballspec 2026-12-20 */ }catch(_){}   /* ballchip 2026-12-16 DW: list the ball being used up by the wind */
    if(document.documentElement.classList.contains('phoneUI')){ t=t.replace(/, toward the .*$/,''); bl=bl.replace(/\s*\([^)]*COR[^)]*\)/,''); }   /* phwind 2026-12-21 (DW): phones show a shorter line (it sits above Points/Pause, bottom right) */
    const key=t+'|'+Math.round(a/5)+wx+bl; if(key===last) return; last=key; el.innerHTML=(m<3?'':'<span class="warr" style="transform:rotate('+((x)=>{ const v=Math.abs(x), g=v<=11?0:v<=34?22:v<=65?45:v<105?90:v<=130?117:v<=146?135:v<=169?157:180; return x<0?-g:g; })(a)+'deg)">\u2191</span>')+'Wind <b>'+t+'</b>'+wx+bl; /* windarrow 2026-12-07 */ }catch(e){} },500); } }
/* DW 2026-11-21: the same scorebug on the screen at parks that have no video board (the Real photo parks) */
{ const st=document.createElement('style'); st.textContent=`.scbug{position:absolute;right:10px;top:40px;transform:scale(.82);transform-origin:top right;translate:0 var(--crop,0px);z-index:30;pointer-events:none;font-family:'Barlow Condensed','Oswald',sans-serif;color:#fff;filter:drop-shadow(0 4px 10px rgba(0,0,0,.6));display:none}
.scbug .r{display:flex;align-items:stretch;border:2px solid #0b0e12;border-radius:6px;overflow:hidden;background:#000}
.scbug .t{display:flex;align-items:center;gap:8px;padding:4px 10px;min-width:150px;background:linear-gradient(var(--c1),var(--c2));position:relative}.scbug .t.h{flex-direction:row-reverse}
.scbug .t.up::after{content:'';position:absolute;left:0;right:0;bottom:0;height:4px;background:#e0283a}
.scbug .bd{background:#fff;color:var(--c2);font:italic 900 20px/30px Georgia,serif;min-width:38px;height:30px;text-align:center;border-radius:5px;padding:0 4px}.scbug .bd.lg{background:none;padding:0;display:flex;align-items:center;justify-content:center}
.scbug .nm{font-weight:700;font-size:15px;letter-spacing:.05em;flex:1;text-align:center;text-shadow:0 1px 2px rgba(0,0,0,.6);white-space:nowrap}
.scbug .sc{font-weight:800;font-size:40px;line-height:40px;min-width:34px;text-align:center;text-shadow:0 2px 3px rgba(0,0,0,.5)}.scbug .hr{font-size:13px;font-weight:600;opacity:.9}
.scbug .m{background:#000;padding:4px 14px;text-align:center;min-width:92px;display:flex;flex-direction:column;justify-content:center;font-weight:700}.scbug .m .a{font-size:21px;line-height:22px}.scbug .m .a i{font-style:normal;color:#ff4d5a;font-size:15px;margin:0 5px 0 2px}.scbug .m .o{font-size:14px;letter-spacing:.06em;color:#ff4d5a}
.scbug .bs{position:relative;width:74px;height:30px;margin:2px auto 0}.scbug .bs span{position:absolute;width:17px;height:17px;background:#e9edf1;border:1.5px solid #5d6670;transform:scaleY(.8) rotate(45deg)}.scbug .bs span.on{background:#e0283a;border-color:#fff3b0}
.scbug .bs .b1{right:6px;top:11px}.scbug .bs .b2{left:27px;top:0}.scbug .bs .b3{left:6px;top:11px}`; document.head.appendChild(st);
  const el=document.createElement('div'); el.className='scbug'; $('stage').appendChild(el); let last='';
  const esc=t=>String(t).replace(/[<&>]/g,''), mono=n=>String(n||'').split(' ').map(w=>w[0]||'').join('').slice(0,3).toUpperCase(), css=(c,k)=>'rgb('+c.map(v=>Math.round(Math.min(255,v*k))).join(',')+')';
  __every(()=>{ try{ const show=NIGHT && PB.ok && window.__hasBug===false; if(!show){ if(el.style.display!=='none') el.style.display='none'; return; }
    const cs=[UNI_COLORS[UNI0.batShirt]||[252,18,62], UNI_COLORS[UNI0.fldShirt]||[0,119,200]], o=S.outs|0;
    const key=[S.half,S.inning,teamRuns(0)+liveRunsFor(0),teamRuns(1)+liveRunsFor(1),o,S.balls,S.strikes,!!S.bases[1],!!S.bases[2],!!S.bases[3],teamHrs(0),teamHrs(1),UNI0.batShirt,UNI0.fldShirt].join('|'); if(key===last && el.style.display==='block') return; last=key;
    const t=i=>'<div class="t'+(i?' h':'')+((S.half?1:0)===i?' up':'')+'" style="--c1:'+css(cs[i],1)+';--c2:'+css(cs[i],0.55)+'"><span class="bd'+(teamLogoKey(TEAMS[i].name)?' lg':'')+'">'+(teamLogoKey(TEAMS[i].name)?teamLogoImg(TEAMS[i].name,'30px').replace('margin-right:.4em;',''):esc(mono(TEAMS[i].name)))+'</span><span class="nm">'+esc(TEAMS[i].cap)+'</span><span class="sc">'+(teamRuns(i)+liveRunsFor(i))+'</span><span class="hr">('+teamHrs(i)+')</span></div>';
    el.innerHTML='<div class="r">'+t(0)+'<div class="m"><div class="a">'+S.inning+'<i>'+(S.half?'▼':'▲')+'</i>'+CB()+'-'+CS()+'</div><div class="o">'+o+(o===1?' OUT':' OUTS')+'</div></div>'+t(1)+'</div><div class="bs"><span class="b3'+(S.bases[3]?' on':'')+'"></span><span class="b2'+(S.bases[2]?' on':'')+'"></span><span class="b1'+(S.bases[1]?' on':'')+'"></span></div>';
    el.style.display='block'; }catch(e){} },300); }
/* turf look and wall colour */
{ const TURF_PARKS=['night','melDay','wvc','dea','deaReal','dea2Real','custom'], pid=(typeof PARK_ID!=='undefined'?PARK_ID:'night'), real=/Real$/.test(pid), TKEY=TURF_PARKS.includes(pid)?'sbTurf':'sbTurf:'+pid;
  const wire=(id,key,def,show)=>{ const el=$(id); let v=def; try{ v=localStorage.getItem(key)||def; }catch(e){} el.value=v; if(!el.value) el.value=def; el.parentNode.style.display=(NIGHT&&show)?'':'none';
    el.onchange=e=>{ try{ saveGame(); localStorage.setItem(key,e.target.value); if(key===TKEY && pid==='custom'){ const a=JSON.parse(localStorage.getItem('sbStadiums')||'{}'), nm=localStorage.getItem('sbStadium'); if(a[nm]){ a[nm].turf=e.target.value; localStorage.setItem('sbStadiums',JSON.stringify(a)); } } }catch(_){} location.reload(); }; };
  wire('selTurf',TKEY,'std',TURF_PARKS.includes(pid)||!real); wire('selTurfPat',TURF_PARKS.includes(pid)?'sbTurfPat':'sbTurfPat:'+pid,'',TURF_PARKS.includes(pid)||!real);   /* turfpat 2026-12-18 */ if(!TURF_PARKS.includes(pid)){ const o=$('selTurf').querySelector('option[value=std]'); if(o) o.textContent="This field's own grass and dirt"; } wire('selWall','sbWall','park',!real && pid!=='custom');
  /* the Turf menu with a little picture of each look; point at one and a bigger picture pops out beside the list */
  try{ const sel=$('selTurf'), lab=sel.parentNode, PIC={"std": __MEDIA["batter-screen_31_9"], "solid": __MEDIA["batter-screen_31_10"], "lime": __MEDIA["batter-screen_31_11"], "olive": __MEDIA["batter-screen_31_12"], "checker": __MEDIA["batter-screen_31_13"], "grey": __MEDIA["batter-screen_31_14"], "green": __MEDIA["batter-screen_31_15"], "black": __MEDIA["batter-screen_31_16"], "blue": __MEDIA["batter-screen_31_17"], "red": __MEDIA["turfc_red"], "maroon": __MEDIA["turfc_maroon"], "orange": __MEDIA["turfc_orange"], "gold": __MEDIA["turfc_gold"], "kelly": __MEDIA["turfc_kelly"], "forest": __MEDIA["turfc_forest"], "teal": __MEDIA["turfc_teal"], "sky": __MEDIA["turfc_sky"], "navy": __MEDIA["turfc_navy"], "purple": __MEDIA["turfc_purple"], "pink": __MEDIA["turfc_pink"], "black2": __MEDIA["turfc_black2"], "silver": __MEDIA["turfc_silver"], "tan": __MEDIA["turfc_tan"], "gclay": __MEDIA["batter-screen_31_18"], "gbrown": __MEDIA["batter-screen_31_19"], "gsand": __MEDIA["batter-screen_31_20"], "sclay": __MEDIA["batter-screen_31_21"], "sbrown": __MEDIA["batter-screen_31_22"], "ssand": __MEDIA["batter-screen_31_23"], "dry": __MEDIA["batter-screen_31_24"], "rclay": __MEDIA["batter-screen_31_25"], "rbrown": __MEDIA["batter-screen_31_26"], "rsand": __MEDIA["batter-screen_31_27"], "qclay": __MEDIA["batter-screen_31_28"], "qbrown": __MEDIA["batter-screen_31_29"], "qsand": __MEDIA["batter-screen_31_30"]}; window.__TURF_PIC=PIC; setTimeout(()=>{ try{ picTurf(sel); }catch(e){ console.error('turf pic',e); } },0); if(false){ sel.style.display='none';
    const btn=document.createElement('button'), pan=document.createElement('div'), big=document.createElement('img'); btn.type='button'; btn.className='turfbtn'; pan.className='turfpan'; pan.hidden=true; big.className='turfbig'; big.hidden=true; big.alt='';
    btn.textContent=(sel.selectedOptions[0]?sel.selectedOptions[0].textContent:'Turf')+' \u25be';
    const place=r=>{ const p=pan.getBoundingClientRect(), w=Math.min(440,innerWidth*0.44), left=p.right+8+w<innerWidth?p.right+8:Math.max(4,p.left-8-w), rr=r.getBoundingClientRect(); big.style.left=left+'px'; big.style.top=Math.max(4,Math.min(innerHeight-w*0.46-8,rr.top-40))+'px'; };
    [...sel.options].forEach(o=>{ const r=document.createElement('div'); r.className='turfrow'+(o.value===sel.value?' on':''); if(PIC[o.value]){ const im=document.createElement('img'); im.src=PIC[o.value]; im.alt=''; r.appendChild(im); } const sp=document.createElement('span'); sp.textContent=o.textContent; r.appendChild(sp);
      r.onmouseenter=()=>{ if(PIC[o.value]){ big.src=PIC[o.value]; big.hidden=false; place(r); } else big.hidden=true; };
      r.onclick=()=>{ pan.hidden=true; big.hidden=true; if(o.value!==sel.value){ sel.value=o.value; sel.onchange({target:sel}); } }; pan.appendChild(r); });
    pan.onmouseleave=()=>{ big.hidden=true; };
    btn.onclick=e=>{ e.preventDefault(); e.stopPropagation(); pan.hidden=!pan.hidden; big.hidden=true; if(!pan.hidden){ const b=btn.getBoundingClientRect(); pan.style.left=Math.max(4,Math.min(innerWidth-348,b.left))+'px'; pan.style.top=(b.bottom+4)+'px'; pan.style.maxHeight=Math.max(160,innerHeight-b.bottom-12)+'px'; const on=pan.querySelector('.on'); if(on) on.scrollIntoView({block:'nearest'}); } };
    document.addEventListener('mousedown',e=>{ if(!pan.hidden && !pan.contains(e.target) && e.target!==btn){ pan.hidden=true; big.hidden=true; } }); addEventListener('resize',()=>{ pan.hidden=true; big.hidden=true; });
    addEventListener('keydown',e=>{ if(e.key==='Escape' && !pan.hidden){ pan.hidden=true; big.hidden=true; } });
    lab.appendChild(btn); document.body.appendChild(pan); document.body.appendChild(big); } }catch(e){ console.error('turf menu',e); } }

/* DW 2026-11-25: picture picker for the turf / dirt menus. Tap a picture: it pops out big with "Use this". Tap the words: pick it. */
function picTurf(sel){ const PIC=window.__TURF_PIC||{}; if(!sel || sel.dataset.pic) return; sel.dataset.pic='1'; sel.style.display='none';
  if(!document.getElementById('picTurfCss')){ const st=document.createElement('style'); st.id='picTurfCss'; st.textContent='.turfpan2{position:fixed;z-index:10060;background:#121821;border:1px solid #2a3442;border-radius:8px;overflow:auto;padding:4px;width:min(360px,94vw);box-shadow:0 8px 30px rgba(0,0,0,.6)}'
   +'.turfpan2 .turfrow img{width:96px;height:44px;cursor:zoom-in;border:1px solid #3a4a5c}.turfpan2 .turfrow img:hover{outline:2px solid #6fb4ff}'
   +'#turfPop{position:fixed;inset:0;z-index:10070;background:rgba(0,0,0,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px}'
   +'#turfPop img{width:min(90vw,760px,calc(72vh*2.2));height:auto;border-radius:8px;border:2px solid #ff4d5a;box-shadow:0 8px 30px #000}#turfPop .cap{color:#fff;font:600 16px system-ui,sans-serif;text-align:center}'
   +'#turfPop button{font:600 15px system-ui,sans-serif;padding:8px 18px;border-radius:8px;border:1px solid #ff4d5a;background:#1c2a38;color:#fff;cursor:pointer;margin:0 6px}#turfPop button.use{background:#e0283a;color:#fff}'; document.head.appendChild(st); }
  const btn=document.createElement('button'), pan=document.createElement('div'); btn.type='button'; btn.className='turfbtn'; pan.className='turfpan2'; pan.hidden=true;
  const label=()=>{ const o=sel.selectedOptions[0]; btn.textContent=(o?o.textContent:'Turf')+' ▾'; btn._v=sel.value; };
  const choose=v=>{ pan.hidden=true; if(v!==sel.value){ sel.value=v; sel.dispatchEvent(new Event('change',{bubbles:true})); } label(); };
  const pop=o=>{ let w=document.getElementById('turfPop'); if(w) w.remove(); w=document.createElement('div'); w.id='turfPop';
    w.innerHTML='<img alt=""><div class="cap"></div><div><button type="button" class="use">Use this</button><button type="button" class="cls">Close</button></div>'; w.querySelector('img').src=PIC[o.value]; w.querySelector('.cap').textContent=o.textContent;
    w.onclick=e=>{ if(e.target===w || e.target.classList.contains('cls')) w.remove(); }; w.querySelector('.use').onclick=()=>{ w.remove(); choose(o.value); };
    for(const ev of ['keydown','keyup','keypress','mousedown','pointerdown']) w.addEventListener(ev,x=>x.stopPropagation()); document.body.appendChild(w); };
  const build=()=>{ pan.innerHTML=''; [...sel.options].forEach(o=>{ const r=document.createElement('div'); r.className='turfrow'+(o.value===sel.value?' on':'');
      if(PIC[o.value]){ const im=document.createElement('img'); im.src=PIC[o.value]; im.alt=''; im.title='Show it bigger'; im.onclick=e=>{ e.stopPropagation(); pop(o); }; r.appendChild(im); }
      const sp=document.createElement('span'); sp.textContent=o.textContent; r.appendChild(sp); r.onclick=()=>choose(o.value); pan.appendChild(r); }); };
  btn.onclick=e=>{ e.preventDefault(); e.stopPropagation(); if(!pan.hidden){ pan.hidden=true; return; } build(); pan.hidden=false; const b=btn.getBoundingClientRect(), w=Math.min(360,innerWidth*0.94);
    pan.style.left=Math.max(4,Math.min(innerWidth-w-4,b.left))+'px'; const below=innerHeight-b.bottom-12, above=b.top-12;
    if(below>=220 || below>=above){ pan.style.top=(b.bottom+4)+'px'; pan.style.bottom=''; pan.style.maxHeight=Math.max(160,below)+'px'; } else { pan.style.top=''; pan.style.bottom=(innerHeight-b.top+4)+'px'; pan.style.maxHeight=above+'px'; }
    const on=pan.querySelector('.on'); if(on) on.scrollIntoView({block:'nearest'}); };
  for(const ev of ['keydown','keyup','keypress']) pan.addEventListener(ev,x=>x.stopPropagation());
  document.addEventListener('pointerdown',e=>{ if(!pan.hidden && !pan.contains(e.target) && e.target!==btn && !(document.getElementById('turfPop')||{contains:()=>false}).contains(e.target)) pan.hidden=true; },true);
  addEventListener('keydown',e=>{ if(e.key==='Escape'){ const w=document.getElementById('turfPop'); if(w) w.remove(); else pan.hidden=true; } });
  sel.insertAdjacentElement('afterend',btn); document.body.appendChild(pan); label();
  const tk=setInterval(()=>{ if(!document.body.contains(sel)){ clearInterval(tk); pan.remove(); return; } if(btn._v!==sel.value) label(); },400); }
new MutationObserver(()=>{ if(!window.__TURF_PIC) return; for(const s of document.querySelectorAll('select[id$="Turf"]:not([data-pic])')) try{ picTurf(s); }catch(e){} }).observe(document.documentElement,{childList:true,subtree:true});
let pnameTimer=null;
$('stage').addEventListener('dblclick',e=>{ clearTimeout(pnameTimer); e.preventDefault(); setText(!TEXT_ON); });
/* DW 2026-11-18: click a screen or an ad on the video board to see it full size */
function chClickItem(e){ const Z=(PV.moved&&window.__chZQlive)||window.__chZQ, cvs=$('cv'); if(!Z||!Z.q||!Z.q.length||!window.__boardZoom||e.target!==cvs) return null;
  const r=cvs.getBoundingClientRect(), sc=1920/viewCur.w, px=(e.clientX-r.left)/r.width*cvs.width, py=(e.clientY-r.top)/r.height*cvs.height, wx=(viewCur.x+px/sc)*Z.w/1920, wy=(viewCur.y+py/sc)*Z.h/1080;
  const inside=q=>{ let c=false; for(let i=0,j=q.length-1;i<q.length;j=i++){ const [xi,yi]=q[i],[xj,yj]=q[j]; if(((yi>wy)!==(yj>wy)) && wx<(xj-xi)*(wy-yi)/(yj-yi)+xi) c=!c; } return c; };
  let best=null; for(const z of Z.q) if(inside(z.q)){ const a=Math.abs((z.q[1][0]-z.q[0][0])*(z.q[3][1]-z.q[0][1])); if(!best||a<best.a) best={id:z.id,a}; }   // the smallest piece under the click (a sign on a wall, not the wall)
  return best?{kind:'ch', id:best.id}:null; }
function boardClickItem(e){ { const c=chClickItem(e); if(c) return c; } const bf=window.__boardFeed, cvs=$('cv'); if(!NIGHT || !bf || !window.__boardZoom || e.target!==cvs) return null;
  const r=cvs.getBoundingClientRect(), sc=1920/viewCur.w, px=(e.clientX-r.left)/r.width*cvs.width, py=(e.clientY-r.top)/r.height*cvs.height, wx=viewCur.x+px/sc, wy=viewCur.y+py/sc;
  const sx=1920/bf.W, sy=1080/bf.H;
  const uv=q=>{ if(!q) return null; const ox=q.tl[0]*sx, oy=q.tl[1]*sy, ax=q.tr[0]*sx-ox, ay=q.tr[1]*sy-oy, bx=q.bl[0]*sx-ox, by=q.bl[1]*sy-oy, det=ax*by-ay*bx; if(!det) return null;
    const u=((wx-ox)*by-(wy-oy)*bx)/det, v=(ax*(wy-oy)-ay*(wx-ox))/det; return (u>=0&&u<=1&&v>=0&&v<=1)?{u,v}:null; };
  if(uv(bf.right)) return {kind:'right'};
  if(bf.left && uv(bf.left)) return {kind:'left', src:cvs, live:()=>cvs};
  for(const [q,ads,off] of [[bf.colL,bf.adsL,0],[bf.colR,bf.adsR,3]]){ const h=uv(q); if(h&&ads){ const i=Math.min(ads.length-1,Math.floor(h.v*ads.length)); return {kind:'ad', src:ads[i], url:(window.__adLinks||{})[i+off]}; } }
  return null; }
$('stage').addEventListener('click',e=>{ const it=boardClickItem(e); if(!it) return; clearTimeout(pnameTimer); pnameTimer=setTimeout(()=>window.__boardZoom(it),260); });
$('cv').style.cursor='default'; $('cv').addEventListener('mousemove',e=>{ $('cv').style.cursor=boardClickItem(e)?'zoom-in':'default'; });
$('stage').addEventListener('click',e=>{ const t=e.target.closest('.pname'); if(!t) return; e.stopPropagation(); clearTimeout(pnameTimer); const n=t.dataset.name; pnameTimer=setTimeout(()=>openPlayer(n),260); });
$('pcardWrap').addEventListener('click',e=>{ if(e.target.id==='pcardWrap'||e.target.classList.contains('x')) closePlayer(); });
document.addEventListener('keydown',e=>{ if($('pcardWrap').hidden) return;
  if(e.key==='Escape'){ closePlayer(); e.stopPropagation(); e.preventDefault(); }
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){ stepPlayer(e.key==='ArrowRight'?1:-1); e.stopPropagation(); e.preventDefault(); }   /* DW: arrow through the team; the game doesn't see these keys while a page is open */
  else if(e.key==='ArrowUp'||e.key==='ArrowDown'){ e.stopPropagation(); } },true);
let PC_NAME=null;
function stepPlayer(d){ const i=LINEUP.findIndex(p=>p.name===PC_NAME); const n=LINEUP[((i<0?0:i)+d+LINEUP.length)%LINEUP.length]; openPlayer(n.name); }
function closePlayer(){ $('pcardWrap').hidden=true; }
const POSNAME={EH:'Extra hitter',P:'Pitcher',C:'Catcher','1B':'First base','2B':'Second base',MI:'Middle infield',SS:'Shortstop','3B':'Third base',LF:'Left field',CF:'Center field',RF:'Right field'};
function line(o){ const n=k=>Number(o[k])||0, AB=n('AB'), H=n('H'), BB=n('BB'), PA=n('PA')||AB+BB, TB=n('1B')+2*n('2B')+3*n('3B')+4*n('HR'), f=v=>(v>=1?v.toFixed(3):v.toFixed(3).slice(1));
  return {GM:o.GM??'', OB:H+BB, PA, AB, H, '1B':n('1B'), '2B':n('2B'), '3B':n('3B'), HR:n('HR'), RBI:n('RBI'), R:n('R'), BB, AVG:AB?f(H/AB):'—', OBP:PA?f((H+BB)/PA):'—', SLG:AB?f(TB/AB):'—'}; }
function statRow(label,L){ const c=['GM','OB','PA','OBP','H','AB','AVG','1B','2B','3B','HR','RBI','R','BB','SLG'];   /* DW's column order */ return `<tr><td>${label}</td>${c.map(k=>`<td>${L[k]??''}</td>`).join('')}</tr>`; }
/* DW 2026-11-18: player photos. Built in: the ones in his Players folder that match a name; he can upload his own on the profile (saved in this browser) */
const PHOTOS_BUILTIN={"Austyn Dawe": __MEDIA["batter-screen_31_31"], "Faron Fry": __MEDIA["batter-screen_31_32"], "Jeremy Fry": __MEDIA["batter-screen_31_33"], "Joe Bennett": __MEDIA["batter-screen_31_34"], "Ryan Harvey": __MEDIA["batter-screen_31_35"], "Tyler Ervine": __MEDIA["batter-screen_31_36"], "Brandon Yoder": __MEDIA["batter-screen_31_37"]};
Object.assign(PHOTOS_BUILTIN, {"Arlis Miller": __MEDIA["batter-screen_31_38"], "Everett Williams": __MEDIA["batter-screen_31_39"], "Heath Barnes": __MEDIA["batter-screen_31_40"], "Jason Matusik": __MEDIA["batter-screen_31_41"], "Jeremy Yates": __MEDIA["batter-screen_31_42"], "Kyle Pearson": __MEDIA["batter-screen_31_43"], "Travis Clark": __MEDIA["batter-screen_31_44"]});
/* photos3 2026-12-10: extra board photos (window.__PHOTOS_XX), one after another each time he comes up */
const PHOTO_TURN={}; function photoPick(name){ const one=photoFor(name); try{ const u=JSON.parse(localStorage.getItem('sbPhotos')||'{}'); if(u[name]) return one; }catch(e){}
  const xs=(window.__PHOTOS_XX&&window.__PHOTOS_XX[name])||[]; if(!xs.length) return one; const all=[one].concat(xs); const k=PHOTO_TURN[name]=((PHOTO_TURN[name]==null?Math.floor(Math.random()*all.length):PHOTO_TURN[name]+1))%all.length; return all[k]; }
function photoFor(name){ try{ if(window.__photoNeed) window.__photoNeed(name); }catch(e){} /* lazy2 2026-12-14 */ try{ const u=JSON.parse(localStorage.getItem('sbPhotos')||'{}'); if(u[name]) return u[name]; }catch(e){} return PHOTOS_BUILTIN[name]||null; }
function savePhoto(name,url){ try{ const u=JSON.parse(localStorage.getItem('sbPhotos')||'{}'); if(url) u[name]=url; else delete u[name]; localStorage.setItem('sbPhotos',JSON.stringify(u)); return true; }catch(e){ return false; } }
function uploadPhoto(name){ const inp=document.createElement('input'); inp.type='file'; inp.accept='image/*';
  inp.onchange=()=>{ const f=inp.files&&inp.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ const im=new Image(); im.onload=()=>{   // shrink to 480 px tall so many fit in storage
        const k=Math.min(1,480/im.height, 640/im.width), c=document.createElement('canvas'); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k); c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        if(!savePhoto(name,c.toDataURL('image/jpeg',0.85))) log('Could not save that photo in this browser (storage is full or blocked).'); openPlayer(name); }; im.src=r.result; }; r.readAsDataURL(f); };
  inp.click(); }
function playerPhoto(b){ const ph=photoFor(b.name), box=document.createElement('div'); box.style.cssText='width:100%;height:100%;display:flex;align-items:flex-end;justify-content:center';
  if(ph){ const im=document.createElement('img'); im.src=ph; im.alt=b.name; box.appendChild(im); } else box.appendChild(playerSprite(b));
  const up=document.createElement('button'); up.type='button'; up.className='up'; up.textContent=ph?'Change photo':'Upload photo'; up.onclick=e=>{ e.stopPropagation(); uploadPhoto(b.name); }; box.appendChild(up);
  let u={}; try{ u=JSON.parse(localStorage.getItem('sbPhotos')||'{}'); }catch(e){}
  if(u[b.name]){ const rm=document.createElement('button'); rm.type='button'; rm.className='up rm'; rm.textContent='Remove'; rm.onclick=e=>{ e.stopPropagation(); savePhoto(b.name,null); openPlayer(b.name); }; box.appendChild(rm); }
  return box; }
function playerSprite(b){ /* action shot: his own swing sprite (no team photos yet) */
  const cv=document.createElement('canvas'); try{
  const _g=b.name==='Greg Connell'&&IMG.greg, rr=_g?META.greg[48]:b.lefty?META.batterB[20]:META.batter4[24], img=_g?IMG.greg:b.lefty?IMG.batterB:IMG.batter4; if(!rr||!img) return cv;
  const k=Math.min(1,560/rr[3]); cv.width=Math.round(rr[2]*k); cv.height=Math.round(rr[3]*k); cv.getContext('2d').drawImage(img,rr[0],rr[1],rr[2],rr[3],0,0,cv.width,cv.height); }catch(e){} return cv; }
function openPlayer(name){ let b=LINEUP.find(p=>p.name===name); if(!b){ try{ for(const t of TEAMS){ b=t.lineup.find(p=>p.name===name)||(t.lineup0||[]).find(p=>p.name===name)||Object.values(t.roster||{}).find(p=>p&&p.name===name); if(b) break; } }catch(e){} } if(!b){ try{ b=(window.__GUESTS||[]).find(p=>p.name===name); }catch(e){} } if(!b) return; PC_NAME=name; const idx=LINEUP.indexOf(b); const pr=b.prof||{}, conf=b.conf||{}, bf=b.bf||{};
  const season=line(conf), bfl=line({GM:bf.GM,PA:bf.PA,AB:bf.AB,H:bf.H,'1B':bf['1B'],'2B':bf['2B'],'3B':bf['3B'],HR:bf.HR,RBI:bf.RBI,R:bf.R,BB:bf.BB});
  const SL=softLine(b), non=SL?line(SL):null;   /* softfields 2026-12-22: same line the softball fields play by */
  const g=BOX(b.name), game=line({GM:g.PA?1:0,PA:g.PA,AB:g.AB,H:g.H,'1B':g['1B'],'2B':g['2B'],'3B':g['3B'],HR:g.HR,RBI:g.RBI,R:g.R,BB:g.BB});
  const head='<tr><th></th>'+['Games','OB','PA','OBP','H','AB','AVG','1B','2B','3B','HR','RBI','Runs','BB','SLG'].map(h=>`<th>${h}</th>`).join('')+'</tr>';
  const ab=Object.entries(b.abil||{}).map(([k,t])=>{ const v=TIER_VALUE[t]||0; return `<div class="ab"><span>${/^(Experience|Control|Deception)$/.test(k)?'Pitching '+k:k==='Gap and Go'?'Gap and Go Power':k==='Cut/Backspin'?'Cut/Backspin Power':k}</span><span class="tier">${t}</span><span class="bar"><i style="width:${v}%"></i></span></div>`; }).join('');
  const fld=Object.entries(b.field||{}).map(([k,t])=>`<div class="ab"><span>${POSNAME[k]||k}</span><span class="tier">${t}</span><span class="bar"><i style="width:${TIER_VALUE[t]||0}%"></i></span></div>`).join('');
  const pct=v=>v==null?'—':v;
  const html=`<div class="pcnav"><button type="button" class="pcprev" aria-label="Previous player">◀</button><span>${idx+1} of ${LINEUP.length} · use ← → keys</span><button type="button" class="pcnext" aria-label="Next player">▶</button></div><button class="x" type="button" aria-label="Close">Close ✕</button>
  <div class="top"><div class="photo" id="pcPhoto"></div><div>
    <h2>${teamLogoImg(b.teamName||'Dan Smith','1.3em')}${b.name}</h2><div class="sub">#${pr.no||'—'} · ${POSNAME[b.pos]||b.pos} for ${b.teamName||'Dan Smith'} · bats ${b.lefty?'left':'right'}</div>
    <dl><dt>Full name</dt><dd>${pr.first||''} ${pr.last||''}</dd><dt>Class</dt><dd>${pr.class||'—'}</dd>
      <dt>Bats</dt><dd>${b.lefty?'Left':'Right'}</dd><dt>Throws</dt><dd>${({L:'Left',R:'Right'})[(window.THROWS||{})[b.name]]||'—'}</dd><dt>Height</dt><dd>${pr.ht||'—'}</dd><dt>Weight</dt><dd>${pr.wt?pr.wt+' lb':'—'}</dd>
      <dt>Positions</dt><dd>${[pr.pos1,pr.pos2].filter(Boolean).join(', ')||'—'}</dd><dt>Previous class</dt><dd>${pr.prv||'—'}</dd>
      <dt>2026 Team</dt><dd>${(pr.team||'').replace(/\//g,' / ')}</dd>
      <dt>2026 tournaments</dt><dd>${pr.tourn||'—'}</dd><dt>In-game hitter</dt><dd>${TIERS[tierOf(b.bat)]}</dd></dl>
  </div></div>
  <h3>2026 stats</h3><table>${head}${statRow('This game',game)}${statRow('Real 2026 Season',season)}${b.bf?statRow('Real 2023-2026 Baseball Fields',bfl):''}${non?statRow('Real 2023-2026 Softball Fields',non):''}</table>
  <div class="note">Baseball-field games (${bf.GM||0}, 2023-2026) come from the ballclubz play-by-play: Hall of Fame Classic, Memorial Major, Major World Series and Christan Dowling Dual #2 games on field #1. Softball fields = his 2023-2026 Conference seasons (all teams) minus those games.</div>
  ${b.bf?`<h3>On baseball fields: how he makes outs</h3><table><tr><th></th><th>Ground</th><th>DP</th><th>Fly</th><th>Pop-up</th><th>Line</th><th>HR per AB</th></tr>
    <tr><td>Baseball fields</td><td>${pct(bf.GO)}</td><td>${pct(bf.GIDP)}</td><td>${pct(bf['OF FLY OUT'])}</td><td>${pct(bf['IF POP OUT'])}</td><td>${pct(bf['LINE OUT'])}</td><td>${Number(bf.AB)?(Math.round(1000*bf.HR/bf.AB)/10)+'%':'—'}</td></tr></table>`:''}
  <h3>Power by field</h3><div class="abil">${[['Baseball fields',false],['Softball fields',true]].map(([l,f])=>{ const t=window.__fieldPower(b,f); return `<div class="ab"><span>${l}</span><span class="tier">${t}</span><span class="bar"><i style="width:${TIER_VALUE[t]||0}%"></i></span></div>`; }).join('')}</div>
  <h3>In-game abilities</h3><!--pitlabels--><div class="abil">${ab}</div>
  <h3>Fielding by position</h3><div class="abil">${fld}</div>`;
  $('pcard').innerHTML=html; $('pcPhoto').appendChild(playerPhoto(b));
  { const h2=$('pcard').querySelector('.top h2'), sub=h2&&h2.nextElementSibling; if(sub){ const lab=document.createElement('label'); lab.style.cssText='display:block;margin:6px 0 2px;font-size:13px'; lab.title='Colour of his glove when he is in the field'; lab.textContent='Glove colour ';
      const sel=document.createElement('select'); for(const k in GLOVE_NAMES){ const o=document.createElement('option'); o.value=k; o.textContent=GLOVE_NAMES[k]; sel.appendChild(o); } sel.value=GLOVES[b.name]||'tan';
      sel.onchange=()=>{ GLOVES[b.name]=sel.value; try{ localStorage.setItem('sbGloves',JSON.stringify(GLOVES)); }catch(_){} sendDefense(); }; lab.appendChild(sel); sub.after(lab);
      { const k=rwKey(b.name); if(k && (window.RW_BAT_KEYS||[]).includes(k)){ const lb=document.createElement('label'); lb.style.cssText='display:block;margin:2px 0 2px;font-size:13px'; lb.title='Colour of his bat when he hits'; lb.textContent='Bat colour ';
        const bs=document.createElement('select'); for(const n in BAT_COLORS){ const o=document.createElement('option'); o.value=n; o.textContent=n; bs.appendChild(o); } bs.value=BATCOL[b.name]||'As filmed'; bs.onchange=()=>window.setBatColor(b.name,bs.value); lb.appendChild(bs); lab.after(lb); } } } } $('pcard').querySelector('.pcprev').onclick=()=>stepPlayer(-1); $('pcard').querySelector('.pcnext').onclick=()=>stepPlayer(1); $('pcardWrap').hidden=false; $('pcard').querySelector('.x').focus(); }
/* ===== Announcer (optional): the browser's own voices ===== */
const ANN={ on:true, voice:null, userPicked:false,   /* DW: announcer on by default, voice Mark */
  pick(a){ return a[Math.floor(Math.random()*a.length)]; },
  say(text, cut){ if(!ANN.on || !window.speechSynthesis) return; if(cut) speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); if(ANN.voice) u.voice=ANN.voice; u.rate=1.05; u.pitch=1; speechSynthesis.speak(u); },
  count(){ return `${CB()} ${CS()}`; } };
function loadVoices(){ if(!window.speechSynthesis) return; const sel=$('annVoice'), vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)); if(!vs.length) return; const keep=sel.value;
  sel.innerHTML='<option value="">Default voice</option>'+vs.map(v=>`<option value="${v.name.replace(/"/g,'&quot;')}">${v.name} (${v.lang})</option>`).join(''); sel.value=keep;
  if(!ANN.userPicked){ const m=vs.find(v=>/\bMark\b/i.test(v.name)); if(m){ sel.value=m.name; ANN.voice=m; } } }
if(window.speechSynthesis){ loadVoices(); speechSynthesis.onvoiceschanged=loadVoices; }
$('annVoice').onchange=e=>{ ANN.userPicked=true; ANN.voice=speechSynthesis.getVoices().find(v=>v.name===e.target.value)||null; e.target.blur(); ANN.say('Testing, testing. Good evening, everybody.', true); };
$('annBtn').onclick=e=>{ ANN.on=!ANN.on; e.target.textContent='Announcer: '+(ANN.on?'on':'off'); e.target.setAttribute('aria-pressed',ANN.on); e.target.blur(); if(ANN.on) setUpBatter(true); else if(window.speechSynthesis) speechSynthesis.cancel(); };
function annHit(res,bb,field){ const b=curBatterPrev||curBatter(), n=b.name, fn={left:'left field',right:'right field',center:'center field'}[field];
  const kind = bb.la<8?'ground ball':bb.la<22?'line drive':bb.la<45?'fly ball':'high pop up';
  if(res.foul && S._foulOut){ S._foulOut=false; return ANN.pick([`Foul ball with two strikes. That is a foulout, ${n} is out.`,`Fouled off, and that is a foulout. ${n} is retired.`,`Foul ball. Two strikes on him, so it is a foulout.`]); }
  if(res.foul) return ANN.pick(['Fouled away.','Foul ball, out of play.','Just foul.']) + (S.strikes>=3?'':' Count is '+ANN.count()+'.');
  if(res.hrOut) return ANN.pick([`${n} hits it over the ${fn} fence, but they are over the home run limit. Home run for out.`,`That one is gone to ${fn}, and it is a dead ball out. They have used all ${HR_LIMIT} home runs.`]);
  if(res.hr) return ANN.pick([`${n} hits a high fly ball to ${fn}, way back, and gone! Home run, ${res.dist} feet.`,`Swung on and belted to ${fn}. That ball is out of here! ${n} with a home run.`,`Crushed! ${n} sends one over the ${fn} fence.`]);
  if(res.grd) return `${kind} to ${fn}, it bounces over the fence. Ground-rule double for ${n}.`;
  if(res.caught) return ANN.pick([`${kind} to ${fn}... caught by ${res.caughtBy.replace(/ \(.*\)/,'')}. One away.`.replace('One away',S.outs===1?'One away':S.outs===2?'Two away':'That\'s the out'),`${n} lifts a ${kind}, and it's hauled in.`]);
  if(res.outAt1st) return ANN.pick([`${kind} hit to ${fn}, fielded, the throw to first... he's out.`,`${n} hits it on the ground, the throw is in time. Out at first.`]);
  if(res.safeAt1st) return ANN.pick([`${kind} into ${fn}, and ${n} is aboard with a base hit.`,`Base hit! ${n} lines one into ${fn}.`]);
  return `${kind} to ${fn}${res.wall?', off the wall':''}. ${n} is on his way.`; }
let curBatterPrev=null;
/* DW: autosave after each batter; "Resume game" (on by default) picks the game back up on the next visit */
const SAVE_KEY=window.__derbyOn?'sbDerbySave1':window.__bpOn?'sbBpSave1':'sbGameSave1'; let RESUME_ON=true; try{ RESUME_ON=localStorage.getItem('sbResume')!=='off'; }catch(e){}
function saveGame(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify({v:1, at:Date.now(), order:S.order, outs:S.outs, balls:S.balls, strikes:S.strikes, bases:S.bases, runs:S.runs, box:S.box,
  totalPitches:S.totalPitches, strikeCount:S.strikeCount, walks:S.walks, ks:S.ks, inning:S.inning, innRuns:S.innRuns, innStart:S.innStart, half:S.half?1:0, other:S.other, hrs:S.hrs|0, lob:S.lob|0, hrFix:1, paLog:S.paLog, log:($('log')||{}).innerHTML||''})); }catch(e){} }
/* DW 2026-11-18: a phone can close the page when it is turned sideways or sent to the background; save first so it comes back to the same count */
window.addEventListener('webglcontextlost',e=>{ try{ e.preventDefault(); }catch(_){} try{ saveGame(); }catch(_){} try{ const k='sbCtxLost', last=+sessionStorage.getItem(k)||0; if(Date.now()-last>20000){ sessionStorage.setItem(k,String(Date.now())); sessionStorage.setItem('sbHomeGo','1'); setTimeout(()=>location.reload(),350); } }catch(_){} }, true);   /* DW 2026-11-25: iPhone turned sideways */
{ const quick=()=>{ if(!window.__playLive) saveGame(); }; window.addEventListener('pagehide',quick); document.addEventListener('visibilitychange',()=>{ if(document.hidden) quick(); });
  window.addEventListener('orientationchange',quick); try{ screen.orientation&&screen.orientation.addEventListener('change',quick); }catch(_){} }
function loadGame(){ try{ const g=JSON.parse(localStorage.getItem(SAVE_KEY)||'null'); if(!g||g.v!==1) return false;
  for(const k of ['order','outs','balls','strikes','runs','totalPitches','strikeCount','walks','ks']) if(typeof g[k]==='number') S[k]=g[k];
  if(typeof g.inning==='number'){ S.inning=g.inning; S.innRuns=g.innRuns||[]; S.innStart=g.innStart||0; S.paLog=g.paLog||{}; }
  S.half=g.half?1:0; S.other=(g.other&&typeof g.other.order==='number')?g.other:otherStart(); S.hrs=g.hrs|0; S.lob=g.lob|0; applySides();
  S.order=Math.max(0,Math.min(LINEUP.length-1,S.order|0)); S.bases=Array.isArray(g.bases)&&g.bases.length===4?g.bases:[null,null,null,null]; S.box=g.box||{};
  if(!g.hrFix){ const n=t=>t.lineup.reduce((a,p)=>a+((S.box[p.name]||{}).HR|0),0); S.hrs=Math.max(S.hrs|0,n(batTeam())); S.other.hrs=Math.max(S.other.hrs|0,n(fldTeam())); }
  if(g.log && $('log')) $('log').innerHTML=g.log+' <b>Game resumed.</b>'; return true; }catch(e){ return false; } }
function setResume(on){ RESUME_ON=on; const b=$('btnResume'); b.textContent='Resume game: '+(on?'on':'off'); b.setAttribute('aria-pressed',on); try{ localStorage.setItem('sbResume',on?'on':'off'); }catch(e){} }
function newGame(){ if(S.pitchInFlight||S.playing) return; try{ F3D.call('clearHrBalls'); }catch(e){} tsReset(); try{ CITY_DRAW=null; if(windSelect.value==='city') applyWind(); }catch(e){}   /* a new game draws a new night's wind */ S.order=0; S.outs=0; S.balls=1; S.strikes=1; S.bases=[null,null,null,null]; S.runs=0; S.box={}; S.totalPitches=0; S.strikeCount=0; S.walks=0; S.ks=0; S.lastResult=null; S.inning=1; S.innRuns=[]; S.innStart=0; S.paLog={}; S.paText=null; lastCardName=null; S.half=0; S.hrs=0; S.lob=0; S.other=otherStart(); applySides();
  if($('log')) $('log').innerHTML='New game. Top of the order.'; renderCount(); setUpBatter(false); saveGame(); }
/* DW 2026-11-18: Field view button: show the 3D park between pitches, click again (or Esc) to come back */
let FIELD_VIEW=false;
function setFieldView(on){ const el=$('field3d'); if(on && (!F3D.ready || S.playing || S.pitchInFlight)) return; if(!on) setPractice_(false); FIELD_VIEW=on; el.classList.toggle('show',on); F3D.call('setActive', on); $('btnFieldView').textContent=on?'Batter view':'Field view'; $('btnFieldView').classList.toggle('active',on); }
function setPractice_(on){ try{ const F=window.FIELD3D; if(!F || !F.setPractice) return; if(on){ if(!FIELD_VIEW) setFieldView(true); if(!FIELD_VIEW) return; }
  const r=F.setPractice(on); const b=$('btnPractice'); if(b){ b.textContent=r?'Leave defense practice':'Defense practice'; b.classList.toggle('active',!!r); } }catch(e){ console.error(e); } }
function toggleView(){ if(POPOUT){ try{ localStorage.setItem('sbLayout','classic'); }catch(_){} setLayout('classic'); } else setFieldView(!FIELD_VIEW); }   // DW 2026-11-19: on-screen toggle; in Field + pop-out it goes back to the batter view
$('btnFieldView').onclick=e=>{ toggleView(); e.target.blur(); };
/* ===== Build your own stadium (DW 2026-11-20) ===== */
(()=>{ const NP=19, KEY='sbStadiums', LBL=i=>i===0?'LF line':i===NP-1?'RF line':i===(NP-1)/2?'Center':i<(NP-1)/2?'Left '+(i+1):'Right '+(i+1);
  const loadAll=()=>{ try{ return JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ return {}; } };
  const fromFive=v=>{ const fr=a=>{ const x=Math.min(45,Math.abs(a)), G=a<0?v[1]:v[3], L=a<0?v[0]:v[4]; return x<=22.5 ? v[2]-(v[2]-G)*x/22.5 : G-(G-L)*(x-22.5)/22.5; };
    const d=Array.from({length:NP},(_,i)=>Math.round(fr(-45+(i+0.5)*90/NP))); d[0]=v[0]; d[NP-1]=v[4]; d[(NP-1)/2]=v[2]; return d; };
  const frOf=d=>a=>{ const u=(Math.max(-45,Math.min(45,a))+45)/90*NP-0.5, i=Math.floor(u), f=u-i; if(i<0) return d[0]; if(i>=NP-1) return d[NP-1]; return d[i]*(1-f)+d[i+1]*f; };
  const fresh=()=>({name:'My stadium', d:fromFive([325,365,385,365,325]), h:Array(NP).fill(15), wall:'#141414', top:'#f5c518', board:'rc', eye:'#161616'}); let C=fresh(), wrap=null, orig=null, asT=0;
  const clampD=v=>Math.max(200,Math.min(410,Math.round(+v||0)||325)), clampH=v=>Math.max(2,Math.min(60,Math.round(+v||0)||15));
  function draw(){ const cv=wrap.querySelector('#stCv'), g=cv.getContext('2d'), Wd=cv.width, Hd=cv.height, sc=(Hd-40)/430, ox=Wd/2, oy=Hd-22, P=(x,y)=>[ox+x*sc, oy-y*sc], fr=frOf(C.d);
    g.clearRect(0,0,Wd,Hd); g.fillStyle='#0d1319'; g.fillRect(0,0,Wd,Hd);
    g.beginPath(); g.moveTo(...P(0,0)); for(let a=-45;a<=45.01;a+=0.5){ const r=fr(a), t=a*Math.PI/180; g.lineTo(...P(r*Math.sin(t), r*Math.cos(t))); } g.closePath(); g.fillStyle='#2f6b2c'; g.fill();
    g.beginPath(); g.moveTo(...P(0,0)); g.lineTo(...P(53,53)); g.lineTo(...P(0,106)); g.lineTo(...P(-53,53)); g.closePath(); g.fillStyle='#8a5a3a'; g.fill();
    for(let i=0;i<NP;i++){ const a0=-45+i*90/NP, a1=a0+90/NP, pt=a=>{ const r=fr(a), t=a*Math.PI/180; return P(r*Math.sin(t), r*Math.cos(t)); }; g.beginPath(); g.moveTo(...pt(a0)); for(let a=a0;a<=a1+1e-6;a+=90/NP/4) g.lineTo(...pt(a)); g.lineWidth=2+C.h[i]/6; g.strokeStyle=C.wall; g.stroke();
      g.beginPath(); g.moveTo(...pt(a0)); for(let a=a0;a<=a1+1e-6;a+=90/NP/4) g.lineTo(...pt(a)); g.lineWidth=1.5; g.strokeStyle=C.top; g.stroke(); }
    { const ey=fr(0)+10, e1=P(-70,ey), e2=P(70,ey); g.lineCap='butt'; g.strokeStyle='#5a6573'; g.lineWidth=7; g.beginPath(); g.moveTo(...e1); g.lineTo(...e2); g.stroke(); g.strokeStyle=C.eye||'#161616'; g.lineWidth=5; g.beginPath(); g.moveTo(...e1); g.lineTo(...e2); g.stroke();   /* boardlc/eyecol 2026-12-17: batter's eye and video board on the drawing */
      const sd=C.board==='lc'?-1:1, cx=sd*135; let an=20*sd; for(let i=0;i<12;i++) an=Math.asin(cx/(fr(an)+50))*180/Math.PI; const r=fr(an)+50, th=an*Math.PI/180, c0=P(r*Math.sin(th),r*Math.cos(th));
      g.save(); g.translate(c0[0],c0[1]); g.rotate(th); g.fillStyle='#0b0d10'; g.strokeStyle='#cfd6de'; g.lineWidth=1; g.fillRect(-120*sc/2,-5,120*sc,10); g.strokeRect(-120*sc/2,-5,120*sc,10); g.fillStyle='#ff4d5a'; g.fillRect(-120*sc/2+3,-3,120*sc-6,6); g.restore(); }
    g.fillStyle='#fff'; g.font='600 12px system-ui'; g.textAlign='center'; for(const a of [-45,-22.5,0,22.5,45]){ const r=fr(a), t=a*Math.PI/180, q=P((r-26)*Math.sin(t),(r-26)*Math.cos(t)); g.fillText(String(Math.round(r)),q[0],q[1]); }
    wrap.querySelector('#stSigns').textContent='Wall signs will read '+[-45,-22.5,0,22.5,45].map(a=>Math.round(fr(a))).join(' / ')+' (lines, gaps, center).'; }
  function fill(){ const q=s=>wrap.querySelector(s); q('#stName').value=C.name; q('#stTurf').value=C.turf||(()=>{ try{ return localStorage.getItem('sbTurf')||'std'; }catch(e){ return 'std'; } })(); if(!q('#stTurf').value) q('#stTurf').value='std'; q('#stWall').value=C.wall; q('#stTop').value=C.top; q('#stBoard').value=C.board==='lc'?'lc':'rc'; if(q('#stPat')) q('#stPat').value=C.pat||''; if(q('#stDirt')) q('#stDirt').value=C.dirt||''; q('#stEye').value=/^#[0-9a-f]{6}$/i.test(C.eye||'')?C.eye:'#161616';
    const fr=frOf(C.d); [-45,-22.5,0,22.5,45].forEach((a,i)=>{ q('#st5_'+i).value=Math.round(fr(a)); });
    q('#stRows').innerHTML=C.d.map((d,i)=>'<label class="strow"><span>'+(i+1)+'. '+LBL(i)+'</span><input type="number" min="200" max="410" step="1" data-d="'+i+'" value="'+d+'"> ft<input type="number" min="2" max="60" step="1" data-h="'+i+'" value="'+C.h[i]+'"> ft high</label>').join('');
    const all=loadAll(), names=Object.keys(all); q('#stLoad').innerHTML='<option value="">Saved stadiums ('+names.length+')</option>'+names.map(n=>'<option>'+n.replace(/[<&>]/g,'')+'</option>').join(''); draw(); }
  function read(){ const q=s=>wrap.querySelector(s); C.name=(q('#stName').value||'My stadium').replace(/[<&>]/g,'').slice(0,40); C.wall=q('#stWall').value; C.top=q('#stTop').value; C.board=q('#stBoard').value; if(q('#stPat')) C.pat=q('#stPat').value; if(q('#stDirt')) C.dirt=q('#stDirt').value; C.eye=q('#stEye').value; C.turf=q('#stTurf').value||'std';
    wrap.querySelectorAll('[data-d]').forEach(e=>{ C.d[+e.dataset.d]=clampD(e.value); }); wrap.querySelectorAll('[data-h]').forEach(e=>{ C.h[+e.dataset.h]=clampH(e.value); }); }
  function save(){ read(); const all=loadAll(); try{ if(orig && orig!==C.name && all[orig]){ delete all[orig]; if(localStorage.getItem('sbStadium')===orig) localStorage.setItem('sbStadium',C.name); }   /* a new name renames it, it does not make a second copy */
      all[C.name]=JSON.parse(JSON.stringify(C)); localStorage.setItem(KEY,JSON.stringify(all)); orig=C.name; return true; }catch(e){ return false; } }
  function autosave(){ clearTimeout(asT); asT=setTimeout(()=>{ const ok=save(), q=s=>wrap.querySelector(s); q('#stMsg').textContent=ok?'Saved '+C.name+'.':'Could not save in this browser.'; const all=loadAll(), names=Object.keys(all); q('#stLoad').innerHTML='<option value="">Saved stadiums ('+names.length+')</option>'+names.map(n=>'<option>'+n.replace(/[<&>]/g,'')+'</option>').join(''); },350); }
  function open(){ if(!wrap){ wrap=document.createElement('div'); wrap.className='pcard-wrap'; wrap.innerHTML='<div class="pcard stcard"><h2>Build your own field</h2>'
      +'<style>.stcard{max-width:1060px}.stcard input[type=number]{width:62px;margin:0 4px;font:inherit;background:#18222e;color:inherit;border:1px solid #2c3a4a;border-radius:5px;padding:2px 4px}.stcard input[type=text]{font:inherit;background:#18222e;color:inherit;border:1px solid #2c3a4a;border-radius:5px;padding:3px 6px;width:220px}.stcard button,.stcard select{font:inherit;background:#1d2a38;color:inherit;border:1px solid #37495d;border-radius:6px;padding:4px 10px;cursor:pointer}.stcard .go{background:#e0283a;color:#fff;font-weight:700;border-color:#ff4d5a}.stgrid{display:grid;grid-template-columns:minmax(300px,1fr) 400px;gap:18px}.strow{display:flex;align-items:center;margin:2px 0;font-size:13px}.strow span{width:92px}#stRows{columns:2;column-gap:18px}.stline{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}@media(max-width:820px){.stgrid{grid-template-columns:1fr}#stRows{columns:1}}</style>'
      +'<div class="stline"><label title="Click the name and type to rename this stadium">Name (click to rename) <input id="stName" type="text" maxlength="40" style="font-weight:700;color:#ff4d5a"></label><select id="stLoad"></select><button id="stNew" type="button">New stadium</button><button id="stDel" type="button">Delete this one</button><label style="margin-left:12px">Turf or dirt infield <select id="stTurf" style="max-width:340px">'+$('selTurf').innerHTML+'</select></label><label title="The pattern mowed or painted into the turf">Pattern <select id="stPat">'+$('selTurfPat').innerHTML+'</select></label><label title="The colour of the infield dirt">Infield dirt <select id="stDirt"><option value="">The turf&#39;s own dirt</option><option value="clay">Red clay</option><option value="brown">Brown</option><option value="sandy">Sandy</option><option value="terra">Terracotta</option><option value="tan">Light tan</option><option value="grey">Grey</option><option value="dkgrey">Dark grey</option><option value="black">Black</option></select></label></div>'
      +'<div class="stgrid"><div><h3>Quick shape</h3><div class="stline">'+['LF line','Left center','Center','Right center','RF line'].map((n,i)=>'<label>'+n+'<input id="st5_'+i+'" type="number" min="200" max="410"></label>').join('')+'<button id="stFill5" type="button">Set all panels from these</button></div>'
      +'<div class="stline"><label>Wall height<input id="stHall" type="number" min="2" max="60" value="15"> ft</label><button id="stFillH" type="button">Set every panel to this height</button></div>'
      +'<h3>Every panel, left field line to right field line</h3><div id="stRows"></div></div>'
      +'<div><canvas id="stCv" width="400" height="330" style="width:100%;border-radius:8px"></canvas><div id="stSigns" style="font-size:12px;opacity:.8;margin:4px 0 10px"></div>'
      +'<div class="stline"><label>Wall colour <input id="stWall" type="color"></label><label>Fence topper colour <input id="stTop" type="color"></label></div>'
      +'<div class="stline"><label title="Where the video board stands behind the fence">Video board <select id="stBoard"><option value="rc">Right center</option><option value="lc">Left center</option></select></label><label title="Colour of the batter\'s eye (the screen behind center field). Black is the usual">Batter\'s eye colour <input id="stEye" type="color"></label><button id="stEyeBlk" type="button" title="Back to the usual black batter\'s eye">Black</button></div>'
      +'<div style="font-size:12px;opacity:.75">Every change saves itself. Distances 200 to 410 ft, heights 2 to 60 ft. The stadium uses the Melbourne Night turf (the Turf menu still works), lights and board.</div></div></div>'
      +'<div class="stline" style="margin-top:12px"><button id="stPlay" class="go" type="button">Save and play here</button><button id="stView" type="button" title="Saves this stadium and shows it in the 3D field view. A Back to builder button brings you right back here">View stadium</button><button id="stSave" type="button">Save</button><button id="stCopy" type="button" title="Copies this stadium as text, to paste into another browser or send in">Copy stadium</button><button id="stPaste" type="button" title="Loads a stadium from text pasted into the box">Load pasted stadium</button><button id="stClose" type="button">Close</button><span id="stMsg" style="font-size:12px;color:#ff4d5a"></span></div><textarea id="stTxt" rows="3" style="width:100%;margin-top:8px;font:12px monospace;display:none" placeholder="Paste a copied stadium here, then press Load pasted stadium"></textarea></div>';
      document.body.appendChild(wrap); for(const ev of ['keydown','keyup','keypress']) wrap.addEventListener(ev,e=>{ if(e.key==='Escape'){ wrap.hidden=true; } e.stopPropagation(); });
      const q=s=>wrap.querySelector(s), msg=t=>{ q('#stMsg').textContent=t; };
      wrap.addEventListener('input',e=>{ const t=e.target; if(t.dataset.d!=null||t.dataset.h!=null||t.id==='stWall'||t.id==='stTop'||t.id==='stTurf'||t.id==='stBoard'||t.id==='stPat'||t.id==='stDirt'||t.id==='stEye'){ read(); draw(); autosave(); } else if(t.id==='stName'){ if(t.value.trim()) autosave(); } });   /* DW: it saves itself after every change */
      q('#stName').addEventListener('focus',e=>e.target.select());
      q('#stNew').onclick=()=>{ clearTimeout(asT); const all=loadAll(); let n=1, nm='New stadium'; while(all[nm]) nm='New stadium '+(++n); C=fresh(); C.name=nm; orig=null; fill(); autosave(); q('#stName').focus(); };
      wrap.addEventListener('change',e=>{ const t=e.target; if(t.dataset.d!=null){ t.value=clampD(t.value); } else if(t.dataset.h!=null){ t.value=clampH(t.value); } else return; read(); const fr=frOf(C.d); [-45,-22.5,0,22.5,45].forEach((a,i)=>{ q('#st5_'+i).value=Math.round(fr(a)); }); draw(); });   /* tidy the number he typed; the rows are not rebuilt, so Tab keeps moving down the list */
      q('#stFill5').onclick=()=>{ read(); C.d=fromFive([0,1,2,3,4].map(i=>clampD(q('#st5_'+i).value))); fill(); autosave(); };
      q('#stFillH').onclick=()=>{ read(); C.h=Array(NP).fill(clampH(q('#stHall').value)); fill(); autosave(); };
      q('#stLoad').onchange=e=>{ const all=loadAll(), c=all[e.target.value]; if(c && Array.isArray(c.d) && c.d.length===NP){ clearTimeout(asT); C=JSON.parse(JSON.stringify(c)); orig=C.name; fill(); msg('Loaded '+C.name+'.'); } };
      q('#stDel').onclick=()=>{ read(); const all=loadAll(); if(all[C.name]){ delete all[C.name]; try{ localStorage.setItem(KEY,JSON.stringify(all)); if(localStorage.getItem('sbStadium')===C.name) localStorage.removeItem('sbStadium'); }catch(e){} msg('Deleted '+C.name+'.'); orig=null; fill(); } else msg('That name is not saved yet.'); };
      q('#stSave').onclick=()=>{ msg(save()?'Saved '+C.name+'.':'Could not save in this browser.'); fill(); };
      q('#stPlay').onclick=()=>{ if(!save()){ msg('Could not save in this browser.'); return; } try{ saveGame(); localStorage.setItem('sbStadium',C.name); localStorage.setItem('sbPark','custom'); if(C.turf) localStorage.setItem('sbTurf',C.turf); localStorage.setItem('sbTurfPat',C.pat||''); }catch(_){} const u=new URL(location.href); u.searchParams.set('park','custom'); location.href=u.href; };
      q('#stBoard').onchange=()=>{ read(); draw(); autosave(); }; q('#stEyeBlk').onclick=()=>{ q('#stEye').value='#161616'; read(); draw(); autosave(); };
      /* stprev 2026-12-17 (DW): point at View stadium = a pop-out of the 3D field as it stands now, drawn in a little frame of its own */
      { const vb=q('#stView'); let box=null, fr=null, key='', tIn=0;
        const srcOf=n=>{ const e=[...document.scripts].find(x=>x.src && x.src.indexOf(n)>=0 && !/phone\//.test(x.src)); return e?e.src:n; };
        const make=()=>{ read(); const k=JSON.stringify(C); if(fr && k===key) return; key=k; if(fr) fr.remove();
          fr=document.createElement('iframe'); fr.setAttribute('aria-hidden','true'); fr.style.cssText='width:100%;height:100%;border:0;display:block;background:#05070c';
          const js=v=>JSON.stringify(v).replace(/</g,'\\u003c');
          fr.srcdoc='<!doctype html><html><head><style>html,body{margin:0;height:100%;background:#05070c;overflow:hidden}#h{position:absolute;inset:0}</style></head><body><div id="h"></div>'
            +'<script>var P=window.parent; window.__EMBED__=true; window.__PARK="custom"; window.__STADIUM='+js(C)+'; window.__TURF='+js(C.turf||'std')+'; window.__TURFPAT='+js(C.pat||'')+'; window.__DIRT='+js(C.dirt||'')+'; window.__MEDIA=P.__MEDIA; window.__AV=P.__AV; window.__PH=function(p){return p}; window.__ASSET_H=P.__ASSET_H; window.__PARKS_BASE=P.__PARKS_BASE||""; window.__every=function(f,ms){ return setInterval(f,Math.max(50,+ms||0)); }; window.parent=window;'
            +'addEventListener("message",function(e){ var d=e.data; if(d&&d.f3d==="ready"&&!window.__rdy){ window.__rdy=1; postMessage({f3d:"call",m:"setActive",a:[true]},"*"); try{ var r=document.getElementById("h").shadowRoot, u=r.querySelector(".hud"); if(u) u.style.display="none"; }catch(_){} } });<\/script>'
            +'<script src="'+srcOf('lib/three.min.js')+'"><\/script><script src="'+srcOf('js/field3d.js')+'"><\/script><script src="'+srcOf('lib/GLTFLoader.js')+'"><\/script>'
            +'<script>window.mountField3D(document.getElementById("h"));<\/script></body></html>';
          box.querySelector('.stpv').appendChild(fr); };
        const show=()=>{ if(!box){ box=document.createElement('div'); box.id='stPrev'; box.style.cssText='position:fixed;z-index:10080;width:min(720px,70vw);aspect-ratio:16/9;background:#05070c;border:2px solid #ff4d5a;border-radius:10px;box-shadow:0 10px 40px #000;overflow:hidden;pointer-events:none';
            box.innerHTML='<div class="stpv" style="position:absolute;inset:0"></div><div style="position:absolute;left:0;right:0;top:0;padding:6px 10px;font:600 13px system-ui,sans-serif;color:#fff;background:linear-gradient(#000a,#0000)">Your stadium in 3D (drawing it takes a few seconds the first time). Click View stadium to walk around in it.</div>'; document.body.appendChild(box); }
          make(); act(true); const r=vb.getBoundingClientRect(), w=box.offsetWidth||640, h=box.offsetHeight||360; box.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left))+'px'; box.style.top=Math.max(6,r.top-h-10)+'px'; box.style.display=''; };
        vb.addEventListener('mouseenter',()=>{ clearTimeout(tIn); tIn=setTimeout(show,250); });
        const act=on=>{ try{ if(fr && fr.contentWindow && fr.contentWindow.__rdy) fr.contentWindow.postMessage({f3d:'call',m:'setActive',a:[on]},'*'); }catch(_){} };
        const hide=()=>{ clearTimeout(tIn); if(box && box.style.display!=='none'){ box.style.display='none'; act(false); } };
        vb.addEventListener('mouseleave',hide); wrap.addEventListener('mousedown',hide,true);
        __every(()=>{ if(fr && wrap.hidden){ hide(); fr.remove(); fr=null; key=''; } },1000); }
      q('#stView').onclick=()=>{ if(!save()){ msg('Could not save in this browser.'); return; } try{ saveGame(); localStorage.setItem('sbStadium',C.name); localStorage.setItem('sbPark','custom'); if(C.turf) localStorage.setItem('sbTurf',C.turf); localStorage.setItem('sbTurfPat',C.pat||''); sessionStorage.setItem('sbStView','1'); }catch(_){} const u=new URL(location.href); u.searchParams.set('park','custom'); location.href=u.href; };   /* DW 2026-12-17: View stadium = save, reload into this stadium, open the field view */
      q('#stCopy').onclick=()=>{ read(); const tx=JSON.stringify(C), ta=q('#stTxt'); ta.style.display=''; ta.value=tx; ta.focus(); ta.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(_){} try{ if(navigator.clipboard) navigator.clipboard.writeText(tx).catch(()=>{}); }catch(_){} msg(ok?'Copied. Paste it wherever you need it.':'The text is in the box below: select it and copy.'); };
      q('#stPaste').onclick=()=>{ const ta=q('#stTxt'); if(ta.style.display==='none' || !ta.value.trim()){ ta.style.display=''; ta.value=''; ta.focus(); msg('Paste the stadium text into the box, then press this again.'); return; }
        try{ const c=JSON.parse(ta.value.trim()); if(!c || !Array.isArray(c.d) || c.d.length!==NP || !Array.isArray(c.h) || c.h.length!==NP) throw 0; clearTimeout(asT); C={name:String(c.name||'My stadium').slice(0,40), d:c.d.map(clampD), h:c.h.map(clampH), wall:/^#[0-9a-f]{6}$/i.test(c.wall)?c.wall:'#141414', top:/^#[0-9a-f]{6}$/i.test(c.top)?c.top:'#f5c518', board:c.board==='lc'?'lc':'rc', eye:/^#[0-9a-f]{6}$/i.test(c.eye||'')?c.eye:'#161616'}; if(typeof c.turf==='string' && [...q('#stTurf').options].some(o=>o.value===c.turf)) C.turf=c.turf; orig=null; fill(); msg(save()?'Loaded and saved '+C.name+'.':'Loaded, but could not save in this browser.'); fill(); }catch(_){ msg('That text is not a stadium.'); } };
      q('#stClose').onclick=()=>{ wrap.hidden=true; }; wrap.addEventListener('mousedown',e=>{ if(e.target===wrap) wrap.hidden=true; }); }
    try{ const all=loadAll(), nm=localStorage.getItem('sbStadium'); if(nm && all[nm] && all[nm].d && all[nm].d.length===NP){ C=JSON.parse(JSON.stringify(all[nm])); orig=nm; } else if(all[C.name]) orig=C.name; }catch(e){}
    wrap.hidden=false; fill(); }
  $('btnStadium').onclick=e=>{ e.target.blur(); e.stopPropagation(); try{ const h=document.querySelector('header'); h.classList.remove('open'); const mb=$('btnMenu'); if(mb){ mb.setAttribute('aria-expanded','false'); mb.innerHTML='&#9662; Menu'; } }catch(_){} open(); wrap.style.zIndex='70'; }; })();   /* the Menu folds away so the builder is in the clear */
/* parkedit 2026-12-18 (DW): "a way to edit a transformed field in the game so I can change the field turf or dirt and move the video board and flag around".
   Owner only. Live 3D preview in a little frame; Save keeps it in this browser; Copy settings gives the text to send so it goes into the game for everyone. */
(()=>{ let own=false; try{ own=localStorage.getItem('sbOwner')==='1'; }catch(_){} const b=$('btnParkEdit'); if(!b) return;
  /* pe2 2026-12-18 (DW couldn't find it in the derby): the button shows for the owner on every field and mode; the field to edit is picked inside the editor */
  const nm=o=>o.textContent.replace(/\s*\(LF.*$/,''), EDITABLE=[...$('selPark').options].filter(o=>o.value!=='custom' && !o.disabled).sort((x,y)=>nm(x).localeCompare(nm(y)));   /* peall 2026-12-19 (DW): every field, alphabetical */
  if(!own || !EDITABLE.length) return; b.style.display='';
  const here=(typeof PARK_ID!=='undefined'?PARK_ID:''); let pid=EDITABLE.some(o=>o.value===here)?here:EDITABLE[0].value; const pnameOf=id=>{ const o=EDITABLE.find(x=>x.value===id); return o?nm(o):id; }; let pname=pnameOf(pid);
  const PECOL=['wall','top','eye'];   /* pecol 2026-12-19 (DW): fence, fence topper and batter's eye colours; left out = the field's own */
  const KEY='sbParkEdit', all=()=>{ try{ return JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(_){ return {}; } };
  let wrap=null, E=null, fr=null, tm=0;
  const cur=()=>{ const e=Object.assign({},(window.__PARK_EDITS||{})[pid],all()[pid]); return { turf:e.turf||'', pat:e.pat||'', dirt:e.dirt||'', wall:e.wall||'', top:e.top||'', eye:e.eye||'', board:e.board||'rc', flagA:e.flagA!=null?+e.flagA:(e.board==='lc'?17:-17), flagR:e.flagR!=null?+e.flagR:40 }; };
  const preview=()=>{ const box=wrap.querySelector('#peView'); if(fr) fr.remove(); const srcOf=n=>{ const x=[...document.scripts].find(y=>y.src && y.src.indexOf(n)>=0 && !/phone\//.test(y.src)); return x?x.src:n; }, js=v=>JSON.stringify(v).replace(/</g,'\\u003c');
    fr=document.createElement('iframe'); fr.style.cssText='width:100%;height:100%;border:0;display:block;background:#05070c';
    fr.srcdoc='<!doctype html><html><head><style>html,body{margin:0;height:100%;background:#05070c;overflow:hidden}#h{position:absolute;inset:0}</style></head><body><div id="h"></div>'
      +'<script>var P=window.parent; window.__EMBED__=true; window.__PARK='+js(pid)+'; window.__PARKEDIT='+js(Object.assign({wall:'',top:'',eye:''},E,{turf:E.turf||'std'}))+'; window.__MEDIA=P.__MEDIA; window.__AV=P.__AV; window.__PH=function(p){return p}; window.__ASSET_H=P.__ASSET_H; window.__PARKS_BASE=P.__PARKS_BASE||""; window.__every=function(f,ms){ return setInterval(f,Math.max(50,+ms||0)); }; window.parent=window;'
      +'addEventListener("message",function(e){ var d=e.data; if(d&&d.f3d==="ready"&&!window.__rdy){ window.__rdy=1; postMessage({f3d:"call",m:"setActive",a:[true]},"*"); try{ var u=document.getElementById("h").shadowRoot.querySelector(".hud"); if(u) u.style.display="none"; }catch(_){} } });<\/script>'
      +'<script src="'+srcOf('lib/three.min.js')+'"><\/script><script src="'+srcOf('js/field3d.js')+'"><\/script><script src="'+srcOf('lib/GLTFLoader.js')+'"><\/script>'
      +'<script>window.mountField3D(document.getElementById("h"));<\/script></body></html>';
    box.appendChild(fr); };
  const read=()=>{ const q=s=>wrap.querySelector(s); E={ turf:q('#peTurf').value, pat:q('#pePat').value, dirt:q('#peDirt').value, board:q('#peBoard').value, flagA:+q('#peFlagA').value, flagR:+q('#peFlagR').value }; for(const k of PECOL){ const i=q('#pe_'+k); if(i.dataset.set==='1') E[k]=i.value; q('#pe_'+k+'v').textContent=i.dataset.set==='1'?i.value.toUpperCase():"field's own"; } q('#peFlagAv').textContent=(E.flagA<0?Math.abs(E.flagA)+'° toward left field':E.flagA>0?E.flagA+'° toward right field':'dead center'); q('#peFlagRv').textContent=E.flagR+' ft'; const kd=(window.__PARK_KINDS||{})[pid]||'full'; if(kd!=='full'){ for(const k of ['board','wall','top','eye']) delete E[k]; if(kd!=='groundflag'){ delete E.flagA; delete E.flagR; } if(kd==='none'){ delete E.turf; delete E.pat; delete E.dirt; } } };
  const changed=()=>{ read(); clearTimeout(tm); tm=setTimeout(preview,700); };
  const open=()=>{ if(!wrap){ wrap=document.createElement('div'); wrap.className='pcard-wrap'; wrap.style.zIndex='10055';
      const tOpts=[...$('selTurf').options].map(o=>'<option value="'+o.value+'">'+(o.value==='std'?"This field's own grass and dirt":o.textContent)+'</option>').join('');
      wrap.innerHTML='<div class="pcard" style="max-width:1100px;width:96vw"><h2 style="margin:0 0 8px">Edit a field</h2>'
        +'<style>#peGrid{display:grid;grid-template-columns:330px 1fr;gap:16px}#peGrid label{display:block;margin:10px 0 4px;font-weight:600}#peGrid select,#peGrid button{font:inherit;background:#1d2a38;color:inherit;border:1px solid #37495d;border-radius:6px;padding:5px 10px;cursor:pointer}#peGrid input[type=range]{width:100%}#peGrid .go{background:#e0283a;color:#fff;font-weight:700;border-color:#ff4d5a}@media(max-width:820px){#peGrid{grid-template-columns:1fr}}</style>'
        +'<div id="peGrid"><div><label>Field</label><select id="pePark" style="width:100%">'+EDITABLE.map(o=>'<option value="'+o.value+'">'+nm(o).replace(/[<&>]/g,'')+'</option>').join('')+'</select><div id="peNote" style="display:none;font-size:12px;color:#ffd23f;margin-top:8px"></div><div id="peGrpG"><label>Turf or dirt</label><select id="peTurf" style="width:100%">'+tOpts+'</select>'
        +'<label>Turf pattern</label><select id="pePat" style="width:100%">'+$('selTurfPat').innerHTML+'</select>'
        +'<label>Infield dirt</label><select id="peDirt" style="width:100%"><option value="">The turf&#39;s own dirt</option><option value="clay">Red clay</option><option value="brown">Brown</option><option value="sandy">Sandy</option><option value="terra">Terracotta</option><option value="tan">Light tan</option><option value="grey">Grey</option><option value="dkgrey">Dark grey</option><option value="black">Black</option></select></div><div id="peGrpF">'
        +'<label>Video board</label><select id="peBoard" style="width:100%"><option value="rc">Right center</option><option value="lc">Left center</option></select>'
        +[['wall','Fence colour','#1f5c3a'],['top','Fence topper colour','#f5c518'],['eye','Batter&#39;s eye colour','#161616']].map(([k,t,d])=>'<label>'+t+' <span id="pe_'+k+'v" style="font-weight:400;opacity:.8"></span></label><div style="display:flex;gap:8px;align-items:center"><input id="pe_'+k+'" type="color" value="'+d+'" data-def="'+d+'" style="width:70px;height:30px;padding:0;border:1px solid #37495d;border-radius:6px;background:none;cursor:pointer"><button id="pe_'+k+'own" type="button" title="Use the colour this field already has">Field&#39;s own</button>'+(k==='eye'?'<button id="pe_eyeBlk" type="button" title="The usual black batter&#39;s eye">Black</button>':'')+'</div>').join('')+'</div><div id="peGrpL">'
        +'<label>Flag spot <span id="peFlagAv" style="font-weight:400;opacity:.8"></span></label><input id="peFlagA" type="range" min="-44" max="44" step="1">'
        +'<label>Flag distance behind the fence <span id="peFlagRv" style="font-weight:400;opacity:.8"></span></label><input id="peFlagR" type="range" min="10" max="120" step="5"></div>'
        +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px"><button id="peSave" class="go" type="button" title="Keep these changes in this browser and play here">Save and play here</button><button id="peCopy" type="button" title="Copies the settings so you can send them to Claude to put them in the game for everyone">Copy settings</button><button id="peUndo" type="button" title="Back to how the field is in the game">Undo my changes</button><button id="peClose" type="button">Close</button></div>'
        +'<div id="peMsg" style="font-size:12px;color:#ff4d5a;margin-top:8px"></div><textarea id="peTxt" rows="3" style="width:100%;margin-top:6px;font:12px monospace;display:none"></textarea>'
        +'<div style="font-size:12px;opacity:.75;margin-top:8px">Saved changes are only on this computer. To put them in the game for everyone, press Copy settings and send the text to Claude.</div></div>'
        +'<div style="position:relative;aspect-ratio:16/9;background:#05070c;border-radius:8px;overflow:hidden;border:1px solid #2c3a4a"><div id="peView" style="position:absolute;inset:0"></div><div style="position:absolute;left:8px;top:6px;font:600 12px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none">Live preview (redraws a moment after each change)</div></div></div></div>';
      document.body.appendChild(wrap); for(const ev of ['keydown','keyup','keypress']) wrap.addEventListener(ev,e=>{ if(e.key==='Escape') close(); e.stopPropagation(); });
      const q=s=>wrap.querySelector(s), msg=t=>{ q('#peMsg').textContent=t; };
      for(const id of ['#peTurf','#pePat','#peDirt','#peBoard']) q(id).addEventListener('change',changed); for(const id of ['#peFlagA','#peFlagR']) q(id).addEventListener('input',changed);
      for(const k of PECOL){ const i=q('#pe_'+k); i.addEventListener('input',()=>{ i.dataset.set='1'; changed(); }); q('#pe_'+k+'own').onclick=()=>{ i.dataset.set=''; i.value=i.dataset.def; changed(); }; } q('#pe_eyeBlk').onclick=()=>{ const i=q('#pe_eye'); i.value='#161616'; i.dataset.set='1'; changed(); };
      q('#peBoard').addEventListener('change',()=>{ const a=+q('#peFlagA').value; if((q('#peBoard').value==='lc' && a<0 && a>-30) || (q('#peBoard').value==='rc' && a>0 && a<30)){ q('#peFlagA').value=-a; changed(); } });   /* keep the flag off the board */
      q('#pePark').addEventListener('change',()=>{ pid=q('#pePark').value; pname=pnameOf(pid); fill(); });
      q('#peSave').onclick=()=>{ read(); const m=all(); m[pid]=E; try{ localStorage.setItem(KEY,JSON.stringify(m)); if(E.turf) localStorage.setItem('sbTurf:'+pid,E.turf); }catch(_){} if(pid!==here){ msg('Saved for '+pname+'. It shows the next time you play there.'); return; } try{ saveGame(); sessionStorage.setItem('sbHomeGo','1'); }catch(_){} location.reload(); };
      q('#peCopy').onclick=()=>{ read(); const tx=JSON.stringify(Object.assign({park:pid,name:pname},E)), ta=q('#peTxt'); ta.style.display=''; ta.value=tx; ta.select(); let c=false; try{ c=document.execCommand('copy'); }catch(_){} try{ navigator.clipboard&&navigator.clipboard.writeText(tx).catch(()=>{}); }catch(_){} msg(c?'Copied. Paste it to Claude to put it in the game for everyone.':'Select the text below and copy it.'); };
      q('#peUndo').onclick=()=>{ const m=all(); delete m[pid]; try{ localStorage.setItem(KEY,JSON.stringify(m)); localStorage.removeItem('sbTurf:'+pid); }catch(_){} if(pid!==here){ fill(); msg('Back to how '+pname+' is in the game.'); return; } try{ saveGame(); sessionStorage.setItem('sbHomeGo','1'); }catch(_){} location.reload(); };
      q('#peClose').onclick=close; wrap.addEventListener('mousedown',e=>{ if(e.target===wrap) close(); }); }
    fill(); wrap.hidden=false; try{ if(!window.__paused && window.__setPaused) window.__setPaused(true,true); }catch(_){} };
  const fill=()=>{ const c=cur(), q=s=>wrap.querySelector(s); q('#pePark').value=pid; let tv=c.turf; if(!tv){ try{ tv=localStorage.getItem('sbTurf:'+pid)||'std'; }catch(_){ tv='std'; } } q('#peTurf').value=tv; if(!q('#peTurf').value) q('#peTurf').value='std';
    { const k=(window.__PARK_KINDS||{})[pid]||'full', sh=(id,on)=>{ q(id).style.display=on?'':'none'; }; sh('#peGrpG',k!=='none'); sh('#peGrpF',k==='full'); sh('#peGrpL',k==='full'||k==='groundflag'); const n=q('#peNote'); n.textContent=k==='none'?'This field is built from its own pictures, so nothing here can change it yet.':k==='full'?'':'This field\'s fence, board and batter\'s eye are built from its own pictures, so only '+(k==='groundflag'?'the grass, dirt and flag':'the grass and dirt')+' can change here.'; n.style.display=k==='full'?'none':''; }
    q('#pePat').value=c.pat; q('#peDirt').value=c.dirt; q('#peBoard').value=c.board; q('#peFlagA').value=c.flagA; q('#peFlagR').value=c.flagR; for(const k of PECOL){ const i=q('#pe_'+k), v=/^#[0-9a-f]{6}$/i.test(c[k])?c[k]:''; i.dataset.set=v?'1':''; i.value=v||i.dataset.def; } q('#peMsg').textContent=''; q('#peTxt').style.display='none';
    read(); preview(); };
  const close=()=>{ if(!wrap) return; wrap.hidden=true; if(fr){ fr.remove(); fr=null; } };
  b.onclick=e=>{ e.stopPropagation(); try{ const h=document.querySelector('header'); h.classList.remove('open'); const mb=$('btnMenu'); if(mb){ mb.setAttribute('aria-expanded','false'); mb.innerHTML='&#9662; Menu'; } }catch(_){} open(); }; })();
/* DW 2026-12-17: after View stadium, open the field view on the built stadium with a Back to builder button */
(()=>{ let go=false; try{ go=sessionStorage.getItem('sbStView')==='1'; sessionStorage.removeItem('sbStView'); }catch(_){} if(!go || PARK_ID!=='custom') return;
  const b=document.createElement('button'); b.type='button'; b.id='btnStBack'; b.textContent='Back to builder'; b.title='Close the field view and open Build your own field again';
  b.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:80;font:700 15px system-ui,sans-serif;padding:8px 18px;border-radius:8px;border:1px solid #ff4d5a;background:#e0283a;color:#fff;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.6)';
  let shown=false, done=false, t0=Date.now();
  __every(()=>{ if(done) return; if(!shown){ if(F3D.ready && !S.playing && !document.getElementById('ldBar') && !(document.querySelector('#teamPick.home')||{}).offsetParent){ setFieldView(true); if(FIELD_VIEW){ shown=true; document.body.appendChild(b); } } else if(Date.now()-t0>90000) done=true; return; }
    done=true; },250);   /* the button stays until it is pressed, even if the field view closes */
  b.onclick=e=>{ e.stopPropagation(); done=true; b.remove(); setFieldView(false); $('btnStadium').click(); }; })();
$('btnPractice').onclick=e=>{ const F=window.FIELD3D; setPractice_(!(F&&F.practiceOn&&F.practiceOn())); e.target.blur(); try{ document.querySelector('header').classList.remove('open'); }catch(_){} };
addEventListener('keydown',e=>{ if(e.key==='Escape' && FIELD_VIEW) setFieldView(false); });
addEventListener('keydown',e=>{ if((e.key==='v'||e.key==='V') && !e.ctrlKey && !e.altKey && !e.metaKey && !/INPUT|SELECT|TEXTAREA/.test((e.target&&e.target.tagName)||'')) toggleView(); });
document.querySelectorAll('.uniSel').forEach(uniMenus(()=>{ try{ saveGame(); }catch(_){} location.reload(); }));
/* DW: Layout switch. Field + pop-out: the 3D park stays on screen and drawing; the middle third of the plate view sits in a box on the right */
let POPOUT=false;
function setLayout(v){ POPOUT = v==='popout'; const st=$('stage'), box=$('popBox'), cv=$('cv'), f=$('field3d');
  if(POPOUT){ if(FIELD_VIEW) setFieldView(false); box.appendChild(cv); st.classList.add('popout'); box.classList.remove('away'); if(F3D.ready){ f.classList.add('show'); F3D.call('setActive', true); } }
  else { st.insertBefore(cv, st.firstChild); st.classList.remove('popout'); if(!S.playing){ f.classList.remove('show'); if(F3D.ready) F3D.call('setActive', false); } }
  $('btnFieldView').textContent = POPOUT ? 'Batter view' : (FIELD_VIEW?'Batter view':'Field view'); $('btnFieldView').classList.toggle('active', POPOUT||FIELD_VIEW); $('selLayout').value = POPOUT ? 'popout' : 'classic'; }
{ let v='classic'; try{ v=new URL(location.href).searchParams.get('layout') || localStorage.getItem('sbLayout') || 'classic'; }catch(_){}
  $('selLayout').onchange=e=>{ try{ localStorage.setItem('sbLayout',e.target.value); }catch(_){} setLayout(e.target.value); e.target.blur(); }; setLayout(v); }
{ let v='0'; try{ v=localStorage.getItem('sbBoard1')==='1'?'1':'0'; }catch(_){} $('selBoard1').value=v; $('board1Wrap').style.display='none'; try{ localStorage.setItem('sbBoard1','0'); }catch(_){} v='0'; $('selBoard1').value='0';   // DW 2026-11-19: first video screen removed
  $('selBoard1').onchange=e=>{ try{ saveGame(); localStorage.setItem('sbBoard1',e.target.value); }catch(_){} location.reload(); }; }
/* DW 2026-11-18: one drop-down for all the top controls, and a switch for the lower-left batter info */
{ const hd=document.querySelector('header'), mb=$('btnMenu'); const setM=on=>{ hd.classList.toggle('open',on); mb.setAttribute('aria-expanded',on); mb.innerHTML=(on?'&#9652;':'&#9662;')+' Menu'; };
  mb.onclick=e=>{ setM(!hd.classList.contains('open')); e.target.blur(); };
  document.addEventListener('pointerdown',e=>{ if(hd.classList.contains('open') && !hd.contains(e.target) && !(e.target.closest&&e.target.closest('#touch'))) setM(false); }, true);
  addEventListener('keydown',e=>{ if(!hd.classList.contains('open')) return; const tg=e.target&&e.target.tagName; if(e.key==='Escape' || (e.key===' ' && !/INPUT|SELECT|TEXTAREA/.test(tg||''))){ setM(false); if(e.key===' '){ e.preventDefault(); try{ document.activeElement&&document.activeElement.blur(); }catch(_){} } } }, true);   /* DW 2026-11-22: space or a click off the menu closes it */
  let info=true; try{ info=localStorage.getItem('sbInfo')!=='0'; }catch(_){}
  const setI=on=>{ info=on; $('nowBat').style.visibility=on?'':'hidden'; $('btnInfo').textContent='Batter info: '+(on?'on':'off'); $('btnInfo').setAttribute('aria-pressed',on); try{ localStorage.setItem('sbInfo',on?'1':'0'); }catch(_){} };
  $('btnInfo').onclick=e=>{ setI(!info); e.target.blur(); }; setI(info); }
try{ const mb=$('btnInfo').parentNode, ab=$('annBtn'), av=$('annVoice'); if(ab) mb.insertBefore(ab,$('btnInfo')); if(av){ const l=document.createElement('label'); l.textContent='Voice '; l.title='Announcer voice'; l.appendChild(av); mb.insertBefore(l,$('btnInfo')); av.style.maxWidth='170px'; } }catch(e){}   /* DW 2026-11-20: announcer in the Menu */
{ let rp=true; try{ rp=localStorage.getItem('sbRatePop')!=='0'; }catch(_){} const setR=on=>{ rp=on; $('btnRatePop').textContent='Range/Arm: '+(on?'on':'off'); try{ localStorage.setItem('sbRatePop',on?'1':'0'); }catch(_){} }; $('btnRatePop').onclick=e=>{ setR(!rp); e.target.blur(); }; setR(rp); }
{ let rn=true; try{ rn=localStorage.getItem('sbRateName')!=='0'; }catch(_){} const b=$('btnRateName'); const setN=on=>{ rn=on; if(b) b.textContent='Range/Arm shows: '+(on?'rating':'number'); try{ localStorage.setItem('sbRateName',on?'1':'0'); }catch(_){} }; if(b){ b.onclick=e=>{ setN(!rn); e.target.blur(); }; setN(rn); } }
/* DW 2026-11-20: the umpire and the manager speak in their own voices, with a short banner on the screen */
function shout(text,pitch,rate,banner){ if(window.__derbyOn) return;   /* DW 2026-12-02: no count calls in the derby */ try{ if(banner){ let el=$('shoutBox'); if(!el){ el=document.createElement('div'); el.id='shoutBox'; el.style.cssText='position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:45;pointer-events:none;font:800 30px/1 var(--display,system-ui);letter-spacing:.04em;color:#ff4d5a;background:rgba(10,14,20,.78);padding:10px 18px;border-radius:10px;text-shadow:0 2px 4px #000'; $('stage').appendChild(el); }
    el.textContent=banner; el.style.display=''; clearTimeout(shout.t); shout.t=setTimeout(()=>{ el.style.display='none'; },2200); }
  if(!ANN.on || !window.speechSynthesis) return; const u=new SpeechSynthesisUtterance(text); if(ANN.voice) u.voice=ANN.voice; u.pitch=pitch; u.rate=rate; u.volume=1; speechSynthesis.speak(u); }catch(e){} }
/* DW 2026-11-18: touch controls. Each button presses the same key the keyboard would, so everything works the same way */
{ const T=$('touch'), coarse=(()=>{ try{ return matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window; }catch(_){ return false; } })();
  let mode='auto'; try{ mode=localStorage.getItem('sbTouch')||'auto'; }catch(_){}
  const apply=()=>{ const on=mode==='on' || (mode==='auto' && coarse); T.classList.toggle('on', on); $('rotateTip').classList.toggle('show', on); $('selTouch').value=mode; };
  $('selTouch').onchange=e=>{ mode=e.target.value; try{ localStorage.setItem('sbTouch',mode); }catch(_){} apply(); e.target.blur(); }; apply();
  try{ if(localStorage.getItem('sbTouchHide')==='1'){ T.classList.add('hid'); const hb=T.querySelector('[data-act=hide]'); if(hb) hb.textContent='Buttons: off'; } }catch(_){}
  const send=(type,b)=>{ const ev=new KeyboardEvent(type,{key:b.dataset.key, code:b.dataset.k, bubbles:true, cancelable:true}); document.dispatchEvent(ev); };
  T.querySelectorAll('button').forEach(b=>{
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); b.classList.add('dn'); try{ b.setPointerCapture(e.pointerId); }catch(_){}
      if(b.dataset.act==='hide'){ const h=!T.classList.contains('hid'); T.classList.toggle('hid',h); b.textContent='Buttons: '+(h?'off':'on'); try{ localStorage.setItem('sbTouchHide',h?'1':'0'); }catch(_){} return; }
      if(b.dataset.act==='menu'){ $('btnMenu').click(); return; }
      if(b.dataset.act==='full'){ const d=document; if(d.fullscreenElement){ d.exitFullscreen&&d.exitFullscreen(); } else { const r=d.documentElement.requestFullscreen?d.documentElement.requestFullscreen({navigationUI:'hide'}):null; Promise.resolve(r).then(()=>{ try{ screen.orientation.lock('landscape').catch(()=>{}); }catch(_){} }).catch(()=>{}); } return; }
      if(b.dataset.act==='pitch'){ selectTarget(S.target||5); return; }
      send('keydown',b); if(!b.dataset.hold) send('keyup',b); });
    const up=e=>{ if(!b.classList.contains('dn')) return; b.classList.remove('dn'); if(b.dataset.hold) send('keyup',b); };
    b.addEventListener('pointerup',up); b.addEventListener('pointercancel',up); b.addEventListener('lostpointercapture',up);
    b.addEventListener('contextmenu',e=>e.preventDefault()); });
  __every(()=>T.classList.toggle('live', !!window.__playLive), 150); }
if(!NIGHT) $('parkWrap').style.display='none'; else { try{ const nm=localStorage.getItem('sbStadium'), all=JSON.parse(localStorage.getItem('sbStadiums')||'{}'); if(nm && all[nm]){ const o=document.createElement('option'); o.value='custom'; o.textContent='My stadium: '+nm; $('selPark').appendChild(o); } }catch(_){}
$('selPark').value=PARK_ID; $('selPark').onchange=e=>{ if((window.__OFF_FIELDS||[]).includes(e.target.value)){ e.target.value=(typeof PARK_ID!=='undefined'?PARK_ID:e.target.defaultValue); return; } try{ saveGame(); localStorage.setItem('sbPark',e.target.value); }catch(_){} const u=new URL(location.href); u.searchParams.set('park',e.target.value); location.href=u.href; };
  try{ const opt=[...$('selPark').options].find(o=>o.value==='custom'); if(opt){ const b=document.createElement('button'); b.type='button'; b.id='btnStRename'; b.textContent='Rename my stadium'; b.title='Give your stadium a new name'; b.style.marginLeft='6px';
    const inp=document.createElement('input'); inp.type='text'; inp.maxLength=40; inp.id='stRenameBox'; inp.style.cssText='display:none;margin-left:6px;width:190px;font:inherit;padding:3px 6px'; inp.placeholder='Stadium name, then Enter';
    $('parkWrap').after(b, inp);
    const done=ok=>{ if(inp.style.display==='none') return; inp.style.display='none'; b.style.display=''; const nw=inp.value.trim().slice(0,40); if(!ok || !nw) return;
      try{ const old=localStorage.getItem('sbStadium'), all=JSON.parse(localStorage.getItem('sbStadiums')||'{}'); if(!old || !all[old] || nw===old) return; const c=all[old]; delete all[old]; c.name=nw; all[nw]=c; localStorage.setItem('sbStadiums',JSON.stringify(all)); localStorage.setItem('sbStadium',nw); opt.textContent='My stadium: '+nw; }catch(_){} };
    b.onclick=e=>{ e.preventDefault(); inp.value=localStorage.getItem('sbStadium')||''; b.style.display='none'; inp.style.display=''; inp.focus(); inp.select(); };
    inp.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter') done(true); else if(e.key==='Escape') done(false); }); inp.addEventListener('keyup',e=>e.stopPropagation()); inp.addEventListener('blur',()=>done(true)); } }catch(_){} }
$('btnResume').onclick=e=>{ setResume(!RESUME_ON); e.target.blur(); }; $('btnNewGame').onclick=e=>{ if(S.pitchInFlight||S.playing) return; e.target.blur(); pickTeams(); };
function pickTeams(){ /* DW 2026-11-21: New game first shows the teams available; pick the visitors, then the home team */
  const D=document, esc=t=>String(t==null?'':t).replace(/[<&>]/g,''), names=TEAMS.map(t=>t.name).sort(); let w=$('teamPick'); if(w) w.remove();
  w=D.createElement('div'); w.id='teamPick'; w.style.cssText='position:fixed;inset:0;z-index:70;background:rgba(4,8,14,.82);display:flex;align-items:center;justify-content:center';
  w.innerHTML='<div style="background:#101a26;border:1px solid #2c3f55;border-radius:12px;padding:20px 24px;min-width:300px;max-width:92vw;color:#fff"><h2 style="margin:0 0 4px">New game</h2>'
    +'<div style="opacity:.8;font-size:14px;margin-bottom:12px">Teams available: '+names.map(esc).join(', ')+'</div>'
    +'<label style="display:block;margin:10px 0">1. Visitors <select id="tpVis" style="font-size:16px;min-width:170px"><option value="">Pick the visitors</option>'+names.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select></label>'
    +'<label style="display:block;margin:10px 0">2. Home <select id="tpHome" style="font-size:16px;min-width:170px" disabled><option value="">Pick the visitors first</option></select></label>'
    +'<div style="display:flex;gap:8px;margin-top:16px"><button id="tpGo" type="button" disabled>Play ball</button><button id="tpNo" type="button">Cancel</button></div></div>';
  D.body.appendChild(w); for(const ev of ['keydown','keyup','keypress']) w.addEventListener(ev,x=>{ if(x.key==='Escape') w.remove(); x.stopPropagation(); });
  const v=w.querySelector('#tpVis'), h=w.querySelector('#tpHome'), go=w.querySelector('#tpGo');
  v.onchange=()=>{ const rest=names.filter(n=>n!==v.value); h.disabled=!v.value; h.innerHTML=!v.value?'<option value="">Pick the visitors first</option>':(rest.length>1?'<option value="">Pick the home team</option>':'')+rest.map(n=>'<option>'+esc(n)+'</option>').join(''); go.disabled=!(v.value&&h.value); if(v.value) h.focus(); };
  h.onchange=()=>{ go.disabled=!(v.value&&h.value); };
  w.querySelector('#tpNo').onclick=()=>w.remove();
  go.onclick=()=>{ if(!(v.value&&h.value)) return;
    try{ if(v.value!==TEAMS[0].name || h.value!==TEAMS[1].name) window.teamsPick(v.value,h.value); }catch(_){}
    w.remove(); newGame(); location.reload(); };
  v.focus(); }   /* a new game opens with the matchup and lineups */
const TEAM_LOGO_SRC={juno:__MEDIA["batter-screen_31_45"],shore:__MEDIA["batter-screen_31_46"],ds:__MEDIA["batter-screen_31_47"],res:__MEDIA["batter-screen_31_48"]};   /* the page's own copy (the field view has its own for the scorebug) */
function teamLogoKey(nm){ nm=String(nm||''); return /dan\s*smith/i.test(nm)?'ds':/resmondo/i.test(nm)?'res':/juno/i.test(nm)?'juno':/shore/i.test(nm)?'shore':null; }
function teamLogoImg(nm,h){ const k=teamLogoKey(nm); return k?'<img class="tmLogo" alt="" src="'+TEAM_LOGO_SRC[k]+'" style="height:'+(h||'1.5em')+';width:auto;vertical-align:middle;margin-right:.4em;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))">':''; }
function boxScoreHTML(){ const bi=S.half?1:0, rgb=k=>UNI_COLORS[k]||[90,90,90], col=[rgb(UNI0.batShirt), rgb(UNI0.fldShirt)], css=(c,m,a)=>'rgba('+c.map(v=>Math.round(Math.min(255,v*m))).join(',')+','+(a==null?1:a)+')', ink=c=>(0.3*c[0]+0.59*c[1]+0.11*c[2])>165?'#10161c':'#fff';
  const inn=i=>{ if(i===bi){ const a=S.innRuns.slice(); a[S.inning-1]=S.runs-S.innStart; return a; } return (S.other.innRuns||[]).slice(); };
  const cols=['OB','PA','H','1B','2B','3B','HR','BB','RBI','R'], lab={R:'RUNS'}, FIN=gameFinal(), N=Math.max(7,S.inning-(FIN&&!S.half?1:0)), noBot=FIN&&S.half===1&&(S.runs-S.innStart)===0&&S.outs===0, up=FIN?'':curBatter().name, pct=(ob,pa)=>pa?(ob/pa>=1?(ob/pa).toFixed(3):(ob/pa).toFixed(3).slice(1)):'';
  const T=TEAMS.slice(0,2).map((t,i)=>{ const tot=Object.fromEntries(cols.map(c=>[c,0])); const rows=t.lineup.map((p,k)=>{ const x=Object.assign({},S.box[p.name]||{}); x.OB=(x.H|0)+(x.BB|0); cols.forEach(c=>tot[c]+=(x[c]|0)); tot.AB=(tot.AB|0)+((x.AB|0)||Math.max(0,(x.PA|0)-(x.BB|0))); const no=(p.prof||{}).no;
      return `<tr class="${i===bi&&p.name===up?'up':''}"><td><span class="o">${k+1}</span>${no?`<span class="n">#${no}</span>`:''}<span class="ps">${p.pos||''}</span><span class="bxPl" data-n="${p.name}" style="cursor:pointer">${p.name}</span></td>${cols.map(c=>`<td>${(x.PA|0)&&(c==='OB'||c==='PA')?x[c]|0:((x[c]|0)||'')}</td>`).join('')}<td>${pct(x.OB,x.PA|0)}</td><td>${window.rp7Of?window.rp7Of(x):''}</td></tr>`; }).join('');
    return {t,i,tot,rows,inn:inn(i),runs:teamRuns(i),hrs:teamHrs(i),lob:(i===bi?S.lob:(S.other||{}).lob)|0}; });
  const fin=gameFinal(), st=fin?'Final'+(rrFinal()&&isFinite(rrN())?' · '+rrN()+' run rule':''):(S.half?'Bottom':'Top')+' of the '+innLabel(S.inning).toLowerCase();
  const line=`<table><thead><tr><th></th>${Array.from({length:N},(_,k)=>`<th>${k+1}</th>`).join('')}<th>TOTAL</th><th>HITS</th><th>HR</th><th>LOB</th></tr></thead><tbody>${T.map(o=>`<tr style="background:${css(col[o.i],0.82)};color:${ink(col[o.i].map(v=>v*0.82))}"><td class="nm">${teamLogoImg(o.t.name,'1.6em')}${o.t.name}</td>${Array.from({length:N},(_,k)=>{ const played=k<S.inning-1 || (k===S.inning-1 && (o.i===0 || S.half===1)); return `<td>${noBot&&o.i===1&&k===S.inning-1?'X':played?(o.inn[k]|0):''}</td>`; }).join('')}<td class="tot">${o.runs}</td><td>${o.tot.H}</td><td>${o.hrs}</td><td>${o.lob}</td></tr>`).join('')}</tbody></table>`;
  const tabs=T.map(o=>{ const c=col[o.i], fg=ink(c.map(v=>v*0.7)); return `<div class="bxT" style="color:${fg};--a:${css(c,0.62)};--b:${css(c,0.78)};--h:${css(c,0.5)}"><h4 style="background:${css(c,0.5)}">${teamLogoImg(o.t.name,'1.7em')}${o.t.name}</h4><table><thead><tr><th>LINEUP</th>${cols.map(c2=>`<th>${lab[c2]||c2}</th>`).join('')}<th>OB%</th><th title="RP7 = 7 x SLG / (1 - OBP)">RP7</th></tr></thead><tbody>${o.rows}</tbody><tfoot><tr><td>TEAM TOTALS</td>${cols.map(c2=>`<td>${o.tot[c2]}</td>`).join('')}<td>${pct(o.tot.OB,o.tot.PA)}</td><td>${window.rp7Of?window.rp7Of(o.tot):''}</td></tr></tfoot></table>${o.tot.HR!==o.hrs?`<div style="font-size:11px;opacity:.85;padding:3px 8px">Home runs: ${o.hrs} over the fence${HR_LIMIT>0?' (limit '+HR_LIMIT+')':''}, ${o.tot.HR-o.hrs} inside the park or off a fielder (count in the stats, not toward the limit)</div>`:''}</div>`; }).join('');
  return `<button class="bxX" type="button">Close ✕</button><div class="bxTitle"><span>Box score · ${st}${fin?'':' · '+S.outs+' out'}</span><b>${T[0].t.name} ${T[0].runs} · ${T[1].t.name} ${T[1].runs}</b></div><div class="bxLine">${line}</div>${fin?`<div class="bxAsk" style="display:flex;gap:12px;align-items:center;justify-content:center;padding:10px 0 12px;font:700 17px 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.04em;color:#fff">${rrFinal()&&isFinite(rrN())?((teamRuns(0)>teamRuns(1)?TEAMS[0]:TEAMS[1]).name+' wins by the '+rrN()+' run rule. ').toUpperCase():''}${(TS.log.length&&!TS.saved)?`<span class="tsAsk" style="display:flex;gap:10px;align-items:center">SAVE THIS GAME TO THE TEST STATS DATABASE? <button type="button" class="tsYes" style="font:inherit;padding:6px 14px;border-radius:8px;border:0;background:#3ddc84;color:#111;cursor:pointer">Yes, save</button><button type="button" class="tsNo" style="font:inherit;padding:6px 14px;border-radius:8px;border:1px solid #888;background:transparent;color:#fff;cursor:pointer">No</button></span><span style="width:18px"></span>`:''}GAME OVER. START A NEW GAME? <button type="button" class="bxNew" style="font:inherit;padding:6px 18px;border-radius:8px;border:0;background:#e0283a;color:#fff;cursor:pointer">Yes, new game</button><button type="button" class="bxNo" style="font:inherit;padding:6px 18px;border-radius:8px;border:1px solid #6b7785;background:transparent;color:#fff;cursor:pointer">Not now</button></div>`:''}<div class="bxCols">${tabs}</div><div class="bxCols">${T.map(o=>{ const c=col[o.i], fg=ink(c.map(v=>v*0.7)), tt={TC:0,PO:0,A:0,E:0}; const rows=o.t.lineup.filter(p=>p.pos&&p.pos!=='EH').map(p=>{ const x=S.box[p.name]||{}, po=x.PO|0, a=x.A|0, e=x.E|0, tc=po+a+e; tt.TC+=tc; tt.PO+=po; tt.A+=a; tt.E+=e; return `<tr><td><span class="ps">${p.pos}</span><span class="bxPl" data-n="${p.name}" style="cursor:pointer">${p.name}</span></td><td>${tc||''}</td><td>${po||''}</td><td>${a||''}</td><td>${e||''}</td><td>${tc?((po+a)/tc).toFixed(3).replace(/^0/,''):''}</td></tr>`; }).join('');
    return `<div class="bxT" style="color:${fg};--a:${css(c,0.62)};--b:${css(c,0.78)};--h:${css(c,0.5)}"><h4 style="background:${css(c,0.5)}">${o.t.name} fielding</h4><table><thead><tr><th>FIELDER</th><th>CHANCES</th><th>PUTOUTS</th><th>ASSISTS</th><th>ERRORS</th><th>FLD%</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td>TEAM TOTALS</td><td>${tt.TC}</td><td>${tt.PO}</td><td>${tt.A}</td><td>${tt.E}</td><td>${tt.TC?((tt.PO+tt.A)/tt.TC).toFixed(3).replace(/^0/,''):''}</td></tr></tfoot></table></div>`; }).join('')}</div>`; }
function showBox(on){ const w=$('boxWrap'); if(on===undefined) on=w.hidden; if(on){ $('boxCard').innerHTML=boxScoreHTML(); $('boxCard').querySelector('.bxX').onclick=()=>showBox(false); const ng=$('boxCard').querySelector('.bxNew'); if(ng){ ng.onclick=ev=>{ ev.stopPropagation(); showBox(false); if(S.pitchInFlight||S.playing) return; pickTeams(); }; $('boxCard').querySelector('.bxNo').onclick=()=>showBox(false); } } w.hidden=!on; }
$('btnBox').onclick=e=>{ showBox(true); e.target.blur(); }; $('boxWrap').addEventListener('click',e=>{ const pl=e.target.closest&&e.target.closest('.bxPl'); if(pl){ const nm=pl.dataset.n; showBox(false); try{ openPlayer(nm); }catch(_){} return; } if(e.target.closest&&e.target.closest('.bxNew')) return; showBox(false); });   /* DW 2026-11-21: any click closes; a player's name opens his page */
addEventListener('keydown',e=>{ if(/INPUT|SELECT|TEXTAREA/.test((e.target&&e.target.tagName)||'') || e.ctrlKey||e.altKey||e.metaKey) return; if((e.key==='b'||e.key==='B') && $('pcardWrap').hidden){ showBox(); e.preventDefault(); e.stopPropagation(); } else if(!$('boxWrap').hidden){ if(e.key==='Escape') showBox(false); e.stopPropagation(); if(e.key.startsWith('Arrow')||e.key===' ') e.preventDefault(); } },true);
{ const sh=$('selHrLimit'); sh.value=String(HR_LIMIT); sh.onchange=e=>{ HR_LIMIT=parseInt(e.target.value)||0; try{ localStorage.setItem('sbHrLimit',String(HR_LIMIT)); }catch(_){} e.target.blur(); try{ lastCardName=null; setUpBatter(false); }catch(_){} }; } setResume(RESUME_ON);
if(RESUME_ON) loadGame(); setTimeout(()=>{ try{ renderCount(); }catch(e){} },0);
setUpBatter(false);
addEventListener('keydown',function firstKey(){ removeEventListener('keydown',firstKey); if(ANN.on){ const m=batterMode, s0=batterSwingStart, t0=batterT0, h=HITTER; setUpBatter(true); if(m==='swing'||S.pitchInFlight||ball){ batterMode=m; batterSwingStart=s0; batterT0=t0; HITTER=h; } } },{once:true});   /* DW 2026-11-22: don't cancel his first swing */   /* browsers only let a page talk after the first key press */
/* ===== Count logic (unchanged) ===== */
function log(html){ $('log').innerHTML=html; try{ const m=/(\d{2,3}) mph(?: off the bat|,)/.exec(String(html)); if(m) window.__lastEv=+m[1]; }catch(e){} }
/* DW 2026-11-22: the Champions scoreboard shows our game (field view and plate view) */
const LBF={"0":[14,17,19,21,25,17,14],"1":[4,12,4,4,4,4,14],"2":[14,17,1,2,4,8,31],"3":[30,1,1,14,1,1,30],"4":[2,6,10,18,31,2,2],"5":[31,16,30,1,1,17,14],"6":[6,8,16,30,17,17,14],"7":[31,1,2,4,8,8,8],"8":[14,17,17,14,17,17,14],"9":[14,17,17,15,1,2,12],"A":[14,17,17,31,17,17,17],"B":[30,17,17,30,17,17,30],"C":[14,17,16,16,16,17,14],"D":[28,18,17,17,17,18,28],"E":[31,16,16,30,16,16,31],"F":[31,16,16,30,16,16,16],"G":[14,17,16,23,17,17,15],"H":[17,17,17,31,17,17,17],"I":[14,4,4,4,4,4,14],"J":[7,2,2,2,2,18,12],"K":[17,18,20,24,20,18,17],"L":[16,16,16,16,16,16,31],"M":[17,27,21,21,17,17,17],"N":[17,17,25,21,19,17,17],"O":[14,17,17,17,17,17,14],"P":[30,17,17,30,16,16,16],"Q":[14,17,17,17,21,18,13],"R":[30,17,17,30,20,18,17],"S":[15,16,16,14,1,1,30],"T":[31,4,4,4,4,4,4],"U":[17,17,17,17,17,17,14],"V":[17,17,17,17,17,10,4],"W":[17,17,17,21,21,21,10],"X":[17,17,10,4,10,17,17],"Y":[17,17,10,4,4,4,4],"Z":[31,1,2,4,8,16,31],".":[0,0,0,0,0,12,12],"-":[0,0,0,31,0,0,0],"'":[4,4,8,0,0,0,0],"&":[12,18,20,8,21,18,13]};
function lbPutQ(g,src,Q){ const [A,B,C,D]=Q, sw=src.width, sh=src.height, N=12;   /* a slanted screen: draw it in strips so all 4 corners land */
  for(let i=0;i<N;i++){ const t0=i/N, t1=(i+1)/N, lerp=(P,R,t)=>[P[0]+(R[0]-P[0])*t,P[1]+(R[1]-P[1])*t];
    const a=lerp(A,D,t0), b=lerp(B,C,t0), d=lerp(A,D,t1); g.save(); g.beginPath(); const e=lerp(B,C,t1); g.moveTo(a[0],a[1]-0.5); g.lineTo(b[0],b[1]-0.5); g.lineTo(e[0],e[1]+0.5); g.lineTo(d[0],d[1]+0.5); g.closePath(); g.clip();
    g.setTransform((b[0]-a[0])/sw,(b[1]-a[1])/sw,(d[0]-a[0])/(sh/N),(d[1]-a[1])/(sh/N),a[0],a[1]); g.drawImage(src,0,sh*t0,sw,sh/N+1,0,0,sw,sh/N+1); g.restore(); } }
/* DW 2026-11-22: the scoreboard's own lettering: 5 x 7 orange light dots, like the real Champions board */
function lbLedW(t,h){ const p=h/7; return Math.max(0,t.length*6-1)*p; }
function lbLed(q,t,x,y,h,al){ const p=h/7, w=lbLedW(t,h); let x0=al==='left'?x:al==='right'?x-w:x-w/2; const y0=y-h/2, r=p*0.43;
  q.save(); q.beginPath();
  for(const ch of t){ const G=LBF[ch]; if(G) for(let row=0;row<7;row++) for(let col=0;col<5;col++) if(G[row]&(16>>col)){ const cx=x0+(col+0.5)*p, cy=y0+(row+0.5)*p; q.moveTo(cx+r,cy); q.arc(cx,cy,r,0,Math.PI*2); }
    x0+=6*p; }
  q.shadowColor='rgba(255,120,10,0.9)'; q.shadowBlur=p*1.6; q.fillStyle='#ff9a26'; q.fill(); q.shadowBlur=0; q.fillStyle='rgba(255,214,150,0.85)';
  q.save(); q.clip(); q.globalCompositeOperation='lighter'; q.fillStyle='rgba(255,190,110,0.35)'; q.fillRect(x-w-h,y0,w*2+h*2,h); q.restore(); q.restore(); }
function lbPanel(d){   /* the board's light panel as a picture: 582 x 182 photo units, drawn 2x */
  const PW=1164, PH=364, k=PW/582, pc=document.createElement('canvas'); pc.width=PW; pc.height=PH; const q=pc.getContext('2d');
  q.fillStyle='#0b0a0a'; q.fillRect(0,0,PW,PH);
  q.fillStyle='rgba(70,40,20,0.22)'; for(let y=6;y<PH;y+=7) for(let x=4;x<PW;x+=7) q.fillRect(x,y,2,2);   /* unlit bulbs */
  const lab=(t,x,y,sz)=>{ q.fillStyle='#e9ecef'; q.font=`700 ${sz*k}px "Arial Narrow", Arial, sans-serif`; q.textAlign='center'; q.textBaseline='middle'; q.fillText(t,x*k,y*k); };
  const led=(t,x,y,sz,al)=>{ if(t==null||t==='') return; lbLed(q,String(t).toUpperCase(),x*k,y*k,sz*k,al||'center'); };
  if(d && d.dby){ const b=d.dby;   /* DW 2026-11-24: the derby on the Champions board */
    lab('HOME RUN DERBY',150,13,14); lab(b.L,508,13,14); lab(b.lab||'PITCHES LEFT',150,88,13);
    const nm=String(b.n||'').toUpperCase().slice(0,18), wN=lbLedW(nm,26*k), fit=Math.min(1,((b.L==='PTS'?380:440)*k)/Math.max(1,wN)); q.save(); q.translate(14*k,48*k); q.scale(fit,1); led(nm,0,0,26,'left'); q.restore();
    led(String(b.pts|0),508,50,40); if(b.L==='PTS'){ lab('HR',440,13,14); led(String(b.hr|0),440,50,40); } if(!b.over) led(b.tot?b.left+' OF '+b.tot:String(b.left),360,88,26);
    lab('EXIT MPH',90,122,13); lab('LAUNCH',250,122,13); lab('LONGEST',420,122,13);
    if(b.ev) led(b.ev,90,152,30); if(b.la!=='' && b.la!=null) led(String(b.la),250,152,30); if(b.long) led(b.long,420,152,30);
    q.fillStyle='rgba(255,255,255,0.75)'; q.fillRect(0,0,PW,2*k); q.fillRect(0,PH-2*k,PW,2*k); q.fillRect(0,0,2*k,PH); q.fillRect(PW-2*k,0,2*k,PH); return pc; }
  const IX=[0,1,2,3,4,5,6,7,8,9].map(i=>183+i*25.4);
  IX.forEach((x,i)=>lab(String(i+1),x,13,13)); lab('R',461,13,14); lab('H',508,13,14); lab('E',553,13,14);
  lab('AVERAGE',69,118,13); lab('AT BAT',187,118,13); lab('BALL',264,118,13); lab('STRIKE',347,118,13); lab('OUT',421,118,13); lab('MPH',515,118,13);
  q.fillStyle='rgba(255,255,255,0.75)'; q.fillRect(0,0,PW,2*k); q.fillRect(0,PH-2*k,PW,2*k); q.fillRect(0,0,2*k,PH); q.fillRect(PW-2*k,0,2*k,PH);
  if(d){ (d.ls||[]).slice(0,2).forEach((t,r)=>{ const y=40+r*40; const nm=String(t.name||'').toUpperCase().slice(0,9), wN=lbLedW(nm,24*k), fit=Math.min(1,(150*k)/Math.max(1,wN)); q.save(); q.translate(14*k,y*k); q.scale(fit,1); led(nm,0,0,24,'left'); q.restore();
      (t.inn||[]).slice(0,10).forEach((v,i)=>{ if(v!=null){ const sv=String(v); if(sv.length>1){ q.save(); q.translate(IX[i]*k,0); q.scale(0.5,1); led(sv,0,y,24); q.restore(); } else led(sv,IX[i],y,26); } });
      const rhe=(v,x)=>{ const sv=String(v|0); led(sv,x,y,sv.length>1?24:28); }; rhe(t.r,461); rhe((d.hits||[])[r],508); rhe((d.err||[])[r],553); });
    led(d.b|0,264,148,34); led(d.s|0,347,148,34); led(d.o|0,421,148,34); if(d.mph) led(d.mph,515,148,30); if(d.avg) led(d.avg,69,148,26); if(d.ab) led(d.ab,187,148,30); }
  return pc; }
function lbPut(g,pc,Q){ const [A,B,,D]=Q; g.save(); g.setTransform((B[0]-A[0])/pc.width,(B[1]-A[1])/pc.width,(D[0]-A[0])/pc.height,(D[1]-A[1])/pc.height,A[0],A[1]); g.drawImage(pc,0,0); g.restore(); }   /* TL, TR, BL: a slanted rectangle is close enough at this size */
/* boardovl 2026-12-14: the board panel + board card drawn over the clean park picture (small canvases, reused) */
const LBO={pd:null, p:null, cn:-1, c:null};
function lbOvPanel(Q){ const d=window.__lbData; if(LBO.pd!==d || !LBO.p){ const pc=lbPanel(d), [A,B,,D]=Q, w=Math.max(8,Math.min(pc.width,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])*2))), h=Math.max(4,Math.min(pc.height,Math.ceil(Math.hypot(D[0]-A[0],D[1]-A[1])*2)));
    const c=LBO.p||(LBO.p=document.createElement('canvas')); if(c.width!==w) c.width=w; if(c.height!==h) c.height=h; const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.clearRect(0,0,w,h); g.drawImage(pc,0,0,w,h); LBO.pd=d; } return LBO.p; }
function lbOvCard(cc,V){ const n=window.__LBcardN|0; if(LBO.cn!==n || !LBO.c){ const [A,B,C,D]=V, w=Math.max(8,Math.min(cc.width,Math.ceil(Math.max(Math.hypot(B[0]-A[0],B[1]-A[1]),Math.hypot(C[0]-D[0],C[1]-D[1]))*2))), h=Math.max(4,Math.min(cc.height,Math.ceil(Math.max(Math.hypot(D[0]-A[0],D[1]-A[1]),Math.hypot(C[0]-B[0],C[1]-B[1]))*2)));
    const c=LBO.c||(LBO.c=document.createElement('canvas')); if(c.width!==w) c.width=w; if(c.height!==h) c.height=h; const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.clearRect(0,0,w,h); g.drawImage(cc,0,0,w,h); LBO.cn=n; } return LBO.c; }
/* sweovl 2026-12-20: a picture drawn into a 4-corner spot (A top left, B top right, C bottom right, D bottom left) in 12 strips, so the slant looks right */
function lbOvQuad(g,src,V){ const [A,B,C,D]=V, sw=src.width, sh=src.height, N=12, lp=(P,R,t)=>[P[0]+(R[0]-P[0])*t,P[1]+(R[1]-P[1])*t];
  for(let i=0;i<N;i++){ const t0=i/N, t1=(i+1)/N, a=lp(A,D,t0), b=lp(B,C,t0), d=lp(A,D,t1), e=lp(B,C,t1); g.save(); g.beginPath(); g.moveTo(a[0],a[1]-0.5); g.lineTo(b[0],b[1]-0.5); g.lineTo(e[0],e[1]+0.5); g.lineTo(d[0],d[1]+0.5); g.closePath(); g.clip();
    g.transform((b[0]-a[0])/sw,(b[1]-a[1])/sw,(d[0]-a[0])/(sh/N),(d[1]-a[1])/(sh/N),a[0],a[1]); g.drawImage(src,0,sh*t0,sw,sh/N+1,0,0,sw,sh/N+1); g.restore(); } }
const LBS={n:-1, c:null};
function lbOvSwe(B,V){ if(LBS.n!==(B.n|0) || !LBS.c){ const [A,Bq,C,D]=V, w=Math.max(8,Math.min(B.c.width,Math.ceil(Math.max(Math.hypot(Bq[0]-A[0],Bq[1]-A[1]),Math.hypot(C[0]-D[0],C[1]-D[1]))*2))), h=Math.max(4,Math.min(B.c.height,Math.ceil(Math.max(Math.hypot(D[0]-A[0],D[1]-A[1]),Math.hypot(C[0]-Bq[0],C[1]-Bq[1]))*2)));
    const c=LBS.c||(LBS.c=document.createElement('canvas')); if(c.width!==w) c.width=w; if(c.height!==h) c.height=h; const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.clearRect(0,0,w,h); g.drawImage(B.c,0,0,w,h); LBS.n=B.n|0; } return LBS.c; }
const LBFOD={n:-1, c:null};
function lbOvFod(B,V){ if(LBFOD.n!==(B.n|0) || !LBFOD.c){ const [A,Bq,C,D]=V, w=Math.max(8,Math.min(B.c.width,Math.ceil(Math.max(Math.hypot(Bq[0]-A[0],Bq[1]-A[1]),Math.hypot(C[0]-D[0],C[1]-D[1]))*2))), h=Math.max(4,Math.min(B.c.height,Math.ceil(Math.max(Math.hypot(D[0]-A[0],D[1]-A[1]),Math.hypot(C[0]-Bq[0],C[1]-Bq[1]))*2)));
    const c=LBFOD.c||(LBFOD.c=document.createElement('canvas')); if(c.width!==w) c.width=w; if(c.height!==h) c.height=h; const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.clearRect(0,0,w,h); g.drawImage(B.c,0,0,w,h); LBFOD.n=B.n|0; } return LBFOD.c; }
function lbOverlay(){ try{ const live=!!(PV.moved && IMG_BG_LIVE), im=live?window.__bgLiveClean:window.__bgClean, Q=live?window.__bgLiveBoard:window.__bgBoard, V=live?window.__bgLiveVb:window.__bgVb;
    const FQ=live?window.__bgLiveFod:window.__bgFod;   /* fodovl: the Dreams scoreboard is drawn even when the video board's corners are missing */
    if(!im || !(Q||FQ) || !window.__lbData || (live?IMG_BG_LIVE:IMG.field)!==im) return; const iw=im.naturalWidth||im.width, ih=im.naturalHeight||im.height; if(!iw||!ih) return;
    const g=ctx; g.save(); g.scale(1920/iw,1080/ih);
    { const FB=window.__fodBoard; if(FQ && FB && FB.c) lbOvQuad(g,lbOvFod(FB,FQ),FQ); if(!Q){ g.restore(); return; } }   /* fodovl 2026-12-21: the Dreams scoreboard (right center) drawn live over the still, so the count and score change between pitches */
    if(/^(swe|mai|lv)/.test(PARK_ID) && window.__sweBoard && window.__sweBoard.c){ const FL=live?window.__bgLiveBfl:window.__bgBfl; if(FL && FL.length>1){ g.beginPath(); g.moveTo(FL[0][0],-99999); for(const P of FL) g.lineTo(P[0],P[1]); g.lineTo(FL[FL.length-1][0],-99999); g.closePath(); g.clip(); }   /* swefence 2026-12-21 (DW): only above the fence top, so the fence stays in front of the board */
      lbOvQuad(g,lbOvSwe(window.__sweBoard,Q),Q); g.restore(); return; }   /* sweovl 2026-12-20 (player report: the Euless board's count only moved while the ball was in the air): draw the live Softball World board over the still */
    { const pc=lbOvPanel(Q), [A,B,,D]=Q; g.save(); g.transform((B[0]-A[0])/pc.width,(B[1]-A[1])/pc.width,(D[0]-A[0])/pc.height,(D[1]-A[1])/pc.height,A[0],A[1]); g.drawImage(pc,0,0); g.restore(); }
    const cc=window.__LBcardN&&window.__LBcard; if(V&&cc){ const src=lbOvCard(cc,V), [A,B,C,D]=V, sw=src.width, sh=src.height, N=12, lp=(P,R,t)=>[P[0]+(R[0]-P[0])*t,P[1]+(R[1]-P[1])*t];
      for(let i=0;i<N;i++){ const t0=i/N, t1=(i+1)/N, a=lp(A,D,t0), b=lp(B,C,t0), d=lp(A,D,t1), e=lp(B,C,t1); g.save(); g.beginPath(); g.moveTo(a[0],a[1]-0.5); g.lineTo(b[0],b[1]-0.5); g.lineTo(e[0],e[1]+0.5); g.lineTo(d[0],d[1]+0.5); g.closePath(); g.clip();
        g.transform((b[0]-a[0])/sw,(b[1]-a[1])/sw,(d[0]-a[0])/(sh/N),(d[1]-a[1])/(sh/N),a[0],a[1]); g.drawImage(src,0,sh*t0,sw,sh/N+1,0,0,sw,sh/N+1); g.restore(); } }
    g.restore(); }catch(e){} }

/* finalround 2026-12-20 (DW): in a final round the stands twinkle on the batter screen too: phone lights swaying and a camera flash now and then.
   Spots come with the park picture (js/final-round.js __frProj); a few small dots a frame, nothing in the middle of the screen. */
function frOverlay(){ try{ const live=!!(PV.moved && IMG_BG_LIVE), im=live?window.__bgLiveClean:window.__bgClean, P=live?window.__frLive:window.__frBg; if(!im||!P||!window.__frDot) return;
    if((live?IMG_BG_LIVE:IMG.field)!==im) return; const iw=im.naturalWidth||im.width, ih=im.naturalHeight||im.height; if(!iw||!ih) return; window.__frDot(ctx,P,1920/iw,1080/ih); }catch(e){} }
function lbCompose(im,Q,V){ if(!im || !Q || !window.__lbData) return null;
  const c=document.createElement('canvas'); c.width=im.naturalWidth||im.width; c.height=im.naturalHeight||im.height; const g=c.getContext('2d'); g.drawImage(im,0,0); lbPut(g,lbPanel(window.__lbData),Q); const cc=window.__LBcardN&&window.__LBcard; if(V&&cc) lbPutQ(g,cc,V); return c; }
let __lbLast=''; __every(()=>{ try{ if(typeof F3D==='undefined' || !F3D.ready || typeof S==='undefined') return;
  const tot=(i,k)=>TEAMS[i].lineup.reduce((a,p)=>a+((S.box[p.name]||{})[k]|0),0), b=curBatter(), L=line(b.conf||{});
  const d={ls:boardLS(), hits:[tot(0,'H'),tot(1,'H')], err:[tot(0,'E'),tot(1,'E')], b:S.balls|0, s:S.strikes|0, o:Math.min(3,S.outs|0), mph:window.__lastEv||'', avg:(L.AVG&&L.AVG!=='—')?L.AVG:'', ab:(S.order%LINEUP.length)+1, dby:window.__dbBoard?window.__dbBoard():null};
  if(PARK_ID==='tor'||PARK_ID==='tok'||PARK_ID==='met'){ try{ const bi=S.half?1:0, up=(()=>{ try{ return curBatter().name; }catch(e){ return ''; } })(); d.box=TEAMS.slice(0,2).map((t,i)=>({name:t.name, rows:(t.lineup||[]).map(p=>{ const x=S.box[p.name]||{}, ab=(x.AB|0)||Math.max(0,(x.PA|0)-(x.BB|0)); return [p.name, ab, x.R|0, x.H|0, x.HR|0, x.RBI|0, i===bi&&p.name===up]; })})); }catch(e){} }   /* tor3 2026-12-20 (DW): the Toronto side boards show the visitors' box score (left) and the home box score (right) */
  const j=JSON.stringify(d)+'|'+(window.__LBcardN|0); if(j===__lbLast) return; __lbLast=j; window.__lbData=d; F3D.call('setLiveBoard', d);
  /* boardovl 2026-12-14: no full-size re-bake here any more (lbOverlay draws the board each frame) */
  }catch(e){} }, 400);
let __audioCtx=null;
function playPlateClink(){ try{ if(!__audioCtx) __audioCtx=new (window.AudioContext||window.webkitAudioContext)(); const A=__audioCtx, t0=A.currentTime;
    const hit=(at,vol)=>{ const o=A.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(210,at); o.frequency.exponentialRampToValueAtTime(90,at+0.16);
      const g=A.createGain(); g.gain.setValueAtTime(0.0001,at); g.gain.exponentialRampToValueAtTime(0.9*vol,at+0.006); g.gain.exponentialRampToValueAtTime(0.001,at+0.22); o.connect(g).connect(A.destination); o.start(at); o.stop(at+0.24);
      const c=A.createOscillator(); c.type='square'; c.frequency.setValueAtTime(1800,at); c.frequency.exponentialRampToValueAtTime(700,at+0.03);
      const cg=A.createGain(); cg.gain.setValueAtTime(0.25*vol,at); cg.gain.exponentialRampToValueAtTime(0.001,at+0.04); c.connect(cg).connect(A.destination); c.start(at); c.stop(at+0.05);
      const n=Math.floor(A.sampleRate*0.06), b=A.createBuffer(1,n,A.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
      const s=A.createBufferSource(); s.buffer=b; const f=A.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1200; f.Q.value=0.8; const ng=A.createGain(); ng.gain.value=0.7*vol; s.connect(f).connect(ng).connect(A.destination); s.start(at); };
    hit(t0,1); hit(t0+0.24,0.35); }catch(e){} }

function liveRunsFor(i){ return (S.half?1:0)===i ? (S.liveAdd|0) : 0; }
function hudLine(){ $('hudCount').textContent=`${S.half?'Bot':'Top'} ${S.inning} · ${TEAMS[0].name} ${teamRuns(0)+liveRunsFor(0)}, ${TEAMS[1].name} ${teamRuns(1)+liveRunsFor(1)} · ${CB()}-${CS()} · ${S.outs} out · ${basesText()}`; }
function renderCount(){
  if(S.balls===3 && S.strikes===2){ if(!S._lastPitch){ S._lastPitch=true; setTimeout(()=>{ if(S.balls===3&&S.strikes===2) shout('Last pitch!',0.55,1.0,'LAST PITCH!'); },1700); } } else S._lastPitch=false;   /* DW: the umpire calls it */
  $('ballsN').textContent=CB(); $('strikesN').textContent=CS(); $('outsN').textContent=S.outs;
  hudLine(); sendRunners(); renderBox(); sendCard();
  if(typeof F3D!=='undefined' && F3D.ready) F3D.call('setAlign',{strikes:S.strikes, hand:HAND()});   // DW: fielders shift with 2 strikes and by batter hand
}
renderCount();
$('btnTake').onclick=()=>{
  if(S.lastResult==null) return;
  if(S.lastResult.isStrike){ addStrike('Took a strike.'); }
  else { S.balls++; if(S.balls>=4){ S.walks++; const _bl=!!(S.bases[1]&&S.bases[2]&&S.bases[3]); walkBatter(); S.paText='WALK'; try{ walkDiamond(); ANN.say('Ball three. He takes his base. '+basesSay(_bl), true); }catch(e){} log('<b>Ball three, walk.</b> New batter up.'); newBatter(); } else log(`Took a ball. Count ${CB()}-${CS()}.`); }
  S.lastResult=null; renderCount(); updateStats();
};
$('btnFoul').onclick=()=>{
  if(S.lastResult==null) return;
  if(!S.swung) startSwing();
  if(S.strikes>=2){ S.outs++; S.ks++; strikeoutStat(); log('<b>Foul with two strikes, foul out.</b> New batter up.'); newBatter(); }
  else { S.strikes++; log(`Foul ball. Count ${CB()}-${CS()}.`); }
  S.lastResult=null; renderCount(); updateStats();
};
$('btnContact').onclick=()=>{
  if(S.lastResult==null) return;
  if(!S.swung) startSwing();
  log('<b>Contact!</b> Ball in play. Hitting mechanics come in the next sandbox. New batter up.');
  newBatter();
};
$('btnReset').onclick=newBatter;
function newBatter(){ if(S.paText){ tsPA(); (S.paLog[curBatter().name]=S.paLog[curBatter().name]||[]).push({inn:S.inning, txt:S.paText}); S.paText=null; }
  if(S.outs<3 && gameFinal()){ S.innRuns[S.inning-1]=S.runs-S.innStart; log($('log').innerHTML+' <b>That wins it'+(rrFinal()&&isFinite(rrN())?' by the '+rrN()+' run rule':'')+'.</b> '+finalText()); ANN.say(endCall()); setTimeout(()=>{ if(gameFinal()) showBox(true); }, 3500); S.balls=1; S.strikes=1; renderCount(); saveGame(); return; }   /* walk-off */
  if(S.outs>=3){ S.innRuns[S.inning-1]=S.runs-S.innStart; lastCardName=null; S.lob=(S.lob|0)+S.bases.filter(Boolean).length; S.outs=0; S.bases=[null,null,null,null]; window.__pv=curBatter(); swapSides(); }
  curBatterPrev=window.__pv||curBatter(); window.__pv=null; S.balls=1; S.strikes=1; S.paPitches=0; S.lastResult=null; S.order=(S.order+1)%LINEUP.length; renderCount(); setUpBatter(false); saveGame(); const ob=S.order; setTimeout(()=>{ if(S.order===ob) announceBatter(curBatter()); }, 2600); }   /* DW: new hitter is in the box before the screen returns; only the intro waits */
function addStrike(msg){
  S.strikes++;
  if(S.strikes>=3){ S.paText=/Swing and miss/.test(msg)?'STRIKEOUT SWINGING':'STRIKEOUT LOOKING'; S.outs++; S.ks++; strikeoutStat(); log(msg+' <b>Two strikes, no protection: strikeout.</b> New batter up.'); newBatter(); return; }
  log(`${msg} Count ${CB()}-${CS()}.`);
}
function updateStats(){
  $('statTotal').textContent=S.totalPitches; $('statStrikes').textContent=S.strikeCount;
  $('statBalls').textContent=S.totalPitches-S.strikeCount;
  $('statStrikePct').textContent=S.totalPitches?(S.strikeCount/S.totalPitches*100).toFixed(1)+'%':'—';
  $('statWalks').textContent=S.walks; $('statKs').textContent=S.ks;
}
$('btnSim').onclick=()=>{
  const n=Number($('simCount').value), body=$('simBody'); body.innerHTML='';
  [0,4,9,13,17,21,25,29].forEach(idx=>{
    const control=TIER_VALUE[TIERS[idx]]; let k=0;
    for(let i=0;i<n;i++) if(resolvePitch(2,control,S.accuracy,S.experience,S.batter).isStrike) k++;
    const pct=k/n*100, tr=document.createElement('tr');
    tr.innerHTML=`<td>${TIERS[idx]}</td><td>${control}</td><td>${pct.toFixed(1)}%</td><td style="width:70px"><div class="bar" style="width:${pct}%"></div></td>`;
    body.appendChild(tr);
  });
  $('simTable').hidden=false;
};

/* ===== Scale readout ===== */
(function(){
  const plate=project(0,0,0.7), mound=project(PITCHER_FEET.X,0,PITCHER_FEET.Z);
  $('scaleInfo').innerHTML =
    `<div><span>Rubber to plate</span><span>50 ft</span></div>`+
    `<div><span>Camera</span><span>13.8 ft behind the plate, 4.2 ft high</span></div>`+
    `<div><span>Pitcher vs batter on screen</span><span>${(plate.s/mound.s).toFixed(1)}× smaller, as through your lens</span></div>`;
})();

/* ===== Boot ===== */
const GAM=Array.from({length:256},(_,v)=>255*Math.pow(v/255,0.70));   /* DW 2026-11-19: players looked like no light was on them */   /* lifts the dark parts (skin, pants) more than the bright ones */
function MM(m,img){ const k=img&&img.__s; return (k&&m)?m.map(r=>{ const q=r.slice(); q[0]=Math.floor(r[0]*k); q[1]=Math.floor(r[1]*k); q[2]=Math.ceil(r[2]*k); q[3]=Math.ceil(r[3]*k); return q; }):m; }   /* phonemem 2026-12-12: frame boxes on a halved sheet */
function relightTop(img, rects){ // DW 2026-11-17: the batter was too dark at night; the stadium lights shine down on him (brighter up top, fading toward his feet)
  const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const g=c.getContext('2d'); g.drawImage(img,0,0); c.src='lit:'+img.src.length+':'+img.width; if(img.__s){ c.__s=img.__s; rects=MM(rects,img); }
  const d=g.getImageData(0,0,c.width,c.height), p=d.data, W=c.width;   /* starts from the daylight colours (no night grey-down) */
  for(const r of rects){ const [sx,sy,w,h]=r;
    for(let y=sy;y<sy+h;y++){ const f=1.12-0.10*((y-sy)/h);   /* light from above: 1.06 at the cap, 0.94 at the shoes */
      for(let x=sx, i=(y*W+sx)*4; x<sx+w; x++, i+=4){ if(!p[i+3]) continue;
        const m0=Math.max(p[i],p[i+1],p[i+2],1), kk=GAM[m0]/m0*f, R=p[i]*kk+3, G=p[i+1]*kk+3, B=p[i+2]*kk+3, m=Math.max(R,G,B), q=m>255?255/m:1;   /* keep the hue: the orange stays orange */
        p[i]=R*q; p[i+1]=G*q; p[i+2]=B*q; } } }
  g.putImageData(d,0,0); return c; }
function pitMatch(c, raw){ /* DW 2026-11-21: the pitcher picture's shirt looked lighter/brighter than the 3D fielders' shirts. Shirt pixels (found on the raw sheet) get the same toned-down look the park lights give the 3D shirts. */
  try{ const W=c.width, H=c.height, rc=document.createElement('canvas'); rc.width=W; rc.height=H; const rg=rc.getContext('2d',{willReadFrequently:true}); rg.drawImage(raw,0,0);
    const q=rg.getImageData(0,0,W,H).data, g=c.getContext('2d'), d=g.getImageData(0,0,W,H), p=d.data;
    for(let i=0;i<p.length;i+=4){ if(q[i+3]<8) continue; const r=q[i], gg=q[i+1], b=q[i+2];
      if(b>1.35*gg && b>4*r+5 && gg>0.4*b && b>25){ const l=.3*p[i]+.59*p[i+1]+.11*p[i+2]; p[i]=(p[i]+(l-p[i])*0.42)*0.95+8; p[i+1]=(p[i+1]+(l-p[i+1])*0.42)*0.95; p[i+2]=(p[i+2]+(l-p[i+2])*0.42)*0.95; } }
    g.putImageData(d,0,0); }catch(e){} return c; }
function relight(img){ // night: the players under stadium lights, a little darker and cooler than in the afternoon sun
  const c=document.createElement('canvas'); c.width=img.width; c.height=img.height;
  const g=c.getContext('2d'); g.drawImage(img,0,0);
  const d=g.getImageData(0,0,c.width,c.height), p=d.data;
  for(let i=0;i<p.length;i+=4){ const r=p[i],gg=p[i+1],b=p[i+2], l=.3*r+.59*gg+.11*b;
    const m0=Math.max(r,gg,b,1), kk=GAM[m0]/m0*1.06, R=r*kk+3, G=gg*kk+3, B=b*kk+3, m=Math.max(R,G,B), q=m>255?255/m:1; p[i]=R*q; p[i+1]=G*q; p[i+2]=B*q; }   /* DW 2026-11-19: lit, not dimmed */
  g.putImageData(d,0,0); c.src='night:'+img.src.length+':'+img.width; return c;
}
function shadeToAlpha(img){ // grayscale shadow map -> black with that much opacity
  const c=document.createElement('canvas'); c.width=img.width; c.height=img.height;
  const g=c.getContext('2d'); g.drawImage(img,0,0);
  const d=g.getImageData(0,0,c.width,c.height), p=d.data;
  for(let i=0;i<p.length;i+=4){ const v=p[i]; p[i]=p[i+1]=p[i+2]=8; p[i+3]=v; }
  g.putImageData(d,0,0); return c;
}
/* lazy3 2026-12-14: generic batters come from media/generic-batters.js (not in the derby: 1x1 blank stand-ins) */
const __blank1=()=>{ const c=document.createElement('canvas'); c.width=c.height=1; c.src='blank:1'; return c; };
const __genLoad=()=>window.__GENB ? new Promise(res=>{ if(window.__MEDIA&&window.__MEDIA["batter-screen_31_1"]) return res(); const s=document.createElement('script'), p='media/generic-batters.js'; s.src=(window.__PARKS_BASE||'')+p+(window.__AV?window.__AV(p):''); s.onload=()=>res(); s.onerror=()=>{ console.error('generic batters missing: '+p); res(); }; document.head.appendChild(s); })
  .then(()=>Promise.all([loadImg(__MEDIA["batter-screen_31_1"]),loadImg(__MEDIA["batter-screen_31_2"]),loadImg(__MEDIA["batter-screen_31_3"])])) : Promise.resolve([__blank1(),__blank1(),__blank1()]);
Promise.all([loadImg(ASSET.field),__genLoad(),loadImg(ASSET.pitcher),loadImg(ASSET.bshade)]).then(([f,[a,b,b4],p,sh])=>{
  if(!window.__GENB){ window.__RAWSPR={a,b,b4,p}; p=uniRecolor(p,'fld'); IMG.batter4=b4; IMG.batterA=a; IMG.batterB=b; IMG.field=window.__bgGen||f; IMG.pitcher=NIGHT?pitMatch(relight(p),window.__RAWSPR.p):p; IMG.bshade=shadeToAlpha(sh); }
  else {
  if(PHONE_LITE){ a=liteImg(a,0.5); b=liteImg(b,0.5); b4=liteImg(b4,0.5); }   /* phonemem 2026-12-12 */
  window.__RAWSPR={a,b,b4,p}; a=uniRecolor(a,'bat',MM(META.batterA,a)); b=uniRecolor(b,'bat',MM(META.batterB,b)); b4=uniRecolor(b4,'bat',MM(META.batter4,b4)); p=uniRecolor(p,'fld');   /* DW: uniform colour menus */
  IMG.batter4=NIGHT?relightTop(b4,META.batter4):b4;
  IMG.field=window.__bgGen||f; IMG.batterA=NIGHT?relightTop(a,META.batterA):a; IMG.batterB=NIGHT?relightTop(b,META.batterB):b; IMG.pitcher=NIGHT?pitMatch(relight(p),window.__RAWSPR.p):p; IMG.bshade=shadeToAlpha(sh);
  if(PHONE_LITE){ IMG.batterA=liteImg(IMG.batterA,0.5); IMG.batterB=liteImg(IMG.batterB,0.5); IMG.batter4=liteImg(IMG.batter4,0.5); }
  }   /* lazy3 */
  SPRSETS[S.half?1:0]={batter4:IMG.batter4, batterA:IMG.batterA, batterB:IMG.batterB, pitcher:IMG.pitcher};
  window.__ldGreg=()=>{ window.__ldGreg=null; const gi=new Image(); gi.onload=()=>{ let c=gi; try{ if(NIGHT&&!PHONE_LITE){ const cv=document.createElement('canvas'); cv.width=gi.width; cv.height=gi.height; const g=cv.getContext('2d'); g.filter='brightness(0.86) saturate(1.05)'; g.drawImage(gi,0,0); cv.src='gregN:'+gi.width; c=cv; } }catch(e){}   /* filmed in sunshine: a touch darker under the lights */ try{ c=liteImg(c,0.5,NIGHT?'brightness(0.86) saturate(1.05)':''); }catch(e){} if(!c.src) c.src='greg:'+c.width; IMG.greg=c; if(PHONE_LITE&&c!==gi){ gi.onload=null; try{ gs.remove(); }catch(e){} } }; const gs=document.createElement('script'); gs.src=(window.__PARKS_BASE||'')+'players/greg_connell.js'; gs.onload=()=>{ gi.src=window.__GREG_SRC; window.__GREG_SRC=null; }; gs.onerror=()=>console.warn('Greg Connell picture missing: players/greg_connell.js'); document.head.appendChild(gs); }; /* lazy1 2026-12-14: every device loads him when he is due up */   /* DW 2026-11-26: Greg Connell (real colours, not the team uniform) */
  window.__ldJerry=()=>{ window.__ldJerry=null; const gi=new Image(); gi.onload=()=>{ let c=gi; try{ if(NIGHT&&!PHONE_LITE){ const cv=document.createElement('canvas'); cv.width=gi.width; cv.height=gi.height; const g=cv.getContext('2d'); g.filter='brightness(0.86) saturate(1.05)'; g.drawImage(gi,0,0); cv.src='jerryN:'+gi.width; c=cv; } }catch(e){} try{ c=liteImg(c,0.5,NIGHT?'brightness(0.86) saturate(1.05)':''); }catch(e){} if(!c.src) c.src='jerry:'+c.width; IMG.jerry=c; if(PHONE_LITE&&c!==gi){ gi.onload=null; try{ gs.remove(); }catch(e){} } };
    const gs=document.createElement('script'); gs.src=(window.__PARKS_BASE||'')+'players/jerry_williams.js'; gs.onload=()=>{ gi.src=window.__JERRY_SRC; window.__JERRY_SRC=null; }; gs.onerror=()=>console.warn('Jerry Williams picture missing: players/jerry_williams.js'); document.head.appendChild(gs); }; /* lazy1 2026-12-14: every device loads him when he is due up */   /* DW 2026-11-26: Jerry Williams */
  $('loading').hidden=true;
  initField3D();
  requestAnimationFrame(frame);
  document.querySelectorAll('.zb').forEach(b=> b.classList.toggle('active', Number(b.dataset.z)===2));
}).catch(()=>{ $('loading').textContent='Could not load the field images.'; });


/* champads2 2026-12-18 (DW): when the Champions sticker/Lambright ad turn on (noon) or off (midnight ET), repaint the batter view's park picture */
window.__bgRefresh=function(){ try{ if(!BG_GEN || !F3D.ready) return; const o=camO(); window.__s7k=JSON.stringify(o); window.__s7wait=true; F3D.still(Object.assign(o,{id:-7, w:PHONE_LITE?1920:2560, h:PHONE_LITE?1080:1440, bg:true})); }catch(e){} };
