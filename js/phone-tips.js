/* phonetips 2026-12-24 (DW: "the tips are not for phone or pad users, can you put the tips in the menu for them?"): phones and iPads can't hover, so the
   hover tips (js/hover-tips.js, computers) are a page in the Menu here: "How to hit + tips". It opens with how to hit with the new swing.
   The game is paused while it is open, and carries on when it closes (unless the player had paused it).
   A tip that changes in js/hover-tips.js may need the same change here. */
(function(){ try{ var R=document.documentElement; if(!R.classList.contains('phoneUI')) return;
  var box=null, mine=false;
  var css=document.createElement('style'); css.textContent='#btnTips{display:none;width:100%;background:#ffd13a!important;color:#10161d!important;border:0;border-radius:9px;font:800 17px/1.1 Inter,system-ui,sans-serif!important;padding:12px 14px;min-height:44px;text-align:center}html.derbyOn #btnTips{display:block}'
   +'#phTips{position:fixed;inset:0;z-index:2147483000;background:#0b1622;color:#fff;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y!important;font:500 16px/1.42 Inter,system-ui,sans-serif;padding:0 calc(env(safe-area-inset-right,0px) + 14px) calc(env(safe-area-inset-bottom,0px) + 24px) calc(env(safe-area-inset-left,0px) + 14px)}'
   +'#phTips .in{max-width:760px;margin:0 auto}#phTips .top{position:sticky;top:0;background:#0b1622;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 0 8px;border-bottom:1px solid #2b4560}'
   +'#phTips h2{margin:0;color:#ffd13a;font:800 24px/1.1 "Barlow Condensed",Inter,system-ui,sans-serif;letter-spacing:.03em}#phTips h3{margin:20px 0 6px;color:#ffd13a;font:800 20px/1.15 "Barlow Condensed",Inter,system-ui,sans-serif;letter-spacing:.03em}#phTips p{margin:8px 0}'
   +'#phTips .x{background:#ffd13a;color:#10161d;border:0;border-radius:9px;font:800 16px/1 Inter,system-ui,sans-serif;padding:0 18px;min-height:44px;white-space:nowrap}'
   +'#phTips .clk{color:#ffd9a0;font-size:14.5px}#phTips .gw{color:#6dff8a;font:800 26px/1.1 "Barlow Condensed",Inter,system-ui,sans-serif;margin:12px 0 4px}'
   +'#phTips .k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}#phTips .k div{background:#13263a;border:1px solid #3b5f86;border-radius:9px;padding:9px 5px;text-align:center;font-size:14px;line-height:1.25}#phTips .k b{display:block;color:#6dff8a;font-size:32px;line-height:1.1}#phTips .k i{display:block;font-style:normal;font-weight:700;font-size:15px}'
   +'#phTips dl{margin:0}#phTips dt{font-weight:800;margin-top:9px}#phTips dd{margin:1px 0 0;color:#d5e3f0}'; document.head.appendChild(css);

  var list=function(a){ return '<dl>'+a.map(function(r){ return '<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>'; }).join('')+'</dl>'; };
  function hit(){ var L=false, P=window.__PURE, N=window.__NSW&&window.__NSW.on; try{ L=HAND()>0; }catch(e){}
    var pull=L?9:7, push=L?7:9, pf=L?'right':'left', of=L?'left':'right';
    if(!P&&!N) return '<h3>HOW TO HIT</h3><p>Tap a swing button as the ball gets to the plate. The box with the ms number tells you how early or late you were.</p>';
    return '<div class="gw">GO WITH THE PITCH</div><p>Watch where the pitch is coming down, then tap the button that fits it, right as the ball gets to the plate.'+(window.__MK&&window.__MK.mode()===2?' You have Pick + Swing on: tap 7, 8 or 9 first, then SWING.':' One tap picks the swing and swings.')+'</p>'
     +'<p><b>'+'This hitter bats '+(L?'left':'right')+'-handed, so:'+'</b></p>'
     +'<div class="k"><div>Inside pitch<b>'+pull+'</b><i>Pull power</i>to '+pf+' field<br>swing a touch early</div><div>Middle pitch<b>8</b><i>Middle power</i>up the middle<br>swing right on time</div><div>Outside pitch<b>'+push+'</b><i>Push power</i>to '+of+' field<br>swing a touch late</div></div>'
     +'<p>Inside means close to the hitter. For a '+(L?'right':'left')+'-handed hitter, 7 and 9 trade places.</p>'
     +(P?'<p><b>Perfect Swing:</b> the right swing within '+(P.WIN||39)+' ms of perfect timing is always a home run. Perfect is 0 to 5 ms, great is 6 to 10 and good is 11 to '+(P.WIN||39)+'. The wrong swing is a home run only within 10 ms.</p>'
        :'<p><b>Perfect swing:</b> the right swing within 5 ms of perfect timing. It is a home run unless the wind, the weather or a very deep fence keeps it in.</p>')
     +'<p><b>Right, wrong and bad swings:</b> right fits the pitch. Wrong is one off, like 8 on an inside pitch. Bad is two off, like pulling an outside pitch.'+(P?'':' A wrong swing can still go out, just less often.')+'</p>'
     +'<p><b>Get better:</b> after each swing, look at the ms number. Early means tap later next time, late means tap sooner. Closer to 0 is better.</p>'
     +'<p><b>Use your takes:</b> you can let 2 pitches go by each turn for free. Save them for the tough ones: outside strikes, flat strikes and very high strikes.</p>'; }
  function html(){ var P=window.__PURE, N=window.__NSW&&window.__NSW.on;
    var scr=[['The ms box','Your last swing: how many thousandths of a second early or late, and how well you hit it. EV is how fast the ball came off the bat, Launch is the angle it went up.'+(P||N?' It also says if it was the right swing for the pitch.':'')+(window.__phClean&&window.__phClean.big()?' Drag it to move it. Turn your phone sideways and pause to see more.':document.documentElement.classList.contains('phSm')?' Pause to see more about the pitch. Drag it to move it.':' Drag it to move it.')],
      ['PTS','Your score. A home run is 1 point, a moneyball home run is 2, and some fields give bonus points.'],
      ['PITCHES','Pitches left this turn. In some events this shows your time or your outs instead.'],
      ['The line with a name','Only when you hit against one other player: that player\'s home runs, points and pitches left, live.'],
      ['Moneyball','The gold ball. A home run on it is worth 2.'],
      ['Wind and Ball','The small line by your score. How hard the wind blows and which way, seen from home plate: out helps the ball carry, in holds it up. Then the ball being used.'],
      ['Strike zone','A pitch with an arc 7 to 10 ft high that lands in the box behind the plate is a strike. One that hits the plate is a ball.']];
    var st=P||N?[['Home run %','Share of your swings this turn that were home runs.'],['Perfect swings','Right swing for the pitch, within 5 ms of perfect timing.'+(P?' Always a home run here.':'')],['Right, wrong, bad swings','How many of your swings fit the pitch.'],['Right swing %','Share of your swings that were the right one for the pitch.'],['Average ms off','How far off perfect timing you are. Lower is better.'],['See every swing','Lists each swing with its exact ms.'+(P?' Also your home run % by ms and by pitch spot.':'')+' The game pauses while you look.']]:null;
    var top=[['Pause','The button with two bars. Tap it to stop and again to go on.'],['Ball flight','At the top, all the time. On: the camera follows the ball after you hit it. Off: the field screen stays at home plate.'],['Distance','Counts the feet as your ball flies, until it lands or hits something. Drag the number to move it; it stays there.']];
    if(window.__MK) top.push(['Move 7 8 9','At the top, all the time. Pick a layout, drag the swing buttons where you want them, make them bigger or smaller, then press Lock.']);
    if(window.__phClean&&window.__phClean.on()){ top.push(['Boxes','At the top. Turn each box on the screen on or off: timing, distance, My swings, score, wind and more. With the timing box off, Brodie tells you your timing and how far it went.']); }
    top.push(['Controller buttons','In the Menu. If you play with a game controller, pick which button does what.']);
    top.push(['Menu','Graphics and more. Try Extra Light graphics if the game is choppy.'],['Close game','Leaves the game and goes back to the lobby.']);
    return '<div class="in"><div class="top"><h2>HOW TO HIT + TIPS</h2><button type="button" class="x">Back to the game</button></div><p class="clk">In an event, your turn clock keeps running while you read. Hit Now is the best place to practice.</p>'+hit()
     +'<h3>ON THE SCREEN</h3>'+list(scr)+(st?'<h3>'+'MY SWINGS BOX'+'</h3><p>Drag it to move it. Tap it to shrink or open it.</p>'+list(st):'')+'<h3>BUTTONS</h3>'+list(top)+'</div>'; }

  function close(){ if(!box) return; box.remove(); box=null; if(mine&&window.__paused&&window.__setPaused) window.__setPaused(false); mine=false; }
  function open(){ if(box) return; mine=!window.__paused; if(mine&&window.__setPaused) window.__setPaused(true);   /* with the banner (it stays under this page): a pause without it is let go after 4 s */
    var hd=document.querySelector('header'), mb=document.getElementById('btnMenu'); if(hd&&mb&&hd.classList.contains('open')) mb.click();
    box=document.createElement('div'); box.id='phTips'; box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-label','How to hit and tips'); box.innerHTML=html();
    var k=innerWidth/Math.min(innerWidth,innerWidth>innerHeight?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height)); if(k>1.05) box.querySelector('.in').style.zoom=Math.min(2.4,k);   /* held tall the page is drawn smaller */
    ['pointerdown','pointerup','click','touchstart'].forEach(function(t){ box.addEventListener(t,function(e){ e.stopPropagation(); },{passive:true}); });
    box.querySelector('.x').addEventListener('click',close); document.body.appendChild(box); }
  window.__phTips={open:open,close:close};
  var bar=document.querySelector('header .viewbar'), b=document.createElement('button'); if(!bar) return;
  b.type='button'; b.id='btnTips'; b.textContent='How to hit + tips'; b.onclick=function(e){ e.stopPropagation(); b.blur(); open(); };
  /* first in the menu, above the groups (menus-builder-tips.js builds them a moment after the page loads, and moves loose buttons into Graphics) */
  var tm=setInterval(function(){ var w=bar.querySelector('.mgrpWrap'); if(!w) return; clearInterval(tm); w.insertBefore(b,w.firstChild); },250);
}catch(e){ console.error('[js/phone-tips.js]',e); } })();
