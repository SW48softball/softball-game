#!/usr/bin/env python3
"""lazy2 2026-12-14 (DW: load only what's needed): video-board photos load per player (players/photos/<slug>.js, made from
players/photos.js by tools/photos_split.py via ship.py) when that player comes up or is next, instead of the whole 2.6 MB
players/photos.js at start. Same rules as before: a built-in photo wins over the file's main photo; extras rotate."""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..')); from patchlib import Game
G=Game('.')
if G.has('lazy2 2026-12-14'): print('already patched'); sys.exit(0)
G.rep("""(function(){ const s=document.createElement('script'); s.src=(window.__PARKS_BASE||'')+'players/photos.js'+window.__AV('players/photos.js'); s.async=true;
  s.onload=()=>{ try{ const X=window.__PHOTOS_X||{}; for(const k in X) if(!PHOTOS_BUILTIN[k]) PHOTOS_BUILTIN[k]=X[k]; try{ lastCardName=null; sendCard(); }catch(e){} }catch(e){ console.warn('photosx',e); } };
  document.head.appendChild(s); })();""",
"""/* lazy2 2026-12-14: one small file per player, loaded when he comes up (window.__photoNeed), not all 2.6 MB at start */
(function(){ const asked={};
  window.__photoGot=function(name,main,xs){ try{ if(main && !PHOTOS_BUILTIN[name]) PHOTOS_BUILTIN[name]=main; if(xs && xs.length) (window.__PHOTOS_XX=window.__PHOTOS_XX||{})[name]=xs; try{ lastCardName=null; sendCard(); }catch(e){} }catch(e){ console.warn('photos',e); } };
  window.__photoNeed=function(name){ try{ const I=window.__PHOTO_IDX||{}, slug=I[name]; if(!slug || asked[name]) return; asked[name]=1; const p='players/photos/'+slug+'.js';
    const s=document.createElement('script'); s.src=(window.__PARKS_BASE||'')+p+window.__AV(p); s.async=true; s.onerror=()=>console.warn('board photo missing: '+p); document.head.appendChild(s); }catch(e){} };
})();""")
G.rep("function photoFor(name){ try{","function photoFor(name){ try{ if(window.__photoNeed) window.__photoNeed(name); }catch(e){} /* lazy2 2026-12-14 */ try{")
G.rep("    if(N.includes('Greg Connell') && window.__ldGreg) window.__ldGreg();","    try{ if(window.__photoNeed) N.forEach(n=>{ if(n) window.__photoNeed(n); }); }catch(e){}   /* lazy2 2026-12-14: next hitter's board photos */\n    if(N.includes('Greg Connell') && window.__ldGreg) window.__ldGreg();")
G.save()
