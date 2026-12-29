/* hovertips 2026-12-24 (DW: "can we put tool tips on everything on the batter pitcher screen for computer users? if they hover more than a second")
   Computers with a mouse only. Hold the mouse still-ish on anything for 1 second and a tip box says what it is: buttons, sliders, stat boxes line by line,
   and the things in the picture (pitcher, batter, plate, strike zone, L-screen, video board, signs).
   - TIPS below comes first; anything not listed shows its own title text (derby-tools.js and menus-builder-tips.js fill those in).
   - The browser's own small tip is held back while ours is up (the title waits in data-tt and goes back when the mouse leaves).
   - Never in the way of a pitch: while a pitch or a play is live no tip may sit over the middle of the screen, and no hit test runs. A click, a key or the wheel hides it.
   - No work per frame: it looks 10 times a second, and only while the mouse is on something new. */
(function(){
  if(window.__hoverTips || !window.matchMedia || !matchMedia('(any-hover:hover) and (any-pointer:fine)').matches) return;
  const T=window.__hoverTips={wait:1000}, R=document.documentElement, $id=i=>document.getElementById(i);
  const lefty=()=>{ try{ return HAND()>0; }catch(e){ return false; } }, derby=()=>!!window.__derbyOn, newSw=()=>!!((window.__NSW||window.__NSWG||{}).on);

  /* ---- swing and pitch buttons */
  const timing=()=>window.__PURE?' The right swing within '+(window.__PURE.WIN||39)+' ms is always a home run.':newSw()?' Within 5 ms on the right pitch is a perfect swing.':'';
  function power(side){ const pull=(side<0)!==lefty(), f=side<0?'left':'right', k=side<0?'7':'9';
    return k+': '+(pull?'pull':'push')+' power to '+f+' field. '+(newSw()||window.__PURE?'The right swing for '+(pull?'an inside':'an outside')+' pitch. ':'')+(pull?'Swing a touch early.':'Swing a touch late.')+timing(); }
  const SW={ ppL:()=>power(-1), ppR:()=>power(1),
    power:()=>'8: middle power, up the middle. '+(newSw()||window.__PURE?'The right swing for a pitch down the middle. ':'')+'Swing right on time.'+timing(),
    cut:()=>'4: cut or backspin power. Swing right on time. The timing window is half as wide.',
    gap:()=>'5: drive it into the gap between the outfielders. A touch early goes to the pull gap, a touch late to the other gap.',
    hole:()=>'2: try to hit it through a hole in the infield.', keep:()=>'3: try to keep it in the park. The easiest swing to time.',
    pull:()=>'6: go for a hit down the line. Early pulls it, late goes the other way.', line:()=>'0: try for a line drive.' };
  const KEY={1:'A',2:'S',3:'D',4:'Q',5:'W',6:'E',7:'Z',8:'X',9:'C',10:'F'};
  const PAD={1:4,2:5,3:6,4:7,5:8,6:9,7:1,8:2,9:3,10:0}, pk=z=>KEY[z]+(window.__kpPitch&&__kpPitch()?' or keypad '+PAD[z]:'');   /* kppitch 2026-12-29 */
  function pitchTip(z){ if(z===10) return pk(z)+': waste pitch. Always a ball, thrown to get the hitter to chase.';
    const c=(z-1)%3, col=c===1?'over the middle of the plate':(c===0)!==lefty()?'on the inside part of the plate':'on the outside part of the plate';
    return pk(z)+': pitch '+col+', '+(z>6?'low and flat. Under 7 ft high is a ball.':z>3?'with a high arc. Over 10 ft high is a ball.':'with a strike arc (7 to 10 ft high). The best chance of a strike.'); }

  /* ---- lines in the stat boxes, by how they start */
  const LINE=[
    [/^points/i,'Your score. A home run is 1 point, a moneyball home run is 2, and some fields give bonus points.'],
    [/^total/i,'Total feet of all your home runs added up. That is the score in this event.'],
    [/^home runs/i,'Home runs hit out of the pitches used so far.'],
    [/^clock/i,'Time left in this turn.'],
    [/^outs/i,'Outs made and outs left. A swing that is not a home run is an out.'],
    [/^pitches/i,'Pitches used, and how many are left when the turn has a limit.'],
    [/^takes/i,'Free takes used. You can let 2 pitches go by each turn without using up a pitch.'],
    [/^count/i,'Balls and strikes on the hitter, then walks and strikeouts this turn.'],
    [/^strikes hit/i,'How many of your swings were at pitches in the strike zone. Laying off bad pitches keeps it high.'],
    [/^avg hr/i,'Average distance of the home runs this turn.'],
    [/^longest/i,'Longest home run this turn.'],
    [/^moneyball/i,'The next pitch is the moneyball. A home run on it is worth 2.'],
    [/^bonus pitch/i,'Bonus pitch: this hitter keeps going until an out.'] ];
  const NSW=[ [/^home run %/i,'Share of your swings this turn that were home runs. The number in brackets is how many.'],
    [/^perfect/i,'Right swing for the pitch, within 5 ms of perfect timing.'],
    [/^right swings/i,'Right swing for the pitch: pull an inside pitch, middle on a middle pitch, push an outside pitch.'],
    [/^wrong/i,'One off: for example the middle swing on an inside or outside pitch.'],
    [/^bad/i,'Two off: pulling an outside pitch, or pushing an inside one.'],
    [/^right swing %/i,'Share of your swings that were the right one for the pitch.'],
    [/^average ms/i,'How far off perfect timing your swings are, in thousandths of a second. Lower is better.'],
    [/^see (every|all)/i,'Lists each swing with its exact ms, and how the average is worked out. The game pauses while you look.'],
    [/^my swings/i,'Your swings this turn, warm-ups left out. Drag to move the box. Click to shrink or open it.'] ];
  /* the Perfect Swing box: lines, the table by its columns and rows, and the In / Mid / Out boxes */
  const PURE=[ [/^home runs/i,'Home runs out of all your swings this time.'],
    [/^average off/i,'How far off perfect timing your swings are on average, in thousandths of a second. Lower is better.'],
    [/^in a row/i,'Perfect Swing home runs in a row now, and your best run this time.'],
    [/^swings/i,'Right, wrong and bad swings for the pitch. Right = pull inside, middle on middle, push outside. Wrong = one off. Bad = two off.'],
    [/^perfect swing/i,'Your Perfect Swing stats this time. Drag to move the box. Click to shrink or open it.'] ];
  function pureTip(el){ const z=el.closest('.z>div'); if(z) return 'Home run % on '+(/^in/i.test(txt(z))?'inside':/^mid/i.test(txt(z))?'middle':'outside')+' pitches.';
    const td=el.closest('td'); if(td){ const tr=td.parentElement, ms=txt(tr.cells[0]), c=['','right','wrong','bad'][td.cellIndex]; if(!tr.rowIndex) return c?'Home run % on '+c+' swings, by how far off your timing was.':'How far off perfect timing the swing was, in thousandths of a second.';
      return c?'Home run % on '+c+' swings that were '+ms+' ms off. The small number is how many swings.':'Swings that were '+ms+' ms off perfect timing.'; }
    const r=el.closest('.r,.t'); return (r&&pick(PURE,txt(r)))||'Your Perfect Swing stats this time. Drag to move the box. Click to shrink or open it.'; }
  const COL={'HR':'Home runs','PTS':'Points','AVG':'Average home run distance, in feet','LONG':'Longest home run, in feet','DIST':'Total home run distance, in feet'};
  const pick=(L,t)=>{ for(const [r,s] of L) if(r.test(t)) return s; return ''; };
  const txt=e=>(e.textContent||'').replace(/\s+/g,' ').trim();
  const colOf=td=>{ const tb=td.closest('table'), h=tb&&tb.rows[0]&&tb.rows[0].cells[td.cellIndex]; return h?COL[txt(h).toUpperCase()]||'':''; };
  function hudTip(el){ if(el.closest('.dbNm')||el.closest('button')) return '';
    if(el.closest('h3')) return 'Home Run Derby scores. Click here to shrink the box, drag it to move it.';
    if(el.closest('.now')) return 'The hitter up now, and the team.';
    if(el.closest('.lastr')) return 'The last ball hit: result, exit speed and launch angle.';
    const l=el.closest('.ln,.dbMoney,.st'); if(l) return pick(LINE,txt(l))||'Your numbers this turn.';
    if(el.closest('.dbTeams')) return 'Points for each team so far.';
    const td=el.closest('td'); if(td){ const tr=td.parentElement; if(td.cellIndex>0){ const c=colOf(td); if(c) return tr.classList.contains('hd')?c+'.':'This hitter: '+c.charAt(0).toLowerCase()+c.slice(1)+'.'; } return tr.classList.contains('cur')?'The hitter up now, in the standings.':tr.classList.contains('out')?'Knocked out of the derby in the round shown.':'Standings: every hitter in this derby.'; }
    return 'Home Run Derby scores. Drag the box to move it.'; }

  /* ---- everything else with a name: [selector, tip (text or function of the element)] */
  const TIPS=[
    ['#keyOv button, .board .zb',e=>{ const b=e.closest('button'), o=b.__src||b, d=o.dataset||{}, s=(b.dataset&&b.dataset.s)||d.s; return SW[s]?SW[s]():d.z?pitchTip(+d.z):''; }],
    ['#keyOv .kh',()=>/pitch/i.test(($id('keyOv')||{}).textContent||'')?'Your pitches. Press the key or click the button. Drag this bar to move the box.':'Your swings. Press the key or click the button. Drag this bar to move the box, double-click it to put it back.'],
    ['#keyOv',()=>'Drag to move this box.'],
    ['#autoLiteUndo',()=>'Go back to the graphics you had.'], ['#autoLiteX, #slowWarnX',()=>'Close this note.'],
    ['#dbPick',()=>'Clear the home run balls lying past the fence.'],
    ['#derbyHud',hudTip],
    ['#nswBox',e=>{ const r=e.closest('.r,.t,.all'); return pick(NSW,r?txt(r):'')||'Your swings this turn. Drag to move the box. Click to shrink or open it.'; }],
    ['#pureBox',pureTip],
    ['#bpHud .big3 span, #bpHud .now, #bpHud .last',e=>{ if(e.closest('.now')) return 'The hitter in batting practice.'; if(e.closest('.last')) return 'What happened on the last pitch.'; const k=txt(e.closest('span').querySelector('i')||e); return {'AVG':'Batting average: hits divided by at bats.','OB%':'On-base percentage: times on base divided by plate appearances.','SLG':'Slugging: total bases divided by at bats.','RP7':'Runs a lineup of nine of this hitter would score in 7 innings.'}[k]||''; }],
    ['#hudPitch',()=>'The last pitch: spinner or knuckleball, where it was aimed, how high the arc went, and its speed.'],
    ['#hudCount',()=>'Inning, score, balls and strikes, outs, and who is on base.'],
    ['#hud3d',()=>'Whether the 3D field screen is loaded and ready.'],
    ['#lastHit',()=>'The last ball hit: what happened and how far it went.'],
    ['#windChip .ballnm',()=>'The ball being used. COR is how lively it is off the bat, and the number after it is how hard the ball is (compression).'],
    ['#windChip .wx',()=>'Temperature and humidity. Heat and damp air cut down how far the ball carries.'],
    ['#windChip',()=>'Wind speed and which way it blows, seen from home plate. Out helps the ball carry, in holds it up.'],
    ['#ctBox',()=>(document.documentElement.classList.contains('msBox')?'Who is up, points, pitches and free takes. Under that, your last swing:':'Your last swing:')+' how many thousandths of a second early or late, and how well you hit it. EV is how fast the ball came off the bat, Launch is the angle it went up.'+(newSw()||window.__PURE?' It also says if it was the right swing for that pitch.':'')+' Drag to move the box. Double-click to put it back.'],
    ['#wuTag',()=>'Warm-up swings. They do not count in your score.'],
    ['#verdict',()=>'The umpire\'s call on the last pitch.'],
    ['#pitchCall',()=>'The umpire\'s call on the last pitch, and why.'],
    ['.scbug',()=>'Scoreboard: teams, runs, home runs, inning, count, outs and runners.'],
    ['#errList',()=>'The chance each fielder had of an error on the last play.'],
    ['#padMap',()=>'What each button on your game controller does.'],
    ['#modeChip',()=>'Who bats, pitches and plays the field in this game.'],
    ['#phHud',()=>'Points and pitches this turn.'],
    ['#verTag',()=>'The version of the game you are playing.'],
    ['#pauseBanner',()=>'The game is paused. Click here or press the space bar to go on.'],
    ['#btnMenu',()=>'Open the menu: field, wind and weather, uniforms, camera, announcer, sound and graphics.'],
    ['#pcKeyBtn',()=>'Pick your own keys for the three swings, in place of 7, 8 and 9.'],
    ['#btnFlight',()=>'On: the camera follows the ball after you hit it. Off: the field screen stays at home plate.'],
    ['.titlebox h1',()=>'The game or event you are playing.'] ];
  /* boxes the mouse passes through: found by where they are */
  const GHOST=['#windChip .ballnm','#windChip .wx','#windChip','#ctBox','#wuTag','#verdict','#pitchCall','.scbug','#errList','#padMap','#modeChip','#verTag','#hudPitch','#hudCount'];

  /* ---- things in the picture (canvas) */
  function toWorld(x,y){ const c=$id('cv'), r=c.getBoundingClientRect(); if(!r.width) return null; const sc=1920/viewCur.w;
    let px=(x-r.left)/r.width*1920/sc+viewCur.x-960, py=(y-r.top)/r.height*1080/sc+viewCur.y-540; const a=LEVEL_RAD, z=LEVEL_ZOOM;   /* undo the level turn frame() draws with */
    return [(px*Math.cos(a)-py*Math.sin(a))/z+960,(px*Math.sin(a)+py*Math.cos(a))/z+540]; }
  const inside=(x,y,q)=>{ let c=false; for(let i=0,j=q.length-1;i<q.length;j=i++){ const [xi,yi]=q[i],[xj,yj]=q[j]; if((yi>y)!==(yj>y) && x<(xj-xi)*(y-yi)/(yj-yi)+xi) c=!c; } return c; };
  const pt=(X,Y,Z)=>{ const q=project(X,Y,Z); return [q.x,q.y]; };
  const man=(X,Z,w,h)=>[pt(X-w,0,Z),pt(X+w,0,Z),pt(X+w,h,Z),pt(X-w,h,Z)];
  function picture(x,y){ const p=toWorld(x,y); if(!p) return ''; const has=q=>inside(p[0],p[1],q), hd=HAND(), dX=window.__pitDX||0;
    if(has(man(BATTER_FEET.X*hd,BATTER_FEET.Z,1.25,6.7))){ let n=''; try{ n=curBatter().name||''; }catch(e){} return (n?n+', the':'The')+' batter. Bats '+(hd>0?'left':'right')+'-handed.'; }
    if(has(man(dX,PITCHER_FEET.Z,1.4,6.4))) return 'The pitcher. '+(derby()?'Throws the derby pitches.':'The Control rating decides how often a pitch hits its spot.');
    if(derby() && window.__drawLS){ const m=window.__pitLefty?-1:1, L=(a,b)=>pt(m*a+dX,b,window.__PARK==='pap'?32:44); if(has([L(0,0),L(7,0),L(7,3.5),L(5.35,3.5),L(5.35,7),L(0,7)])) return 'The L-screen. It protects the pitcher from balls hit back at him.'; }
    const h=8.5/12; if(has([pt(0,0,0),pt(h,0,h),pt(h,0,2*h),pt(-h,0,2*h),pt(-h,0,h)])) return 'Home plate. A pitch that hits the plate is a ball.';
    if(SHOW_ZONE){ const z1=-ZONE_DEEP_IN/12, yB=project(0,0,z1).y, L=project(-h,0,h), Q=project(h,0,h); if(has([zonePt(-1,L.y),[L.x,L.y],pt(0,0,0),[Q.x,Q.y],zonePt(1,Q.y),zonePt(1,yB),zonePt(-1,yB)])) return 'The strike zone. A pitch with an arc 7 to 10 ft high that lands here is a strike.'; }
    const bx=s=>{ const a=14.5/12*s, b=BOX_OUT_X*s; return [pt(a,0,BOX_BACK_Z),pt(b,0,BOX_BACK_Z),pt(b,0,BOX_BACK_Z+7),pt(a,0,BOX_BACK_Z+7)]; };
    for(const s of [-1,1]) if(has(bx(s))) return 'Batter\'s box for '+(s>0?'left':'right')+'-handed hitters.';
    const it=boardClickItem({clientX:x,clientY:y,target:$id('cv')});
    if(it){ if(it.kind==='right') return 'The video board: the batter\'s picture and numbers. Click to see it big.'; if(it.kind==='left') return 'The scoreboard. Click to see it big.';
      if(it.url || (it.kind==='ch' && (window.__chLinks||{})[it.id])) return 'Click to open this sponsor\'s page in a new tab.'; return it.kind==='ad'?'A sign on the board. Click to see it big.':'Part of the ballpark. Click to see it big.'; }
    return ''; }

  /* ---- what is under the mouse */
  function find(x,y){ const el=document.elementFromPoint(x,y); if(!el||el===box) return '';   /* the umpire's call box is always there, see-through until a call */
    const pass=el.id==='cv'||(el.id==='verdict'&&!el.classList.contains('show'))||el.id==='stage'||el===R||el===document.body||/(^| )(flagfeed|wrap|hud|stage)( |$)/.test(typeof el.className==='string'?el.className:'');
    if(pass){ for(const s of GHOST){ for(const g of document.querySelectorAll(s)) for(const r of g.getClientRects()) if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){ if(g.checkVisibility && !g.checkVisibility({opacityProperty:true,visibilityProperty:true})) break; const t=named(g); if(t) return t; } }
      return el.id==='cv'||/flagfeed/.test(el.className)?picture(x,y):''; }
    if(el.closest('#field3d')) return '';
    return named(el)||title(el); }
  function named(el){ for(const [s,f] of TIPS) if(el.closest(s)){ const t=f(el); if(t) return t; } return ''; }
  function title(el){ for(let e=el;e&&e!==document.body;e=e.parentElement){ const t=e.dataset&&e.dataset.tt||e.getAttribute('title'); if(t&&t.trim()) return t.trim(); } return ''; }

  /* the browser's own tip: take the titles off what is under the mouse, put them back when it leaves */
  let held=[];
  const free=to=>{ held=held.filter(e=>{ if(to&&e.contains(to)) return true; if(!e.hasAttribute('title')) e.setAttribute('title',e.dataset.tt); delete e.dataset.tt; return false; }); };
  const hold=el=>{ for(let e=el;e&&e.dataset;e=e.parentElement){ const t=e.getAttribute('title'); if(t){ e.dataset.tt=t; e.removeAttribute('title'); if(!held.includes(e)) held.push(e); } } };

  const live=()=>{ try{ return !!(S.pitchInFlight||S.playing||window.__playLive||(ball&&!ball.done)); }catch(e){ return false; } };
  const ready=()=>!R.classList.contains('phoneUI')&&!R.classList.contains('boot')&&!R.classList.contains('hsWait')&&!window.__rpWatch&&!$id('ldBar')&&!document.querySelector('#teamPick.home');
  let box=null, mx=-1, my=0, moved=false, cur='', since=0, dead=false, shown=false, sx=0, sy=0, look=0;
  const hide=()=>{ if(shown){ shown=false; box.style.display='none'; } };
  const kill=()=>{ hide(); dead=true; sx=mx; sy=my; };   /* gone until the mouse goes somewhere else */
  const middle=r=>r.right>innerWidth*.3&&r.left<innerWidth*.7&&r.bottom>innerHeight*.2&&r.top<innerHeight*.85;
  function show(t){ if(!box){ box=document.createElement('div'); box.id='hoverTip'; box.setAttribute('role','tooltip');
      box.style.cssText='position:fixed;left:0;top:0;z-index:2147483200;display:none;max-width:min(320px,80vw);width:max-content;padding:8px 12px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(10,14,20,.96);color:#fff;font:600 14px/1.4 Inter,system-ui,sans-serif;text-align:left;pointer-events:none;box-shadow:0 4px 16px rgba(0,0,0,.6);white-space:normal'; box.attachShadow({mode:'open'}); }   /* a shadow root: the game's name linker and title fillers leave the words alone */
    const host=document.fullscreenElement||document.body; if(box.parentNode!==host) host.appendChild(box);
    T.text=t; box.shadowRoot.textContent=t; box.style.left=box.style.top='0'; box.style.visibility='hidden'; box.style.display='block'; const w=box.offsetWidth, h=box.offsetHeight;
    let x=mx+14, y=my+20; if(x+w>innerWidth-8) x=Math.max(8,innerWidth-8-w); if(y+h>innerHeight-8) y=Math.max(8,my-h-12);
    if(live() && middle({left:x,right:x+w,top:y,bottom:y+h})){ box.style.display='none'; dead=true; sx=mx; sy=my; return; }
    box.style.left=Math.round(x)+'px'; box.style.top=Math.round(y)+'px'; box.style.visibility=''; shown=true; }
  function tick(){ if(mx<0) return; const on=live();
    if(shown && on && middle(box.getBoundingClientRect())) kill();
    if(!ready()){ hide(); cur=''; return; }
    const now=Date.now();   /* not performance.now: that clock stands still while paused */ if(dead){ if(Math.hypot(mx-sx,my-sy)<12) return; dead=false; cur=''; }
    if(!moved && !(cur && !shown && now-since>=T.wait) && now-look<500) return;   /* nothing new */
    if(on && middle({left:mx,right:mx,top:my,bottom:my})) { hide(); cur=''; return; }
    moved=false; look=now; let t=''; try{ t=find(mx,my); }catch(e){ }
    if(t!==cur){ hide(); cur=t; since=now; return; }
    if(t && !shown && now-since>=T.wait) show(t); }
  addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse') return; mx=e.clientX; my=e.clientY; moved=true; if(e.buttons) kill(); },{passive:true,capture:true});
  addEventListener('mouseover',e=>{ if(mx<0||!ready()) return; free(e.target); hold(e.target); },{passive:true,capture:true});
  addEventListener('pointerdown',kill,{passive:true,capture:true}); addEventListener('wheel',kill,{passive:true,capture:true});
  addEventListener('keydown',kill,{passive:true,capture:true});
  const gone=()=>{ hide(); cur=''; mx=-1; free(null); }; document.addEventListener('mouseleave',gone); addEventListener('blur',gone);
  T.find=find; __every(tick,100);
})();
