/* inapptip 2026-12-18 (DW: "let the people playing inside a facebook browser [know] they should play outside of it" -> a friendly tip, not a block).
   Facebook / Messenger / Instagram (and similar) in-app browsers get a small closable strip at the TOP edge of the screen with the steps for
   this phone (iPhone or Android) plus a Copy link button. Used by the game page and the lobby (lobby loads ../js/inapp-tip.js).
   - Never in the middle of the screen. In the game it shows only before the first pitch is on its way, then goes away by itself.
   - Close (X) hides it for the rest of the day (localStorage sbInAppTip = today's date).
   - Nothing at all for normal browsers, Home Screen apps or computers.
   inappbox 2026-12-31 (DW: "remind facebook browser people that they are inside facebook and the game is better ... show them how to save it to
   their homescreen or play on computer"): in the LOBBY it is a box with numbered steps instead of the strip, once a day, and Brodie says it (on the
   first tap when the phone blocks sound). "Don't show me this anymore" (DW 2026-12-31) = localStorage sbInAppNever: no box, reminder, Brodie line or strip. __inAppShow() opens it again (sign-up page and the reminder at the bottom of the lobby). */
(function(){ try{
  var u=navigator.userAgent||'';
  var app=/Instagram/i.test(u)?'Instagram':/Messenger|FB_IAB\/MESSENGER|FBAN\/Messenger/i.test(u)?'Messenger':/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i.test(u)?'Facebook':/TikTok|musical_ly|BytedanceWebview/i.test(u)?'TikTok':/Snapchat/i.test(u)?'Snapchat':/Line\//.test(u)?'LINE':/Twitter/i.test(u)?'X':'';
  if(!app || navigator.standalone || window.top!==window) return;
  var IOS=/iP(hone|od|ad)/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1);
  if(/\/lobby\//.test(location.pathname)){ box(); return; }
  var never=false; try{ never=localStorage.getItem('sbInAppNever')==='1'; }catch(e){} if(never) return;
  var today=new Date().toISOString().slice(0,10); try{ if(localStorage.getItem('sbInAppTip')===today) return; }catch(e){}
  var ios=/iP(hone|od|ad)/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1), br=ios?'Safari':'Chrome';
  var steps=ios?'Tap <b>&bull;&bull;&bull;</b> at the top right, then <b>Open in external browser</b> (or <b>Open in Safari</b>).'
               :'Tap <b>&#8942;</b> at the top right, then <b>Open in Chrome</b> (or <b>Open in external browser</b>).';
  var inGame=!!document.getElementById('stage') && !/\/lobby\//.test(location.pathname);
  function build(){ if(document.getElementById('inAppTip')) return; if(!document.body) return setTimeout(build,200);
    var st=document.createElement('style'); st.textContent='#inAppTip{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 6px);transform:translateX(-50%);z-index:2147482000;width:min(560px,calc(100vw - 16px));box-sizing:border-box;background:#2b2200;border:1px solid #f5c84b;border-radius:10px;padding:8px 38px 8px 12px;color:#fff;font:14px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.5)}'
      +'#inAppTip b{color:#ffd84d}#inAppTip .t{font-weight:700;color:#ffd84d;margin-bottom:2px}#inAppTip .x{all:unset;box-sizing:border-box;position:absolute;right:4px;top:4px;width:30px;height:30px;text-align:center;font:700 20px/30px system-ui;color:#fff;cursor:pointer}'
      +'#inAppTip .cp{all:unset;cursor:pointer;margin-left:6px;padding:2px 9px;border-radius:7px;background:#f5c84b;color:#1a1400;font-weight:700;font-size:13px}';
    document.head.appendChild(st);
    var el=document.createElement('div'); el.id='inAppTip'; el.setAttribute('role','note');
    el.innerHTML='<div class="t">For the best game, open it in '+br+'</div>'
      +'<div>You\'re in '+app+'\'s built-in browser, which has less memory, can mute sound and can lose your sign-in. '+steps
      +' <button class="cp" type="button">Copy link</button></div><button class="x" type="button" aria-label="Close" title="Close">&times;</button>';
    document.body.appendChild(el);
    el.querySelector('.x').addEventListener('click',function(e){ e.stopPropagation(); try{ localStorage.setItem('sbInAppTip',today); }catch(_){} el.remove(); });
    var cp=el.querySelector('.cp'); cp.addEventListener('click',function(e){ e.stopPropagation(); var url=location.origin+(inGame?'/lobby/':location.pathname); var ok=function(){ cp.textContent='Copied! Paste it in '+br; };
      try{ navigator.clipboard.writeText(url).then(ok,function(){ prompt('Copy this link',url); }); }catch(_){ prompt('Copy this link',url); } });
    if(inGame){ var t0=Date.now(), iv=setInterval(function(){ try{ var going=(typeof S!=='undefined'&&S&&S.pitchInFlight); if(going||Date.now()-t0>60000||!el.isConnected){ clearInterval(iv); el.remove(); } }catch(_){} },250); } }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build); else build();
  function box(){
    var DAY=new Date().toISOString().slice(0,10), br=IOS?'Safari':'Chrome', snd=null, key=IOS?'lg_inapp_ios':'lg_inapp_and';
    var ic=function(t){ return '<span class="ic">'+t+'</span>'; }, share='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>';
    var steps=IOS?['Tap '+ic('&bull;&bull;&bull;')+' at the top right of this screen, then <b>Open in external browser</b> (or <b>Open in Safari</b>).',
        'In Safari, tap Share '+ic(share)+' (on newer iPhones it is inside '+ic('&bull;&bull;&bull;')+'), then <b>Add to Home Screen</b>, then <b>Add</b>.']
      :['Tap '+ic('&#8942;')+' at the top right of this screen, then <b>Open in Chrome</b> (or <b>Open in external browser</b>).',
        'In Chrome, tap '+ic('&#8942;')+' again, then <b>Add to Home screen</b>.'];
    steps.push('Always play from the new <b>Slowpitch 27</b> icon. It opens full screen. Sign in with the same username and password.');
    function css(){ if(document.getElementById('inAppCss')) return; var st=document.createElement('style'); st.id='inAppCss'; st.textContent=
      '#inAppBox{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.78);overflow:auto;-webkit-overflow-scrolling:touch;display:flex;padding:calc(env(safe-area-inset-top,0px) + 10px) 10px calc(env(safe-area-inset-bottom,0px) + 10px);box-sizing:border-box;font:16px/1.38 system-ui,-apple-system,sans-serif;color:#fff;text-align:left}'
      +'#inAppBox .c{margin:auto;width:100%;max-width:460px;box-sizing:border-box;background:#0f1b2d;border:2px solid #f5c84b;border-radius:16px;padding:16px 16px 14px;position:relative;box-shadow:0 12px 40px rgba(0,0,0,.7)}'
      +'#inAppBox h2{margin:0 34px 6px 0;font:800 21px/1.2 system-ui,-apple-system,sans-serif;color:#ffd84d;letter-spacing:0;text-transform:none}#inAppBox p{margin:0 0 10px}#inAppBox b{color:#ffd84d}'
      +'#inAppBox .s{display:flex;gap:10px;align-items:flex-start;background:#1a2a44;border-radius:10px;padding:9px 10px;margin:0 0 7px}#inAppBox .n{flex:none;width:28px;height:28px;border-radius:50%;background:#f5c84b;color:#1a1400;font-weight:800;text-align:center;line-height:28px}'
      +'#inAppBox .ic{display:inline-block;min-width:22px;padding:0 6px;border-radius:7px;background:#fff;color:#12203a;font-weight:800;text-align:center;line-height:23px}'
      +'#inAppBox .pc{margin:10px 0 12px}#inAppBox .b{display:flex;gap:8px}#inAppBox button{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;font-weight:800}#inAppBox .b button{flex:1;padding:12px 8px;border-radius:10px;font-size:16px}'
      +'#inAppBox .cp{background:#f5c84b;color:#1a1400}#inAppBox .no{background:#26374f;color:#fff}#inAppBox .nv{display:block;width:100%;padding:12px 8px 4px;font-size:15px;font-weight:600;color:#b9c8de;text-decoration:underline}#inAppBox .x{position:absolute;right:6px;top:6px;width:40px;height:40px;font-size:26px;line-height:40px}';
      document.head.appendChild(st); }
    function hush(){ document.removeEventListener('click',tap,true); try{ if(snd) snd.pause(); }catch(_){} }
    /* Brodie: right away where the phone allows sound, else on the first tap in the box that isn't Close */
    function talk(){ try{ if(localStorage.getItem('sbBrodieMute')==='1'||(window.__lbTalking&&window.__lbTalking())) return; var v=parseInt(localStorage.getItem('sbBrodieVol')||'80',10);
      if(!snd){ var src='../sounds/announcer/lobby/'+key+'.mp3'; snd=window.__brAudio?window.__brAudio(src):new Audio(src); snd.volume=Math.max(0,Math.min(100,isNaN(v)?80:v))/100*0.6; }
      var p=snd.play(), said=function(){ document.removeEventListener('click',tap,true); try{ sessionStorage.setItem('sbInAppSaid','1'); }catch(_){} }; if(p&&p.then) p.then(said,function(){}); else said(); }catch(_){} }
    function tap(e){ var t=e.target; if(t&&t.closest&&t.closest('#inAppBox')&&!t.closest('.x,.no,.nv')) talk(); }
    function open(){ if(document.getElementById('inAppBox')) return; css(); var el=document.createElement('div'); el.id='inAppBox'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Play outside '+app);
      el.innerHTML='<div class="c"><button class="x" type="button" aria-label="Close">&times;</button><h2>You\'re inside '+app+'</h2><p>The game runs better outside of it: smoother, full screen, and you stay signed in. It takes a minute:</p>'
        +steps.map(function(t,i){ return '<div class="s"><span class="n">'+(i+1)+'</span><div>'+t+'</div></div>'; }).join('')
        +'<p class="pc">&#128187; <b>Best of all, play on a computer:</b> go to <b>play.dwslowpitch.com</b></p><div class="b"><button class="cp" type="button">Copy link</button><button class="no" type="button">Not now</button></div><button class="nv" type="button">Don\'t show me this anymore</button></div>';
      document.body.appendChild(el); try{ if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); }catch(_){}
      var shut=function(e){ e.stopPropagation(); try{ localStorage.setItem('sbInAppTip',DAY); }catch(_){} hush(); el.remove(); };
      el.querySelector('.x').addEventListener('click',shut); el.querySelector('.no').addEventListener('click',shut);
      el.querySelector('.nv').addEventListener('click',function(e){ try{ localStorage.setItem('sbInAppNever','1'); }catch(_){} var h=document.getElementById('a2hs'); if(h) h.classList.add('hide'); shut(e); });
      var cp=el.querySelector('.cp'); cp.addEventListener('click',function(){ var url=location.origin+'/lobby/', ok=function(){ cp.textContent='Copied! Paste it in '+br; };
        try{ navigator.clipboard.writeText(url).then(ok,function(){ prompt('Copy this link',url); }); }catch(_){ prompt('Copy this link',url); } });
      document.addEventListener('click',tap,true); talk(); }
    /* the sign-up page puts the cursor in the name box by itself: no keyboard over the steps */
    document.addEventListener('focusin',function(e){ if(document.getElementById('inAppBox')&&!e.target.closest('#inAppBox')) e.target.blur(); });
    window.__inAppShow=open;
    var seen=''; try{ seen=localStorage.getItem('sbInAppTip'); }catch(_){}
    var nv=''; try{ nv=localStorage.getItem('sbInAppNever'); }catch(_){}
    if(seen!==DAY&&nv!=='1'){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',open); else open(); } }
}catch(e){} })();
