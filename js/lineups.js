/* ==== v518 script 54 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/lineups.js #54]",e); }
/* ==== v518 script 55: DW 2026-11-26: pick the batting order and positions for a team; saved as that team's lineup for every game ==== */
try{
/* DW 2026-11-26: pick the batting order and positions for a team; saved as that team's lineup for every game */
window.lineupEditor=function(home,team0){ let w=document.getElementById('luWrap'); if(w) w.remove(); const esc=t=>String(t==null?'':t).replace(/[<&>"]/g,'');
  const POS=['P','C','1B','2B','MI','SS','3B','LF','CF','RF','EH','Bench'];
  let tn=team0||TEAMS[0].name, rows=[];
  const load=n=>{ const t=TEAMS.find(x=>x.name===n); tn=n; rows=t.lineup.map(p=>({n:p.name,p:p.pos==='BN'?'EH':p.pos,pl:p})).concat(t.all.filter(p=>!t.lineup.includes(p)).map(p=>({n:p.name,p:'Bench',pl:p}))); };
  const ht=p=>{ const h=(p.prof||{}).ht||''; return h?(' '+h.replace(/\s/g,'')):''; };
  const check=()=>{ const on=rows.filter(r=>r.p!=='Bench'), miss=['P','C','1B','2B','MI','SS','3B','LF','CF','RF'].filter(q=>on.filter(r=>r.p===q).length!==1);
    return miss.length?('Every fielding spot needs exactly one player. Check: '+miss.join(', ')):''; };
  const draw=()=>{ const on=rows.filter(r=>r.p!=='Bench'), bn=rows.filter(r=>r.p==='Bench'); let k=0;
    w.querySelector('tbody').innerHTML=on.concat(bn).map(r=>{ const i=rows.indexOf(r), b=r.p==='Bench';
      return '<tr class="'+(b?'bn':'')+'"><td style="width:26px;text-align:right">'+(b?'':(++k))+'</td><td>'+esc(r.n)+'<small style="opacity:.6"> '+(r.pl.lefty?'L':'R')+esc(ht(r.pl))+'</small></td><td><select data-i="'+i+'">'+POS.map(q=>'<option'+(q===r.p?' selected':'')+'>'+q+'</option>').join('')+'</select></td><td style="white-space:nowrap">'+(b?'':'<button data-u="'+i+'" title="Bat earlier">&#9650;</button> <button data-d="'+i+'" title="Bat later">&#9660;</button>')+'</td></tr>'; }).join('');
    const m=check(), el=w.querySelector('.luMsg'); el.className='luMsg'; el.textContent=m; };
  w=document.createElement('div'); w.id='luWrap';
  w.innerHTML='<div class="luCard"><h2>Lineups and positions</h2><div class="luTop"><label>Team <select id="luTeam">'+TEAMS.map(t=>t.name).sort().map(n=>'<option>'+esc(n)+'</option>').join('')+'</select></label><label>Pitcher <select id="luPit"></select></label><span style="opacity:.75;font-size:15px">Batting order top to bottom. EH = extra hitter (bats, does not field). Bench = does not play.</span></div>'
    +'<table><tbody></tbody></table><div class="luMsg"></div><div class="luBot"><button id="luReset" type="button">Back to the sheet lineup</button><button id="luClose" type="button">Close</button><button id="luSave" class="luSave" type="button">Save lineup</button></div></div>';
  document.body.appendChild(w); for(const ev of ['keydown','keyup','keypress']) w.addEventListener(ev,x=>{ if(x.key==='Escape') w.remove(); x.stopPropagation(); });
  const sel=w.querySelector('#luTeam'), ps=w.querySelector('#luPit');
  const pfill=()=>{ const RPS=window.__RPS, cur=(RPS.sel[tn]&&window.__RP[RPS.sel[tn]])?RPS.sel[tn]:''; ps.innerHTML='<option value="">Game pitcher (Travis Clark)</option>'+Object.keys(window.__RP).sort((a,b)=>a.localeCompare(b)).map(n=>'<option'+(n===cur?' selected':'')+'>'+esc(n)+'</option>').join(''); ps.value=cur; };
  ps.onchange=()=>{ const RPS=window.__RPS; if(ps.value) RPS.sel[tn]=ps.value; else delete RPS.sel[tn]; try{ localStorage.setItem('sbPitchers',JSON.stringify(RPS.sel)); }catch(e){} try{ applySides(); }catch(e){} const el=w.querySelector('.luMsg'); el.className='luMsg ok'; el.textContent=tn+' pitcher: '+(ps.value||'game pitcher')+'. Saved for every game.'; };
  sel.value=tn; load(tn); pfill(); draw(); sel.onchange=()=>{ load(sel.value); pfill(); draw(); };
  w.addEventListener('change',e=>{ const i=e.target.dataset.i; if(i==null) return; rows[+i].p=e.target.value; draw(); });
  w.addEventListener('click',e=>{ const u=e.target.dataset.u, d=e.target.dataset.d; if(u==null && d==null) return; const i=+(u??d), on=rows.filter(r=>r.p!=='Bench'), j=on.indexOf(rows[i]), k=j+(u!=null?-1:1); if(k<0||k>=on.length) return;
    const a=rows.indexOf(on[j]), b=rows.indexOf(on[k]); [rows[a],rows[b]]=[rows[b],rows[a]]; draw(); });
  w.querySelector('#luClose').onclick=()=>w.remove();
  w.querySelector('#luReset').onclick=()=>{ const t=TEAMS.find(x=>x.name===tn); rows=t.def.map(([n,p])=>({n,p:p==='BN'?'Bench':p,pl:t.all.find(x=>x.name===n)})).concat(t.all.filter(p=>!t.def.some(d=>d[0]===p.name)).map(p=>({n:p.name,p:'Bench',pl:p}))); draw(); };
  w.querySelector('#luSave').onclick=()=>{ const m=check(); if(m){ w.querySelector('.luMsg').textContent=m; return; } const list=rows.filter(r=>r.p!=='Bench').map(r=>[r.n,r.p]);
    let all={}; try{ all=JSON.parse(localStorage.getItem('sbLineups')||'{}')||{}; }catch(e){} all[tn]=list; try{ localStorage.setItem('sbLineups',JSON.stringify(all)); }catch(e){}
    const t=TEAMS.find(x=>x.name===tn); window.teamSetLineup(t,list); const el=w.querySelector('.luMsg'); el.className='luMsg ok'; el.textContent=tn+' lineup saved. Every game uses it from now on (a game already in progress keeps its order until a new game).'; };
};

}catch(e){ console.error("[js/lineups.js #55]",e); }
/* ==== v518 script 56 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/lineups.js #56]",e); }
/* ==== v518 script 57: DW 2026-11-30: the ball/strike call never sits on the scorebug: drop it just below when they would overlap ==== */
try{
/* DW 2026-11-30: the ball/strike call never sits on the scorebug: drop it just below when they would overlap */ __every(()=>{ for(const id of ['pitchCall','verdict']) try{ const c=document.getElementById(id); if(!c||c.style.opacity==='0') continue; const b=[...document.querySelectorAll('.scbug')].find(e=>e.offsetParent!==null)||document.querySelector('#phWind #windChip');   /* phones: the wind and ball line in the same corner (2026-12-28) */ if(!b){ c.style.removeProperty('margin-top'); continue; } c.style.removeProperty('margin-top'); const r=c.getBoundingClientRect(), q=b.getBoundingClientRect(); if(r.right>q.left && r.left<q.right && r.bottom>q.top && r.top<q.bottom) c.style.setProperty('margin-top',(q.bottom-r.top+6)+'px'); }catch(e){} },150);
}catch(e){ console.error("[js/lineups.js #57]",e); }
