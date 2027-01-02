/* ==== v518 script 30: gpudraw 2026-12-05: how the batter screen (#cv) is drawn. Menu > Graphics > "Batter screen drawing". gpu = WebGL2 on the ==== */
try{
/* gpudraw 2026-12-05: how the batter screen (#cv) is drawn. Menu > Graphics > "Batter screen drawing".
   gpu   = WebGL2 on the graphics card, drawn at the screen's real pixel size (sharpest)
   classic = the old Canvas 2D way (what every version up to v396 used)
   phone = WebGL2 tuned for phones and iPads: small texture pieces, tight memory budget, frees memory when the app is put away
   auto  = phone on phones/tablets, gpu on computers with a working graphics card, classic otherwise.
   The game code keeps drawing in 1920x1080 units with the normal Canvas 2D calls; GL2D below takes those calls and draws them with WebGL. */
(function(){
'use strict';
const LSK='sbGfx';
let pick='auto'; try{ pick=localStorage.getItem(LSK)||'auto'; }catch(e){}
try{ const q=new URLSearchParams(location.search).get('gfx'); if(q) pick=q; }catch(e){}
if(!/^(auto|gpu|classic|phone)$/.test(pick)) pick='auto';
const TOUCH=(()=>{ try{ const ua=navigator.userAgent||''; if(/iPhone|iPad|iPod|Android|Mobile/i.test(ua)) return true; if(/Macintosh/.test(ua) && navigator.maxTouchPoints>1) return true;   /* iPad in desktop mode */
  return matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches; }catch(e){ return false; } })();
let probeInfo=null;
function probe(){ if(probeInfo) return probeInfo; probeInfo={ok:false,s:'none',soft:false};
  try{ const c=document.createElement('canvas'), gl=c.getContext('webgl2'); if(gl){ const x=gl.getExtension('WEBGL_debug_renderer_info'); const s=String(x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER));
      probeInfo={ok:true, s, soft:/swiftshader|llvmpipe|basic render|software|warp/i.test(s)}; const l=gl.getExtension('WEBGL_lose_context'); if(l) l.loseContext(); } }catch(e){}
  return probeInfo; }
let mode=pick;
if(mode==='auto'){ const p=probe(); mode=!p.ok?'classic':TOUCH?'phone':p.soft?'classic':'gpu'; }
else if(mode!=='classic' && !probe().ok) mode='classic';
const NAMES={gpu:'GPU (sharpest)', classic:'Classic (old way)', phone:'Phone / iPad (GPU, low memory)'};
window.__gfx={pick, mode, name:NAMES[mode], touch:TOUCH, note:''};

/* ---- textures need to know when a 2D canvas was drawn on, so it can be sent to the graphics card again ---- */
if(mode!=='classic'){ const P=CanvasRenderingContext2D.prototype;
  for(const k of ['drawImage','fillRect','clearRect','putImageData','fill','stroke','fillText','strokeText']){ const f=P[k]; if(typeof f!=='function') continue;
    P[k]=function(){ const c=this.canvas; if(c) c.__v=(c.__v|0)+1; return f.apply(this,arguments); }; } }

/* ================= GL2D: a Canvas 2D look-alike drawn with WebGL2 ================= */
const VS=`#version 300 es
in vec2 a; uniform mat3 m; uniform vec2 vp; uniform vec4 uvr; out vec2 uv;
void main(){ vec3 p=m*vec3(a,1.0); uv=uvr.xy+a*uvr.zw; gl_Position=vec4(p.x/vp.x*2.0-1.0, 1.0-p.y/vp.y*2.0, 0.0, 1.0); }`;
const FS=`#version 300 es
precision highp float;
uniform int mode; uniform sampler2D tex; uniform float alpha; uniform vec4 col; uniform vec4 clampR;
uniform mat3 inv; uniform float vh; uniform vec4 g0; uniform vec3 g1; uniform int ns; uniform float st[8]; uniform vec4 sc[8];
in vec2 uv; out vec4 o;
vec4 grad(float t){ t=clamp(t,0.0,1.0); vec4 c=sc[0];
  for(int i=1;i<8;i++){ if(i>=ns) break; if(t>=st[i-1]){ float d=st[i]-st[i-1]; float f=d>0.0?clamp((t-st[i-1])/d,0.0,1.0):1.0; c=mix(sc[i-1],sc[i],f); } }
  return vec4(c.rgb*c.a,c.a); }
void main(){
  if(mode==0){ o=texture(tex,clamp(uv,clampR.xy,clampR.zw))*alpha; return; }
  if(mode==1){ o=vec4(col.rgb*col.a,col.a)*alpha; return; }
  vec2 p=(inv*vec3(gl_FragCoord.x, vh-gl_FragCoord.y, 1.0)).xy;
  if(mode==2){ vec2 d=g0.zw-g0.xy; float L=dot(d,d); float t=L>0.0?dot(p-g0.xy,d)/L:0.0; o=grad(t)*alpha; return; }
  vec2 c0=g0.xy, cd=g1.xy-g0.xy; float r0=g0.z, dr=g1.z-g0.z; vec2 pd=p-c0;
  float A=dot(cd,cd)-dr*dr, B=dot(pd,cd)+r0*dr, C=dot(pd,pd)-r0*r0, w=-1.0;
  if(abs(A)<1e-6){ if(abs(B)>1e-9) w=C/(2.0*B); }
  else { float D=B*B-A*C; if(D>=0.0){ float s=sqrt(D), w1=(B+s)/A, w2=(B-s)/A; float hi=max(w1,w2), lo=min(w1,w2); w=(r0+hi*dr>=0.0)?hi:((r0+lo*dr>=0.0)?lo:-1e9); } else w=-1e9; }
  if(w<-1e8){ o=vec4(0.0); return; }
  o=grad(w)*alpha; }`;

function GL2D(cv, phone){
  const glOpts={alpha:true, premultipliedAlpha:true, antialias:!phone, stencil:true, depth:false, preserveDrawingBuffer:true, powerPreference:phone?'default':'high-performance'};
  let gl=cv.getContext('webgl2',glOpts); if(!gl) return null;
  const MAXT=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), phone?2048:8192);
  const BUDGET=(phone?64:640)*1048576,   /* phonemem2 2026-12-13 */ CELL_AREA=phone?1<<20:1<<22;
  let prog, U={}, quadBuf, dynBuf, smpMip, smpLin, smpNear, scratchTex;
  let lost=false, frameId=0, S=1, W=cv.width, H=cv.height;
  const reg=new Set(); let bytes=0, maps=new WeakMap();
  const stats={draws:0, uploads:0, upMs:0, raster:0, tex:0};
  function init(){
    const sh=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    prog=gl.createProgram(); gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS)); gl.bindAttribLocation(prog,0,'a'); gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog); for(const n of ['m','vp','uvr','mode','tex','alpha','col','clampR','inv','vh','g0','g1','ns','st','sc']) U[n]=gl.getUniformLocation(prog,n);
    quadBuf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
    dynBuf=gl.createBuffer(); gl.enableVertexAttribArray(0);
    const smp=(min,mag)=>{ const s=gl.createSampler(); gl.samplerParameteri(s,gl.TEXTURE_MIN_FILTER,min); gl.samplerParameteri(s,gl.TEXTURE_MAG_FILTER,mag); gl.samplerParameteri(s,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.samplerParameteri(s,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); return s; };
    smpMip=smp(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR); smpLin=smp(gl.LINEAR,gl.LINEAR); smpNear=smp(gl.NEAREST,gl.NEAREST);
    scratchTex=gl.createTexture();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.uniform1i(U.tex,0); gl.viewport(0,0,cv.width,cv.height); W=cv.width; H=cv.height; gl.uniform2f(U.vp,W,H); gl.uniform1f(U.vh,H);
    gl.clearColor(0,0,0,0); gl.clearStencil(0); }
  init();
  /* better look 2026-12-24 (DW): the hitters are cut out of video, so their outline had a dark, jagged rim one or two pixels wide. When a swing picture is sent to the
     graphics card (once, while the game loads) its rim takes the colour from just inside the body and the outline is smoothed. Nothing extra is done per frame. */
  let CL=null; const CLF=`#version 300 es
precision highp float; uniform sampler2D t; uniform vec2 px; in vec2 v; out vec4 o;
float A(vec2 p){ return (texture(t,p+px*vec2(.5,.5)).a+texture(t,p+px*vec2(-.5,.5)).a+texture(t,p+px*vec2(.5,-.5)).a+texture(t,p+px*vec2(-.5,-.5)).a)*0.25; }
void main(){ vec4 c=texture(t,v); float lo=c.a, hi=c.a;
  vec4 q4=vec4(texture(t,v+px*vec2(2.2,2.2)).a,texture(t,v+px*vec2(-2.2,2.2)).a,texture(t,v+px*vec2(2.2,-2.2)).a,texture(t,v+px*vec2(-2.2,-2.2)).a); if(min(lo,min(min(q4.x,q4.y),min(q4.z,q4.w)))>0.985 || max(hi,max(max(q4.x,q4.y),max(q4.z,q4.w)))<0.004){ o=c; return; }   /* nowhere near the rim: most of the picture leaves here, after 4 looks */
  vec2 D[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(.7,.7),vec2(-.7,.7),vec2(.7,-.7),vec2(-.7,-.7));
  for(int i=0;i<8;i++){ float a=texture(t,v+D[i]*px*2.2).a; lo=min(lo,a); hi=max(hi,a); }
  if(lo>0.985 || hi<0.004){ o=c; return; }
  vec3 s=vec3(0.0); float w=0.0; for(int i=0;i<8;i++) for(int k=2;k<=4;k+=2){ vec2 p=v+D[i]*px*float(k); float q=smoothstep(0.9,1.0,A(p))*(k==2?1.0:0.6); if(q>0.0){ vec4 e=texture(t,p); s+=e.rgb/max(e.a,0.01)*q; w+=q; } }
  float a=smoothstep(0.30,0.92,A(v)); vec3 own=c.a>0.01?c.rgb/c.a:vec3(0.0); if(w<0.05){ o=c; return; }
  vec3 b=mix(s/w,own,smoothstep(0.93,1.0,A(v))*smoothstep(0.5,0.985,lo)); a=max(a,0.0); o=vec4(b*a,a); }`;
  /* phones and iPads time it first, on the first picture, while the game loads (2027-01-02, DW: "if it doesn't slow anything down"): all of a hitter's pictures (about 100) must
     take under 0.2 s together, or this device keeps the plain outlines. Decided before any picture is kept, so a hitter never has some of each. ?edge=1 skips the timing. */
  if(phone && !/[?&]edge=1/.test(location.search)) edgeClean.off=true;   /* off on phones and iPads since 2027-01-02 (DW): the same day it went on there ChazM's hitter went in and out. ?edge=1 still tries it */
  function edgeFast(e,im,w,h){ if(edgeClean.ok || !phone || /[?&]edge=1/.test(location.search)) return edgeClean.ok=true; edgeClean.ok=true; const d=new Uint8Array(4), see=()=>{ gl.bindFramebuffer(gl.FRAMEBUFFER,CL.fb); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,d); gl.bindFramebuffer(gl.FRAMEBUFFER,null); };
    try{ if(!edgeClean(e,im,w,h,0.5)) return false; see(); const t=performance.now(); for(let i=0;i<4;i++) edgeClean(e,im,w,h,0.5); see(); stats.edgeMs=(performance.now()-t)/4; if(stats.edgeMs*100>200) edgeClean.off=true; }catch(err){ edgeClean.off=true; } return !edgeClean.off; }
  function edgeClean(e,im,w,h,k){   /* k: how far to look for the rim. Phone sheets are 35% size, so half as far, or the writing on the bats washes out (2027-01-02) */ try{ if(!CL){ const sh=(t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
        const p=gl.createProgram(); gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 a; out vec2 v; void main(){ v=a; gl_Position=vec4(a*2.0-1.0,0.0,1.0); }')); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,CLF)); gl.bindAttribLocation(p,0,'a'); gl.linkProgram(p);
        if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); CL={p, px:gl.getUniformLocation(p,'px'), raw:gl.createTexture(), fb:gl.createFramebuffer()}; }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,CL.raw); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,im);
      gl.bindTexture(gl.TEXTURE_2D,e.tex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,CL.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,e.tex,0); if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer');
      gl.useProgram(CL.p); gl.uniform2f(CL.px,(k||1)/w,(k||1)/h); gl.viewport(0,0,w,h); gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D,CL.raw); gl.bindSampler(0,smpLin);
      gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); return true; }
    catch(err){ console.warn('edgeClean',err); edgeClean.off=true; return false; }
    finally{ gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.useProgram(prog); gl.viewport(0,0,W,H); gl.enable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D,e.tex); } }
  cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); lost=true; CL=null; CHK=null; PEND.length=0; reg.clear(); bytes=0; maps=new WeakMap(); RC.clear(); RSEEN.clear(); rcBytes=0; });
  cv.addEventListener('webglcontextrestored',()=>{ try{ init(); lost=false; }catch(e){ console.warn('gpudraw restore',e); } });

  /* ---------- state ---------- */
  const def=()=>({m:[1,0,0,1,0,0], alpha:1, fill:'#000', stroke:'#000', lw:1, dash:[], dashOff:0, filter:'none', comp:'source-over', font:'10px sans-serif', tb:'alphabetic', ta:'start', lj:'miter', lc:'butt', ml:10, smooth:true, sq:'low', clip:null, sb:0, sc:'rgba(0,0,0,0)', sx:0, sy:0});
  let st=def(); const stack=[];
  let path=[], cur=null;   // path: [{p:[x,y,...] device px, c:closed}]
  const mul=(A,B)=>[A[0]*B[0]+A[2]*B[1], A[1]*B[0]+A[3]*B[1], A[0]*B[2]+A[2]*B[3], A[1]*B[2]+A[3]*B[3], A[0]*B[4]+A[2]*B[5]+A[4], A[1]*B[4]+A[3]*B[5]+A[5]];
  const dev=()=>{ const m=st.m; return [m[0]*S,m[1]*S,m[2]*S,m[3]*S,m[4]*S,m[5]*S]; };
  const inv6=m=>{ const d=m[0]*m[3]-m[1]*m[2]; if(!d) return null; return [m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d]; };
  const tp=(m,x,y)=>[m[0]*x+m[2]*y+m[4], m[1]*x+m[3]*y+m[5]];

  /* ---------- colours ---------- */
  const CC=new Map(), cc2=document.createElement('canvas').getContext('2d');
  function color(s){ let c=CC.get(s); if(c) return c; cc2.fillStyle='#000'; cc2.fillStyle=s; const v=cc2.fillStyle; let r=0,g=0,b=0,a=1;
    if(v[0]==='#'){ r=parseInt(v.slice(1,3),16); g=parseInt(v.slice(3,5),16); b=parseInt(v.slice(5,7),16); }
    else { const n=v.match(/[\d.]+/g)||[]; r=+n[0]||0; g=+n[1]||0; b=+n[2]||0; a=n[3]!=null?+n[3]:1; }
    c=[r/255,g/255,b/255,a]; if(CC.size>500) CC.clear(); CC.set(s,c); return c; }
  class Grad{ constructor(t,a){ this.t=t; this.a=a; this.stops=[]; } addColorStop(o,c){ this.stops.push([+o,c]); this.stops.sort((x,y)=>x[0]-y[0]); }
    real(g){ const a=this.a, G=this.t==='r'?g.createRadialGradient(a[0],a[1],a[2],a[3],a[4],a[5]):g.createLinearGradient(a[0],a[1],a[2],a[3]); for(const [o,c] of this.stops) G.addColorStop(o,c); return G; } }

  /* ---------- textures ---------- */
  function srcSize(im){ return [im.naturalWidth||im.videoWidth||im.displayWidth||im.width||0, im.naturalHeight||im.videoHeight||im.displayHeight||im.height||0]; }
  function isDyn(im){ if(typeof HTMLVideoElement!=='undefined' && im instanceof HTMLVideoElement) return true;
    if((typeof HTMLCanvasElement!=='undefined' && im instanceof HTMLCanvasElement) || (typeof OffscreenCanvas!=='undefined' && im instanceof OffscreenCanvas)) return im.__v===undefined;   /* a WebGL canvas (the 3D park's fielders) changes every frame */
    return false; }
  function evict(){ if(bytes<=BUDGET) return; const L=[...reg].filter(e=>e.used<frameId).sort((a,b)=>a.used-b.used);
    for(const e of L){ if(bytes<=BUDGET*0.85) break; drop(e); } }
  function drop(e){ if(e.tex) gl.deleteTexture(e.tex); e.tex=null; bytes-=e.bytes; e.bytes=0; reg.delete(e); if(e.map) e.map.delete(e.key); }
  function freeAll(){ for(const e of [...reg]) drop(e); try{ rcTrim(true); }catch(e){} }
  /* novanish 2026-12-28 (Zurrk: the batter "would disappear every other second"): when the graphics card is short of memory a hitter picture can arrive empty, with no error, and
     it was kept that way, so he was gone each time his bat wiggle came round to it. Each hitter picture is now looked at once, right after it is sent (in its tiny mipmap,
     about 8 to 15 dots wide). An empty one is sent again after making room; until it works the last good picture is drawn, and if it keeps failing the whole sheet is loaded again. */
  let CHK=null; const chkPx=new Uint8Array(16*16*4);
  /* smooth 2026-12-28 (daily check): reading the picture back right away made the game wait for the graphics card to finish it (50-80 ms per new swing picture in
     the cloud test, between pitches and in any upload during play). The read now goes into a buffer the card fills on its own; it is looked at a frame or two later. */
  const PEND=[];
  function chkStart(e,w,h,im,key){ const l=Math.max(0,Math.floor(Math.log2(Math.max(w,h)))-3), mw=Math.max(1,w>>l), mh=Math.max(1,h>>l); let buf=null; try{ if(!CHK) CHK=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,CHK); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,e.tex,l);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) return false; buf=gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buf); gl.bufferData(gl.PIXEL_PACK_BUFFER,mw*mh*4,gl.STREAM_READ);
      gl.readPixels(0,0,mw,mh,gl.RGBA,gl.UNSIGNED_BYTE,0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null); const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0); gl.flush(); PEND.push({e,im,key,buf,sync,n:mw*mh*4,t:performance.now()}); return true; }
    catch(err){ try{ gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null); if(buf) gl.deleteBuffer(buf); }catch(_){} return false; } finally{ gl.bindFramebuffer(gl.FRAMEBUFFER,null); } }
  function chkPoll(){ for(let i=PEND.length-1;i>=0;i--){ const p=PEND[i]; let ready=false; try{ ready=gl.getSyncParameter(p.sync,gl.SYNC_STATUS)===gl.SIGNALED; }catch(err){} if(!ready && performance.now()-p.t<3000) continue;
      PEND.splice(i,1); let empty=false;
      try{ if(ready && p.e.tex){ gl.bindBuffer(gl.PIXEL_PACK_BUFFER,p.buf); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,chkPx,0,p.n); empty=true; for(let j=3;j<p.n;j+=4) if(chkPx[j]>12){ empty=false; break; } } }catch(err){ empty=false; }
      try{ gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null); gl.deleteSync(p.sync); gl.deleteBuffer(p.buf); }catch(err){}
      if(!p.e.tex) continue; const B=p.im.__bad||(p.im.__bad=new Map());
      if(!empty){ B.delete(p.key); p.im.__good=p.e; continue; }
      { const [x,y,w,h]=p.key.split(',').map(Number); if(chkNow(p.e,w,h)){ B.delete(p.key); p.im.__good=p.e; stats.wrong=(stats.wrong|0)+1; continue; }   /* noblink: it was there, only the look at it had failed */
        p.im.__px=1; stats.empty=(stats.empty|0)+1; if(p.im.__cl && !edgeClean.off){ edgeClean.off=true; for(const o of [...reg]) if(o.map===p.e.map && o!==p.e && o!==p.im.__good) drop(o); }   /* edgeblink 2027-01-02 (ChazM, iPhone: "my hitter was glitching in and out"): a cleaned outline that comes out empty once can do it again, and only the first one sent dot by dot was looked at. So this device goes back to the plain outlines, and the sheet's other pictures are sent again the same way */
        if(sendDots(p.e,p.im,x,y,w,h)){ B.delete(p.key); p.im.__good=p.e; continue; } }
      drop(p.e); for(const o of [...reg].filter(o=>o.used<frameId-60 && o!==p.im.__good)) drop(o);   /* make room; the next draw sends it again */
      const was=B.get(p.key), n=(was?was.n:0)+1; B.set(p.key,{n, next:performance.now()+(n<2?0:500)}); if(n>=4 && window.__rwRedo) setTimeout(()=>window.__rwRedo(p.im),0); } }
  /* noblink 2026-12-30 (SJonesJr, phone, 5 PM Official: "my person kept flickering then saying loading"): on some phones the look above finds the hitter's pictures empty again and
     again. Each one was thrown away and sent again (he blinked), and after 4 tries the whole sheet was taken away and loaded again in the middle of his turn ("Loading Jeremy Yates...").
     Now an empty-looking picture is first looked at a second time, right away. If it really is empty it is sent another way, dot by dot, and from then on that sheet always goes that way. */
  function chkNow(e,w,h){ const l=Math.max(0,Math.floor(Math.log2(Math.max(w,h)))-3), mw=Math.max(1,w>>l), mh=Math.max(1,h>>l); if(!e.tex) return false;
    try{ if(!CHK) CHK=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,CHK); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,e.tex,l); if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) return true;
      gl.readPixels(0,0,mw,mh,gl.RGBA,gl.UNSIGNED_BYTE,chkPx); for(let j=3;j<mw*mh*4;j+=4) if(chkPx[j]>12) return true; return false; }catch(err){ return true; } finally{ gl.bindFramebuffer(gl.FRAMEBUFFER,null); } }
  let DOTS=null;
  function sendDots(e,im,x,y,w,h){ try{ const c=DOTS||(DOTS=document.createElement('canvas')); c.width=w; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); if(!g) return false; const half=im.__s; im.__s=0; try{ g.drawImage(im,x,y,w,h,0,0,w,h); }finally{ im.__s=half; }   /* wrongbit 2026-12-30 (Berky, 9 PM Official, phone: "my player kept glitching over the plate and in and out of the box"): x,y,w,h are already in the small phone sheet's own dots, and drawImage on phones (js/batter-screen.js) halves them again when __s is set, so a blown-up wrong piece of the sheet was sent */
      const d=g.getImageData(0,0,w,h).data;
      let some=false; for(let i=3;i<d.length;i+=28) if(d[i]>12){ some=true; break; } if(!some) return false;   /* the downloaded picture itself is gone */
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,e.tex); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);
      const px=new Uint8Array(d.buffer), plain=()=>{ gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,px); gl.generateMipmap(gl.TEXTURE_2D); };
      if(im.__cl && !edgeClean.off && edgeClean(e,px,w,h,im.__s?0.5:1)){ gl.generateMipmap(gl.TEXTURE_2D); if(chkNow(e,w,h)) return im.__pxOk=true; edgeClean.off=true; }   /* same clean outline this way too, or it would change from picture to picture; if that comes out empty, plain */
      plain(); if(im.__pxOk) return true; return im.__pxOk=chkNow(e,w,h); }catch(err){ return false; } }
  function region(im, x, y, w, h, dyn, iw, ih){
    const hit=!dyn && typeof im.src==='string' && im.src.startsWith('rw:') && w*h>2000; if(!hit) return region0(im,x,y,w,h,dyn,iw,ih);
    const key=x+','+y+','+w+','+h, B=im.__bad||(im.__bad=new Map()), was=B.get(key), good=()=>{ const o=im.__good; if(!o || !o.tex) return null; o.used=frameId; return o; };
    if(PEND.length) chkPoll(); if(was && performance.now()<was.next) return good();
    const old=maps.get(im), had=old&&old.get(key), ups=had?had.ups:0; let e=region0(im,x,y,w,h,dyn,iw,ih); if(!e) return good();
    if(e.ups===ups && had===e){ im.__good=e; return e; }   /* already on the card */
    if(im.__px && e.mip && w*h<=CELL_AREA && sendDots(e,im,x,y,w,h)){ B.delete(key); im.__good=e; return e; }   /* noblink */
    if(!e.mip || !chkStart(e,w,h,im,key)){ B.delete(key); im.__good=e; }
    return e; }   /* checked a frame or two later (chkPoll) */
  function region0(im, x, y, w, h, dyn, iw, ih){   /* a texture holding (x,y,w,h) of the picture */
    let M=maps.get(im); if(!M){ M=new Map(); maps.set(im,M); }
    const key=x+','+y+','+w+','+h; let e=M.get(key);
    const ver=dyn?(im.__fv!=null?'g'+im.__fv+':'+iw+'x'+ih:'f'+frameId):(im.__v|0)+':'+iw+'x'+ih;   /* smooth 2026-12-20: the 3D fielders layer bumps __fv when it is redrawn (every 2nd frame), so it is not re-sent on the frames in between */
    if(e && e.tex && e.ver===ver){ e.used=frameId; return e; }
    if(!e){ e={key, map:M, tex:null, bytes:0, ver:null, ups:0, w, h}; M.set(key,e); }
    const t0=performance.now();
    if(!e.tex){ e.tex=gl.createTexture(); reg.add(e); }
    e.ups++; const mip=!dyn && e.ups<=3 && (w>2 || h>2);   /* pictures that keep changing skip the mipmaps */
    gl.bindTexture(gl.TEXTURE_2D,e.tex);
    gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,x); gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);
    try{ if(!(im.__cl && !dyn && !edgeClean.off && w<=4096 && h<=4096 && edgeFast(e,im,w,h) && edgeClean(e,im,w,h,im.__s?0.5:1))) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,im); }catch(err){ gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0); drop(e); return null; }
    gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);
    if(mip) gl.generateMipmap(gl.TEXTURE_2D);
    e.mip=mip; bytes-=e.bytes; e.bytes=w*h*4*(mip?1.34:1); bytes+=e.bytes; e.ver=ver; e.used=frameId;
    stats.uploads++; stats.upMs+=performance.now()-t0; return e; }

  /* ---------- low-level drawing ---------- */
  function blendFor(c){ if(c==='lighter') gl.blendFunc(gl.ONE,gl.ONE); else if(c==='destination-out') gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA); else if(c==='destination-in') gl.blendFunc(gl.ZERO,gl.SRC_ALPHA); else gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); }
  const ID3=new Float32Array([1,0,0,0,1,0,0,0,1]);
  function quadTex(e, sampler, m, u0,v0,u1,v1, cl){   /* m: unit square -> device px (6 numbers) */
    gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.uniformMatrix3fv(U.m,false,[m[0],m[1],0,m[2],m[3],0,m[4],m[5],1]); gl.uniform4f(U.uvr,u0,v0,u1-u0,v1-v0); gl.uniform4f(U.clampR,cl[0],cl[1],cl[2],cl[3]);
    gl.uniform1i(U.mode,0); gl.uniform1f(U.alpha,st.alpha); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,e.tex||e); gl.bindSampler(0,sampler);
    blendFor(st.comp); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); stats.draws++; }
  function setPaint(p){ if(p instanceof Grad){ const s=p.stops.length?p.stops.slice(0,8):[[0,'rgba(0,0,0,0)']]; const im=inv6(dev()); if(!im) return false;
      gl.uniformMatrix3fv(U.inv,false,[im[0],im[1],0,im[2],im[3],0,im[4],im[5],1]); const a=p.a;
      if(p.t==='r'){ gl.uniform1i(U.mode,3); gl.uniform4f(U.g0,a[0],a[1],a[2],0); gl.uniform3f(U.g1,a[3],a[4],a[5]); } else { gl.uniform1i(U.mode,2); gl.uniform4f(U.g0,a[0],a[1],a[2],a[3]); }
      const so=new Float32Array(8), sc=new Float32Array(32); s.forEach(([o,c],i)=>{ so[i]=o; sc.set(color(c),i*4); }); gl.uniform1i(U.ns,s.length); gl.uniform1fv(U.st,so); gl.uniform4fv(U.sc,sc); return true; }
    if(typeof p==='string'){ const c=color(p); gl.uniform1i(U.mode,1); gl.uniform4f(U.col,c[0],c[1],c[2],c[3]); return c[3]>0; }
    return false; }
  function fillNative(paint){   /* nonzero fill: stencil the shape, then cover its box */
    const tris=[]; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(const sp of path){ const p=sp.p; if(p.length<6) continue; for(let i=0;i<p.length;i+=2){ const x=p[i],y=p[i+1]; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
      for(let i=2;i+3<p.length;i+=2) tris.push(p[0],p[1],p[i],p[i+1],p[i+2],p[i+3]); }
    if(!tris.length || x1<=0 || y1<=0 || x0>=W || y0>=H) return;
    gl.bindSampler(0,null);
    gl.enable(gl.STENCIL_TEST); gl.colorMask(false,false,false,false); gl.stencilFunc(gl.ALWAYS,0,0xff);
    gl.stencilOpSeparate(gl.FRONT,gl.KEEP,gl.KEEP,gl.INCR_WRAP); gl.stencilOpSeparate(gl.BACK,gl.KEEP,gl.KEEP,gl.DECR_WRAP);
    gl.bindBuffer(gl.ARRAY_BUFFER,dynBuf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(tris),gl.STREAM_DRAW); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.uniformMatrix3fv(U.m,false,ID3); gl.uniform4f(U.uvr,0,0,0,0); gl.uniform1i(U.mode,1); gl.uniform1f(U.alpha,1);
    gl.drawArrays(gl.TRIANGLES,0,tris.length/2);
    gl.colorMask(true,true,true,true); gl.stencilFunc(gl.NOTEQUAL,0,0xff); gl.stencilOp(gl.ZERO,gl.ZERO,gl.ZERO);
    if(setPaint(paint)){ gl.uniform1f(U.alpha,st.alpha); blendFor(st.comp); x0=Math.floor(x0)-1; y0=Math.floor(y0)-1; x1=Math.ceil(x1)+1; y1=Math.ceil(y1)+1;
      gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); gl.uniformMatrix3fv(U.m,false,[x1-x0,0,0,0,y1-y0,0,x0,y0,1]); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); }
    else { gl.colorMask(false,false,false,false); gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); gl.uniformMatrix3fv(U.m,false,[W+2,0,0,0,H+2,0,-1,-1,1]); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); gl.colorMask(true,true,true,true); }
    gl.disable(gl.STENCIL_TEST); stats.draws++; }

  /* ---------- the rare things (lines, text, blur, clipping) are drawn by a small Canvas 2D helper, then sent up as one picture ---------- */
  const SC=document.createElement('canvas'); SC.width=256; SC.height=256; const sg=SC.getContext('2d');
  /* smooth 2026-12-20 (DW jitter): the same lines, text and clipped pictures come back frame after frame (the L-screen net, the strike zone outline, the
     leaderboard card strips, board text). Each one used to be drawn on the helper canvas and sent to the graphics card again every frame (~20 uploads a frame).
     Now a piece that is exactly the same as one already sent (same shape, same place, same style, same picture version) reuses that texture. Same pixels. */
  const RC=new Map(), RSEEN=new Map(); let rcBytes=0; const RC_MAX=96*1048576;
  let imgN=0; const imgIds=new WeakMap(); const imgId=im=>{ let n=imgIds.get(im); if(!n){ n=++imgN; imgIds.set(im,n); } return n; };
  const paintSig=p=>p instanceof Grad?'G'+p.t+p.a.join(',')+'/'+p.stops.map(x=>x[0]+':'+x[1]).join(';'):String(p);
  const pathSig=P=>{ let o=''; for(const sp of P){ o+=(sp.c?'c':'o')+sp.p.join(','); } return o; };
  function stSig(){ return dev().join(',')+'|'+st.lw+'|'+st.dash.join(',')+'|'+st.dashOff+'|'+st.lj+st.lc+st.ml+'|'+st.font+'|'+st.tb+st.ta+'|'+st.smooth+st.sq+'|'+st.filter+'|'+paintSig(st.fill)+'|'+paintSig(st.stroke)+'|'+st.sb+st.sc+st.sx+','+st.sy+'|'+(st.clip?pathSig(st.clip):''); }
  function rcTrim(all){ for(const [k,e] of RC){ if(all || e.used<frameId-30){ gl.deleteTexture(e.tex); rcBytes-=e.bytes; RC.delete(k); } } if(RSEEN.size>4000) RSEEN.clear(); else for(const [k,f] of RSEEN) if(f<frameId-30) RSEEN.delete(k); }
  function raster(bb, fn, sig){ if(lost) return; let X0=Math.max(0,Math.floor(bb[0])), Y0=Math.max(0,Math.floor(bb[1])), X1=Math.min(W,Math.ceil(bb[2])), Y1=Math.min(H,Math.ceil(bb[3]));
    if(X1<=X0 || Y1<=Y0) return; const w=X1-X0, h=Y1-Y0;
    let key=null, keep=false; if(sig){ key=sig+'@'+X0+','+Y0+','+w+','+h; const e=RC.get(key); if(e){ e.used=frameId; stats.rcHit=(stats.rcHit|0)+1; quadTex(e.tex, smpNear, [w,0,0,h,X0,Y0], 0,0,1,1, [0,0,1,1]); return; }
      keep=RSEEN.has(key) && rcBytes+w*h*4<=RC_MAX; RSEEN.set(key,frameId); }   /* kept from its second showing on (one-off pieces stay on the scratch texture) */
    if(SC.width<w || SC.height<h){ SC.width=Math.max(SC.width,Math.ceil(w/256)*256); SC.height=Math.max(SC.height,Math.ceil(h/256)*256); }
    sg.setTransform(1,0,0,1,0,0); sg.globalAlpha=1; sg.globalCompositeOperation='source-over'; sg.filter='none'; sg.clearRect(0,0,w,h);
    sg.save(); sg.translate(-X0,-Y0);
    if(st.clip){ sg.beginPath(); for(const sp of st.clip){ const p=sp.p; for(let i=0;i<p.length;i+=2) i?sg.lineTo(p[i],p[i+1]):sg.moveTo(p[i],p[i+1]); if(sp.c) sg.closePath(); } sg.clip(); }
    try{ fn(sg); }catch(e){} sg.restore();
    let tex=scratchTex; if(keep){ tex=gl.createTexture(); RC.set(key,{tex, used:frameId, bytes:w*h*4}); rcBytes+=w*h*4; }
    gl.bindTexture(gl.TEXTURE_2D,tex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,SC);
    stats.raster++; quadTex(tex, smpNear, [w,0,0,h,X0,Y0], 0,0,1,1, [0,0,1,1]); }
  function scaleFilter(f){ return String(f).replace(/blur\(\s*([\d.]+)px\s*\)/g,(m,n)=>'blur('+(+n*S).toFixed(2)+'px)'); }
  function prep(g){ const d=dev(); g.transform(d[0],d[1],d[2],d[3],d[4],d[5]); g.lineWidth=st.lw; g.setLineDash(st.dash); g.lineDashOffset=st.dashOff; g.lineJoin=st.lj; g.lineCap=st.lc; g.miterLimit=st.ml;
    g.font=st.font; g.textBaseline=st.tb; g.textAlign=st.ta; g.imageSmoothingEnabled=st.smooth; g.imageSmoothingQuality=st.sq; if(st.filter && st.filter!=='none') g.filter=scaleFilter(st.filter);
    g.fillStyle=st.fill instanceof Grad?st.fill.real(g):st.fill; g.strokeStyle=st.stroke instanceof Grad?st.stroke.real(g):st.stroke; return d; }
  function replay(g, d){ const iv=inv6(d); if(!iv) return false; g.beginPath(); for(const sp of path){ const p=sp.p; for(let i=0;i<p.length;i+=2){ const q=tp(iv,p[i],p[i+1]); i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); } if(sp.c) g.closePath(); } return true; }
  function pathBox(pad){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const sp of path){ const p=sp.p; for(let i=0;i<p.length;i+=2){ if(p[i]<x0)x0=p[i]; if(p[i]>x1)x1=p[i]; if(p[i+1]<y0)y0=p[i+1]; if(p[i+1]>y1)y1=p[i+1]; } } return [x0-pad,y0-pad,x1+pad,y1+pad]; }
  const blurPad=()=>{ const m=/blur\(\s*([\d.]+)px/.exec(st.filter||''); return m?+m[1]*S*3+2:0; };
  const scl=()=>{ const d=dev(); return Math.sqrt(Math.abs(d[0]*d[3]-d[1]*d[2]))||1; };
  const simple=()=>!st.clip && (!st.filter || st.filter==='none');

  /* ---------- path building (stored in device pixels, like Canvas 2D does) ---------- */
  function addPt(x,y){ const d=dev(), q=tp(d,x,y); if(!cur){ cur={p:[],c:false}; path.push(cur); } cur.p.push(q[0],q[1]); }
  function arcPts(cx,cy,rx,ry,rot,a0,a1,ccw){ const T=Math.PI*2; let d=a1-a0;
    if(!ccw){ if(d>=T) d=T; else { d%=T; if(d<0) d+=T; } } else { if(-d>=T) d=-T; else { d%=T; if(d>0) d-=T; } }
    const rd=Math.max(rx,ry)*scl(), step=rd>0.5?2*Math.acos(Math.max(-1,1-0.25/rd)):1, n=Math.max(2,Math.min(512,Math.ceil(Math.abs(d)/step)));
    const cr=Math.cos(rot), sr=Math.sin(rot);
    for(let i=0;i<=n;i++){ const t=a0+d*i/n, ex=rx*Math.cos(t), ey=ry*Math.sin(t); addPt(cx+ex*cr-ey*sr, cy+ex*sr+ey*cr); } }

  const ctx={ __gl:true, canvas:cv, gl, stats,
    get globalAlpha(){ return st.alpha; }, set globalAlpha(v){ v=+v; if(v>=0 && v<=1) st.alpha=v; },
    get globalCompositeOperation(){ return st.comp; }, set globalCompositeOperation(v){ st.comp=String(v); },
    get fillStyle(){ return st.fill; }, set fillStyle(v){ st.fill=v; },
    get strokeStyle(){ return st.stroke; }, set strokeStyle(v){ st.stroke=v; },
    get lineWidth(){ return st.lw; }, set lineWidth(v){ v=+v; if(v>0 && isFinite(v)) st.lw=v; },
    get lineJoin(){ return st.lj; }, set lineJoin(v){ st.lj=v; }, get lineCap(){ return st.lc; }, set lineCap(v){ st.lc=v; },
    get miterLimit(){ return st.ml; }, set miterLimit(v){ st.ml=v; },
    get lineDashOffset(){ return st.dashOff; }, set lineDashOffset(v){ st.dashOff=+v||0; },
    get font(){ return st.font; }, set font(v){ st.font=v; }, get textBaseline(){ return st.tb; }, set textBaseline(v){ st.tb=v; }, get textAlign(){ return st.ta; }, set textAlign(v){ st.ta=v; },
    get filter(){ return st.filter; }, set filter(v){ st.filter=v||'none'; },
    get imageSmoothingEnabled(){ return st.smooth; }, set imageSmoothingEnabled(v){ st.smooth=!!v; },
    get imageSmoothingQuality(){ return st.sq; }, set imageSmoothingQuality(v){ st.sq=v; },
    get shadowBlur(){ return st.sb; }, set shadowBlur(v){ st.sb=+v||0; }, get shadowColor(){ return st.sc; }, set shadowColor(v){ st.sc=v; },
    get shadowOffsetX(){ return st.sx; }, set shadowOffsetX(v){ st.sx=+v||0; }, get shadowOffsetY(){ return st.sy; }, set shadowOffsetY(v){ st.sy=+v||0; },
    save(){ stack.push(Object.assign({},st,{m:st.m.slice(), dash:st.dash.slice()})); },
    restore(){ if(stack.length) st=stack.pop(); },
    setTransform(a,b,c,d,e,f){ if(a===undefined){ st.m=[1,0,0,1,0,0]; return; } if(typeof a==='object' && a){ st.m=[a.a,a.b,a.c,a.d,a.e,a.f]; return; } st.m=[+a,+b,+c,+d,+e,+f]; },
    resetTransform(){ st.m=[1,0,0,1,0,0]; },
    getTransform(){ const m=st.m; return new DOMMatrix([m[0],m[1],m[2],m[3],m[4],m[5]]); },
    transform(a,b,c,d,e,f){ st.m=mul(st.m,[a,b,c,d,e,f]); },
    translate(x,y){ st.m=mul(st.m,[1,0,0,1,x,y]); }, scale(x,y){ st.m=mul(st.m,[x,0,0,y,0,0]); },
    rotate(a){ const c=Math.cos(a), s=Math.sin(a); st.m=mul(st.m,[c,s,-s,c,0,0]); },
    setLineDash(a){ st.dash=Array.isArray(a)?a.map(Number):[]; }, getLineDash(){ return st.dash.slice(); },
    createRadialGradient(x0,y0,r0,x1,y1,r1){ return new Grad('r',[x0,y0,r0,x1,y1,r1]); },
    createLinearGradient(x0,y0,x1,y1){ return new Grad('l',[x0,y0,x1,y1]); },
    createPattern(){ return 'rgba(0,0,0,0)'; },
    measureText(t){ sg.font=st.font; return sg.measureText(t); },
    beginPath(){ path=[]; cur=null; },
    moveTo(x,y){ cur=null; addPt(x,y); },
    lineTo(x,y){ addPt(x,y); },
    closePath(){ if(cur){ cur.c=true; const x=cur.p[0], y=cur.p[1]; cur=null; const np={p:[x,y],c:false}; path.push(np); cur=np; } },
    rect(x,y,w,h){ cur=null; addPt(x,y); addPt(x+w,y); addPt(x+w,y+h); addPt(x,y+h); cur.c=true; const q=cur.p; cur=null; const np={p:[q[0],q[1]],c:false}; path.push(np); cur=np; },
    arc(x,y,r,a0,a1,ccw){ arcPts(x,y,r,r,0,a0,a1,!!ccw); },
    ellipse(x,y,rx,ry,rot,a0,a1,ccw){ arcPts(x,y,rx,ry,rot,a0,a1,!!ccw); },
    quadraticCurveTo(cx,cy,x,y){ if(!cur) return addPt(x,y); const iv=inv6(dev()), l=tp(iv,cur.p[cur.p.length-2],cur.p[cur.p.length-1]); for(let i=1;i<=16;i++){ const t=i/16, u=1-t; addPt(u*u*l[0]+2*u*t*cx+t*t*x, u*u*l[1]+2*u*t*cy+t*t*y); } },
    bezierCurveTo(c1x,c1y,c2x,c2y,x,y){ if(!cur) return addPt(x,y); const iv=inv6(dev()), l=tp(iv,cur.p[cur.p.length-2],cur.p[cur.p.length-1]); for(let i=1;i<=24;i++){ const t=i/24, u=1-t; addPt(u*u*u*l[0]+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*x, u*u*u*l[1]+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*y); } },
    fill(){ if(lost) return; if(simple() && !st.sb) return fillNative(st.fill); raster(pathBox(blurPad()+2),g=>{ const d=prep(g); if(replay(g,d)) g.fill(); }, 'F'+stSig()+'#'+pathSig(path)); },
    stroke(){ if(lost) return; const pad=st.lw*scl()*(st.lj==='miter'?st.ml:1)/2+blurPad()+2, bb=pathBox(pad);
      raster(bb,g=>{ const d=prep(g); if(replay(g,d)) g.stroke(); }, 'S'+stSig()+'#'+pathSig(path)); },
    clip(){ st.clip=path.filter(sp=>sp.p.length>=6).map(sp=>({p:sp.p.slice(),c:true})); },   /* nested clips keep only the newest shape (the game never nests them) */
    fillRect(x,y,w,h){ const P=path, C=cur; path=[]; cur=null; ctx.rect(x,y,w,h); ctx.fill(); path=P; cur=C; },
    strokeRect(x,y,w,h){ const P=path, C=cur; path=[]; cur=null; ctx.rect(x,y,w,h); ctx.stroke(); path=P; cur=C; },
    clearRect(x,y,w,h){ if(lost) return; const d=dev(), a=tp(d,x,y), b=tp(d,x+w,y+h);
      if(d[1]===0 && d[2]===0){ const X0=Math.max(0,Math.round(Math.min(a[0],b[0]))), Y0=Math.max(0,Math.round(Math.min(a[1],b[1]))), X1=Math.min(W,Math.round(Math.max(a[0],b[0]))), Y1=Math.min(H,Math.round(Math.max(a[1],b[1])));
        if(X0<=0 && Y0<=0 && X1>=W && Y1>=H){ newFrame(); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT|gl.STENCIL_BUFFER_BIT); return; }
        if(X1>X0 && Y1>Y0){ gl.enable(gl.SCISSOR_TEST); gl.scissor(X0,H-Y1,X1-X0,Y1-Y0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST); } } },
    fillText(t,x,y,mw){ textOp(t,x,y,mw,false); }, strokeText(t,x,y,mw){ textOp(t,x,y,mw,true); },
    drawImage(im, ...a){ if(lost || !im) return; drawImg(im,a); },
    getImageData(x,y,w,h){ const d=dev(), a=tp(d,x,y), px=new Uint8Array(w*h*4); gl.readPixels(Math.round(a[0]),H-Math.round(a[1])-h,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);
      const out=new ImageData(w,h); for(let r=0;r<h;r++) out.data.set(px.subarray((h-1-r)*w*4,(h-r)*w*4),r*w*4); return out; },
    putImageData(){}, isPointInPath(){ return false; }, drawFocusIfNeeded(){},
  };
  function textOp(t,x,y,mw,strk){ if(lost) return; sg.font=st.font; const m=sg.measureText(t), fs=parseFloat((/([\d.]+)px/.exec(st.font)||[0,10])[1]);
    const w=(mw&&m.width>mw)?mw:m.width, al=st.ta, lx=al==='center'?x-w/2:(al==='right'||al==='end')?x-w:x;
    const pad=fs*1.4+(strk?st.lw:0)+blurPad(), d=dev(); const cs=[[lx-pad,y-pad],[lx+w+pad,y-pad],[lx-pad,y+pad],[lx+w+pad,y+pad]].map(q=>tp(d,q[0],q[1]));
    const bb=[Math.min(...cs.map(c=>c[0])),Math.min(...cs.map(c=>c[1])),Math.max(...cs.map(c=>c[0])),Math.max(...cs.map(c=>c[1]))];
    raster(bb,g=>{ prep(g); if(strk) g.strokeText(t,x,y,mw); else g.fillText(t,x,y,mw); }, 'T'+(strk?1:0)+'|'+t+'|'+x+','+y+','+mw+'|'+stSig()); }
  function drawImg(im, a){ let [iw,ih]=srcSize(im); if(!iw || !ih) return; if(im instanceof HTMLImageElement && !im.complete) return;
    let sx=0,sy=0,sw=iw,sh=ih,dx,dy,dw,dh;
    if(a.length>=8){ [sx,sy,sw,sh,dx,dy,dw,dh]=a; if(im.__s){ const k=im.__s; sx*=k; sy*=k; sw*=k; sh*=k; } }
    else if(a.length>=4){ [dx,dy,dw,dh]=a; } else { [dx,dy]=a; dw=iw; dh=ih; }
    if(!(sw && sh && dw && dh)) return;
    if(sw<0){ sx+=sw; sw=-sw; } if(sh<0){ sy+=sh; sh=-sh; } if(dw<0){ dx+=dw; dw=-dw; } if(dh<0){ dy+=dh; dh=-dh; }
    /* clip the source rectangle to the picture, moving the destination with it */
    const kx=dw/sw, ky=dh/sh; if(sx<0){ dx-=sx*kx; dw+=sx*kx; sw+=sx; sx=0; } if(sy<0){ dy-=sy*ky; dh+=sy*ky; sh+=sy; sy=0; }
    if(sx+sw>iw){ const o=sx+sw-iw; sw-=o; dw-=o*kx; } if(sy+sh>ih){ const o=sy+sh-ih; sh-=o; dh-=o*ky; } if(sw<=0 || sh<=0) return;
    const d=dev();
    if(!simple() || st.sb){ const pad=blurPad(), cs=[[dx,dy],[dx+dw,dy],[dx,dy+dh],[dx+dw,dy+dh]].map(q=>tp(d,q[0],q[1]));
      const bb=[Math.min(...cs.map(c=>c[0]))-pad,Math.min(...cs.map(c=>c[1]))-pad,Math.max(...cs.map(c=>c[0]))+pad,Math.max(...cs.map(c=>c[1]))+pad];
      raster(bb,g=>{ prep(g); g.drawImage(im, ...a); }, isDyn(im)||(im instanceof HTMLImageElement && !im.complete)?null:'I'+imgId(im)+':'+(im.__v|0)+':'+(im.__fv|0)+'|'+a.join(',')+'|'+stSig()); return; }
    /* off screen? skip */ { const cs=[[dx,dy],[dx+dw,dy],[dx,dy+dh],[dx+dw,dy+dh]].map(q=>tp(d,q[0],q[1])); if(Math.max(...cs.map(c=>c[0]))<0 || Math.min(...cs.map(c=>c[0]))>W || Math.max(...cs.map(c=>c[1]))<0 || Math.min(...cs.map(c=>c[1]))>H) return; }
    const dyn=isDyn(im);
    /* which part of the picture goes to the graphics card: the whole thing, or just this cell of a big sprite sheet */
    let rx=0, ry=0, rw=iw, rh=ih;
    if(iw>MAXT || ih>MAXT || (iw*ih>CELL_AREA && sw*sh<iw*ih*0.25)){ rx=Math.max(0,Math.floor(sx)); ry=Math.max(0,Math.floor(sy)); rw=Math.min(iw,Math.ceil(sx+sw))-rx; rh=Math.min(ih,Math.ceil(sy+sh))-ry; }
    /* pieces no bigger than the card allows */
    for(let py=ry; py<ry+rh; py+=MAXT) for(let px=rx; px<rx+rw; px+=MAXT){
      const pw=Math.min(MAXT,rx+rw-px), ph=Math.min(MAXT,ry+rh-py);
      const qx0=Math.max(sx,px), qy0=Math.max(sy,py), qx1=Math.min(sx+sw,px+pw), qy1=Math.min(sy+sh,py+ph); if(qx1<=qx0 || qy1<=qy0) continue;
      const e=region(im,px,py,pw,ph,dyn,iw,ih); if(!e) continue;
      const ddx=dx+(qx0-sx)*kx, ddy=dy+(qy0-sy)*ky, ddw=(qx1-qx0)*kx, ddh=(qy1-qy0)*ky;
      const m=mul(d,[ddw,0,0,ddh,ddx,ddy]);
      const u0=(qx0-px)/pw, v0=(qy0-py)/ph, u1=(qx1-px)/pw, v1=(qy1-py)/ph;
      const smp=!st.smooth?smpNear:e.mip?smpMip:smpLin;
      quadTex(e, smp, m, u0,v0,u1,v1, [0.5/pw,0.5/ph,1-0.5/pw,1-0.5/ph]); } }
  function newFrame(){ frameId++; if(PEND.length) chkPoll(); if(frameId%30===0){ evict(); rcTrim(false); } stats.tex=bytes; stats.rcBytes=rcBytes; }

  /* ---------- size: the screen's real pixels ---------- */
  function fit(){ const w=cv.clientWidth; if(!w) return; let k=w*(window.devicePixelRatio||1)/1920; const lite=(function(){ try{ return localStorage.getItem('sbLite')==='1'; }catch(e){ return false; } })(); k=Math.max(0.5,Math.min(lite?0.75:(phone?1:2),lite?k*0.7:k)); if(window.__XLITE) k=Math.max(0.4,Math.min(0.5,k*0.5)); else if(phone && window.__phK) k=Math.max(0.5,k*window.__phK);   /* phlag 2026-12-22: a choppy phone draws a little smaller (js/phone-ui.js) */   /* xlite 2026-12-18 */   /* litefix 2026-12-16 (DW jitter, Iris Xe laptop): Light graphics only capped at 1440 px wide, so in a laptop-sized window it drew the same pixels as full graphics. Now it also draws 30% smaller than the window. */   /* phonemem2 2026-12-13: phones max 1920x1080 */   /* smooth 2026-12-10: Light graphics */
    const Wn=Math.round(1920*k), Hn=Math.round(1080*k); if(cv.width && Math.abs(Wn-cv.width)<=cv.width*0.02) return;   /* ignore tiny size wobbles */
    S=Wn/1920; window.__cvS=S; cv.width=Wn; cv.height=Hn; W=Wn; H=Hn; if(!lost){ gl.viewport(0,0,W,H); gl.useProgram(prog); gl.uniform2f(U.vp,W,H); gl.uniform1f(U.vh,H); } }
  fit(); try{ new ResizeObserver(fit).observe(cv); }catch(e){} addEventListener('resize',fit); window.__cvFit=fit;
  if(phone) document.addEventListener('visibilitychange',()=>{ if(document.hidden) freeAll(); });   /* phones: give the memory back while the game is in the background */
  ctx.__free=freeAll; ctx.__bytes=()=>bytes;

  { const gc=cv.getContext.bind(cv); cv.getContext=function(t){ return t==='2d'?ctx:gc.apply(null,arguments); }; }   /* other code asking the batter screen for its 2D drawing gets this one */
  return ctx; }

