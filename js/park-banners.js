/* park banners 2026-12-28 (DW: "spruce up the banners around the parks ... use their logo and team colors to remake them", and dynamic banners for DW's Slowpitch 27,
   Softball Center on Facebook, SW48 on YouTube and USSSA Live on YouTube). signBan(g,x,y,w,h,name) draws one banner straight into a field's wall or sign picture, for any
   shape: the logo, the words and the stripes are laid out for the width it gets, so nothing is stretched. A field awaits signBansReady() first; if a picture or the font
   does not come in 6 seconds signBan gives false and the old plain sign is drawn. Pictures: logos/ban/<key>_v1.webp (a changed picture needs a new name). */
(function(){
const NM=/^the | (banner|sign)$/g;
/* logo, dark colour, main colour, stripe colour, second stripe, words, small words, word colour. o: solo = the logo is the name; hit = a hitter; on = yt / fb */
const T={
  'Dan Smith':      {logo:'ds', a:'#07112f', b:'#12286b', s:'#d3122e', s2:'#ffffff', t:'DAN SMITH'},
  'Resmondo':       {logo:'res', a:'#04101f', b:'#0b66c3', s:'#ff8a1f', s2:'#ffffff', t:'RESMONDO'},
  'Juno':           {logo:'juno', a:'#1d0c3d', b:'#4b2787', s:'#22b0a6', s2:'#ff6a2b', t:'JUNO ATHLETICS'},
  'Shore OL':       {logo:'shore', a:'#16090a', b:'#8f1220', s:'#efe3c4', s2:'#141414', t:'SHORE OUTDOOR LIVING', f:'#fff4d8'},
  'Creator Team':   {hit:'h_celestine', a:'#1a0b38', b:'#6a2bc4', s:'#ffc52e', s2:'#ff3d8b', t:'CREATOR TEAM'},
  'Greinert':       {logo:'greinert', a:'#05060d', b:'#2a0a16', s:'#e2263e', s2:'#ffffff', t:'GREINERT SPORTS', key:0, halo:'#000000'},
  'Dirty Vegas':    {logo:'dirtyvegas', a:'#1c0b38', b:'#6a35ad', s:'#ffffff', s2:'#c79bff', t:'DIRTY VEGAS'},
  'I-57':           {logo:'i57', a:'#000000', b:'#3a0508', s:'#e3151f', s2:'#ffffff', t:'I-57 ROOFING', key:0},
  'Westpoint':      {logo:'westpoint', a:'#3d0a10', b:'#b01a2c', s:'#9cc3ee', s2:'#0d0d0d', solo:1},
  'Prime Time':     {logo:'primetime', a:'#02040b', b:'#1449c4', s:'#2f7bff', s2:'#ffffff', t:'PRIME TIME'},
  'Worsham':        {logo:'worshams', a:'#0a1230', b:'#24479f', s:'#8db4f5', s2:'#ffffff', solo:1},
  'Anarchy':        {logo:'anarchy', a:'#000000', b:'#0b2b08', s:'#39e01f', s2:'#0d5c05', t:'ANARCHY', edge:'#39e01f', f:'#5dff3f'},
  'Bay Area Legends':{logo:'bayarea', a:'#0e161d', b:'#3d5364', s:'#d8a93e', s2:'#ffffff', t:'BAY AREA LEGENDS', f:'#ffe3a0'},
  'Be Happy':       {logo:'behappy', a:'#0a0a0a', b:'#a51d22', s:'#ffffff', s2:'#0a0a0a', solo:1, key:0},
  'Envy':           {logo:'envy', a:'#0c0a04', b:'#4a3a05', s:'#ffc426', s2:'#ffffff', solo:1},
  'Softball Canada':{logo:'softballcanada', a:'#0b0b0b', b:'#3a0a0c', s:'#e0202c', s2:'#ffffff', t:'SOFTBALL CANADA'},
  'Team Horizon':   {logo:'horizon', a:'#0b1a3f', b:'#1f3f86', s:'#a51f29', s2:'#ffffff', t:'HORIZON SANT\u00c9'},
  'Cardinals':      {logo:'cardinals', a:'#081733', b:'#a3121f', s:'#f4c21c', s2:'#ffffff', t:'EVOLUTION CARDINALS'},
  'Busdrivers':     {logo:'busdrivers', a:'#000000', b:'#4d3d02', s:'#f7c81e', s2:'#ffffff', solo:1},
  'Titans':         {logo:'titans', a:'#0c1845', b:'#2243a4', s:'#e02f3c', s2:'#ffffff', solo:1},
  'Canucks':        {logo:'canucks', a:'#191617', b:'#5b1019', s:'#e8344a', s2:'#ffffff', solo:1},
  'Slowpitch 27':   {hit:'h_harvey', ball:1, a:'#040b22', b:'#1550c8', s:'#d3122e', s2:'#ffd23f', t:'DW\u2019S SLOWPITCH|27', sub:'PLAY FREE AT DWSLOWPITCH.COM', hi:'#ffd23f'},
  'DW Slowpitch':   {ball:1, a:'#07183f', b:'#1a63e0', s:'#ffd23f', s2:'#ffffff', sh:'#04102e', t:'DWSLOWPITCH|.COM', sub:'PLAY THE HOME RUN DERBY FREE', hi:'#ffd23f'},
  'Home Run Derby': {hit:'h_radich', ball:1, a:'#2b0308', b:'#d01226', s:'#ffd23f', s2:'#ffffff', t:'HOME RUN|DERBY', sub:'9 PM ET NIGHTLY', long:'HR DERBY|9 PM ET', hi:'#ffd23f'},
  'Free Derby':     {hit:'h_harvey', ball:1, a:'#04122e', b:'#0f7fe8', s:'#ffd23f', s2:'#ffffff', sh:'#04102e', t:'PLAY THE HR DERBY|FREE', hi:'#ffd23f'},
  'Softball Center':{logo:'sbc', on:'fb', a:'#c3142a', b:'#0f0f12', s:'#d3122e', s2:'#ffffff', t:'ON FACEBOOK', c0:'#ffffff', c1:'#e3e6ec'},
  'SW48':           {logo:'sw48', on:'yt', a:'#0b1440', b:'#b0102a', s:'#8cc0f0', s2:'#ffffff', t:'ON YOUTUBE', long:'SW48 ON YOUTUBE', c0:'#16308c', c1:'#070d2e'},
  'USSSA Live':     {logo:'usl', on:'yt', a:'#0b1c55', b:'#1d3c94', s:'#d3122e', s2:'#ffffff', t:'ON YOUTUBE', c0:'#ffffff', c1:'#dfe5f2'}};
const IM={}; let font=null, okFont=false;
const load=k=>IM[k]?null:new Promise(r=>{ const im=new Image(); im.onload=()=>{ (im.decode?im.decode():Promise.resolve()).then(()=>{ IM[k]=im; r(); }).catch(r); }; im.onerror=()=>r(); im.src='logos/ban/'+k+'_v1.webp'; });
window.SIGN_BANS=T;
/* bancall 2026-12-29 (DW: "when you say it be more descriptive. Like the SW48 YouTube banner or the SoftballCenter Facebook Page banner. Or Swing Juno"): what Brodie says for
   "Hit the X banner!" and "Off the X sign!". The short names stay on the screen. A new row needs three clips (hit_the_.._banner, off_c_ / off_x_the_.._sign) and its keys in js/announcer-volume.js */
const SAY={'SW48':'SW48 YouTube','Softball Center':'SoftballCenter Facebook page','USSSA Live':'USSSA Live YouTube','Slowpitch 27':"DW's Slowpitch 27",'DW Slowpitch':'DW Slowpitch dot com',
  'Home Run Derby':'nightly 9 PM Home Run Derby','Official HR Derby':'nightly 9 PM Home Run Derby','Free Derby':'free Home Run Derby','Shore OL':'Shore Outdoor Living','I-57':'I-57 Roofing','Greinert':'Greinert Sports','Cardinals':'Evolution Cardinals'};
/* banonce 2026-12-30 (DW: "only say the banner once per round"): each banner or sign is named the first time it is hit in a round, after that only the rest of the call is said
   (the screen still names it). A derby makes a new list of hitters for every round and hit-off, so that list is the round; a regular game counts by half inning.
   live = the calls of the regular game (liveCall in field3d.js): in a derby they are not always spoken, so there they never use up the one time. */
let banRd=null, banSaid=new Set();
const banFirst=(k,live)=>{ let r='', db=false; try{ const D=window.__DB; db=!!(D&&D.on&&D.st); r=db?D.st.list:S.inning+'_'+S.half; }catch(e){}
  if(r!==banRd){ banRd=r; banSaid=new Set(); } if(banSaid.has(k)) return false; if(!(live&&db)) banSaid.add(k); return true; };
window.__banCall=(t,live)=>String(t||'').replace(/\bHit the scoreboard!/,'Off the scoreboard!').replace(/\b(Hit|Off) the ([^!.]+?) (banner|sign)!\s*/g,(m,v,n,b)=>!banFirst(SAY[n]||n,live)?'':(n==='Juno'?'Swing Juno!':SAY[n]?v+' the '+SAY[n]+' '+b+'!':m.trim())+' ').trim();
window.signBansReady=function(names){ const N=names||Object.keys(T).slice(0,15).concat(Object.keys(T).slice(21)), K=new Set(); N.forEach(n=>{ const q=T[n]; if(!q) return; if(q.logo) K.add(q.logo); if(q.hit) K.add(q.hit); if(q.ball) K.add('ball'); });
  if(!font){ try{ const f=new FontFace('ParkBan','url(logos/ban/anton.woff2)'); font=f.load().then(q=>{ document.fonts.add(q); okFont=true; }).catch(()=>{}); }catch(e){ font=Promise.resolve(); } }
  return Promise.race([Promise.all([font,...[...K].map(load)]), new Promise(r=>setTimeout(r,6000))]); };
const F=px=>`${px}px ParkBan, "Arial Narrow", Arial`;
const quad=(g,x,w,y,h,k,c)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(x+k*h,y); g.lineTo(x+w+k*h,y); g.lineTo(x+w,y+h); g.lineTo(x,y+h); g.closePath(); g.fill(); };
/* the logo in one flat colour, for the white edge round it and the big ghost behind the words */
const SIL={}; function sil(k,c){ const id=k+c; if(SIL[id]) return SIL[id]; const im=IM[k], n=Math.min(1,300/Math.max(im.naturalWidth,im.naturalHeight)), q=document.createElement('canvas'); q.width=Math.round(im.naturalWidth*n); q.height=Math.round(im.naturalHeight*n); const z=q.getContext('2d'); z.drawImage(im,0,0,q.width,q.height); z.globalCompositeOperation='source-in'; z.fillStyle=c; z.fillRect(0,0,q.width,q.height); return SIL[id]=q; }
function logo(g,k,cx,cy,mw,mh,edge,halo){ const im=IM[k]; if(!im) return 0; const ar=im.naturalWidth/im.naturalHeight; let h=mh, w=h*ar; if(w>mw){ w=mw; h=w/ar; } const x=cx-w/2, y=cy-h/2;
  if(halo){ const r=Math.max(w,h)*0.62, gr=g.createRadialGradient(cx,cy,0,cx,cy,r); gr.addColorStop(0,halo); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(cx-r,cy-r,r*2,r*2); }
  if(edge){ const e=mh*0.028, s=sil(k,edge), d=sil(k,'#000000'); g.save(); g.globalAlpha=0.35; g.drawImage(d,x+e*1.6,y+e*2.2,w,h); g.restore(); for(let i=0;i<16;i++){ const a=i*Math.PI/8; g.drawImage(s,x+Math.cos(a)*e,y+Math.sin(a)*e,w,h); } }
  g.drawImage(im,x,y,w,h); return w; }
/* words: leaning, a dark edge and a coloured block shadow; "A|B" = B in the highlight colour. One or two lines, whichever is bigger */
function words(g,s,x,y,w,h,col,shade,hi,mx){ const parts=s.split('|'), all=parts.join(/^[.]/.test(parts[1]||'')?'':' '), hot=parts[1]||'', K=0.13; let L=[all]; g.font=F(100); const mw=t=>g.measureText(t).width+14;
  const size=q=>Math.min(h/(q.length*0.98+0.06), 100*(w-h*0.12)/Math.max(...q.map(mw)));
  const W=all.split(' '); for(let i=1;i<W.length;i++){ const q=[W.slice(0,i).join(' '),W.slice(i).join(' ')]; if(size(q)>size(L)*(L.length<2?1.12:0.999) && (L.length<2 || size(q)>size(L)*1.02 || Math.max(...q.map(mw))<Math.max(...L.map(mw)))) L=q; }
  if(mx>2 && W.length>2) for(let i=1;i<W.length-1;i++) for(let j=i+1;j<W.length;j++){ const q=[W.slice(0,i).join(' '),W.slice(i,j).join(' '),W.slice(j).join(' ')]; if(size(q)>size(L)*1.05) L=q; }
  const f=size(L), lh=f*0.98, y0=y+(h-lh*L.length)/2; g.save(); g.font=F(f); g.textAlign='left'; g.textBaseline='alphabetic'; g.lineJoin='round';
  L.forEach((t,i)=>{ const tw=g.measureText(t).width, bx=x+(w-tw)/2, by=y0+lh*i+f*0.925; const put=(fn,dx,dy)=>{ g.save(); g.transform(1,0,-K,1,bx+dx+f*0.05,by+dy); fn(); g.restore(); };
    g.strokeStyle=shade; g.fillStyle=shade; g.lineWidth=f*0.10; for(let d=4;d>0;d--) put(()=>{ g.strokeText(t,0,0); },f*0.018*d,f*0.018*d);
    g.strokeStyle='#05070d'; g.lineWidth=f*0.07; put(()=>g.strokeText(t,0,0),0,0);
    put(()=>{ const j=hot?t.lastIndexOf(hot):-1; g.fillStyle=col; if(j>=0){ const a=t.slice(0,j); g.fillText(a,0,0); g.fillStyle=hi||col; g.fillText(hot,g.measureText(a).width,0); } else g.fillText(t,0,0); },0,0); });
  g.restore(); return f*L.length; }
/* the YouTube and Facebook marks */
function mark(g,on,cx,cy,s){ g.save(); g.shadowColor='rgba(0,0,0,.45)'; g.shadowBlur=s*0.12; if(on==='yt'){ const w=s*1.36,h=s*0.95; g.fillStyle='#ff0000'; g.beginPath(); g.roundRect(cx-w/2,cy-h/2,w,h,h*0.24); g.fill(); g.shadowBlur=0; g.lineWidth=s*0.05; g.strokeStyle='#fff'; g.stroke(); g.fillStyle='#fff'; g.beginPath(); g.moveTo(cx-h*0.18,cy-h*0.27); g.lineTo(cx+h*0.3,cy); g.lineTo(cx-h*0.18,cy+h*0.27); g.closePath(); g.fill(); g.restore(); return w; }
  g.fillStyle='#1877f2'; g.beginPath(); g.arc(cx,cy,s/2,0,7); g.fill(); g.shadowBlur=0; g.lineWidth=s*0.05; g.strokeStyle='#fff'; g.stroke(); g.save(); g.beginPath(); g.arc(cx,cy,s*0.475,0,7); g.clip(); g.fillStyle='#fff'; const u=s/24, X=cx-s/2, Y=cy-s/2;
  g.beginPath(); g.moveTo(X+10.1*u,Y+24*u); g.lineTo(X+10.1*u,Y+15.6*u); g.lineTo(X+7.1*u,Y+15.6*u); g.lineTo(X+7.1*u,Y+12.1*u); g.lineTo(X+10.1*u,Y+12.1*u); g.lineTo(X+10.1*u,Y+9.4*u); g.bezierCurveTo(X+10.1*u,Y+6.4*u,X+11.9*u,Y+4.7*u,X+14.7*u,Y+4.7*u); g.bezierCurveTo(X+16*u,Y+4.7*u,X+17.3*u,Y+4.95*u,X+17.3*u,Y+4.95*u); g.lineTo(X+17.3*u,Y+7.9*u); g.lineTo(X+15.8*u,Y+7.9*u); g.bezierCurveTo(X+14.3*u,Y+7.9*u,X+13.9*u,Y+8.85*u,X+13.9*u,Y+9.8*u); g.lineTo(X+13.9*u,Y+12.1*u); g.lineTo(X+17.2*u,Y+12.1*u); g.lineTo(X+16.7*u,Y+15.6*u); g.lineTo(X+13.9*u,Y+15.6*u); g.lineTo(X+13.9*u,Y+24*u); g.closePath(); g.fill(); g.restore(); g.restore(); return s; }
/* the ball with a tail of fire, flying up and to the right */
function fire(g,cx,cy,r){ const im=IM.ball; if(!im) return; g.save(); g.translate(cx,cy); g.rotate(-0.42); for(const [k,c,l] of [[1.05,'rgba(255,60,10,.55)',7.5],[0.85,'rgba(255,140,20,.8)',5.6],[0.55,'rgba(255,225,110,.95)',3.8]]){ const gr=g.createLinearGradient(0,0,-r*l,0); gr.addColorStop(0,c); gr.addColorStop(1,'rgba(255,60,0,0)'); g.fillStyle=gr; g.beginPath(); g.moveTo(0,-r*k); g.quadraticCurveTo(-r*l*0.4,-r*k*1.05,-r*l,-r*0.15); g.quadraticCurveTo(-r*l*0.5,r*0.1,-r*l*0.86,r*0.5); g.quadraticCurveTo(-r*l*0.35,r*k*0.8,0,r*k); g.closePath(); g.fill(); } g.drawImage(im,-r,-r,r*2,r*2); g.restore(); }
function back(g,w,h,q,ar){ let gr=g.createLinearGradient(0,0,w,h*0.6); gr.addColorStop(0,q.a); gr.addColorStop(0.55,q.b); gr.addColorStop(1,q.a); g.fillStyle=gr; g.fillRect(0,0,w,h);
  g.save(); g.globalAlpha=0.16; for(let x=-h;x<w+h;x+=h*0.34) quad(g,x,h*0.12,0,h,0.55,x%2?'#ffffff':'#000000'); g.restore();   /* speed lines */
  gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'rgba(255,255,255,.16)'); gr.addColorStop(0.45,'rgba(255,255,255,0)'); gr.addColorStop(1,'rgba(0,0,0,.38)'); g.fillStyle=gr; g.fillRect(0,0,w,h); }
