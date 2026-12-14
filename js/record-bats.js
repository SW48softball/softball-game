/* ==== v518 script 60 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/record-bats.js #60]",e); }
/* ==== v518 script 61: DW 2026-11-30: Record 10 at-bats for fixing the defense ==== */
try{
/* DW 2026-11-30: Record 10 at-bats for fixing the defense */
(function(){
const N=10, R={liveUntil:0, on:false, st:null, mr:null, type:'', n:0, key:null, clips:[], cur:null, t0:0, wantStop:false};
const btn=document.createElement('button'); btn.id='btnDefRec'; btn.type='button'; btn.title='Record the next 10 at-bats, one clip each, so you can send the ones with defensive mistakes';
const lab=()=>{ btn.classList.toggle('on',R.on); btn.textContent=R.on?('Recording at-bat '+R.n+' of '+N+' (stop)'):(R.clips.length?'Review the '+R.clips.length+' at-bats':'Record 10 at-bats'); };
const place=()=>{ const mb=document.getElementById('btnMenu'); if(mb&&mb.parentNode) mb.after(btn); else { btn.style.cssText='position:fixed;left:12px;bottom:12px;z-index:60'; document.body.appendChild(btn); } lab(); };
if(document.readyState==='loading') addEventListener('DOMContentLoaded',place); else place();
const say=m=>{ try{ log(m); }catch(e){} };
const paKey=()=>{ try{ return S.inning+'|'+(S.half?1:0)+'|'+S.order; }catch(e){ return '?'; } };
const who=()=>{ try{ const b=curBatter(); return b?b.name:'?'; }catch(e){ return '?'; } };
const r1=v=>typeof v==='number'?Math.round(v*10)/10:v;
function flat(o,skip){ const out={}; if(!o) return null; for(const k in o){ if(skip&&skip.includes(k)) continue; let v; try{ v=o[k]; }catch(e){ continue; } const t=typeof v; if(t==='number'||t==='boolean'||(t==='string'&&v.length<120)) out[k]=r1(v); } return out; }
function newClip(){ const c={no:R.clips.length+1, batter:who(), key:paKey(), start:new Date().toISOString(), inning:(typeof S!=='undefined'?S.inning:null), half:(typeof S!=='undefined'?(S.half?'bottom':'top'):null),
    teams:(()=>{ try{ return TEAMS.slice(0,2).map(t=>t.name); }catch(e){ return null; } })(), park:(()=>{ try{ return window.__PARK; }catch(e){ return null; } })(), events:[], frames:[], blob:null, url:null, mb:0 };
  R.clips.push(c); R.cur=c; R.n=c.no; R.t0=performance.now(); return c; }
const T=()=>Math.round(performance.now()-R.t0)/1000;
function ev(type,d){ if(R.on&&R.cur) R.cur.events.push(Object.assign({t:T(),type},d||{})); }
function startSeg(){ const c=newClip(); const mr=new MediaRecorder(R.st, R.type?{mimeType:R.type, videoBitsPerSecond:16e6, audioBitsPerSecond:192e3}:{videoBitsPerSecond:16e6}), ch=[]; R.mr=mr;
  mr.ondataavailable=e=>{ if(e.data&&e.data.size) ch.push(e.data); };
  mr.onstop=()=>{ const b=new Blob(ch,{type:R.type||'video/webm'}); c.blob=b; c.mb=+(b.size/1e6).toFixed(1); c.url=URL.createObjectURL(b); c.end=new Date().toISOString(); if(!R.on && R.clips.every(x=>x.blob)) showList(); };
  mr.start(1000); ev('start',{batter:c.batter, count:(()=>{ try{ return S.balls+'-'+S.strikes+', '+S.outs+' out'; }catch(e){ return ''; } })()}); lab(); }
function endSeg(){ try{ if(R.mr&&R.mr.state!=='inactive') R.mr.stop(); }catch(e){} R.mr=null; }
function stopAll(){ if(!R.on) return; R.on=false; endSeg(); try{ R.st.getTracks().forEach(t=>t.stop()); }catch(e){} R.st=null; lab(); say('Recording stopped. The list of at-bats opens in a moment.'); }
btn.onclick=async e=>{ e.target.blur();
  if(R.on){ stopAll(); return; }
  if(R.clips.length){ showList(); return; }
  try{
    R.st=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:30}, width:{ideal:Math.round(screen.width*(devicePixelRatio||1))}, height:{ideal:Math.round(screen.height*(devicePixelRatio||1))}}, audio:true, preferCurrentTab:true, selfBrowserSurface:'include'}); try{ R.st.getVideoTracks()[0].contentHint='detail'; }catch(_){}   /* DW 2026-12-03: sharper clips */
    R.type=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||'';
    R.st.getVideoTracks()[0].addEventListener('ended', stopAll);
    R.on=true; R.key=paKey(); R.wantStop=false; startSeg(); say('Recording the next 10 at-bats, one clip each. The button shows which one.');
  }catch(err){ R.on=false; lab(); say('Recording did not start. When Chrome asks what to share, pick this tab.'); }
};
/* a new batter = a new clip (only once the last play is over) */
__every(()=>{ if(!R.on) return; const k=paKey(); if(k===R.key) return;
  let live=false; try{ const F=window.FIELD3D&&FIELD3D.FIELDERS; live=!!(F&&F.play&&!F.play.done); }catch(e){}
  if(live) return; R.key=k; endSeg(); if(R.clips.length>=N){ stopAll(); return; } startSeg(); },250);
