/* Baseball Field Spray sandbox (DW 2027-01-01: "show the spray chart for that swing and pitch on the screen as the ball is going and the percentage chance of homer with it and what the dice roll was if any"; "Call it the Baseball Field Spray sandbox").
   Moderators, Hit Now, only with the new baseball swing (sbFbf). js/new-swing.js ("finalbase") calls __sprayBox.show(s) when the ball leaves the bat. s: b button, l strike (I M O), h height (L M H), d ms, ch chance, roll (null = no roll), want (the roll said homer),
   hr / foul (what really happens, wind too), x the spot it was sent to with the drift, dr drift, lefty, tip (fouled off over 100 ms), wind. His two charts: a homer shows the blue one (dark = 0 to 5 ms), everything else the gray one; yellow = this ball. A lefty's chart is the mirror */
(function(){ try{
  var box=null, was=null, R=document.documentElement, N={7:'7 Pull',8:'8 Middle',9:'9 Push'}, L={I:'inside',M:'middle',O:'outside'}, H={L:'low',M:'medium',H:'high'}, MID={7:71.5,9:229.5};
  var css=document.createElement('style'); css.textContent='#sprayBox{position:fixed;z-index:38;box-sizing:border-box;width:290px;padding:8px 10px 9px;border:2px solid #58a6ff;border-radius:10px;background:rgba(9,15,23,.9);color:#fff;text-align:center;pointer-events:none;font:600 13px/1.3 Inter,system-ui,sans-serif}#sprayBox[hidden]{display:none}'
   +'#sprayBox h4{margin:0;font:700 12px/1.25 Inter,system-ui,sans-serif;color:#9fd0ff}#sprayBox svg{display:block;width:100%;margin:3px 0 2px}#sprayBox .c{font:800 17px/1.2 Inter,system-ui,sans-serif}#sprayBox .r{font:800 15px/1.25 Inter,system-ui,sans-serif;margin-top:1px}#sprayBox .n{color:#b9c6d4;font-size:12px}'
   +'#sprayBox.sm{width:196px;padding:5px 7px 6px;font-size:11px}#sprayBox.sm h4{font-size:10.5px}#sprayBox.sm .c{font-size:14px}#sprayBox.sm .r{font-size:12.5px}#sprayBox.sm .n{font-size:10.5px}#sprayBox.w{width:366px;display:grid;grid-template-columns:112px 1fr;grid-auto-rows:min-content;align-content:center;text-align:left;column-gap:10px;padding:4px 8px}#sprayBox.w[hidden]{display:none}#sprayBox.w svg{grid-column:1;grid-row:1/7;margin:0;align-self:center}#sprayBox.w>:not(svg){grid-column:2}html.bxNo_sb #sprayBox{display:none!important}';
  document.head.appendChild(css);
  function pt(x,r,m){ if(m) x=301-x; var a=(135-(x-.5)*.3)*Math.PI/180; return (150+r*Math.cos(a)).toFixed(1)+' '+(146-r*Math.sin(a)).toFixed(1); }
  function wedge(a,b,r,m){ return 'M150 146L'+pt(a,r,m)+'A'+r+' '+r+' 0 0 '+(m?0:1)+' '+pt(b,r,m)+'Z'; }
  function svg(s){ var F=window.__FBF.sp, m=s.lefty, e=F[s.b+s.l+'E'], l=F[s.b+s.l+'L'], mid=s.b==='8'?{I:120.5,M:150.5,O:180.5}[s.l]:MID[s.b];
    var o='<path d="'+wedge(.5,300.5,130,m)+'" fill="#24472c"/>'+(s.hr?'':'<path d="'+wedge(mid-80.5,mid+80.5,112,m)+'" fill="#9aa1aa" fill-opacity=".8"/>');
    if(s.hr){ var g=function(a,w,c){ return '<path d="'+a.map(function(x){ return 'M150 146L'+pt(x,133,m); }).join('')+'" stroke="'+c+'" stroke-width="'+w+'"/>'; }; o+=g(e.slice(5,49).concat(l.slice(5,49)),1.1,'#8fc1ff')+g(e.slice(0,5).concat(l.slice(0,5),[(e[0]+l[0])/2]),1.5,'#1f6feb'); }
    o+='<path d="M'+pt(.5,137,m)+'L150 146L'+pt(300.5,137,m)+'" fill="none" stroke="#fff" stroke-width="1.3"/><path d="M'+pt(.5,130,m)+'A130 130 0 0 '+(m?0:1)+' '+pt(300.5,130,m)+'" fill="none" stroke="#ffd13a" stroke-width="2"/>';
    if(!s.tip) o+='<path d="M150 146L'+pt(s.x,s.hr?141:s.foul?100:108,m)+'" stroke="#0b0f14" stroke-width="6" stroke-linecap="round"/><path d="M150 146L'+pt(s.x,s.hr?141:s.foul?100:108,m)+'" stroke="#ffe14d" stroke-width="3.2" stroke-linecap="round"/>';
    return '<svg viewBox="45 1 210 149" aria-hidden="true">'+o+'</svg>'; }
  function words(s){ var a=Math.abs(s.d), t=s.roll, W=s.hr?'HOME RUN':s.foul?'foul':'no home run', k=s.hr?'#6dff8a':'#ff8a7a', r, n='';
    if(s.tip) r='No dice roll: more than 100 ms off is a random foul';
    else if(t==null) r='No dice roll: '+(s.ch>=100?'always a home run':'never a home run');
    else { r='Dice roll '+t+': '+W; n=s.ch+' or lower is a home run'; }
    if(s.want&&!s.hr) n=s.wind?'The '+(t==null?'swing':'roll')+' was a home run, the wind kept it in':'The '+(t==null?'swing':'roll')+' was a home run, but he can\'t hit it that far here'; else if(!s.want&&s.hr) n='The wind carried it out';
    return '<div class="c">Home run chance '+s.ch+'%</div><div class="r" style="color:'+k+'">'+r+'</div>'+(n?'<div class="n">'+n+'</div>':'')+(s.tip?'':'<div class="n">Spot '+Math.round(s.x)+(s.dr?', drifted '+Math.abs(s.dr):a?', no drift':'')+'</div>'); }
  function rc(q){ var e=document.querySelector(q); if(!e) return null; var r=e.getBoundingClientRect(); return r.width>4&&r.height>4&&getComputedStyle(e).visibility!=='hidden'?r:null; }
  function place(){ var ph=R.classList.contains('phoneUI'), W=innerWidth, HH=innerHeight, k=ph?Math.max(1,W/Math.min(W,W>HH?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height))):1; box.classList.toggle('sm',ph||HH<560); var tall=ph&&HH>W*1.2; box.classList.toggle('w',tall); box.style.zoom=k>1.05?k:'';
    var st=rc('.stage')||{left:0,right:W,bottom:HH,top:0}, l=Math.max(0,st.left), r=Math.min(W,st.right), bt=Math.min(HH,st.bottom), ms=rc('#ctBox'), left=!(ms&&ms.left+ms.width/2<(l+r)/2), z=k>1.05?k:1, b=box.getBoundingClientRect(), w=b.width, h=b.height, x=left?l+10:r-w-10, y=bt-h-10;
    for(var i=0;i<4;i++) ['#ctBox','#nswBox','#phHud .b','#phOpp','#liveDist','#phHud #windChip'].forEach(function(q){ var o=rc(q); if(o&&o.left<x+w+4&&o.right>x-4&&o.top<y+h+4&&o.bottom>y-4) y=o.top-h-6; });
    if(tall){ var pb=rc('#phHud .b'); x=(W-w)/2; y=(pb?pb.bottom:bt)+8*z; if(pb&&y+h>HH-2) y=pb.top-h-8*z; }   /* held tall: under the score, off the field */
    box.style.left=x/z+'px'; box.style.top=Math.max(4,y)/z+'px'; }
  function hide(){ if(box) box.hidden=true; }
  function tick(){ if(!box||box.hidden) return; try{ if(R.classList.contains('phoneUI')&&!R.classList.contains('phField')&&performance.now()-box.__t>1500||typeof S!=='undefined'&&S.pitchInFlight&&ball!==was) return hide(); place(); }catch(e){} }
  window.__sprayBox={ hide:hide, show:function(s){ try{ if(!box){ box=document.createElement('div'); box.id='sprayBox'; box.setAttribute('role','status'); document.body.appendChild(box); (window.__every||setInterval)(tick,150); }
    box.innerHTML='<h4>'+N[s.b]+', '+H[s.h]+' '+L[s.l]+' pitch'+(R.classList.contains('phoneUI')?'':', '+(s.d?Math.abs(s.d)+' ms '+(s.d<0?'early':'late'):'0 ms'))+'</h4>'+svg(s)+words(s); was=typeof ball!=='undefined'?ball:null; box.__t=performance.now(); box.hidden=false; place(); }catch(e){ console.warn('newswing spray box',e); } } };
}catch(e){ console.error('[js/spray-sandbox.js]',e); } })();
