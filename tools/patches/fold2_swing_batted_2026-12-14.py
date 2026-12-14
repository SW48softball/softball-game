"""fold2 2026-12-14: swingKey (5 of 7 layers) and battedBall (3 of 6 layers) folded into one function each.
Same checks, same order. The derby-tools layers (warm-up swings, replay recorder) are their own modules and stay wrappers."""
import sys; sys.path.insert(0,'tools'); from patchlib import Game
G=Game('.')
if G.has('fold2 2026-12-14'): print('already patched'); raise SystemExit
H='js/home-screen.js'; t=G.txt[H]
# --- swingKey ---
G.rep("swingKey=function(t){ if(M.cpuBats() && !cpuSwinging) return; return _swing.apply(this,arguments); };","/* swingKey: the computer-side guard is in the fold2 swing key below */",file=H)
G.rep("  const _sk=swingKey; swingKey=function(){ if(DB.on && ball && !ball.done) DB.swung=ball; return _sk.apply(this,arguments); };\n","  /* derby swing mark: see fold2 swing key */\n",file=H)
G.rep("  const _sk=swingKey; swingKey=function(){ if(ball && !ball.done) BP.swung=ball; return _sk.apply(this,arguments); };\n","  /* BP swing mark: see fold2 swing key */\n",file=H)
G.rep("{ const _skL=swingKey; swingKey=function(type){ const r=_skL.apply(this,arguments); try{",
"""/* fold2 2026-12-14: one swing key instead of 5 stacked layers. Order kept (outermost first): pitching sandbox takes every pitch,
   BP and derby swing marks, the computer-side guard, the core swing, then the timing hold below. */
{ const _skL=function(){ try{ if(BP.on && ball && !ball.done) BP.swung=ball; }catch(e){} try{ if(DB.on && ball && !ball.done) DB.swung=ball; }catch(e){}
    if(M.cpuBats() && !cpuSwinging) return; return _swing.apply(this,arguments); };
  swingKey=function(type){ if(window.__psbOn) return; const r=_skL.apply(this,arguments); try{""",file=H)
G.rep("    const _sw=swingKey; swingKey=function(){ if(window.__psbOn) return; return _sw.apply(this,arguments); };   /* he takes every pitch */\n",
      "    /* he takes every pitch: see fold2 swing key */\n",file='js/sandbox-derby-ui.js')
# --- battedBall ---
G.rep("  const _bb=battedBall; battedBall=function(){ const r=_bb.apply(this,arguments); try{ if(DB.on){ DB.contact=ball; if(r && r.la>=18 && r.la<=42 && r.ev>=80){ r.ev+=2.4; r.derbyBoost=true; } } }catch(e){} return r; };   /* home run try: about 10 ft more carry */\n",
      "  /* derby contact + home run try boost: see fold2 batted ball */\n",file=H)
G.rep("  const _bb=battedBall; battedBall=function(res){ const r=_bb.apply(this,arguments); BP.contact=ball; BP.hitStrike=!!(res&&res.isStrike); return r; };\n",
      "  /* BP contact: see fold2 batted ball */\n",file=H)
G.rep("{ const _bb2=battedBall; battedBall=function(res,dMs){ const r=_bb2.apply(this,arguments); try{ window.__lastSw={dMs, spray:r&&r.spray, hand:HAND(), mis:r&&r.mishit, lt:window.__lastTiming, strike:!!(res&&res.isStrike)}; sprShow(); }catch(e){} return r; }; }",
"""/* fold2 2026-12-14: one batted ball layer instead of 3 (hitting direction note, derby boost, BP contact), in the old order */
{ const _bb2=battedBall; battedBall=function(res,dMs){ const r=_bb2.apply(this,arguments); try{ window.__lastSw={dMs, spray:r&&r.spray, hand:HAND(), mis:r&&r.mishit, lt:window.__lastTiming, strike:!!(res&&res.isStrike)}; sprShow(); }catch(e){}
    try{ if(DB.on){ DB.contact=ball; if(r && r.la>=18 && r.la<=42 && r.ev>=80){ r.ev+=2.4; r.derbyBoost=true; } } }catch(e){}   /* derby home run try: about 10 ft more carry */
    try{ if(BP.on){ BP.contact=ball; BP.hitStrike=!!(res&&res.isStrike); } }catch(e){}
    return r; }; }""",file=H)
G.save()