/* play data: fielders and runners 10 times a second while a play is live */
__every(()=>{ if(!R.on||!R.cur) return; try{ const F=window.FIELD3D&&FIELD3D.FIELDERS; const P=F&&F.play; if(!P||performance.now()>R.liveUntil) { if(!P) R.lastP=null; return; }
  if(R.lastP!==P){ R.lastP=P; ev('play',{play:flat(P,['events'])}); }
  if(R.cur.frames.length>6000) return;
  R.cur.frames.push({t:T(), note:P.note||'', f:F.list.map(g=>{ const o=flat(g,['mesh','mats']); o.name=g.r&&g.r.name||''; if(g.task) o.task=flat(g.task); return o; }), ev:(P.events||[]).length});
  const pe=P.events||[]; R.evSeen=R.evSeen||new WeakMap(); const seen=R.evSeen.get(P)||0; for(let i=seen;i<pe.length;i++) ev('playEvent',{e:(()=>{ try{ return JSON.parse(JSON.stringify(pe[i],(k,v)=>typeof v==='number'?r1(v):(v&&typeof v==='object'&&k&&(v.mesh||v.mats))?(v.pos||v.kind):v)); }catch(e){ return String(pe[i]); } })()}); R.evSeen.set(P,pe.length);
  }catch(e){} },100);
/* the pitch, the batted ball, the result and the announcer (they all pass through the game's message line) */
addEventListener('message', e=>{ const d=e.data; if(!R.on||!d||!d.f3d) return;
  if(d.f3d==='call' && d.m==='hit') R.liveUntil=Infinity; if(d.f3d==='call' && d.m==='hit') ev('hit',{ev:r1(d.a&&d.a[0]), la:r1(d.a&&d.a[1]), spray:r1(d.a&&d.a[2]), opts:(()=>{ try{ return JSON.parse(JSON.stringify(d.a[3]||{})); }catch(_){ return null; } })()});
  else if(d.f3d==='call' && typeof d.text==='string') ev('call',{text:d.text.slice(0,200)});
  else if(d.f3d==='done') R.liveUntil=performance.now()+2500; if(d.f3d==='done') ev('result',{res:(()=>{ try{ return JSON.parse(JSON.stringify(d.res)); }catch(_){ return null; } })()}); });
