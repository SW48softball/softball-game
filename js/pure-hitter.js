/* DW 2026-12-22: Build My Hitter. Draws a user's own hitter from a clean filmed swing (o.body: 1 to 6, six different swings; DW: no names on them), so any height, weight,
   muscles, hair, beard, uniform colours, bat and jersey name can go on him. Used by the lobby (Build My Hitter screen) and the game (Pure Swing).
   players/pure/ (Hitter 1) and players/pure/h2/ to h6/ (Hitters 2 to 6, their film scaled to match Hitter 1's size, feet and frame numbers): body*.webp = the swing in code colours, part*.webp = which part each pixel is (value/16), arms.webp = how arms swell,
   meta.json = per-frame boxes, body centre line, bat line, head offset and jersey-name placement. The film is a lefty as seen from behind the plate. */
(function(){
const BASE_H=76, BASE_LB=[0,210,226,230,233,222,268], PX=0.99, FOOT=[545,951];
const LIM={ hMin:64, hMax:82, lbMin:140, lbMax:340, inMin:-6, inMax:6, bkMin:-30, bkMax:12 };   /* DW 2026-12-29: his spot in the batter's box. in = inches closer to the plate than the regular spot, bk = inches farther back, toward the catcher */
const DEF={ body:1, h:72, lb:200, hand:'R', mus:1, skin:'Fair', hair:'Dark brown', hairStyle:'Short', beard:'None', shirt:'Navy', pants:'Grey', hat:'Navy', bat:'Black', in:0, bk:0, name:true, num:'' };
const COLORS={ 'Red':[214,22,40], 'Scarlet':[186,16,42], 'Maroon':[116,22,38], 'Orange':[250,116,14], 'Gold':[250,180,30], 'Yellow':[250,222,46], 'Lime':[150,214,40], 'Kelly green':[22,146,68], 'Forest green':[20,80,44], 'Teal':[0,126,126],
  'Light blue':[120,176,228], 'Carolina blue':[86,156,214], 'Royal blue':[34,72,184], 'Navy':[22,32,74], 'Purple':[84,42,140], 'Pink':[240,112,170], 'Tan':[196,170,130], 'Grey':[158,161,166], 'Charcoal':[72,74,80], 'Black':[30,30,33], 'White':[240,240,238] };
const SKINS={ 'Light':[232,186,158], 'Fair':[218,166,134], 'Tan':[190,138,102], 'Olive':[172,124,86], 'Brown':[138,92,64], 'Dark brown':[104,68,48], 'Dark':[78,52,40] };
const HAIR_GROUPS={   /* DW 2026-12-22: more shades of each hair color. The nine first names (Black, Dark brown, Brown, Light brown, Dark blond, Blond, Red, Grey, White) are saved with hitters: keep them */
  'Black':{ 'Jet black':[15,14,16], 'Black':[30,27,26], 'Blue black':[24,29,46], 'Soft black':[46,40,38] },
  'Brown':{ 'Espresso':[48,32,24], 'Dark brown':[60,43,32], 'Chocolate':[80,50,35], 'Brown':[96,66,44], 'Chestnut':[114,64,38], 'Ash brown':[112,97,82], 'Light brown':[136,100,66], 'Caramel':[156,108,62] },
  'Blond':{ 'Dark blond':[160,126,80], 'Dirty blond':[178,148,104], 'Honey blond':[194,144,74], 'Golden blond':[216,170,84], 'Blond':[204,170,110], 'Strawberry blond':[208,142,94], 'Light blond':[224,198,146], 'Platinum blond':[236,224,192] },
  'Red':{ 'Dark auburn':[84,36,26], 'Auburn':[120,50,32], 'Red':[156,70,36], 'Bright red':[172,42,28], 'Copper':[184,86,38], 'Ginger':[206,112,54] },
  'Grey':{ 'Charcoal':[70,69,71], 'Dark grey':[100,98,98], 'Grey':[132,130,128], 'Light grey':[164,163,162], 'Silver':[188,191,196], 'White':[214,212,208], 'Snow white':[238,238,236] } };
const HAIRS=Object.assign({},...Object.values(HAIR_GROUPS));
const HAIR_STYLES=['Bald','Buzz cut','Short','Long'], BEARDS=['None','Stubble','Short beard','Full beard','Long beard'], MUSCLES=['Slim','Average','Strong','Big','Huge'];
const PLAIN={ 'Black':[34,34,38], 'White':[236,236,236], 'Red':[206,24,36], 'Royal blue':[30,74,196], 'Navy':[24,34,84], 'Lime':[156,220,40], 'Orange':[250,120,20], 'Pink':[240,96,164], 'Gold':[222,170,50], 'Silver':[176,180,188] };
const BATS=[   /* DW 2026-12-22: every 2026 slowpitch bat that is not a senior bat, plus the bats our players sent pictures of. [brand, [[model, file, name saved before brands]...]] */
  ["Anarchy",[["Ambush","an_ambush"],["Busch Light","an_busch"],["Magic Mike","an_mike"],["Slick","an_slick"],["Vibranium","an_vib"],["Wet-N-Wild","anarchy","Wet-N-Wild"]]],
  ["Axe",[["Blue, pink and orange","ax_smith"],["Fury (black/silver)","ax_black"],["Fury (navy/red)","ax_1oz"],["Fury (olive/yellow)","ax_1pc"],["Fury (orange)","ax_fury"],["Fury (red/black/gold)","ax_rox"],["Fury (red/lime)","ax_mac"],["Fury (silver)","ax_silver"],["Fury Bravo (black/green)","ax_bravo"],["Fury Bravo (navy/red/yellow)","ax_jk"],["Fury i-57 (white/blue)","ax_i57"],["Fury Kampfer (black/red/yellow)","ax_kampfer"],["Fury Migues (black/red)","ax_migues"],["OG (yellow/blue)","ax_og"],["Red and blue","axe","Axe"]]],
  ["Boombah",[["BTA7 (black)","bo_bta7"],["Pure 12 (blue)","bo_blue"],["Pure 12 (white/teal)","bo_7am"],["Pure 13 (purple)","bo_pur"],["Pure One (lime/red)","pu_one"],["Pure Rook (black/gold)","bo_rook"]]],
  ["Combat",[["Badman (black)","cb_badman"],["Badman (mint)","mint","Badman (mint)"],["Big Barrels","cb_bigbarrels"],["Coastal","cb_coastal"],["Cookie Jar","cb_cookie"],["Country Club","cb_country"],["Country Club (maroon)","cb_mar"],["Midnight Rodeo","cb_rodeo"],["Mint Militia","cb_militia"],["Shooters Shoot","cb_shooters"],["Stang (red)","cb_stang"]]],
  ["DeMarini",[["Corndog","dm_corndog"],["El Mero Mero","dm_mero"],["Flipper OG","dm_flip"],["Island Kings","dm_island"],["Kingpin (green/red)","dm_kingpin"],["Lady Cartel","dm_cartel"],["Merciless","dm_merciless"],["Mercy","dm_mercy"],["Stadium","dm_stadium"],["The Culture","dm_culture"],["The Standard","dm_standard"],["Twisted Mistress (black)","dm_tm_black"],["Twisted Mistress (blue)","dm_tm_blue"],["Twisted Mistress (orange)","dm_tm_orange"],["Twisted Mistress V2 (silver)","dm_tm2_silver"],["Twisted Mistress V2 (white)","dm_tm2_white"],["Uprising","dm_uprising"],["Vanilla Gorilla (black/purple)","dm_vg27"],["Vanilla Gorilla (black/red)","dm_vgred"],["Vanilla Gorilla (cream)","dm_vgcream"]]],
  ["Easton",[["Alpha","ea_alpha"],["Bubba66 (mint/blue)","ea_bubba"],["Hype Fire","hype","Hype Fire"],["Hype Fire 2-piece","ea_hype2"],["Marsh (blue)","ea_marsh_blue"],["Marsh (lime)","ea_marsh_lime"],["Marsh (mint)","ea_marsh_mint"],["Mint Tantrum","ea_tan_mint"],["Power Brigade","ea_brigade"],["Resmondo (black/teal)","ea_res"],["Rival","ea_rival"],["Ronin","ea_ronin"],["Stealth Camo","ea_stealth"],["Synergy (black)","ea_syn_black"],["Synergy (white)","ea_syn_white"],["Tantrum (black)","ea_tan_black"],["Tantrum (black/blue)","ea_tan_bblue"],["Tantrum (highlighter green)","ea_tan_neon"],["Tantrum (pink)","ea_tan_pink"],["Tantrum (white)","ea_tan_white"],["Thing","ea_thing"]]],
  ["Greinert",[["Cancer Sucks","gr_canc"],["One Piece (black/red)","gr_black"]]],
  ["Juno",[["MR-1 (black/pink)","ju_mr1"],["MR-1 (white/blue)","ju_mr1wb"],["MR-2 (purple)","mr2","MR-2 (purple)"],["MR-3 (red)","ju_mr3red"],["MR-3 (white/black)","cuff","MR-3 (white/black)"],["Red","ju_red"],["White and gold","ju_gold"]]],
  ["Louisville Slugger",[["Genesis","lo_genesis"],["Genesis (grey/black)","lo_apg"],["Genesis (silver/black)","lo_brady"],["Genesis (teal/pink)","lo_teal"],["Genesis Autism","lo_autism"],["Genesis Ice Cream (brown/teal)","lo_ice2"],["Genesis Ice Cream (teal/pink)","lo_ice3"],["Genesis Iron Man","lo_iron"],["Genesis KK41 (black/orange)","lo_kk41"],["Genesis Mac Rio","lo_macrio"],["Genesis Mangia","lo_mangia"],["Genesis Stripes (blue/lime)","lo_stripes"],["Genesis ZR (green/pink)","lo_zr"]]],
  ["Marucci",[["Block Party","ma_block"],["Cypher V2 (blue)","ma_cy_blue"],["Cypher V2 (red)","ma_cy_red"],["Gridlock (light blue)","ma_gr_blue"],["Gridlock (red)","ma_gr_red"],["Gridlock (royal)","ma_gr_royal"],["Rckless (black/blue)","ma_rckless"],["Rckless Camo","ma_camo"],["Rckless Resmondo (purple)","ma_higa"]]],
  ["Miken",[["Freak Black","mk_fk_black"],["Freak Ice","mk_fice"],["Freak JR9","mk_jr9"],["Freak Splatter","mk_fk_splat"],["Freak Whiteout","mk_fk_white"],["KP23 (navy/lime)","mk_navy"],["KP23 (teal)","mk_kp_teal"],["KP23 (white/purple)","mk_kp_white"],["KP23 14-inch (purple grip)","mk_kp_14"],["KP23 Neon (blue)","mk_kp_neonb"],["KP23 Neon (pink)","mk_kp_neonp"],["MV1","mk_mv1"],["Psycho (black)","mk_psy_black"],["Psycho (orange)","mk_psy_orange"],["Super Freak Highlighter","mk_sf_high"],["Tunnel to Towers","mk_t2t"]]],
  ["Mizuno",[["Lambright","mz_lam"],["Mint","mz_mint"],["Rogers","mz_rogers"]]],
  ["Other",[["Fresh (pink/green)","an_fresh"]]],
  ["Proton",[["Legacy (black/white)","pr_legacy"]]],
  ["Pure",[["Black","pu_black"],["DK03","pu_dk03"]]],
  ["Resmondo",[["Blue/green","re_blue"]]],
  ["Short Porch",[["BombPop Jawbreaker","sp_bombpop"]]],
  ["Suncoast",[["Resurgence Megaload","sc_mega"],["Ruckus Resurgence (black/red)","sc_red"],["Ruckus Resurgence (blue)","sc_blue"],["Ruckus Resurgence (gold)","sc_gold"],["Ruckus Resurgence (silver)","sc_silver"]]],
  ["Victus",[["Beacon","vi_beacon"],["Nox","vi_nox"],["Obsession (blue/red)","vi_ob_blue"],["Obsession (red)","vi_ob_red"],["Obsession (white)","vi_ob_white"],["Vandalized (black/green)","vi_grn"],["Vandalized (lime)","lime","Victus (lime)"],["Vandalized (red)","vi_va_red"],["Vandalized (royal)","vi_va_royal"],["Vandalized (white)","vi_va_white"],["Vibe 14","vi_vibe14"],["Vibe 36","vi_vibe36"]]],
  ["Worth",[["2 Legit (blue)","wo_2l_blue"],["2 Legit (pink)","wo_2l_pink"],["2 Legit (silver)","wo_2l_silver"],["Bedlam (lime/blue)","wo_be_lime"],["Bedlam (red/gold)","wo_be_red"],["Bedlam Black","wo_be_black"],["Bedlam Black (blue)","wo_be_bblue"],["Krecher XL","wo_krecher"],["Legit Highlighter","wo_legit"],["Silverback","wo_silver"],["Thumper","wo_thumper"],["Watermelon (black)","wo_wm_black"],["Watermelon (green)","wo_wm_green"]]] ];
const PHOTO={}, MAKER={}; BATS.forEach(([b,L])=>L.forEach(([n,f,k])=>{ PHOTO[k||b+' '+n]=f; MAKER[k||b+' '+n]=b; }));
/* DW 2026-12-29: the bat company's logo goes on the chest and the sleeve, from whatever bat he picks. One-color marks in players/pure/marks/ (drawn in the letters' color); Juno's is in its own colors */
const MARKS={ 'Anarchy':'anarchy','Axe':'axe','Boombah':'boombah','Combat':'combat','DeMarini':'demarini','Easton':'easton','Greinert':'greinert','Juno':'juno','Louisville Slugger':'louisville','Marucci':'marucci','Miken':'miken','Mizuno':'mizuno','Proton':'proton','Pure':'pure','Resmondo':'resmondo','Short Porch':'shortporch','Suncoast':'suncoast','Victus':'victus','Worth':'worth' };

/* uniform (DW 2026-12-22: the game's own uniform picker, js/salary-cap.js): colours as #RRGGBB, 0 to 3 pipes down the legs and how wide they are.
   {team, colors, shirt, ink, cap, pants, belt, nPipe, pipes:[middle, next], pipeW}. A hitter saved before this has colour names (shirt, pants, hat). */
const hx=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase(), rgbOf=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), isHex=h=>/^#[0-9a-f]{6}$/i.test(h||''), BELT='#1C1C20';
const inkFor=c=>c[0]*.3+c[1]*.59+c[2]*.11>168?'#181A24':'#F6F6F4';
function normUni(u,r){ const sh=hx(COLORS[r.shirt]), D0={team:null,colors:[],shirt:sh,ink:null,num:null,line:null,cap:hx(COLORS[r.hat]),pants:hx(COLORS[r.pants]),belt:BELT,gloves:null,shoes:null,nPipe:0,pipes:[sh,'#F4F4F4'],pipeW:1}; if(!u||typeof u!=='object') return D0;
  const c=(v,d)=>isHex(v)?v.toUpperCase():d, P=Array.isArray(u.pipes)?u.pipes:[]; return { team:u.team?String(u.team).slice(0,40):null, colors:(Array.isArray(u.colors)?u.colors:[]).filter(isHex).slice(0,6), shirt:c(u.shirt,D0.shirt), ink:isHex(u.ink)?u.ink.toUpperCase():null, num:isHex(u.num)?u.num.toUpperCase():null, line:u.line==='none'?'none':isHex(u.line)?u.line.toUpperCase():null   /* null = white, or dark on a light shirt (DW 2026-12-22) */, cap:c(u.cap,D0.cap), pants:c(u.pants,D0.pants), belt:c(u.belt,BELT), gloves:isHex(u.gloves)?u.gloves.toUpperCase():null, shoes:isHex(u.shoes)?u.shoes.toUpperCase():null,   /* DW 2026-12-22: batting gloves and shoes; null = as filmed (white gloves, tan shoes) */
    nPipe:Math.max(0,Math.min(3,u.nPipe|0)), pipes:[c(P[0],D0.pipes[0]),c(P[1],D0.pipes[1])], pipeW:Math.max(.5,Math.min(2.5,+u.pipeW||1)) }; }

function norm(o){ const r={...DEF,...(o||{})}; const n=(v,a,b,d)=>{ v=Math.round(+v); return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d; };
  r.h=n(r.h,LIM.hMin,LIM.hMax,DEF.h); r.lb=n(r.lb,LIM.lbMin,LIM.lbMax,DEF.lb); r.in=n(r.in,LIM.inMin,LIM.inMax,0); r.bk=n(r.bk,LIM.bkMin,LIM.bkMax,0); r.mus=n(r.mus,0,4,1); r.body=[2,3,4,5,6].includes(+r.body)?+r.body:1; r.hand=r.hand==='L'?'L':'R'; r.name=r.name!==false; r.num=String(r.num==null?'':r.num).replace(/\D/g,'').slice(0,2); if(r.num) r.num=String(+r.num);
  if(!SKINS[r.skin]) r.skin=DEF.skin; if(!HAIRS[r.hair]) r.hair=DEF.hair; if(!HAIR_STYLES.includes(r.hairStyle)) r.hairStyle=DEF.hairStyle; if(!BEARDS.includes(r.beard)) r.beard=DEF.beard;
  for(const k of ['shirt','pants','hat']) if(!COLORS[r[k]]) r[k]=DEF[k]; if(!PLAIN[r.bat]&&!PHOTO[r.bat]) r.bat=DEF.bat; r.uni=normUni(r.uni,r); return r; }

/* ---- pictures ---- */
let A=null, SETS={}, loading={}, batImg={};   /* A = the film being drawn now */
const mk=(w,h)=>{ const c=document.createElement('canvas'); c.width=Math.max(1,w|0); c.height=Math.max(1,h|0); return c; };
const base=()=>window.__PURE_BASE||window.__PARKS_BASE||'';
const url=p=>base()+'players/pure/'+p+(window.__AV?window.__AV('players/pure/'+p):window.__PURE_V?('?v='+window.__PURE_V):'');
const img=p=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>no(new Error('picture missing: '+p)); i.src=url(p); });
function load(body){ const b=body>1?body:1, dir=b>1?'h'+b+'/':''; if(SETS[b]) return Promise.resolve(SETS[b]); if(loading[b]) return loading[b];
  loading[b]=fetch(url(dir+'meta.json')).then(r=>{ if(!r.ok) throw new Error('meta '+r.status); return r.json(); }).then(async M=>{ const g=[]; for(let i=0;i<M.pages;i++) g.push(img(dir+'body'+i+'.webp'),img(dir+'part'+i+'.webp')); g.push(img(dir+'arms.webp')); const I=await Promise.all(g);
    const f=I.pop(), c=mk(f.width,f.height), x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(f,0,0); return SETS[b]={M, b, body:I.filter((_,i)=>i%2===0), part:I.filter((_,i)=>i%2===1), arms:x.getImageData(0,0,f.width,f.height)}; }).catch(e=>{ loading[b]=null; throw e; });
  return loading[b]; }

