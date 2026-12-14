"""fold1 2026-12-14: the 8 stacked ANN.say wrappers folded into one announcer gate (same checks, same order).
Old layers, outermost first: warm-up mute (derby-tools) > pitching-sandbox calls only > Record 10 at-bats log >
derby noCut > derby words filter [ANN.__raw below this] > drill off > BP off > derby end quiet > core say."""
import sys; sys.path.insert(0,'tools'); from patchlib import Game
G=Game('.')
if G.has('fold1 2026-12-14'): print('already patched'); raise SystemExit
H='js/home-screen.js'; t=G.txt[H]
# derby words filter: lift its tests unchanged
i=t.index("if(DB.on && typeof ANN!=='undefined' && ANN.say){ const _say=ANN.say; ANN.__raw=_say;"); j=t.index('\n',i); old595=t[i:j]
body=old595.split("ANN.say=function(t){ ",1)[1].rsplit(" return _say.apply(this,arguments); }; }",1)[0]
assert body.startswith('if(typeof t===') and body.endswith('return;'), body[:80]
G.rep(old595+'\n','',file=H)
G.rep("{ const _q=()=>window.__dbQuiet && performance.now()<window.__dbQuiet, _s=ANN.say; ANN.say=function(){ if(_q()) return; return _s.apply(this,arguments); }; }",
"""/* fold1 2026-12-14: one announcer gate instead of 8 stacked ANN.say wrappers. Same checks, same order (outermost first). */
{ const core=ANN.say, dbFilter=function(t){ """+body+""" return true; };
  const muted=()=>{ try{ return !!(ANN.__wuMute && ANN.__wuMute()); }catch(e){ return false; } };   /* derby warm-up swing (derby-tools) */
  const raw=function(t){ if(muted()) return;
    try{ if(DRILL.on) return; }catch(e){}   /* defense drill: silent */
    try{ if(BP.on && !BP.say) return; }catch(e){}   /* BP: only the calls */
    if(window.__dbQuiet && performance.now()<window.__dbQuiet) return;   /* endquiet: a finished derby reopened */
    return core.apply(this,arguments); };
  ANN.say=function(t,cut){ if(muted()) return;
    if(window.__psbOn && !/^(Ball|High|Low|Inside|Outside|Heavy|Short|Too fast|Knuckleball|Spinner|Called strike|Strike)/.test(String(t||''))) return;   /* pitching sandbox: the calls only */
    if(ANN.__onSay) try{ ANN.__onSay(t); }catch(e){}   /* Record 10 at-bats log */
    if(DB.on){ if(DB.noCut && performance.now()<DB.noCut) cut=false; if(!dbFilter(t)) return; return raw.call(this,t,cut); }   /* derby: home runs and the derby only */
    return raw.apply(this,arguments); };
  if(DB.on) ANN.__raw=raw; }""",file=H)
G.rep("  const _say=ANN.say; ANN.say=function(){ if(BP.on && !BP.say) return; return _say.apply(this,arguments); };   /* no announcing except the calls */\n","  /* BP announcer gate: see fold1 */\n",file=H)
G.rep("  const _say=ANN.say; ANN.say=function(){ if(DRILL.on) return; return _say.apply(this,arguments); };\n","  /* drill announcer gate: see fold1 */\n",file=H)
G.rep("if(DB.on && typeof ANN!=='undefined' && ANN.say){ const _s2=ANN.say; ANN.say=function(t,cut){ if(DB.noCut && performance.now()<DB.noCut) cut=false; return _s2.call(this,t,cut); }; }\n","",file=H)
G.rep("try{ const s0=ANN.say.bind(ANN); ANN.say=function(t,...a){ try{ ev('announcer',{text:String(t).slice(0,200)}); }catch(e){} return s0(t,...a); }; }catch(e){}",
      "ANN.__onSay=function(t){ ev('announcer',{text:String(t).slice(0,200)}); };   /* fold1: called by the announcer gate */",file='js/record-bats.js')
G.rep("""    const _say=ANN.say; ANN.say=function(t){ if(window.__psbOn && !/^(Ball|High|Low|Inside|Outside|Heavy|Short|Too fast|Knuckleball|Spinner|Called strike|Strike)/.test(String(t||''))) return; return _say.apply(this,arguments); }; }""",
      "    /* the calls only: see fold1 announcer gate */ }",file='js/sandbox-derby-ui.js')
G.rep("""  function mute(f){ return function(t){ if(!say && window.__wuLive && window.__wuLive()) return; return f.apply(this,arguments); }; }
  /* nothing is announced during a warm-up swing */
  ANN.say=mute(ANN.say); if(ANN.__raw) ANN.__raw=mute(ANN.__raw);""",
"""  /* nothing is announced during a warm-up swing (checked by the fold1 announcer gate) */
  ANN.__wuMute=function(){ return !say && window.__wuLive && window.__wuLive(); };""",file='js/derby-tools.js')
G.save()
