/* ==== v518 script 107 ==== */
try{
(()=>{ /* DW 2026-12-05: Salary Cap Tournament. Each team gets the same points to buy players (price = OVERALL, column A of '2026 A+ Players');
  the same player can be on any number of teams; each team picks its uniform (any team look or any colours). Saved in localStorage sbCapDraft. */
  const PRICE={"Arlis Miller":93,"Jeremy Fry":73,"Tyler Ervine":97,"Joe Bennett":91,"Austyn Dawe":85,"Tyler Storey":74,"Ryan Harvey":72,"Faron Fry":83,"Joey Miller":94,"Brandon Yoder":63,"Travis Clark":95,"Kyle Pearson":97,"Bradley Jones":85,"Tyler Marshburn":85,"Jeremy Yates":74,"Everett Williams":88,"Daniel Cayton":91,"Jason Matusik":75,"Cory Briggs":84,"Phil Matte":81,"Heath Barnes":77,"Austin Andrews":41,"F Quincy Latimore II":79,"Steele Lewis":84,"Bubba Mack":57,"Bradley Reckart":63,"Mason Farmer":93,"Johnathon Williams":97,"Daniel Herren":94,"Henry Campbell":91,"Buddy Wolf":93,"Filip Cabell-Washington":88,"Don Walsh":89,"Greg Connell":83,"Matthew Valencia":79,"William Harris":73,"Jason Branch":54,"Nicholas Guillen":45,"Erik Nevoso":67,"Michal Rainer":78,"Jerry Williams":36,"Ryan Honeycutt":95,"John Radich":96,"Joseph Capparelli":88,"Robbie Scott":82,"Tyler Dickens":73,"Chris Anninos":68,"Cody Collins":65,"Carlos Abrigo":63,"Brandon Streets":61,"Chad Erickson":49,"Bryan Dezern":39,"Patrick Center":85,"Marc Wik":78,"Monty Tucker":76,"Mike Macenko":86};
  const TEAMCOL=[["NFL","Arizona Cardinals",["97233F","000000","FFB612"]],["NFL","Atlanta Falcons",["A71930","000000","A5ACAF"]],["NFL","Baltimore Ravens",["241773","000000","9E7C0C"]],["NFL","Buffalo Bills",["00338D","C60C30"]],["NFL","Carolina Panthers",["0085CA","101820","BFC0BF"]],["NFL","Chicago Bears",["0B162A","C83803"]],["NFL","Cincinnati Bengals",["FB4F14","000000"]],["NFL","Cleveland Browns",["311D00","FF3C00"]],["NFL","Dallas Cowboys",["003594","869397","041E42"]],["NFL","Denver Broncos",["FB4F14","002244"]],["NFL","Detroit Lions",["0076B6","B0B7BC"]],["NFL","Green Bay Packers",["203731","FFB612"]],["NFL","Houston Texans",["03202F","A71930"]],["NFL","Indianapolis Colts",["002C5F","A2AAAD"]],["NFL","Jacksonville Jaguars",["006778","101820","D7A22A"]],["NFL","Kansas City Chiefs",["E31837","FFB81C"]],["NFL","Las Vegas Raiders",["000000","A5ACAF"]],["NFL","Los Angeles Chargers",["0080C6","FFC20E"]],["NFL","Los Angeles Rams",["003594","FFA300"]],["NFL","Miami Dolphins",["008E97","FC4C02","005778"]],["NFL","Minnesota Vikings",["4F2683","FFC62F"]],["NFL","New England Patriots",["002244","C60C30","B0B7BC"]],["NFL","New Orleans Saints",["D3BC8D","101820"]],["NFL","New York Giants",["0B2265","A71930"]],["NFL","New York Jets",["125740","000000"]],["NFL","Philadelphia Eagles",["004C54","A5ACAD","ACC0C6"]],["NFL","Pittsburgh Steelers",["FFB612","101820"]],["NFL","San Francisco 49ers",["AA0000","B3995D"]],["NFL","Seattle Seahawks",["002244","69BE28","A5ACAF"]],["NFL","Tampa Bay Buccaneers",["D50A0A","FF7900","34302B"]],["NFL","Tennessee Titans",["0C2340","4B92DB","C8102E"]],["NFL","Washington Commanders",["5A1414","FFB612"]],["MLB","Arizona Diamondbacks",["A71930","E3D4AD","30CED8"]],["MLB","Athletics",["003831","EFB21E"]],["MLB","Atlanta Braves",["CE1141","13274F"]],["MLB","Baltimore Orioles",["DF4601","000000"]],["MLB","Boston Red Sox",["BD3039","0C2340"]],["MLB","Chicago Cubs",["0E3386","CC3433"]],["MLB","Chicago White Sox",["27251F","C4CED4"]],["MLB","Cincinnati Reds",["C6011F","000000"]],["MLB","Cleveland Guardians",["00385D","E50022"]],["MLB","Colorado Rockies",["333366","C4CED4","131413"]],["MLB","Detroit Tigers",["0C2340","FA4616"]],["MLB","Houston Astros",["EB6E1F","002D62"]],["MLB","Kansas City Royals",["004687","BD9B60"]],["MLB","Los Angeles Angels",["BA0021","003263"]],["MLB","Los Angeles Dodgers",["005A9C","EF3E42"]],["MLB","Miami Marlins",["00A3E0","EF3340","000000"]],["MLB","Milwaukee Brewers",["12284B","FFC52F"]],["MLB","Minnesota Twins",["002B5C","D31145"]],["MLB","New York Mets",["002D72","FF5910"]],["MLB","New York Yankees",["0C2340","C4CED3"]],["MLB","Philadelphia Phillies",["E81828","002D72"]],["MLB","Pittsburgh Pirates",["27251F","FDB827"]],["MLB","San Diego Padres",["2F241D","FFC425"]],["MLB","San Francisco Giants",["FD5A1E","27251F","EFD19F"]],["MLB","Seattle Mariners",["005C5C","0C2C56","C4CED4"]],["MLB","St. Louis Cardinals",["C41E3A","0C2340","FEDB00"]],["MLB","Tampa Bay Rays",["092C5C","8FBCE6","F5D130"]],["MLB","Texas Rangers",["003278","C0111F"]],["MLB","Toronto Blue Jays",["134A8E","1D2D5C","E8291C"]],["MLB","Washington Nationals",["AB0003","14225A"]],["SEC","Alabama Crimson Tide",["9E1B32","828A8F"]],["SEC","Arkansas Razorbacks",["9D2235","000000"]],["SEC","Auburn Tigers",["0C2340","E87722"]],["SEC","Florida Gators",["0021A5","FA4616"]],["SEC","Georgia Bulldogs",["BA0C2F","000000"]],["SEC","Kentucky Wildcats",["0033A0","FFFFFF"]],["SEC","LSU Tigers",["461D7C","FDD023"]],["SEC","Mississippi State Bulldogs",["660000","FFFFFF"]],["SEC","Missouri Tigers",["F1B82D","000000"]],["SEC","Oklahoma Sooners",["841617","FDF9D8"]],["SEC","Ole Miss Rebels",["CE1126","14213D"]],["SEC","South Carolina Gamecocks",["73000A","000000"]],["SEC","Tennessee Volunteers",["FF8200","58595B"]],["SEC","Texas A&M Aggies",["500000","FFFFFF"]],["SEC","Texas Longhorns",["BF5700","333F48"]],["SEC","Vanderbilt Commodores",["000000","CFAE70"]],["Big Ten","Illinois Fighting Illini",["E84A27","13294B"]],["Big Ten","Indiana Hoosiers",["990000","EEEDEB"]],["Big Ten","Iowa Hawkeyes",["FFCD00","000000"]],["Big Ten","Maryland Terrapins",["E03A3E","FFD520","000000"]],["Big Ten","Michigan State Spartans",["18453B","FFFFFF"]],["Big Ten","Michigan Wolverines",["00274C","FFCB05"]],["Big Ten","Minnesota Golden Gophers",["7A0019","FFCC33"]],["Big Ten","Nebraska Cornhuskers",["E41C38","F5F1E7"]],["Big Ten","Northwestern Wildcats",["4E2A84","FFFFFF"]],["Big Ten","Ohio State Buckeyes",["BB0000","666666"]],["Big Ten","Oregon Ducks",["154733","FEE123"]],["Big Ten","Penn State Nittany Lions",["041E42","FFFFFF"]],["Big Ten","Purdue Boilermakers",["CEB888","000000"]],["Big Ten","Rutgers Scarlet Knights",["CC0033","5F6A72"]],["Big Ten","UCLA Bruins",["2D68C4","F2A900"]],["Big Ten","USC Trojans",["990000","FFC72C"]],["Big Ten","Washington Huskies",["4B2E83","B7A57A"]],["Big Ten","Wisconsin Badgers",["C5050C","FFFFFF"]],["ACC","Boston College Eagles",["98002E","BC9B6A"]],["ACC","California Golden Bears",["003262","FDB515"]],["ACC","Clemson Tigers",["F56600","522D80"]],["ACC","Duke Blue Devils",["003087","FFFFFF"]],["ACC","Florida State Seminoles",["782F40","CEB888"]],["ACC","Georgia Tech Yellow Jackets",["B3A369","003057"]],["ACC","Louisville Cardinals",["AD0000","000000"]],["ACC","Miami Hurricanes",["F47321","005030"]],["ACC","NC State Wolfpack",["CC0000","000000"]],["ACC","North Carolina Tar Heels",["7BAFD4","13294B"]],["ACC","Pittsburgh Panthers",["003594","FFB81C"]],["ACC","SMU Mustangs",["0033A0","C8102E"]],["ACC","Stanford Cardinal",["8C1515","2E2D29"]],["ACC","Syracuse Orange",["F76900","000E54"]],["ACC","Virginia Cavaliers",["232D4B","F84C1E"]],["ACC","Virginia Tech Hokies",["630031","CF4420"]],["ACC","Wake Forest Demon Deacons",["9E7E38","000000"]],["Big 12","Arizona State Sun Devils",["8C1D40","FFC627"]],["Big 12","Arizona Wildcats",["CC0033","003366"]],["Big 12","Baylor Bears",["154734","FFB81C"]],["Big 12","BYU Cougars",["002E5D","FFFFFF"]],["Big 12","Cincinnati Bearcats",["E00122","000000"]],["Big 12","Colorado Buffaloes",["CFB87C","000000"]],["Big 12","Houston Cougars",["C8102E","FFFFFF"]],["Big 12","Iowa State Cyclones",["C8102E","F1BE48"]],["Big 12","Kansas Jayhawks",["0051BA","E8000D"]],["Big 12","Kansas State Wildcats",["512888","D1D1D1"]],["Big 12","Oklahoma State Cowboys",["FF7300","000000"]],["Big 12","TCU Horned Frogs",["4D1979","A3A9AC"]],["Big 12","Texas Tech Red Raiders",["CC0000","000000"]],["Big 12","UCF Knights",["BA9B37","000000"]],["Big 12","Utah Utes",["CC0000","000000"]],["Big 12","West Virginia Mountaineers",["002855","EAAA00"]],["Independent","Notre Dame Fighting Irish",["0C2340","C99700"]]];   /* [league, team, [hex colours, main first]] */
  const D=document, LSk='sbCapDraft', esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.__CAP_PRICE=PRICE; window.__CAP_TEAMCOL=TEAMCOL;
  const pool=()=>{ const seen=new Set(), out=[];
    try{ (window.TEAMS||TEAMS).forEach(t=>(t.all||t.lineup||[]).forEach(p=>{ if(!seen.has(p.name)&&PRICE[p.name]!=null){ seen.add(p.name); out.push({name:p.name,pos:p.pos||'',from:t.name}); } })); }catch(e){}
    (window.__GUESTS||[]).forEach(p=>{ if(!seen.has(p.name)&&PRICE[p.name]!=null){ seen.add(p.name); out.push({name:p.name,pos:p.pos||'',from:p.grp||'Other players'}); } });
    return out.sort((a,b)=>PRICE[b.name]-PRICE[a.name]||a.name.localeCompare(b.name)); };
  const blank=(n)=>({name:'Team '+n, look:'own', uni:null, players:[], pos:{}, order:[]});
  const fix=t=>{ t.pos=t.pos||{}; t.order=(t.order||[]).filter(n=>t.players.includes(n)&&t.pos[n]); Object.keys(t.pos).forEach(n=>{ if(!t.players.includes(n)) delete t.pos[n]; }); t.players.forEach(n=>{ if(t.pos[n]&&!t.order.includes(n)) t.order.push(n); }); return t; };
  const load=()=>{ let s=null; try{ s=JSON.parse(localStorage.getItem(LSk)||'null'); }catch(e){} if(!s||!Array.isArray(s.teams)) s={name:'Salary Cap Tournament',budget:600,minP:10,teams:[1,2,3,4].map(blank)}; s.teams.forEach(t=>{ fix(t); uniFix(t); }); s.act=s.act|0; return s; };
  const save=s=>{ try{ localStorage.setItem(LSk,JSON.stringify(s)); }catch(e){} };
  const spent=t=>t.players.reduce((a,n)=>a+(PRICE[n]||0),0);
  const NEU=['#F4F4F4','#9EA2A8','#1C1C20'], NEUN=['White','Grey','Black'];
  const isNeutral=h=>{ const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), mx=Math.max(...v), d=mx-Math.min(...v); return d<14 || d/Math.max(mx,1)<0.13 || (mx<40&&d<20); };
  const preset=name=>{ const T=TEAMCOL.find(x=>x[1]===name); if(!T) return null; const C=T[2].map(x=>'#'+x.toUpperCase()), col=C.filter(c=>!isNeutral(c));
    const shirt=col[0]||C[0], other=C.filter(c=>c!==shirt), letters=other.find(c=>!isNeutral(c))||other[0]||'#FFFFFF';
    return {team:name, colors:C, shirt, letters, cap:(C[0]!==shirt&&!isNeutral(C[0]))?C[0]:shirt, pants:'#F4F4F4', nPipe:2, pipes:[letters,shirt,letters], pipeW:1}; };
  const uniFix=t=>{ if(t.uni||t.look==='own') return t; if(t.look==='custom'&&t.custom){ const c=t.custom; t.uni={team:null,colors:[],shirt:c.shirt,letters:c.letters,cap:c.cap,pants:c.pants,nPipe:1,pipes:[c.pipe,c.shirt,c.pipe],pipeW:1}; } else t.uni=preset(t.look); if(!t.uni) t.look='own'; return t; };
  window.__capPreset=preset;
  const lookCols=t=>(t.look==='own'||!t.uni)?null:t.uni;
  /* DW 2026-12-06: a real player picture in the uniform maker that wears whatever is picked */
  /* models that passed the zoomed-in check; more are added as each player's picture is cleaned */
  const MODELS=[['harvey','Ryan Harvey'],['yoder','Brandon Yoder']];
  const MDp={}, MDc={};
  const mdLoad=k=>MDp[k]||(MDp[k]=new Promise(res=>{ const go=()=>{ const C=(window.__CAPMODELS||{})[k]; if(!C) return res(null); const L=src=>new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; });
      Promise.all([L(C.img),L(C.m1),L(C.m2)]).then(([a,b,c])=>{ if(!a||!b||!c) return res(null); const W=a.width,H=a.height, px=im=>{ const cv=D.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d'); x.drawImage(im,0,0); return x.getImageData(0,0,W,H).data; };
        res(MDc[k]={W,H,img:px(a),m1:px(b),m2:px(c)}); }); };
    if((window.__CAPMODELS||{})[k]) go(); else { const sc=D.createElement('script'); sc.src='players/capmodel_'+k+'.js?v=2'; sc.onload=go; sc.onerror=()=>res(null); D.head.appendChild(sc); } }));
  const hex=h=>{ h=String(h||'#888').replace('#',''); if(h.length===3) h=h.split('').map(x=>x+x).join(''); const n=parseInt(h,16)||0; return [n>>16&255,n>>8&255,n&255]; };
  const mdDraw=(cv,u)=>{ if(!cv||!u) return; const mk=(S&&MODELS.some(m=>m[0]===S.model))?S.model:'harvey'; mdLoad(mk).then(M=>{ if(!M||!cv.isConnected) return; const {W,H}=M; if(cv.width!==W){ cv.width=W; cv.height=H; } const x=cv.getContext('2d'), out=x.createImageData(W,H), o=out.data, I=M.img, A=M.m1, B=M.m2;
      const n=u.nPipe|0, pw=+u.pipeW||1, P=[hex(u.pipes&&u.pipes[0]),hex(u.pipes&&u.pipes[1]),hex(u.pipes&&u.pipes[0])], col=[null,hex(u.pants),hex(u.cap),hex(u.shirt),hex(u.letters),hex(u.belt||'#1C1C20')];
      const tint=(t,k,j,r)=>{ const lo=Math.min(k,1), hi=Math.max(k-1,0)*0.5; r[0]=t[0]*lo+(255-t[0])*hi; r[1]=t[1]*lo+(255-t[1])*hi; r[2]=t[2]*lo+(255-t[2])*hi; }, r1=[0,0,0], r2=[0,0,0];
      const leg=j=>{ if(!n) return col[1]; const dx=B[j]/4, hw=B[j+1]/16; if(dx>=63||!hw) return col[1]; const k=Math.floor(dx/(hw*pw*2)+0.5); return k<n?P[k]:col[1]; };
      for(let j=0;j<o.length;j+=4){ const a=I[j+3]; o[j+3]=a; if(!a) continue; const c=Math.round(A[j]/50); let R=I[j],G=I[j+1],Bl=I[j+2];
        if(c>0&&c<6){ const w=A[j+1]/255, k=A[j+2]/120, t=c===1?leg(j):col[c]; let kk=k; if(c===1){ kk=Math.max(k,0); if(t!==col[1]) kk=Math.min(Math.max(k,0.55),1); }
          tint(t,kk,j,r1); let bR=R,bG=G,bB=Bl; const uc=Math.round(B[j+2]/50); if(uc>0&&uc<6&&w<0.98){ tint(uc===1?leg(j):col[uc],k,j,r2); bR=r2[0]; bG=r2[1]; bB=r2[2]; }
          R=bR*(1-w)+r1[0]*w; G=bG*(1-w)+r1[1]*w; Bl=bB*(1-w)+r1[2]*w; }
        o[j]=R; o[j+1]=G; o[j+2]=Bl; }
      x.putImageData(out,0,0); }); };
  window.__capModelDraw=mdDraw;
  const swatch=(t,big)=>{ const c=lookCols(t); if(!c) return '<span class="capOwn">Each player wears his own team\'s uniform</span>';
    const n=c.nPipe|0, w=2.2*(+c.pipeW||1), cols=[c.pipes[0],c.pipes[1],c.pipes[0]], leg=x=>{ let r=''; for(let k=n-1;k>=0;k--){ const hw=w*(k+0.5); r+='<rect x="'+(x-hw)+'" y="44" width="'+(2*hw)+'" height="48" fill="'+cols[k]+'"/>'; } return r; };
    const W=big?120:46, H=big?144:55;
    return '<svg class="capSw" viewBox="0 0 80 96" width="'+W+'" height="'+H+'"><path d="M26 10 Q40 -2 54 10 L56 14 L24 14 Z" fill="'+c.cap+'"/><rect x="22" y="13" width="40" height="4" rx="2" fill="'+c.cap+'"/><rect x="14" y="18" width="52" height="27" rx="7" fill="'+c.shirt+'"/><text x="40" y="38" font-size="15" font-weight="900" text-anchor="middle" fill="'+c.letters+'" font-family="Arial Black,Arial">27</text>'
     +'<rect x="18" y="44" width="20" height="48" rx="3" fill="'+c.pants+'"/><rect x="42" y="44" width="20" height="48" rx="3" fill="'+c.pants+'"/>'+leg(20.5)+leg(59.5)+'</svg>'; };
  const css=D.createElement('style'); css.textContent=`
  #capWrap{position:fixed;inset:0;z-index:100000;background:rgba(6,10,20,.94);color:#eef2ff;font:15px/1.35 system-ui,Segoe UI,Arial,sans-serif;overflow:auto}
  #capWrap *{box-sizing:border-box}
  .capCard{max-width:1500px;margin:18px auto;padding:16px 18px;background:#121a2e;border:2px solid #3f82ff;border-radius:14px}
  .capTop{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
  #capExit{margin-left:auto;font:inherit;font-weight:800;padding:6px 14px;border-radius:8px;border:2px solid #ff8a94;background:#ff3340;color:#fff;cursor:pointer}
  #pcardWrap{z-index:100010 !important}.capRow[draggable=true]{cursor:grab}.capRow.drag{opacity:.5}
  #capMsg{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:100011;background:#ff3340;color:#fff;font-weight:700;padding:8px 14px;border-radius:8px}
  .capTop h2{margin:0;font-size:26px;color:#fff}.capTop input,.capTop select{font:inherit;padding:4px 6px;border-radius:6px;border:1px solid #4a5a80;background:#0b1222;color:#fff}
  .capNote{opacity:.8;font-size:13px}
  .capBody{display:grid;grid-template-columns:minmax(300px,380px) 1fr;gap:14px}
  .capPool{background:#0b1222;border:1px solid #2b3a60;border-radius:10px;padding:8px;max-height:calc(100vh - 170px);overflow:auto}
  .capPool .flt{display:flex;gap:6px;margin-bottom:6px}.capPool .flt input,.capPool .flt select{flex:1;font:inherit;padding:4px 6px;border-radius:6px;border:1px solid #4a5a80;background:#121a2e;color:#fff;min-width:0}
  .capRow{display:flex;align-items:center;gap:6px;padding:4px 4px;border-bottom:1px solid #1d2846}
  .capRow .pts{min-width:34px;text-align:center;font-weight:800;background:#ff3340;color:#fff;border-radius:6px;padding:1px 0}
  .capRow .nm{flex:1;min-width:0}.capRow .nm small{display:block;opacity:.6;font-size:11px}
  .capRow button{width:26px;height:26px;padding:0;border-radius:6px;border:1px solid #4a5a80;background:#1b2747;color:#fff;font-weight:700;cursor:pointer}
  .capRow button.on{background:#3f82ff;border-color:#9cc0ff}.capRow button:disabled{opacity:.3;cursor:not-allowed}
  .capTeams{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;align-content:start}
  .capTeam{background:#0b1222;border:2px solid #2b3a60;border-radius:10px;padding:10px}
  .capTeam .hd{display:flex;gap:8px;align-items:center}.capTeam .hd input{flex:1;font:inherit;font-weight:800;padding:4px 6px;border-radius:6px;border:1px solid #4a5a80;background:#121a2e;color:#fff;min-width:0}
  .capTeam .bud{display:flex;justify-content:space-between;margin:8px 0 4px;font-weight:700}.capTeam .bud .left{color:#7dff9a}.capTeam .bud .left.neg{color:#ff6b6b}
  .capBar{height:6px;background:#1d2846;border-radius:4px;overflow:hidden}.capBar i{display:block;height:100%;background:#3f82ff}
  .capTeam ol{margin:8px 0 0;padding-left:22px;min-height:24px}.capTeam li{display:flex;justify-content:space-between;gap:6px;padding:1px 0}.capTeam li b{color:#ffcf5a}
  .capTeam li button{border:0;background:none;color:#ff8a8a;cursor:pointer;font-size:14px;padding:0 2px}
  .capUni{display:flex;gap:8px;align-items:center;margin-top:8px}.capUni select{flex:1;font:inherit;font-size:13px;padding:3px;border-radius:6px;border:1px solid #4a5a80;background:#121a2e;color:#fff;min-width:0}
  .capCus{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;font-size:12px}.capCus label{display:flex;flex-direction:column;align-items:center}.capCus input{width:34px;height:24px;border:0;padding:0;background:none}
  .capOwn{font-size:12px;opacity:.75}.capCnt{font-size:12px;opacity:.85;margin-top:4px}.capCnt.ok{color:#7dff9a;opacity:1}
  .capBtns{display:flex;gap:10px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}.capBtns button{font:inherit;font-weight:700;padding:8px 14px;border-radius:8px;border:2px solid #3f82ff;background:#1b2747;color:#fff;cursor:pointer}
  .capBtns button.go{background:#ff3340;border-color:#ff8a94}.capBtns button:disabled{opacity:.45;cursor:not-allowed}
.capTabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.capTab{display:flex;flex-direction:column;align-items:flex-start;font:inherit;text-align:left;padding:6px 10px;border-radius:8px;border:2px solid #2b3a60;background:#0b1222;color:#fff;cursor:pointer;min-width:150px}
  .capTab.on{border-color:#ff3340;background:#24142a}.capTab b{color:#7dff9a}.capTab b.neg{color:#ff6b6b}.capTab small{opacity:.7}
  .capRow button.act{box-shadow:0 0 0 2px #ff3340 inset}
  .capTeam .hd{flex-wrap:wrap}.capGrid{display:grid;grid-template-columns:1fr 280px;gap:14px;margin-top:10px}
  .capLbl{font-weight:800;margin:8px 0 4px}.capLbl small{font-weight:400;opacity:.7;margin-left:6px}
  .capBench,.capEH{min-height:40px;display:flex;flex-wrap:wrap;gap:6px;padding:6px;border:1px dashed #4a5a80;border-radius:8px}
  .capChip{display:inline-block;padding:3px 8px;border-radius:14px;background:#1b2747;border:1px solid #6d86c0;cursor:grab;font-size:13px;white-space:nowrap;user-select:none}.capChip b{color:#ffcf5a}.capChip.sel{background:#ff3340;border-color:#fff}
  .capField{position:relative;height:430px;margin-top:8px;border-radius:12px;background:radial-gradient(ellipse at 50% 95%,#8a5a35 0 17%,transparent 17.5%),radial-gradient(ellipse at 50% 100%,#2f7d3a 0 70%,#245f2d 70% 100%);border:2px solid #1d4a24;overflow:hidden}
  .capSlot{position:absolute;transform:translate(-50%,-50%);min-width:118px;min-height:46px;padding:4px;border-radius:9px;background:rgba(8,14,28,.82);border:2px dashed #9cc0ff;text-align:center;cursor:pointer}
  .capSlot.full{border-style:solid;border-color:#7dff9a}.capSlot i{display:block;font-style:normal;font-weight:800;font-size:12px;color:#9cc0ff}.capSlot em,.capBench em,.capEH em{font-size:12px;opacity:.55}
  .hov{outline:3px solid #ffcf5a !important}
  .capOrder{margin:0;padding:0;list-style:none}.capBat{display:flex;gap:8px;align-items:center;padding:6px 8px;margin-bottom:4px;border-radius:8px;background:#1b2747;border:1px solid #4a5a80;cursor:grab}
  .capBat.sel{border-color:#ffcf5a;box-shadow:0 0 0 2px #ffcf5a inset}.capMv{width:24px;height:22px;padding:0;border-radius:5px;border:1px solid #4a5a80;background:#0b1222;color:#fff;cursor:pointer;font-size:11px}.capMv:disabled{opacity:.25;cursor:default}
  #capAuto{margin-left:8px;font:inherit;font-size:13px;font-weight:700;padding:3px 10px;border-radius:7px;border:2px solid #ffcf5a;background:#2a2410;color:#ffcf5a;cursor:pointer}
  .capOrder.off .capBat{cursor:default;opacity:.6}.capBat .no{width:22px;font-weight:800;color:#ff3340}.capBat .nm{flex:1}.capBat .ps{font-weight:700;color:#9cc0ff}
  @media (max-width:1100px){.capBody,.capGrid{grid-template-columns:1fr}}
.capUniBox{margin-top:8px;border:1px solid #2b3a60;border-radius:8px;padding:6px 8px}.capUniBox summary{cursor:pointer;display:flex;align-items:center;gap:10px;list-style:none}.capUniBox summary::-webkit-details-marker{display:none}
  .capUniEd{display:flex;gap:14px;margin-top:8px;flex-wrap:wrap}.capModel{display:block;height:330px;width:auto;max-width:100%;background:radial-gradient(ellipse at 50% 60%,#2f5a3c,#16291d);border-radius:10px;border:1px solid #2b3a60}.capModelCap{font-size:12px;opacity:.65;text-align:center;margin-top:3px}.capUniCtl{flex:1;min-width:300px}.capUL{display:flex;gap:8px;align-items:center}.capUL select{flex:1;font:inherit;padding:4px;border-radius:6px;border:1px solid #4a5a80;background:#121a2e;color:#fff}
  .capURow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}.capUC{display:flex;flex-direction:column;align-items:center;font-size:12px}.capUC input[type=color],.capURow>input[type=color]{width:40px;height:28px;border:1px solid #4a5a80;border-radius:6px;padding:0;background:none;cursor:pointer}
  .capUlbl{font-weight:700;font-size:13px;min-width:54px}.capPb{width:28px;height:28px;border-radius:6px;border:2px solid #4a5a80;cursor:pointer}.capPb.on{border-color:#ffcf5a;box-shadow:0 0 0 2px #ffcf5a}
  .capURow select{width:auto;flex:none;font:inherit;padding:3px;border-radius:6px;border:1px solid #4a5a80;background:#121a2e;color:#fff}.capTc{width:22px;height:22px;border-radius:5px;border:1px solid #4a5a80;display:inline-block}
  #capOpen{display:block;width:100%;margin:8px 0 0;text-align:left;font:16px/1.35 system-ui,Segoe UI,Arial,sans-serif;padding:10px 12px;border-radius:9px;border:1px solid #2d4258;background:#111c28;color:inherit;cursor:pointer}#capOpen:hover{border-color:#3f82ff}
  #capOpen b{color:inherit;font-size:16px;font-weight:600}#capOpen small{display:block;opacity:.8;font-size:14px;margin-top:2px}`;
  D.head.appendChild(css);
  let S=null, flt={q:'',from:''};
  const open=()=>{ S=load(); let w=D.getElementById('capWrap'); if(!w){ w=D.createElement('div'); w.id='capWrap'; D.body.appendChild(w);
      for(const ev of ['keydown','keyup','keypress']) w.addEventListener(ev,x=>{ if(ev==='keydown'&&w.__batKey&&w.__batKey(x)){ x.stopPropagation(); return; } if(x.key==='Escape'&&ev==='keydown') close(); x.stopPropagation(); }); }
    draw(); };
  const close=()=>{ const w=D.getElementById('capWrap'); if(w) w.remove(); };
  window.__capOpen=open;
  const POS=[['LF',14,22],['CF',50,10],['RF',86,22],['SS',30,46],['MI',50,40],['2B',70,46],['3B',17,64],['P',50,62],['1B',83,64],['C',50,86]];
  const FIELD=POS.map(p=>p[0]), MAXEH=3;
  let sel=null;   /* click-to-place fallback: picked player name */
  document.addEventListener('keydown',e=>{ const w=D.getElementById('capWrap'); if(w&&w.__batKey&&!(e.target.closest&&e.target.closest('#pcardWrap'))&&w.__batKey(e)) e.stopImmediatePropagation(); },true);
  let selBat=null;   /* DW 2026-12-06: picked batting-order spot, moved with the up/down arrows */
  /* DW 2026-12-06: the computer's lineup (2026 stats where he has 20+ trips, ratings otherwise) */
  const pObj=n=>{ try{ for(const t of TEAMS) for(const p of (t.all||[]).concat(t.lineup||[],t.lineup0||[])) if(p&&p.name===n) return p; }catch(e){} return (window.__GUESTS||[]).find(p=>p.name===n)||null; };
  const rate=n=>{ const p=pObj(n)||{}, f=p.bf||{}, pa=+f.PA||0, num=v=>parseFloat(String(v||'').replace(/[^0-9.]/g,''))||0;
    let obp=(((+p.bat||60)+(+p.eye||60))/200)*0.75, slg=((+p.power||60)/100)*1.6;
    if(pa>=20){ obp=(num(f.OBP)*pa+obp*20)/(pa+20); slg=(num(f.SLG)*pa+slg*20)/(pa+20); }
    return {n,obp,slg,ops:obp+slg,spd:+p.speed||50}; };
  const autoOrder=names=>{ let L=names.map(rate); const take=fn=>{ if(!L.length) return null; L.sort((a,b)=>fn(b)-fn(a)); return L.shift(); }, o=[];
    o[0]=take(r=>r.obp+r.spd*0.0015); o[2]=take(r=>r.ops); o[3]=take(r=>r.slg); o[1]=take(r=>r.obp); o[4]=take(r=>r.slg);
    L.sort((a,b)=>b.ops-a.ops); return o.filter(Boolean).concat(L).map(r=>r.n); };
  const moveBat=(t,n,d)=>{ const i=t.order.indexOf(n), j=i+d; if(i<0||j<0||j>=t.order.length) return false; t.order.splice(i,1); t.order.splice(j,0,n); return true; };
  const alertMsg=m=>{ let x=D.getElementById('capMsg'); if(!x){ x=D.createElement('div'); x.id='capMsg'; D.body.appendChild(x); } x.textContent=m; clearTimeout(x._t); x._t=setTimeout(()=>x.remove(),2600); };
  const place=(t,n,to)=>{ /* to = position, 'EH' or '' (bench) */
    const from=t.pos[n]||'';
    if(FIELD.includes(to)){ const occ=Object.keys(t.pos).find(k=>t.pos[k]===to&&k!==n); if(occ){ if(from) t.pos[occ]=from; else delete t.pos[occ]; } }
    if(to==='EH'&&from!=='EH'&&Object.values(t.pos).filter(v=>v==='EH').length>=MAXEH) return;
    if(to) t.pos[n]=to; else delete t.pos[n]; fix(t); };
  const draw=()=>{ const w=D.getElementById('capWrap'); if(!w) return; const P=pool(), B=+S.budget||600, N=S.teams.length; if(S.act>=N) S.act=0;
    const froms=[...new Set(P.map(p=>p.from))];
    const shown=P.filter(p=>(!flt.from||p.from===flt.from)&&(!flt.q||p.name.toLowerCase().includes(flt.q.toLowerCase())));
    const rows=shown.map(p=>'<div class="capRow" draggable="true" data-pool="'+esc(p.name)+'" title="Drag onto a field spot"><span class="pts">'+PRICE[p.name]+'</span><span class="nm">'+esc(p.name)+'<small>'+esc(p.pos)+' · '+esc(p.from)+'</small></span>'
      +S.teams.map((t,i)=>{ const on=t.players.includes(p.name), over=!on&&spent(t)+PRICE[p.name]>B; return '<button type="button" data-add="'+i+'" data-n="'+esc(p.name)+'" class="'+(on?'on':'')+(i===S.act?' act':'')+'"'+(over?' disabled title="Not enough points left"':' title="'+(on?'Take off ':'Add to ')+esc(t.name)+'"')+'>'+(i+1)+'</button>'; }).join('')+'</div>').join('');
    const tabs=S.teams.map((t,i)=>{ const left=B-spent(t); return '<button type="button" class="capTab'+(i===S.act?' on':'')+'" data-tab="'+i+'"><span>'+(i+1)+'. '+esc(t.name)+'</span><b class="'+(left<0?'neg':'')+'">'+left+' left</b><small>'+t.players.length+' players</small></button>'; }).join('');
    const t=S.teams[S.act], sp=spent(t), left=B-sp, filled=FIELD.every(f=>Object.values(t.pos).includes(f));
    const chip=n=>'<span contenteditable="false" class="capChip'+(sel===n?' sel':'')+'" draggable="true" data-chip="'+esc(n)+'">'+esc(n)+' <b>'+PRICE[n]+'</b></span>';
    const bench=t.players.filter(n=>!t.pos[n]).sort((a,b)=>PRICE[b]-PRICE[a]);
    const ehs=t.players.filter(n=>t.pos[n]==='EH');
    const field='<div class="capField">'+POS.map(([k,x,y])=>{ const who=Object.keys(t.pos).find(n=>t.pos[n]===k); return '<div class="capSlot'+(who?' full':'')+'" data-slot="'+k+'" style="left:'+x+'%;top:'+y+'%"><i>'+k+'</i>'+(who?chip(who):'<em>drop here</em>')+'</div>'; }).join('')+'</div>';
    const order=t.order.map((n,k)=>'<li contenteditable="false" class="capBat'+(filled&&selBat===n?' sel':'')+'" draggable="'+(filled?'true':'false')+'" data-bat="'+esc(n)+'"><span class="no">'+(k+1)+'</span><span class="nm">'+esc(n)+'</span><span class="ps">'+t.pos[n]+'</span>'+(filled?'<button type="button" class="capMv" data-mv="-1" data-bn="'+esc(n)+'" title="Move up"'+(k?'':' disabled')+'>▲</button><button type="button" class="capMv" data-mv="1" data-bn="'+esc(n)+'" title="Move down"'+(k<t.order.length-1?'':' disabled')+'>▼</button>':'')+'</li>').join('');
    const ready=S.teams.every(x=>FIELD.every(f=>Object.values(x.pos).includes(f))&&spent(x)<=B);
    w.innerHTML='<div class="capCard"><div class="capTop"><h2>💰 '+esc(S.name)+'</h2>'
      +'<label>Points per team <input id="capBud" type="number" min="100" max="2000" step="10" value="'+B+'" style="width:80px"></label>'
      +'<label>Teams <select id="capN">'+[2,3,4,5,6,8].map(k=>'<option'+(k===N?' selected':'')+'>'+k+'</option>').join('')+'</select></label>'
      +'<span class="capNote">Price = OVERALL rating. A player can be on any number of teams. Press a team number to buy him; press it again to give the points back. Or drag him from the list onto a spot on the field.</span><button type="button" id="capExit" title="Save and leave">✕ Exit</button></div>'
      +'<div class="capBody"><div class="capPool"><div class="flt"><input id="capQ" placeholder="Find a player" value="'+esc(flt.q)+'"><select id="capF"><option value="">All teams</option>'+froms.map(f=>'<option'+(f===flt.from?' selected':'')+'>'+esc(f)+'</option>').join('')+'</select></div>'+rows+'</div>'
      +'<div><div class="capTabs">'+tabs+'</div>'
      +'<div class="capTeam"><div class="hd"><input data-tn="'+S.act+'" value="'+esc(t.name)+'" maxlength="30"></div>'
      +'<details class="capUniBox"'+(S.uniOpen?' open':'')+'><summary><b>Uniform</b> '+swatch(t)+' <span>'+(t.look==='own'?'Own team uniforms':esc(t.uni&&t.uni.team?t.uni.team:'Custom colours'))+'</span></summary>'
      +'<div class="capUniEd"><div class="capUniPrev">'+(lookCols(t)?'<canvas class="capModel" width="625" height="787"></canvas><div class="capModelCap"><select data-model title="Model">'+MODELS.map(m=>'<option value="'+m[0]+'"'+(m[0]===(S.model||'harvey')?' selected':'')+'>'+esc(m[1])+'</option>').join('')+'</select> front and back</div>':swatch(t,true))+'</div><div class="capUniCtl">'
      +'<label class="capUL"><span>Start from</span><select data-look="'+S.act+'"><option value="own"'+(t.look==='own'?' selected':'')+'>Own team uniforms</option><option value="custom"'+(t.look!=='own'&&t.uni&&!t.uni.team?' selected':'')+'>Custom colours</option>'
        +['NFL','MLB','SEC','Big Ten','ACC','Big 12','Independent'].map(g=>'<optgroup label="'+g+'">'+TEAMCOL.filter(x=>x[0]===g).map(x=>'<option'+(t.look!=='own'&&t.uni&&t.uni.team===x[1]?' selected':'')+'>'+esc(x[1])+'</option>').join('')+'</optgroup>').join('')+'</select></label>'
      +(t.look==='own'||!t.uni?'':(()=>{ const u=t.uni, sw=(k,l)=>'<label class="capUC"><span>'+l+'</span><input type="color" data-uk="'+k+'" value="'+esc(u[k])+'"></label>';
          const tc=(u.colors||[]).filter(c=>!NEU.includes(c)), pants=NEU.map((c,k)=>[c,NEUN[k]]).concat(tc.map(c=>[c,'Team colour']));
          if(!u.belt) u.belt='#1C1C20'; const shirts=tc.map(c=>[c,'Team colour']).concat(NEU.map((c,k)=>[c,NEUN[k]]));
          return '<div class="capURow"><span class="capUlbl">Shirt</span>'+shirts.map(([c,l])=>'<button type="button" class="capPb'+(u.shirt.toUpperCase()===c.toUpperCase()?' on':'')+'" data-shirt="'+c+'" title="'+l+'" style="background:'+c+'"></button>').join('')+'</div>'
           +'<div class="capURow">'+sw('shirt','Shirt')+sw('letters','Letters')+sw('cap','Cap')+sw('belt','Belt')+'</div>'
           +'<div class="capURow"><span class="capUlbl">Pants</span>'+pants.map(([c,l])=>'<button type="button" class="capPb'+(u.pants.toUpperCase()===c.toUpperCase()?' on':'')+'" data-pants="'+c+'" title="'+l+'" style="background:'+c+'"></button>').join('')+'<input type="color" data-uk="pants" value="'+esc(u.pants)+'" title="Any colour"></div>'
           +'<div class="capURow"><span class="capUlbl">Piping</span><select data-np>'+['None','1 pipe','2 pipes','3 pipes'].map((l,k)=>'<option value="'+k+'"'+(k===(u.nPipe|0)?' selected':'')+'>'+l+'</option>').join('')+'</select>'
             +((u.nPipe|0)?'<label class="capUC"><span>Width</span><input type="range" min="0.5" max="2.5" step="0.1" data-pw value="'+(+u.pipeW||1)+'"></label><label class="capUC"><span>'+((u.nPipe|0)>1?'Middle':'Colour')+'</span><input type="color" data-pipe="0" value="'+esc(u.pipes[0])+'"></label>'+((u.nPipe|0)>1?'<label class="capUC"><span>'+((u.nPipe|0)>2?'Next':'Outside')+'</span><input type="color" data-pipe="1" value="'+esc(u.pipes[1])+'"></label>':'')+((u.nPipe|0)>2?'<span class="capUlbl" style="opacity:.7">outside = middle colour</span>':''):'')+'</div>'
           +(tc.length?'<div class="capURow"><span class="capUlbl">Team colours</span>'+(u.colors||[]).map(c=>'<span class="capTc" style="background:'+c+'" title="'+c+'"></span>').join('')+'</div>':''); })())
      +'</div></div></details>'
      +'<div class="bud"><span>Spent '+sp+' of '+B+'</span><span class="left'+(left<0?' neg':'')+'">'+left+' points left</span></div><div class="capBar"><i style="width:'+Math.min(100,sp/B*100)+'%"></i></div>'
      +'<div class="capGrid"><div><div class="capLbl">Picked, not placed yet <small>drag onto a position (or click him, then click the spot)</small></div><div class="capBench" data-slot="">'+(bench.map(chip).join('')||'<em>'+(t.players.length?'Everyone is placed':'Buy players from the list on the left')+'</em>')+'</div>'
      +field+'<div class="capLbl">Extra hitters (EH, up to '+MAXEH+')</div><div class="capEH" data-slot="EH">'+(ehs.map(chip).join('')||'<em>drop here</em>')+'</div></div>'
      +'<div><div class="capLbl">Batting order <small>'+(filled?'drag, or click a hitter and use the up/down arrows':'fill all 10 positions first')+'</small>'+(filled?'<button type="button" id="capAuto" title="The computer builds a lineup from 2026 stats and ratings">Make the lineup for me</button>':'')+'</div><ol class="capOrder'+(filled?'':' off')+'">'+order+'</ol></div></div></div>'
      +'<div class="capBtns"><button type="button" id="capClr">Clear this team</button><button type="button" id="capCopy">Copy teams as text</button><button type="button" id="capClose">Save and close</button><button type="button" class="go" id="capPlay" '+(ready?'':'disabled ')+'title="'+(ready?'':'Every team needs all 10 positions filled, within '+B+' points')+'">Start tournament</button></div></div></div></div>';
    const q=s=>w.querySelector(s);
    w.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{ const tt=S.teams[+b.dataset.add], n=b.dataset.n, k=tt.players.indexOf(n); if(k>=0){ tt.players.splice(k,1); fix(tt); } else if(spent(tt)+PRICE[n]<=B) tt.players.push(n); S.act=+b.dataset.add; save(S); keepScroll(draw); });
    w.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{ S.act=+b.dataset.tab; sel=null; save(S); keepScroll(draw); });
    w.querySelectorAll('[data-tn]').forEach(inp=>inp.onchange=()=>{ S.teams[+inp.dataset.tn].name=inp.value.trim()||('Team '+(+inp.dataset.tn+1)); save(S); keepScroll(draw); });
    w.querySelectorAll('[data-look]').forEach(sl=>sl.onchange=()=>{ const tt=S.teams[+sl.dataset.look], v=sl.value; S.uniOpen=1;
      if(v==='own'){ tt.look='own'; } else if(v==='custom'){ tt.look='custom'; tt.uni=Object.assign({colors:[],shirt:'#C8102E',letters:'#FFFFFF',cap:'#0C2340',pants:'#F4F4F4',nPipe:1,pipes:['#0C2340','#FFFFFF','#0C2340'],pipeW:1},tt.uni||{},{team:null}); } else { tt.look=v; tt.uni=preset(v); }
      save(S); keepScroll(draw); });
    const ed=fn=>{ const u=t.uni; if(!u) return; fn(u); S.uniOpen=1; save(S); keepScroll(draw); };
    w.querySelectorAll('[data-uk]').forEach(inp=>inp.onchange=()=>ed(u=>{ u[inp.dataset.uk]=inp.value.toUpperCase(); }));
    w.querySelectorAll('[data-pants]').forEach(b=>b.onclick=()=>ed(u=>{ u.pants=b.dataset.pants; }));
    w.querySelectorAll('[data-model]').forEach(sl=>sl.onchange=()=>{ S.model=sl.value; save(S); mdDraw(w.querySelector('.capModel'),t.uni); });
    w.querySelectorAll('[data-shirt]').forEach(b=>b.onclick=()=>ed(u=>{ u.shirt=b.dataset.shirt; }));
    w.querySelectorAll('[data-np]').forEach(sl=>sl.onchange=()=>ed(u=>{ u.nPipe=+sl.value; }));
    w.querySelectorAll('[data-pw]').forEach(r=>{ r.oninput=()=>{ t.uni.pipeW=+r.value; mdDraw(w.querySelector('.capModel'),t.uni); }; r.onchange=()=>ed(u=>{ u.pipeW=+r.value; }); });
    w.querySelectorAll('[data-pipe]').forEach(inp=>inp.onchange=()=>ed(u=>{ u.pipes[+inp.dataset.pipe]=inp.value.toUpperCase(); if(+inp.dataset.pipe===0) u.pipes[2]=u.pipes[0]; }));
    { const dt=w.querySelector('.capUniBox'); if(dt) dt.ontoggle=()=>{ S.uniOpen=dt.open?1:0; save(S); if(dt.open) mdDraw(w.querySelector('.capModel'),t.uni); }; }
    w.querySelectorAll('[data-uk]').forEach(inp=>inp.oninput=()=>{ if(!t.uni) return; t.uni[inp.dataset.uk]=inp.value.toUpperCase(); mdDraw(w.querySelector('.capModel'),t.uni); });
    w.querySelectorAll('[data-pipe]').forEach(inp=>inp.oninput=()=>{ if(!t.uni) return; t.uni.pipes[+inp.dataset.pipe]=inp.value.toUpperCase(); if(+inp.dataset.pipe===0) t.uni.pipes[2]=t.uni.pipes[0]; mdDraw(w.querySelector('.capModel'),t.uni); });
    { const dt=w.querySelector('.capUniBox'); if(dt&&dt.open) mdDraw(w.querySelector('.capModel'),t.uni); }
    /* drag a player chip onto a position, the EH box or back to the picked list */
    w.querySelectorAll('[data-chip]').forEach(c=>{ c.ondragstart=e=>{ e.dataTransfer.setData('text/cap',c.dataset.chip); e.dataTransfer.effectAllowed='move'; };
      c.onclick=e=>{ e.stopPropagation(); sel=(sel===c.dataset.chip)?null:c.dataset.chip; keepScroll(draw); }; });
    w.querySelectorAll('[data-slot]').forEach(z=>{ z.ondragover=e=>{ if([...e.dataTransfer.types].includes('text/cap')){ e.preventDefault(); z.classList.add('hov'); } }; z.ondragleave=()=>z.classList.remove('hov');
      z.ondrop=e=>{ e.preventDefault(); z.classList.remove('hov'); const n=e.dataTransfer.getData('text/cap'); if(n){ if(!t.players.includes(n)){ if(spent(t)+PRICE[n]>B){ alertMsg(t.name+' does not have '+PRICE[n]+' points left for '+n); return; } t.players.push(n); } place(t,n,z.dataset.slot); sel=null; save(S); keepScroll(draw); } };
      z.onclick=()=>{ if(sel){ place(t,sel,z.dataset.slot); sel=null; save(S); keepScroll(draw); } }; });
    /* batting order: drag a hitter onto another to move him there */
    if(filled) w.querySelectorAll('[data-bat]').forEach(li=>{ li.ondragstart=e=>{ e.dataTransfer.setData('text/bat',li.dataset.bat); e.dataTransfer.effectAllowed='move'; };
      li.ondragover=e=>{ if([...e.dataTransfer.types].includes('text/bat')){ e.preventDefault(); li.classList.add('hov'); } }; li.ondragleave=()=>li.classList.remove('hov');
      li.ondrop=e=>{ e.preventDefault(); const n=e.dataTransfer.getData('text/bat'), to=li.dataset.bat; if(!n||n===to) return; const o=t.order.filter(x=>x!==n); o.splice(o.indexOf(to)+(t.order.indexOf(n)<t.order.indexOf(to)?1:0),0,n); t.order=o; save(S); keepScroll(draw); }; });
    q('#capBud').onchange=e=>{ S.budget=Math.max(100,Math.min(2000,+e.target.value||600)); save(S); keepScroll(draw); };
    q('#capN').onchange=e=>{ const k=+e.target.value; while(S.teams.length<k) S.teams.push(blank(S.teams.length+1)); S.teams.length=k; save(S); keepScroll(draw); };
    q('#capQ').oninput=e=>{ flt.q=e.target.value; const pos=e.target.selectionStart; keepScroll(draw); const n=q('#capQ')||D.getElementById('capQ'); if(n){ n.focus(); n.setSelectionRange(pos,pos); } };
    q('#capF').onchange=e=>{ flt.from=e.target.value; keepScroll(draw); };
    { const a=w.querySelector('#capAuto'); if(a) a.onclick=()=>{ t.order=autoOrder(t.order.slice()); selBat=t.order[0]; save(S); keepScroll(draw); }; }
    if(filled) w.querySelectorAll('[data-bat]').forEach(li=>li.addEventListener('click',e=>{ if(e.target.closest('button')) return; selBat=(selBat===li.dataset.bat)?null:li.dataset.bat; keepScroll(draw); }));
    w.querySelectorAll('[data-mv]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(moveBat(t,b.dataset.bn,+b.dataset.mv)){ selBat=b.dataset.bn; save(S); keepScroll(draw); } });
    w.__batKey=e=>{ if(!selBat||!filled||(e.key!=='ArrowUp'&&e.key!=='ArrowDown')) return false; if(e.target.closest&&e.target.closest('input,select,textarea')) return false; e.preventDefault(); if(moveBat(t,selBat,e.key==='ArrowUp'?-1:1)){ save(S); keepScroll(draw); } return true; };
    q('#capClr').onclick=()=>{ t.players=[]; t.pos={}; t.order=[]; save(S); keepScroll(draw); };
    q('#capCopy').onclick=()=>{ const txt=S.name+' ('+B+' points per team)\n\n'+S.teams.map(x=>x.name+' - '+spent(x)+' points'+(x.look!=='own'&&x.uni?' - '+(x.uni.team||'custom colours'):'')+'\n'+(x.order.length?x.order:x.players).map((n,k)=>'  '+(k+1)+'. '+n+(x.pos[n]?' '+x.pos[n]:'')+' ('+PRICE[n]+')').join('\n')).join('\n\n');
      try{ navigator.clipboard.writeText(txt); q('#capCopy').textContent='Copied ✓'; }catch(e){} };
    q('#capClose').onclick=()=>{ save(S); close(); }; q('#capExit').onclick=()=>{ save(S); close(); };
    w.querySelectorAll('[data-pool]').forEach(r=>{ r.ondragstart=e=>{ if(e.target.closest&&e.target.closest('button')){ e.preventDefault(); return; } e.dataTransfer.setData('text/cap',r.dataset.pool); e.dataTransfer.effectAllowed='copyMove'; r.classList.add('drag'); }; r.ondragend=()=>r.classList.remove('drag'); });
    q('#capPlay').onclick=()=>{ save(S); if(typeof window.__capStart==='function') window.__capStart(S); else { q('#capPlay').textContent='Tournament play is coming next'; } };
  };
  const keepScroll=fn=>{ const w=D.getElementById('capWrap'), pl=w&&w.querySelector('.capPool'), a=w?w.scrollTop:0, b=pl?pl.scrollTop:0; fn(); const w2=D.getElementById('capWrap'), p2=w2&&w2.querySelector('.capPool'); if(w2) w2.scrollTop=a; if(p2) p2.scrollTop=b; };
  /* entry card on the home screen, under the game/derby/practice choices */
  const addEntry=()=>{ const tp=D.getElementById('teamPick'); if(!tp||!tp.classList.contains('home')||D.getElementById('capOpen')) return;
    const opts=tp.querySelector('#hsNew .hsOpts'); if(!opts) return;
    const b=D.createElement('button'); b.type='button'; b.id='capOpen'; b.innerHTML='<b>💰 Salary Cap Tournament</b><small>Build teams with a points budget (price = OVERALL rating), pick each team\'s uniform, then play it out</small>';
    b.onclick=e=>{ e.preventDefault(); e.stopPropagation(); open(); }; opts.parentNode.appendChild(b); };
  new MutationObserver(addEntry).observe(D.documentElement,{childList:true,subtree:true}); addEntry();
})();

}catch(e){ console.error("[js/salary-cap.js #107]",e); }
/* ==== v518 script 108 ==== */
try{
(()=>{ /* DW 2026-12-05: Salary Cap Tournament play. Start -> Games or Home Run Derby, then single elim, double elim or round robin.
  The tournament lives in localStorage sbCapActive; its drafted teams are added to TEAMS on load (capteams hook), so a game is a normal game between them. */
  const D=document, LK='sbCapActive', esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const get=()=>{ try{ return JSON.parse(localStorage.getItem(LK)||'null'); }catch(e){ return null; } }, put=c=>{ try{ localStorage.setItem(LK,JSON.stringify(c)); }catch(e){} };
  const hex=h=>{ h=String(h||'').replace('#',''); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0); };
  /* the drafted look -> the game's uniform colours (each team gets its own exact colours) */
  const uniOf=t=>{ if(t.look==='own'||!t.uni) return null; const u=t.uni; return {rgb:{Shirt:hex(u.shirt),Pants:hex(u.pants),Hat:hex(u.cap),Stripe:hex(u.pipes[0]),Stripe2:hex(u.pipes[1]||u.pipes[0])},nPipe:u.nPipe|0,pipeW:+u.pipeW||1}; };
  /* ---------- schedules ---------- */
  const seedOrder=P=>{ let o=[1]; while(o.length<P){ const n=o.length*2; o=o.flatMap(x=>[x,n+1-x]); } return o; };
  function single(N){ const P=2**Math.ceil(Math.log2(N)), so=seedOrder(P), M=[]; let prev=[];
    for(let i=0;i<P;i+=2) prev.push(mk(M,{s:so[i]-1},{s:so[i+1]-1},'Round 1'));
    let r=2; while(prev.length>1){ const nx=[]; for(let i=0;i<prev.length;i+=2) nx.push(mk(M,{w:prev[i]},{w:prev[i+1]},prev.length===2?'Final':prev.length===4?'Semifinal':'Round '+r)); prev=nx; r++; }
    return M; }
  function dbl(N){ const M=[]; if(N===4){ const a=mk(M,{s:0},{s:3},'Winners round 1'), b=mk(M,{s:1},{s:2},'Winners round 1'), c=mk(M,{w:a},{w:b},'Winners final'), d=mk(M,{l:a},{l:b},'Losers round 1'), e=mk(M,{l:c},{w:d},'Losers final'), f=mk(M,{w:c},{w:e},'Championship'); mk(M,{w:f},{l:f},'Championship, if necessary',{ifnec:f,lb:e}); return M; }
    if(N===8){ const w1=[[0,7],[3,4],[1,6],[2,5]].map(([x,y])=>mk(M,{s:x},{s:y},'Winners round 1')), w5=mk(M,{w:w1[0]},{w:w1[1]},'Winners round 2'), w6=mk(M,{w:w1[2]},{w:w1[3]},'Winners round 2'), w7=mk(M,{w:w5},{w:w6},'Winners final');
      const l8=mk(M,{l:w1[0]},{l:w1[1]},'Losers round 1'), l9=mk(M,{l:w1[2]},{l:w1[3]},'Losers round 1'), l10=mk(M,{w:l8},{l:w6},'Losers round 2'), l11=mk(M,{w:l9},{l:w5},'Losers round 2'), l12=mk(M,{w:l10},{w:l11},'Losers round 3'), l13=mk(M,{w:l12},{l:w7},'Losers final'), f=mk(M,{w:w7},{w:l13},'Championship'); mk(M,{w:f},{l:f},'Championship, if necessary',{ifnec:f,lb:l13}); return M; }
    return null; }
  function rr(N){ const M=[], ids=[...Array(N).keys()]; if(N%2) ids.push(-1); const n=ids.length;
    for(let r=0;r<n-1;r++){ for(let i=0;i<n/2;i++){ const x=ids[i], y=ids[n-1-i]; if(x<0||y<0) continue; (r+i)%2?mk(M,{s:y},{s:x},'Round '+(r+1)):mk(M,{s:x},{s:y},'Round '+(r+1)); } ids.splice(1,0,ids.pop()); }
    return M; }
  function mk(M,a,b,label,x){ const m=Object.assign({id:M.length,a,b,label,res:null},x||{}); M.push(m); return m.id; }
  /* ---------- resolving ---------- */
  const side=(c,sp)=>{ if(sp.s!=null) return sp.s<c.teams.length?sp.s:-1; const m=c.games[sp.w!=null?sp.w:sp.l]; if(!m.res) return null; return sp.w!=null?m.res.win:m.res.lose; };
  function settle(c){ let moved=true; while(moved){ moved=false; for(const m of c.games){ if(m.res) continue;
      if(m.ifnec!=null){ const f=c.games[m.ifnec]; if(!f.res) continue; if(f.res.win!==side(c,{w:m.lb})){ m.res={skip:true,win:f.res.win,lose:f.res.lose}; moved=true; } continue; }
      const A=side(c,m.a), B=side(c,m.b); if(A==null||B==null) continue;
      if(A<0||B<0){ m.res={bye:true,win:A<0?B:A,lose:-1}; moved=true; } } } }
  const nextGame=c=>{ settle(c); return c.games.find(m=>!m.res && side(c,m.a)!=null && side(c,m.b)!=null && side(c,m.a)>=0 && side(c,m.b)>=0); };
  const champ=c=>{ settle(c); if(c.games.some(m=>!m.res)) return null; if(c.format==='rr'){ const st=table(c); return st[0]?st[0].i:null; } const last=c.games.filter(m=>!m.res.skip).pop(); return last?last.res.win:null; };
  function table(c){ const T=c.teams.map((t,i)=>({i,name:t.name,w:0,l:0,rs:0,ra:0}));
    c.games.forEach(m=>{ if(!m.res||m.res.bye||m.res.skip||m.res.ra==null) return; const A=side(c,m.a), B=side(c,m.b); T[A].rs+=m.res.ra; T[A].ra+=m.res.rb; T[B].rs+=m.res.rb; T[B].ra+=m.res.ra; T[m.res.win].w++; T[m.res.lose].l++; });
    const h2h=(x,y)=>{ const g=c.games.find(m=>m.res&&m.res.ra!=null&&((side(c,m.a)===x.i&&side(c,m.b)===y.i)||(side(c,m.a)===y.i&&side(c,m.b)===x.i))); return g?(g.res.win===x.i?-1:1):0; };
    return T.sort((x,y)=>(y.w-y.l)-(x.w-x.l)||h2h(x,y)||((y.rs-y.ra)-(x.rs-x.ra))||y.rs-x.rs); }
  /* ---------- start ---------- */
  window.__capStart=S=>{ let w=D.getElementById('capStart'); if(w) w.remove(); w=D.createElement('div'); w.id='capStart';
    const N=S.teams.length, dOK=N===4||N===8;
    w.innerHTML='<div class="ctCard"><h2>Start the tournament</h2><div class="ctSub">'+N+' teams · '+(+S.budget||600)+' points each</div>'
      +'<div class="ctStep"><b>How do the teams play each other?</b><label class="ctOpt"><input type="radio" name="ctMode" value="game" checked><span>Games<small>Full games, team against team</small></span></label><label class="ctOpt"><input type="radio" name="ctMode" value="derby"><span>Home Run Derby<small>Each team\'s hitters take their swings; the team with more home runs wins the matchup</small></span></label></div>'
      +'<div class="ctStep"><b>Format</b><label class="ctOpt"><input type="radio" name="ctFmt" value="single"><span>Single elimination<small>Lose once and you are out</small></span></label><label class="ctOpt'+(dOK?'':' dis')+'"><input type="radio" name="ctFmt" value="double" '+(dOK?'checked':'disabled')+'><span>Double elimination<small>'+(dOK?'Lose twice and you are out; the losers\' bracket winner must beat the unbeaten team twice':'Needs 4 or 8 teams')+'</small></span></label><label class="ctOpt"><input type="radio" name="ctFmt" value="rr" '+(dOK?'':'checked')+'><span>Round robin<small>Every team plays every other team once; best record wins (ties: head to head, then run difference)</small></span></label></div>'
      +'<div class="ctStep"><b>Seeds</b><div class="ctSub">'+S.teams.map((t,i)=>(i+1)+'. '+esc(t.name)).join(' · ')+'</div><small style="opacity:.7">Seeds follow the team order on the picking screen.</small></div>'
      +'<div class="ctBtns"><button type="button" id="ctBack">Back to the teams</button><button type="button" class="go" id="ctGo">Start</button></div></div>';
    D.body.appendChild(w); for(const ev of ['keydown','keyup','keypress']) w.addEventListener(ev,x=>x.stopPropagation());
    w.querySelector('#ctBack').onclick=()=>w.remove();
    w.querySelector('#ctGo').onclick=()=>{ const mode=(w.querySelector('input[name=ctMode]:checked')||{}).value||'game', fmt=(w.querySelector('input[name=ctFmt]:checked')||{}).value||'rr';
      const games=fmt==='single'?single(N):fmt==='double'?dbl(N):rr(N); if(!games) return;
      const c={v:1,name:S.name,mode,format:fmt,budget:S.budget,started:Date.now(),teams:S.teams.map(t=>({name:t.name,order:t.order.slice(),pos:Object.assign({},t.pos),look:t.look,uni:uniOf(t)})),games,cur:null};
      settle(c); put(c); w.remove(); const cw=D.getElementById('capWrap'); if(cw) cw.remove(); location.reload(); };
  };
  /* ---------- the tournament screen ---------- */
  const fmtName={single:'Single elimination',double:'Double elimination',rr:'Round robin'};
  function show(){ const c=get(); if(!c) return; settle(c); put(c); let w=D.getElementById('capTour'); if(!w){ w=D.createElement('div'); w.id='capTour'; D.body.appendChild(w); for(const ev of ['keydown','keyup','keypress']) w.addEventListener(ev,x=>{ if(x.key==='Escape'&&ev==='keydown') w.remove(); x.stopPropagation(); }); }
    const nm=i=>i==null?'<i>TBD</i>':i<0?'<i>bye</i>':esc(c.teams[i].name), nx=nextGame(c), ch=champ(c);
    const rows=c.games.filter(m=>!(m.res&&m.res.skip)&&!(m.res&&m.res.bye)).map(m=>{ const A=side(c,m.a), B=side(c,m.b), r=m.res;
      return '<tr class="'+(nx&&nx.id===m.id?'nx':'')+'"><td>'+esc(m.label)+'</td><td class="'+(r&&r.win===A?'win':'')+'">'+nm(A)+'</td><td class="sc">'+(r&&r.ra!=null?r.ra+' - '+r.rb+(r.tb?'<small style="display:block;font-weight:400;opacity:.75">won on '+esc(r.tb)+'</small>':''):'@')+'</td><td class="'+(r&&r.win===B?'win':'')+'">'+nm(B)+'</td></tr>'; }).join('');
    const st=c.format==='rr'?'<table class="ctTab"><tr><th></th><th>Team</th><th>W</th><th>L</th><th>'+(c.mode==='derby'?'HR':'RS')+'</th><th>'+(c.mode==='derby'?'HR against':'RA')+'</th><th>+/-</th></tr>'+table(c).map((t,k)=>'<tr><td>'+(k+1)+'</td><td>'+esc(t.name)+'</td><td>'+t.w+'</td><td>'+t.l+'</td><td>'+t.rs+'</td><td>'+t.ra+'</td><td>'+(t.rs-t.ra>0?'+':'')+(t.rs-t.ra)+'</td></tr>').join('')+'</table>':'';
    w.innerHTML='<div class="ctCard"><div class="ctTop"><div><div class="ctSub">'+(c.mode==='derby'?'Home Run Derby':'Games')+' · '+fmtName[c.format]+' · '+c.teams.length+' teams</div><h2>🏆 '+esc(c.name)+'</h2></div><button type="button" id="ctX">Close ✕</button></div>'
      +(ch!=null?'<div class="ctChamp">🏆 Champion: '+esc(c.teams[ch].name)+'</div>':'')
      +st+'<table class="ctTab ctGames"><tr><th>Game</th><th>Visitors</th><th></th><th>Home</th></tr>'+rows+'</table>'
      +'<div class="ctBtns"><button type="button" id="ctEnd">'+(ch!=null?'Finish and clear':'End tournament')+'</button>'+(nx?'<button type="button" class="go" id="ctPlay">Play next: '+nm(side(c,nx.a))+' at '+nm(side(c,nx.b))+'</button>':'')+'</div>'
      +(c.mode==='derby'?'<div class="ctSub" style="margin-top:8px">Derby matchup: every hitter in both batting orders gets his 10 pitches. Most home runs wins; a tie goes to the longest home run, then total home run distance.</div>':'')+'</div>';
    w.querySelector('#ctX').onclick=()=>w.remove();
    w.querySelector('#ctEnd').onclick=e=>{ const b=e.target; if(b.dataset.sure){ localStorage.removeItem(LK); w.remove(); location.reload(); } else { b.dataset.sure=1; b.textContent='Press again to end it'; } };
    const pb=w.querySelector('#ctPlay'); if(pb) pb.onclick=()=>{ const A=c.teams[side(c,nx.a)].name, B=c.teams[side(c,nx.b)].name; c.cur=nx.id; put(c);
      if(c.mode==='derby'){ const tA=c.teams[side(c,nx.a)], tB=c.teams[side(c,nx.b)];
        try{ localStorage.setItem('sbCapDerby',JSON.stringify({id:nx.id,a:A,b:B,na:tA.order.length,order:tA.order.concat(tB.order)})); localStorage.setItem('sbPsb',''); sessionStorage.setItem('sbCapGo','D|'+A+'|'+B); }catch(e){} location.reload(); return; }
      try{ window.teamsPick(A,B); }catch(e){} try{ localStorage.setItem('sbGameType','game'); localStorage.removeItem('sbGameSave1'); localStorage.setItem('sbPsb',''); sessionStorage.setItem('sbCapGo',A+'|'+B); }catch(e){} location.reload(); };
  }
  window.__capTour=show;
  /* during a team derby: running home run totals for both teams */
  __every(()=>{ let el=D.getElementById('capDbScore'); try{ const cd=JSON.parse(localStorage.getItem('sbCapDerby')||'null'), DB=window.__DB, L=DB&&DB.on&&DB.st&&DB.st.list;
      if(!cd||!L||L.length!==cd.order.length||L.some((q,k)=>q.name!==cd.order[k])){ if(el) el.remove(); return; }
      let a=0,b=0; L.forEach((q,k)=>{ if(k<cd.na) a+=q.hr|0; else b+=q.hr|0; }); const up=DB.st.over?'':(DB.st.i<cd.na?cd.a:cd.b)+' batting';
      const t='<b>'+esc(cd.a)+'</b> '+a+' &nbsp;·&nbsp; <b>'+esc(cd.b)+'</b> '+b+(up?'<small>'+esc(up)+'</small>':'');
      if(!el){ el=D.createElement('div'); el.id='capDbScore'; D.body.appendChild(el); } if(el.dataset.t!==t){ el.dataset.t=t; el.innerHTML=t; } }catch(e){ if(el) el.remove(); } },700);
  /* a finished game between the two teams of the current match is recorded once */
  __every(()=>{ const c=get(); if(!c||c.cur==null) return; const m=c.games[c.cur]; if(!m||m.res) { c.cur=null; put(c); return; }
    if(c.mode==='derby'){ try{ const cd=JSON.parse(localStorage.getItem('sbCapDerby')||'null'), DB=window.__DB; if(!cd||cd.id!==m.id||!DB||!DB.on||!DB.st||!DB.st.over) return; const L=DB.st.list; if(!L||L.length!==cd.order.length||L.some((q,k)=>q.name!==cd.order[k])) return;
        const sum=(a,b)=>{ let hr=0,lg=0,hd=0; for(const q of L.slice(a,b)){ hr+=q.hr|0; lg=Math.max(lg,q.long|0); hd+=q.hd|0; } return {hr,lg,hd}; }, X=sum(0,cd.na), Y=sum(cd.na), iA=side(c,m.a), iB=side(c,m.b);
        let aw=X.hr!==Y.hr?X.hr>Y.hr:X.lg!==Y.lg?X.lg>Y.lg:X.hd!==Y.hd?X.hd>Y.hd:null; const tb=X.hr!==Y.hr?'':X.lg!==Y.lg?'longest home run':X.hd!==Y.hd?'total home run distance':'visitors (dead even)'; if(aw===null) aw=true;
        m.res={ra:X.hr,rb:Y.hr,win:aw?iA:iB,lose:aw?iB:iA,tb}; c.cur=null; put(c); localStorage.removeItem('sbCapDerby'); setTimeout(show,3500); }catch(e){} return; }
    try{ if(typeof gameFinal!=='function'||!gameFinal()) return; const A=c.teams[side(c,m.a)].name, B=c.teams[side(c,m.b)].name; if(TEAMS[0].name!==A||TEAMS[1].name!==B) return;
      const ra=teamRuns(0), rb=teamRuns(1); if(ra===rb) return; const iA=side(c,m.a), iB=side(c,m.b);
      m.res={ra,rb,win:ra>rb?iA:iB,lose:ra>rb?iB:iA}; c.cur=null; put(c); setTimeout(show,2500); }catch(e){} },1500);
  /* the Tournament button (bottom left) while one is on */
  const css=D.createElement('style'); css.textContent=`
  #capStart,#capTour{position:fixed;inset:0;z-index:100001;background:rgba(6,10,20,.9);color:#eef2ff;font:15px/1.4 system-ui,Segoe UI,Arial,sans-serif;overflow:auto;display:flex;align-items:flex-start;justify-content:center}
  .ctCard{margin:40px 16px;max-width:820px;width:100%;background:#121a2e;border:2px solid #3f82ff;border-radius:14px;padding:18px 20px}.ctCard h2{margin:2px 0 6px;font-size:26px}
  .ctSub{opacity:.8}.ctStep{margin-top:14px}.ctStep>b{display:block;margin-bottom:6px}
  .ctOpt{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;margin:4px 0;border:1px solid #2b3a60;border-radius:8px;cursor:pointer}.ctOpt small{display:block;opacity:.7}.ctOpt.dis{opacity:.45;cursor:not-allowed}
  .ctBtns{display:flex;gap:10px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap}.ctBtns button,#ctX{font:inherit;font-weight:700;padding:8px 14px;border-radius:8px;border:2px solid #3f82ff;background:#1b2747;color:#fff;cursor:pointer}.ctBtns button.go{background:#ff3340;border-color:#ff8a94}
  .ctTop{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
  .ctTab{width:100%;border-collapse:collapse;margin-top:12px}.ctTab th,.ctTab td{padding:6px 8px;border-bottom:1px solid #24304f;text-align:left}.ctTab th{color:#9cc0ff;font-size:13px}
  .ctGames td.sc{text-align:center;font-weight:800;white-space:nowrap}.ctGames td.win{font-weight:800;color:#7dff9a}.ctGames tr.nx{background:rgba(255,51,64,.14)}
  .ctChamp{margin-top:10px;padding:10px 14px;border-radius:10px;background:linear-gradient(90deg,#3a2a05,#121a2e);border:1px solid #ffcf5a;font-size:20px;font-weight:800;color:#ffcf5a}
  #capDbScore{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:59;font:600 17px system-ui,sans-serif;padding:6px 16px;border-radius:10px;border:2px solid #ffcf5a;background:rgba(18,26,46,.92);color:#fff;pointer-events:none;text-align:center}#capDbScore small{display:block;font-size:12px;color:#ffcf5a;font-weight:600}
  #capTourBtn{position:fixed;left:10px;bottom:10px;z-index:60;font:700 14px system-ui,sans-serif;padding:8px 12px;border-radius:10px;border:2px solid #ffcf5a;background:#121a2e;color:#ffcf5a;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}`;
  D.head.appendChild(css);
  const btn=()=>{ const c=get(), b=D.getElementById('capTourBtn'); if(!c){ if(b) b.remove(); return; } if(b) return; const x=D.createElement('button'); x.id='capTourBtn'; x.type='button'; x.textContent='🏆 Tournament'; x.onclick=e=>{ e.stopPropagation(); show(); }; D.body.appendChild(x); };
  __every(btn,1000); btn();
  /* on the home screen the Salary Cap button opens the tournament while one is on */
  const hook=()=>{ const b=D.getElementById('capOpen'); if(!b||b.dataset.tour) return; const c=get(); if(!c) return; b.dataset.tour=1; b.innerHTML='<b>🏆 '+esc(c.name)+' is on</b><small>See the games and standings, or play the next game</small>'; b.onclick=e=>{ e.preventDefault(); e.stopPropagation(); show(); }; };
  new MutationObserver(hook).observe(D.documentElement,{childList:true,subtree:true}); hook();
  /* Play next: the home screen comes up with this game's teams already picked and starts it */
  const autoGo=()=>{ let g=null; try{ g=sessionStorage.getItem('sbCapGo'); }catch(e){} if(!g) return; const tp=D.getElementById('teamPick'), pb=tp&&tp.querySelector('#hsPlay'); if(!pb) return;
    try{ sessionStorage.removeItem('sbCapGo'); }catch(e){} const [A,B]=g.split('|'), pick=(n,v)=>{ const r=tp.querySelector('input[name='+n+'][value="'+v+'"]'); if(r&&!r.checked){ r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true})); } };
    if(A==='D'){ pick('hsStart','new'); pick('hsType','derby'); let cd=null; try{ cd=JSON.parse(localStorage.getItem('sbCapDerby')||'null'); }catch(e){} if(!cd) return; window.__capDbOrder=cd.order;
      if(!tp.querySelector('.hsDP:checked')){ const b=tp.querySelector('.hsDP'); if(b){ b.checked=true; b.dispatchEvent(new Event('change',{bubbles:true})); } }
      setTimeout(()=>{ const p2=tp.querySelector('#hsPlay'); if(p2&&!p2.disabled) p2.click(); },300); return; }
    pick('hsStart','new'); pick('hsType','game'); for(const [id,v] of [['#hsVis',A],['#hsHome',B]]){ const sl=tp.querySelector(id); if(sl){ sl.value=v; sl.dispatchEvent(new Event('change',{bubbles:true})); } }
    setTimeout(()=>{ const p2=tp.querySelector('#hsPlay'); if(p2&&!p2.disabled) p2.click(); },300); };
  new MutationObserver(autoGo).observe(D.documentElement,{childList:true,subtree:true}); autoGo();
  if(get()) setTimeout(()=>{ const c=get(); if(c&&c.cur==null&&!D.getElementById('teamPick')) show(); },4000);
})();

}catch(e){ console.error("[js/salary-cap.js #108]",e); }