/* every bat gets the same outline as the regular hitters' bats (bat-recipe/samesize TG): full barrel, then an even taper to the handle. Store photos get thin too early. q = distance from the tip / 267 px */
const STRIP_H=60, STRIP_B=56, TQ=[[0,1],[.42,.99],[.5,.945],[.6,.8],[.7,.58],[.8,.42],[.9,.37],[1.1,.36],[9,.36]];
const taper=q=>{ for(let i=1;i<TQ.length;i++) if(q<=TQ[i][0]){ const a=TQ[i-1],b=TQ[i]; return a[1]+(b[1]-a[1])*(q-a[0])/(b[0]-a[0]); } return .36; };
function shapeBat(c){ const W=c.width,H=c.height,d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data, T=new Float32Array(W),B=new Float32Array(W); for(let x=0;x<W;x++){ let t=-1,b=-1; for(let y=0;y<H;y++) if(d[(y*W+x)*4+3]>110){ if(t<0) t=y; b=y+1; } T[x]=t; B[x]=b; }
  const at=(A,x)=>{ let s=0,n=0; for(let k=Math.max(0,x-3);k<=Math.min(W-1,x+3);k++) if(T[k]>=0){ s+=A[k]; n++; } return n?s/n:-1; }; let big=0; for(let x=W*.6|0;x<W;x++) big=Math.max(big,at(B,x)-at(T,x));
  const o=mk(W,STRIP_H), g=o.getContext('2d'); g.imageSmoothingQuality='high'; for(let x=0;x<W;x++){ if(T[x]<0) continue; const near=x<30||x>W-12, t=near?T[x]:at(T,x), h=(near?B[x]:at(B,x))-t; if(h<1) continue; const q=(1-x/W)*1.22, src=h/big, k=x<30?Math.max(.36,Math.min(1,src)):x>W-12?Math.min(1,src):taper(q), w=k*STRIP_B; g.drawImage(c,x,t,1,h,x,(STRIP_H-w)/2,1,w); } return o; }
