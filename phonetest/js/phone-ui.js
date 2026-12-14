/* ==== phoneui 2026-12-14 (phone version, branch only until after the Dec 16 launch): phones and iPads (PHONE_LITE) get a roomier batter screen.
   Computers never get the phoneUI class, so nothing here changes them.
   - the sound sliders strip and the Light Graphics box leave the top bar (sound stays in Menu; phones always draw light)
   - the derby score panel is drawn smaller in the top-right corner so more of the field and the pitch show ==== */
(function(){ try{ if(typeof PHONE_LITE==='undefined' || !PHONE_LITE) return; document.documentElement.classList.add('phoneUI');
  var st=document.createElement('style'); st.id='phoneUiCss';
  st.textContent='html.phoneUI #annVolTop, html.phoneUI #liteTop{display:none!important}'
   +'html.phoneUI #derbyHud{transform:scale(.72);transform-origin:top right}'
   +'html.phoneUI #windChip{transform:scale(.85);transform-origin:top right}';
  document.head.appendChild(st); }catch(e){ try{ console.warn('phoneui',e); }catch(_){} } })();
