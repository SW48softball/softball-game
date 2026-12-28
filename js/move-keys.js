/* move-keys 2026-12-23 (DW): phones and iPads, new swing and Perfect Swing: 7, 8 and 9 are three separate buttons that can be moved, sized and locked.
   The controls are on the screen at the top, not in the Menu. Locked is the normal state: a tap is always a swing.
   Layouts: a = 7 left, 8 on top of 9 right (default) · b = 7 on top of 8 left, 9 right · pad = the old pad · pick = Pick + Swing.
   js/sandbox-derby-ui.js asks __MK.mode() which kind to build, and calls __MK.fill(el, sources) for a and b. Spots are kept on the device. */
(function(){ try{ var R=document.documentElement; if(!R.classList.contains('phoneUI')) return;
  var get=function(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set=function(k,v){ try{ v==null?localStorage.removeItem(k):localStorage.setItem(k,v); }catch(e){} };
  var KS=['ppL','power','ppR'], LAY={a:[['ppL'],['power','ppR']],b:[['ppL','power'],['ppR']]}, SZ=[0.75,0.88,1,1.15,1.3,1.5], EL=null, open=false, dr=null, mine=false, bar=null, btn=null;
  var on=function(){ return !!((window.__NSW&&window.__NSW.on)||window.__PURE); };
  var lay=function(){ var v=get('sbKeyLay'); return v==='a'||v==='b'||v==='pad'||v==='pick'?v:(get('sbSplitKeys')==='2'?'pick':'a'); };
  var size=function(){ var i=parseInt(get('sbKeySize'),10); return i>=0&&i<SZ.length?i:2; };
  var spots=function(){ try{ var o=JSON.parse(get(pk())||'null'); return o&&typeof o==='object'?o:{}; }catch(e){ return {}; } };
  var safe=function(s){ var d=safe.d; if(!d){ d=safe.d=document.createElement('div'); d.style.cssText='position:fixed;visibility:hidden;pointer-events:none;left:0;top:0;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.appendChild(d); } return parseFloat(getComputedStyle(d)['padding'+s])||0; };
  var css=document.createElement('style'); css.textContent='.kFree button{position:fixed;z-index:58;box-sizing:border-box;margin:0;padding:4px 3px;min-height:0;touch-action:none;background:rgba(8,14,24,.45);border:1.5px solid rgba(255,255,255,.5);border-radius:14px;display:flex;flex-direction:column;justify-content:center;align-items:center}'
   +'.kFree button:active{background:rgba(255,214,0,.55)}'
   +'html.kFreeOn:not(.phField) #phHud:not(.mvd){right:var(--kfr,146px)!important}html.kFreeOn:not(.phField) #wuTag,html.kFreeOn:not(.phField) #ctBox{margin-left:var(--kfl,0px)}'
   +'html.kFreeOn.kTall:not(.phField) #phHud:not(.mvd){bottom:auto!important;top:var(--kht)!important}'
   +'html.kMove #pauseBanner{display:none!important}html.kMove .kFree button{border:3px dashed #ffd600;background:rgba(8,14,24,.75);z-index:9001}html.kMove .kFree button.dg{border-style:solid;background:rgba(255,214,0,.35)}'
   +'html.kUp .kPick .kL,html.kUp .kPick .kR{top:calc(var(--kub) + 14px)!important;bottom:auto!important;transform:scale(var(--kus))!important;transform-origin:0 0}html.kUp .kPick .kR{transform-origin:100% 0}html.kUp #keyOv:not(.kSplit) .kg{zoom:var(--kus)}'   /* spotkeep 2026-12-28: held tall, Pick + Swing and the pad also stand right under the picture, at a size a thumb can hit (Pick + Swing was at the bottom of the screen) */
   +'#mkBtn{pointer-events:auto;font:700 13px/1.1 Inter,system-ui,sans-serif;padding:6px 10px;border-radius:9px;border:1px solid rgba(255,255,255,.35);background:#15202c;color:#fff;white-space:nowrap}'
   +'#mkBar{visibility:visible!important;position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 6px);transform:translateX(-50%);z-index:9002;display:flex;gap:7px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:96vw;background:#0d1826;border:2px solid #ffd600;border-radius:12px;padding:7px 10px;color:#fff;font:700 14px/1.15 Inter,system-ui,sans-serif}'
   +'#mkBar button,#mkBar select{font:700 14px/1.1 Inter,system-ui,sans-serif;min-height:40px;padding:4px 12px;border-radius:9px;border:1px solid rgba(255,255,255,.45);background:#1c2b3c;color:#fff}#mkBar .ok{background:#ffd600;color:#10161d;border-color:#ffd600}#mkBar .hint{flex-basis:100%;text-align:center;font-weight:600;font-size:12.5px;color:#cfe2f5}'; document.head.appendChild(css);
  /* tall 2026-12-23 (DW: "when you go from short to tall ... the swing pad buttons don't go with it"): held tall, the picture is at the top with
     empty space under it. The buttons then stand right under the picture, bigger (the page is drawn smaller there), with the Points box below them.
     Moved spots are kept apart for tall and wide. */
  function pic(){ var g=document.getElementById('stage'); return g?g.getBoundingClientRect():{left:0,top:0,width:innerWidth,bottom:innerHeight}; }
  function tall(){ return innerHeight>innerWidth && innerHeight-pic().bottom>230; }
  function pk(){ return 'sbKeyPos_'+lay()+(tall()?'_t2':''); }   /* t2 = spotkeep 2026-12-28: the first tall spots could be saved while zoomed on an iPhone, far below the picture, so tall starts from the normal places once */
  function tk(){ return tall()?Math.max(1,Math.min(2.2,0.9*innerWidth/Math.min(screen.width||innerWidth,screen.height||innerWidth))):1; }
  /* the middle of the screen, where the pitch comes down, and the top bar stay clear */
  function top0(){ return Math.round(Math.min(142,innerHeight*0.3)); }   /* under the Move bar */
  function fit(x,y,w,h){ var W=innerWidth, H=innerHeight, l=safe('Left')+4, r=W-safe('Right')-4, t=top0(), b=H-safe('Bottom')-4; if(tall()){ var P=pic(); return [Math.max(l,Math.min(r-w,x)),Math.max(P.top+(P.bottom-P.top)*0.3,Math.min(b-h,y))]; }   /* anywhere under the picture, and since 2026-12-28 on its lower part too: they jumped back when dropped there */
    var gl=Math.max(l+w,W*0.36), gr=Math.min(r-w,W*0.64);
    if(x+w/2<W/2) x=Math.max(l,Math.min(gl-w,x)); else x=Math.min(r-w,Math.max(gr,x)); return [x,Math.max(t,Math.min(b-h,y))]; }
  function dims(){ var s=SZ[size()]*tk(), T=tall(), w=Math.min(innerWidth*0.3,132*s), h=Math.min((innerHeight-(T?pic().bottom+60:top0())-26)/2,92*s); return [Math.round(w),Math.round(h),s]; }
  function hit(a,b,g){ return a[0]<b[0]+b[2]+g&&a[0]+a[2]+g>b[0]&&a[1]<b[1]+b[3]+g&&a[1]+a[3]+g>b[1]; }
  function boxes(){ var D=dims(), w=D[0], h=D[1], L=LAY[lay()]||LAY.a, sp=spots(), W=innerWidth, H=innerHeight, out={}, stack=2*h+10, mid=tall()?pic().bottom+14+stack/2:Math.max(top0()+stack/2,H/2), b=mid+stack/2;   /* DW 12-23: halfway up each side */
    L.forEach(function(col,side){ col.forEach(function(s,i){ var x=side?W-safe('Right')-10-w:safe('Left')+10, y=col.length===2?b-stack+i*(h+10):mid-h/2, v=sp[s];
      if(v&&isFinite(v[0])&&isFinite(v[1])){ x=v[0]*W-w/2; y=v[1]*H-h/2; } var q=fit(x,y,w,h); out[s]=[q[0],q[1],w,h]; }); });
    /* a bigger size or a smaller screen must never put one button on another */
    for(var n=0;n<6;n++) for(var i=0;i<3;i++) for(var j=i+1;j<3;j++){ var A=out[KS[i]], B=out[KS[j]]; if(!A||!B||!hit(A,B,5)) continue; var up=A[1]<=B[1]?A:B, dn=up===A?B:A, need=up[1]+h+6-dn[1], q2=fit(dn[0],dn[1]+need,w,h); dn[1]=q2[1]; if(hit(up,dn,5)) up[1]=fit(up[0],dn[1]-h-6,w,h)[1]; }
    return out; }
  /* zoom 2026-12-24 (JCarbz19xx, phone: "the daily challenge ... only gave 1 hit option"; all of his 19 saved swings were a 7): held upright, two fingers can make
     the page bigger, and then the right side, with 8 and 9, is off the screen. The buttons stay where they are on the glass, the same size, however far the page is zoomed. */
  var V=window.visualViewport;
  function zm(){ if(!V||!V.width) return null; var k=Math.min(1,V.width/innerWidth), x=V.offsetLeft, y=V.offsetTop; return k<0.97||x>2||y>2?[k,x,y]:null; }
  function glass(x,y){ var Z=zm(); return Z?[(x-Z[1])/Z[0],(y-Z[2])/Z[0]]:[x,y]; }   /* spotkeep 2026-12-28: a point on the page -> the same point on the unzoomed screen, so buttons moved while zoomed are saved right */
  function place(){ if(!EL||!EL.isConnected) return; var o=boxes(), D=dims(), Z=zm(), lm=0, rm=0, H=innerHeight, sg=document.getElementById('stage'), S=sg?sg.getBoundingClientRect():{left:0,width:innerWidth,bottom:H}; EL.querySelectorAll('button').forEach(function(b){ var q=o[b.dataset.s]; if(!q||(dr&&dr.b===b)) return; var c=b.style, k=Z?Z[0]:1, L=Math.round(q[0]*k+(Z?Z[1]:0))+'px', T=Math.round(q[1]*k+(Z?Z[2]:0))+'px', w=Math.round(D[0]*k)+'px', h=Math.round(D[1]*k)+'px', f=Math.max(11,Math.round(13.5*D[2]))*k+'px';
      if(c.left!==L) c.left=L; if(c.top!==T) c.top=T; if(c.width!==w) c.width=w; if(c.height!==h) c.height=h; if(c.fontSize!==f) c.fontSize=f; var n=b.querySelector('b'); if(n){ var nf=Math.round(32*D[2])*k+'px'; if(n.style.fontSize!==nf) n.style.fontSize=nf; }
      if(q[0]+q[2]/2<innerWidth/2){ if(q[1]+q[3]>S.bottom-130&&q[1]<S.bottom) lm=Math.max(lm,q[0]+q[2]); } else if(q[1]+q[3]>H-110) rm=Math.max(rm,innerWidth-safe('Right')-q[0]); });
    var T=tall(), low=0; if(T){ for(var z in o) low=Math.max(low,o[z][1]+o[z][3]); low=Math.round(Math.max(low,pic().bottom)+34); if(low>H-60) T=false; }   /* 34: the wind chip sits on top of the Points box */
    if(R.classList.contains('kTall')!==T) R.classList.toggle('kTall',T); if(T) R.style.setProperty('--kht',low+'px');
    R.style.setProperty('--kfl',Math.round(Math.max(0,lm+8-S.left-Math.max(10,S.width*0.025)))+'px'); R.style.setProperty('--kfr',rm?'calc(env(safe-area-inset-right,0px) + '+Math.round(rm+8)+'px)':'10px'); }
  function arm(){ if(!EL) return; EL.querySelectorAll('button').forEach(function(b){ b.__lab=b.__o; b.__src=open?null:b.__o; }); }   /* no __src = phone-ui.js does not swing on a touch */
  function fill(el,by){ EL=el; el.classList.add('kSplit','kFree'); KS.forEach(function(s){ var o=by[s]; if(!o) return; var b=document.createElement('button'); b.type='button'; b.dataset.s=s; b.__o=o; b.innerHTML=o.innerHTML; b.__h=o.innerHTML; el.appendChild(b);
      b.onclick=function(e){ e.stopPropagation(); if(open) return; o.click(); b.blur(); };
      b.addEventListener('pointerdown',function(e){ if(!open) return; var r=b.getBoundingClientRect(); var o=glass(r.left,r.top), p=glass(e.clientX,e.clientY); dr={b:b,dx:p[0]-o[0],dy:p[1]-o[1],x:o[0],y:o[1],q:o}; b.classList.add('dg'); try{ b.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); e.stopPropagation(); });
      b.addEventListener('pointermove',function(e){ if(!dr||dr.b!==b) return; var D=dims(), p=glass(e.clientX,e.clientY), q=dr.q=fit(p[0]-dr.dx,p[1]-dr.dy,D[0],D[1]), Z=zm()||[1,0,0]; b.style.left=q[0]*Z[0]+Z[1]+'px'; b.style.top=q[1]*Z[0]+Z[2]+'px'; e.preventDefault(); });
      var end=function(){ if(!dr||dr.b!==b) return; var d=dr, D=dims(), w=D[0], h=D[1]; dr=null; b.classList.remove('dg'); var me=[d.q[0],d.q[1],w,h], o=boxes(), ot=KS.filter(function(k){ return k!==s&&o[k]; }).map(function(k){ return o[k]; }), clear=function(q){ return !ot.some(function(p){ return hit(q,p,5); }); };
        if(!clear(me)){ var best=null; ot.forEach(function(p){ [[me[0],p[1]-h-8],[me[0],p[1]+p[3]+8],[p[0]-w-8,me[1]],[p[0]+p[2]+8,me[1]]].forEach(function(c){ var f=fit(c[0],c[1],w,h), q=[f[0],f[1],w,h], k=Math.hypot(q[0]-me[0],q[1]-me[1]); if(clear(q)&&(!best||k<best[1])) best=[q,k]; }); }); me=best?best[0]:[d.x,d.y,w,h]; }
        var sp={}; KS.forEach(function(k){ var q=k===s?me:o[k]; if(q) sp[k]=[+((q[0]+q[2]/2)/innerWidth).toFixed(4),+((q[1]+q[3]/2)/innerHeight).toFixed(4)]; }); set(pk(),JSON.stringify(sp)); place(); };
      b.addEventListener('pointerup',end); b.addEventListener('pointercancel',end); }); arm(); place(); }
  function lock(){ if(!open) return; open=false; dr=null; R.classList.remove('kMove'); if(bar){ bar.remove(); bar=null; } arm(); place(); if(mine&&window.__paused&&window.__setPaused) window.__setPaused(false); mine=false; }
  function unlock(){ if(open) return; open=true; mine=!window.__paused; if(mine&&window.__setPaused) window.__setPaused(true); R.classList.add('kMove'); R.classList.remove('open'); arm();
    bar=document.createElement('div'); bar.id='mkBar'; bar.innerHTML='<select aria-label="Layout"><option value="a">7 left · 8 over 9 right</option><option value="b">7 over 8 left · 9 right</option><option value="pad">One pad</option><option value="pick">Pick + Swing</option></select><button type="button" data-m="-" aria-label="Smaller">Smaller</button><button type="button" data-m="+" aria-label="Bigger">Bigger</button><button type="button" data-m="0">Put back</button><button type="button" data-m="ok" class="ok">🔒 Lock</button><div class="hint"></div>';
    var hint=function(){ var l=lay(); bar.querySelector('.hint').textContent=l==='a'||l==='b'?'Drag 7, 8 and 9 where you want them, then press Lock.':l==='pad'?'Drag the pad by its edge, then press Lock.':'Tap 7, 8 or 9 to pick, then SWING. Press Lock to play.', bar.querySelectorAll('[data-m="-"],[data-m="+"]').forEach(function(b){ b.style.display=l==='a'||l==='b'?'':'none'; }); };
    var sel=bar.querySelector('select'); sel.value=lay(); sel.onchange=function(){ set('sbKeyLay',sel.value); sel.blur(); hint(); };
    bar.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; e.stopPropagation(); var m=b.dataset.m; if(m==='ok') return lock(); if(m==='0'){ set(pk(),null); set('sbKeySize',null); if(lay()==='pad'){ ['sbXY_keyOv_swingL','sbXY_keyOv_swingR'].forEach(function(k){ set(window.__spotK?window.__spotK(k):k,null); }); } } else set('sbKeySize',Math.max(0,Math.min(SZ.length-1,size()+(m==='+'?1:-1)))); place(); });
    document.body.appendChild(bar); zoom(); hint(); }
  function zoom(){ if(!bar) return; var k=tk(), Z=zm(), s=bar.style; s.zoom=k>1?k:''; s.maxWidth=k>1?(96/k)+'vw':''; s.transformOrigin=Z?'0 0':''; s.left=Z?'0':''; s.top=Z?'0':'';
    if(Z){ var r=bar.offsetWidth*(k>1?k:1); s.transform='translate('+(Z[1]+(innerWidth-r)/2*Z[0])/(k>1?k:1)+'px,'+(Z[2]+6*Z[0])/(k>1?k:1)+'px) scale('+Z[0]+')'; } else s.transform=''; }   /* zoomed: the bar follows the glass like the buttons */
  /* the pad and Pick + Swing buttons must not swing while the bar is open either */
  window.addEventListener('pointerdown',function(e){ if(!open||!e.target.closest) return; var b=e.target.closest('#keyOv button'); if(b&&!b.closest('.kFree')&&(b.__src||b.classList.contains('kGo'))){ e.preventDefault(); e.stopImmediatePropagation(); } },true);
  window.addEventListener('click',function(e){ if(!open||!e.target.closest) return; var b=e.target.closest('#keyOv button'); if(b&&!b.closest('.kFree')&&(b.__src||b.classList.contains('kGo'))){ e.preventDefault(); e.stopImmediatePropagation(); } },true);
  window.__MK={mode:function(){ if(!on()) return null; var l=lay(); return l==='pad'?0:l==='pick'?2:3; }, fill:fill, place:place, lock:lock, unlock:unlock, get open(){ return open; }};
  __every(function(){ var act=on()&&R.classList.contains('derbyOn'), free=act&&!!(EL&&EL.isConnected); if(!btn&&act){ var tb=document.querySelector('header .titlebox'); if(tb){ btn=document.createElement('button'); btn.type='button'; btn.id='mkBtn'; btn.title='Move, size and lock the 7, 8 and 9 buttons'; btn.textContent='🔒 Move 7 8 9'; btn.onclick=function(e){ e.stopPropagation(); btn.blur(); unlock(); }; tb.appendChild(btn); } }
    if(btn){ var v=act&&!open?'':'none'; if(btn.style.display!==v) btn.style.display=v; } var w=document.getElementById('swKeysWrap'); if(w){ var d=act?'none':''; if(w.style.display!==d) w.style.display=d; }
    var up=act&&!free&&tall(); if(R.classList.contains('kUp')!==up) R.classList.toggle('kUp',up); if(up){ R.style.setProperty('--kub',Math.round(pic().bottom)+'px'); R.style.setProperty('--kus',tk().toFixed(2)); }
    if(R.classList.contains('kFreeOn')!==free) R.classList.toggle('kFreeOn',free); if(open&&(!act||!window.__paused)){ mine=false; lock(); } if(free) place(); },200);
  addEventListener('resize',function(){ dr=null; zoom(); place(); });
  if(V) ['resize','scroll'].forEach(function(n){ V.addEventListener(n,function(){ zoom(); place(); }); });
}catch(e){ console.error('[js/move-keys.js]',e); } })();
