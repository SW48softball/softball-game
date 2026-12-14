"""fold3 2026-12-14: resolvePitch 5 layers -> 2.
- hilopct layer removed: it only ran when window.__strikeT was missing, and windtable always sets it (dead since v386).
- wastenear (re-roll a waste until it's not a strike), wastelook (draw the waste as a clear ball) and count00 (a pitch that
  touches the zone by Eye vs Control) folded into one layer, same order and the same random draws.
- windtable (strike % table + derby aim) stays the outer layer."""
import sys; sys.path.insert(0,'tools'); from patchlib import Game
G=Game('.')
if G.has('fold3 2026-12-14'): print('already patched'); raise SystemExit
F='js/sandbox-derby-ui.js'; t=G.txt[F]
# wastenear
a="(function(){ const _rp=resolvePitch; resolvePitch=function(t){ let r=null; for(let i=0;i<40;i++){ r=_rp.apply(this,arguments); if(t!==10 || !r.isStrike) return r; } r.isStrike=false; return r; }; })();"
G.rep(a,"/* folded into the fold3 pitch layer (count00 script below) */",file=F)
# wastelook: lift its body
i=t.index("(function(){ const _rp=resolvePitch;\n  resolvePitch=function(t, controlValue){ const r=_rp.apply(this,arguments); if(t!==10) return r;\n")
j=t.index("\n})();",i)+len("\n})();"); blk=t[i:j]
head="(function(){ const _rp=resolvePitch;\n  resolvePitch=function(t, controlValue){ const r=_rp.apply(this,arguments); if(t!==10) return r;\n"
assert blk.startswith(head); body=blk[len(head):-len("\n})();")]
assert body.rstrip().endswith("r.wasteKind=k; return r; };"), body[-80:]
waste=body.rstrip()[:-len(" return r; };")]
G.rep(blk,"/* folded into the fold3 pitch layer (count00 script below) */",file=F)
# count00 becomes the single layer
old="  const _rp=resolvePitch; resolvePitch=function(t,controlValue,accuracy,experience,batterValue){ const r=_rp.apply(this,arguments);\n    try{ if(t!==10 &&"
new=("  /* fold3 2026-12-14: one layer for wastenear + wastelook + count00 (same order, same random draws) */\n"
     "  const _rp=resolvePitch; resolvePitch=function(t,controlValue,accuracy,experience,batterValue){\n"
     "    if(t===10){ let r=null; for(let i=0;i<40;i++){ r=_rp.apply(this,arguments); if(!r.isStrike) break; }   /* wastenear: never a strike */\n"
     "      /* wastelook: a good pitcher's waste looks closer, every waste clearly a ball */\n"+waste+"\n      return r; }\n"
     "    const r=_rp.apply(this,arguments);\n    try{ if(t!==10 &&")
G.rep(old,new,file=F)
# hilopct dead layer
i=t.index("  window.__hiloPct=function(controlValue){"); j=t.index("    r.isStrike=want; return r; };\n",i)+len("    r.isStrike=want; return r; };\n")
G.rep(t[i:j],"  /* fold3 2026-12-14: the high/low re-roll layer was removed. It only ran without window.__strikeT, and windtable always sets it. */\n",file=F)
G.save()