/* ---- bats: the real bat's photo, or a plain painted bat ---- */
async function batStrip(name,dim){ if(PHOTO[name]){ const p='bats/'+PHOTO[name]+'.webp', i=batImg[p]||(batImg[p]=await img(p)), c=mk(i.width,i.height), g=c.getContext('2d'); g.drawImage(i,0,0); const t=shapeBat(c); shade(t.getContext('2d'),t.width,t.height,dim,0.35); return t; }
  const W=760,H=54,c=mk(W,H),g=c.getContext('2d'), col=PLAIN[name]||PLAIN.Black, m=H/2; const half=x=>{ const T=[[0,20],[8,21],[16,19],[24,10],[270,10.5],[400,14],[500,21],[560,25],[735,26],[752,24],[760,17]]; for(let i=1;i<T.length;i++) if(x<=T[i][0]){ const a=T[i-1],b=T[i],t=(x-a[0])/(b[0]-a[0]); return a[1]+(b[1]-a[1])*t; } return 17; };
  const path=(a,b)=>{ g.beginPath(); for(let x=a;x<=b;x+=2) g.lineTo(x,m-half(x)); for(let x=b;x>=a;x-=2) g.lineTo(x,m+half(x)); g.closePath(); }; const css=(c,k)=>`rgb(${c.map(v=>Math.min(255,v*k)|0)})`;
  path(0,W); g.fillStyle=css(col,1); g.fill(); path(0,300); g.fillStyle='#1c1c1f'; g.fill(); g.save(); path(20,300); g.clip(); g.strokeStyle='rgba(255,255,255,.13)'; g.lineWidth=2; for(let x=10;x<320;x+=15){ g.beginPath(); g.moveTo(x,0); g.lineTo(x+14,H); g.stroke(); } g.restore();
  path(745,W); g.fillStyle='#151517'; g.fill(); const lt=(col[0]+col[1]+col[2])>480; g.fillStyle=lt?'rgba(20,20,24,.9)':'rgba(255,255,255,.92)'; g.fillRect(312,0,5,H); g.fillRect(722,0,4,H); g.globalCompositeOperation='destination-in'; path(0,W); g.fillStyle='#000'; g.fill(); g.globalCompositeOperation='source-over';
  g.font='italic 900 30px "Arial Black",Arial,sans-serif'; g.textBaseline='middle'; g.textAlign='center'; g.fillStyle=lt?'rgba(20,20,24,.92)':'rgba(255,255,255,.94)'; g.fillText('PERFECT SWING',610,m+1,214);
  const t=shapeBat(c); shade(t.getContext('2d'),W,STRIP_H,dim,1); return t; }
function shade(g,W,H,dim,k){ g.globalCompositeOperation='source-atop'; const L=g.createLinearGradient(0,0,0,H); L.addColorStop(0,`rgba(0,0,0,${.30*k})`); L.addColorStop(.28,`rgba(255,255,255,${.30*k})`); L.addColorStop(.5,'rgba(0,0,0,0)'); L.addColorStop(1,`rgba(0,0,0,${.5*k})`); g.fillStyle=L; g.fillRect(0,0,W,H); if(dim<1){ g.fillStyle=`rgba(0,0,0,${1-dim})`; g.fillRect(0,0,W,H); } g.globalCompositeOperation='source-over'; }

/* the maker's logo in the color of the letters, or null (plain bats have no maker) */
async function markArt(name,ink){ const m=MARKS[MAKER[name]]; if(!m) return null; const p='marks/'+m+'.webp', i=batImg[p]||(batImg[p]=await img(p).catch(()=>null)); if(!i) return null; const c=mk(i.width,i.height), g=c.getContext('2d'); g.drawImage(i,0,0); if(m!=='juno'){ g.globalCompositeOperation='source-in'; g.fillStyle=`rgb(${ink})`; g.fillRect(0,0,c.width,c.height); } return c; }

/* ---- body shape ---- */
const cur=(T,t)=>{ if(t<=T[0][0]) return T[0][1]; for(let i=1;i<T.length;i++) if(t<=T[i][0]){ const a=T[i-1],b=T[i]; return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]); } return T[T.length-1][1]; };
const FAT=[[-.3,0],[0,.8],[.25,1.1],[.6,1.35],[.85,1.4],[1,1.3],[1.25,1.05],[1.5,.75],[1.8,.4],[1.95,.1],[2,0]], MUS=[[-.25,0],[.02,.9],[.3,1],[.6,.35],[.9,0],[1.1,.15],[1.35,.45],[1.6,.2],[1.9,0]];
const MK=[-.12,0,.15,.30,.46], MS=[-.03,0,.035,.075,.12];
const hash=(x,y)=>{ let n=(x*374761393+y*668265263)|0; n=(n^(n>>>13))*1274126177|0; return ((n^(n>>>16))>>>0)/4294967296; };

