/* pc-keys 2026-12-29 (Joe Conlon: "I would love if I could change my swing buttons on PC too"): computers, home run derby pages (events, Hit Now, Perfect Swing).
   "Swing keys" at the top of the game: pick your own key for 7, 8 and 9. Saved in this browser (sbPcKeys = {"7":["KeyJ","J"],...}).
   A picked key is handed on as the 7, 8 or 9 key, so timing and every rule stay the same. 7, 8 and 9 (top row and keypad) keep working unless one is picked for another swing.
   This file must load before the "dbkeys" script in index.html, which drops every letter but K and S in the derby, so a picked letter such as S or K swings and does nothing else. */
(function(){ try{ var R=document.documentElement, K='sbPcKeys', S=['7','8','9'], WHAT={7:'Left field power',8:'Middle power',9:'Right field power'}, SL={7:'ppL',8:'power',9:'ppR'}, own={}, wait=null, pop=null, mine=false, btn=null, css=null, msg='';
  var ok=function(){ return !!window.__derbyOn&&!window.__psbOn&&!R.classList.contains('phoneUI'); };
  try{ var o=JSON.parse(localStorage.getItem(K)||'{}')||{}; S.forEach(function(s){ var v=o[s]; if(Array.isArray(v)&&typeof v[0]==='string'&&typeof v[1]==='string'&&!no(v[0])) own[s]=[v[0],v[1].slice(0,8)]; }); }catch(e){}
  function no(c){ return !c||/^(Space|Escape|Enter|NumpadEnter|Tab|CapsLock|NumLock|ScrollLock|Pause|PrintScreen|ContextMenu|Insert|F\d+|(Shift|Control|Alt|Meta|OS)(Left|Right)?)$/.test(c); }   /* Space = pause, the others belong to the browser or the computer */
  function norm(c){ return c.replace(/^(Numpad|Digit)(?=\d$)/,'#'); }   /* the top row and the keypad are the same key, as before */
  function slot(c){ for(var i=0;i<3;i++){ var v=own[S[i]]; if(v&&norm(v[0])===norm(c)) return S[i]; } return null; }
  function name(e){ var a={ArrowLeft:'\u2190',ArrowRight:'\u2192',ArrowUp:'\u2191',ArrowDown:'\u2193'}[e.code], d=/^(?:Numpad|Digit)(\d)$/.exec(e.code); if(a) return a; if(d) return d[1]; if(e.key&&e.key.length===1) return e.key.toUpperCase(); return String(e.key||e.code).slice(0,8); }
  function show(s){ return own[s]?own[s][1]:s; }
  function save(){ try{ if(Object.keys(own).length) localStorage.setItem(K,JSON.stringify(own)); else localStorage.removeItem(K); }catch(e){} paint(); }
  function pick(s,e){ var c=e.code, t=slot(c), d=/^(?:Numpad|Digit)(\d)$/.exec(c), free=null; if(!t&&d&&SL[d[1]]&&!own[d[1]]) t=d[1];
    if(t&&t!==s){ free=own[s]?own[s].slice():['Digit'+s,s]; }   /* the key was another swing's: the two trade keys, so no swing is ever without one */
    if(d&&d[1]===s) delete own[s]; else own[s]=[c,name(e)];
    if(free){ if(norm(free[0])==='#'+t) delete own[t]; else own[t]=free; msg='The two swings traded keys.'; } else msg='Saved.'; save(); }
  addEventListener('keydown',function(e){ if(!ok()) return;
    if(pop){ e.stopImmediatePropagation(); if(e.ctrlKey||e.altKey||e.metaKey) return; if(e.code==='Escape'){ e.preventDefault(); if(wait){ wait=null; msg=''; draw(); } else close(); return; }
      if(!wait) return; e.preventDefault(); if(e.repeat||/^(Shift|Control|Alt|Meta)/.test(e.code)) return; if(no(e.code)){ msg='That key can\u2019t be used. Try another one.'; draw(); return; } var s=wait; wait=null; pick(s,e); draw(); return; }
    if(e.__pk||e.ctrlKey||e.altKey||e.metaKey) return; var t=e.target; if(t&&(/^(SELECT|TEXTAREA)$/.test(t.tagName)||t.isContentEditable||(t.tagName==='INPUT'&&!/^(range|checkbox|radio|button)$/.test(t.type)))) return;
    var k=slot(e.code); if(!k) return; e.preventDefault(); e.stopImmediatePropagation(); var n=new KeyboardEvent('keydown',{key:k,code:'Digit'+k,bubbles:true,cancelable:true,composed:true,repeat:e.repeat}); n.__pk=1; (t&&t.dispatchEvent?t:document.body).dispatchEvent(n); },true);
  /* the swing pad shows the picked key in place of 7, 8 or 9 */
  function paint(){ if(!css){ var fold=document.createElement('style'); fold.textContent='@media(max-width:1200px){html:not(.phoneUI) header .titlebox{flex-wrap:wrap!important}}'; document.head.appendChild(fold);   /* smallwin 2026-12-30: in a small window the last button went past the edge of the screen; now it goes to a second line, only when there is no room */ css=document.createElement('style'); document.head.appendChild(css); }
    css.textContent=S.filter(function(s){ return own[s]; }).map(function(s){ var q='html:not(.phoneUI) #keyOv button[data-s="'+SL[s]+'"] b'; return q+'{font-size:0!important}'+q+'::after{content:'+JSON.stringify(own[s][1]).replace(/</g,'\\3c ')+';font-size:'+(own[s][1].length>2?14:20)+'px}'; }).join('');
    if(btn){ var t='Swing keys: '+S.map(show).join(' '); if(btn.textContent!==t) btn.textContent=t; } }
  function close(){ if(!pop) return; pop.remove(); pop=null; wait=null; msg=''; if(mine&&window.__paused&&window.__setPaused) window.__setPaused(false); mine=false; }
  function open(){ if(pop) return; mine=!window.__paused; if(mine&&window.__setPaused) window.__setPaused(true,true); pop=document.createElement('div'); pop.id='pcKeys'; pop.setAttribute('role','dialog');
    pop.style.cssText='position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;background:rgba(4,8,14,.6)'; ['pointerdown','click','wheel'].forEach(function(t){ pop.addEventListener(t,function(e){ e.stopPropagation(); }); });
    pop.addEventListener('click',function(e){ if(e.target===pop) return close(); var b=e.target.closest('button'); if(!b) return; b.blur(); var a=b.dataset.a; if(a==='x') return close(); if(a==='0'){ own={}; wait=null; msg='Back to 7, 8 and 9.'; save(); } else { wait=wait===a?null:a; msg=''; } draw(); }); document.body.appendChild(pop); draw(); }
  function draw(){ if(!pop) return; var B='font:700 16px Inter,system-ui,sans-serif;border-radius:9px;border:1px solid rgba(255,255,255,.4);background:#1c2b3c;color:#fff;cursor:pointer;padding:9px 16px';
    pop.innerHTML='<div style="background:#0d1826;border:2px solid #ffd600;border-radius:14px;padding:18px 22px;width:min(430px,92vw);color:#eef3f1;font:500 15px/1.4 Inter,system-ui,sans-serif"><b style="font-size:20px;color:#ffd600">SWING KEYS</b><div style="margin:4px 0 12px">Click a key, then press the one you want.</div>'
      +S.map(function(s){ return '<div style="display:flex;align-items:center;justify-content:space-between;margin:8px 0"><span>'+WHAT[s]+'</span><button type="button" data-a="'+s+'" style="'+B+';min-width:130px;'+(wait===s?'background:#ffd600;color:#10161d':'')+'"></button></div>'; }).join('')
      +'<div data-m style="min-height:22px;color:#ffd600"></div><div style="display:flex;justify-content:space-between;margin-top:8px"><button type="button" data-a="0" style="'+B+'">Put back 7 8 9</button><button type="button" data-a="x" style="'+B+';background:#ffd600;color:#10161d">Done</button></div></div>';
    S.forEach(function(s){ pop.querySelector('[data-a="'+s+'"]').textContent=wait===s?'Press a key':show(s); }); pop.querySelector('[data-m]').textContent=msg; }
  window.__pcKeys={open:open,close:close,slot:slot};
  function add(){ if(!ok()) return; var tb=document.querySelector('header .titlebox'); if(!tb) return; btn=document.createElement('button'); btn.type='button'; btn.id='pcKeyBtn'; btn.className='menubtn'; btn.title='Pick your own keys for the three swings'; btn.onclick=function(e){ e.stopPropagation(); btn.blur(); open(); }; tb.appendChild(btn); paint(); }
  addEventListener('load',function(){ setTimeout(add,0); });
}catch(e){ console.error('[js/pc-keys.js]',e); } })();
