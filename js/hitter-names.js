/* hitternames 2026-12-25 (DW): the names players SEE for the two Kyle Pearsons. Resmondo's is "Kyle Pearson 23", WestPoint's is "Kyle Pearson OG".
   Inside the game, the lobby and the database they are still "Kyle Pearson" and "Kyle Pearson (FL)": those are the keys for stats, pictures, prices,
   Brodie's clips and every saved event, so never rename those. The lobby has the same rule in dn() (lobby/lobby.js).
   This file changes the words as they are drawn: on canvases (video boards, scoreboards) and in the page (lists, cards, box scores). */
(function(){ 'use strict';
  /* the space before 23 / OG is a no-break one: it keeps the name on one line, and "Kyle Pearson 23" where the 23 is his score still gets changed */
  var RE=/\b(Kyle|KYLE) (Pearson|PEARSON)\b(?!\u00a0(?:23|OG)\b)( \(FL\))?/g;
  var show=function(t){ return typeof t==='string' && /pearson/i.test(t) ? t.replace(RE,function(m,a,b,fl){ return a+' '+b+(fl?'\u00a0OG':'\u00a023'); }) : t; };
  /* the other way: what is on the screen back to the game's own name */
  var raw=function(t){ return typeof t==='string' ? t.replace(/\b(Kyle Pearson)\u00a023\b/gi,'$1').replace(/\b(Kyle Pearson)\u00a0OG\b/gi,'$1 (FL)') : t; };
  window.__hitterShow=show; window.__hitterRaw=raw;
  try{ [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D].forEach(function(C){ if(!C) return;
    ['fillText','strokeText','measureText'].forEach(function(k){ var f=C.prototype[k]; if(typeof f!=='function') return;
      C.prototype[k]=function(t){ if(typeof t==='string' && t.length>11){ var s=show(t); if(s!==t){ arguments[0]=s; } } return f.apply(this,arguments); }; }); }); }catch(e){ console.error('[hitter-names canvas]',e); }
  function text(n){ var v=n.nodeValue, s=show(v); if(s===v) return; var p=n.parentNode;
    if(p){ if(/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return; if(p.nodeName==='OPTION' && !p.hasAttribute('value')) p.setAttribute('value',p.value); }   /* a choice with no value of its own is known by its words: keep the game's name there */
    n.nodeValue=s; }
  function tip(e){ var v=e.getAttribute('title'); if(v){ var s=show(v); if(s!==v) e.setAttribute('title',s); } }
  function walk(n){ if(n.nodeType===3){ text(n); return; } if(n.nodeType!==1 || !/pearson/i.test(n.textContent)) return;
    var w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT), a=[], x; while((x=w.nextNode())) a.push(x); a.forEach(text);
    tip(n); n.querySelectorAll('[title*="earson"]').forEach(tip); }
  try{ new MutationObserver(function(L){ for(var i=0;i<L.length;i++){ var r=L[i]; if(r.type==='characterData') text(r.target); else for(var j=0;j<r.addedNodes.length;j++) walk(r.addedNodes[j]); } })
      .observe(document,{childList:true,subtree:true,characterData:true}); if(document.body) walk(document.body); }catch(e){ console.error('[hitter-names page]',e); }
})();