/* beard, drawn once on the head (the head keeps its shape through the load) */
function beardArt(o,q){ const lv=BEARDS.indexOf(o.beard); if(lv<1) return null; const c=mk(110*q,110*q), g=c.getContext('2d'); g.scale(q,q); g.translate(-490,-255); const col=HAIRS[o.hair];
  const P=lv<3?[[527,281],[530,268],[536,270],[544,286],[552,297],[556,304],[549,308.5],[541,309],[534,302],[529,291]]:[[524,279],[529,267],[537,268],[545,284],[554,296],[559,306],[555,314],[546,318],[536,315],[529,303],[525,290]];
  const H2=o.body>1, W=H2?(lv<3?[[499,304],[502,297],[508,300],[514,296],[517,306],[521,319],[518,327],[509,327],[503,320],[500,312]]:[[497,303],[501,295],[508,299],[515,293],[519,305],[524,320],[521,331],[510,332],[502,323],[498,313]]):P;   /* Hitter 2's jaw */
  const blob=(pts,al,bl)=>{ g.save(); g.filter='none'; g.shadowColor=`rgba(${col},${al})`; g.shadowBlur=bl*q; g.shadowOffsetX=1000*q; g.translate(-1000,0); g.beginPath(); pts.forEach(p=>g.lineTo(p[0],p[1])); g.closePath(); g.fillStyle='#000'; g.fill(); g.restore(); };
  if(lv===4) blob(H2?[[500,316],[524,320],[523,336],[518,350],[511,355],[505,346],[500,332]]:[[528,300],[558,304],[556,320],[550,336],[543,342],[537,334],[530,318]],1,3);
  blob(W,lv===1?.42:lv===2?.8:1,lv===1?5:3.2); if(lv>1) blob(W,lv===2?.35:.9,2);
  /* strands */ const n=lv===1?170:lv===2?240:360; g.lineWidth=.7; if(H2){ g.beginPath(); (lv===4?[[498,303],[515,293],[524,320],[518,352],[508,352],[499,325]]:W).forEach(p=>g.lineTo(p[0],p[1])); g.closePath(); g.clip(); }
  for(let i=0;i<n;i++){ const a=hash(i,3),b=hash(i,7),k=.62+hash(i,11)*.9; const y=H2?294+a*(lv===4?58:38):lv===4?276+a*60:276+a*(lv===3?38:31), xl=y<309?526+(y-281)*.5:530+(y-309)*.4, xr=y<309?536+(y-276)*.68:558-(y-309)*.45, X0=xl+b*(xr-xl), x=H2?497+b*28:X0; if(!H2&&x<xl) continue; g.strokeStyle=`rgba(${col.map(v=>Math.min(255,v*k+6)|0)},${lv===1?.5:.75})`; g.beginPath(); g.moveTo(x,y); g.lineTo(x-1+hash(i,5)*2,y+(lv===1?1.3:3.5)); g.stroke(); }
  return c; }

/* ---- one frame ---- */
const GRIP=[0,[52,352],[79,352],[66,352],[80,352],[47,320],[60,352]];   /* per hitter, in film px: how much of the bat his hands cover, and the bat's length in the film */
function geom(fr,o){ const s=o.h/BASE_H, w=o.lb/(BASE_LB[o.body]*s*s*s), e=Math.sqrt(Math.max(.5,w))-1, ms=MS[o.mus], [bx,by,bw,bh]=fr.b, n=fr.cx.length;
  const at=(T,y)=>{ const t=(y-by)/16, i=Math.max(0,Math.min(n-2,Math.floor(t))), f=Math.max(0,Math.min(1,t-i)); return T[i]+(T[i+1]-T[i])*f; };
  const row=y=>{ const t=y<fr.wa?(y-fr.st)/Math.max(1,fr.wa-fr.st):1+(y-fr.wa)/Math.max(1,fr.fe-fr.wa); return {c:at(fr.cx,y), r:at(fr.hw,y), K:1+e*.8*cur(FAT,t)+ms*cur(MUS,t)}; };
  const fwd=(x,y)=>{ const {c,r,K}=row(y), d=x-c, a=Math.abs(d); return c+(a<=r?d*K:Math.sign(d)*(a-r+r*K)); };
  let pad=3; for(let y=by;y<by+bh;y+=16){ const R=row(y); pad=Math.max(pad,(R.K-1)*R.r+4); }
  const ax=MK[o.mus]+Math.max(-.2,Math.min(.5,e))*.5; let bat=null;
  if(fr.bk){ const [kx,ky,ux,uy,L,bh_]=fr.bk, hx=kx+ux*Math.min(60,L*.2), hy=ky+uy*Math.min(60,L*.2), sx=fwd(hx,hy)-hx; bat={kx:kx+sx, ky, ux, uy, L, hx:hx+sx, hy, w:L<200?26:25, behind:!!bh_, ang:Math.atan2(uy,ux)}; }
  if(fr.bat){ const [ex,ey,tx,ty,ww]=fr.bat, sx=fwd(ex,ey)-ex, L=Math.hypot(tx-ex,ty-ey), ux=(tx-ex)/L, uy=(ty-ey)/L, full=Math.min(352,fr.f>=71?L/.93:L/.76); bat={kx:tx-ux*full+sx, ky:ty-uy*full, ux, uy, L:full, hx:ex+sx, hy:ey, w:Math.max(21,Math.min(27,ww*.75)), behind:fr.f===65, ang:Math.atan2(uy,ux)}; }
  /* batsize 2026-12-29 (DW: "does my players bat seem to long and skinny?"): the same bat as every other hitter in the game, 267 px from the glove to the tip and a 23.5 px barrel, however tall he is (it used to grow with him) */
  if(bat){ const [g0,full]=GRIP[o.body], grip=o.body===6&&fr.f<=54?84*(.84+.009*Math.max(0,fr.f-46)):g0 /* Hitter 6: both hands show one under the other until the swing (DW 2026-12-30: left hand under the right); his gloves are drawn at 84% there (DW 2026-12-30: "bats too big or hands too big") */, out=PX*s; bat.L=Math.min(1,bat.L/full)*(grip+267/out); bat.w=23.5/out*STRIP_H/STRIP_B; }
  let x0=bx-pad, x1=bx+bw+pad, y0=by, y1=by+bh; if(bat) for(const t of [0,1]){ const X=bat.kx+bat.ux*bat.L*t, Y=bat.ky+bat.uy*bat.L*t; x0=Math.min(x0,X-20); x1=Math.max(x1,X+20); y0=Math.min(y0,Y-20); y1=Math.max(y1,Y+20); }
  return {row,fwd,ax,bat,x0:Math.floor(x0),y0:Math.floor(y0),x1:Math.ceil(x1),y1:Math.ceil(y1),e}; }

/* bald Hitter 3 (DW 2026-12-30, chaddythebaddy: "he looks like he has hair just skin colored"): his film hair is thick and stands out behind the cap. Wherever hair is the outline of his
   head, the outline goes from the cap to the neck in a gentle curve and the hair outside it is cut away */
function trimHair(D,PD,w,h,q){ const at=p=>(PD[p*4]+8)>>4, N=w*h, E=new Uint8Array(N), B=[]; for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const p=y*w+x; if(at(p)===5&&D[p*4+3]>90&&(D[p*4-1]<90||D[p*4+7]<90||D[(p-w)*4+3]<90||D[(p+w)*4+3]<90)){ E[p]=1; B.push(p); } }
  let mx=0,my=0,mn=0; for(let p=0;p<N;p++) if(at(p)===5&&D[p*4+3]>90){ mx+=p%w; my+=(p/w)|0; mn++; } mx/=mn||1; my/=mn||1; for(const p of B) if(p%w>mx) E[p]=3;   /* the two sides of his head each on their own */
  const near=(p,f,r)=>{ const X=p%w,Y=(p/w)|0; for(let y=Math.max(0,Y-r);y<=Math.min(h-1,Y+r);y++) for(let x=Math.max(0,X-r);x<=Math.min(w-1,X+r);x++){ const e=y*w+x; if(D[e*4+3]>90&&f(at(e))) return true; } return false; };
  const cuts=[]; for(const p0 of B){ const sd=E[p0]; if(sd===2) continue; const C=[p0]; E[p0]=2; for(let n=0;n<C.length;n++){ const X=C[n]%w,Y=(C[n]/w)|0; for(let y=Math.max(0,Y-2);y<=Math.min(h-1,Y+2);y++) for(let x=Math.max(0,X-2);x<=Math.min(w-1,X+2);x++){ const e=y*w+x; if(E[e]===sd){ E[e]=2; C.push(e); } } } if(C.length<14*q) continue;
    const xy=p=>[p%w,(p/w)|0], d2=(a,b)=>{ const [i,j]=xy(a),[k,l]=xy(b); return (i-k)*(i-k)+(j-l)*(j-l); }, cap=C.filter(p=>near(p,P=>P===3,2)); if(!cap.length) continue; const end=C.filter(p=>near(p,P=>P===4||P===1,2)&&!cap.includes(p));
    let a=-1,b=-1,m=0; for(const i of cap) for(const j of (end.length?end:C)){ const d=d2(i,j); if(d>m){ m=d; a=i; b=j; } } if(a<0||m<196*q*q) continue; const L=Math.sqrt(m), [ax,ay]=xy(a), [bx,by]=xy(b), ux=(bx-ax)/L, uy=(by-ay)/L; const s=(mx-ax)*-uy+(my-ay)*ux>0?-1:1;   /* outside = away from the middle of his hair */ cuts.push([ax,ay,ux,uy,L,s]); }
  for(let p=0;p<N;p++){ if(at(p)!==5||!D[p*4+3]) continue; const x=p%w,y=(p/w)|0; for(const [ax,ay,ux,uy,L,s] of cuts){ const t=((x-ax)*ux+(y-ay)*uy)/L; if(t<-.35||t>1) continue; const o=((x-ax)*-uy+(y-ay)*ux)*s-.1*L*Math.sin(Math.PI*Math.max(0,t)); if(o>0) D[p*4+3]*=Math.max(0,1-o); } } }

