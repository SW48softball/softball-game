/* adcount 2027-01-01 (DW: "count clicks on ads"): counts clicks on sponsors' ads, and how often an ad was really on the screen. Used by the lobby and the game.
   __adHit(id,'c') = a click, 'v' = a view. They wait in localStorage sbAdQ; the lobby adds them to users/<uid>/timing/ads/<id>_c and <id>_v (adUp in lobby/lobby.js), never while somebody hits.
   ids: ev = the "Events presented by Juno" banner, card_<website> = a lobby card with a sponsor's link, load = the Juno loading screen, shout = the crowd's "Swing Juno!" (js/juno-shout.js), jim = the Uncle Jimmy flyer, f_<sign> = a sign clicked on the field.
   Lobby views: at least half of the ad on top on the screen for a second; it counts again only after it was gone. */
(function(){ try{
  var L=window.localStorage, K='sbAdQ', last={};
  var add=window.__adHit=function(id,k){ try{ id=String(id).toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,40); var t=Date.now(), n=id+'_'+(k==='v'?'v':'c');
    if(k!=='v'){ if(t-(last[n]||0)<1000) return; last[n]=t; }   /* a double click is one click */
    var q={}; try{ q=JSON.parse(L.getItem(K)||'{}')||{}; }catch(e){} q[n]=(q[n]||0)+1; L.setItem(K,JSON.stringify(q)); }catch(e){} };
  var ADS='#evJuno,#lbCardRot a[href],#jimFly .jfGo';
  var idOf=function(el){ if(el.id==='evJuno') return 'ev'; if(el.classList.contains('jfGo')) return 'jim';
    try{ var h=new URL(el.href).hostname.replace(/^www\./,''); return /(^|\.)dwslowpitch\.com$/.test(h)||!/^https:/.test(el.href)?'':'card_'+h; }catch(e){ return ''; } };
  var hit=function(e){ if(e.type==='auxclick' && e.button!==1) return; var a=e.target.closest && e.target.closest(ADS), id=a && idOf(a); if(id) add(id,'c'); };
  document.addEventListener('click',hit,true); document.addEventListener('auxclick',hit,true);   /* auxclick = the middle button */
  if(!document.getElementById('evJuno')) return;   /* the game: only __adHit */
  var on={};
  setInterval(function(){ var now={}; if(!document.hidden && !document.documentElement.classList.contains('lcPlay')) [].forEach.call(document.querySelectorAll(ADS),function(a){ var id=idOf(a); if(!id) return;
      var r=(a.querySelector('img.lcImg')||a).getBoundingClientRect(), x0=Math.max(0,r.left), x1=Math.min(innerWidth,r.right), y0=Math.max(0,r.top), y1=Math.min(innerHeight,r.bottom);
      if(!(r.width>0&&r.height>0) || x1<=x0 || y1<=y0 || (x1-x0)*(y1-y0)<r.width*r.height/2) return;
      var t=document.elementFromPoint((x0+x1)/2,(y0+y1)/2); if(!t || !a.contains(t)) return;   /* something lies over it */
      now[id]=(on[id]||0)+1; if(now[id]===2) add(id,'v'); }); on=now; },1000);
}catch(e){ console.error('[ad-count]',e); } })();