window.__mkCvCtx=function(cv){ if(mode==='classic') return null;
  try{ const c=GL2D(cv, mode==='phone'); if(c){ window.__glctx=c; return c; } }catch(e){ console.warn('gpudraw: falling back to the old way',e); }
  window.__gfx.note='graphics card drawing not available here'; window.__gfx.mode='classic'; window.__gfx.name=NAMES.classic; return null; };

/* ---- the menu choice (Menu > Graphics) ---- */
function ui(){ const bar=document.querySelector('header .viewbar'); if(!bar){ setTimeout(ui,300); return; } if(document.getElementById('gfxWrap')) return;
  const lab=document.createElement('label'); lab.id='gfxWrap'; lab.title='How the batter screen is drawn. GPU uses the graphics card and draws at your screen\'s full sharpness. Classic is the old way. Phone / iPad uses the graphics card with less memory. Changing it reloads the game (your game is saved).';
  lab.appendChild(document.createTextNode('Batter screen drawing '));
  const sel=document.createElement('select'); sel.id='selGfx';
  const cur=window.__gfx.mode, autoName={gpu:'GPU',classic:'Classic',phone:'Phone / iPad'};
  for(const [v,t] of [['auto','Auto (best for this device'+(pick==='auto'?': '+autoName[cur]:'')+')'],['gpu',NAMES.gpu],['classic',NAMES.classic],['phone',NAMES.phone]]){ const o=document.createElement('option'); o.value=v; o.textContent=t; sel.appendChild(o); }
  sel.value=pick;
  sel.addEventListener('change',()=>{ try{ if(typeof saveGame==='function') saveGame(); localStorage.setItem(LSK,sel.value); }catch(e){} sel.blur(); location.reload(); });
  lab.appendChild(sel); bar.appendChild(lab); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ui); else ui();
})();

}catch(e){ console.error("[js/gl2d.js #30]",e); }