try{ const s0=ANN.say.bind(ANN); ANN.say=function(t,...a){ try{ ev('announcer',{text:String(t).slice(0,200)}); }catch(e){} return s0(t,...a); }; }catch(e){}
/* DW's keys (throws, runners, swing) */
addEventListener('keydown', e=>{ if(!R.on||e.repeat) return; ev('key',{key:e.code||e.key}); }, true);
addEventListener('keyup', e=>{ if(!R.on) return; if(/^(Arrow|Numpad[2468])/.test(e.code||'')) ev('keyUp',{key:e.code}); }, true);
function dl(name,blobOrUrl){ const a=document.createElement('a'); a.href=typeof blobOrUrl==='string'?blobOrUrl:URL.createObjectURL(blobOrUrl); a.download=name; document.body.appendChild(a); a.click(); a.remove(); }
const stamp=()=>new Date().toISOString().slice(0,16).replace(/[-:]/g,'').replace('T','_');
function showList(){ let w=document.getElementById('defRecList'); if(w) w.remove(); w=document.createElement('div'); w.id='defRecList';
  const st=R.set||(R.set=stamp()); const ext=(R.type||'').includes('mp4')?'mp4':'webm';
  w.innerHTML='<div class="card"><h2>Your '+R.clips.length+' at-bats</h2><div>Watch any at-bat, then <b>Save</b> the ones with a defensive mistake. Also save the <b>play data</b> file once, and send me the saved files.</div>'
    +'<div class="row"><span class="t"><b>Play data for all '+R.clips.length+' at-bats</b> (one small file)</span><button class="big" data-a="data">Save play data</button></div>'
    +R.clips.map((c,i)=>'<div class="row" data-i="'+i+'"><span class="t"><b>#'+c.no+'</b> '+c.batter+' &middot; '+(c.half||'')+' '+(c.inning||'')+' &middot; '+(c.mb||'?')+' MB</span><button data-a="watch">Watch</button><button data-a="save">Save</button></div><div data-v="'+i+'"></div>').join('')
    +'<div class="row"><button data-a="close">Close (keep them)</button><span class="t"></span><button data-a="again">Delete these and record 10 more</button></div></div>';
  w.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const a=b.dataset.a, row=b.closest('.row'), i=row&&row.dataset.i!=null?+row.dataset.i:-1, c=R.clips[i];
    if(a==='watch'&&c){ const box=w.querySelector('[data-v="'+i+'"]'); if(box.firstChild){ box.innerHTML=''; return; } box.innerHTML=''; const v=document.createElement('video'); v.src=c.url; v.controls=true; v.autoplay=true; box.appendChild(v); }
    else if(a==='save'&&c){ dl('defense_'+st+'_atbat'+String(c.no).padStart(2,'0')+'.'+ext, c.url); b.classList.add('saved'); b.textContent='Saved'; }
    else if(a==='data'){ const data={game:'DW\'s Slowpitch 27 night game', saved:new Date().toISOString(), set:st, clips:R.clips.map(c=>{ const o=Object.assign({},c); delete o.blob; delete o.url; o.file='defense_'+st+'_atbat'+String(c.no).padStart(2,'0')+'.'+ext; return o; })};
      dl('defense_'+st+'_playdata.json', new Blob([JSON.stringify(data)],{type:'application/json'})); b.classList.add('saved'); b.textContent='Saved'; }
    else if(a==='close'){ w.remove(); lab(); }
    else if(a==='again'){ for(const c of R.clips) try{ URL.revokeObjectURL(c.url); }catch(_){} R.clips=[]; R.set=null; w.remove(); lab(); say('The 10 at-bats were deleted. Press Record 10 at-bats to start the next 10.'); } };
  document.body.appendChild(w); lab(); }
