/* ==== v518 script 50 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/home-extras.js #50]",e); }
/* ==== v518 script 51: menuresume_2026-11-24: DW: after picking anything in the Menu, the game / batting practice / derby carries on by itself ==== */
try{
/* menuresume_2026-11-24: DW: after picking anything in the Menu, the game / batting practice / derby carries on by itself */
(function(){
  const NOCLOSE=/^(btnMenu|btnNewGame|btnHome)$/;   /* these open the home screen themselves */
  let pickT=0, keepHome=false;
  function resume(){ const hd=document.querySelector('header'); if(hd && hd.classList.contains('open')){ const mb=document.getElementById('btnMenu'); if(mb) mb.click(); }
    try{ const busy=document.getElementById('phTips') || document.getElementById('recView') || document.getElementById('tsWrap') || (document.getElementById('boxWrap') && !document.getElementById('boxWrap').hidden) || document.getElementById('teamPick');
      if(!busy && window.__paused && window.__setPaused) window.__setPaused(false); }catch(e){} }
  function picked(el){ if(!el || !el.closest) return; const bar=el.closest('header .viewbar'); if(!bar) return; if(el.closest('summary')) return;
    const bt=el.closest('button'); if(bt && (bt.classList.contains('fpBtn') || bt.classList.contains('turfbtn') || bt.id==='btnStadium' || bt.id==='btnParkEdit')) return;   /* bpmenu 2026-12-18 (DW): a button that only OPENS a picker (Field, Turf, Build Field) keeps the game paused and the Menu open */
    const id=(el.closest('button')||el).id||''; if(NOCLOSE.test(id)){ keepHome=true; return; } keepHome=false; pickT=Date.now(); setTimeout(resume,120); }
  document.addEventListener('change',e=>{ const t=e.target; if(t && /SELECT|INPUT/.test(t.tagName) && t.type!=='text') picked(t); },true);
  document.addEventListener('click',e=>{ const b=e.target && e.target.closest && e.target.closest('button'); if(b) picked(b); },true);
  /* a pick that reloads the page (field, uniforms, turf, wall...) goes straight back to the same game, BP or derby: no home screen */
  const go=()=>{ if(!keepHome && Date.now()-pickT<6000){ try{ sessionStorage.setItem('sbHomeGo','1'); }catch(e){} } };
  addEventListener('pagehide',go); addEventListener('beforeunload',go);
})();
}catch(e){ console.error("[js/home-extras.js #51]",e); }
/* ==== v518 script 52 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/home-extras.js #52]",e); }
/* ==== v518 script 53: __fieldPics ==== */
try{
/*__fieldPics*/
/* DW 2026-11-24: "put a batter/pitcher picture that is popoutable and a full field picture that is popoutable next to each field we can pick from."
   Every field list (Menu > Pick Field and the home screen Field box) becomes a picture list: each row shows a small batter's-eye picture and a
   small full-field picture next to the name. Point at (or tap) a picture and it pops out big; click the name to pick the field.
   Pictures live outside the page in parks/pics/<id>_plate.jpg, <id>_field.jpg (small) and <id>_plate_big.jpg, <id>_field_big.jpg (pop-out). */
(function(){
  const DIR='parks/pics/';
  /* fieldpics 2026-12-18: bump a field's number when its pictures are re-shot, so browsers fetch the new ones */
  window.__PICV=window.__PICV||{ana:2,arl:2,cle:2,wvc:2,hou:2,houReal:3,tgtk:2,lv:2,lv2:2,cin:2,cin2:2,deaReal:2,dea2Real:2,ssp:2,sspReal:2,ssp2Real:2,wvcReal:2,ssp4:2,jack:3,cleReal:2};
  /* DW 2026-11-24: greyed out, can't be picked until we work on them */
  const OFF=new Set(['arlReal','bakReal','csReal','cs2Real','comReal','llp','llpReal']);
  /* DW 2026-12-15: the Home Run Derby uses only these 19 fields (home screen derby list and the in-game Menu while a derby is on) */
  /* lv v758: re-shipped so the CDN gets a fresh hash with Las Vegas in the list */
  const DERBY=window.__DERBY_PARKS=new Set(['ana','arl','aubReal','cs3','ber','ber2','cin','cin2','pif','pif2','cle','cleReal','coltReal','colt','deaReal','dea2Real','dea','fen65Real','fen','hou','houReal','gvl','grif','tok','tor','polo','swe','swe2','fod','night','osc','sspReal','ssp2Real','wvcReal','wvc','mai','jack','met','lv','lv2']); try{ if(Date.now()>=Date.UTC(2026,11,29,16) || window.__PARK==='wds') DERBY.add('wds'); }catch(e){} /* wdsat 2026-12-28 (DW): Woodside comes out Tue Dec 29 11 AM ET */ try{ if(localStorage.getItem('sbOwner')==='1' || window.__PARK==='pap') DERBY.add('pap'); }catch(e){}   /* papdw 2026-12-27 (DW): Papa Magoos Dome shows only for the owner for now (or while it is being played) */
  /* sspgone 2026-12-29 (DW): Sandy Springs #3 (Built) and (Built, photo ground) are in no field list any more (day and night are real 3D now). It still loads for old events and saved games; while it is being played its row shows. */
  const GONE=new Set(['ssp','ssp4']);
  const derbyNow=id=>{ if(id==='hsPark'){ const r=document.querySelector('input[name=hsType]:checked'), s=document.getElementById('hsType'); return (r?r.value:s?s.value:'')==='derby'; } return !!window.__derbyOn; };
  const derbyFilter=()=>{ for(const id of ['hsPark','selPark']){ const sel=document.getElementById(id); if(!sel) continue; const on=derbyNow(id);
      for(const o of sel.options){ const h=on && !DERBY.has(o.value) || GONE.has(o.value) && !o.selected; if(o.hidden!==h) o.hidden=h; }
      if(id==='hsPark'){ const was=sel.__dbOn; sel.__dbOn=on;   /* DW 2026-12-15: the derby starts on Champ Stadium */
        if(on && (was!==true) && sel.value!=='cs3' || on && !DERBY.has(sel.value)){ sel.value='cs3'; sel.dispatchEvent(new Event('change',{bubbles:true})); } } } };
  __every(derbyFilter,400);   /* llpoff 2026-12-07 */
  const css=document.createElement('style'); css.textContent=`
.fpBtn{font:inherit;background:#18222e;color:inherit;border:1px solid #2c3a4a;border-radius:6px;padding:3px 8px;cursor:pointer;max-width:340px;text-align:left;display:inline-flex;flex-direction:column;gap:1px}
.fpBtn:hover{border-color:#6fb4ff}
.fpBtn .fpName{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:320px}
.fpBtn .fpMore{font-size:11px;color:#ff5a63;white-space:nowrap}
.fpPan{position:fixed;z-index:9000;background:#121821;border:1px solid #2a3442;border-radius:8px;overflow:auto;padding:4px;width:min(560px,96vw);box-shadow:0 8px 28px rgba(0,0,0,.55)}
.fpRow{display:flex;align-items:center;gap:6px;padding:4px;border-radius:6px;cursor:pointer;color:#dfe6ee;font-size:13px;line-height:1.25}
.fpRow:hover{background:#1f2b3a}.fpRow.on{background:#24364c;outline:1px solid #3d6a9a}
.fpRow img{width:96px;height:54px;object-fit:cover;border-radius:4px;flex:none;background:#0b1016;border:1px solid #2c3a4a;cursor:zoom-in}
.fpRow img:hover{border-color:#6fb4ff}
.fpRow span{flex:1;min-width:0}
.fpRow.fpOff{opacity:.38;cursor:not-allowed;filter:grayscale(1)}.fpRow.fpOff:hover{background:none}
.fpBig{position:fixed;z-index:9001;width:min(720px,62vw);border-radius:8px;border:2px solid #ff4d5a;box-shadow:0 10px 36px rgba(0,0,0,.7);pointer-events:none;background:#0b1016}
.fpBig.pinned{pointer-events:auto;cursor:zoom-out;left:50%!important;top:50%!important;transform:translate(-50%,-50%);width:min(1100px,94vw)}
.fpCap{position:fixed;z-index:9002;background:#0b1016cc;color:#ff4d5a;font-size:13px;padding:2px 8px;border-radius:4px;pointer-events:none}
@media (hover:none){.fpRow img{width:84px;height:47px}}`;
  document.head.appendChild(css);

  const big=document.createElement('img'), cap=document.createElement('div');
  big.className='fpBig'; big.hidden=true; big.alt=''; cap.className='fpCap'; cap.hidden=true;
  const hideBig=()=>{ big.hidden=true; cap.hidden=true; big.classList.remove('pinned'); };
  big.onclick=e=>{ e.stopPropagation(); hideBig(); };
  const showBig=(src,label,near,pin)=>{ big.src=src; big.hidden=false; cap.textContent=label; cap.hidden=false; big.classList.toggle('pinned',!!pin);
    if(pin){ big.style.left=''; big.style.top=''; requestAnimationFrame(()=>{ const r=big.getBoundingClientRect(); cap.style.left=(r.left+8)+'px'; cap.style.top=(r.top+8)+'px'; }); return; }
    const w=Math.min(720,innerWidth*0.62), h=w*822/1463, n=near.getBoundingClientRect(), pan=near.closest('.fpPan').getBoundingClientRect();
    const left=pan.right+8+w<innerWidth?pan.right+8:Math.max(4,pan.left-8-w);
    const top=Math.max(4,Math.min(innerHeight-h-8,n.top-h/3));
    big.style.left=left+'px'; big.style.top=top+'px'; cap.style.left=(left+8)+'px'; cap.style.top=(top+8)+'px'; };

  function build(sel){
    if(!sel || sel.__fp) return; sel.__fp=true;
    [...sel.options].forEach(o=>{ if(OFF.has(o.value)) o.disabled=true; });
    const btn=document.createElement('button'), pan=document.createElement('div');
    btn.type='button'; btn.className='fpBtn'; pan.className='fpPan'; pan.hidden=true;
    /* short name + an arrow and "pick" so it reads as a list (DW 2026-11-24 thought there was only 1 field); re-read every second because the game sets the value without a change event */
    const label=()=>{ const o=sel.selectedOptions[0]; const t=(o?o.textContent:'Field').replace(/ \(LF.*/,''); if(btn.__t!==t){ btn.__t=t; btn.innerHTML=''; const a=document.createElement('span'); a.className='fpName'; a.textContent=t; const c=document.createElement('span'); c.className='fpMore'; { const on=[...sel.options].filter(x=>!x.disabled && !GONE.has(x.value)).length, off=[...sel.options].filter(x=>x.disabled).length; c.textContent='Pick from '+on+' playable fields'+(off?' ('+off+' greyed out, coming later)':'')+' ▾'; } btn.append(a,c); } };
    __every(label,1000);
    sel.style.display='none'; sel.parentNode.insertBefore(btn,sel.nextSibling); document.body.appendChild(pan); label();
    sel.addEventListener('change',label);
    const fill=()=>{ pan.innerHTML='';
      try{ derbyFilter(); }catch(e){}
      [...sel.options].forEach(o=>{ if(o.hidden) return; const r=document.createElement('div'); r.className='fpRow'+(o.value===sel.value?' on':'');
        const nm=o.textContent;
        [['plate','Batter and pitcher view'],['field','Full field']].forEach(([v,t])=>{ const im=document.createElement('img'); im.loading='lazy'; im.alt=t; im.title=t+' (click to pop out)';
          im.src=DIR+o.value+'_'+v+'.jpg'+((window.__PICV||{})[o.value]?'?v='+window.__PICV[o.value]:''); im.onerror=()=>{ im.style.visibility='hidden'; };
          const bigSrc=DIR+o.value+'_'+v+'_big.jpg'+((window.__PICV||{})[o.value]?'?v='+window.__PICV[o.value]:'');
          im.onmouseenter=()=>{ if(!big.classList.contains('pinned')) showBig(bigSrc,nm.replace(/ \(LF.*/,'')+' - '+t,im,false); };
          im.onmouseleave=()=>{ if(!big.classList.contains('pinned')) hideBig(); };
          im.onclick=e=>{ e.stopPropagation(); showBig(bigSrc,nm.replace(/ \(LF.*/,'')+' - '+t,im,true); };
          r.appendChild(im); });
        const sp=document.createElement('span'); sp.textContent=nm+(OFF.has(o.value)?'  (coming later)':''); r.appendChild(sp);
        if(OFF.has(o.value)){ r.classList.add('fpOff'); r.onclick=e=>e.stopPropagation(); pan.appendChild(r); return; }
        r.onclick=()=>{ pan.hidden=true; hideBig(); if(o.value!==sel.value){ sel.value=o.value; sel.dispatchEvent(new Event('change',{bubbles:true})); } label(); };
        pan.appendChild(r); }); };
    btn.onclick=e=>{ e.preventDefault(); e.stopPropagation(); if(!pan.hidden){ pan.hidden=true; hideBig(); return; }
      fill(); pan.hidden=false; const b=btn.getBoundingClientRect(), w=Math.min(560,innerWidth*0.96);
      pan.style.left=Math.max(4,Math.min(innerWidth-w-4,b.left))+'px';
      const below=innerHeight-b.bottom-12, above=b.top-12;
      if(below>=260 || below>=above){ pan.style.top=(b.bottom+4)+'px'; pan.style.bottom=''; pan.style.maxHeight=Math.max(160,below)+'px'; }
      else { pan.style.top=''; pan.style.bottom=(innerHeight-b.top+4)+'px'; pan.style.maxHeight=above+'px'; }
      const on=pan.querySelector('.on'); if(on) on.scrollIntoView({block:'nearest'}); };
    document.addEventListener('mousedown',e=>{ if(!pan.hidden && !pan.contains(e.target) && e.target!==btn && e.target!==big){ pan.hidden=true; hideBig(); } },true);
    addEventListener('keydown',e=>{ if(e.key==='Escape' && (!pan.hidden || !big.hidden)){ pan.hidden=true; hideBig(); } });
    /* the home screen goes away when the game starts: take the list with it */
    const gone=new MutationObserver(()=>{ if(!document.contains(sel)){ pan.remove(); gone.disconnect(); } }); gone.observe(document.body,{childList:true,subtree:true});
  }
  const scan=()=>{ ['selPark','hsPark'].forEach(id=>{ const s=document.getElementById(id); if(s && !s.__fp) try{ build(s); }catch(e){ console.error('field pics',e); } }); };
  const go=()=>{ document.body.appendChild(big); document.body.appendChild(cap); scan(); new MutationObserver(scan).observe(document.body,{childList:true,subtree:true}); };
  if(document.body) go(); else addEventListener('DOMContentLoaded',go);
})();


}catch(e){ console.error("[js/home-extras.js #53]",e); }