/* bald (DW 2026-12-22): the hair becomes plain skin with no edge or patches. Every hair pixel, and a thin rim of the skin and stray dark hairs
   around it, is filled smoothly from the skin it touches (each one = the average of its neighbours, over and over), a little darker under the cap */
function baldHead(D,PD,w,h,q,skin,dim){ const at=p=>(PD[p*4]+8)>>4, N=w*h, m=new Uint8Array(N); let x0=w,x1=0,y0=h,y1=0; for(let p=0;p<N;p++) if(at(p)===5&&D[p*4+3]>2){ m[p]=1; const x=p%w,y=(p/w)|0; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } if(x1<x0) return;
  const rim=Math.max(2,Math.round(5*q)); x0=Math.max(1,x0-rim-1); x1=Math.min(w-2,x1+rim+1); y0=Math.max(1,y0-rim-1); y1=Math.min(h-2,y1+rim+1);
  for(let n=1;n<=rim;n++) for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const p=y*w+x; if(m[p]||at(p)!==4||D[p*4+3]<3) continue; if(m[p-1]===n||m[p+1]===n||m[p-w]===n||m[p+w]===n) m[p]=n+1; }
  const L=[]; for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) if(m[y*w+x]) L.push(y*w+x);
  let a=0,b=0,c=0,k=0; for(const p of L) for(const e of [p-1,p+1,p-w,p+w]) if(!m[e]&&at(e)===4&&D[e*4+3]>200){ a+=D[e*4]; b+=D[e*4+1]; c+=D[e*4+2]; k++; } const M=k>6?[a/k,b/k,c/k]:skin.map(v=>v*.95*dim); for(const p of L) for(let j=0;j<3;j++) D[p*4+j]=M[j];
  const F=new Float32Array(N*3); for(let y=y0-1;y<=y1+1;y++) for(let x=x0-1;x<=x1+1;x++){ const p=y*w+x; for(let j=0;j<3;j++) F[p*3+j]=D[p*4+j]; }
  const ok=p=>m[p]||(at(p)===4&&D[p*4+3]>200); for(let it=0;it<70;it++) for(let n=0;n<L.length;n++){ const p=L[it&1?L.length-1-n:n]; let r=0,g=0,u=0,t=0; for(const e of [p-1,p+1,p-w,p+w]) if(ok(e)){ r+=F[e*3]; g+=F[e*3+1]; u+=F[e*3+2]; t++; } if(t){ F[p*3]=r/t; F[p*3+1]=g/t; F[p*3+2]=u/t; } }
  for(const p of L){ let s=1; for(let d=1;d<=7*q;d++) if(p-d*w>=0&&at(p-d*w)===3){ s=.86+.02*d/q; break; } for(let j=0;j<3;j++) D[p*4+j]=F[p*3+j]*s; } }

/* ---- the name and number on his back (DW 2026-12-30: "good looking numbers... white numbers with a black outline or make it an option... right now it's crooked on their backs").
   Block numbers drawn here, so they look the same on every phone and computer. They are never slanted: BACK says where the middle of the number is in every picture, how far his back leans
   [picture, x, y, lean in degrees, turn in degrees], and the number bends around his back as he turns, until it is gone behind him. */
const NW=27, NH=71, NS=13, DIG={ 0:[1,[8,0,19,0,27,8,27,63,19,71,8,71,0,63,0,8]], 2:[0,[0,21,0,8,8,0,19,0,27,8,27,28,0,57,0,71,33.5,71]], 3:[0,[0,18,0,8,8,0,19,0,27,8,27,26,18.5,34.5,8,34.5],[18.5,34.5,27,43,27,63,19,71,8,71,0,63,0,53]],
  4:[0,[21,-7,21,78],[15,-9,0,47,0,52,33.5,52]], 5:[0,[32,0,1,0,1,30,19,30,27,38,27,63,19,71,8,71,0,63,0,53]], 6:[0,[27,18,27,8,19,0,8,0,0,8,0,63,8,71,19,71,27,63,27,40,19,32,0,32]], 7:[0,[-6.5,0,27,0,27,12,9,80]],
  8:[1,[8,0,19,0,27,8,27,27,19.5,34.5,27,42,27,63,19,71,8,71,0,63,0,42,7.5,34.5,0,27,0,8],[7.5,34.5,19.5,34.5]], 9:[0,[0,53,0,63,8,71,19,71,27,63,27,8,19,0,8,0,0,8,0,31,8,39,27,39]] };
const AQ=3, AW=170, AH=190, AY=125;   /* the art: AQ dots per film dot, the number's middle at (AW/2, AY) */
const numCol=u=>u.num||u.ink||'#FFFFFF', lineCol=u=>u.line||((c=>c[0]*.3+c[1]*.59+c[2]*.11<70)(rgbOf(numCol(u)))?'#FFFFFF':'#101014');
function backArt(o,user){ const name=o.name&&user?String(user).toUpperCase().replace(/[^\x20-\x7e]/g,'').slice(0,14):'', num=o.num, u=o.uni; if(!name&&!num) return null;
  const c=mk(AW*AQ,AH*AQ), g=c.getContext('2d'); g.scale(AQ,AQ); if(o.hand==='R'){ g.translate(AW,0); g.scale(-1,1); }   /* the film is a lefty: a righty is turned over at the end */
  if(num){ const d=mk(AW*AQ,AH*AQ), e=d.getContext('2d'), W=NW+NS, gap=10, w1=n=>n==='1'?29:W, T=[...num].reduce((a,n)=>a+w1(n),0)+gap*(num.length-1); let x=(AW-T)/2; e.scale(AQ,AQ); e.strokeStyle=e.fillStyle=numCol(u); e.lineWidth=NS; e.lineJoin='miter'; e.miterLimit=6;
    for(const n of num){ e.save(); e.translate(x,AY-(NH+NS)/2); e.beginPath(); e.rect(-1,0,W+2,NH+NS); e.clip(); if(n==='1'){ e.beginPath(); [9,0,21,0,21,71,29,71,29,84,0,84,0,71,8,71,8,18,0,22,0,9].forEach((v,i,a)=>i%2||e.lineTo(v,a[i+1])); e.fill(); }
      else { e.translate(NS/2,NS/2); const [cl,...L]=DIG[n]; L.forEach((l,k)=>{ e.beginPath(); for(let i=0;i<l.length;i+=2) e.lineTo(l[i],l[i+1]); if(cl&&!k) e.closePath(); e.stroke(); }); } e.restore(); x+=w1(n)+gap; }
    if(u.line!=='none'){ const t=mk(d.width,d.height), z=t.getContext('2d'); z.drawImage(d,0,0); z.globalCompositeOperation='source-in'; z.fillStyle=lineCol(u); z.fillRect(0,0,t.width,t.height); for(let i=0;i<32;i++){ const a=i*Math.PI/16; g.drawImage(t,3.6*Math.cos(a),3.6*Math.sin(a),AW,AH); } }
    g.drawImage(d,0,0,AW,AH); }
  if(name){ g.font='900 24px "Arial Narrow","Roboto Condensed",Arial,sans-serif'; g.textAlign='center'; g.fillStyle=u.ink||inkFor(rgbOf(u.shirt)); const tw=g.measureText(name).width, W=Math.min(94,Math.max(tw*.92,name.length*10)), sx=W/tw, RR=105; g.translate(AW/2,num?AY-56:AY-38); let at=0;   /* DW 2026-12-22: the name curves over the shoulders, each letter on an arc */
    for(const ch of name){ const cw=g.measureText(ch).width, a=(at+cw/2-tw/2)*sx/RR; at+=cw; g.save(); g.translate(RR*Math.sin(a),RR*(1-Math.cos(a))); g.rotate(a); g.scale(sx,1); g.fillText(ch,0,0); g.restore(); } }
  return c; }
const BACK={
  1:[[43,540,400,24,55],[44,520,404,25,38],[45,496,403,26,20],[46,480,401,24,11],[48,462,404,20,0],[50,437,400,21,-12],[52,424,395,17,-34],[54,407,386,14,-54],[56,397,380,10,-74]],
  2:[[43,537,478,27,52],[44,517,478,27,34],[45,500,475,28,17],[46,484,470,28,8],[48,467,455,28,0],[50,450,445,27,-5],[53,450,432,22,-12],[56,455,430,18,-14],[59,462,428,14,-12],[62,465,428,11,-12],[65,472,428,9,-8],[68,478,428,6,-5]],
  3:[[43,640,375,18,55],[44,628,375,18,38],[45,607,377,21,22],[46,592,370,20,12],[48,578,365,19,0],[50,555,355,21,-12],[52,540,350,19,-30],[54,524,345,16,-52],[56,515,340,14,-74]],
  4:[[42,530,325,12,52],[43,512,322,14,32],[44,500,318,14,20],[46,468,312,15,6],[48,446,305,15,-2],[50,429,302,15,-6],[52,424,295,13,-7],[55,430,290,10,-6],[58,440,288,6,-4],[62,443,288,4,0],[68,450,288,1,0]],
  5:[[43,570,385,24,60],[44,556,380,22,44],[45,548,373,20,28],[46,545,368,18,16],[48,530,362,17,4],[50,505,350,19,-8],[52,486,345,17,-20],[54,482,338,14,-32],[56,480,330,10,-46],[59,476,326,6,-66]],
  6:[[41,565,398,14,68],[42,560,392,14,45],[43,545,385,15,28],[44,524,378,16,14],[46,487,368,20,2],[48,470,360,23,-5],[50,462,352,21,-12],[52,460,350,18,-20],[54,460,343,14,-32],[55,457,341,12,-42]] };