window.__defRec=R;
})();

}catch(e){ console.error("[js/record-bats.js #61]",e); }
/* ==== v518 script 62 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/record-bats.js #62]",e); }
/* ==== v518 script 63: DW 2026-11-30: bats / throws from the current sheet ==== */
try{
/* DW 2026-11-30: bats / throws from the current sheet */ Object.assign(BATS_L,{"Anthony Sebastian Acevedo": false, "Joseph Bennett": false, "Andrew Collins": false, "Austyn Dawe": false, "Tyler Ervine": false, "Faron Fry": false, "Jeremy Fry": false, "Ryan Harvey": false, "Arlis Miller": false, "Joseph Miller": true, "Justin Mucciarelli": false, "Josh Riley": false, "Tyler Storey": false, "Jarred Vanderhoof": true, "Brandon Yoder": true, "Jason Branch": false, "Filip Cabell-Washington": false, "Henry Campbell": true, "Greg Connell": false, "Mason Farmer": true, "Nicholas Guillen": false, "William Harris": false, "Daniel Herren": false, "Cody Herring": true, "Erik Nevoso": false, "Michal Rainer": false, "William Scott": true, "Matthew Valencia": true, "Don Walsh": false, "Jerry Williams": true, "Johnathon Williams": false, "Buddy Wolf": true, "Austin Andrews": false, "Heath Barnes": false, "Cory Briggs": false, "Daniel Cayton": false, "Travis Clark": false, "Bradley Jones": false, "F Quincy Latimore II": false, "Steele Lewis": false, "Bubba Mack": false, "Tyler Marshburn": false, "Phil Matte": false, "Jason Matusik": false, "Kyle Pearson": false, "Bradley Reckart": false, "Everett Williams": true, "Jeremy Yates": true, "Carlos Abrigo": false, "Chris Anninos": false, "Joseph Capparelli": false, "Patrick Center": false, "Cody Collins": false, "Bryan Dezern": false, "Tyler Dickens": false, "Chad Erickson": false, "Ryan Honeycutt": true, "John Radich": false, "Robbie Scott": false, "Brandon Streets": false, "Marc Wik": true, "Matthew Brady": false, "Kade Christensen": true, "Eric Conen": false, "Andrew Hall": false, "Jagger Harjo": false, "Danny Higa": false, "Kyle Johnson": false, "Zach Ketcherside": false, "Blake Lively": true, "Justin Lutheran": false, "Bill Pearson": false, "Daontre Porter": false, "Richard Rollice": false, "Joel Sanchez": false, "Peter Seiden": false, "CJ Shepherd": false, "Zackary Smith": true, "Chaunsey Sumner": false, "Cody Anthony": false, "Joe Boland": false, "Orlando Castillo": false, "Nick Day": false, "Joe Bennett": false, "Joey Miller": true}); Object.assign(window.THROWS=window.THROWS||{},{"Anthony Sebastian Acevedo": "R", "Joseph Bennett": "R", "Andrew Collins": "R", "Austyn Dawe": "R", "Tyler Ervine": "R", "Faron Fry": "R", "Jeremy Fry": "R", "Ryan Harvey": "R", "Arlis Miller": "R", "Joseph Miller": "L", "Justin Mucciarelli": "R", "Josh Riley": "R", "Tyler Storey": "R", "Jarred Vanderhoof": "R", "Brandon Yoder": "L", "Jason Branch": "R", "Filip Cabell-Washington": "R", "Henry Campbell": "R", "Greg Connell": "R", "Mason Farmer": "R", "Nicholas Guillen": "R", "William Harris": "R", "Daniel Herren": "R", "Cody Herring": "R", "Erik Nevoso": "R", "Michal Rainer": "R", "William Scott": "R", "Matthew Valencia": "L", "Don Walsh": "R", "Jerry Williams": "R", "Johnathon Williams": "R", "Buddy Wolf": "L", "Austin Andrews": "R", "Heath Barnes": "R", "Cory Briggs": "R", "Daniel Cayton": "R", "Travis Clark": "R", "Bradley Jones": "R", "F Quincy Latimore II": "R", "Steele Lewis": "R", "Bubba Mack": "R", "Tyler Marshburn": "R", "Phil Matte": "R", "Jason Matusik": "R", "Kyle Pearson": "R", "Bradley Reckart": "R", "Everett Williams": "R", "Jeremy Yates": "R", "Carlos Abrigo": "R", "Chris Anninos": "R", "Joseph Capparelli": "R", "Patrick Center": "R", "Cody Collins": "R", "Bryan Dezern": "R", "Tyler Dickens": "R", "Chad Erickson": "R", "Ryan Honeycutt": "R", "John Radich": "R", "Robbie Scott": "R", "Brandon Streets": "R", "Marc Wik": "R", "Matthew Brady": "R", "Kade Christensen": "R", "Eric Conen": "R", "Andrew Hall": "R", "Jagger Harjo": "R", "Danny Higa": "R", "Kyle Johnson": "R", "Zach Ketcherside": "L", "Blake Lively": "R", "Justin Lutheran": "R", "Bill Pearson": "R", "Daontre Porter": "R", "Richard Rollice": "R", "Joel Sanchez": "R", "Peter Seiden": "R", "CJ Shepherd": "R", "Zackary Smith": "R", "Chaunsey Sumner": "R", "Zachary Walters": "R", "Cody Anthony": "R", "Joe Boland": "R", "Orlando Castillo": "R", "Nick Day": "R", "Joe Bennett": "R", "Joey Miller": "L"});
}catch(e){ console.error("[js/record-bats.js #63]",e); }
/* ==== v518 script 64 ==== */
try{
window.__ldp&&__ldp(92)
}catch(e){ console.error("[js/record-bats.js #64]",e); }
