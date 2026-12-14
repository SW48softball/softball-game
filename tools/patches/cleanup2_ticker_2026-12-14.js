#!/usr/bin/env node
/* cleanup2 2026-12-14 (DW: "remove the timers"): the always-on UI timers (setInterval every 100 ms or more whose handle is
   never kept, 61 of them) now share ONE 50 ms ticker, window.__every(fn, ms), defined in index.html. Same callbacks,
   same periods (to within 50 ms); one timer wake-up instead of ~60 separate ones. Fast timers (under 100 ms) and timers
   that get cleared later are left alone. Usage: node tools/patches/cleanup2_ticker_2026-12-14.js   (repo root; needs acorn) */
const fs=require('fs'),path=require('path'),acorn=require('acorn'),walk=require('acorn-walk');
const R=process.cwd(); const idx=path.join(R,'index.html'); let page=fs.readFileSync(idx,'utf8');
if(!page.includes('cleanup2 2026-12-14')){
  const A='<script id="assetHashes">'; if(page.split(A).length!==2) throw new Error('assetHashes anchor');
  page=page.replace(A,"<script>/* cleanup2 2026-12-14: one shared ticker for the game's always-on UI timers */ window.__every=(function(){ var L=[], tm=null; function tick(){ var n=Date.now(); for(var i=0;i<L.length;i++){ var e=L[i]; if(n>=e.next){ e.next+=e.ms; if(e.next<=n) e.next=n+e.ms; try{ e.fn(); }catch(x){ try{ console.error('timer',x); }catch(_){} } } } } return function(fn,ms){ if(typeof fn!=='function') return 0; L.push({fn:fn,ms:Math.max(50,+ms||0),next:Date.now()+(+ms||0)}); if(!tm) tm=setInterval(tick,50); return L.length; }; })();</script>"+A);
  fs.writeFileSync(idx,page); }
let total=0;
for(const f of fs.readdirSync(path.join(R,'js')).filter(f=>f.endsWith('.js'))){ const p=path.join(R,'js',f); const src=fs.readFileSync(p,'utf8');
  const ast=acorn.parse(src,{ecmaVersion:'latest'}); const hits=[];
  walk.ancestor(ast,{CallExpression(n,anc){ const c=n.callee; const isSI=(c.type==='Identifier'&&c.name==='setInterval')||(c.type==='MemberExpression'&&!c.computed&&c.object.type==='Identifier'&&c.object.name==='window'&&c.property.name==='setInterval'); if(!isSI) return;
    const parent=anc[anc.length-2], ms=n.arguments[1];
    if(n.arguments.length===2 && (parent.type==='ExpressionStatement'||parent.type==='SequenceExpression') && ms.type==='Literal' && typeof ms.value==='number' && ms.value>=100) hits.push(c); }});
  if(!hits.length) continue; hits.sort((a,b)=>b.start-a.start); let out=src; for(const c of hits) out=out.slice(0,c.start)+'__every'+out.slice(c.end);
  fs.writeFileSync(p,out); total+=hits.length; console.log(f,hits.length); }
console.log('timers moved to the shared ticker:',total);