const CUT={ 4:[[57,[495,205,480,228,476,255,486,290,498,306]],[58,[491,205,475,228,470,256,478,288,489,306]],[62,[489,215,470,242,461,268,459,311,457,355]],[68,[508,235,485,268,472,300,470,325,467,350]]] };   /* where his own sleeve hangs in front of his back */
const mix=(L,i,get)=>{ const n=L.length, V=k=>get(L[k]); if(i<L[0][0]||i>L[n-1][0]) return null; let k=0; while(k<n-2&&i>L[k+1][0]) k++; const x0=L[k][0], h=L[k+1][0]-x0, t=(i-x0)/h, a=V(k), b=V(k+1), sl=(p,q)=>{ const A=V(p),B=V(q),d=L[q][0]-L[p][0]; return A.map((v,j)=>(B[j]-v)/d*h); }, m=sl(Math.max(0,k-1),k+1), r=sl(k,Math.min(n-1,k+2));
  return a.map((v,j)=>v*(2*t*t*t-3*t*t+1)+m[j]*(t*t*t-2*t*t+t)+b[j]*(3*t*t-2*t*t*t)+r[j]*(t*t*t-t*t)); };
const backAt=(b,i)=>{ const v=mix(BACK[b],i,k=>k.slice(1)); return v&&{ v, cut:CUT[b]&&mix(CUT[b],i,k=>k[1]) }; };
let TB; function drawBack(g,art,{v,cut}){ const [x,y,lean,turn]=v, th=turn*Math.PI/180, R=92, W=AW*AQ, H=AH*AQ, U=X=>{ const k=X/R+Math.sin(th); return Math.abs(k)<.995?R*(Math.asin(k)-th):null; }; TB=reuse(TB,W,H); const t=TB.getContext('2d');   /* bent around his back first, column by column, then leaned in one piece */
  for(let i=0;i<W;i+=2){ const a=U(i/AQ-AW/2), b=U((i+2)/AQ-AW/2); if(a==null||b==null) continue; const s0=(a+AW/2)*AQ, s1=(b+AW/2)*AQ; if(s1<=0||s0>=W) continue; t.drawImage(art,s0,0,s1-s0,H,i,0,2,H); }
  g.save(); g.translate(x,y); g.rotate(-lean*Math.PI/180); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; g.drawImage(TB,-AW/2,-AY,AW,AH); g.restore();
  if(cut){ g.save(); g.globalCompositeOperation='destination-out'; g.beginPath(); for(let i=0;i<cut.length;i+=2) g.lineTo(cut[i],cut[i+1]); g.lineTo(cut[cut.length-2]+150,cut[cut.length-1]); g.lineTo(cut[0]+150,cut[1]); g.closePath(); g.fill(); g.restore(); } }

