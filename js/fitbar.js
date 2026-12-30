/* ==== v518 script 140: fitbar 2026-12-14 ==== */
try{
/* fitbar 2026-12-14 */ (function(){
 try{ if(/[?&]mp=1/.test(location.search)) document.documentElement.classList.add('mpOn'); }catch(e){}
 /* noshake 2026-12-30 (Bryan Koehler, DW: "maybe a button at the top goes on and off?"): in a window that is not full screen, with some event names, the whole picture hopped 14 px on every screen refresh. A top bar button wrapped to one more line,
    the page got a hair too tall, a scroll bar came up and made it 15 px narrower, the picture was fitted again, the bar went away, and around again. In the lobby's games the page shows no scroll bar now (it still scrolls), so its width never changes by itself. Test: tests/box-shake/ */
 { var ns=document.createElement('style'); ns.textContent='html.mpOn{scrollbar-width:none}html.mpOn::-webkit-scrollbar{display:none}'; document.head.appendChild(ns); }
 function fit(){ try{ var h=document.querySelector('header'), tb=h&&h.querySelector('.titlebox'), st=document.getElementById('stage'), wr=document.querySelector('.wrap'); if(!h||!st||!wr) return;
   if(tb){ h.style.zoom=''; var avail=wr.getBoundingClientRect().width, need=tb.scrollWidth; if(need>avail+2 && avail>200) h.style.zoom=String(Math.max(0.6,Math.floor(avail/need*1000)/1000)); }
   var cs=getComputedStyle(st); if(cs.position==='fixed'||document.fullscreenElement&&cs.position!=='relative'&&cs.position!=='static'){ st.style.removeProperty('max-width'); st.classList.remove('fitH'); return; }
   var R=st.getBoundingClientRect(), top=R.top+(window.scrollY||0), left=Math.max(240, innerHeight-top-8), w=Math.floor(left*16/9);   /* fitfull 2026-12-14 (DW): use all the height under the top bar (was minus up to 60 px for page bottom padding) */
   var full=wr.getBoundingClientRect().width; if(w<full-1){ st.style.setProperty('max-width',w+'px','important'); st.classList.add('fitH'); document.body.style.paddingBottom='0px'; } else { st.style.removeProperty('max-width'); st.classList.remove('fitH'); document.body.style.paddingBottom=''; }
 }catch(e){} }
 addEventListener('resize',function(){ fit(); setTimeout(fit,120); }); document.addEventListener('fullscreenchange',function(){ setTimeout(fit,60); setTimeout(fit,400); });
 __every(fit,1000); addEventListener('load',function(){ fit(); setTimeout(fit,500); }); try{ new ResizeObserver(function(){ fit(); }).observe(document.documentElement); }catch(e){} try{ if(window.visualViewport) visualViewport.addEventListener('resize',function(){ fit(); }); }catch(e){}   /* fitfull: re-fit whenever the window or the lobby frame changes size */ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fit); else fit();
 window.__fitbar=fit;
 /* Say names -> Menu, next to Announcer: on (DW: everyone gets his list, already the default since v473) */
 var mv=setInterval(function(){ var b=document.getElementById('btnSayNames'), a=document.getElementById('annBtn'); if(!b||!a) return; clearInterval(mv); b.id='btnSayNames'; b.classList.remove('menubtn'); b.removeAttribute('style'); a.after(b); b.style.marginLeft='6px'; },300); setTimeout(function(){ clearInterval(mv); },30000);
 /* Music / Crowd buttons gone from the top bar: the volume sliders turn them on and off (0 = off). Derby only, where they exist. */
 var lastM=null, lastC=null, synced=false;
 __every(function(){ try{ if(!window.__derbyOn||!window.__VOL) return; var bm=document.getElementById('btnMusic'), bc=document.getElementById('btnCrowd'); if(!bm||!bc) return;
   var mOn=/:\s*on/i.test(bm.textContent), cOn=window.__crowdOn?!!window.__crowdOn():/:\s*on/i.test(bc.textContent), V=window.__VOL, vm=V.music==null?1:+V.music, vc=V.crowd==null?1:+V.crowd;
   if(!synced){ synced=true; var ch=false; if(!mOn && vm>0){ V.music=0; vm=0; ch=true; } if(!cOn && vc>0){ V.crowd=0; vc=0; ch=true; } if(mOn && vm<=0) bm.click(); if(cOn && vc<=0) bc.click();   /* voldef: a slider at 0 = that sound off */ if(ch){ try{ localStorage.setItem('sbVol',JSON.stringify(V)); window.__sndRefresh&&window.__sndRefresh(); }catch(e){} } lastM=vm; lastC=vc; return; }
   if(vm!==lastM){ if(vm>0&&!mOn) bm.click(); else if(vm<=0&&mOn) bm.click(); lastM=vm; }
   if(vc!==lastC){ if(vc>0&&!cOn) bc.click(); else if(vc<=0&&cOn) bc.click(); lastC=vc; }
 }catch(e){} },400);
})();
}catch(e){ console.error("[js/fitbar.js #140]",e); }
