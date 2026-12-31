/* swinglist 2026-12-24 (DW: "build exact ms"): every swing with its exact ms, and the average worked out in the open. Used by the game (MY SWINGS box, js/new-swing.js)
   and the lobby (the Your Swings button, lobby/lobby.js; its ?v= there must go up when this file changes).
   A list is text: "k,d,l,r,p;..." k = button 7/8/9, d = ms off (- = early), l = I/M/O inside/middle/outside (small letter = not a strike), r = H home run / N no / F foul / X miss, p = top of the pitch in feet,
   h = L or R, the side he bats (since 2026-12-24). A 7th part, w = the right button because of the wind (Hit Now, 2026-12-29). k goes by the swing, not the key: 7 = pull, 9 = push. A lefty pulls with the 9 key and pushes with 7, so btn() turns it into the key he pressed
   (report from Mutalator 12-24: "7 on an inside strike" for a lefty who pressed 9). Older swings have no side: they show the swing without a number. */
(function(){
  const WHERE={I:'inside',M:'middle',O:'outside'}, RES={H:'Home run',F:'Foul',X:'Miss',N:'No'}, CAP=400, one=e=>[e.k,e.d,e.st?e.l:e.l.toLowerCase(),e.r,Math.round((e.p||0)*10)/10].concat(e.h||(e.w?['']:[]),e.w?['w']:[]).join(','), btn=e=>e.k==='8'?'8':(e.h?(e.h==='L'?(e.k==='7'?'9':'7'):e.k)+' ':'')+(e.k==='7'?'pull':'push');
  const parse=s=>String(s||'').split(';').map(x=>x.split(',')).filter(a=>/^[789]$/.test(a[0]) && a[1]!=='' && isFinite(+a[1]) && /^[imo]$/i.test(a[2]||'')).map(a=>({k:a[0],d:Math.round(+a[1]),l:a[2].toUpperCase(),st:a[2]===a[2].toUpperCase(),r:RES[a[3]]?a[3]:'N',p:+a[4]||0,h:a[5]==='L'||a[5]==='R'?a[5]:'',w:a[6]==='w'?1:0}));
  const off=e=>e.w?0:Math.abs('789'.indexOf(e.k)-'IMO'.indexOf(e.l));   /* 0 = the right button for that pitch, same rule as "Right swing %" in the box */
  const sum=L=>{ let t=0; for(const e of L) t+=Math.min(CAP,Math.abs(e.d)); return {n:L.length,t,avg:L.length?t/L.length:0,hr:L.filter(e=>e.r==='H').length,right:L.filter(e=>off(e)===0).length}; };   /* same rule as "Average ms off" in the box */
  const ms=d=>d===0?'0 ms':Math.abs(d)+' ms '+(d<0?'early':'late'), col=d=>{ const a=Math.abs(d); return a<=15?'#9fe39f':a<=45?'#ffd54a':'#ff8a80'; };
  const kind=(e,w)=>{ const v=off(e); const a=Math.abs(e.d); return v===0?(a<=5?['Perfect','#6dff8a']:w&&a<=10?['Great','#6dff8a']:w&&a<=w?['Good','#6dff8a']:['Right','#6dff8a']):v===1?['Wrong','#ffd13a']:['Bad','#ff8a80']; };
  function html(s,o){ const L=parse(s), S=sum(L); if(!S.n) return '<div style="padding:10px 2px">No swings yet.</div>';
    const td='padding:5px 6px;border-top:1px solid rgba(255,255,255,.13)', th='padding:4px 6px;text-align:left;color:#a9b8c8;font-size:12px;font-weight:600;position:sticky;top:0;background:#0d1622';
    const big=L.some(e=>Math.abs(e.d)>CAP);
    return '<div style="margin:2px 0 8px;font-size:15px;line-height:1.45"><b style="font-size:21px;color:#ffd13a">'+S.avg.toFixed(1)+' ms off on average</b><br><b style="font-size:17px;color:#6dff8a" title="How often you used the right button for the pitch: pull an inside pitch, middle on a middle pitch, push an outside pitch. Righties pull with 7 and push with 9, lefties pull with 9 and push with 7. Perfect swings count as right.">'+Math.round(100*S.right/S.n)+'% right swings</b> ('+S.right+' of '+S.n+')<br>'+S.t.toLocaleString('en-US')+' ms in all ÷ '+S.n+' swing'+(S.n===1?'':'s')+' · '+S.hr+' home run'+(S.hr===1?'':'s')+' ('+Math.round(100*S.hr/S.n)+'%)</div>'+(o&&o.extra?o.extra():'')
      +'<div class="swlRows" style="overflow:auto;max-height:56vh"><table style="width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums;color:#eef3f1"><thead><tr><th style="'+th+'">#</th><th style="'+th+'">Timing</th><th style="'+th+'">Button and pitch</th><th style="'+th+'">Swing</th><th style="'+th+'">Home run</th></tr></thead><tbody>'
      +L.map((e,i)=>{ const k=kind(e,o&&o.win); return '<tr><td style="'+td+';color:#a9b8c8">'+(i+1)+'</td><td style="'+td+';font-weight:700;white-space:nowrap;color:'+col(e.d)+'">'+ms(e.d)+(Math.abs(e.d)>CAP?'*':'')+'</td><td style="'+td+'">'+btn(e).replace(/^p/,'P')+' on '+WHERE[e.l]+(e.st?'':' (ball)')+'</td><td style="'+td+';color:'+k[1]+'">'+k[0]+'</td><td style="'+td+(e.r==='H'?';color:#6dff8a;font-weight:700':'')+'">'+(e.r==='H'?'Yes':RES[e.r])+'</td></tr>'; }).join('')
      +'</tbody></table></div><div style="margin-top:8px;color:#a9b8c8;font-size:12px;line-height:1.4">Early and late both count as ms off. Misses and fouls count. Warm-ups and pitches you took do not.'+(big?' * counts as '+CAP+' ms.':'')+'</div>'; }
  window.__swList={ str:L=>L.filter(e=>!e.wu).map(one).join(';'), parse, sum, html, btn,
    /* The last Daily Challenge, derby and Hit Now hit on this device, for "Your Swings" in the lobby. js/new-swing.js writes sbSw_daily / sbSw_derby / sbSw_hit = {k,n,at,u,s}:
       k = daily/<day> or the event, n = its name, at = when, u = whose (sbSwU, set by the lobby), s = the swings. */
    last:uid=>{ const R={}, get=k=>{ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } };
      for(const t of ['daily','derby','hit']){ const o=get('sbSw_'+t); if(o && o.s && (!o.u || o.u===uid)) R[t]=o; }
      const o=get('sbNswLog'), t=o && /^daily\//.test(o.k) ? 'daily' : 'derby';   /* hit before sbSw_ existed */
      if(o && o.k && Array.isArray(o.l) && o.l.length && !get('sbSw_'+t)) R[t]={k:o.k,n:'',at:0,s:window.__swList.str(o.l)};
      return R; } };
})();