let T1,T2,T3,T4; const reuse=(c,w,h)=>{ if(!c) c=mk(w,h); c.width=w; c.height=h; return c; };
/* paints frame fr on ctx g; film point FOOT lands at (fx,fy); out = output px per film px; q = working detail (1 or .5) */
function paint(g,fr,o,R,fx,fy,out,q){ const M=A.M, [bx,by,bw,bh]=fr.b, G=fr.G, w=Math.ceil(bw*q), h=Math.ceil(bh*q);
  T1=reuse(T1,w,h); const g1=T1.getContext('2d',{willReadFrequently:true}); g1.imageSmoothingQuality='high'; g1.drawImage(A.body[fr.p],fr.x,fr.y,bw,bh,0,0,bw*q,bh*q); const ID=g1.getImageData(0,0,w,h), D=ID.data;
  g1.clearRect(0,0,w,h); g1.imageSmoothingEnabled=false; g1.drawImage(A.part[fr.p],fr.x,fr.y,bw,bh,0,0,bw*q,bh*q); const PD=g1.getImageData(0,0,w,h).data;
  /* name, number and beard go on before the body is reshaped, so they stretch with him */
  let ND=null, BD=null; T2=reuse(T2,w,h); const g2=T2.getContext('2d',{willReadFrequently:true});
  const nb=R.back&&backAt(o.body,fr.i);
  if(nb||(fr.lg&&R.mark)){ if(nb){ g2.save(); g2.scale(q,q); g2.translate(-bx,-by); drawBack(g2,R.back,nb); g2.restore(); }
    if(fr.lg&&R.mark){ g2.imageSmoothingQuality='high'; const m=R.mark, wide=Math.min(1,m.width/m.height/1.5); for(const [X,Y,W,an,al,sq] of fr.lg){ g2.save(); g2.scale(q,q); g2.translate(X-bx,Y-by); g2.rotate(an*Math.PI/180); g2.scale(sq||1,1); if(o.hand==='R') g2.scale(-1,1); g2.globalAlpha=al==null?1:al; const a=W*(.62+.38*wide), b=a*m.height/m.width, z=Math.min(1,W*.62/b); g2.drawImage(m,-a*z/2,-b*z/2,a*z,b*z); g2.restore(); } }   /* chest and sleeve logos: [x, y, width, tilt, how solid, squeeze] */
    ND=g2.getImageData(0,0,w,h).data; g2.clearRect(0,0,w,h); }
  if(fr.hd && R.beard){ g2.imageSmoothingQuality='high'; g2.drawImage(R.beard,(490+fr.hd[0]-bx)*q,(255+fr.hd[1]-by)*q,110*q,110*q); BD=g2.getImageData(0,0,w,h).data; }
  /* piping: nested stripes down the outside seam of the leg he shows (fr.pl: how much of it faces us, then its x at six heights), on the pants only */
  let LD=null; const un=o.uni; const PL=fr.ps||fr.pl; if(un.nPipe&&PL&&PL.length){ g2.clearRect(0,0,w,h); g2.save(); g2.scale(q,q); g2.translate(-bx,-by); g2.lineJoin='round'; g2.lineCap='butt'; const PY=[515,600,680,740,820,900], bw1=4.4*un.pipeW;
    for(const l of PL) if(l.length>7){ const V=[]; for(let i=1;i<l.length;i+=2) V.push([l[i],l[i+1]]); const n=V.length, end=l===PL[0]?.5:0;   /* Hitter 2: each leg's own seam as x,y points; the front leg's stops where the back leg covers it */
      for(let k=un.nPipe-1;k>=0;k--){ g2.strokeStyle=un.pipes[k%2]; g2.lineWidth=Math.max(.5,bw1*(2*k+1)*l[0]); g2.beginPath(); g2.moveTo(V[0][0]-(V[1][0]-V[0][0])*.5,V[0][1]-(V[1][1]-V[0][1])*.5); g2.lineTo(V[0][0],V[0][1]);
        for(let i=0;i<n-1;i++){ const a=V[Math.max(0,i-1)], b=V[i], c=V[i+1], d=V[Math.min(n-1,i+2)]; g2.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]); }
        if(end) g2.lineTo(V[n-1][0]+(V[n-1][0]-V[n-2][0])*end,V[n-1][1]+(V[n-1][1]-V[n-2][1])*end); g2.stroke(); } }
    else { const X=l.slice(1), n=PY.length; for(let k=un.nPipe-1;k>=0;k--){ g2.strokeStyle=un.pipes[k%2]; g2.lineWidth=Math.max(1.2,bw1*(2*k+1)*l[0]); g2.beginPath(); g2.moveTo(X[0]-(X[1]-X[0])*.35,PY[0]-30); g2.lineTo(X[0],PY[0]); for(let i=1;i<n-1;i++) g2.quadraticCurveTo(X[i],PY[i],i===n-2?X[n-1]:(X[i]+X[i+1])/2,i===n-2?PY[n-1]:(PY[i]+PY[i+1])/2); g2.lineTo(X[n-1]+(X[n-1]-X[n-2])*.3,PY[n-1]+24); g2.stroke(); } }
    g2.restore(); LD=g2.getImageData(0,0,w,h).data; }
  const {shirt,pants,hat,belt,gloves,shoes,skin,hair,dim}=R, N=w*h, GL=new Uint8Array(N), hs=o.hairStyle, bald=hs==='Bald', buzz=hs==='Buzz cut';
  const cloth=(i,T,s,hi)=>{ const lt=(T[0]+T[1]+T[2])/765, k=1-.42*lt, a=1-k+k*s, b=(1-lt)*(1-lt)*Math.max(0,s-.55)*hi; D[i]=(T[0]*a+b)*dim; D[i+1]=(T[1]*a+b)*dim; D[i+2]=(T[2]*a+b)*dim; };
  if(bald&&fr.f>=59&&fr.f<=65){ let a=w,b=0,c=0; for(let p=0,i=0;p<N;p++,i+=4) if((PD[i]+8)>>4===3&&D[i+3]>200){ const x=p%w; if(x<a)a=x; if(x>b)b=x; c=(p/w)|0; } c=Math.min(h,c+34*q);   /* dark hair that was taken for skin or cap, close to the cap: it's hair too (only around contact, where the film is blurred) */
    for(let y=0;y<c;y++) for(let x=Math.max(0,a-6*q|0);x<=b+12*q&&x<w;x++){ const i=(y*w+x)*4, P=(PD[i]+8)>>4; if((P===4&&D[i]*.5+D[i+1]*.35+D[i+2]*.15<76)||(P===3&&D[i+2]<D[i]*1.25+14)) PD[i]=80; } }
  if(fr.bl){ const [x0,y0,x1,y1,x2,y2]=fr.bl;   /* Hitter 1: the sun bleached parts of his belt white on film; above the belt's lower edge (three points) it is all belt */
    for(let x=0;x<w;x++){ const X=x/q+bx, e=((X>x1?y1+(X-x1)*(y0-y1)/(x0-x1):y1+(X-x1)*(y2-y1)/(x2-x1))-by)*q; for(let y=Math.max(0,e-34*q|0);y<e&&y<h;y++){ const i=(y*w+x)*4, P=(PD[i]+8)>>4; if(P===2||P===8||(P===6&&fr.f<67)||(P===0&&D[i+3]>200)||(P===1&&X>x1+12&&y>e-11*q)){ const L=(D[i]+D[i+1]+D[i+2])/3; PD[i]=128; D[i]=D[i+1]=D[i+2]=L>45?Math.min(70,45+(L-45)*.12):Math.max(26,L); } } } }
  const low=hs==='Long'?new Int16Array(w).fill(-1):null, colMin=fr.hd?((o.body>1?522:554)+fr.hd[0]-bx)*q:0;
  for(let y=0,p=0,i=0;y<h;y++) for(let x=0;x<w;x++,p++,i+=4){ if(D[i+3]<3){ continue; } const P=(PD[i]+8)>>4;
    const tone=P===1||P===4?Math.max(0,Math.min(1,(D[i+1]/(D[i]+1)-.17)/.25)):1;   /* shirt (red) to skin, blended where the film blurs them */
    if(P===1||P===4){ const r0=D[i], L=D[i]*.5+D[i+1]*.35+D[i+2]*.15; let a=0,b=0,c=0; if(tone<1){ cloth(i,shirt,Math.min(1.12,r0/232),34); if(ND&&ND[i+3]&&P===1){ const n=ND[i+3]/255*.96*(1-tone); const sh=.7+.3*Math.min(1.05,r0/215); for(let k=0;k<3;k++) D[i+k]+=(ND[i+k]*sh*dim-D[i+k])*n; } a=D[i]; b=D[i+1]; c=D[i+2]; }
      if(tone>0){ const s=Math.min(1.2,Math.pow(Math.min(1.55,L/132),.8)), r=r0/(L+1); D[i]=a*(1-tone)+tone*Math.min(255,skin[0]*s*(.8+.2*r/1.26))*dim; D[i+1]=b*(1-tone)+tone*Math.min(255,skin[1]*s)*dim; D[i+2]=c*(1-tone)+tone*Math.min(255,skin[2]*s)*dim; } }
    else if(P===2){ const s=Math.min(1.15,D[i+2]/156), la=LD?LD[i+3]/255:0; if(la>.02){ cloth(i,[LD[i],LD[i+1],LD[i+2]],Math.max(.5,Math.min(1.05,s)),20); const a=D[i],b=D[i+1],c=D[i+2]; if(la<.98){ cloth(i,pants,s,30); D[i]+=(a-D[i])*la; D[i+1]+=(b-D[i+1])*la; D[i+2]+=(c-D[i+2])*la; } } else cloth(i,pants,s,30); }
    else if(P===8&&belt){ const L=(D[i]+D[i+1]+D[i+2])/3; if(L<120) cloth(i,belt,Math.max(.55,Math.min(1.25,.62+L/110)),26); else { D[i]*=dim; D[i+1]*=dim; D[i+2]*=dim; } }
    else if(P===3) cloth(i,hat,Math.min(1.2,D[i+2]/172),34);
    else if(P===5&&bald){ D[i]=skin[0]*dim; D[i+1]=skin[1]*dim; D[i+2]=skin[2]*dim; }   /* baldHead() makes it one with the skin around it */
    else if(P===5){ const L=(D[i]+D[i+1]+D[i+2])/3, n=.86+.28*hash((x/q*.7)|0,(y/q*.35)|0), s=Math.min(o.body>1?1.05:1.7,.62+L/72)*n; let a=hair[0]*s,b=hair[1]*s,c=hair[2]*s; if(buzz){ a=a*.55+skin[0]*.34; b=b*.55+skin[1]*.34; c=c*.55+skin[2]*.34; } D[i]=a*dim; D[i+1]=b*dim; D[i+2]=c*dim; if(low&&x>=colMin&&D[i+3]>120) low[x]=y; }
    else if(P===6&&gloves){ GL[p]=1; const r=D[i],g=D[i+1],u=D[i+2],L=r*.5+g*.35+u*.15,t=Math.max(0,Math.min(1,((r-u)/(r+1)-.2)/.2))*Math.min(1,L/60);   /* white leather takes the color, the black palm stays dark, and skin blurred into the edge stays skin */
      if(u>r*1.3+12){ cloth(i,hat,Math.min(1.2,u/172),34); continue; }   /* a bit of cap behind the hands */
      cloth(i,gloves,Math.min(1.12,L/222),26); if(t>0){ const s=Math.min(1.2,Math.pow(Math.min(1.55,L/132),.8)); for(let k=0;k<3;k++) D[i+k]+=(Math.min(255,skin[k]*s)*dim-D[i+k])*t; } }
    else if(P===7&&shoes){ const r=D[i],g=D[i+1],u=D[i+2],L=r*.5+g*.35+u*.15,t=Math.max(0,Math.min(1,((r-u)/(r+1)-.1)/.14))*Math.max(0,Math.min(1,(L-26)/26));   /* tan leather takes the color and brown panels a darker shade of it; the black sole, logo and white edges stay */
      cloth(i,shoes,Math.min(1.15,.3+L/265),24); const a=D[i],b=D[i+1],c=D[i+2]; D[i]=r*dim+(a-r*dim)*t; D[i+1]=g*dim+(b-g*dim)*t; D[i+2]=u*dim+(c-u*dim)*t; }
    else { if(P===6) GL[p]=1; D[i]*=dim; D[i+1]*=dim; D[i+2]*=dim; }
  }
  if(low){ let a=-1,b=-1; for(let x=0;x<w;x++) if(low[x]>=0){ if(a<0) a=x; b=x; } if(b-a>8*q) for(let x=a;x<=b;x++){ if(low[x]<0) continue; const t=(x-a)/(b-a), len=(34*Math.pow(Math.sin(Math.PI*Math.min(1,.12+t*.86)),.6)+5*hash((x/q*.6)|0,5))*(o.body>1?Math.min(1,.15+t/.45):1)*q; for(let k=-2;k<len;k++){ const y=low[x]+k; if(y<0||y>=h) break; const i=(y*w+x)*4, P=(PD[i]+8)>>4; if(P===6||P===3) continue; const al=Math.min(1,(len-k)/(3*q)), n=(.8+.32*hash((x/q*.5)|0,((y/q+x*.3)*.08)|0))*(1-.18*k/len); D[i]+=(hair[0]*n*dim-D[i])*al; D[i+1]+=(hair[1]*n*dim-D[i+1])*al; D[i+2]+=(hair[2]*n*dim-D[i+2])*al; D[i+3]=Math.max(D[i+3],al*255); } } }
  if(bald&&o.body===3) trimHair(D,PD,w,h,q);
  if(bald) baldHead(D,PD,w,h,q,skin,dim);
  if(BD) for(let p=0,i=0;p<N;p++,i+=4){ const ba=BD[i+3]; if(!ba) continue; const P=(PD[i]+8)>>4; if(P===6||P===3||P===1&&false) continue; const a=ba/255, na=a+D[i+3]/255*(1-a); for(let c=0;c<3;c++) D[i+c]=(BD[i+c]*dim*a+D[i+c]*(D[i+3]/255)*(1-a))/na; D[i+3]=na*255; }
  /* reshape */
  const x0=G.bx0, x1=G.bx1, W2=Math.ceil((x1-x0)*q), O=new ImageData(W2,h), od=O.data, O2=new ImageData(W2,h), o2=O2.data, F=A.arms.data, FW=A.arms.width, fi=M.fr.indexOf(fr.src), fox=(fi%M.cols)*M.fw, foy=((fi/M.cols)|0)*M.fh, fs=M.fs*q, ka=G.ax/(1+G.ax), useA=Math.abs(ka)>.004;
  for(let y=0;y<h;y++){ const R0=G.row(by+(y+.5)/q), c=(R0.c-bx)*q, r=R0.r*q, K=R0.K, kr=K*r, fy0=y/fs, fyi=Math.min(M.fh-2,fy0|0), fyf=fy0-fyi;
    for(let x=0;x<W2;x++){ const d=x+.5+(x0-bx)*q-c, a=Math.abs(d); let sx=c+(a<=kr?d/K:Math.sign(d)*(a-kr+r))-.5, sy=y; if(sx<=-1||sx>=w) continue;
      if(useA){ const u=Math.max(0,sx)/fs, ui=Math.min(M.fw-2,u|0), uf=u-ui, j=((foy+fyi)*FW+fox+ui)*4, j2=j+FW*4; const vx=(F[j]*(1-uf)+F[j+4]*uf)*(1-fyf)+(F[j2]*(1-uf)+F[j2+4]*uf)*fyf-128, vy=(F[j+1]*(1-uf)+F[j+5]*uf)*(1-fyf)+(F[j2+1]*(1-uf)+F[j2+5]*uf)*fyf-128; if(vx>1||vx<-1||vy>1||vy<-1){ sx-=vx/3*ka*q; sy-=vy/3*ka*q; } }
      const xi=Math.floor(sx), yi=Math.floor(sy), ux=sx-xi, uy=sy-yi; let r1=0,g_=0,b_=0,a_=0,gl=0;
      for(let k=0;k<4;k++){ const X=xi+(k&1), Y=yi+(k>>1); if(X<0||Y<0||X>=w||Y>=h) continue; const wt=((k&1)?ux:1-ux)*((k>>1)?uy:1-uy); if(wt<.001) continue; const p=Y*w+X, i=p*4, wa=wt*D[i+3]; r1+=D[i]*wa; g_+=D[i+1]*wa; b_+=D[i+2]*wa; a_+=wa; if(GL[p]) gl+=wa; }
      if(a_<1) continue; const i=(y*W2+x)*4; od[i]=o2[i]=r1/a_; od[i+1]=o2[i+1]=g_/a_; od[i+2]=o2[i+2]=b_/a_; od[i+3]=a_; if(gl>0) o2[i+3]=gl; } }
  T3=reuse(T3,W2,h); T3.getContext('2d').putImageData(O,0,0); T4=reuse(T4,W2,h); T4.getContext('2d').putImageData(O2,0,0);
  /* put together: the game's picture is the film mirrored */
  g.save(); g.translate(fx,fy); g.scale(-out,out); g.translate(-FOOT[0],-FOOT[1]); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; const B=G.bat;
  const bat=()=>{ if(!B||!R.bat) return; const n=B.blur>.05?7:1; for(let i=0;i<n;i++){ g.save(); g.globalAlpha=n===1?1:1/(i+1); g.translate(B.hx,B.hy); g.rotate(B.ang+(n===1?0:(i/(n-1)-.5)*B.blur)); g.translate(-Math.hypot(B.hx-B.kx,B.hy-B.ky),0); if(o.hand==='R') g.scale(1,-1); g.drawImage(R.bat,0,-B.w/2,B.L,B.w); g.restore(); } g.globalAlpha=1; };
  if(B&&B.behind) bat(); g.drawImage(T3,x0,by,W2/q,h/q); if(B&&!B.behind){ bat(); g.drawImage(T4,x0,by,W2/q,h/q); } g.restore(); }

