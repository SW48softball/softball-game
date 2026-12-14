#!/usr/bin/env python3
"""lazy1 2026-12-14 (DW: "most pictures still load at start even if that player never hits"):
Greg Connell (players/greg_connell.js, 3 MB) and Jerry Williams (players/jerry_williams.js, 3.4 MB) now load on every device
only when they are due up (this batter or the next one in the game lineup, or the current/next derby hitter), the same way
phones have done since 2026-12-12. If one is picked straight away, the existing 'loading batter' wait shows until he is ready."""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..')); from patchlib import Game
G=Game('.')
if G.has('lazy1 2026-12-14'): print('already patched'); sys.exit(0)
G.rep("if(!PHONE_LITE) window.__ldGreg();   /* phonemem 2026-12-12: phones load him when he bats */","/* lazy1 2026-12-14: every device loads him when he is due up */")
G.rep("if(!PHONE_LITE) window.__ldJerry();   /* phonemem 2026-12-12: phones load him when he bats */","/* lazy1 2026-12-14: every device loads him when he is due up */")
G.rep("for(const p of [L[i],L[(i+1)%L.length]]){ const k=p&&rwKey(p.name); if(k) rwLoad(k); } }catch(e){} },1000);",
      "for(const p of [L[i],L[(i+1)%L.length]]){ const k=p&&rwKey(p.name); if(k) rwLoad(k); } }catch(e){}\n"
      "  try{ /* lazy1 2026-12-14: Greg Connell / Jerry Williams pictures only when due up */ const N=[]; try{ const L=LINEUP, i=S.order%L.length; N.push(L[i]&&L[i].name, L[(i+1)%L.length]&&L[(i+1)%L.length].name); }catch(e){} try{ const d=window.__DB&&window.__DB.st; if(d&&d.list){ N.push(d.list[d.i]&&d.list[d.i].name, d.list[d.i+1]&&d.list[d.i+1].name); } }catch(e){} try{ if(typeof HITTER!=='undefined'&&HITTER){ if(HITTER.sheet==='gc') N.push('Greg Connell'); if(HITTER.sheet==='jw') N.push('Jerry Williams'); } }catch(e){}\n"
      "    if(N.includes('Greg Connell') && window.__ldGreg) window.__ldGreg(); if(N.includes('Jerry Williams') && window.__ldJerry) window.__ldJerry(); }catch(e){} },1000);")
G.save()
