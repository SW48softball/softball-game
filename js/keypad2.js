/* ==== v518 script 112: keypad2 2026-12-07: 7 for righties, 9 for lefties, in the overlay and the touch pad (slot stays empty) ==== */
try{
/* keypad2 2026-12-07: 7 for righties, 9 for lefties, in the overlay and the touch pad (slot stays empty) */
__every(function(){ try{ var h=(typeof window.__batHand==='function')?window.__batHand():null; var src7=document.querySelector('.board .zb.sw[data-s="ppL"]'), src9=document.querySelector('.board .zb.sw[data-s="ppR"]');
  var on7=src7?src7.style.display!=='none':true, on9=src9?src9.style.display!=='none':true;
  document.querySelectorAll('#keyOv .kg button[data-s="ppL"]').forEach(function(e){ var v=on7?'':'hidden'; if(e.style.visibility!==v) e.style.visibility=v; });
  document.querySelectorAll('#keyOv .kg button[data-s="ppR"]').forEach(function(e){ var v=on9?'':'hidden'; if(e.style.visibility!==v) e.style.visibility=v; });
  document.querySelectorAll('#touch button[data-pp="L"]').forEach(function(e){ var v=on7?'':'hidden'; if(e.style.visibility!==v) e.style.visibility=v; });
  document.querySelectorAll('#touch button[data-pp="R"]').forEach(function(e){ var v=on9?'':'hidden'; if(e.style.visibility!==v) e.style.visibility=v; });
}catch(e){} },250);
}catch(e){ console.error("[js/keypad2.js #112]",e); }
