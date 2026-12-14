#!/usr/bin/env python3
"""cleanup1 2026-12-14 (DW approved the code cleanup, stage 1)
1. Version check reads only the first 16 KB of index.html (the 'v=NNN'.slice(2) marker is in the bootlog block near the top)
   instead of the whole 17 MB page every 10 minutes (that froze the screen ~0.15 s and cost 17 MB per player per check).
2. Check smoothness: hitch finder. Uses Chrome's Long Animation Frames to say what ran during each hitch
   (game code vs drawing/graphics card), with a Copy details button.
3. While paused, the batter screen and the 3D park redraw 4 times a second instead of 60 (nothing moves while paused;
   menu changes still show within 1/4 s).
Usage: python3 cleanup1_2026-12-14.py path/to/index.html"""
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
if 'cleanup1 2026-12-14' in s: print('already patched'); sys.exit(0)
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)

# 1. version check
rep("headers:(typeof PHONE_LITE!=='undefined'&&PHONE_LITE)?{Range:'bytes=-1500000'}:{}",
    "headers:{Range:'bytes=0-16383'}   /* cleanup1 2026-12-14: only the top 16 KB (holds the version) */")

# 3. low-rate redraw while paused (shared helper defined with the pause code)
rep("window.__paused=false;\n",
    "window.__paused=false;\n  /* cleanup1 2026-12-14: while paused each drawing loop redraws 4x a second (real clock), not 60 */ const __pzT={}; window.__pzSkip=function(k){ if(!window.__paused) return false; const n=Date.now(); if(n-(__pzT[k]||0)<250) return true; __pzT[k]=n; return false; };\n")
rep("function frame(){\n",
    "function frame(){\n  if(window.__pzSkip && window.__pzSkip('bat')){ requestAnimationFrame(frame); return; }   /* cleanup1 2026-12-14 */\n")
rep("function frame(now){ try{ frameBody(now); }",
    "function frame(now){ if(window.__pzSkip && window.__pzSkip('f3d')){ requestAnimationFrame(frame); return; } try{ frameBody(now); }")

# 2. hitch finder in the smoothness check
rep("   var ts=[], t0=RN(), wasP=!!window.__paused, fin=false, safe=setTimeout(",
    "   /* cleanup1 2026-12-14: hitch finder (Long Animation Frames: what ran during each slow frame) */ var LOAF=[], lob=null; try{ lob=new PerformanceObserver(function(l){ l.getEntries().forEach(function(e){ LOAF.push(e); }); }); lob.observe({type:'long-animation-frame',buffered:false}); }catch(e){ lob=null; }\n"
    "   var ts=[], t0=RN(), wasP=!!window.__paused, fin=false, safe=setTimeout(")
rep("   function done(){ running=false; var d=[];",
    "   function done(){ running=false; try{ lob&&lob.disconnect(); }catch(e){} var d=[];")
rep("<ul>'+tips.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul><button type=\"button\" class=\"smBtn smAgain\">Check again</button>'); }",
    "<ul>'+tips.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul>'+hitchWhy(LOAF,hitch,lob)+'<button type=\"button\" class=\"smBtn smAgain\">Check again</button>'); }")
rep(" var running=false;\n function run(){",
r""" function hitchWhy(L,hitch,lob){ try{
   if(!hitch) return '';
   if(!lob) return '<div style="font-size:12px;color:#9fb0c3;margin-top:6px">Hitch finder needs Chrome or Edge.</div>';
   var code=0, draw=0, rows={}, lines=[];
   L.forEach(function(e){ var sc=0; (e.scripts||[]).forEach(function(x){ sc+=x.duration; var nm=(x.invoker||x.invokerType||'?')+(x.sourceFunctionName?' > '+x.sourceFunctionName:'')+(x.sourceURL?' @'+String(x.sourceURL).split('/').pop().split('?')[0]+':'+x.sourceCharPosition:''); var r=rows[nm]||(rows[nm]={n:0,ms:0,max:0}); r.n++; r.ms+=x.duration; r.max=Math.max(r.max,x.duration); });
     code+=sc; draw+=Math.max(0,e.duration-sc); lines.push(Math.round(e.duration)+' ms frame: code '+Math.round(sc)+' ms, layout '+Math.round(e.renderStart&&e.styleAndLayoutStart?Math.max(0,e.startTime+e.duration-e.styleAndLayoutStart):0)+' ms'); });
   var top=Object.keys(rows).sort(function(a,b){ return rows[b].ms-rows[a].ms; }).slice(0,5);
   var txt='v'+(window.__gameVer||'?')+' hitches '+hitch+', long frames '+L.length+', code '+Math.round(code)+' ms, other '+Math.round(draw)+' ms\n'+top.map(function(k){ var r=rows[k]; return Math.round(r.ms)+' ms ('+r.n+'x, max '+Math.round(r.max)+') '+k; }).join('\n')+'\n'+lines.slice(0,12).join('\n');
   window.__hitchTxt=txt; try{ console.log('hitch finder\n'+txt); }catch(e){}
   var msg;
   if(!L.length) msg='The game\'s own code never ran long during the hitches, so they came from drawing (graphics card or browser), not from game code.';
   else if(code<draw) msg='Most of the slow time was drawing (graphics card or browser), not game code. Top game code:';
   else msg='Most of the slow time was game code. What ran:';
   return '<div style="font-size:12px;margin-top:8px;color:#c9d4e3"><b>Hitch finder:</b> '+msg+(L.length&&top.length?'<ul style="margin:4px 0 0 16px">'+top.map(function(k){ var r=rows[k]; return '<li>'+Math.round(r.ms)+' ms: '+k.replace(/[<>&]/g,'')+'</li>'; }).join('')+'</ul>':'')+'</div><button type="button" class="smBtn" onclick="try{navigator.clipboard.writeText(window.__hitchTxt||\'\');this.textContent=\'Copied\';}catch(e){}" title="Copy the hitch details so you can paste them to Claude">Copy hitch details</button> ';
 }catch(e){ return ''; } }
 var running=false;
 function run(){""")
open(p,'w',encoding='utf-8').write(s); print('cleanup1 applied')
