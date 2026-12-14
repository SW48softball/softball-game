#!/usr/bin/env python3
"""cleanup3 2026-12-14: remove the ball-steering code DW rejected on 2026-12-06 (v423 already switched it off for good).
Gone: the per-frame sweet-spot math in the batter draw, __RWSS (sweet spots per hitter), __steerQ, the hidden #steerSel hookup.
Kept: window.__steerP (ballhide uses it to know when the pitched/batted ball is drawn). Usage: python3 tools/patches/cleanup3_nosteer_2026-12-14.py"""
import sys,os,re; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..')); from patchlib import Game
G=Game('.')
if G.has('cleanup3 2026-12-14'): print('already patched'); sys.exit(0)
G.rep("  try{ const RR=window.__RW[HITTER.sheet], ss=window.__RWSS[HITTER.sheet]; if(ctx.canvas && ctx.canvas.id!=='cv'){} else if(window.__steerOn && RR && ss){ const rc=RR.meta[RR.contact]; window.__ssDev=ctx.getTransform().transformPoint({x:F.x+rc[4]+ss[0], y:F.y+rc[5]+ss[1]}); } else window.__ssDev=null; }catch(e){ window.__ssDev=null; }\n","")
G.rep("  let q=project(X,Y,Z); if(window.__steerP && window.__steerOn) try{ q=__steerQ(q); }catch(e){}","  const q=project(X,Y,Z);   /* cleanup3 2026-12-14: ball steering removed (DW rejected it 2026-12-06) */")
f='js/batter-screen.js'; s=G.txt[f]
a=s.index('window.__RWSS={'); b=s.index('function drawBallShadow(X,Y,Z){')
cut=s[a:b]; assert '__steerQ' in cut and 'steerSel' in cut and cut.count('\nfunction ')==1, 'unexpected steering block'
G.txt[f]=s[:a]+"window.__steerOn=false; try{ localStorage.removeItem('sbSteer'); }catch(e){}   /* cleanup3 2026-12-14 */\n"+s[b:]; G.dirty.add(f)
G.save()
