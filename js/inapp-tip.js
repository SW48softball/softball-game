/* inapptip 2026-12-18 (DW: "let the people playing inside a facebook browser [know] they should play outside of it" -> a friendly tip, not a block).
   Facebook / Messenger / Instagram (and similar) in-app browsers get a small closable strip at the TOP edge of the screen with the steps for
   this phone (iPhone or Android) plus a Copy link button. Used by the game page and the lobby (lobby loads ../js/inapp-tip.js).
   - Never in the middle of the screen. In the game it shows only before the first pitch is on its way, then goes away by itself.
   - Close (X) hides it for the rest of the day (localStorage sbInAppTip = today's date).
   - Nothing at all for normal browsers, Home Screen apps or computers. */
(function(){ try{
  var u=navigator.userAgent||'';
  var app=/Instagram/i.test(u)?'Instagram':/Messenger|FB_IAB\/MESSENGER|FBAN\/Messenger/i.test(u)?'Messenger':/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i.test(u)?'Facebook':/TikTok|musical_ly|BytedanceWebview/i.test(u)?'TikTok':/Snapchat/i.test(u)?'Snapchat':/Line\//.test(u)?'LINE':/Twitter/i.test(u)?'X':'';
  if(!app || navigator.standalone || window.top!==window) return;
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
}catch(e){} })();
