/* ==== v518 script 36 ==== */
try{
window.__ldp&&__ldp(90)
}catch(e){ console.error("[js/record-autodef.js #36]",e); }
/* ==== v518 script 37: DW 2026-11-22: "Record batter" button. Records the batter view for 5 seconds, then plays it back slow or frame by frame  ==== */
try{

/* DW 2026-11-22: "Record batter" button. Records the batter view for 5 seconds, then plays it back slow or frame by frame
   so flashing, a changing face or arms can be seen. The recording stays on this page (nothing is saved or sent). */
(function(){
const SEC=5, FPS=30;
let busy=false;
function rec(btn){ const cv=document.getElementById('cv'); if(!cv||busy) return; busy=true; const frames=[]; const W=1152, H=Math.round(W*cv.height/cv.width);
  const t0=performance.now(); let last=-1, pend=0; btn.textContent='Recording… 5'; btn.classList.add('on');
  const step=()=>{ const t=performance.now()-t0; const n=Math.floor(t/(1000/FPS));
    if(n!==last && t<SEC*1000){ last=n; const c=document.createElement('canvas'); c.width=W; c.height=H; c.getContext('2d').drawImage(cv,0,0,W,H); pend++;
      c.toBlob(b=>{ pend--; if(b) frames.push({n,b}); },'image/jpeg',0.86); btn.textContent='Recording… '+Math.max(1,Math.ceil(SEC-t/1000)); }
    if(t<SEC*1000) requestAnimationFrame(step);
    else { const fin=()=>{ if(pend>0) return setTimeout(fin,50); frames.sort((a,b)=>a.n-b.n); busy=false; btn.textContent='Record batter'; btn.classList.remove('on'); viewer(frames); }; fin(); } };
  requestAnimationFrame(step); }
function viewer(frames){ if(!frames.length) return; const imgs=frames.map(f=>{ const im=new Image(); im.src=URL.createObjectURL(f.b); return im; });
  const ov=document.createElement('div'); ov.id='recView'; ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(5,8,12,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font:600 14px system-ui,sans-serif;color:#fff';
  ov.innerHTML=`<div style="position:relative;width:min(96vw,calc((100vh - 150px)*16/9));aspect-ratio:16/9;overflow:hidden;border:1px solid #445;border-radius:8px;background:#000;cursor:crosshair"><canvas id="recCv" style="width:100%;height:100%"></canvas></div>
   <input id="recSl" type="range" min="0" max="${imgs.length-1}" value="0" style="width:min(96vw,900px)">
   <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center" id="recBt"></div>
   <div style="font-weight:400;opacity:.75;font-size:12.5px">Click the picture to zoom in on a spot. Arrow keys step one frame. Esc closes.</div>`;
  document.body.appendChild(ov); const rc=ov.querySelector('#recCv'), sl=ov.querySelector('#recSl'), bt=ov.querySelector('#recBt');
  let i=0, play=false, speed=0.25, zoom=1, zx=0.5, zy=0.5, acc=0, lastT=0;
  const draw=()=>{ const im=imgs[i]; if(!im.complete){ im.onload=draw; return; } rc.width=im.naturalWidth; rc.height=im.naturalHeight; const g=rc.getContext('2d');
    const sw=rc.width/zoom, sh=rc.height/zoom, sx=Math.max(0,Math.min(rc.width-sw,zx*rc.width-sw/2)), sy=Math.max(0,Math.min(rc.height-sh,zy*rc.height-sh/2));
    g.imageSmoothingQuality='high'; g.drawImage(im,sx,sy,sw,sh,0,0,rc.width,rc.height); g.fillStyle='rgba(0,0,0,.6)'; g.fillRect(8,8,190,30); g.fillStyle='#ff4d5a'; g.font='bold 20px system-ui'; g.fillText('Frame '+(i+1)+' / '+imgs.length,16,30); sl.value=i; };
  const B=(t,f)=>{ const b=document.createElement('button'); b.type='button'; b.textContent=t; b.style.cssText='background:#25324a;color:#fff;border:1px solid #46597a;border-radius:6px;padding:6px 12px;font:600 13px system-ui;cursor:pointer'; b.onclick=e=>{ f(b); e.target.blur(); }; bt.appendChild(b); return b; };
  B('◀ Frame',()=>{ play=false; i=Math.max(0,i-1); draw(); }); const pb=B('Play',b=>{ play=!play; b.textContent=play?'Pause':'Play'; lastT=0; if(play) requestAnimationFrame(tick); }); B('Frame ▶',()=>{ play=false; pb.textContent='Play'; i=Math.min(imgs.length-1,i+1); draw(); });
  const sp=B('Speed: 1/4',b=>{ speed= speed===0.25?0.5:speed===0.5?1:speed===1?0.1:0.25; b.textContent='Speed: '+(speed===1?'normal':speed===0.5?'1/2':speed===0.25?'1/4':'1/10'); });
  const zb=B('Zoom: 1x',b=>{ zoom= zoom===1?2:zoom===2?3:zoom===3?4:1; b.textContent='Zoom: '+zoom+'x'; draw(); });
  B('Record again',()=>{ close(); const r=document.getElementById('btnRecBat'); if(r) setTimeout(()=>rec(r),300); }); B('Close',()=>close());
  function tick(t){ if(!play||!ov.isConnected) return; if(lastT){ acc+=(t-lastT)/1000*FPS*speed; while(acc>=1){ acc-=1; i=(i+1)%imgs.length; } draw(); } lastT=t; requestAnimationFrame(tick); }
  sl.oninput=()=>{ i=+sl.value; draw(); };
  rc.onclick=e=>{ const r=rc.getBoundingClientRect(); const fx=(e.clientX-r.left)/r.width, fy=(e.clientY-r.top)/r.height;
    if(zoom===1){ zx=fx; zy=fy; zoom=3; } else { const sw=1/zoom; const ox=Math.max(0,Math.min(1-sw,zx-sw/2)), oy=Math.max(0,Math.min(1-sw,zy-sw/2)); zx=ox+fx*sw; zy=oy+fy*sw; }
    zb.textContent='Zoom: '+zoom+'x'; draw(); };
  const key=e=>{ if(e.key==='Escape'){ close(); } else if(e.key==='ArrowRight'){ i=Math.min(imgs.length-1,i+1); draw(); } else if(e.key==='ArrowLeft'){ i=Math.max(0,i-1); draw(); } else if(e.key===' '){ pb.click(); } else return; e.preventDefault(); e.stopPropagation(); };
  window.addEventListener('keydown',key,true);
  function close(){ play=false; window.removeEventListener('keydown',key,true); imgs.forEach(im=>URL.revokeObjectURL(im.src)); ov.remove(); }
  draw(); }
function addBtn(){ if(document.getElementById('btnRecBat')) return true; const ref=document.getElementById('btnAutoPitch')||document.getElementById('annBtn'); if(!ref) return false;
  const b=document.createElement('button'); b.id='btnRecBat'; b.type='button'; b.textContent='Record batter'; b.title='Records the batter view for 5 seconds, then plays it back slow or frame by frame';
  b.onclick=e=>{ e.target.blur(); rec(b); }; ref.parentNode.insertBefore(b,ref.nextSibling); return true; }
const tryAdd=()=>{ if(!addBtn()) setTimeout(tryAdd,500); }; setTimeout(tryAdd,200);
window.__recBatter=()=>rec(document.getElementById('btnRecBat'));
})();


}catch(e){ console.error("[js/record-autodef.js #37]",e); }
/* ==== v518 script 38 ==== */
try{
window.__ldp&&__ldp(90)
}catch(e){ console.error("[js/record-autodef.js #38]",e); }
/* ==== v518 script 39: DW 2026-11-22: "Computer plays defense" switch (localStorage sbAutoDef, off by default) ==== */
try{
/* DW 2026-11-22: "Computer plays defense" switch (localStorage sbAutoDef, off by default) */
(function(){ let on=false; try{ on=localStorage.getItem('sbAutoDef')==='1'; }catch(e){} window.__autoDef=on;
  const mk=()=>{ const ab=document.getElementById('btnAutoPitch'); if(!ab){ setTimeout(mk,300); return; } if(document.getElementById('btnAutoDef')) return;
    const bt=document.createElement('button'); bt.id='btnAutoDef'; bt.type='button'; bt.className=ab.className; bt.title='The computer decides where the fielders throw. Turn it off to throw with W A D S X yourself';
    const set=v=>{ window.__autoDef=v; bt.textContent='Computer plays defense: '+(v?'on':'off'); bt.setAttribute('aria-pressed',v); try{ localStorage.setItem('sbAutoDef',v?'1':'0'); }catch(e){} };
    bt.onclick=e=>{ set(!window.__autoDef); e.target.blur(); }; set(on); ab.parentNode.insertBefore(bt,ab.nextSibling); };
  setTimeout(mk,0); })();
}catch(e){ console.error("[js/record-autodef.js #39]",e); }
