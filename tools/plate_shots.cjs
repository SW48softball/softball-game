// plate_shots.cjs (atplate 2026-12-23): makes lobby/plate/<park>.webp, the picture behind the hitter in Build / Change My Hitter:
// the game's own batter screen at that field with nobody on it. Run it for a new or changed field (about a minute each):
//   python3 -m http.server 8765      (in the repo root), then
//   NODE_PATH=$(npm root -g) node tools/plate_shots.cjs <park> [<park> ...]      writes /tmp/plate_<park>.png (2560 x 1440)
//   python3 -c "from PIL import Image; Image.open('/tmp/plate_X.png').convert('RGB').save('lobby/plate/X.webp',quality=78)"
// A picture that is made again needs a new V in lobby/myhitter.js (and its ?v= in lobby/index.html). It also prints where the game stands the hitter
// (feet, k = size, L = shadows; HAND=L for a lefty): the same numbers as SPOT, GK and SH in lobby/myhitter.js.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ for(const park of process.argv.slice(2)){ const t0=Date.now(); let b; try{
  b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const pg=await b.newPage({viewport:{width:1920,height:1220},deviceScaleFactor:1.3334});
  pg.on('pageerror',e=>console.log('ERR',String(e).slice(0,140)));
  const R=require('path').join(__dirname,'..','js')+'/', sw=(f,a,b2)=>pg.route('**/js/'+f+'*',r=>{ const t=fs.readFileSync(R+f,'utf8'); if(!t.includes(a)) console.log('NO ANCHOR',f); r.fulfill({contentType:'text/javascript',body:t.replace(a,b2)}); });
  await sw('batter-screen.js','const W=Math.round(1920*k), H=Math.round(1080*k); if(','k=4/3; const W=Math.round(1920*k), H=Math.round(1080*k); if('); await sw('field3d.js','function lScreen(on){','function lScreen(on){ return;');
  await pg.goto('http://localhost:8765/manifest.json');
  await pg.evaluate(([p,h])=>{ const L={sbGameType:'derby',sbDerbyPlayers:JSON.stringify(['MY HITTER']),sbDerbyCut2:'0',sbDerbyCutF:'0',sbGpuPopOff:'1',sbDbN:'10',sbPark:p,sbPracPure:'1',sbMyHitter:JSON.stringify({hand:h})}; for(const k in L) localStorage.setItem(k,L[k]); },[park,process.env.HAND||'R']);
  await pg.goto(`http://localhost:8765/index.html?home=0&mp=1&dbn=10&owner=sw48&evname=Hit%20Now&park=${park}&gfx=classic`,{waitUntil:'load',timeout:180000});
  await pg.waitForFunction(()=>{ try{ return PB.ok; }catch(e){ return false; } },null,{timeout:240000});
  await pg.waitForTimeout(5000);
  const r=await pg.evaluate(async()=>{ if(typeof FLAG_STILL==="undefined") window.FLAG_STILL=null; const info={}; const no=()=>{}; const cv=document.getElementById('cv');
    drawB4_0=()=>{ const m=ctx.getTransform(), F=B2FEET(), p=(x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]; info.hand=HITTER.hand; info.feet=p(F.x,F.y); const u=p(F.x,F.y-100); info.k=Math.hypot(u[0]-info.feet[0],u[1]-info.feet[1])/100; info.a=Math.atan2(u[0]-info.feet[0],info.feet[1]-u[1]);
      info.L=LIGHTS.map(L=>{ const f=project(BATTER_FEET.X,0,BATTER_FEET.Z), g=project(BATTER_FEET.X+2*L.sx,0,BATTER_FEET.Z+2*L.sz); return [L.a,(g.x-f.x)/2/f.s,(g.y-f.y)/2/f.s]; }); info.view=viewCur; };
    nightShadows=no; drawShadow=no; drawBlend=no; drawBall=no; drawBallShadow=no; placeFielders=no; window.__drawLS=null; SHOW_ZONE=false; S.landingSpots=[]; ball=null;
    const ff=window.__flagFeed; info.flag=!!ff; if(ff&&typeof FLAG_STILL!=='undefined'&&!FLAG_STILL){ const c=document.createElement('canvas'); c.width=ff.canvas.width; c.height=ff.canvas.height; 
       for(let i=0;i<40;i++){ await new Promise(r=>requestAnimationFrame(r)); const g=c.getContext('2d'); g.clearRect(0,0,c.width,c.height); g.drawImage(ff.canvas,0,0); const d=g.getImageData(0,0,c.width,c.height).data; let n=0; for(let j=3;j<d.length;j+=4) if(d[j]) n++; if(n>50){ info.flagPx=n; break; } }
       FLAG_STILL={c, x:ff.x*1920/ff.W, y:ff.y*1080/ff.H, w:ff.w*1920/ff.W, h:ff.h*1080/ff.H}; }
    for(let i=0;i<4;i++) await new Promise(r=>requestAnimationFrame(r)); info.cw=cv.width; info.ch=cv.height;
    return {info,url:cv.toDataURL('image/png')}; });
  fs.writeFileSync('/tmp/plate_'+park+'.png',Buffer.from(r.url.split(',')[1],'base64'));  console.log(park,((Date.now()-t0)/1000|0)+'s',JSON.stringify(r.info));
 }catch(e){ console.log('FAIL',park,String(e).slice(0,300)); } if(b) await b.close(); } })();