function rays(g,cx,cy,r,c,al){ g.save(); g.globalAlpha=al; g.fillStyle=c; for(let i=0;i<18;i++){ const a=i*Math.PI/9; g.beginPath(); g.moveTo(cx,cy); g.arc(cx,cy,r,a,a+Math.PI/18); g.closePath(); g.fill(); } g.restore(); }
function rim(g,w,h,q){ const b=h*0.055; g.fillStyle=q.s; g.fillRect(0,0,w,b); g.fillRect(0,h-b,w,b); g.fillRect(0,0,b,h); g.fillRect(w-b,0,b,h); g.strokeStyle='rgba(0,0,0,.55)'; g.lineWidth=Math.max(1,h*0.016); g.strokeRect(b,b,w-b*2,h-b*2); }
function sub(g,t,x,y,w,h,q){ g.font=F(h*0.8); { const n=Math.min(w,g.measureText(t).width+h*2.4); x+=(w-n)/2; w=n; } quad(g,x,w-h*0.3,y,h,0.3,q.s2==='#ffffff'?'#ffffff':q.s2); g.save(); g.textAlign='center'; g.textBaseline='alphabetic'; let f=h*0.80; g.font=F(f); const m=g.measureText(t).width; if(m>w-h*1.1) f*=(w-h*1.1)/m; g.font=F(f); g.fillStyle='#0a0d18'; g.fillText(t,x+w/2,y+h/2+f*0.40); g.restore(); }
window.signBan=function(g,x,y,w,h,name){ const n=String(name||'').replace(NM,''), q=T[n==='Official HR Derby'?'Home Run Derby':n]; if(!q || !okFont || !(w>8&&h>4) || (q.logo&&!IM[q.logo]) || (q.hit&&!IM[q.hit]) || (q.ball&&!IM.ball)) return false;
  const ar=w/h, m=h*0.085, ih=h-m*2, white=q.key===0?null:q.edge||'#ffffff'; g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.translate(x,y); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; back(g,w,h,q,ar);
  if(q.on){   /* logo on its own panel | mark + ON YOUTUBE / ON FACEBOOK */
    const im=IM[q.logo], la=im.naturalWidth/im.naturalHeight;
    if(ar<2.3){ const ph=h*0.60; const gr=g.createLinearGradient(0,0,0,ph); gr.addColorStop(0,q.c0); gr.addColorStop(1,q.c1); g.fillStyle=gr; g.beginPath(); g.moveTo(0,0); g.lineTo(w,0); g.lineTo(w,ph-h*0.04); g.lineTo(0,ph+h*0.04); g.closePath(); g.fill(); g.strokeStyle=q.s; g.lineWidth=h*0.03; g.beginPath(); g.moveTo(0,ph+h*0.04); g.lineTo(w,ph-h*0.04); g.stroke();
      logo(g,q.logo,w/2,h*0.33,w*0.86,h*0.50,la<2?'#ffffff':null); const s=h*0.24, mw=q.on==='yt'?s*1.36:s; mark(g,q.on,m*1.4+mw/2,h*0.79,s); words(g,q.t,m*1.4+mw+h*0.04,h*0.63,w-m*2.4-mw-h*0.04,h*0.30,'#ffffff',q.s); }
    else { const lw=Math.min(ih*0.94*la,w*(ar<3.4?(la>2?0.50:0.42):la>3?0.44:0.42)), pw=lw+h*0.24, k=0.3; const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,q.c0); gr.addColorStop(1,q.c1); quad(g,pw+h*0.05,h*0.10,0,h,k,q.s); quad(g,pw+h*0.21,h*0.05,0,h,k,q.s2); quad(g,-h,pw+h,0,h,k,gr);
      logo(g,q.logo,m+lw/2+h*0.07,h/2,lw,ih*0.94,q.on==='yt'&&la<2?'#ffffff':null); const x0=pw+h*0.42, tall=(w-x0)<h*2.7, s=tall?h*0.40:Math.min(h*0.54,(w-x0)*0.24), mw=q.on==='yt'?s*1.36:s; if(tall){ const rx=x0-h*0.08, rw=w-m*1.5-rx; mark(g,q.on,rx+rw/2+h*0.04,h*0.31,s); words(g,q.t,rx,h*0.52,rw,h*0.38,'#ffffff',q.s); } else { mark(g,q.on,x0+mw/2,h/2,s); words(g,q.long&&w-x0-mw>h*3.6?q.long:q.t,x0+mw+h*0.07,m*1.2,w-m*1.6-x0-mw-h*0.07,h-m*2.4,'#ffffff',q.s); } }
    rim(g,w,h,q); g.restore(); return true; }
  if((q.hit||q.ball) && ar<1.35){   /* a tall sign: the words on top, the hitter under them */
    const im=q.hit&&IM[q.hit]; rays(g,w/2,h*0.7,h,q.s,0.25); if(im){ const hh=h*0.56, hw=hh*im.naturalWidth/im.naturalHeight, S=sil(q.hit,'#ffffff'), e=h*0.01; for(let i=0;i<12;i++) g.drawImage(S,w/2-hw/2+Math.cos(i*0.5236)*e,h-hh+Math.sin(i*0.5236)*e,hw,hh); g.drawImage(im,w/2-hw/2,h-hh,hw,hh); }
    words(g,q.t,m*0.9,m*0.9,w-m*1.8,h*(im?0.40:0.70),'#ffffff','#05070d',q.hi,3); rim(g,w,h,q); g.restore(); return true; }
  if(q.hit||q.ball){ const im=q.hit&&IM[q.hit], hh=im?h*(ar<2.3?0.80:0.93):0, hw=im?hh*im.naturalWidth/im.naturalHeight:0, wide=ar>=2.3;
    if(im&&wide){ rays(g,hw*0.62,h*0.5,h*1.1,q.s,0.28); quad(g,hw*0.98,h*0.09,0,h,0.3,q.s); quad(g,hw*0.98+h*0.13,h*0.045,0,h,0.3,q.s2); }
    if(q.ball&&ar>4) fire(g,w-h*0.34,h*0.30,h*0.19);
    if(im&&!wide){ rays(g,w*0.5,h*0.45,h*1.4,q.s,0.22); g.save(); g.globalAlpha=0.98; g.drawImage(im,w-hw-m*0.6,h-hh,hw,hh); g.restore(); }
    if(im&&wide){ const s=sil(q.hit,'#ffffff'), e=h*0.014, X=m*0.9, Y=h-hh; for(let i=0;i<12;i++){ const a=i*Math.PI/6; g.drawImage(s,X+Math.cos(a)*e,Y+Math.sin(a)*e,hw,hh); } g.drawImage(im,X,Y,hw,hh); }
    const x0=wide?(im?hw+h*0.30:h*0.18):m*1.5, x1=wide?(q.ball&&ar>4?w-h*0.66:w-h*0.16):(im?w-hw*0.88:w-m*1.5), sh=q.sub&&ar<5?h*0.22:0, big=q.sub&&ar>=5, th=h-m*2.6-sh;
    words(g,big&&q.long||q.t,x0,m*1.2,x1-x0,th,'#ffffff',q.sh||(q.s==='#ffd23f'?'#4a020c':q.s),q.hi); if(sh) sub(g,q.sub,wide?x0:m*1.6,h-m*1.5-sh*0.96,(wide?x1-x0:w-m*3.2),sh*0.96,q);
    rim(g,w,h,q); g.restore(); return true; }
  const im=IM[q.logo], la=im.naturalWidth/im.naturalHeight, solo=q.solo||ar<2.15+Math.max(0,la-1)*1.8;
  if(solo){ rays(g,w/2,h/2,w,q.s,0.20); if(ar>2.6){ const lw=Math.min(ih*la,w*0.6); for(const s of [-1,1]) for(const [d,k,c] of [[0.20,0.10,q.s],[0.36,0.055,q.s2],[0.47,0.03,q.s]]){ const X=w/2+s*(lw/2+h*(d+0.12))-h*0.15-(s<0?h*k:0); quad(g,X,h*k,0,h,0.3,c); }
      if(ar>4.4){ const room=(w-lw)/2-h*0.95; for(const s of [-1,1]) if(room>h*0.7) logo(g,q.logo,w/2+s*(w/2-room/2-h*0.12),h/2,room*0.86,ih*0.66,white); } }
    logo(g,q.logo,w/2,h/2,w*0.88,ih*0.95,white,'rgba(255,255,255,.22)'); rim(g,w,h,q); g.restore(); return true; }
  const lw=Math.min(ih*0.96*la,w*0.42), pw=lw+h*0.26, two=ar>7.2;
  rays(g,lw/2+m+h*0.06,h/2,h*0.95,q.s,0.26);
  { const S=sil(q.logo,'#ffffff'), gh=h*1.7, gw=gh*la; g.save(); g.globalAlpha=0.09; g.translate(w-(two?lw+h:0)-gw*0.30,h*0.5); g.rotate(-0.14); g.drawImage(S,-gw/2,-gh/2,gw,gh); g.restore(); }
  quad(g,pw,h*0.10,0,h,0.3,q.s); quad(g,pw+h*0.145,h*0.05,0,h,0.3,q.s2);
  logo(g,q.logo,m+lw/2+h*0.05,h/2,lw,ih*0.96,white,white?null:'rgba(255,255,255,.18)');
  if(two){ quad(g,w-pw-h*0.40,h*0.10,0,h,0.3,q.s); quad(g,w-pw-h*0.48,h*0.05,0,h,0.3,q.s2); logo(g,q.logo,w-m-lw/2-h*0.05,h/2,lw,ih*0.96,white,white?null:'rgba(255,255,255,.18)'); }
  const x0=pw+h*0.42; words(g,q.t,x0,m*1.5,(two?w-pw-h*0.52:w-m*2)-x0,h-m*3,q.f||'#ffffff',q.s==='#ffffff'?q.s2:q.s==='#efe3c4'?'#5d0a14':q.s,q.hi);
  rim(g,w,h,q); g.restore(); return true; };
})();
