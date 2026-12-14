#!/usr/bin/env python3
"""lazy3 2026-12-14 (DW: load only what's needed): the three generic batter sheets (batterA/B/4, 5.4 MB, plus about 2 s
of recolouring at start) moved to media/generic-batters.js. Every HR Derby / Hit Now hitter has his own Runway swing, so in
the derby they are never loaded (blank stand-ins); every other mode loads them first, exactly as before."""
import sys,os,re; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..')); from patchlib import Game
G=Game('.')
if G.has('lazy3 2026-12-14'): print('already patched'); sys.exit(0)
# 1) media split
src=open('media/batter-screen.js',encoding='utf-8').read(); keep=[]; moved=[]
for line in src.split('\n'):
    if re.match(r'__MEDIA\["batter-screen_31_[123]"\]=',line): moved.append(line)
    else: keep.append(line)
assert len(moved)==3, len(moved)
open('media/batter-screen.js','w',encoding='utf-8').write('\n'.join(keep))
open('media/generic-batters.js','w',encoding='utf-8').write('/* media/generic-batters.js: the generic batter sheets (batterA, batterB, batter4). Loaded by js/batter-screen.js except in the HR Derby (lazy3 2026-12-14) */\nwindow.__MEDIA=window.__MEDIA||{};\n'+'\n'.join(moved)+'\n')
# 2) loader
G.rep("const ASSET = {","window.__GENB=!window.__derbyOn;   /* lazy3 2026-12-14: generic batter sheets only outside the derby */\nconst ASSET = {")
G.rep("Promise.all([loadImg(ASSET.field),loadImg(ASSET.batterA),loadImg(ASSET.batterB),loadImg(ASSET.pitcher),loadImg(ASSET.bshade),loadImg(ASSET.batter4)]).then(([f,a,b,p,sh,b4])=>{\n  if(PHONE_LITE){",
"""/* lazy3 2026-12-14: generic batters come from media/generic-batters.js (not in the derby: 1x1 blank stand-ins) */
const __blank1=()=>{ const c=document.createElement('canvas'); c.width=c.height=1; c.src='blank:1'; return c; };
const __genLoad=()=>window.__GENB ? new Promise(res=>{ if(window.__MEDIA&&window.__MEDIA["batter-screen_31_1"]) return res(); const s=document.createElement('script'), p='media/generic-batters.js'; s.src=(window.__PARKS_BASE||'')+p+(window.__AV?window.__AV(p):''); s.onload=()=>res(); s.onerror=()=>{ console.error('generic batters missing: '+p); res(); }; document.head.appendChild(s); })
  .then(()=>Promise.all([loadImg(__MEDIA["batter-screen_31_1"]),loadImg(__MEDIA["batter-screen_31_2"]),loadImg(__MEDIA["batter-screen_31_3"])])) : Promise.resolve([__blank1(),__blank1(),__blank1()]);
Promise.all([loadImg(ASSET.field),__genLoad(),loadImg(ASSET.pitcher),loadImg(ASSET.bshade)]).then(([f,[a,b,b4],p,sh])=>{
  if(!window.__GENB){ window.__RAWSPR={a,b,b4,p}; p=uniRecolor(p,'fld'); IMG.batter4=b4; IMG.batterA=a; IMG.batterB=b; IMG.field=window.__bgGen||f; IMG.pitcher=NIGHT?pitMatch(relight(p),window.__RAWSPR.p):p; IMG.bshade=shadeToAlpha(sh); }
  else {
  if(PHONE_LITE){""")
G.rep("  SPRSETS[S.half?1:0]={batter4:IMG.batter4, batterA:IMG.batterA, batterB:IMG.batterB, pitcher:IMG.pitcher};\n  window.__ldGreg=",
      "  }   /* lazy3 */\n  SPRSETS[S.half?1:0]={batter4:IMG.batter4, batterA:IMG.batterA, batterB:IMG.batterB, pitcher:IMG.pitcher};\n  window.__ldGreg=")
G.save()
