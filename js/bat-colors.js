/* ==== v518 script 65 (top-level names, not wrapped) ==== */
/* DW 2026-11-30: bat colours */
const BAT_COLORS={'As filmed':null,'Black':[22,22,26],'Silver':[188,194,202],'White':[245,245,245],'Red':[205,22,32],'Royal blue':[32,64,205],'Navy':[22,34,90],'Light blue':[95,175,238],'Green':[22,140,60],'Lime':[155,232,40],'Orange':[247,122,22],'Yellow':[252,218,32],'Gold':[208,168,62],'Pink':[242,92,172],'Purple':[112,52,172],'Natural wood':[208,162,108]};
window.RW_BAT_KEYS=[];   /* DW 2026-12-28: Greg Connell swings his real Easton Hype Fire now, so no colour mask any more */
let BATCOL={}; try{ BATCOL=JSON.parse(localStorage.getItem('sbBatColors')||'{}')||{}; }catch(e){}
/* dawebats 2026-12-22 (DW): Austyn Dawe comes up with a different Anarchy bat each time, every other one showing the SHOCK side, then the DAWE side.
   Yellow (SHOCK) is in his swing sheet; the others are thin bat-only layers (players/rw_dawe_<colour>_bat.js) laid on top once, when his pictures load. */
const RW_BAT_ROT={dawe:['','orange','blue','red','green','purple'], djohnson:['','black'], magnum:['','black']};   /* DW 2026-12-29: Jason Magnum takes turns, cream Vanilla Gorilla then black Twisted Mistress */
const RW_BAT_RND={djohnson:1};   /* DW 2026-12-25: David Johnson comes up with one of his two Anarchy Grinch bats (white, black) at random */
const rwRotPick={};   /* this turn's bat: kept if his pictures have to load again before his turn is over */
function rwRotBat(k){ let n=0; if(rwRotPick[k]!=null) n=rwRotPick[k]; else if(RW_BAT_RND[k]) n=Math.floor(Math.random()*RW_BAT_ROT[k].length); else try{ n=(+localStorage.getItem('sbBatRot_'+k)||0)%RW_BAT_ROT[k].length; localStorage.setItem('sbBatRot_'+k,String((n+1)%RW_BAT_ROT[k].length)); }catch(e){} rwRotPick[k]=n; const c=RW_BAT_ROT[k][n]; window.__RW[k].batNow=c||(k==='dawe'?'yellow':k==='magnum'?'cream':'white'); if(!c) return Promise.resolve(null);
  const id=k+'_'+c, dec=()=>{ const im=new Image(); im.src=window.__RWBAT[id]; return im.decode().then(()=>{ im.__lay=1; return im; }); };
  if(window.__RWBAT && window.__RWBAT[id]) return dec().catch(()=>null);
  return new Promise(res=>{ const sc=document.createElement('script'), f='players/rw_'+id+'_bat.js', bp=window.__PH?window.__PH(f):f; sc.src=(window.__PARKS_BASE||'')+bp+window.__AV(bp); const t=setTimeout(()=>res(null),8000);   /* slow or missing: his yellow bat */
    sc.onload=()=>{ clearTimeout(t); dec().then(res,()=>res(null)); }; sc.onerror=()=>{ clearTimeout(t); res(null); }; document.head.appendChild(sc); }); }
/* his turn is over: the next time his pictures load, he has the next bat (never swapped while he is batting) */
{ let last=null; __every(()=>{ try{ const now=HITTER.sheet; if(last!==now && RW_BAT_ROT[last]){ delete rwRotPick[last]; const R=window.__RW[last]; if(R&&R.img){ R.tok=(R.tok||0)+1; R.img=null; R.ld=0; const L=window.__RWLIVE||[], j=L.indexOf(last); if(j>=0) L.splice(j,1); } } last=now; }catch(e){} },500); }
function rwBatMask(k){ if(RW_BAT_ROT[k]) return rwRotBat(k); const R=window.__RW[k], col=R&&BAT_COLORS[BATCOL[R.name]]; if(!col || !window.RW_BAT_KEYS.includes(k)) return Promise.resolve(null);
  const dec=()=>{ const im=new Image(); im.src=window.__RWBAT[k]; return (im.decode?im.decode():new Promise(r=>im.onload=r)).then(()=>im); };
  if(window.__RWBAT && window.__RWBAT[k]) return dec().catch(()=>null);
  return new Promise(res=>{ const sc=document.createElement('script'); const bp=window.__PH?window.__PH('players/rw_'+k+'_bat.js'):'players/rw_'+k+'_bat.js'; sc.src=(window.__PARKS_BASE||'')+bp+window.__AV(bp);   /* phonever */ sc.onload=()=>dec().then(res,()=>res(null)); sc.onerror=()=>res(null); document.head.appendChild(sc); }); }
function batTint(src,mk,rgb){ if(mk.__lay){ if(Math.abs(mk.width-src.width)>2 || Math.abs(mk.height-src.height)>2){ console.warn('bat layer does not fit its swing sheet'); return src; }   /* 2026-12-29 (DW, Lazer Dave with two bats): a layer made for an older sheet is left out, he keeps the bat in his pictures */ const o=document.createElement('canvas'); o.width=src.width; o.height=src.height; const g=o.getContext('2d'); g.drawImage(src,0,0); g.drawImage(mk,0,0,o.width,o.height); o.src=(src.src||'rw')+':bat'; return o; }   /* dawebats */ const W=src.width, H=src.height, L=document.createElement('canvas'); L.width=W; L.height=H; const g=L.getContext('2d'); g.drawImage(mk,0,0,W,H); g.globalCompositeOperation='source-in'; g.fillStyle='rgb('+rgb.join(',')+')'; g.fillRect(0,0,W,H);
  const o=document.createElement('canvas'); o.width=W; o.height=H; const h=o.getContext('2d'); h.drawImage(src,0,0);
  h.globalCompositeOperation='color'; h.drawImage(L,0,0);   /* his bat's own light and shade, in the new colour */
  const lum=0.3*rgb[0]+0.59*rgb[1]+0.11*rgb[2];
  if(lum<70){ h.globalCompositeOperation='multiply'; h.globalAlpha=0.8; h.drawImage(L,0,0); }
  else if(lum>215){ h.globalCompositeOperation='screen'; h.globalAlpha=0.55; h.drawImage(L,0,0); }
  h.globalAlpha=1; h.globalCompositeOperation='source-over'; L.width=L.height=0; o.src=(src.src||'rw')+':bat'; return o; }
window.setBatColor=function(name,col){ if(!col||col==='As filmed') delete BATCOL[name]; else BATCOL[name]=col; try{ localStorage.setItem('sbBatColors',JSON.stringify(BATCOL)); }catch(e){}
  const k=rwKey(name), R=k&&window.__RW[k]; if(!R) return; R.tok=(R.tok||0)+1; R.img=null; R.ld=0; const Lv=window.__RWLIVE||[]; const j=Lv.indexOf(k); if(j>=0) Lv.splice(j,1); rwLoad(k); };