async function prep(o,user,dim){ const u=o.uni, shirt0=rgbOf(u.shirt); return { shirt:rgbOf(u.shirt), pants:rgbOf(u.pants), hat:rgbOf(u.cap), belt:u.belt===BELT?null:rgbOf(u.belt), gloves:u.gloves?rgbOf(u.gloves):null, shoes:u.shoes?rgbOf(u.shoes):null, skin:SKINS[o.skin], hair:HAIRS[o.hair], ink:rgbOf(u.ink||inkFor(shirt0)), dim, name:o.name&&user?String(user).toUpperCase().replace(/[^\x20-\x7e]/g,'').slice(0,14):'', bat:await batStrip(o.bat,dim), beard:beardArt(o,1), back:backArt(o,user), mark:await markArt(o.bat,rgbOf(u.ink||inkFor(shirt0))) }; }
function frames(o,S){ A=S; const L=A.M.fr.map((src,i)=>{ const fr=Object.assign({},src); fr.src=src; fr.i=i; fr.G=geom(fr,o); return fr; }); for(let i=0;i<L.length;i++){ const G=L[i].G; let pad=3; const b=L[i].b; for(let y=b[1];y<b[1]+b[3];y+=16){ const R=G.row(y); pad=Math.max(pad,(R.K-1)*R.r+4); } pad+=Math.max(0,G.ax)*34; G.bx0=Math.floor(b[0]-pad); G.bx1=Math.ceil(b[0]+b[2]+pad); G.x0=Math.min(G.x0,G.bx0); G.x1=Math.max(G.x1,G.bx1);
    if(G.bat){ G.bat.blur=0; const p=L[i-1]&&L[i-1].G.bat, n=L[i+1]&&L[i+1].G.bat, f=L[i].f; if(f>=56&&f<=73){ const df=(a,b)=>{ let d=b-a; while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI; return d; }; const v=[]; if(p) v.push(Math.abs(df(p.ang,G.bat.ang))); if(n) v.push(Math.abs(df(G.bat.ang,n.ang))); G.bat.blur=Math.min(.16,(v.length?Math.min(...v):0)*.3); } } } return L; }

/* One picture sheet of the whole swing: {canvas, meta:[[x,y,w,h,ox,oy]...]}. opt: {user, scale (1 = game size), dim, step(ms per slice), progress, dead()} */
async function bake(o0,opt){ opt=opt||{}; const o=norm(o0); const S0=await load(o.body); const R=await prep(o,opt.user,opt.dim||1), k=opt.scale||1, out=PX*o.h/BASE_H*k, q=out<.6?.5:1, L=frames(o,S0), MW=opt.maxW||4000; let x=0,y=0,rh=0; const cells=L.map(fr=>{ const G=fr.G, w=Math.ceil((G.x1-G.x0)*out)+2, h=Math.ceil((G.y1-G.y0)*out)+2; if(x+w>MW){ x=0; y+=rh+2; rh=0; } const c={x,y,w,h,fx:Math.round((G.x1-FOOT[0])*out)+1,fy:Math.round((FOOT[1]-G.y0)*out)+1}; x+=w+2; rh=Math.max(rh,h); return c; });
  const S=mk(MW,y+rh), g=S.getContext('2d'); let t=performance.now(); for(let i=0;i<L.length;i++){ const c=cells[i]; g.save(); g.beginPath(); g.rect(c.x,c.y,c.w,c.h); g.clip(); A=S0; paint(g,L[i],o,R,c.x+c.fx,c.y+c.fy,out,q); g.restore(); if(performance.now()-t>(opt.step||24)){ if(opt.progress) opt.progress((i+1)/L.length); await new Promise(r=>setTimeout(r,0)); if(opt.dead&&opt.dead()) return null; t=performance.now(); } }
  T1=T2=T3=T4=TB=null; return {canvas:S, meta:cells.map(c=>[c.x,c.y,c.w,c.h,-c.fx,-c.fy]), n:L.length, scale:k}; }
/* One still for the builder: draws frame f (film number) with his feet at (fx,fy) */
async function still(g,o0,f,fx,fy,k,user,flip){ const o=norm(o0), S0=await load(o.body), R=await prep(o,user,1), L=frames(o,S0), fr=L.find(q=>q.f===f)||L[0], out=PX*o.h/BASE_H*k; g.save(); if(flip){ g.translate(2*fx,0); g.scale(-1,1); } paint(g,fr,o,R,fx,fy,out,out<.45?.5:1); g.restore(); }

/* DW 2026-12-30: each hitter's own regular spot in the batter's box, set by DW: inches closer to the plate and inches back from where they all stood before. The sliders in Build My Hitter count from here. */
const SPOT={ 1:{in:3,bk:16}, 2:{in:4,bk:11}, 3:{in:3,bk:21}, 4:{in:6,bk:23}, 5:{in:5,bk:23}, 6:{in:7,bk:20} }, spotOf=b=>SPOT[+b]||SPOT[1];
/* timing of the filmed swing, by sheet frame: waiting 0..12, hands go at 39, ball met at 45 */
const TIMING={ stance:12, from:12, real:39, n:69, fps:30, sfps:12, load:200, contact:45 };
window.PureHitter={ load, bake, still, norm, DEF, LIM, SPOT, spotOf, COLORS, SKINS, HAIR_GROUPS, HAIRS, HAIR_STYLES, BEARDS, MUSCLES, PLAIN, PHOTO, BATS, TIMING, inkFor, numCol, lineCol, rgbOf, KEY:'mine' };
})();
