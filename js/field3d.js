/* field3d: the 3D park (window.mountField3D). Was inline script 33 of the v518 page. */
window.mountField3D=function(host){
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 root.innerHTML='<style>'+"\n/* Full-screen game view: the 3D park fills the page, with a small control strip on top. Night theme only, by design. */\n:root{ --bg:#05070c; --panel:rgba(10,14,22,.82); --line:rgba(255,255,255,.14); --ink:#eef3f1; --dim:#93a6a6; --hr:#ff4d5a; --foul:#ff6b5e; --play:#53b8ff; }\n@media (prefers-color-scheme: dark){ :root:not([data-theme=\"light\"]){ --bg:#05070c; } }\n:root[data-theme=\"dark\"]{ --bg:#05070c; }\nhtml,body{margin:0;height:100%;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;overflow:hidden}\n#view{position:relative;display:block;flex:1 1 0;min-height:0;width:100%}\n/* DW: all controls in a compact strip at the bottom, below the back of the batter's boxes */\n.hud{flex:0 0 auto;background:var(--bg);border-top:1px solid var(--line)}\n.card{padding:4px 8px}\n.ctl{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:center;font-size:.7rem}\n.ctl label{display:flex;align-items:center;gap:4px;color:var(--dim)}\n.ctl input[type=range]{width:70px;height:14px;margin:0;accent-color:var(--play)}\n.ctl .v{color:var(--ink);min-width:34px;font-variant-numeric:tabular-nums}\nbutton{font:inherit;font-weight:600;border-radius:8px;border:1px solid var(--line);background:#1b2433;color:var(--ink);padding:3px 8px;cursor:pointer;font-size:.7rem}\nbutton.go{background:var(--play);color:#04121c;border-color:var(--play)}\n/* DW: results small, up in the dark sky between the light towers */\n.result{position:fixed;left:50%;top:calc(7% + 16px);transform:translate(-50%,-50%) scale(.9);font-weight:900;letter-spacing:.04em;font-size:clamp(16px,2.6vw,34px);max-width:44%;line-height:1.1;text-shadow:0 4px 24px rgba(0,0,0,.8);opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;text-align:center}\n.result.show{opacity:1;transform:translate(-50%,-50%) scale(1)}\n.result small{display:block;font-size:.42em;margin-top:2px;font-weight:700;letter-spacing:.02em;color:var(--ink)}\n.stats{position:fixed;left:12px;top:8px;font-size:.75rem;text-shadow:0 1px 3px #000;color:var(--dim)}\n.stats b{color:var(--ink)}\n.loading{position:fixed;inset:0;display:grid;place-items:center;background:var(--bg);color:var(--dim)}\n.loading[hidden]{display:none}\n.ctl select{background:#182030;color:#e8edf5;border:1px solid #2c3850;border-radius:8px;padding:1px 4px;font:inherit;font-size:11px}\n.ctl input:disabled{opacity:.45}\n"+':host{display:flex;flex-direction:column;overflow:hidden;background:#000} #view{flex:1 1 0;min-height:0;width:100%;display:block}</style>'+"\n<canvas id=\"view\" aria-label=\"3D night view of the softball park\"></canvas>\n<div class=\"hud\">\n  <div class=\"card ctl\">\n    <button class=\"go\" id=\"btnRandom\" type=\"button\">Random hit</button>\n    <label>Exit velo <input id=\"ev\" type=\"range\" min=\"55\" max=\"120\" value=\"98\"><span class=\"v\" id=\"evV\">98 mph</span></label>\n    <label>Launch <input id=\"la\" type=\"range\" min=\"-5\" max=\"65\" value=\"28\"><span class=\"v\" id=\"laV\">28\u00b0</span></label>\n    <label>Direction <input id=\"sp\" type=\"range\" min=\"-55\" max=\"55\" value=\"0\"><span class=\"v\" id=\"spV\">center</span></label>\n    <label>Wind <select id=\"wMode\"><option value=\"random\">Random, shifting</option><option value=\"calm\" selected>No wind</option><option value=\"inL\">In from left</option><option value=\"inLC\">In from left center</option><option value=\"inC\">In from center</option><option value=\"inRC\">In from right center</option><option value=\"inR\">In from right</option><option value=\"rl\">Across from right to left</option><option value=\"lr\">Across from left to right</option><option value=\"outL\">Out to left</option><option value=\"outLC\">Out to left center</option><option value=\"outC\">Out to center</option><option value=\"outRC\">Out to right center</option><option value=\"outR\">Out to right</option></select></label>\n    <label><input id=\"wMph\" type=\"range\" min=\"0\" max=\"20\" value=\"20\"><span class=\"v\" id=\"wV\">20 mph</span></label>\n    <label>Camera height <input id=\"camH\" type=\"range\" min=\"5\" max=\"120\" value=\"50\"><span class=\"v\" id=\"camV\">50 ft</span></label>\n    <label>Distance back <input id=\"camB\" type=\"range\" min=\"15\" max=\"150\" value=\"74\"><span class=\"v\" id=\"camBV\">74 ft</span></label>\n    <label><input id=\"camFit\" type=\"checkbox\" checked> Fit foul poles</label>\n    <label>Lens <input id=\"camL\" type=\"range\" min=\"40\" max=\"120\" value=\"85\" disabled><span class=\"v\" id=\"camLV\">85\u00b0</span></label>\n    <label>Aim <input id=\"camA\" type=\"range\" min=\"-100\" max=\"40\" value=\"-25\"><span class=\"v\" id=\"camAV\">-25</span></label>\n    <label><input id=\"camS\" type=\"checkbox\" checked> Keep poles straight</label>\n    <button id=\"camWeaver\" type=\"button\">Weaver view</button>\n    <button id=\"camReset\" type=\"button\">Default view</button>\n    <label>Flag speed <input id=\"flagS\" type=\"range\" min=\"0.5\" max=\"8\" step=\"0.5\" value=\"5\"><span class=\"v\" id=\"flagV\">5x</span></label>\n    <button id=\"btnHit\" type=\"button\">Hit it</button>\n    <button id=\"btnCam\" type=\"button\">Camera: fixed</button>\n    <span id=\"uniWrap\"><label title=\"Batting team shirt colour\">Hitters' shirts <select class=\"uniSel\" data-k=\"batShirt\"></select></label><label title=\"Batting team pants colour\">Hitters' pants <select class=\"uniSel\" data-k=\"batPants\"></select></label><label title=\"Fielding team shirt colour\">Fielders' shirts <select class=\"uniSel\" data-k=\"fldShirt\"></select></label></span>\n    <label>Field <select id=\"selPark\"><option value=\"anaReal\">Anaheim (Real) (LF-333, LC-369, CF-406, RC-369, RF-333)</option><option value=\"ana\">Anaheim (Transformed) (LF-333, LC-369, CF-406, RC-369, RF-333)</option><option value=\"arlReal\">Arlington (Real) (LF-330, LC-380, CF-400, RC-380, RF-330)</option><option value=\"arl\">Arlington (Transformed) (LF-330, LC-380, CF-400, RC-380, RF-330)</option><option value=\"atlReal\">Atlanta (Real) (LF-325, LC-385, CF-402, RC-385, RF-325)</option><option value=\"atl\">Atlanta (Transformed) (LF-325, LC-385, CF-402, RC-385, RF-325)</option><option value=\"aubReal\">Auburn Park (Real) (LF-330, LC-365, CF-400, RC-365, RF-330)</option><option value=\"aub\">Auburn Park (Transformed) (LF-330, LC-365, CF-400, RC-365, RF-330)</option><option value=\"bakReal\">Baker Bowl (Real) (LF-341, LC-380, CF-408, RC-320, RF-280)</option><option value=\"bak\">Baker Bowl (Transformed) (LF-341, LC-380, CF-408, RC-320, RF-280)</option><option value=\"benReal\">Bennett Park (Real) (LF-295, LC-420, CF-490, RC-386, RF-440)</option><option value=\"ben\">Bennett Park (Transformed) (LF-295, LC-420, CF-490, RC-386, RF-440)</option><option value=\"cenReal\">Central Park (Real) (LF-320, LC-360, CF-390, RC-360, RF-320)</option><option value=\"cen\">Central Park (Transformed) (LF-320, LC-360, CF-390, RC-360, RF-320)</option><option value=\"cs3\">Champ Stadium (LF-335, LC-380, CF-400, RC-380, RF-324)</option><option value=\"cs4\">Champ Stadium (Real) (LF-335, LC-380, CF-400, RC-380, RF-324)</option><option value=\"llpReal\">Lasorda Legacy Park (Real) (LF-205, LC-220, CF-225, RC-220, RF-205)</option><option value=\"llp\">Lasorda Legacy Park (Transformed) (LF-205, LC-220, CF-225, RC-220, RF-205)</option><option value=\"csReal\">Champ Stadium (Real photo) (LF-335, LC-380, CF-400, RC-380, RF-324)</option><option value=\"cs2Real\">Champ Stadium (Real, worn grass) (LF-335, LC-380, CF-400, RC-380, RF-324)</option><option value=\"cs\">Champ Stadium (Transformed) (LF-335, LC-380, CF-400, RC-380, RF-324)</option><option value=\"cleReal\">Cleveland (Real) (LF-325, LC-370, CF-405, RC-375, RF-325)</option><option value=\"cle\">Cleveland (Transformed) (LF-325, LC-370, CF-405, RC-375, RF-325)</option><option value=\"coltReal\">Colt Stadium (Real) (LF-360, LC-395, CF-420, RC-395, RF-360)</option><option value=\"colt\">Colt Stadium (Transformed) (LF-360, LC-395, CF-420, RC-395, RF-360)</option><option value=\"comReal\">Comiskey Park (Real) (LF-352, LC-375, CF-415, RC-375, RF-352)</option><option value=\"com\">Comiskey Park (Transformed) (LF-352, LC-375, CF-415, RC-375, RF-352)</option><option value=\"cmsReal\">Connie Mack (Real) (LF-334, LC-387, CF-447, RC-390, RF-329)</option><option value=\"cms\">Connie Mack (Transformed) (LF-334, LC-387, CF-447, RC-390, RF-329)</option><option value=\"cro57Real\">Crosley 1957 (Real) (LF-328, LC-380, CF-387, RC-370, RF-342)</option><option value=\"cro57\">Crosley 1957 (Transformed) (LF-328, LC-380, CF-387, RC-370, RF-342)</option><option value=\"deaReal\">Deaconess (Real) (LF-300, LC-305, CF-315, RC-305, RF-300)</option><option value=\"dea2Real\">Deaconess (Real, day) (LF-300, LC-305, CF-315, RC-305, RF-300)</option><option value=\"dea\">Deaconess (Transformed) (LF-300, LC-305, CF-315, RC-305, RF-300)</option><option value=\"fen\">Fenway (Transformed) (LF-310, LC-379, CF-390, RC-380, RF-302)</option><option value=\"fen65Real\">Fenway 1965 (Real) (LF-310, LC-379, CF-390, RC-380, RF-302)</option><option value=\"grif\">Griffith Stadium 1958 (LF-405, LC-391, CF-421, RC-373, RF-320)</option><option value=\"houReal\">Houston (Real) (LF-315, LC-362, CF-409, RC-373, RF-326)</option><option value=\"hou\">Houston (Transformed) (LF-315, LC-362, CF-409, RC-373, RF-326)</option><option value=\"melDay\">Melbourne Day (LF-325, LC-365, CF-385, RC-365, RF-325)</option><option value=\"night\">Melbourne Night (LF-325, LC-365, CF-385, RC-365, RF-325)</option><option value=\"ssp\">Sandy Springs Park #3 (Built) (LF-315, LC-330, CF-355, RC-335, RF-315)</option><option value=\"ssp2Real\">Sandy Springs Park #3 (Real, day) (LF-315, LC-330, CF-355, RC-335, RF-315)</option><option value=\"ssp4\">Sandy Springs Park #3 (Built, photo ground) (LF-315, LC-330, CF-355, RC-335, RF-315)</option><option value=\"sspReal\">Sandy Springs Park #3 (Real, night) (LF-315, LC-330, CF-355, RC-335, RF-315)</option><option value=\"wvcReal\">West Valley College (Real) (LF-310, LC-365, CF-385, RC-365, RF-325)</option><option value=\"wvc\">West Valley College (Transformed) (LF-310, LC-365, CF-385, RC-365, RF-325)</option></select></label>\n    <button id=\"btnFielders\" type=\"button\">Players: on</button>\n    <button id=\"btnHide\" type=\"button\">Hide controls (H)</button>\n  </div>\n</div>\n<div class=\"result\" id=\"result\"></div>\n<div id=\"throwTo\" style=\"display:none;position:fixed;right:14px;top:12px;z-index:5;background:rgba(0,0,0,.55);color:#fff;padding:6px 10px;border-radius:8px;font:13px system-ui\"></div>\n<div class=\"stats\" id=\"stats\"></div>\n<button id=\"btnShow\" type=\"button\" style=\"position:fixed;top:10px;left:10px;z-index:9;display:none;opacity:.7\">Show controls</button>\n<div class=\"loading\" id=\"loading\">Loading the park\u2026</div>\n\n";
 window.__EMBED__=true;
 const doc={ getElementById:id=>root.getElementById(id), querySelector:q=>root.querySelector(q), querySelectorAll:q=>root.querySelectorAll(q), createElement:(...a)=>window.document.createElement(...a) };
 try{ (function(document, parent){

/* ============ Night park, rebuilt from DW's photos ============
   Ground: painted from scratch at 5 px/ft using the daytime drone photo as the layout guide (no logo), night colours.
   Fence: black from the yellow line down, no signs. Behind it: cutouts from DW's photos (RF building + RC trees,
   CF batter's eye, LC flag poles, two light towers), night-graded. Fences 325 lines / 365 gaps / 385 center. */
/* DW 2026-11-18: Field drop-down. Each park: fence distances (LF, LC, CF, RC, RF), wall height by angle, surface */
const PARKS={
  night:{ name:'Melbourne Night', LF:325, LC:365, CF:385, RC:365, RF:325, wallH:a=>15, grass:false },
  melDay:{ name:'Melbourne Day', LF:325, LC:365, CF:385, RC:365, RF:325, wallH:a=>15, grass:false, day:true },   /* DW 2026-12-15: the Melbourne park in the afternoon: blue sky, sunlit ground, lights off */
  cle:{ name:'Cleveland (Transformed)', LF:325, LC:370, CF:405, RC:375, RF:325, wallH:a=>a< -16?19:9, grass:true, skyline:true },
  cleReal:{ name:'Cleveland (Real)', LF:325, LC:370, CF:405, RC:375, RF:325, wallH:a=>a< -16?19:9, grass:true, photo:true }   /* DW 2026-11-18: the real park from his photo: stands, wall ads, buildings, its own video board */   /* DW: 19 ft wall in left (to left-center), 9 ft in center and right; bluegrass */,
  fen:{ name:'Fenway (Transformed)', LF:310, LC:379, CF:390, RC:380, RF:302, wallH:a=>a< -7.9?37:a<11.1?17:5, hardWall:a=>a< -7.9, grass:true, skyline:true, wallCol:[0.75,1.5,1.05] },   /* DW 2026-11-18: our own built Fenway: 37 ft green wall in left, 17 ft center, 5 ft right */
  fen65Real:{ name:'Fenway 1965 (Real)', LF:310, LC:379, CF:390, RC:380, RF:302, wallH:a=>a< -7.9?37:a<11.1?17:5, hardWall:a=>a< -7.9, grass:true, groundPhoto:true, dirt:[183,154,131], f65:true, signAt:{'-22.5':-12}, topHex:0x2d5747 },   /* fen65 2026-12-18 (DW): 1965 Fenway built in 3D from his night picture; its grass and dirt */
  atl:{ name:'Atlanta (Transformed)', LF:325, LC:385, CF:402, RC:385, RF:325, wallH:()=>10, grass:true, wallCol:[0.32,0.42,1.6] },   /* DW 2026-11-18: our own built park with Atlanta Stadium's 1966 distances, 10 ft navy wall */
  atlReal:{ name:'Atlanta (Real)', LF:325, LC:385, CF:402, RC:385, RF:325, wallH:()=>10, grass:true, photo:true, groundPhoto:true, dirt:[180,143,100] },   /* DW 2026-11-18: Atlanta Stadium from his 1966 night picture; the picture's infield kept its real size (DW), its bases and players taken off */
  dea:{ name:'Deaconess (Transformed)', LF:300, LC:305, CF:315, RC:305, RF:300, wallH:()=>8, grass:false },   /* DW 2026-11-19: Deaconess Sports Park, Evansville IN: turf, all-dirt infield, 8 ft fence (assumed) */
  deaReal:{ name:'Deaconess (Real)', LF:300, LC:305, CF:315, RC:305, RF:300, wallH:()=>8, grass:false, photo:true, dirt:[172,112,78] },
  dea2Real:{ name:'Deaconess (Real, day)', LF:300, LC:305, CF:315, RC:305, RF:300, wallH:()=>8, grass:false, photo:true, dirt:[172,112,78] },   /* DW 2026-12-02: his day picture */   /* DW 2026-11-19: from his broadcast picture (logos and players taken out); our own ground and batter's boxes (DW) */
  ana:{ name:'Anaheim (Transformed)', LF:333, LC:369, CF:406, RC:369, RF:333, wallH:()=>8, grass:true, wallCol:[0.3, 0.75, 0.55] },   /* DW 2026-11-19 */
  anaReal:{ name:'Anaheim (Real)', LF:333, LC:369, CF:406, RC:369, RF:333, wallH:()=>8, grass:true, wallCol:[0.3, 0.75, 0.55], photo:true, numFoot:true, groundPhoto:true, dirt:[199,131,72] },   /* DW 2026-11-19: from his picture, its own grass and dirt (players and bases taken off) */
  arl:{ name:'Arlington (Transformed)', LF:330, LC:380, CF:400, RC:380, RF:330, wallH:()=>11, grass:true, wallCol:[0.32, 0.42, 1.6] },   /* DW 2026-11-19 */
  arlReal:{ name:'Arlington (Real)', LF:330, LC:380, CF:400, RC:380, RF:330, wallH:()=>11, grass:true, wallCol:[0.32, 0.42, 1.6], photo:true, groundPhoto:true, dirt:[223,170,129] },   /* DW 2026-11-19: from his picture, its own grass and dirt (players and bases taken off) */
  aub:{ name:'Auburn Park (Transformed)', LF:330, LC:365, CF:400, RC:365, RF:330, wallH:()=>12, grass:true, wallCol:[0.6, 0.8, 0.55] },   /* DW 2026-11-19 */
  aubReal:{ name:'Auburn Park (Real)', LF:330, LC:365, CF:400, RC:365, RF:330, wallH:()=>12, grass:true, turfDef:'rsand', day:true, aub3:true, topHex:0x75664f },   /* aub 2026-12-18 (DW): Auburn Park built in 3D from his day picture (wood fence and signs, the river, the street and streetcars, houses); its grass and dirt */
  bak:{ name:'Baker Bowl (Transformed)', LF:341, LC:380, CF:408, RC:320, RF:280, wallH:a=>a<-5?12:a<14?20:60, grass:true, wallCol:[0.7, 0.95, 0.7] },   /* DW 2026-11-19 */
  bakReal:{ name:'Baker Bowl (Real)', LF:341, LC:380, CF:408, RC:320, RF:280, wallH:a=>a<-5?12:a<14?20:60, grass:true, wallCol:[0.7, 0.95, 0.7], photo:true, groundPhoto:true, dirt:[191,171,139] },   /* DW 2026-11-19: from his picture, its own grass and dirt (players and bases taken off) */
  ben:{ name:'Bennett Park (Transformed)', LF:295, LC:420, CF:490, RC:386, RF:440, wallH:a=>a<-20?14:a<20?16:8, grass:true, wallCol:[1.1, 0.8, 0.5], fieldY1:510, fieldXW:330 },   /* DW 2026-11-19 */
  benReal:{ name:'Bennett Park (Real)', LF:295, LC:420, CF:490, RC:386, RF:440, wallH:a=>a<-20?14:a<20?16:8, grass:true, wallCol:[1.1, 0.8, 0.5], fieldY1:510, fieldXW:330, photo:true, groundPhoto:true, dirt:[194,169,144] },   /* DW 2026-11-19: from his picture, its own grass and dirt (players and bases taken off) */
  cen:{ name:'Central Park (Transformed)', LF:320, LC:360, CF:390, RC:360, RF:320, wallH:a=>a>15?20:12, grass:true, wallCol:[0.9, 0.92, 0.95] },   /* DW 2026-11-19 */
  cenReal:{ name:'Central Park (Real)', LF:320, LC:360, CF:390, RC:360, RF:320, wallH:a=>a>15?20:12, grass:true, wallCol:[0.9, 0.92, 0.95], photo:true, groundPhoto:true, dirt:[174,144,113] },   /* DW 2026-11-19: from his picture, its own grass and dirt (players and bases taken off) */
  colt:{ name:'Colt Stadium (Transformed)', LF:360, LC:395, CF:420, RC:395, RF:360, wallH:()=>10, grass:true, wallCol:[0.32, 0.42, 1.6], fieldY1:510 },   /* DW 2026-11-19 */
  coltReal:{ name:'Colt Stadium (Real)', LF:360, LC:395, CF:420, RC:395, RF:360, wallH:()=>10, grass:true, fieldY1:510, groundPhoto:true, dirt:[169,117,79], ct:true, f65:false, topHex:0x23403a, poleTop:72, poleScrW:4.5, poleGlow:true },   /* colt3d 2026-12-18 (DW "Change colt stadium to 3d"): Colt Stadium built in 3D from his night picture; its grass and dirt */
  com:{ name:'Comiskey Park (Transformed)', LF:352, LC:375, CF:415, RC:375, RF:352, wallH:()=>10, grass:true, wallCol:[0.55, 1.2, 0.75] },   /* DW 2026-11-19 */
  comReal:{ name:'Comiskey Park (Real)', LF:352, LC:375, CF:415, RC:375, RF:352, wallH:()=>10, grass:true, wallCol:[0.55, 1.2, 0.75], photo:true, groundPhoto:true, dirt:[118,97,71] },   /* DW 2026-11-19: from his picture, its own grass and dirt (players and bases taken off) */
  cms:{ name:'Connie Mack (Transformed)', LF:334, LC:387, CF:447, RC:390, RF:329, wallH:a=>a<1.5?12:34, grass:true, wallCol:[0.8, 0.85, 0.88], fieldY1:510 },   /* DW 2026-11-19 */
  cmsReal:{ name:'Connie Mack (Real)', LF:334, LC:387, CF:447, RC:390, RF:329, wallH:a=>a<1.5?12:34, grass:true, signAt:{'0':4,'43':37}, noNumCover:true, wallCol:[0.8, 0.85, 0.88], fieldY1:510, photo:true, groundPhoto:true, dirt:[219,174,122] },   /* DW 2026-11-19: from his picture, its own grass and dirt (players and bases taken off) */
  cro57:{ name:'Crosley 1957 (Transformed)', LF:328, LC:380, CF:387, RC:370, RF:342, wallH:a=>a<11.6?14:6, grass:true, wallCol:[0.55, 1.2, 0.75] },   /* DW 2026-11-19 */
  cro57Real:{ name:'Crosley 1957 (Real)', LF:328, LC:380, CF:387, RC:370, RF:342, wallH:a=>a<11.6?14:6, grass:true, wallCol:[0.55, 1.2, 0.75], photo:true, groundPhoto:true, dirt:[216,164,105] },   /* DW 2026-11-19: from his picture, its own grass and dirt (players and bases taken off) */
  wvc:{ name:'West Valley College (Transformed)', LF:310, LC:365, CF:385, RC:365, RF:325, wallH:a=>a<-25.7?26:8, grass:false, wallCol:[0.16,0.24,0.62] },   /* DW 2026-11-20: turf, navy fence, tall wall in left (26 ft and 8 ft are estimates from his picture) */
  wvcReal:{ name:'West Valley College (Real)', numSame:true, LF:310, LC:365, CF:385, RC:365, RF:325, wallH:a=>a<-27.35?26:8, grass:false, noNumCover:true, photo:true, groundPhoto:true, dirt:[92,71,73] },   /* DW 2026-11-20: from his aerial picture: its own turf, wall and trees */
  hou:{ name:'Houston (Transformed)', LF:315, LC:362, CF:409, RC:373, RF:326, wallH:a=>a<-22?19:a<-11?22:a<20?10:7, hardWall:a=>a<-11, grass:true, wallCol:[0.5,1.1,0.8], dome:true },   /* DW 2026-11-20: our own built park with the Houston MLB park's distances and wall heights */
  grif:{ name:'Griffith Stadium 1958', LF:405, LC:391, CF:421, RC:373, RF:320, fr:a=>grFr(a), noWarp:true, wallH:a=>a< -6.5?12:a<6?31:30, hardWall:()=>true, grass:true, fieldY1:510, turfDef:'grif', day:true, grf:true, poleEach:true, poleTop:60, nums:[[-42,405],[-22.5,391],[0.8,408],[42,320]], numLow:true },   /* grif 2026-12-19 (DW "Make a 3d field of this"): Griffith Stadium 1958 in 3D from Gary Grigsby's painting; DW's fence numbers, painted at the foot of the wall */
  swe:{ name:'Softball World (Euless)', LF:300, LC:305, CF:310, RC:305, RF:300, wallH:()=>9, grass:true, infTurf:true, wallCol:[0.42,0.78,0.66], turfDef:'swe', day:true, swe:true, noFile:true },
  swe2:{ name:'Softball World (Euless, night)', LF:300, LC:305, CF:310, RC:305, RF:300, wallH:()=>9, grass:true, infTurf:true, wallCol:[0.42,0.78,0.66], turfDef:'swe', swe:true, noFile:true },   /* swe 2026-12-20 (DW "make a night version also"): the same park at night, lights on */   /* swe 2026-12-20 (DW): Softball World, Euless TX: turf infield, grass outfield, built in 3D from his pictures */
  fod:{ name:'Dreams', LF:335, LC:380, CF:400, RC:380, RF:335, wallH:()=>8, grass:true, wallCol:[0.3,0.72,0.42], turfDef:'fod', turfPatDef:'diamond', day:true, fod:true, noFile:true, boardLC:true, vbBack:16, poleHex:0xf2d21b, poleTop:60, topHex:0x1f3d2a },   /* fod 2026-12-21 (DW "Make real 3d hitable stuff out of Field of Dreams just call it Dreams"): the Dyersville MLB park, real fences, the corn and everything out there hittable */
  houReal:{ name:'Houston (Real)', LF:315, LC:362, CF:409, RC:373, RF:326, wallH:a=>a<-22?19:a<-11.6?22:a<20?10:7, hardWall:a=>a<-11.6, grass:true, turfDef:'hou', hou3:true, dome:true },   /* hou3 2026-12-19 (DW "Houston real field lets make it 3d"): Daikin Park built in 3D from his picture; its grass colour, mowing stripes and dirt */
  tor:{ name:'Toronto', LF:328, LC:368, CF:400, RC:359, RF:328, fr:a=>torFr(a), wallH:a=>torWallH(a), hardWall:()=>false, grass:true, turfDef:'tor', tor3:true, noFile:true, topHex:0xf4f4f4, dome:true },
  tok:{ name:'Tokyo Dome', LF:328, LC:361, CF:400, RC:361, RF:328, fr:a=>tokFr(a), wallH:()=>13, hardWall:()=>false, grass:true, turfDef:'tok', tor3:true, tok:true, noFile:true, topHex:0x0a1a12, dome:true },   /* tok3 2026-12-21 (DW "Tokyo Dome real 3d field"): real fences 100 m / 110 m / 122 m, 4 m green wall, turf with dirt pits, our boards, roof closed */   /* tor3 2026-12-20 (DW): the Toronto dome (real 2023 fences: 328-368-381-400-372-359-328), our own signs, our video board with box scores, roof closed */
  mai:{ name:'Maimonides Park', LF:315, LC:368, CF:412, RC:372, RF:325, fr:a=>maiFr(a), wallH:a=>maiWallH(a), hardWall:()=>false, grass:false, turfDef:'mai', day:true, mai:true, noFile:true, topHex:0x1d5246, homeDirt:[200,154,106] },   /* mai 2026-12-21 (DW "make real 3d"): Maimonides Park, Coney Island, Brooklyn (315-412-325), turf, built in 3D from his picture */
  lv:{ name:'Las Vegas', LF:274, LC:303, CF:308, RC:297, RF:256, wallH:a=>a<-15.5?25:9, hardWall:()=>false, grass:false, turfDef:'lv', day:true, lv:true, noFile:true, topHex:0xf2c418, poleEach:true, poleTop:42 },   /* lv 2026-12-21 (DW "Make 3d real field of this artificial turf field called Las Vegas ... make a day and night. Fences are Fenway (Men's Main Field) 274-303-308-297-256"): built in 3D from his pictures */
  lv2:{ name:'Las Vegas (night)', LF:274, LC:303, CF:308, RC:297, RF:256, wallH:a=>a<-15.5?25:9, hardWall:()=>false, grass:false, turfDef:'lv', lv:true, noFile:true, topHex:0xf2c418, poleEach:true, poleTop:42 },   /* lv 2026-12-21: the same field at night, lights on */
  cin:{ name:'Mid America Ballyard', LF:300, LC:305, CF:320, RC:305, RF:300, fr:a=>cinFr(a), noWarp:true, wallH:()=>7, hardWall:()=>false, grass:true, infTurf:true, turfDef:'cin', day:true, cin:true, noFile:true, poleTop:40, topHex:0x23282a, sky:[[0,[66,128,214]],[.3,[104,170,248]],[.42,[118,184,255]],[.5,[146,205,252]],[1,[150,165,170]]] },   /* cin 2026-12-22 (DW "Make real 3d Cincy field with these beautiful real trees"): the Mid-America Ballyard field in Cincinnati from his picture: turf infield, grass outfield, his own trees */
  cin2:{ name:'Mid America Ballyard (night)', LF:300, LC:305, CF:320, RC:305, RF:300, fr:a=>cinFr(a), noWarp:true, wallH:()=>7, hardWall:()=>false, grass:true, infTurf:true, turfDef:'cin', cin:true, noFile:true, poleTop:40, topHex:0x23282a },   /* DW 2026-12-22 "Make a night version also" */
  pif2:{ name:'PIF (night)', LF:327, LC:344, CF:360, RC:344, RF:336, fr:a=>pifFr(a), noWarp:true, wallH:()=>6, hardWall:()=>false, grass:true, turfDef:'pif', pif:true, noFile:true, poleEach:true, poleTop:36, topHex:0xa9b0b5 },   /* pif 2026-12-22 (DW "Lets do The Pif Field. Night version. Default ball Pro-M for now."): the Classique Pif field in Sherbrooke, Quebec, in real 3D from his pictures */
  polo:{ name:'Polo Grounds', LF:279, LC:450, CF:483, RC:449, RF:258, fr:a=>poloFr(a), noWarp:true, wallH:a=>poloWallH(a), hardWall:()=>true, grass:true, fieldY1:510, groundPhoto:true, dirt:[206,113,25], polo3:true, poleEach:true, poleTop:85, topHex:0xf2c418, nums:[[-26,450],[0,483],[25,449]] },   /* polo3 2026-12-21 (DW): the Polo Grounds from his night picture: its stands, center field building, grass and dirt; real fences 279-450-483-449-258; tall foul poles */
  cs:{ name:'Champ Stadium (Transformed)', LF:335, LC:380, CF:400, RC:380, RF:324, wallH:a=>a< -22.9?8:10, grass:true, wallCol:[0.22,0.8,0.75] },   /* DW 2026-11-22: ESPN Wide World of Sports Champions Stadium, our own built park: grass, teal wall, 8 ft (measured against a player at the wall in his left-field photo) */
  csReal:{ name:'Champ Stadium (Real photo)', LF:335, LC:380, CF:400, RC:380, RF:324, wallH:a=>a< -22.9?8:10, noNumCover:true, grass:true, photo:true, groundPhoto:true, dirt:[182,118,78] },   /* DW 2026-11-22 (grass and clay recoloured from his game-day photos): walls, scoreboards, lights and pennants from his night panorama; grass and dirt from his drone photo (USSSA sign, logos, players and bases taken off; softball pitching circle at 50 ft like his photos) */
  cs3:{ name:'Champ Stadium', LF:335, LC:380, CF:400, RC:380, RF:324, wallH:a=>a< -22.9?8:10, grass:true, groundPhoto:true, dirt:[182,118,78], champ:true, wallCol:[1.5,3.6,4.0], topHex:0x285a63 },   /* DW 2026-11-22: Champions with the fence and everything behind it built in 3D (champ.js) */
  cs4:{ name:'Champ Stadium (Real)', LF:335, LC:380, CF:400, RC:380, RF:324, wallH:a=>a< -22.9?8:10, grass:true, groundPhoto:true, dirt:[232,180,148], champ:true, wallCol:[1.5,3.6,4.0], topHex:0x285a63 },   /* DW 2026-11-22: Champions with the fence and everything behind it built in 3D (champ.js) */   /* DW 2026-12-02: Built + the real grass and dirt */
  cs2Real:{ name:'Champ Stadium (Real, worn grass)', LF:335, LC:380, CF:400, RC:380, RF:324, wallH:a=>a< -22.9?8:10, noNumCover:true, grass:true, photo:true, groundPhoto:true, dirt:[232,179,155] },   /* DW 2026-11-22: the first Champions build kept as its own park: drone-photo grass toned to his night panorama */
  ssp:{ name:'Sandy Springs Park #3 (Built)', LF:315, LC:330, CF:355, RC:335, RF:315, wallH:()=>14, grass:true, groundPhoto:true, dirt:[166,124,96], ssp:true },   /* DW 2026-11-23: Smoky Mountain Classic field, built from his photos: 10 ft black chain link with the yellow top, ground traced from his aerial */
  sspReal:{ name:'Sandy Springs Park #3 (Real, night)', LF:315, LC:330, CF:355, RC:335, RF:315, wallH:()=>14, grass:true, photo:true, groundPhoto:true, noNumCover:true, sspNum:true, dirt:[166,124,96] },   /* DW 2026-11-23: his night broadcast picture behind the fence */
  ssp2Real:{ name:'Sandy Springs Park #3 (Real, day)', LF:315, LC:330, CF:355, RC:335, RF:315, wallH:()=>14, grass:true, photo:true, groundPhoto:true, noNumCover:true, sspNum:true, dirt:[166,124,96] },   /* DW 2026-11-23: his day broadcast picture */
  ssp4:{ name:'Sandy Springs Park #3 (Built, photo ground)', LF:315, LC:330, CF:355, RC:335, RF:315, wallH:()=>14, grass:true, groundPhoto:true, dirt:[166,124,96], ssp:true, sspPhotoGround:true },   /* DW 2026-11-23: the Built park on the dirt and grass of his broadcast picture */
  llp:{ name:'Lasorda Legacy Park (Transformed)', LF:205, LC:220, CF:225, RC:220, RF:205, wallH:()=>6, grass:false, dirt:[150,70,58], wallCol:[1.25,1.35,1.6], llp:true },   /* DW 2026-11-25: Steel Sports, Yaphank NY; turf; 6 ft charcoal fence with yellow top (height judged from players at the wall in his picture); his picture's background */
  llpReal:{ name:'Lasorda Legacy Park (Real)', LF:205, LC:220, CF:225, RC:220, RF:205, wallH:()=>6, grass:false, dirt:[150,70,58], photo:true },   /* DW 2026-11-25: his sunset HiCast picture behind the fence */
};
/* gvl 2026-12-17: a built stadium (DW's builder) turned into a park; used for the player's own stadium and for built-in ones like Greenville Park */
function builtPark(c){
  if(!c || !Array.isArray(c.d) || c.d.length<3 || !Array.isArray(c.h)) c={name:'My stadium', d:[325,334,343,352,360,366,371,375,380,385,380,375,371,366,360,352,343,334,325], h:Array(19).fill(15), wall:'#141414', top:'#f5c518'};
  const n=c.d.length, D=c.d.map(v=>Math.max(200,Math.min(410,+v||325))), H=c.d.map((_,i)=>Math.max(2,Math.min(60,+c.h[i]||15)));
  const fr=a=>{ const u=(Math.max(-45,Math.min(45,a))+45)/90*n-0.5, i=Math.floor(u), f=u-i; if(i<0) return D[0]; if(i>=n-1) return D[n-1]; return D[i]*(1-f)+D[i+1]*f; };
  const hex=h=>{ const m=/^#?([0-9a-f]{6})$/i.exec(h||''); return m?parseInt(m[1],16):null; }, rgb=v=>[(v>>16)&255,(v>>8)&255,v&255], wv=hex(c.wall), tv=hex(c.top);
  return { name:String(c.name||'My stadium').slice(0,40), LF:Math.round(fr(-45)), LC:Math.round(fr(-22.5)), CF:Math.round(fr(0)), RC:Math.round(fr(22.5)), RF:Math.round(fr(45)),
    wallH:a=>H[Math.max(0,Math.min(n-1,Math.floor((Math.max(-45,Math.min(44.999,a))+45)/90*n)))], grass:false, fr, custom:true, wallRGB:wv!=null?rgb(wv):null, topHex:tv, boardLC:c.board==='lc', eyeHex:hex(c.eye), turfDef:c.turf||null, turfPatDef:c.pat||null, dirtDef:c.dirt||null }; }
(()=>{ let c=null; try{ const all=JSON.parse(localStorage.getItem('sbStadiums')||'{}'); c=window.__STADIUM||all[localStorage.getItem('sbStadium')||'']||null; }catch(e){}   /* stprev 2026-12-17: the builder's hover preview passes the stadium it is drawing */
  PARKS.custom=builtPark(c); })();
/* gvl 2026-12-17 (DW): Greenville Park, built in DW's field builder, now a field for everyone */
PARKS.gvl=builtPark({"name":"Greenville Park","d":[335,345,355,365,375,385,395,400,400,400,400,400,395,385,375,365,355,345,335],"h":[25,25,25,15,15,15,15,15,15,15,15,15,15,15,15,15,25,25,25],"wall":"#37bb25","top":"#eeff00","turf":"solid","board":"lc","eye":"#245a11"});
   /* DW 2026-12-17: board side + batter's eye colour from the builder */
/* osc 2026-12-18 (DW): Osceola County Stadium (Kissimmee FL), 330-390-410-390-330 (DW's numbers). Grass and dirt colours measured from his 3rd photo (natural grass, orange clay infield); DW 12-18: dark green fence about 9 ft with a yellow top, 75 ft bases, 50 ft rubber. Video board in right center, dark green batter's eye (his photos 1 and 4) */
PARKS.osc=builtPark({"name":"Osceola County Stadium","d":[330,349,362,374,389,393,397,402,406,410,406,402,397,393,389,374,362,349,330],"h":Array(19).fill(9),"wall":"#24a03c","top":"#f5c518","turf":"osc","board":"rc","eye":"#1e3a2a"}); PARKS.osc.numCol='#f5c518';   /* DW 12-18: yellow distance numbers */
/* tsmash 2026-12-19 (DW): Target Smash fields: a short fence (300 down the lines, 320 to center) with big targets behind it. Just for fun */
PARKS.tgt=Object.assign(builtPark({"name":"Target Smash","d":[270,271,273,275,278,281,284,287,289,290,289,287,284,281,278,275,273,271,270],"h":Array(19).fill(6),"wall":"#141414","top":"#f5c518","turf":"solid","board":"rc","eye":"#141414"}),{tgt:true});
PARKS.tgtk=Object.assign(builtPark({"name":"Target Smash (Kids)","d":[300,301,302,303,304,306,307,308,309,310,309,308,307,306,304,303,302,301,300],"h":Array(19).fill(6),"wall":"#1e6fe0","top":"#ffd400","turf":"kelly","pat":"checker","board":"rc","eye":"#1e6fe0"}),{tgt:true, tgKids:true});
const PARK_ID=(()=>{ let id=window.__PARK; try{ id=id||new URLSearchParams(location.search).get('park')||localStorage.getItem('sbPark'); }catch(e){} return PARKS[id]?id:'night'; })();
const PARK=PARKS[PARK_ID]; window.__parkId=PARK_ID;
/* parkedit 2026-12-18 (DW): Transformed fields can take a turf/dirt look, a video board side and a flag spot.
   PARK_EDITS = the published settings everyone gets; DW's own saved tries (localStorage sbParkEdit) and the editor's live preview (window.__PARKEDIT) go on top. */
const PARK_EDITS={   /* fields DW edited for everyone (Edit a field > Copy settings) */
  ana:{turf:"std",pat:"bands",board:"lc",flagA:17,flagR:40},   /* DW 2026-12-18 */
  arl:{turf:"rbrown",pat:"wave",board:"rc",flagA:-17,flagR:40},   /* DW 2026-12-18 */
  cle:{turf:"std",pat:"wave",dirt:"clay",board:"rc",flagA:-17,flagR:40},   /* DW 2026-12-18 */
  wvc:{turf:"olive",pat:"bands",board:"rc",flagA:-17,flagR:40},   /* DW 2026-12-18 */
  hou:{turf:"lime",pat:"cross",dirt:"clay",board:"rc",flagA:-17,flagR:40},   /* DW 2026-12-19 */
}; window.__PARK_EDITS=PARK_EDITS;
const PARK_KIND=p=>!p?'full':(p.champ||p.ssp||p.sspPhotoGround||p.sspNum)?'none':(p.photo||p.hou3||p.f65||p.ct||p.aub3||p.grf||p.swe||p.tor3||p.fod||p.mai||p.polo3||p.lv||p.cin||p.pif)?'ground':p.llp?'groundflag':'full';   /* peall 2026-12-19: what Edit a field can change on each field (fields built from their own pictures keep their fence, board and eye) */
window.__PARK_KINDS=Object.fromEntries(Object.keys(PARKS).map(k=>[k,PARK_KIND(PARKS[k])]));   /* pecol 2026-12-19: the editor starts from what everyone already has */
let PARK_EDIT=(()=>{ let e=PARK_EDITS[PARK_ID]||null; try{ const m=JSON.parse(localStorage.getItem('sbParkEdit')||'{}'); if(m[PARK_ID]) e=Object.assign({},e,m[PARK_ID]); }catch(_){} if(window.__PARKEDIT) e=Object.assign({},e,window.__PARKEDIT); return e; })();
if(PARK_EDIT && PARK_ID!=='custom'){   /* peall 2026-12-19 (DW): every field can be edited, not only the Transformed ones */ const KD=PARK_KIND(PARK); if(KD==='none') PARK_EDIT=null; else if(KD!=='full'){ PARK_EDIT=Object.assign({},PARK_EDIT); for(const k of ['board','wall','top','eye']) delete PARK_EDIT[k]; if(KD!=='groundflag'){ delete PARK_EDIT.flagA; delete PARK_EDIT.flagR; } }
  if(PARK_EDIT){ if(PARK_EDIT.board) PARK.boardLC=PARK_EDIT.board==='lc'; if(PARK_EDIT.flagA!=null && isFinite(PARK_EDIT.flagA)) PARK.flagA=Math.max(-44,Math.min(44,+PARK_EDIT.flagA)); if(PARK_EDIT.flagR!=null && isFinite(PARK_EDIT.flagR)) PARK.flagR=Math.max(10,Math.min(120,+PARK_EDIT.flagR)); if(PARK_EDIT.turf) PARK.turfEdit=String(PARK_EDIT.turf); if(PARK_EDIT.pat) PARK.turfPatEdit=String(PARK_EDIT.pat); if(PARK_EDIT.dirt) PARK.dirtEdit=String(PARK_EDIT.dirt); const hx=v=>{ const m=/^#?([0-9a-f]{6})$/i.exec(v||''); return m?parseInt(m[1],16):null; }, wv=hx(PARK_EDIT.wall), tv=hx(PARK_EDIT.top), ev=hx(PARK_EDIT.eye);   /* pecol 2026-12-19 (DW): fence, fence topper and batter's eye colours */
  if(wv!=null) PARK.wallRGB=[(wv>>16)&255,(wv>>8)&255,wv&255]; if(tv!=null) PARK.topHex=tv; if(ev!=null) PARK.eyeHex=ev; } }
/* DW 2026-11-19: each park's pictures live in parks/<id>.js (loaded when the page opens) so the game file stays small */
const PKD=()=>(window.__PK&&window.__PK[PARK_ID])||{};
const TEX = { get photo(){ return PKD().photo||__MEDIA["field3d_33_0"]; }, get field(){ return PKD().field||__MEDIA["field3d_33_1"]; }, get fieldHi(){ return PKD().fieldHi||__MEDIA["field3d_33_2"]; }, home:__MEDIA["field3d_33_3"], stripR:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==', stripL:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==', tower:__MEDIA["field3d_33_4"] };
function loadParkFile(){
  window.__loadJS=window.__loadJS||function(path,ok,bad,n){ n=n||0; const d=window.document, sc=d.createElement('script'); sc.src=(window.__PARKS_BASE||'')+path+(n?('?r='+n+'_'+Date.now()):''); sc.onload=ok; sc.onerror=()=>{ sc.remove(); if(n<2){ setTimeout(()=>window.__loadJS(path,ok,bad,n+1), n?2000:800); } else bad(); }; d.head.appendChild(sc); };   /* DW 2026-11-23: retry before giving up */
  if(PARK_ID==='night' || PARK_ID==='melDay' || (PARKS[PARK_ID]&&(PARKS[PARK_ID].custom||PARKS[PARK_ID].noFile)) || PKD().field) return Promise.resolve();   /* swe: __loadJS is set up first, for the tree pictures */
  return new Promise(res=>{ const pp=window.__PH?window.__PH('parks/'+PARK_ID+'.js'):'parks/'+PARK_ID+'.js'; window.__loadJS(pp+(pp.indexOf('phone/')===0?window.__AV(pp):'?v=337'),   /* phonever: smaller park pictures on phones */ ()=>res(), ()=>{ console.error('park pictures missing: parks/'+PARK_ID+'.js'); res(); }); }); }
const FIELD_X0=-(PARK.fieldXW||300), FIELD_X1=PARK.fieldXW||300, FIELD_Y0=-60, FIELD_Y1=PARK.fieldY1||420;   // texture covers these feet (x right, y toward center field)
const EYE_Y=PARK.CF+10, EYE_HALF_W=PARK_ID.startsWith('dea')?60:/^tgt/.test(PARK_ID)?40:70,   /* DW 2026-11-19: Deaconess eye 10 ft shorter on each side */ EYE_H=48;   // batter's eye: 10 ft behind the 385 ft fence (DW)
const FENCE_LINE=PARK.LF, FENCE_H=15;
const POLE_D=s=>PARK.poleEach?(s<0?PARK.LF:PARK.RF):FENCE_LINE;   /* grif 2026-12-19 (DW): Griffith's right field pole stands at 320, not at the left field's 405 */   /* FENCE_H: the night park's wall, also the panel texture's height; fenceH(a) is the real wall at angle a */
const fenceH = a => PARK.wallH(a);   // DW: 325 down the lines, 365 to the gaps, 385 to center
const fenceR = a => { if(PARK.fr) return PARK.fr(a); const x=Math.min(45,Math.abs(a)), G=a<0?PARK.LC:PARK.RC, L=a<0?PARK.LF:PARK.RF; return x<=22.5 ? PARK.CF-(PARK.CF-G)*x/22.5 : G-(G-L)*(x-22.5)/22.5; }; window.__fenceR=fenceR;   // DW: even steps 325 -> 365 -> 385
const WALLS = {"left": [[-245.36605307173198, 214.25335469952387], [-228.93941861647525, 195.32465009545322], [-212.51278416121852, 176.39594549138258], [-196.08614970596182, 157.4672408873119], [-179.65951525070508, 138.53853628324126], [-163.23288079544838, 119.6098316791706], [-146.80624634019165, 100.68112707509995], [-130.37961188493495, 81.75242247102929], [-113.95297742967821, 62.82371786695864], [-97.5263429744215, 43.895013262887986], [-81.09970851916479, 24.96630865881733], [-64.67307406390808, 6.037604054746673], [-48.24643960865136, -12.891100549323983], [-31.819805153394636, -31.819805153394636]], "back": [[-31.81980515339464, -31.819805153394636], [-25.810939635797066, -36.86184199300464], [-19.017821778331477, -40.783850416649244], [-11.646857029613447, -43.46666218300807], [-3.922008423644619, -44.82876141412855], [3.9220084236446073, -44.82876141412855], [11.646857029613436, -43.466662183008076], [19.017821778331466, -40.78385041664925], [25.810939635797077, -36.86184199300463], [31.819805153394636, -31.819805153394647]], "right": [[31.819805153394636, -31.819805153394636], [48.24643960865136, -12.891100549323983], [64.67307406390808, 6.037604054746673], [81.09970851916479, 24.96630865881733], [97.5263429744215, 43.895013262887986], [113.95297742967821, 62.82371786695864], [130.37961188493495, 81.75242247102929], [146.80624634019165, 100.68112707509995], [163.23288079544838, 119.6098316791706], [179.65951525070508, 138.53853628324126], [196.08614970596182, 157.4672408873119], [212.51278416121852, 176.39594549138258], [228.93941861647525, 195.32465009545322], [245.36605307173198, 214.25335469952387]]};                                          // low black walls along the foul sides and behind home (feet)
const W = (x,y,h=0)=>new THREE.Vector3(x,h,-y);                  // feet -> three.js (x right, up, -z toward center)
const FT = 0.3048, MPH = 0.44704;

const canvas=document.getElementById('view');
const LITE=(()=>{ try{ const q=new URL(location.href).searchParams.get('lite'); if(q!=null) return q==='1'; const p=window.parent&&window.parent!==window?new URL(window.parent.location.href).searchParams.get('lite'):null; if(p!=null) return p==='1'; return localStorage.getItem('sbLite')==='1'; }catch(e){ try{ return localStorage.getItem('sbLite')==='1'; }catch(_){ return false; } } })();   /* DW 2026-11-19: smooth mode (measuring on his PC): no flag cloth, no extra draw-buffer copy, no anti-aliasing, 1x pixels */
window.__LITE=LITE;
const REPLAY3D=(()=>{ try{ return localStorage.getItem('sbReplay')==='1'; }catch(e){ return false; } })();   /* DW 2026-11-19 (stutter): the draw buffer is only kept when replay recording is on */
const PX_BUDGET=1920*1080*1.05; function capPR(pr){ const w=canvas.clientWidth||window.innerWidth, h=canvas.clientHeight||window.innerHeight; return Math.min(pr, Math.sqrt(PX_BUDGET/Math.max(1,w*h))); }   /* never more than about a 1920x1080 picture */
const renderer=new THREE.WebGLRenderer({canvas,antialias:!LITE,preserveDrawingBuffer:!LITE&&REPLAY3D,powerPreference:'high-performance'}); window.__fieldCanvas=renderer.domElement;   /* the sandbox records it for replays */
renderer.setPixelRatio(LITE?1:Math.min(window.__EMBED__?1.5:2,window.devicePixelRatio||1)); try{ if(((matchMedia('(pointer:coarse)').matches && (Math.min(screen.width,screen.height)<=600 || !matchMedia('(any-pointer:fine)').matches)) || /iP(hone|od|ad)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints>1))) renderer.setPixelRatio(1); }catch(_){}   /* phone: 1x keeps memory down */
{ try{ const gl=renderer.getContext(), x=gl.getExtension('WEBGL_debug_renderer_info'), rs=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):''; if(/swiftshader|llvmpipe|basic render|software|warp/i.test(rs)) renderer.setPixelRatio(1); }catch(e){} } if(window.__XLITE) renderer.setPixelRatio(0.6);   /* xlite 2026-12-18: Extra Light draws the 3D park at 0.6x */   // DW (smoothness): no graphics card in use, so draw fewer pixels   // inside the sandbox: 1.5x is sharp enough and keeps the flight smooth
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene=new THREE.Scene();
scene.background=new THREE.Color(PARK.day?0xa9c8e8:0x000000);
scene.fog=new THREE.Fog(PARK.day?0xc9dbea:0x000000, PARK.day?900:700, PARK.day?2400:1600);   /* melDay: light haze, not black */
const camera=new THREE.PerspectiveCamera(55,1,2,4000);

const PHONE=(()=>{ try{ return ((matchMedia('(pointer:coarse)').matches && (Math.min(screen.width,screen.height)<=600 || !matchMedia('(any-pointer:fine)').matches)) || /iP(hone|od|ad)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints>1)); }catch(_){ return false; } })(); window.__phone=PHONE;
/* phonemem 2026-12-12: iPhone tab was killed for memory while loading. On phones every 3D texture is capped at 2048 px, and a big photo
   handed to a texture is swapped for a 2048 px copy so the full-size photo can be let go. Computers are unchanged. */
if(PHONE){ try{ const C=renderer.capabilities; C.maxTextureSize=Math.min(C.maxTextureSize||2048,2048); }catch(e){}
  try{ const P=THREE.Texture.prototype, d=Object.getOwnPropertyDescriptor(P,'needsUpdate'); if(d&&d.set&&!P.__pm){ P.__pm=1; Object.defineProperty(P,'needsUpdate',{configurable:true, get:d.get, set(v){ try{ const im=this.image; if(v&&im&&(im instanceof HTMLImageElement)&&im.complete&&Math.max(im.naturalWidth||0,im.naturalHeight||0)>2048) this.image=shrinkImg(im,2048); }catch(e){} d.set.call(this,v); }}); } }catch(e){} }
/* DW 2026-11-18: on a phone the big park pictures are shrunk to 2048 px so turning it sideways doesn't run it out of memory */
function shrinkImg(img,max){ const k=Math.min(1,max/Math.max(img.width,img.height)); if(k>=1) return img; const c=document.createElement('canvas'); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(img,0,0,c.width,c.height); return c; }
function loadTex(src){ return new Promise(res=>{ new THREE.TextureLoader().load(src,t=>{ if(PHONE&&t.image) t.image=shrinkImg(t.image,2048); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=renderer.capabilities.getMaxAnisotropy(); t.needsUpdate=true; res(t); }); }); }

/* ============ Realism pass (DW 2026-11-16): turf, dirt, fence, batter's eye, flag, light towers, sky ============ */
const R_ = {};
function rHash(x,y,s){ let h=(x*374761393+y*668265263+s*1442695041)|0; h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; }
function rNoise(x,y,s){ const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
  const a=rHash(xi,yi,s), b=rHash(xi+1,yi,s), c=rHash(xi,yi+1,s), d=rHash(xi+1,yi+1,s); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; }
function rFbm(x,y,s,o=4){ let f=0,a=0.5,t=0; for(let i=0;i<o;i++){ f+=a*rNoise(x,y,s+i*17); t+=a; x*=2.03; y*=2.03; a*=0.5; } return f/t; }
// tileable value noise (period p cells)
function rNoiseT(x,y,s,p){ const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);   /* speed 2026-12-14: same math, no closure per call (was 2 s of Hit Now load) */
  const x0=((xi%p)+p)%p, x1=(((xi+1)%p)+p)%p, y0=((yi%p)+p)%p, y1=(((yi+1)%p)+p)%p;
  const a=rHash(x0,y0,s), b=rHash(x1,y0,s), c=rHash(x0,y1,s), d=rHash(x1,y1,s); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; }
function rFbmT(x,y,s,p,o=4){ let f=0,a=0.5,t=0; for(let i=0;i<o;i++){ f+=a*rNoiseT(x,y,s+i*17,p); t+=a; x*=2; y*=2; p*=2; a*=0.5; } return f/t; }
/* speed 2026-12-14: rFbmT for a whole row of pixels at once, bit for bit the same numbers as rFbmT(x/dx, y/dy, s, p, o).
   The column parts are worked out once and each lattice hash once per row, instead of 4 hashes per pixel per octave. */
function rFbmRow(w,dx,dy,s,p0,o){ const XI=[], U=[], N=[];
  for(let k=0;k<o;k++){ XI.push(new Int32Array(w)); U.push(new Float64Array(w)); }
  for(let x=0;x<w;x++){ let xx=x/dx; for(let k=0;k<o;k++){ const xi=Math.floor(xx), xf=xx-xi; XI[k][x]=xi; U[k][x]=xf*xf*(3-2*xf); xx*=2; } }
  for(let k=0;k<o;k++) N.push(XI[k][w-1]+2);
  const A=N.map(n=>new Float64Array(n)), B=N.map(n=>new Float64Array(n)), V=new Float64Array(o), out=new Float64Array(w);
  return function(y){ let yy=y/dy, p=p0; for(let k=0;k<o;k++){ const yi=Math.floor(yy), yf=yy-yi, m=q=>((q%p)+p)%p, y0=m(yi), y1=m(yi+1), sk=s+k*17, a=A[k], b=B[k];
      for(let q=0;q<N[k];q++){ const xq=m(q); a[q]=rHash(xq,y0,sk); b[q]=rHash(xq,y1,sk); } V[k]=yf*yf*(3-2*yf); yy*=2; p*=2; }
    for(let x=0;x<w;x++){ let f=0,am=0.5,t=0; for(let k=0;k<o;k++){ const i0=XI[k][x], u=U[k][x], v=V[k], a=A[k], b=B[k], qa=a[i0], qb=a[i0+1], qc=b[i0], qd=b[i0+1];
        f+=am*(qa+(qb-qa)*u+(qc-qa)*v+(qa-qb-qc+qd)*u*v); t+=am; am*=0.5; } out[x]=f/t; }
    return out; }; }
function rCanvas(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function rTex(c,{srgb=true,rep=true}={}){ const t=new THREE.CanvasTexture(c); if(srgb) t.colorSpace=THREE.SRGBColorSpace; if(rep){ t.wrapS=t.wrapT=THREE.RepeatWrapping; }
  t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
// normal map from a height array (w*h floats), wraps at the edges when tile=true
function rNormal(H,w,h,str,tile=true){ const c=rCanvas(w,h), g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data;
  const at=(x,y)=>{ if(tile){ x=(x+w)%w; y=(y+h)%h; } else { x=Math.max(0,Math.min(w-1,x)); y=Math.max(0,Math.min(h-1,y)); } return H[y*w+x]; };
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const dx=(at(x+1,y)-at(x-1,y))*str, dy=(at(x,y+1)-at(x,y-1))*str, l=Math.hypot(dx,dy,1), i=(y*w+x)*4;
    d[i]=(-dx/l*0.5+0.5)*255; d[i+1]=(dy/l*0.5+0.5)*255; d[i+2]=(1/l*0.5+0.5)*255; d[i+3]=255; }
  g.putImageData(im,0,0); return rTex(c,{srgb:false,rep:tile}); }

/* ---- turf + dirt: fine fibre / crumb rubber / clay grain, mottling, turf sheen at low angles, light pools ---- */
function realGroundTextures(){
  if(R_.det) return;
  // fine detail, tiles every 3 ft: R = turf fibres + black rubber crumb, G = clay grain + pebbles, B = cleat scuffs
  const N=512, c=rCanvas(N,N), g=c.getContext('2d'), im=g.createImageData(N,N), d=im.data, A=new Float32Array(N*N), B=new Float32Array(N*N), C=new Float32Array(N*N);
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const k=y*N+x; A[k]=0.5+(rFbmT(x/6,y/6,3,N/6,3)-0.5)*0.5; B[k]=0.5+(rFbmT(x/3,y/3,9,N/3,3)-0.5)*0.7+(rFbmT(x/40,y/40,5,N/40,3)-0.5)*0.35; C[k]=0.5; }
  const rnd=mulberry(77), put=(Arr,x,y,v,a)=>{ x=((x|0)+N)%N; y=((y|0)+N)%N; const k=y*N+x; Arr[k]+= (v-Arr[k])*a; };
  for(let n=0;n<38000;n++){ // fibre blades: short strokes, mostly leaning the same way (the turf's grain)
    let x=rnd()*N, y=rnd()*N; const ang=-1.2+rnd()*0.9+ (rnd()<0.2?rnd()*3:0), L=4+rnd()*9, v=rnd()<0.5?0.15+rnd()*0.25:0.7+rnd()*0.3;
    for(let s=0;s<L;s++){ put(A,x,y,v*(0.6+0.4*s/L),0.55); x+=Math.cos(ang); y+=Math.sin(ang); } }
  for(let n=0;n<9000;n++){ const x=rnd()*N, y=rnd()*N, r=rnd()<0.8?1:2; for(let a=-r;a<=r;a++) for(let b=-r;b<=r;b++) if(a*a+b*b<=r*r) put(A,x+a,y+b,0.05,0.85); }   // crumb rubber
  for(let n=0;n<7000;n++){ const x=rnd()*N, y=rnd()*N, r=rnd()<0.85?1:rnd()<0.8?2:3, v=rnd()<0.55?0.15+rnd()*0.2:0.75+rnd()*0.25;            // clay grains + pebbles
    for(let a=-r;a<=r;a++) for(let b=-r;b<=r;b++) if(a*a+b*b<=r*r+0.5) put(B,x+a,y+b,v,0.75); }
  for(let n=0;n<26;n++){ let x=rnd()*N, y=rnd()*N; const ang=rnd()*6.28, L=30+rnd()*70;              // cleat drags in the dirt
    for(let s=0;s<L;s++){ for(let w=-3;w<=3;w++) put(C,x+Math.sin(ang)*w,y-Math.cos(ang)*w,0.5-0.35*(1-Math.abs(w)/3.5),0.5); x+=Math.cos(ang); y+=Math.sin(ang); } }
  for(let k=0;k<N*N;k++){ d[k*4]=A[k]*255; d[k*4+1]=Math.max(0,Math.min(1,B[k]))*255; d[k*4+2]=C[k]*255; d[k*4+3]=255; }
  g.putImageData(im,0,0); R_.det=rTex(c,{srgb:false});
  // big soft mottling (worn / newer patches), tiles every 120 ft
  const M=256, c2=rCanvas(M,M), g2=c2.getContext('2d'), im2=g2.createImageData(M,M), d2=im2.data;
  for(let y=0;y<M;y++) for(let x=0;x<M;x++){ const v=rFbmT(x/16,y/16,41,M/16,5), w=rFbmT(x/6,y/6,53,M/6,3), i=(y*M+x)*4; d2[i]=v*255; d2[i+1]=w*255; d2[i+2]=128; d2[i+3]=255; }
  g2.putImageData(im2,0,0); R_.big=rTex(c2,{srgb:false});
}
function realGround(mat,premul){   /* aubglow 2026-12-19: premul = the map was uploaded premultiplied; divide it back out here */
  realGroundTextures();
  mat.onBeforeCompile=sh=>{
    sh.uniforms.tDet={value:R_.det}; sh.uniforms.tBig={value:R_.big}; if(PARK.cin){ sh.uniforms.tCg={value:R_.tg}; sh.uniforms.tCr={value:R_.tr}; }
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP; uniform sampler2D tDet; uniform sampler2D tBig;'+(PARK.cin?' uniform sampler2D tCg; uniform sampler2D tCr;':''))
     .replace('#include <opaque_fragment>',`
      { vec2 p=vec2(vWP.x,-vWP.z); vec3 col=outgoingLight;${premul?` { float pa=max(diffuseColor.a,0.02); vec3 sc=clamp(col,0.0,1.0); sc=mix(sc*12.92,1.055*pow(sc,vec3(1.0/2.4))-0.055,step(0.0031308,sc))/pa; col=mix(sc/12.92,pow((sc+0.055)/1.055,vec3(2.4)),step(0.04045,sc)); }`:''}
        float dist=length(cameraPosition-vWP), near=1.0-smoothstep(60.0,420.0,dist);
        vec4 d1=texture2D(tDet,p/3.0), d2=texture2D(tDet,mat2(0.8,-0.6,0.6,0.8)*p/7.7+0.37);
        vec4 bg=texture2D(tBig,p/120.0), bg2=texture2D(tBig,p/23.0+0.5);
        float lum=dot(col,vec3(0.3,0.59,0.11));
        float grass=smoothstep(0.0,0.05,col.g-max(col.r,col.b));
        float dirt=smoothstep(0.02,0.08,col.r-col.g)*(1.0-grass);${PARK.cin?' float redT=dirt; grass=max(grass,dirt); dirt=0.0;':''}
        float chalk=smoothstep(0.55,0.8,lum);
        // turf: fibre + rubber crumb, slight colour drift, wear patches
        float fib=mix(d1.r,d2.r,0.35); float tf=1.0+(fib-0.5)*0.55*mix(0.45,1.0,near);
        vec3 turf=col*tf*(0.93+0.14*bg.r)*(0.96+0.08*bg2.g);
        turf=mix(turf, turf*vec3(1.05,1.0,0.86), (bg.g-0.5)*0.6);        // a few tired, yellower patches
${PARK.cin?`        { vec3 tc=mix(texture2D(tCg,p/42.667).rgb,texture2D(tCr,p/42.667).rgb,redT); tc=1.0+(tc-0.5)*0.6667; turf=col*pow(max(tc,0.0),vec3(2.4))*(1.0+(fib-0.5)*0.22*near); }   // cinturf: the real fibres from the picture`:''}
        // sheen: turf goes lighter and greyer looking across it toward the lights
        vec3 V=normalize(cameraPosition-vWP); float graze=pow(1.0-clamp(V.y,0.0,1.0),5.0);
        turf=mix(turf, vec3(dot(turf,vec3(0.33)))*1.25+vec3(0.01,0.02,0.02), graze*${PARK.grass?'0.14':'0.32'});${PARK.grass?`
        // Cleveland: Kentucky bluegrass, a deeper blue-green, mowed in a checkerboard in the outfield
        ${PARK.cin?'':'turf*=vec3(0.92,1.03,1.0);'}
        if(${(PARK.cin||PARK.pif)?'false':'true'}){ float of=smoothstep(150.0,175.0,p.y+abs(p.x)*0.35); float cb=sign(sin(p.y*3.14159/15.0+0.4)); turf*=1.0+0.055*cb*of; }`:''}
        // clay: grain, pebbles, cleat marks, damp darker spots
        vec4 c1=texture2D(tDet,p/7.0+0.21), c2=texture2D(tDet,mat2(0.6,0.8,-0.8,0.6)*p/2.6); float gr=mix(c1.g,c2.g,0.4); float cl=(1.0+(gr-0.5)*0.75*mix(0.45,1.0,near))*(1.0+(c1.b-0.5)*0.6)*(0.92+0.16*bg2.r);
        vec3 clay=col*cl; clay=mix(clay, clay*vec3(0.82,0.8,0.82), smoothstep(0.55,0.75,bg.r)*0.5);
        vec3 o=mix(col, turf, grass); o=mix(o, clay, dirt);
        o=mix(o, col*(1.0+(gr-0.5)*0.3), chalk*(1.0-grass));
        // light pools from the towers: brightest in the infield, falling off toward the corners and the fence
        float r=length(p-vec2(0.0,150.0)); float pool=0.86+0.2*exp(-r*r/(260.0*260.0)) + 0.06*exp(-pow(length(p-vec2(0.0,40.0)),2.0)/(90.0*90.0));
        outgoingLight=o*${PARK.day?'1.22*vec3(1.03,1.0,0.95)':'pool'}; }
      #include <opaque_fragment>`);
  };
  if(premul) mat.customProgramCacheKey=()=>'realGroundPremul';   /* aubglow: its own shader, not the straight one */
  mat.needsUpdate=true; return mat;
}

/* ---- environment for metal (poles, flag pole): a dark sky with the light banks as bright spots ---- */
function realEnv(){
  if(R_.env) return R_.env;
  const es=new THREE.Scene();
  const c=rCanvas(8,256), g=c.getContext('2d'), gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#05070c'); gr.addColorStop(.45,'#141b28'); gr.addColorStop(.5,'#2a3140'); gr.addColorStop(.52,'#1a2a1c'); gr.addColorStop(1,'#0c140d');
  g.fillStyle=gr; g.fillRect(0,0,8,256); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
  es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16), new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide})));
  for(const [x,y,z] of [[-20,22,-30],[20,22,-30],[-25,24,30],[25,24,30],[0,35,0]]){ const m=new THREE.Mesh(new THREE.SphereGeometry(3,12,8), new THREE.MeshBasicMaterial({color:new THREE.Color(6,5.6,5)})); m.position.set(x,y,z); es.add(m); }
  const pm=new THREE.PMREMGenerator(renderer); R_.env=pm.fromScene(es,0.02).texture; pm.dispose(); return R_.env;
}

/* ---- outfield fence: padded vinyl panels (6 ft), seams, ball scuffs, warning-track dust at the bottom ---- */
function realFenceMat(){
  if(R_.fence) return R_.fence;
  const PW=256, NP=4, w=PW*NP, h=640, Hh=new Float32Array(w*h), c=rCanvas(w,h), g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data, rnd=mulberry(5);
  const marks=[]; for(let n=0;n<34;n++) marks.push([rnd()*w, 80+rnd()*480, 6+rnd()*16, 0.05+rnd()*0.09]);
  const gW=rFbmRow(w,22,60,7,w/22,3), gD=rFbmRow(w,9,5,11,w/9,2);   /* speed 2026-12-14: same numbers, a row at a time; ball marks checked only on rows they reach */
  for(let y=0;y<h;y++){ const rW=gW(y).slice(), rD=(y/h-0.86>0)?gD(y):null, mk=marks.filter(([mx,my,mr])=>Math.abs((y-my)*1.2)<mr); for(let x=0;x<w;x++){ const u=(x%PW)/PW, v=y/h;
    const eu=Math.min(u,1-u)/0.08, ev=Math.min(v,1-v)/0.03, pill=(1-Math.pow(1-Math.min(1,eu),2))*(1-Math.pow(1-Math.min(1,ev),2));
    const wr=rW[x], fine=rHash(x,y,3);
    Hh[y*w+x]=pill*1.0+(wr-0.5)*0.25+(fine-0.5)*0.03;
    let L=13+ (wr-0.5)*8 + pill*11 + (fine-0.5)*3;
    for(const [mx,my,mr,ma] of mk){ const q=Math.hypot(x-mx,(y-my)*1.2)/mr; if(q<1) L+=ma*120*(1-q*q)*(0.6+0.4*fine); }   // ball marks
    let r=L, gg=L+1, b=L+3;
    const dust=Math.pow(Math.max(0,(v-0.86)/0.14),1.6)*(0.55+0.45*(rD?rD[x]:0)); r+=dust*70; gg+=dust*38; b+=dust*20;   // red dust kicked up from the track
    const seam=Math.min(u,1-u)*PW; if(seam<3){ r*=0.3; gg*=0.3; b*=0.3; } else if(seam<5){ r*=0.65; gg*=0.65; b*=0.65; }
    const i=(y*w+x)*4; d[i]=r; d[i+1]=gg; d[i+2]=b; d[i+3]=255; } }
  g.putImageData(im,0,0);
  const map=rTex(c), nrm=rNormal(Hh,w,h,14);
  R_.fence=new THREE.MeshPhongMaterial({map, normalMap:nrm, normalScale:new THREE.Vector2(1,1), shininess:38, specular:0x2c2c2c, side:THREE.DoubleSide});
  if(WALL_LOOK){ R_.fence.color.setRGB(...WALL_LOOK.map(v=>v*1.7)); const m=Math.max(...WALL_LOOK); if(m>1) R_.fence.emissive.setRGB(...WALL_LOOK.map(v=>v/m*0.055)); } else if(PARK.grass||PARK.wallCol){ R_.fence.color.setRGB(...(PARK.wallCol||[0.55,1.25,0.8])); R_.fence.emissive.setHex(PARK.grass?0x04140b:0x02040c); }   /* Cleveland: dark green padded wall */
  R_.fence.userData.panelFt=8*NP; /* DW: 8 ft panels */ return R_.fence;
}
function ribbonUV(pts, h0, h1, mat, uFt){   // pts in feet, UVs in feet along the wall / height
  const pos=[], uv=[], idx=[]; let s=0;
  for(let i=0;i<pts.length;i++){ const [x,y]=pts[i]; if(i) s+=Math.hypot(x-pts[i-1][0],y-pts[i-1][1]);
    pos.push(x,h0,-y, x,h1,-y); uv.push(s/uFt,0, s/uFt,(h1-h0)>=FENCE_H-6.5?1:(h1-h0)/FENCE_H); if(i<pts.length-1){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g,mat); }

/* ---- Cleveland (Real): DW's photo of the park, cut along the base of the outfield wall and wrapped pole to pole just behind the fence line.
   Bottom band = the wall itself (19 ft in left, 9 ft elsewhere, with its ads); above it the stands, scoreboard, light towers and the city ---- */
const CLE_PHOTO_=()=>PKD().json||{W:2000,top:100,cut:[0],wt:[0]};
/* DW 2026-11-19: the Real parks show the true distances, painted right onto the picture's own wall (a patch of the wall's colour hides the picture's number, ours goes on top, same lettering as our parks) */
/* DW 2026-12-15: where the wall meets the warning track in the photo (first rows below the wall top that turn tan/brighter) */
function wallFootAt(g,X,y0,y1,sx){ try{ const w=Math.max(6,Math.round(40*sx)), x0=Math.max(0,Math.round(X-w/2)), t=Math.round(y0+(y1-y0)*0.15), n=Math.round(y1)-t; if(n<6) return null;
  const d=g.getImageData(x0,t,w,n).data, row=[]; for(let r=0;r<n;r++){ let R=0,G=0,B=0; for(let c=0;c<w;c++){ const i=(r*w+c)*4; R+=d[i]; G+=d[i+1]; B+=d[i+2]; } row.push([R/w,G/w,B/w]); }
  const L=v=>0.3*v[0]+0.59*v[1]+0.11*v[2], base=row.slice(0,Math.max(2,Math.round(n*0.25))).map(L).sort((a,b)=>a-b), wl=base[base.length>>1];
  for(let r=2;r<n-1;r++){ const a=row[r], b=row[r+1]; if(L(a)>wl+18 && L(b)>wl+18 && a[0]>a[1]+4 && b[0]>b[1]+4) return t+r; } return null; }catch(e){ return null; } }
/* DW 2026-12-15: the real top of the wall in the photo: from the marked top, go up while the rows stay as dark as the wall */
function wallTopAt(g,X,yT,yF,sx){ try{ const w=Math.max(6,Math.round(40*sx)), x0=Math.max(0,Math.round(X-w/2)), up=Math.round(Math.max(8,(yF-yT)*1.5)), t=Math.max(0,Math.round(yT-up)), n=Math.round(yF)-t; if(n<6) return null;
  const d=g.getImageData(x0,t,w,n).data, Lr=[]; for(let r=0;r<n;r++){ let s=0; for(let c=0;c<w;c++){ const i=(r*w+c)*4; s+=0.3*d[i]+0.59*d[i+1]+0.11*d[i+2]; } Lr.push(s/w); }
  const r0=Math.round(yT)-t, rf=Math.round(yF)-t, body=Lr.slice(r0,Math.max(r0+2,rf-1)).sort((a,b)=>a-b), wl=body[body.length>>1]; let r=r0;
  while(r>1 && Lr[r-1]<wl+10) r--; return t+r; }catch(e){ return null; } }
function paintWallNumbers(tex,P,LX,RX){
  const im=tex.image; if(!im || !im.width) return; const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0);
  const sx=c.width/P.W, sy=c.height/P.top;
  const ca=(arr,x)=>{ if(typeof arr==='number') return arr; const i=x/10, i0=Math.max(0,Math.min(arr.length-1,Math.floor(i))), i1=Math.min(arr.length-1,i0+1), f=i-i0; return arr[i0]*(1-f)+arr[i1]*f; };
  for(const [a0,d] of [[-43,PARK.LF],[-22.5,PARK.LC],[0,PARK.CF],[22.5,PARK.RC],[43,PARK.RF]]){
    if(PARK.numOnly && !PARK.numOnly.includes(a0)) continue;   /* DW 2026-12-15: the photo already shows these distances */
    const a=(PARK.signAt&&PARK.signAt[a0]!=null)?PARK.signAt[a0]:a0, x=LX+(a+45)*(RX-LX)/90;
    let cy=ca(P.cut,x), wy=P.wt!=null?ca(P.wt,x):cy-30;
    if(PARK.numFoot){ const f=wallFootAt(g,x*sx,wy*sy,cy*sy,sx); if(f) cy=f/sy; const tp=wallTopAt(g,x*sx,wy*sy,cy*sy,sx); if(tp!=null && tp<wy*sy) wy=tp/sy; }   /* DW 2026-12-15: the cut line runs along the grass, below the warning track; put the number on the wall itself, above its real foot */
    let bh=(cy-wy)*sy; if(bh<4) continue;
    if(PARK.numSame){ const all=[-43,-22.5,0,22.5,43].map(q=>{ const qa=(PARK.signAt&&PARK.signAt[q]!=null)?PARK.signAt[q]:q, qx=LX+(qa+45)*(RX-LX)/90, qc=ca(P.cut,qx); return (qc-(P.wt!=null?ca(P.wt,qx):qc-30))*sy; }).sort((p,q)=>p-q), med=all[2];
      if(bh>med*1.2){ wy=cy-med/sy; bh=med; } }   /* DW 2026-12-15: a sign on a taller stretch of wall (West Valley's left field) is the same size as the others, at the same height off the ground */
    const ph=Math.min(bh*0.8, 60*sx), pw=ph*2.4, X=x*sx, Y=(wy*sy+cy*sy)/2;
    const x0=Math.max(0,Math.round(X-pw/2)), y0=Math.max(0,Math.round(Y-ph/2)), w=Math.round(pw), h=Math.round(ph);
    if(PARK.sspNum){ sspPaintSign(g,X,Y-(cy-wy)*sy*0.12,bh,String(d)); continue; }
    // cover the picture's own number with a copy of the same wall from just beside it (keeps the wall's real shading, top edge and track)
    const ty0=Math.max(0,Math.round(wy*sy-0.2*bh)), th=Math.round(cy*sy-ty0-2);   // from a bit above the wall top (some pictures paint the number high) down to just above the wall's foot
    const varAt=(xx)=>{ try{ const dd=g.getImageData(xx,ty0,w,th).data; let m=0,q=0,n=dd.length/4; for(let i=0;i<dd.length;i+=4){ const L=dd[i]+dd[i+1]+dd[i+2]; m+=L; q+=L*L; } m/=n; return q/n-m*m; }catch(e){ return 1e12; } };
    const cands=[x0-w-6, x0+w+6, x0-2*w-12, x0+2*w+12].filter(xx=>xx>=0 && xx+w<=c.width);
    const meanAt=(xx,ww)=>{ try{ const dd=g.getImageData(Math.max(0,xx),ty0,ww,th).data; const m=[0,0,0]; for(let i=0;i<dd.length;i+=4){ m[0]+=dd[i]; m[1]+=dd[i+1]; m[2]+=dd[i+2]; } const n=dd.length/4; return m.map(v=>v/n); }catch(e){ return null; } };
    const sl=meanAt(x0-10,6), sr=meanAt(x0+w+4,6), ring=sl&&sr?sl.map((v,i)=>(v+sr[i])/2):(sl||sr);
    const score=xx=>{ let e=varAt(xx); if(ring){ const m=meanAt(xx,w); if(m) e+=60*m.reduce((t,v,i)=>t+(v-ring[i])**2,0); } return e; };   // DW 2026-11-19: the copy must match the wall around the number (a dark scoreboard copied onto a grey wall looked like a sign standing on the field)
    if(PARK.numFoot){ try{   /* DW 2026-12-15: hide the photo's own number by blending the wall in from both sides, following the wall's slope (no copied box) */
        const W2=Math.round(w*3.6), X0=Math.max(3,Math.round(X-W2/2)), xa=X0-3, xb=Math.min(c.width-3,X0+W2);
        const side=xx=>{ const px=xx/sx, t=(P.wt!=null?ca(P.wt,px):ca(P.cut,px)-30)*sy, f0=ca(P.cut,px)*sy, f=wallFootAt(g,xx+1.5,t,f0,sx)||f0, t2=Math.min(t,wallTopAt(g,xx+1.5,t,f,sx)??t); return [t2-1, f-2]; };
        const [tL,bL]=side(xa), [tR,bR]=side(xb), yT=Math.max(0,Math.floor(Math.min(tL,tR))), yB=Math.ceil(Math.max(bL,bR)), hh=yB-yT;
        if(hh>2 && bL-tL>2 && bR-tR>2){ const L=g.getImageData(xa,yT,3,hh).data, R=g.getImageData(xb,yT,3,hh).data, o=g.getImageData(X0,yT,W2,hh);
          const at=(D,y,k)=>{ const r=Math.max(0,Math.min(hh-1,Math.round(y-yT))); return (D[r*12+k]+D[r*12+4+k]+D[r*12+8+k])/3; };
          for(let q=0;q<W2;q++){ const f=q/(W2-1), t=tL+(tR-tL)*f, bb=bL+(bL===bR?0:(bR-bL)*f);
            for(let y=Math.ceil(t);y<bb;y++){ const r=y-yT; if(r<0||r>=hh) continue; const u=(y-t)/(bb-t), yl=tL+u*(bL-tL), yr=tR+u*(bR-tR), i=(r*W2+q)*4;
              for(let k=0;k<3;k++) o.data[i+k]=at(L,yl,k)*(1-f)+at(R,yr,k)*f; } }
          g.putImageData(o,X0,yT); } }catch(e){} }
    else if(cands.length && !PARK.noNumCover){ const best=cands.map(xx=>[score(xx),xx]).sort((p,q)=>p[0]-q[0])[0][1]; const dy=PARK.numFoot?0:Math.round((ca(P.cut,(best+w/2)/sx)-cy)*sy);   /* line up the wall's foot at the source with ours */
      if(ty0+dy>=0) g.drawImage(c,best,ty0+dy,w,th,x0,ty0,w,th); }
    const mid=(()=>{ try{ return g.getImageData(x0,Math.round(Y-h*0.3),w,Math.max(1,Math.round(h*0.6))).data; }catch(e){ return null; } })(); if(!mid) continue;
    const md=k=>{ const v=[]; for(let i=k;i<mid.length;i+=4) v.push(mid[i]); v.sort((p,q)=>p-q); return v[v.length>>1]; }, bg=[md(0),md(1),md(2)];
    const lum=(0.3*bg[0]+0.59*bg[1]+0.11*bg[2])/255;
    g.save(); g.translate(X,Y); g.scale(0.8,1.15); g.fillStyle=lum>0.5?'#24262a':'#dcd9cf'; g.font=`bold ${Math.round(Math.min(h*0.62,bh*0.5))}px "Arial Narrow", Arial, Helvetica, sans-serif`; g.textAlign='center'; g.textBaseline='alphabetic';
    const t=String(d), mt=g.measureText(t), asc=mt.actualBoundingBoxAscent||h*0.45, dsc=mt.actualBoundingBoxDescent||0; g.fillText(t,0,(asc-dsc)/2); g.restore(); }
  tex.image=c; tex.needsUpdate=true;
  if(P.board){ window.__LB={tex,c,g,P,sx,sy}; try{ if(P.vb && !VB.card && VB.cardData!==undefined) drawBoardCard(VB.cardData); lbDraw(window.__LBD||null); }catch(e){ console.warn('live board',e); } } else window.__LB=null; }
/* DW 2026-11-22: the Champions scoreboard works: our score in orange lights on the real board */
const LBF={"0":[14,17,19,21,25,17,14],"1":[4,12,4,4,4,4,14],"2":[14,17,1,2,4,8,31],"3":[30,1,1,14,1,1,30],"4":[2,6,10,18,31,2,2],"5":[31,16,30,1,1,17,14],"6":[6,8,16,30,17,17,14],"7":[31,1,2,4,8,8,8],"8":[14,17,17,14,17,17,14],"9":[14,17,17,15,1,2,12],"A":[14,17,17,31,17,17,17],"B":[30,17,17,30,17,17,30],"C":[14,17,16,16,16,17,14],"D":[28,18,17,17,17,18,28],"E":[31,16,16,30,16,16,31],"F":[31,16,16,30,16,16,16],"G":[14,17,16,23,17,17,15],"H":[17,17,17,31,17,17,17],"I":[14,4,4,4,4,4,14],"J":[7,2,2,2,2,18,12],"K":[17,18,20,24,20,18,17],"L":[16,16,16,16,16,16,31],"M":[17,27,21,21,17,17,17],"N":[17,17,25,21,19,17,17],"O":[14,17,17,17,17,17,14],"P":[30,17,17,30,16,16,16],"Q":[14,17,17,17,21,18,13],"R":[30,17,17,30,20,18,17],"S":[15,16,16,14,1,1,30],"T":[31,4,4,4,4,4,4],"U":[17,17,17,17,17,17,14],"V":[17,17,17,17,17,10,4],"W":[17,17,17,21,21,21,10],"X":[17,17,10,4,10,17,17],"Y":[17,17,10,4,4,4,4],"Z":[31,1,2,4,8,16,31],".":[0,0,0,0,0,12,12],"-":[0,0,0,31,0,0,0],"'":[4,4,8,0,0,0,0],"&":[12,18,20,8,21,18,13]};
function lbPutQ(g,src,Q){ const [A,B,C,D]=Q, sw=src.width, sh=src.height, N=12;   /* a slanted screen: draw it in strips so all 4 corners land */
  for(let i=0;i<N;i++){ const t0=i/N, t1=(i+1)/N, lerp=(P,R,t)=>[P[0]+(R[0]-P[0])*t,P[1]+(R[1]-P[1])*t];
    const a=lerp(A,D,t0), b=lerp(B,C,t0), d=lerp(A,D,t1); g.save(); g.beginPath(); const e=lerp(B,C,t1); g.moveTo(a[0],a[1]-0.5); g.lineTo(b[0],b[1]-0.5); g.lineTo(e[0],e[1]+0.5); g.lineTo(d[0],d[1]+0.5); g.closePath(); g.clip();
    g.setTransform((b[0]-a[0])/sw,(b[1]-a[1])/sw,(d[0]-a[0])/(sh/N),(d[1]-a[1])/(sh/N),a[0],a[1]); g.drawImage(src,0,sh*t0,sw,sh/N+1,0,0,sw,sh/N+1); g.restore(); } }
/* DW 2026-11-22: the scoreboard's own lettering: 5 x 7 orange light dots, like the real Champions board */
function lbLedW(t,h){ const p=h/7; return Math.max(0,t.length*6-1)*p; }
function lbLed(q,t,x,y,h,al){ const p=h/7, w=lbLedW(t,h); let x0=al==='left'?x:al==='right'?x-w:x-w/2; const y0=y-h/2, r=p*0.43;
  q.save(); q.beginPath();
  for(const ch of t){ const G=LBF[ch]; if(G) for(let row=0;row<7;row++) for(let col=0;col<5;col++) if(G[row]&(16>>col)){ const cx=x0+(col+0.5)*p, cy=y0+(row+0.5)*p; q.moveTo(cx+r,cy); q.arc(cx,cy,r,0,Math.PI*2); }
    x0+=6*p; }
  q.shadowColor='rgba(255,120,10,0.9)'; q.shadowBlur=p*1.6; q.fillStyle='#ff9a26'; q.fill(); q.shadowBlur=0; q.fillStyle='rgba(255,214,150,0.85)';
  q.save(); q.clip(); q.globalCompositeOperation='lighter'; q.fillStyle='rgba(255,190,110,0.35)'; q.fillRect(x-w-h,y0,w*2+h*2,h); q.restore(); q.restore(); }
function lbPanel(d){   /* the board's light panel as a picture: 582 x 182 photo units, drawn 2x */
  const PW=1164, PH=364, k=PW/582, pc=document.createElement('canvas'); pc.width=PW; pc.height=PH; const q=pc.getContext('2d');
  q.fillStyle='#0b0a0a'; q.fillRect(0,0,PW,PH);
  q.fillStyle='rgba(70,40,20,0.22)'; for(let y=6;y<PH;y+=7) for(let x=4;x<PW;x+=7) q.fillRect(x,y,2,2);   /* unlit bulbs */
  const lab=(t,x,y,sz)=>{ q.fillStyle='#e9ecef'; q.font=`700 ${sz*k}px "Arial Narrow", Arial, sans-serif`; q.textAlign='center'; q.textBaseline='middle'; q.fillText(t,x*k,y*k); };
  const led=(t,x,y,sz,al)=>{ if(t==null||t==='') return; lbLed(q,String(t).toUpperCase(),x*k,y*k,sz*k,al||'center'); };
  if(d && d.dby){ const b=d.dby;   /* DW 2026-11-24: the derby on the Champions board */
    lab('HOME RUN DERBY',150,13,14); lab(b.L,508,13,14); lab(b.lab||'PITCHES LEFT',150,88,13);
    const nm=String(b.n||'').toUpperCase().slice(0,16), wN=lbLedW(nm,26*k), fit=Math.min(1,((b.L==='PTS'?380:440)*k)/Math.max(1,wN)); q.save(); q.translate(14*k,48*k); q.scale(fit,1); led(nm,0,0,26,'left'); q.restore();
    led(String(b.pts|0),508,50,40); if(b.L==='PTS'){ lab('HR',440,13,14); led(String(b.hr|0),440,50,40); } if(!b.over) led(b.tot?b.left+' OF '+b.tot:String(b.left),360,88,26);
    lab('EXIT MPH',90,122,13); lab('LAUNCH',250,122,13); lab('LONGEST',420,122,13);
    if(b.ev) led(b.ev,90,152,30); if(b.la!=='' && b.la!=null) led(String(b.la),250,152,30); if(b.long) led(b.long,420,152,30);
    q.fillStyle='rgba(255,255,255,0.75)'; q.fillRect(0,0,PW,2*k); q.fillRect(0,PH-2*k,PW,2*k); q.fillRect(0,0,2*k,PH); q.fillRect(PW-2*k,0,2*k,PH); return pc; }
  const IX=[0,1,2,3,4,5,6,7,8,9].map(i=>183+i*25.4);
  IX.forEach((x,i)=>lab(String(i+1),x,13,13)); lab('R',461,13,14); lab('H',508,13,14); lab('E',553,13,14);
  lab('AVERAGE',69,118,13); lab('AT BAT',187,118,13); lab('BALL',264,118,13); lab('STRIKE',347,118,13); lab('OUT',421,118,13); lab('MPH',515,118,13);
  q.fillStyle='rgba(255,255,255,0.75)'; q.fillRect(0,0,PW,2*k); q.fillRect(0,PH-2*k,PW,2*k); q.fillRect(0,0,2*k,PH); q.fillRect(PW-2*k,0,2*k,PH);
  if(d){ (d.ls||[]).slice(0,2).forEach((t,r)=>{ const y=40+r*40; const nm=String(t.name||'').toUpperCase().slice(0,9), wN=lbLedW(nm,24*k), fit=Math.min(1,(150*k)/Math.max(1,wN)); q.save(); q.translate(14*k,y*k); q.scale(fit,1); led(nm,0,0,24,'left'); q.restore();
      (t.inn||[]).slice(0,10).forEach((v,i)=>{ if(v!=null){ const sv=String(v); if(sv.length>1){ q.save(); q.translate(IX[i]*k,0); q.scale(0.5,1); led(sv,0,y,24); q.restore(); } else led(sv,IX[i],y,26); } });
      const rhe=(v,x)=>{ const sv=String(v|0); led(sv,x,y,sv.length>1?24:28); }; rhe(t.r,461); rhe((d.hits||[])[r],508); rhe((d.err||[])[r],553); });
    led(d.b|0,264,148,34); led(d.s|0,347,148,34); led(d.o|0,421,148,34); if(d.mph) led(d.mph,515,148,30); if(d.avg) led(d.avg,69,148,26); if(d.ab) led(d.ab,187,148,30); }
  return pc; }
function lbPut(g,pc,Q){ const [A,B,,D]=Q; g.save(); g.setTransform((B[0]-A[0])/pc.width,(B[1]-A[1])/pc.width,(D[0]-A[0])/pc.height,(D[1]-A[1])/pc.height,A[0],A[1]); g.drawImage(pc,0,0); g.restore(); }   /* TL, TR, BL: a slanted rectangle is close enough at this size */
function lbDraw(d){ const L=window.__LB; if(!L) return; const {c,g,P,sx,sy}=L, Q=P.board.map(p=>[p[0]*sx,p[1]*sy]);
  const V=P.vb?P.vb.map(p=>[p[0]*sx,p[1]*sy]):null;
  if(!L.base){ const QQ=V?Q.concat(V):Q, xs=QQ.map(p=>p[0]), ys=QQ.map(p=>p[1]); L.bx=Math.floor(Math.min(...xs))-2; L.by=Math.floor(Math.min(...ys))-2; L.bw=Math.ceil(Math.max(...xs))-L.bx+4; L.bh=Math.ceil(Math.max(...ys))-L.by+4; L.base=g.getImageData(L.bx,L.by,L.bw,L.bh); }
  g.putImageData(L.base,L.bx,L.by); lbPut(g,lbPanel(d),Q); const cc=window.__LBcardN&&window.__LBcard; if(V&&cc) lbPutQ(g,cc,V); L.tex.needsUpdate=true; }

/* DW 2026-11-22: the Champions video board shows the batter card, like our own parks' boards */
function lbCardCanvas(){ const L=window.__LB; if(!L||!L.P.vb) return null; if(!window.__LBcard){ const c=document.createElement('canvas'); c.width=1600; c.height=1067; window.__LBcard=c; } return window.__LBcard; }
function lbSet(d){ window.__LBD=d; try{ if(typeof GRB!=='undefined' && GRB.cv) grScoreDraw(d); }catch(e){} try{ if(typeof FOD!=='undefined' && FOD.cv) fodScoreDraw(d); }catch(e){} try{ if(window.__SSB) sspBoardDraw(d); }catch(e){} try{ lbDraw(d); }catch(e){} try{ const B=window.__CHB; if(B){ B.canvas.getContext('2d').drawImage(lbPanel(d),0,0); B.tex.needsUpdate=true; } }catch(e){} }
function lbWorld(x,y,P){ const LX=P.LX||235, RX=P.RX||1740, a=-45+(x-LX)*90/(RX-LX), ac=Math.max(-45,Math.min(45,a));
  const r=Math.abs(a)<=45 ? fenceR(a)+0.6 : fenceR(ac)+0.6+(Math.abs(a)-45)*3, th=a*Math.PI/180;
  const ca=arr=>{ if(typeof arr==='number') return arr; const i=x/10, i0=Math.max(0,Math.min(arr.length-1,Math.floor(i))), i1=Math.min(arr.length-1,i0+1), f=i-i0; return arr[i0]*(1-f)+arr[i1]*f; };
  const cy=ca(P.cut), fh=fenceH(ac), wy=P.wt?ca(P.wt):cy-fh/0.18, h=y>=wy? fh*(cy-y)/Math.max(1e-3,cy-wy) : fh+(wy-y)*(P.iso?r*Math.PI/2/(RX-LX):(P.pxft||0.3));
  return new THREE.Vector3(r*Math.sin(th),h,-r*Math.cos(th)); }
async function realPhotoBackdrop(){
  const tex=await loadTex(TEX.photo), P=CLE_PHOTO_(), LX=P.LX||235, RX=P.RX||1740, N=240, pos=[], uv=[], idx=[];
  try{ paintWallNumbers(tex,P,LX,RX); }catch(e){ console.warn('wall numbers',e); }
  const cutAt=(x,arr=P.cut)=>{ const i=x/10, i0=Math.max(0,Math.min(arr.length-1,Math.floor(i))), i1=Math.min(arr.length-1,i0+1), f=i-i0; return arr[i0]*(1-f)+arr[i1]*f; };
  for(let k=0;k<=N;k++){ const x=P.W*k/N, a=-45+(x-LX)*90/(RX-LX), ac=Math.max(-45,Math.min(45,a));
    const r=Math.abs(a)<=45 ? fenceR(a)+0.6 : fenceR(ac)+0.6+(Math.abs(a)-45)*3, th=a*Math.PI/180, X=r*Math.sin(th), Y=r*Math.cos(th);
    const cy=cutAt(x), fh=fenceH(ac), wy=P.wt?cutAt.call(null,x,P.wt):cy-fh/0.18, u=x/P.W;
    const rows=[[0,cy],[fh,wy],[fh+wy*(P.iso?r*Math.PI/2/(RX-LX):(P.pxft||0.3)),0]];
    for(const [h,py] of rows){ pos.push(X,h,-Y); uv.push(u,1-py/P.top); }
    if(k<N){ const b=k*3; idx.push(b,b+3,b+1, b+1,b+3,b+4, b+1,b+4,b+2, b+2,b+4,b+5); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
  return new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:0.4,side:THREE.DoubleSide,fog:false})); }

/* ---- downtown skyline beyond left and center (Cleveland park): generic towers with lit windows, no names or signs ---- */
function realSkyline(){
  const grp=new THREE.Group(), rnd=mulberry(31);
  const winTex=(seed,lit)=>{ const c=rCanvas(128,512), g=c.getContext('2d'), r=mulberry(seed); g.fillStyle='#07090d'; g.fillRect(0,0,128,512);
    for(let y=6;y<508;y+=8) for(let x=4;x<124;x+=8){ const on=r()<lit; if(!on && r()<0.9) continue;
      const w=on?(r()<0.5?'rgba(255,214,150,':'rgba(220,232,255,'):'rgba(26,30,38,'; g.fillStyle=w+(on?0.55+0.45*r():0.8)+')'; g.fillRect(x,y,5,5); }
    const t=rTex(c); return t; };
  const mats=[0,1,2,3,4,5].map(k=>new THREE.MeshBasicMaterial({map:winTex(100+k,0.05+0.025*k), color:0x8d9098, fog:false}));
  const roof=new THREE.MeshBasicMaterial({color:0x06070a, fog:false});
  const towers=[];   // [angle deg (- = left), distance ft, width, depth, height]
  towers.push([-18,1900,150,150,880,'spire']);                 // the tallest tower, with a pyramid top
  towers.push([-27,1750,120,110,640,'flat'],[-10,2000,110,110,700,'step'],[-34,1600,140,90,420,'flat'],[-5,2150,130,100,520,'flat'],[-22,2300,170,120,600,'step']);
  for(let i=0;i<24;i++){ const a=-62+rnd()*70, d=1700+rnd()*1200, h=90+Math.pow(rnd(),1.7)*420; towers.push([a,d,70+rnd()*110,60+rnd()*90,h,rnd()<0.3?'step':'flat']); }
  for(const [a,d,w,dp,h,kind] of towers){ const th=a*Math.PI/180, x=d*Math.sin(th), y=d*Math.cos(th);
    const m=mats[(Math.abs(Math.round(a*7+d))%mats.length)], tex=m.map;
    const box=(bw,bh,bd,base)=>{ const mm=m.clone(); mm.map=tex.clone(); mm.map.wrapS=mm.map.wrapT=THREE.RepeatWrapping; mm.map.repeat.set(Math.max(1,bw/64),Math.max(1,bh/256)); mm.map.needsUpdate=true;
      const b=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),[mm,mm,roof,roof,mm,mm]); b.position.copy(W(x,y,base+bh/2)); b.rotation.y=-th+(rnd()-0.5)*0.4; grp.add(b); return b; };
    box(w,h,dp,0);
    if(kind==='step') box(w*0.65,h*0.18,dp*0.65,h);
    if(kind==='spire'){ const c=new THREE.Mesh(new THREE.ConeGeometry(w*0.5,h*0.16,4), roof); c.position.copy(W(x,y,h+h*0.08)); c.rotation.y=Math.PI/4-th; grp.add(c);
      const tip=new THREE.Mesh(new THREE.SphereGeometry(5,8,6), new THREE.MeshBasicMaterial({color:0xff3b30, fog:false})); tip.position.copy(W(x,y,h*1.16+3)); grp.add(tip); }
  }
  return grp; }

/* ---- batter's eye: black windscreen panels on a steel frame ---- */
function realBattersEye(){
  const grp=new THREE.Group(), PW=10, w=512, h=1229, Hh=new Float32Array(w*h), c=rCanvas(w,h), g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data, rnd=mulberry(9);
  const px=w/(2*PW);   // 2 panels per tile
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const u=(x%(w/2))/(w/2), v=y/h;
    const sag=Math.sin(u*Math.PI)*0.6*Math.sin(v*Math.PI*6+u*2)*0.5, wr=rFbmT(x/18,y/40,21,w/18,3);
    const weave=((x+y)%3===0?0.5:0)+((x-y+999)%3===0?0.5:0);
    const hem=Math.min(u,1-u)*(w/2)<5;
    Hh[y*w+x]=sag+(wr-0.5)*0.5+weave*0.05+(hem?0.4:0);
    let L=14+(wr-0.5)*7+sag*3+weave*2; if(hem) L+=6; if(PARK.eyeHex!=null) L=Math.min(255,150+(L-14)*6);   /* eyecol 2026-12-17: light fabric, tinted by the chosen colour */
    const gx=Math.min(u,1-u)*(w/2), gy=(y%Math.round(2*px))-px;      // grommets every 2 ft on the hems
    if(gx<5 && Math.abs(gy)<2.5) L=38;
    const i=(y*w+x)*4; d[i]=L; d[i+1]=L+1; d[i+2]=L+2; d[i+3]=255; }
  g.putImageData(im,0,0);
  const map=rTex(c), nrm=rNormal(Hh,w,h,4);
  const EW=2*EYE_HALF_W; map.repeat.set(EW/(2*PW),1); nrm.repeat.copy(map.repeat);
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(EW,48), new THREE.MeshPhongMaterial({map, normalMap:nrm, shininess:12, specular:0x111111, side:THREE.DoubleSide, fog:false, color:PARK.eyeHex!=null?PARK.eyeHex:0xffffff}));
  screen.position.set(0,24,0); grp.add(screen);
  const steel=new THREE.MeshStandardMaterial({color:0x2a2d31, metalness:0.7, roughness:0.55, envMap:realEnv(), fog:false});
  const box=(sx,sy,sz,x,y,z)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),steel); m.position.set(x,y,z); grp.add(m); return m; };
  box(EW+1.5,0.9,1.4, 0,48.3,0); box(EW+1.5,0.6,1.0, 0,0.3,0);                                  // top and bottom rails
  for(let k=0;k<=EW/20;k++){ const x=-EYE_HALF_W+k*20; box(1.1,49,1.1, x,24.5,-0.9); }                    // W-beam posts every 20 ft, just behind the screen
  for(let k=0;k<EW/20;k++){ const x=-EYE_HALF_W+10+k*20; const br=box(0.5,30,0.5, x,24,-9); br.rotation.x=0.55; }   // back braces (seen from high cameras)
  return grp; }


/* ---- video board (DW 2026-11-17): 25 ft left of the batter's eye, 25 ft behind the fence, 8 ft above it.
   Left screen = the night pitching sandbox picture, right screen = this 3D park, logo columns down both sides ---- */
const LOGOS=[__MEDIA["field3d_33_5"], __MEDIA["field3d_33_6"], __MEDIA["field3d_33_7"], __MEDIA["field3d_33_8"], __MEDIA["field3d_33_9"], __MEDIA["field3d_33_10"]], SB_STILL=__MEDIA["field3d_33_11"];
/* hwtn 2026-12-16 (DW): Hitting with the Nation replaces softballcenter.com at the bottom right of the video board; clicking it opens their YouTube channel */
window.__adLinks=Object.assign(window.__adLinks||{}, {5:"https://www.youtube.com/@hittingwiththenation", 0:"https://www.youtube.com/@sw48"});   /* DW 2026-12-18: SW48 logo (top left of the night-park board) opens the SW48 YouTube page */
const VB_RX=20;   /* DW 2026-11-18: right screen 10 ft wider, then 10 more (board grows by the same) */
const VB={ W:VB_W()+VB_RX, H:VB_W()*0.24+15, colW:VB_W()*0.135, gap:0.9, bottom:FENCE_H+4-(PARK_ID.startsWith('dea')?5:0), eyeGap:5, back:PARK.vbBack||50 };   /* fod 2026-12-21: a park can bring the board closer (Dreams' deep fences) */   /* DW 2026-11-17 try: 4 ft above the fence, 15 ft taller */   /* DW: right center, bigger, 15 ft right of the batter's eye */
function VB_W(){ return window.__VBW||100.6;   /* DW: fills right center on the batter's screen, equal space each side */ }
{ const sd=PARK.boardLC?-1:1, cx=sd*(EYE_HALF_W+VB.eyeGap+VB.W/2); let a=20*sd;   /* boardlc 2026-12-17: a built stadium can put the board in left center */ for(let i=0;i<20;i++){ const r=fenceR(a)+VB.back; a=Math.asin(cx/r)*180/Math.PI; } VB.a=a; VB.r=fenceR(a)+VB.back; const th=a*Math.PI/180; VB.x=VB.r*Math.sin(th); VB.y=VB.r*Math.cos(th); }
VB.vidW=(VB.W-VB_RX-2*VB.colW-3*VB.gap)/2; VB.vidWR=VB.vidW+VB_RX; VB.vidH=VB.H-2*VB.gap; VB.asp=VB.vidW/VB.vidH; VB.aspR=VB.vidWR/VB.vidH; VB.ch=Math.round(640/VB.asp);
VB.xL=-VB.W/2+VB.colW+VB.gap+VB.vidW/2; VB.xR=VB.xL+VB.vidW/2+VB.gap+VB.vidWR/2;
/* DW 2026-11-18: the left screen is optional (off by default); when it's off the right screen (batter card) fills both */
const VB_LEFT=false && (()=>{ try{ const q=new URL(location.href).searchParams.get('board1'); if(q!=null) return q==='1'; return localStorage.getItem('sbBoard1')==='1'; }catch(e){ return false; } })();
if(!VB_LEFT){ VB.vidWR=VB.W-2*VB.colW-2*VB.gap; VB.xR=0; VB.aspR=VB.vidWR/VB.vidH; }
VB.cardW=VB_LEFT?1280:1600; VB.cardH=Math.round(VB.cardW/VB.aspR);
function vbCrop(g,src,w,h){ const sw=src.width, sh=src.height, a=w/h; let cw=sw, chh=sw/a; if(chh>sh){ chh=sh; cw=sh*a; } g.drawImage(src,(sw-cw)/2,(sh-chh)/2,cw,chh,0,0,w,h); }   /* screens fill the board: centre crop of the 16:9 picture */
function logoColumn(list){ const c=rCanvas(400,Math.round(400*(VB.H/VB.colW))), g=c.getContext('2d'), n=list.length, th=c.height/n;
  g.fillStyle='#0b0d10'; g.fillRect(0,0,c.width,c.height);
  list.forEach((src,i)=>{ const y=i*th; g.fillStyle='#f4f4f2'; g.fillRect(8,y+8,c.width-16,th-16);
    if(!src) return; const img=new Image(); img.onload=()=>{ const bw=c.width-40, bh=th-40, k=Math.min(bw/img.width,bh/img.height), w=img.width*k, h=img.height*k; g.drawImage(img,(c.width-w)/2,y+(th-h)/2,w,h); tex.needsUpdate=true; }; img.src=src; });
  const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=8; return tex; }
function buildVideoBoard(){
  const grp=new THREE.Group(), cy=VB.bottom+VB.H/2;
  const steel=new THREE.MeshStandardMaterial({color:0xa3a8ae, metalness:0.9, roughness:0.42, envMap:realEnv(), fog:false});   // DW 2026-11-18: grey like the light poles so the legs show
  const housing=new THREE.Mesh(new THREE.BoxGeometry(VB.W+2,VB.H+2,5), new THREE.MeshStandardMaterial({color:0x0c0d0f, metalness:0.3, roughness:0.7, fog:false})); housing.position.set(0,cy,-2.6); grp.add(housing);
  /* DW 2026-11-19: real scoreboard steel: two round pipe columns on concrete footings, a box-truss under the board, X-bracing, a catwalk with a rail behind */
  const galv=new THREE.MeshStandardMaterial({color:0x7d8288, metalness:0.85, roughness:0.5, envMap:realEnv(), fog:false}), conc=new THREE.MeshStandardMaterial({color:0x8a8780, roughness:0.95, metalness:0, fog:false});
  const M=(geo,mat,x,y,z)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); grp.add(m); return m; };
  const rod=(a,b,r,mat=galv)=>{ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), L=A.distanceTo(B), m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,10),mat); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize()); grp.add(m); return m; };
  const colX=VB.W*0.28, zc=-7.5, topY=VB.bottom+VB.H*0.85;
  for(const sx of [-1,1]){ const x=sx*colX;
    M(new THREE.CylinderGeometry(1.25,1.25,topY,20),galv,x,topY/2,zc);                         // 30 in pipe column
    M(new THREE.CylinderGeometry(2.6,3.0,1.6,20),conc,x,0.4,zc);                               // concrete pier
    M(new THREE.BoxGeometry(3.4,0.25,3.4),galv,x,1.3,zc);                                      // base plate
    for(const [dx,dz] of [[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]]) M(new THREE.CylinderGeometry(0.12,0.12,0.5,6),galv,x+dx,1.5,zc+dz);   // anchor bolts
    for(const yy of [VB.bottom*0.45, VB.bottom-0.6]) rod([x,yy,zc],[x,yy,-3.2],0.35);           // arms out to the board frame
  }
  // box truss under the board: top and bottom chords plus diagonals
  const yT=VB.bottom-0.6, yB=Math.max(1.5,VB.bottom-4.5), xs=VB.W*0.46;
  for(const z of [-3.2,zc]){ rod([-xs,yT,z],[xs,yT,z],0.32); rod([-xs,yB,z],[xs,yB,z],0.28); const n=14;
    for(let i=0;i<n;i++){ const x0=-xs+2*xs*i/n, x1=-xs+2*xs*(i+1)/n; rod([x0,i%2?yT:yB,z],[x1,i%2?yB:yT,z],0.14); } }
  for(let i=0;i<=8;i++){ const x=-xs+2*xs*i/8; rod([x,yT,-3.2],[x,yT,zc],0.14); }
  // X-bracing between the columns
  if(yB>6){ rod([-colX,2,zc],[colX,yB,zc],0.22); rod([colX,2,zc],[-colX,yB,zc],0.22); }
  // catwalk behind the board with a hand rail
  const cw=M(new THREE.BoxGeometry(VB.W*0.94,0.25,3),galv,0,VB.bottom+0.2,-7.8);
  for(const yy of [VB.bottom+3.6, VB.bottom+1.9]) rod([-VB.W*0.47,yy,-9.2],[VB.W*0.47,yy,-9.2],0.1);
  for(let i=0;i<=12;i++){ const x=-VB.W*0.47+VB.W*0.94*i/12; rod([x,VB.bottom+0.3,-9.2],[x,VB.bottom+3.6,-9.2],0.09); }
  const L=LOGOS, colL=[L[3],L[4],L[5]], colR=[L[1],L[2],L[0]];   /* DW: SW48 top left, Chef below; Too Hefty top right, Average Dude, Softball Center; Short Stop podcast bottom left */
  const panel=(tex,w,h,x)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({map:tex, fog:false, toneMapped:false})); m.position.set(x,cy,0.05); grp.add(m); return m; };
  VB.colLm=panel(logoColumn(colL), VB.colW, VB.H, -VB.W/2+VB.colW/2); VB.colLm.userData.ads=colL;
  VB.colRm=panel(logoColumn(colR), VB.colW, VB.H, VB.W/2-VB.colW/2); VB.colRm.userData.ads=colR;
  /* left screen: the sandbox picture (live inside the sandbox page, a still frame on its own) */
  const lc=document.createElement('canvas'); lc.width=640; lc.height=VB.ch; const lg=lc.getContext('2d'); lg.fillStyle='#05070a'; lg.fillRect(0,0,640,VB.ch);
  if(SB_STILL.startsWith('data:')){ const im=new Image(); im.onload=()=>{ vbCrop(lg,im,640,VB.ch); VB.leftTex.needsUpdate=true; }; im.src=SB_STILL; }
  VB.leftCanvas=lc; VB.leftG=lg; VB.leftTex=new THREE.CanvasTexture(lc); VB.leftTex.colorSpace=THREE.SRGBColorSpace;
  VB.left=VB_LEFT?panel(VB.leftTex, VB.vidW, VB.vidH, VB.xL):null;
  /* right screen: this park, rendered from the main camera into a small target */
  /* right screen (DW 2026-11-18): a batter card like the big-league boards: photo, name, season line, today's at-bats, lineup, line score */
  VB.card=document.createElement('canvas'); VB.card.width=VB.cardW; VB.card.height=VB.cardH; VB.cardTex=new THREE.CanvasTexture(VB.card); VB.cardTex.colorSpace=THREE.SRGBColorSpace; VB.cardTex.anisotropy=8;
  drawBoardCard(VB.cardData||null);
  VB.right=panel(VB.cardTex, VB.vidWR, VB.vidH, VB.xR);
  VB.right.material.color.setScalar(0.92); if(VB.left) VB.left.material.color.setScalar(0.92);
  { const bw=VB.W, bh=bw*0.115, by=VB.bottom+VB.H+1+bh/2+0.8;   /* the scorebug: its own lit sign on top of the board */
    VB.bug=document.createElement('canvas'); VB.bug.width=1600; VB.bug.height=Math.round(1600*bh/bw); VB.bugTex=new THREE.CanvasTexture(VB.bug); VB.bugTex.colorSpace=THREE.SRGBColorSpace; VB.bugTex.anisotropy=8; drawBug(null);
    const hs=new THREE.Mesh(new THREE.BoxGeometry(bw+1.6,bh+1.6,3), new THREE.MeshStandardMaterial({color:0x0c0d0f, metalness:0.3, roughness:0.7, fog:false})); hs.position.set(0,by,-1.6); grp.add(hs);
    VB.bugMesh=new THREE.Mesh(new THREE.PlaneGeometry(bw,bh), new THREE.MeshBasicMaterial({map:VB.bugTex, fog:false, toneMapped:false})); VB.bugMesh.position.set(0,by,0.05); VB.bugMesh.material.color.setScalar(0.95); grp.add(VB.bugMesh); }
  grp.position.copy(W(VB.x,VB.y,0)); grp.lookAt(W(0,0,0)); grp.updateMatrixWorld(true); VB.grp=grp; VB.n=0; return grp; }
function updateVideoBoard(){ if(!VB.grp || !VB.left) return; VB.n=(VB.n+1)%6;
  /* DW 2026-11-18: once the ball is hit, the left screen cuts to a high full-field camera that follows the ball (then back to pitcher and batter) */
  if(flight && ball.visible){ if(VB.n%2 && VB.left.material.map===VB.trk?.texture) return;   /* DW 2026-11-19 (measured): the board's ball camera draws every other frame; drawing the park twice every frame was too much for his PC */   /* DW 2026-11-19 (ball flight jittery): the board camera used to draw 2 frames out of 3, so every third frame was much lighter and the ball moved in uneven steps; now a small picture every frame, the same work each frame */
    if(!VB.trk){ VB.trk=new THREE.WebGLRenderTarget(400,Math.round(VB.ch*400/640),{samples:0}); VB.trkCam=new THREE.PerspectiveCamera(44,VB.asp,2,4000); VB.trkLook=new THREE.Vector3(0,0,-160); }
    /* DW: zoomed in on the ball, like a TV camera following it */
    VB.trkLook.lerp(ball.position,0.7); const c=VB.trkCam; c.position.copy(W(0,-40,30)); c.lookAt(VB.trkLook);
    const dist=c.position.distanceTo(VB.trkLook); c.fov=Math.max(3,Math.min(40,2*Math.atan(16/dist)*180/Math.PI)); c.updateProjectionMatrix(); c.updateMatrixWorld();
    VB.left.visible=false; const old=renderer.getRenderTarget(); renderer.setRenderTarget(VB.trk); try{ renderer.render(scene,c); }catch(e){} renderer.setRenderTarget(old); VB.left.visible=true;
    if(VB.left.material.map!==VB.trk.texture){ VB.left.material.map=VB.trk.texture; VB.left.material.needsUpdate=true; } return; }
  if(VB.trk && VB.left.material.map!==VB.leftTex){ VB.left.material.map=VB.leftTex; VB.left.material.needsUpdate=true; VB.trkLook.set(0,3,0); }
  if(VB.n%3) return;
  const sb=window.document.getElementById('cv'); if(sb && sb.width){ try{ vbCrop(VB.leftG,sb,640,VB.ch); VB.leftTex.needsUpdate=true; }catch(e){} } }
window.__vbCard=()=>VB.card;
function boardFont(px,w){ return `${w||800} ${px}px "Oswald","Barlow Condensed","Arial Narrow",Impact,sans-serif`; }
function dbBoardData(d){ try{ let PW=window; try{ if(!PW.__DB && window.parent && window.parent.__DB) PW=window.parent; }catch(e){} const DBx=PW.__DB, st=DBx&&DBx.st; if(!PW.__derbyOn || !st || !d) return d; const DBN=PW.__DBN; const p=st.list[st.i]||{}, pc=(a,b)=>b?Math.round(100*a/b)+'%':'-', avg=(p.hr|0)?Math.round((p.hd|0)/(p.hr|0)):0;
    let lim=0; try{ lim=(p.lim||st.N||(typeof DBN!=='undefined'?DBN:0))+(p.ext|0); }catch(e){} const left=lim?Math.max(0,lim-(p.sw|0)):'-';
    let lf=['LEFT',left]; try{ const X=PW.__DBX, o=!p.lim&&X&&X.outs(); if(o) lf=['OUTS',Math.min(o,Math.max(0,(p.sw|0)-(p.hr|0)))+'/'+o]; else if(lim>=999) lf=['PITCHES',p.sw|0]; }catch(e){}   /* outsleft 2026-12-22 (DW2): 10 Outs shows outs, not 999 pitches counting down */
    let rn=''; try{ const n=st.plan&&st.plan.length; rn=n>1?(st.round===n-1?'FINALS':'ROUND '+((st.round|0)+1)):''; }catch(e){} const frOn=!!(PW.__frOn||window.__frOn); if(frOn) rn='FINAL ROUND';
    const o=Object.assign({},d); o.b1L='THIS ROUND'; o.b1=[['HR',p.hr|0],['HR %',pc(p.hr|0,p.sws|0)],['LONG',p.long?p.long+"'":'-']];
    o.b2L='DERBY'; o.b2=[['STRIKE %',pc(p.sws_k|0,p.sws|0)],['AVG HR',avg?avg+"'":'-'],lf];
    o.paTxt=(p.sws|0)?((p.hr|0)+' HOME RUN'+((p.hr|0)===1?'':'S')+' ON '+(p.sws|0)+' SWING'+((p.sws|0)===1?'':'S')):'FIRST SWING COMING UP';
    o.lhdr='HR'; o.team='DERBY'; o.lineup=(st.list||[]).map((q,i)=>({name:q.name, line:String(q.hr|0), up:i===st.i})); o.ls=null; o.dbStrip='HOME RUN DERBY'+(rn?'  ·  '+rn:''); o.frGold=frOn; o.pos=''; return o; }catch(e){ return d; } }   /* dbboard 2026-12-04 */
let __dbbSig=''; __every(()=>{ try{ let PW=window; try{ if(!PW.__DB && window.parent && window.parent.__DB) PW=window.parent; }catch(e){} const st=PW.__DB&&PW.__DB.st; if(!PW.__derbyOn||!st||!VB.cardData) return; const sg=(PW.__frOn?'F':'')+st.i+'|'+st.round+'|'+(st.list||[]).map(q=>(q.hr|0)+','+(q.sws|0)+','+(q.sw|0)).join(';'); if(sg!==__dbbSig){ __dbbSig=sg; drawBoardCard(VB.cardData); } }catch(e){} },500);
function drawBoardCard(d){ d=dbBoardData(d); const c=VB.card||lbCardCanvas(); if(!c) return; const g=c.getContext('2d'), Wc=c.width, Hc=c.height;
  const TS=UNI_COLORS[UNI.batShirt]||[252,18,62], TP=UNI_COLORS[UNI.batPants]||[26,54,146], hx=(c,f)=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v*f))).toString(16).padStart(2,'0')).join(''), dk=f=>hx(TP.map(v=>v+14),f);
  VB.cardData=d;
  const bg=g.createLinearGradient(0,0,Wc,Hc); bg.addColorStop(0,dk(0.2)); bg.addColorStop(0.5,dk(0.32)); bg.addColorStop(1,dk(0.13)); g.fillStyle=bg; g.fillRect(0,0,Wc,Hc);
  /* DW 2026-11-18: the card follows the batting team's colours (shirt = bright accents, pants = the dark board) */
  const O=hx(TS,1), OD=hx(TS,0.66), WH='#f6f2ea';
  if(!d){ g.fillStyle=O; g.font=boardFont(Math.round(Hc*0.16)); g.textAlign='center'; g.textBaseline='middle'; g.fillText('DAN SMITH',Wc/2,Hc*0.45); g.fillStyle=WH; g.font=boardFont(Math.round(Hc*0.07),600); g.fillText('NOW BATTING',Wc/2,Hc*0.62); VB.cardTex&&(VB.cardTex.needsUpdate=true); return; }
  const mainW=Wc*0.70, lsH=Hc*(d.ls?0.23:0.16), mainH=Hc-lsH;
  // photo panel
  const phW=(d.real && d.photoImg && d.photoImg.complete && d.photoImg.width) ? Math.max(mainW*0.3, Math.min(mainW*0.5, mainH*d.photoImg.width/d.photoImg.height)) : mainW*0.36; const pg=g.createLinearGradient(0,0,0,mainH); pg.addColorStop(0,hx(TS,0.85)); pg.addColorStop(1,hx(TS,0.42)); g.fillStyle=pg; g.fillRect(0,0,phW,mainH);
  g.save(); g.globalAlpha=0.18; g.fillStyle='#000'; for(let i=-10;i<30;i++){ g.beginPath(); g.moveTo(i*40,0); g.lineTo(i*40+18,0); g.lineTo(i*40+18-mainH*0.5,mainH); g.lineTo(i*40-mainH*0.5,mainH); g.fill(); } g.restore();
  if(d.photoImg && d.photoImg.complete && d.photoImg.width){ const im=d.photoImg, k=d.real?Math.max(phW/im.width,mainH/im.height):mainH*0.97/im.height, w=im.width*k, h=im.height*k; g.save(); g.beginPath(); g.rect(0,0,phW,mainH); g.clip(); g.drawImage(im,(phW-w)/2,d.real?Math.min(0,(mainH-h)*0.3):mainH-h,w,h); g.restore(); }   /* a real photo fills the panel */
  g.fillStyle=O; g.fillRect(phW,0,6,mainH);
  // name: "CF BRANDON YODER" all in big type (DW 2026-11-18)
  const nx=phW+30, aw=mainW-nx-24; g.textAlign='left'; g.textBaseline='alphabetic';
  const full=((d.pos?(d.pos==='BN'?'EH':d.pos)+'  ':'')+(d.name||'')).toUpperCase();   /* bnlabel */
  let fs=Math.round(mainH*0.19); g.font=boardFont(fs); while(g.measureText(full).width>aw && fs>20){ fs-=3; g.font=boardFont(fs); }
  g.fillStyle=WH; g.fillText(full,nx,mainH*0.06+fs*0.82);
  // stat boxes: season OB%, HR, RBI, then today's line under it (DW: no AVG, no OPS, no Bats)
  const boxes=(lab,st,by,bh)=>{ const bw=aw/st.length; g.textAlign='left'; g.fillStyle=O; g.font=boardFont(Math.round(mainH*0.052),600); g.fillText(lab,nx,by-mainH*0.015);
    st.forEach(([k,v],i)=>{ const x=nx+i*bw; g.fillStyle=OD; g.fillRect(x+4,by,bw-8,bh*0.32); g.fillStyle=dk(0.22); g.fillRect(x+4,by+bh*0.32,bw-8,bh*0.68);
      g.textAlign='center'; g.fillStyle=WH; { let kf=Math.round(bh*0.24); g.font=boardFont(kf,700); while(g.measureText(String(k)).width>bw-16 && kf>9){ kf-=1; g.font=boardFont(kf,700); } } g.fillText(k,x+bw/2,by+bh*0.25); let vf=Math.round(bh*0.5); g.font=boardFont(vf); while(g.measureText(String(v??'—')).width>bw-22 && vf>12){ vf-=2; g.font=boardFont(vf); } g.fillText(String(v??'—'),x+bw/2,by+bh*0.86); }); };
  const bh=mainH*0.24, by1=mainH*0.34, by2=by1+bh+mainH*0.1;
  boxes(d.b1L||'2026 SEASON',d.b1||[['OB%',d.obp],['HR',d.hr],['RBI',d.rbi]],by1,bh);
  const T=d.today||{}; boxes(d.b2L||'TODAY',d.b2||[['H-AB',T.AB!=null?`${T.H||0}-${T.AB}`:'0-0'],['HR',T.HR||0],['RBI',T.RBI||0]],by2,bh);
  // today's at-bats in one line under the boxes
  const pa=(d.pa||[]).slice(-4), ry=by2+bh+mainH*0.075; g.textAlign='left'; g.fillStyle=WH; let rf=Math.round(mainH*0.055); g.font=boardFont(rf,600);
  const rt=d.paTxt||(pa.length?pa.map(r=>r.inn+' '+r.txt).join('   ·   '):'FIRST AT-BAT TODAY'); while(g.measureText(rt).width>aw && rf>12){ rf-=1; g.font=boardFont(rf,600); } g.fillText(rt,nx,ry);
  // lineup column
  const lx=mainW+10, lw=Wc-lx-10; g.fillStyle=dk(0.11); g.fillRect(mainW,0,Wc-mainW,Hc); g.fillStyle=O; g.fillRect(mainW,0,4,Hc);
  g.fillStyle=O; g.font=boardFont(Math.round(Hc*0.05),700); g.textAlign='left'; g.fillText(d.team||'DAN SMITH',lx+8,Hc*0.065); g.textAlign='right'; g.fillText(d.lhdr||'H-AB',Wc-16,Hc*0.065);
  const L=d.lineup||[], lh=(Hc*0.9)/Math.max(10,L.length);
  L.forEach((p,i)=>{ const y=Hc*0.08+lh*i; if(p.up){ g.fillStyle=O; g.fillRect(mainW+4,y,Wc-mainW-4,lh); }
    g.fillStyle=p.up?dk(0.2):WH; let lf=Math.round(lh*0.6); g.font=boardFont(lf,p.up?800:600); const lineW=g.measureText(p.line).width, txt=`${i+1}  ${p.name.toUpperCase()}`;
    g.textAlign='right'; g.fillText(p.line,Wc-16,y+lh*0.74); while(g.measureText(txt).width>lw-lineW-36 && lf>10){ lf-=1; g.font=boardFont(lf,p.up?800:600); } g.textAlign='left'; g.fillText(txt,lx+8,y+lh*0.74); });
  // line score
  const ly=mainH; g.fillStyle=dk(0.09); g.fillRect(0,ly,mainW,lsH); g.fillStyle=O; g.fillRect(0,ly,mainW,4);
  g.font=boardFont(Math.round(lsH*0.36),700); const x0=26+g.measureText('DAN SMITH').width+20; const inn=d.innings||[], n=Math.max(7,inn.length), cw=(mainW-x0-240)/n; g.textAlign='center';
  g.font=boardFont(Math.round(lsH*0.3),600); g.fillStyle=O; for(let i=0;i<n;i++) g.fillText(String(i+1),x0+cw*(i+0.5),ly+lsH*0.36); g.fillText('R',mainW-190,ly+lsH*0.36); g.fillText('H',mainW-125,ly+lsH*0.36); g.fillText('OUT',mainW-48,ly+lsH*0.36);
  g.textAlign='left'; g.fillStyle=WH; g.font=boardFont(Math.round(lsH*0.36),700); g.fillText(d.team||'DAN SMITH',16,ly+lsH*0.8); g.textAlign='center';
  for(let i=0;i<n;i++){ const v=inn[i]; g.fillText(v==null?'':String(v),x0+cw*(i+0.5),ly+lsH*0.8); }
  g.fillStyle=O; g.fillText(String(d.runs||0),mainW-190,ly+lsH*0.8); g.fillStyle=WH; g.fillText(String(d.hits||0),mainW-125,ly+lsH*0.8); g.fillText(String(d.outs||0),mainW-48,ly+lsH*0.8);
  if(d.dbStrip && d.frGold){ const gg=g.createLinearGradient(0,mainH,0,Hc); gg.addColorStop(0,'#fff1a8'); gg.addColorStop(0.45,'#f2c230'); gg.addColorStop(1,'#a87412'); g.fillStyle=gg; g.fillRect(0,mainH,mainW,lsH); g.fillStyle='#5a3b00'; g.fillRect(0,mainH,mainW,4); g.fillStyle='#2a1a00'; g.textAlign='center'; g.textBaseline='alphabetic'; g.font=boardFont(Math.round(lsH*0.56),800); g.fillText('\u2605 '+d.dbStrip+' \u2605',mainW/2,mainH+lsH*0.7); g.strokeStyle='#f2c230'; g.lineWidth=10; g.strokeRect(5,5,Wc-10,Hc-10); }   /* finalround 2026-12-20 (DW): gold FINAL ROUND strip + gold frame */
  else if(d.dbStrip){ g.fillStyle=dk(0.09); g.fillRect(0,mainH,mainW,lsH); g.fillStyle=O; g.fillRect(0,mainH,mainW,4); g.fillStyle=WH; g.textAlign='center'; g.textBaseline='alphabetic'; g.font=boardFont(Math.round(lsH*0.5),800); g.fillText(d.dbStrip,mainW/2,mainH+lsH*0.68); }
  if(d.ls){ g.fillStyle=dk(0.09); g.fillRect(0,mainH,mainW,lsH); g.fillStyle=O; g.fillRect(0,mainH,mainW,4); drawLS(g,d.ls,10,mainH+8,mainW-20,lsH-12,O,WH,null); }
  { const im=d.photoImg; window.__vbCard=c;
    if(d.real && im && im.complete && im.width && im.width/im.height>1.2 && window.__vbWide!==false){ const st=(Wc/Hc)/(VB.aspR||(Wc/Hc)), k=Math.max(mainW/(im.width*st), Hc/im.height), w=im.width*st*k, h=im.height*k;   /* st: the card picture is stretched sideways on the board, so the photo is drawn to come out true */
      g.save(); g.beginPath(); g.rect(0,0,mainW,Hc); g.clip(); g.fillStyle='#000'; g.fillRect(0,0,mainW,Hc); g.drawImage(im,(mainW-w)/2,Math.min(0,(Hc-h)*0.25),w,h);
      const sh=g.createLinearGradient(0,Hc*0.5,0,Hc); sh.addColorStop(0,'rgba(0,0,0,0)'); sh.addColorStop(0.42,'rgba(4,8,14,0.78)'); sh.addColorStop(1,'rgba(4,8,14,0.94)'); g.fillStyle=sh; g.fillRect(0,Hc*0.5,mainW,Hc*0.5);
      const px=26, aw2=mainW-2*px; g.textAlign='left'; g.textBaseline='alphabetic'; let f2=Math.round(Hc*0.135); g.font=boardFont(f2); while(g.measureText(full).width>aw2*0.62 && f2>18){ f2-=2; g.font=boardFont(f2); }
      g.fillStyle=O; g.fillRect(px,Hc*0.735,aw2,4); g.fillStyle=WH; g.shadowColor='rgba(0,0,0,.8)'; g.shadowBlur=8; g.fillText(full,px,Hc*0.715); g.shadowBlur=0;
      const pa2=(d.pa||[]).slice(-3), rt2=d.paTxt||(pa2.length?pa2.map(r=>r.inn+' '+r.txt).join('  ·  '):'FIRST AT-BAT TODAY'); let f3=Math.round(Hc*0.05); g.font=boardFont(f3,600); while(g.measureText(rt2).width>aw2*0.34 && f3>11){ f3-=1; g.font=boardFont(f3,600); } g.textAlign='right'; g.fillText(rt2,mainW-px,Hc*0.71);
      const T2=d.today||{}, grp=d.b1?[[d.b1L,d.b1],[d.b2L,d.b2]]:[['2026 SEASON',[['OB%',d.obp],['HR',d.hr],['RBI',d.rbi]]],['TODAY',[['H-AB',T2.AB!=null?`${T2.H||0}-${T2.AB}`:'0-0'],['HR',T2.HR||0],['RBI',T2.RBI||0]]]], LW=d.ls?aw2*0.5:aw2, gw=(LW-20)/2, by=Hc*0.775, bh2=Hc*0.2;
      grp.forEach(([lab,stt],gi)=>{ const gx=px+gi*(gw+20); let lw2=d.ls?0:gw*0.25, bw=(gw-lw2)/3; g.textAlign='left'; g.fillStyle=O; g.font=boardFont(Math.round(Hc*0.048),700); const ws=lab.split(' '); if(!d.ls) ws.forEach((t,i)=>g.fillText(t,gx,by+bh2*(ws.length>1?0.42+0.4*i:0.62))); if(d.ls) stt=stt.map(([a,b],i)=>[gi===1&&i===0?'TODAY':a,b]);
        stt.forEach(([kk,v],i)=>{ const x=gx+lw2+i*bw; g.fillStyle=OD; g.fillRect(x+3,by,bw-6,bh2*0.34); g.fillStyle='rgba(8,14,22,0.82)'; g.fillRect(x+3,by+bh2*0.34,bw-6,bh2*0.66); g.textAlign='center'; g.fillStyle=WH; { let kf=Math.round(bh2*0.26); g.font=boardFont(kf,700); while(g.measureText(String(kk)).width>bw-12 && kf>9){ kf-=1; g.font=boardFont(kf,700); } } g.fillText(kk,x+bw/2,by+bh2*0.27);
          let vf=Math.round(bh2*0.5); g.font=boardFont(vf); while(g.measureText(String(v??'—')).width>bw-16 && vf>12){ vf-=2; g.font=boardFont(vf); } g.fillText(String(v??'—'),x+bw/2,by+bh2*0.86); }); });
      if(d.ls) drawLS(g,d.ls,px+LW+22,by-Hc*0.012,aw2-LW-22,bh2+Hc*0.012,O,WH,'rgba(8,14,22,0.82)');
      g.restore(); g.fillStyle=O; g.fillRect(mainW,0,4,Hc); } }
  if(VB.cardTex) VB.cardTex.needsUpdate=true;
  if(c===window.__LBcard){ window.__LBcardN=(window.__LBcardN|0)+1; try{ lbDraw(window.__LBD||null); }catch(e){} }
  const bf=window.__boardFeed; if(bf && bf.rightCanvas){ try{ const rg=bf.rightCanvas.getContext('2d'); rg.drawImage(c,0,0,bf.rightCanvas.width,bf.rightCanvas.height); bf.rightReady=true; }catch(e){} } }
/* the line score on the board: both teams by inning, then runs, home runs and left on base */
function drawLS(g,ls,x,y,w,h,O,WH,bg){ const n=Math.max(7,...ls.map(t=>t.inn.length)), rh=h/3, nw=w*0.25, tw=w*0.27, cw=(w-nw-tw)/n, ew=tw/3; g.save(); if(bg){ g.fillStyle=bg; g.fillRect(x,y,w,h); }
  g.textBaseline='middle'; g.textAlign='center'; g.fillStyle=O; g.font=boardFont(Math.round(rh*0.6),700); for(let i=0;i<n;i++) g.fillText(String(i+1),x+nw+cw*(i+0.5),y+rh*0.55); ['R','HR','LOB'].forEach((t,i)=>g.fillText(t,x+nw+cw*n+ew*(i+0.5),y+rh*0.55));
  g.fillRect(x,y+rh-1,w,2);
  ls.forEach((t,r)=>{ const yy=y+rh*(r+1.55); if(t.up){ g.fillStyle=O; g.fillRect(x,y+rh*(r+1)+3,5,rh-6); } g.fillStyle=WH; g.textAlign='left'; let f=Math.round(rh*0.72); g.font=boardFont(f,700); while(g.measureText(t.name).width>nw-18 && f>9){ f-=1; g.font=boardFont(f,700); } g.fillText(t.name,x+12,yy);
    g.textAlign='center'; g.font=boardFont(Math.round(rh*0.72),700); t.inn.forEach((v,i)=>{ if(v!=null) g.fillText(String(v),x+nw+cw*(i+0.5),yy); }); g.fillStyle=O; g.fillText(String(t.r|0),x+nw+cw*n+ew*0.5,yy); g.fillStyle=WH; g.fillText(String(t.hr|0),x+nw+cw*n+ew*1.5,yy); g.fillText(String(t.lob|0),x+nw+cw*n+ew*2.5,yy); });
  g.restore(); }
const TEAM_LOGO_SRC={juno:__MEDIA["field3d_33_12"],shore:__MEDIA["field3d_33_13"],ds:__MEDIA["field3d_33_14"],res:__MEDIA["field3d_33_15"]}, TEAM_LOGO={};
function teamLogoKey(nm){ nm=String(nm||''); return /dan\s*smith/i.test(nm)?'ds':/resmondo/i.test(nm)?'res':/juno/i.test(nm)?'juno':/shore/i.test(nm)?'shore':null; }
function teamLogo(nm){ const k=teamLogoKey(nm); if(!k) return null; let im=TEAM_LOGO[k]; if(!im){ im=TEAM_LOGO[k]=new Image(); im.onload=()=>{ try{ drawBug(); }catch(e){} }; im.src=TEAM_LOGO_SRC[k]; } return im.complete&&im.naturalWidth?im:null; }
function teamLogoImg(nm,h){ const k=teamLogoKey(nm); return k?'<img class="tmLogo" alt="" src="'+TEAM_LOGO_SRC[k]+'" style="height:'+(h||'1.5em')+';width:auto;vertical-align:middle;margin-right:.4em;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))">':''; }   /* DW 2026-11-22: team logos */
function drawBug(b){ const c=VB.bug; window.__hasBug=!!c; if(!c) return; window.__redrawBug=()=>drawBug(null); if(window.__derbyOn||window.__bpOn){ if(VB.bugMesh) VB.bugMesh.visible=false; return; } b=b||VB.bugData||{half:0,inning:1,vn:'DAN SMITH',hn:'RESMONDO',vis:0,home:0,outs:0,bases:[false,false,false]}; VB.bugData=b;
  /* DW 2026-11-21: broadcast-style scorebug: team panels in their colours with a badge and a big score, inning and outs in the middle, bags on the right */
  const g=c.getContext('2d'), Wc=c.width, Hc=c.height, hx=(col,k)=>'#'+col.map(v=>Math.max(0,Math.min(255,Math.round(v*(k||1)))).toString(16).padStart(2,'0')).join('');
  const cv=UNI_COLORS[UNI0.batShirt]||[252,18,62], ch=UNI_COLORS[UNI0.fldShirt]||[0,119,200], WH='#ffffff', YL='#ff4d5a';
  g.fillStyle='#05070a'; g.fillRect(0,0,Wc,Hc); g.textBaseline='middle';
  const cw=Hc*2.1, dw=Hc*1.5, tw=(Wc-cw-dw)/2, sw=Hc*1.45, BADGE=false, pad=Hc*0.06, mono=n=>String(n||'').split(' ').map(w=>w[0]||'').join('').slice(0,3);
  [[b.vn,b.vis,cv,!b.half,0],[b.hn,b.home,ch,!!b.half,1]].forEach(([nm,sc,col,up,i])=>{ const x=i?tw+cw:0, y=pad, hh=Hc-pad*2, LG=teamLogo(nm), BADGE=!!LG;
    const gr=g.createLinearGradient(0,y,0,y+hh); gr.addColorStop(0,hx(col,1.05)); gr.addColorStop(0.5,hx(col,0.8)); gr.addColorStop(1,hx(col,0.5)); g.fillStyle=gr; g.fillRect(x+pad,y,tw-pad*2,hh);
    g.save(); g.beginPath(); g.rect(x+pad,y,tw-pad*2,hh); g.clip(); g.fillStyle='rgba(255,255,255,.10)'; for(let k=-2;k<12;k++){ g.beginPath(); const sx=x+k*Hc*0.9; g.moveTo(sx,y+hh); g.lineTo(sx+Hc*0.35,y+hh); g.lineTo(sx+Hc*0.95,y); g.lineTo(sx+Hc*0.6,y); g.closePath(); g.fill(); } g.restore();
    const sX=i?x+pad:x+tw-pad-sw, bX=i?x+tw-pad-Hc*0.95:x+pad+Hc*0.12, nX0=BADGE?(i?sX+sw+Hc*0.15:bX+Hc*0.95):(i?sX+sw:x+pad), nX1=BADGE?(i?bX-Hc*0.12:sX-Hc*0.12):(i?x+tw-pad:sX);
    /* badge with the team's initials (a logo goes here later) */
    if(BADGE){ const ar=LG.naturalWidth/LG.naturalHeight, bw=Math.min(Hc*0.86, Hc*0.86*ar), bh=bw/ar; g.save(); g.shadowColor='rgba(0,0,0,.6)'; g.shadowBlur=Hc*0.08; g.drawImage(LG, bX+Hc*0.43-bw/2, Hc*0.5-bh/2, bw, bh); g.restore(); }
    g.fillStyle=WH; g.textAlign='center'; let fs=Math.round(Hc*0.5); g.font=boardFont(fs,800); while(g.measureText(nm).width>nX1-nX0-Hc*0.1 && fs>12){ fs-=2; g.font=boardFont(fs,800); } g.shadowColor='rgba(0,0,0,.55)'; g.shadowBlur=6; g.fillText(nm,(nX0+nX1)/2,Hc*0.53); g.shadowBlur=0;
    g.fillStyle='rgba(0,0,0,.38)'; g.fillRect(sX,y,sw,hh); g.fillStyle=WH; g.font=boardFont(Math.round(Hc*0.8),800); g.fillText(String(sc),sX+sw*0.4,Hc*0.54);
    { const h=(i?b.hrh:b.hrv)|0; g.font=boardFont(Math.round(Hc*0.3),700); g.fillStyle=(b.lim&&h>=b.lim)?'#ff8a7c':'#e3e8ee'; const pu=(VB.pulse&&VB.pulse.k===(i?'hrh':'hrv'))?0.5-0.5*Math.cos((performance.now()-VB.pulse.t0)/1000*Math.PI*4):-1; if(pu>=0){ g.font=boardFont(Math.round(Hc*(0.3+0.2*pu)),800); g.fillStyle=YL; g.shadowColor=YL; g.shadowBlur=Hc*0.35*pu; } g.fillText('('+h+')',sX+sw*0.82,Hc*0.62); g.shadowBlur=0; }
    if(up){ g.fillStyle=YL; g.fillRect(x+pad,Hc-pad-Hc*0.07,tw-pad*2,Hc*0.07); } });
  /* middle: inning with the top/bottom arrow, and the outs */
  { const x=tw, cx=x+cw/2; g.fillStyle='#000'; g.fillRect(x,0,cw,Hc); g.strokeStyle='#3a424c'; g.lineWidth=2; g.strokeRect(x+1,pad,cw-2,Hc-pad*2);
    g.fillStyle=WH; g.font=boardFont(Math.round(Hc*0.5),800); g.textAlign='center'; const it=String(b.inning), iw2=g.measureText(it).width, as=Hc*0.13, ax=cx+iw2/2+as*1.6, ay=Hc*0.33; g.fillText(it,cx-as,Hc*0.35);
    g.fillStyle=YL; g.beginPath(); if(b.half){ g.moveTo(ax-as,ay-as*0.7); g.lineTo(ax+as,ay-as*0.7); g.lineTo(ax,ay+as*0.9); } else { g.moveTo(ax-as,ay+as*0.7); g.lineTo(ax+as,ay+as*0.7); g.lineTo(ax,ay-as*0.9); } g.closePath(); g.fill();
    g.fillStyle=WH; g.font=boardFont(Math.round(Hc*0.3),700); const o=b.outs|0; const _t=(b.balls!=null?(b.balls|0)+'-'+(b.strikes|0)+'  ':'')+o+(o===1?' OUT':' OUTS'), _w=g.measureText(_t).width; if(_w>cw*0.9) g.font=boardFont(Math.round(Hc*0.3*cw*0.9/_w),700); g.fillText(_t,cx,Hc*0.76); }   /* bugcount 2026-12-04 */
  /* the bags: lit when a runner is on */
  { const dx=Wc-dw, cx=dx+dw*0.5, cy=Hc*0.56, s=Hc*0.2, gap=s*1.3; g.fillStyle='#0b0e12'; g.fillRect(dx,0,dw,Hc);
    const bag=(x,y,on)=>{ g.save(); g.translate(x,y); g.scale(1,0.8); g.rotate(Math.PI/4); g.fillStyle=on?YL:'#e9edf1'; g.globalAlpha=on?1:0.9; g.fillRect(-s*0.72,-s*0.72,s*1.44,s*1.44); g.globalAlpha=1; g.strokeStyle=on?'#fff3b0':'#7f8892'; g.lineWidth=Math.max(2,Hc*0.03); g.strokeRect(-s*0.72,-s*0.72,s*1.44,s*1.44); g.restore(); };
    bag(cx+gap,cy,b.bases&&b.bases[0]); bag(cx,cy-gap*0.8,b.bases&&b.bases[1]); bag(cx-gap,cy,b.bases&&b.bases[2]); }
  if(VB.bugTex) VB.bugTex.needsUpdate=true; }
function setBoardCard(d){ if(d && d.bug){ const pv=window.__bugD; if(pv && !d.bug.noPulse) for(const k of ['hrv','hrh']) if((d.bug[k]|0)===(pv[k]|0)+1){ VB.pulse={k, t0:performance.now()}; clearInterval(VB.pulseT);
      VB.pulseT=setInterval(()=>{ if(!VB.pulse || performance.now()-VB.pulse.t0>4000){ clearInterval(VB.pulseT); VB.pulse=null; } drawBug(); },60); }
    window.__bugD=d.bug; drawBug(d.bug); } if(!d){ drawBoardCard(null); return; } if(d.photo){ const im=new Image(); im.onload=()=>drawBoardCard(VB.cardData); im.src=d.photo; d.photoImg=im; } else if(VB.cardData && VB.cardData.photoImg && VB.cardData.name===d.name){ d.photoImg=VB.cardData.photoImg; d.real=VB.cardData.real; } drawBoardCard(d); }
/* DW 2026-11-18: click a screen or an ad on the board to see it full size */
function boardZoom(item){ if(item && item.kind==='ch' && (window.__chLinks||{})[item.id]){ if(item.id!=='lambright' || chAdOn()) window.open(window.__chLinks[item.id],'_blank','noopener'); return; } if(item && item.kind==='ch'){ item=chZoomItem(item.id); if(!item) return; } let ov=window.document.getElementById('vbZoom');
  if(!ov){ ov=window.document.createElement('div'); ov.id='vbZoom'; ov.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;cursor:zoom-out;padding:16px;box-sizing:border-box'; ov.onclick=()=>{ ov.style.display='none'; clearInterval(ov.tm); }; window.document.body.appendChild(ov);
    addEventListener('keydown',e=>{ if(e.key==='Escape' && ov.style.display!=='none'){ ov.style.display='none'; clearInterval(ov.tm); } }); }
  clearInterval(ov.tm); ov.innerHTML=''; ov.style.display='flex';
  if(item.kind==='ad' && item.url){ ov.style.display='none'; window.open(item.url,'_blank','noopener'); return; }   /* hwtn: an ad with a link opens it */
  if(item.kind==='ad'){ const box=window.document.createElement('div'); box.style.cssText='background:#f4f4f2;border-radius:10px;padding:28px;max-width:min(90vw,900px);max-height:85vh;display:flex;align-items:center;justify-content:center'; const im=new Image(); im.src=item.src; im.style.cssText='max-width:100%;max-height:75vh;object-fit:contain'; box.appendChild(im); ov.appendChild(box);
    if(item.url){ box.style.cursor='pointer'; box.onclick=e=>{ e.stopPropagation(); window.open(item.url,'_blank','noopener'); }; } return; }
  const cv=window.document.createElement('canvas'), src=item.kind==='right'?VB.card:(item.src||VB.leftCanvas); cv.width=src.width; cv.height=src.height; cv.style.cssText='max-width:95vw;max-height:88vh;width:auto;height:auto;border:6px solid #111;border-radius:6px;box-shadow:0 0 40px #000'; ov.appendChild(cv);
  const draw=()=>{ try{ const s2=item.kind==='right'?VB.card:(item.live?item.live():src); cv.getContext('2d').drawImage(s2,0,0,cv.width,cv.height); }catch(e){} }; draw(); ov.tm=setInterval(draw,200); }
window.__boardZoom=boardZoom;
function boardHitTest(ndcX,ndcY,cam){ try{ const z=(typeof chPick==='function')?chPick(ndcX,ndcY,cam||camera):null; if(z) return z; }catch(e){} if(!VB.grp) return null; const rc=new THREE.Raycaster(); rc.setFromCamera({x:ndcX,y:ndcY},cam||camera);
  const hits=rc.intersectObjects([VB.left,VB.right,VB.colLm,VB.colRm].filter(Boolean),false); if(!hits.length) return null; const h=hits[0];
  if(h.object===VB.right) return {kind:'right'}; if(h.object===VB.left) return {kind:'left'};
  const ads=h.object.userData.ads||[], i=Math.min(ads.length-1,Math.max(0,Math.floor((1-h.uv.y)*ads.length))); return {kind:'ad', src:ads[i], url:(window.__adLinks||{})[i+(h.object===VB.colRm?3:0)]}; }
function renderBoardRight(){ return; /* DW 2026-11-18: the right screen is the batter card now */ if(!VB.grp || VB.n!==0) return; if(!window.__fixedCam) VB.defCam=camera.clone(); const cam=((window.__fixedCam&&VB.defCam)||camera).clone(); cam.aspect=VB.asp; cam.clearViewOffset(); cam.updateProjectionMatrix();   /* the right screen always shows the Night Field 3D view */
  VB.right.visible=false; const old=renderer.getRenderTarget(); renderer.setRenderTarget(VB.rt); try{ renderer.render(scene,cam); }catch(e){} renderer.setRenderTarget(old); VB.right.visible=true; }
/* the sandbox draws the board's screens live on its own picture: where they land in its camera, plus small copies of both feeds */
function setBoardFeed(o){ try{ if(!o||!VB.grp){ window.__boardFeed=null; return; } const T=THREE, m=new T.Matrix4().makeBasis(new T.Vector3(...o.xa),new T.Vector3(...o.ya),new T.Vector3(...o.za));
  const cam=new T.PerspectiveCamera(o.fov,o.w/o.h,0.5,4000); cam.position.fromArray(o.pos); cam.quaternion.setFromRotationMatrix(m); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const pj=(mesh,u,v)=>{ const g=mesh.geometry.parameters, p=new T.Vector3((u-0.5)*g.width,(0.5-v)*g.height,0); mesh.localToWorld(p); const q=p.project(cam); return [(q.x+1)/2*o.w,(1-q.y)/2*o.h]; };
  const quad=mesh=>({tl:pj(mesh,0,0), tr:pj(mesh,1,0), bl:pj(mesh,0,1)});
  if(!VB.rightCanvas){ VB.rightCanvas=document.createElement('canvas'); VB.rightCanvas.width=VB_LEFT?960:1280; VB.rightCanvas.height=Math.round(VB.rightCanvas.width/VB.aspR); }
  window.__boardFeed={left:VB.left?quad(VB.left):null, right:quad(VB.right), colL:quad(VB.colLm), colR:quad(VB.colRm), adsL:VB.colLm.userData.ads, adsR:VB.colRm.userData.ads, bug:VB.bugMesh?quad(VB.bugMesh):null, bugCanvas:VB.bug, W:o.w, H:o.h, rightCanvas:VB.rightCanvas, rightReady:false, asp:VB.asp};
  try{ VB.rightCanvas.getContext('2d').drawImage(VB.card,0,0,VB.rightCanvas.width,VB.rightCanvas.height); window.__boardFeed.rightReady=true; }catch(e){} }catch(e){ window.__boardFeed=null; } }
function copyBoardRight(){ const bf=window.__boardFeed; if(!bf || bf.rightReady || !VB.card) return; try{ bf.rightCanvas.getContext('2d').drawImage(VB.card,0,0,bf.rightCanvas.width,bf.rightCanvas.height); bf.rightReady=true; }catch(e){} }
/* ---- flag: nylon with sewn stripe seams and a fine weave ---- */
function realFlagMaterial(){
  const W_=988, H_=520, sh=H_/13, c=rCanvas(W_,H_), x=c.getContext('2d');
  for(let i=0;i<13;i++){ x.fillStyle=i%2?'#f4f2ec':'#a8202f'; x.fillRect(0,i*sh,W_,sh+1); }
  const cw=W_*0.4, ch=sh*7; x.fillStyle='#2c2e5c'; x.fillRect(0,0,cw,ch);
  const star=(cx,cy,r)=>{ x.beginPath(); for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, rr=k%2?r*0.382:r; x.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a)); } x.closePath(); x.fill(); };
  for(let r=0;r<9;r++){ const n=r%2?5:6; for(let k=0;k<n;k++){ const cx=cw/12*(r%2?2*k+2:2*k+1), cy=ch/10*(r+1);
    x.fillStyle='rgba(0,0,0,.35)'; star(cx+1,cy+1.2,520*0.0308); x.fillStyle='#f6f4ee'; star(cx,cy,520*0.0308); } }   // embroidered stars sit slightly proud
  x.fillStyle='rgba(0,0,0,.28)'; for(let i=1;i<13;i++) x.fillRect(i<7?cw:0,i*sh-1,W_,2);   // stripe seams
  x.fillRect(cw-1,0,2,ch);
  x.fillStyle='#e9e6dc'; x.fillRect(0,0,14,H_); x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(14,0,2,H_);   // canvas heading at the hoist
  const im=x.getImageData(0,0,W_,H_), d=im.data, Hh=new Float32Array(W_*H_);
  for(let y=0;y<H_;y++) for(let xx=0;xx<W_;xx++){ const k=y*W_+xx, wv=((xx%4<2)^(y%4<2))?1:0, n=rFbm(xx/30,y/30,61,3);
    const f=0.94+0.06*wv+(n-0.5)*0.08; d[k*4]*=f; d[k*4+1]*=f; d[k*4+2]*=f;
    const seam=(y%Math.round(sh))<2?1:0; Hh[k]=wv*0.25+seam*0.8; }
  x.putImageData(im,0,0);
  const map=rTex(c,{rep:false}), nrm=rNormal(Hh,W_,H_,2.5,false);
  return new THREE.MeshPhongMaterial({map, normalMap:nrm, shininess:28, specular:0x262626, side:THREE.DoubleSide}); }
function realFlagPole(px,py,POLE_H){
  const env=realEnv(), al=new THREE.MeshStandardMaterial({color:0xe2e4e8, metalness:1.0, roughness:0.28, envMap:env});
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.62,POLE_H,32), al); pole.position.copy(W(px,py,POLE_H/2)); scene.add(pole);
  const gold=new THREE.MeshStandardMaterial({color:0xd9a93a, metalness:1.0, roughness:0.22, envMap:env});
  const ballT=new THREE.Mesh(new THREE.SphereGeometry(0.75,24,16), gold); ballT.position.copy(W(px,py,POLE_H+1.0)); scene.add(ballT);
  const truck=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.6,24), al); truck.position.copy(W(px,py,POLE_H+0.2)); scene.add(truck);
  const conc=new THREE.MeshLambertMaterial({color:0x6d6c68});
  const base=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.4,1.0,32), conc); base.position.copy(W(px,py,0.5)); scene.add(base);
  const collar=new THREE.Mesh(new THREE.CylinderGeometry(0.85,1.0,1.4,24), al); collar.position.copy(W(px,py,1.6)); scene.add(collar);
  const cleat=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.9,0.25), al); cleat.position.copy(W(px+0.62,py,5)); scene.add(cleat);
  const rope=new THREE.LineBasicMaterial({color:0xbfc2c6, transparent:true, opacity:0.75});
  for(const o of [0.45,0.6]){ const g=new THREE.BufferGeometry().setFromPoints([W(px+o,py,POLE_H-0.2), W(px+0.62,py,5.2)]); scene.add(new THREE.Line(g,rope)); }
}

/* lampburst 2026-12-22 (DW): "If you hit it into the lights it should make the shatter sound, explodes like a little firework of electrical spark",
   "only the lights themselves, not the pole". LAMPS = the lamp banks only, x, y in field feet, square to home; every light builder adds its own. */
const LAMPS=[];
function lampAdd(x,y,h0,h1,w,d,name,glow){ const L=Math.hypot(x,y)||1; LAMPS.push({x,y,h0,h1,w,d,name,glow:glow||null,ux:x/L,uy:y/L}); }
function lampAt(x,y,h){ const B=0.3; for(const o of LAMPS){ const rx=x-o.x, ry=y-o.y; if(Math.abs(rx*o.uy-ry*o.ux)<=o.w/2+B && Math.abs(rx*o.ux+ry*o.uy)<=o.d/2+B && h>=o.h0-B && h<=o.h1+B) return o; } return null; }
/* ---- light towers: 105 ft galvanized steel poles, a rack of 12 floodlights aimed at the field ---- */
function realLightTower(x,y,glowTex){
  const env=realEnv(), grp=new THREE.Group();
  const steel=new THREE.MeshStandardMaterial({color:0xa3a8ae, metalness:0.9, roughness:0.42, envMap:env, fog:false});
  const dark=new THREE.MeshStandardMaterial({color:0x3b3f44, metalness:0.75, roughness:0.5, envMap:env, fog:false});
  const conc=new THREE.MeshLambertMaterial({color:0x5c5b57, fog:false});
  const TOP=96;
  const add=(geo,mat,px,py,pz)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(px,py,pz); grp.add(m); return m; };
  add(new THREE.CylinderGeometry(4.0,4.3,4,24),conc,0,1,0);                                  // concrete pier
  add(new THREE.CylinderGeometry(1.9,2.6,TOP,24),steel,0,TOP/2+2,0);   /* DW: wider, slight taper */                       // tapered pole
  for(const hh of [34,66]){ const r=2.6-0.7*(hh-2)/TOP+0.08; add(new THREE.CylinderGeometry(r,r+0.02,1.2,24),steel,0,hh,0); }   // slip joints
  add(new THREE.CylinderGeometry(0.18,0.18,TOP,8),dark,2.25,TOP/2+2,0.9);                    // conduit up the pole
  add(new THREE.BoxGeometry(2.4,3.4,1.3),dark,0,8,2.95);                                       // electrical cabinet
  for(let k=0;k<40;k++){ const s=add(new THREE.CylinderGeometry(0.06,0.06,0.9,6),steel,0,10+k*2.1, 0); s.rotation.z=Math.PI/2; s.position.x=(k%2?1:-1)*(2.6-k*0.017); s.position.z=-0.2; }  // step bolts
  // crossarms and fixtures: 3 rows x 4, aimed down at the field, lenses face home plate
  const rack=new THREE.Group(); rack.position.set(0,TOP+3,0); rack.scale.setScalar(1.25); grp.add(rack);   // DW: light bank 25% bigger
  const housing=new THREE.MeshStandardMaterial({color:0x4a4f55, metalness:0.6, roughness:0.45, envMap:env, fog:false});
  const lensMat=new THREE.MeshBasicMaterial({color:PARK.day?0x9aa3ab:0xfffbf0, fog:false});   /* melDay: lights off */
  const hot=new THREE.SpriteMaterial({map:glowTex,color:0xfff4dc,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0.9});
  for(let r=0;r<3;r++){ const yy=-3+r*3.6;
    const arm=new THREE.Mesh(new THREE.BoxGeometry(15,0.45,0.45),steel); arm.position.set(0,yy-1.2,0.6); rack.add(arm);
    for(let k=0;k<4;k++){ const xx=-5.4+k*3.6, f=new THREE.Group(); f.position.set(xx,yy,1.5);
      f.rotation.x=0.55+0.12*r; f.rotation.y=(k-1.5)*0.06;                                   // aimed down toward the field
      const hs=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.4,1.7,24,1,true),housing); hs.rotation.x=Math.PI/2; f.add(hs);
      const back=new THREE.Mesh(new THREE.CircleGeometry(1.15,24),housing); back.position.z=-0.85; back.rotation.y=Math.PI; f.add(back);
      const lens=new THREE.Mesh(new THREE.CircleGeometry(1.3,24),lensMat); lens.position.z=0.84; f.add(lens);
      const visor=new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.45,1.2,24,1,true,-Math.PI/2.6,Math.PI*0.77),housing); visor.rotation.x=Math.PI/2; visor.rotation.y=Math.PI; visor.position.z=1.3; f.add(visor);
      const yoke=new THREE.Mesh(new THREE.BoxGeometry(0.25,0.25,1.4),dark); yoke.position.set(0,-1.3,-0.2); f.add(yoke);
      if(!PARK.day){ const s=new THREE.Sprite(hot); s.scale.set(7,7,1); s.position.z=1.2; f.add(s); }
      rack.add(f); } }
  const big=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffefcf,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0.45}));
  big.position.set(0,TOP+5,5); big.scale.set(75,60,1); if(!PARK.day) grp.add(big);
  { const L=Math.hypot(x,y)||1; lampAdd(x-x/L*2.4,y-y/L*2.4,TOP-2.6,TOP+10.2,17,4.5,'the light tower',big); }
  grp.position.copy(W(x,y,0)); grp.lookAt(W(0,0,0));
  scene.add(grp); return grp; }

/* ---- home plate: 3D whitened rubber with black bevelled edges and a little dirt on it ---- */
function realPlate(){
  const h=17/12, w2=8.5/12, sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(w2,w2); sh.lineTo(w2,h); sh.lineTo(-w2,h); sh.lineTo(-w2,w2); sh.lineTo(0,0);
  const c=rCanvas(256,256), g=c.getContext('2d'), im=g.createImageData(256,256), d=im.data, rnd=mulberry(13);
  for(let y=0;y<256;y++) for(let x=0;x<256;x++){ const n=rFbm(x/20,y/20,91,4), dust=Math.max(0,n-0.52)*2.2, i=(y*256+x)*4, f=rHash(x,y,2)*10;
    d[i]=246-f-dust*35; d[i+1]=245-f-dust*55; d[i+2]=240-f-dust*68; d[i+3]=255; }
  g.putImageData(im,0,0); g.strokeStyle='rgba(150,80,60,.35)'; g.lineWidth=1.2; for(let k=0;k<6;k++){ g.beginPath(); let x=rnd()*256, y=rnd()*256; g.moveTo(x,y); for(let s=0;s<5;s++){ x+=rnd()*30-15; y+=rnd()*30-15; g.lineTo(x,y); } g.stroke(); }   // cleat scrapes
  const top=rTex(c,{rep:false}); 
  const geo=new THREE.ExtrudeGeometry(sh,{depth:0.06,bevelEnabled:true,bevelThickness:0.025,bevelSize:0.018,bevelSegments:2});
  geo.computeBoundingBox(); const bb=geo.boundingBox, uv=geo.attributes.uv, p=geo.attributes.position;
  for(let i=0;i<uv.count;i++) uv.setXY(i,(p.getX(i)-bb.min.x)/(bb.max.x-bb.min.x),(p.getY(i)-bb.min.y)/(bb.max.y-bb.min.y));
  const white=new THREE.MeshLambertMaterial({map:top, emissive:0x5c5c5a}), black=new THREE.MeshLambertMaterial({color:0x2e2c2a});
  for(const q of [white,black]){ q.transparent=true; q.polygonOffset=true; q.polygonOffsetFactor=-6; q.polygonOffsetUnits=-6; }   /* drawn after the dirt decal so far cameras can't lose it */
  const m=new THREE.Mesh(geo,[white,black]); m.renderOrder=6; m.rotation.x=-Math.PI/2; m.position.set(0,-0.03,0); scene.add(m);   // shape y = toward the pitcher (-z in three)
}
/* ---- day sky (Melbourne Day, DW 2026-12-15): Florida afternoon blue, paler at the horizon, a few soft fair-weather clouds ---- */
function daySky(){
  const w=2048, h=1024, c=rCanvas(w,h), g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data;
  const stops=PARK.sky||[[0,[58,112,184]],[.28,[86,142,206]],[.42,[132,176,224]],[.49,[190,212,232]],[.505,[200,214,226]],[1,[150,160,170]]];
  const rowCol=v=>{ for(let k=1;k<stops.length;k++) if(v<=stops[k][0]){ const [a,ca]=stops[k-1], [b,cb]=stops[k], u=(v-a)/(b-a), s=u*u*(3-2*u); return ca.map((q,m)=>q+(cb[m]-q)*s); } return stops.at(-1)[1]; };
  const rnd=mulberry(37);
  for(let y=0;y<h;y++){ const v=y/h, base=rowCol(v), band=v>0.22&&v<0.485 ? Math.sin((v-0.22)/0.265*Math.PI) : 0;
    for(let x=0;x<w;x++){ const i=(y*w+x)*4; let cl=0;
      if(band>0 && !PARK.sky){ const n=rFbmT(x/150,y/42,53,w/150,5); cl=Math.max(0,Math.min(1,(n-0.56)*3.2))*band; }
      const jit=(rnd()-0.5)*0.9, sh=1-0.12*cl*cl;   // cloud bottoms a touch grey
      d[i]=base[0]+(248*sh-base[0])*cl+jit; d[i+1]=base[1]+(250*sh-base[1])*cl+jit; d[i+2]=base[2]+(252*sh-base[2])*cl+jit; d[i+3]=255; } }
  g.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1800,48,32), new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false}));
  sky.renderOrder=-1; return sky; }
/* ---- night sky: deep blue-black with light haze over the park, faint stars ---- */
function realSky(){   // drawn pixel by pixel: canvas gradients are dithered, and the dither shows up as a grid when stretched over the sky
  const w=2048, h=1024, c=rCanvas(w,h), g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data;
  const stops=[[0,[1,2,5]],[.3,[3,6,13]],[.43,[10,18,32]],[.49,[24,32,45]],[.505,[13,17,23]],[1,[0,0,0]]];
  const rowCol=v=>{ for(let k=1;k<stops.length;k++) if(v<=stops[k][0]){ const [a,ca]=stops[k-1], [b,cb]=stops[k], u=(v-a)/(b-a), s=u*u*(3-2*u); return ca.map((q,m)=>q+(cb[m]-q)*s); } return [0,0,0]; };
  const rnd=mulberry(31);
  for(let y=0;y<h;y++){ const v=y/h, base=rowCol(v), cloudBand=v>0.28&&v<0.49 ? Math.sin((v-0.28)/0.21*Math.PI) : 0;
    for(let x=0;x<w;x++){ const i=(y*w+x)*4; let k=1;
      if(cloudBand>0){ const n=rFbmT(x/90,y/30,71,w/90,4); k+=Math.max(0,n-0.5)*1.6*cloudBand; }
      const jit=(rnd()-0.5)*0.9;
      d[i]=base[0]*k+jit; d[i+1]=base[1]*k+jit; d[i+2]=base[2]*k*1.02+jit; d[i+3]=255; } }
  for(let n=0;n<900;n++){ const y=(rnd()*h*0.42)|0, x=(rnd()*w)|0, a=(0.12+rnd()*0.45)*(1-y/(h*0.45)), i=(y*w+x)*4;   // a few faint stars
    d[i]+=(220-d[i])*a; d[i+1]+=(228-d[i+1])*a; d[i+2]+=(255-d[i+2])*a; }
  g.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1800,48,32), new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false}));
  sky.renderOrder=-1; return sky; }

let ball, ballShadow, trail, trailPts=[];

// ---- fielders (DW 2026-11-17): video sprites of the #02 infielder; 5 infielders + 3 outfielders, shift by count/hand, play the ball, cutoff ----
/* DW 2026-11-18: uniform colour menus. The sprites are baked in the default colours (batters: red shirt #EC1C28 from DW's photo,
   blue pants, red-white-red piping; fielders: Pantone 3005 C blue shirts). A pick re-tints those exact hues, keeping the shading. */
const UNI_COLORS={ 'Red':[252,18,62], 'Scarlet':[200,16,46], 'Maroon':[122,22,40], 'Orange':[255,128,8], 'Gold':[255,184,28], 'Yellow':[250,224,40],
  'Kelly green':[22,150,70], 'Forest green':[22,84,46], 'Teal':[0,128,128], 'Light blue':[110,170,225], 'Pantone 3005 blue':[0,119,200], 'Royal blue':[36,74,182],
  'Blue':[26,54,146], 'Navy':[20,30,72], 'Purple':[84,42,140], 'Pink':[240,110,170], 'Grey':[140,142,146], 'Black':[34,34,36], 'White':[236,236,232] };
const UNI_DEF={ batShirt:'Navy', batPants:'Navy', batStripe:'Same as shirt', batHat:'Same as shirt', fldShirt:'Light blue', fldPants:'Black', fldStripe:'Same as shirt', fldHat:'Same as shirt', batPipe:'Stripe', batStripe2:'White', fldPipe:'Stripe', fldStripe2:'White' };   /* DW 2026-11-22: per team pants, stripes, hats */
const UNI_SAME=['Same as shirt','Same as pants'];
/* DW 2026-11-24: pants stripe styles. Bands by distance from the drawn stripe's centre line, in units where 'Stripe' (as drawn) is 0..3; [from,to,colour 1|2,signed] */
const PIPE_STYLES={ 'None':[], 'Thin stripe':[[0,1.6,1]], 'Stripe':[[0,3,1]], 'Wide stripe':[[0,5,1]], 'Extra wide stripe':[[0,8,1]],
  'Two thin stripes':[[1.6,3.2,1]], 'Two stripes':[[2,4.6,1]], 'Two wide stripes':[[2.5,6.8,1]], 'Three thin stripes':[[0,1.3,1],[3,4.3,1]],
  'Two colours side by side':[[-4,0,1,1],[0,4,2,1]], 'Two wide colours side by side':[[-7,0,1,1],[0,7,2,1]],
  'Stripe with outline':[[0,2.4,1],[2.4,4.4,2]], 'Wide stripe with outline':[[0,4.4,1],[4.4,6.8,2]], 'Stripe with gap and outline':[[0,2.2,1],[3.6,5,2]] };
function uniPipe(side){ return PIPE_STYLES[UNI[side+'Pipe']]?UNI[side+'Pipe']:'Stripe'; }
function uniStripe2(side){ const t=UNI[side+'Stripe2']; return t==='Same as shirt'?UNI[side+'Shirt']:t==='Same as pants'?UNI[side+'Pants']:t; }

try{ const CA=JSON.parse(localStorage.getItem('sbCapActive')||'null'); if(CA&&Array.isArray(CA.teams)) CA.teams.forEach(ct=>{ const U=ct&&ct.uni; if(!U||!U.rgb) return; for(const k of ['Shirt','Pants','Hat','Stripe','Stripe2']) UNI_COLORS[ct.name+' '+k.toLowerCase()]=U.rgb[k]; const n=U.nPipe|0, b=2.2*(+U.pipeW||1); PIPE_STYLES[ct.name+' piping']=n===0?[]:n===1?[[0,b,1]]:n===2?[[0,b,1],[b,2*b,2]]:[[0,b,1],[b,2*b,2],[2*b,3*b,1]]; }); }catch(e){}   /* DW 2026-12-05 Salary Cap Tournament: drafted uniform colours + piping */

const UNI=(()=>{ let u={}; try{ u=JSON.parse(localStorage.getItem('sbUniform')||'{}'); }catch(e){} if(u.batPants && !u.fldPants) u.fldPants=u.batPants; const o={...UNI_DEF}; for(const k in o) if(UNI_COLORS[u[k]] || (/Stripe|Hat/.test(k) && UNI_SAME.includes(u[k])) || (/Pipe$/.test(k) && PIPE_STYLES[u[k]])) o[k]=u[k]; return o; })();
const UNI0={...UNI};   /* the menu colours: visitors' shirts/pants, home shirts. UNI itself swaps each half inning */
function uniSave(k,v){ try{ const u={...UNI0,[k]:v}; localStorage.setItem('sbUniform',JSON.stringify(u)); }catch(e){} }
/* kind 'bat' = hitters and runners, 'fld' = fielders and the pitcher. Returns a canvas (or the image itself when nothing changes). */
function uniHat(side){ const h=UNI[side+'Hat']; return h==='Same as shirt'?UNI[side+'Shirt']:h==='Same as pants'?UNI[side+'Pants']:h; }
/* menuresume_2026-11-24 */
/* DW 2026-11-24: redraw the pants stripe in another style. The drawn stripe (red edges, light core) is found row by row, then repainted:
   band pixels get the stripe colour (1) or the 2nd colour (2), shaded like the pants beside them; the rest is blended from the pants on each side. */
function uniPipeCell(p,part,W,x0,x1,ya,yb,bands,C1,C2){
  let reachU=0; for(const b of bands) reachU=Math.max(reachU,Math.abs(b[0]),Math.abs(b[1]));
  const runs=[];
  for(let y=ya;y<yb;y++){ const row=y*W; let x=x0;
    while(x<x1){ if(part[row+x]!==2){ x++; continue; }
      let e=x; for(;;){ let n=e+1; while(n<x1 && n-e<=7 && part[row+n]!==2 && part[row+n]!==3 && p[(row+n)*4+3]>=8) n++; if(n<x1 && part[row+n]===2){ e=n; while(e+1<x1 && part[row+e+1]===2) e++; } else break; }
      let a=x, z=e; for(let k=0;k<2 && a-1>=x0 && part[row+a-1]!==3 && p[(row+a-1)*4+3]>=8;k++) a--; for(let k=0;k<2 && z+1<x1 && part[row+z+1]!==3 && p[(row+z+1)*4+3]>=8;k++) z++;
      let L=-1, R=-1; for(let k=a-1;k>=Math.max(x0,a-10);k--) if(part[row+k]===3){ L=k; break; } for(let k=z+1;k<=Math.min(x1-1,z+10);k++) if(part[row+k]===3){ R=k; break; }
      if(L>=0 || R>=0) runs.push([y,a,z,x,e,L,R]); x=z+1; } }
  if(!runs.length) return;
  let ws=runs.map(r=>r[4]-r[3]+1).sort((m,n)=>m-n), wMed=ws[ws.length>>1];
  /* a row where the light core split the stripe into its two red edges: join them back into one stripe */
  for(let k=runs.length-1;k>0;k--){ const A=runs[k-1], B=runs[k]; if(A[0]===B[0] && B[3]-A[4]<=Math.max(8,wMed*1.2)){ A[2]=B[2]; A[4]=B[4]; A[6]=B[6]; runs.splice(k,1); } }
  ws=runs.map(r=>r[4]-r[3]+1).sort((m,n)=>m-n); wMed=ws[ws.length>>1]; const u=Math.max(0.6,wMed/6), reach=Math.ceil(reachU*u)+1;
  for(const [y,a,z,x,e,L0,R0] of runs){ const row=y*W, c=(x+e)/2, L=L0>=0?L0:R0, R=R0>=0?R0:L0, jl=(row+L)*4, jr=(row+R)*4;
    const lo=Math.max(x0,Math.min(a,Math.floor(c-reach))), hi=Math.min(x1-1,Math.max(z,Math.ceil(c+reach)));
    for(let k=lo;k<=hi;k++){ const q=row+k, i=q*4, t0=part[q], inOld=k>=a && k<=z; if(!(inOld || t0===3) || p[i+3]<8) continue;
      const d=(k-c)/u, ad=Math.abs(d); let col=0; for(const b of bands){ if(b[3]?(d>=b[0] && d<b[1]):(ad>=b[0] && ad<b[1])){ col=b[2]; break; } }
      const w=R===L?0:Math.max(0,Math.min(1,(k-L)/(R-L))), mix=ch=>p[jl+ch]*(1-w)+p[jr+ch]*w;
      if(col){ const C=col===2?C2:C1, kp=Math.max(0.45,Math.min(1.15,mix(2)/146))*0.92; p[i]=Math.min(255,C[0]*kp); p[i+1]=Math.min(255,C[1]*kp); p[i+2]=Math.min(255,C[2]*kp); part[q]=7; }
      else if(inOld){ p[i]=mix(0); p[i+1]=mix(1); p[i+2]=mix(2); part[q]=3; } } } }
function uniStripe(side){ const t=UNI[side+'Stripe']; return t==='Same as shirt'?UNI[side+'Shirt']:t==='Same as pants'?UNI[side+'Pants']:t; }
/* kind 'bat' = hitters and runners, 'fld' = fielders and the pitcher. meta = the sheet's frame cells, so the cap (blue above the shirt) and the
   piping (red below the waist) can be told from the pants and the shirt. Returns a canvas (or the image itself when nothing changes). */
function capKeep(part,W,cx,cy,x1,top){ const w=x1-cx, h=top-cy; if(h<=0||w<=0){ return; }
  const m=new Uint8Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const t=part[(y+cy)*W+x+cx]; if(t===4||t===5) m[y*w+x]=1; }
  const r=Math.max(3,Math.round(h>0?(W>0?Math.min(14,Math.max(3,(top-cy)*0.035)):3):3));
  const pass=(src,horiz,isMin)=>{ const o=new Uint8Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let v=isMin?1:0; for(let k=-r;k<=r;k++){ const xx=horiz?x+k:x, yy=horiz?y:y+k; const s=(xx<0||yy<0||xx>=w||yy>=h)?0:src[yy*w+xx]; if(isMin){ if(!s){ v=0; break; } } else if(s){ v=1; break; } } o[y*w+x]=v; } return o; };
  const er=pass(pass(m,true,true),false,true);
  const lab=new Int32Array(w*h); let best=0, bestN=0, n=0;
  for(let i=0;i<w*h;i++){ if(!er[i]||lab[i]) continue; n++; let c=0; const st=[i]; lab[i]=n; while(st.length){ const j=st.pop(); c++; const x=j%w, y=(j-x)/w; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const xx=x+dx, yy=y+dy; if(xx<0||yy<0||xx>=w||yy>=h) continue; const k=yy*w+xx; if(er[k]&&!lab[k]){ lab[k]=n; st.push(k); } } } if(c>bestN){ bestN=c; best=n; } }
  const core=new Uint8Array(w*h); if(best) for(let i=0;i<w*h;i++) if(lab[i]===best) core[i]=1;
  const keep=pass(pass(core,true,false),false,false), keep2=pass(pass(keep,true,false),false,false);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const q=(y+cy)*W+x+cx, t=part[q]; if(t===4||t===5) part[q]=(m[y*w+x]&&(keep[y*w+x]||(t===4&&keep2[y*w+x])))?4:0; } }   /* DW 2026-11-22: cap = the one thick blue blob above the shirt (an erosion wipes out the thin bat), so the bat keeps its own colours */
function uniRecolor(img, kind, meta){
  const lift=col=>{ const m=Math.max(...col); return m<70?col.map(v=>v+(70-m)*0.6):col; };   // dark colours keep a little shading
  if(kind!=='bat'){ if(UNI.fldShirt==='Pantone 3005 blue') return img; const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(img,0,0); c.src=img.src||('uni:'+Math.random()); if(img.__s) c.__s=img.__s;
    const d=g.getImageData(0,0,c.width,c.height), p=d.data, S=lift(UNI_COLORS[UNI.fldShirt]); for(let i=0;i<p.length;i+=4){ if(p[i+3]<8) continue; const r=p[i], gg=p[i+1], b=p[i+2]; if(b>1.35*gg && b>4*r+5 && gg>0.4*b && b>25){ const k=b/200; p[i]=Math.min(255,S[0]*k); p[i+1]=Math.min(255,S[1]*k); p[i+2]=Math.min(255,S[2]*k); } }
    g.putImageData(d,0,0); return c; }
  const shN=UNI.batShirt, paN=UNI.batPants, haN=uniHat('bat'), stN=uniStripe('bat'), piN=uniPipe('bat'), st2N=uniStripe2('bat');
  const chSh=shN!=='Red', chPa=paN!=='Blue', chHa=haN!=='Blue', chSt=stN!=='Red';   /* the sprites are drawn red shirt + red piping, blue pants + blue cap */
  if(!chSh && !chPa && !chHa && !chSt && piN==='Stripe') return img;
  const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(img,0,0); c.src=img.src||('uni:'+Math.random()); if(img.__s) c.__s=img.__s;
  const W=c.width, H=c.height, d=g.getImageData(0,0,W,H), p=d.data;
  const S=lift(UNI_COLORS[shN]), P=lift(UNI_COLORS[paN]), HA=lift(UNI_COLORS[haN]||UNI_COLORS[paN]), ST=lift(UNI_COLORS[stN]||UNI_COLORS[shN]);
  const isRed=i=>{ const r=p[i], gg=p[i+1], b=p[i+2]; return p[i+3]>=8 && r>2.2*gg+4 && r>2.2*b+4 && r>25; }, isBlue=i=>{ const r=p[i], gg=p[i+1], b=p[i+2]; return p[i+3]>=8 && b>1.7*gg && b>2.2*r && b>25; };
  /* per pixel part: 1 shirt, 2 stripe, 3 pants, 4 cap */
  const part=new Uint8Array(W*H);
  const cells=(meta&&meta.length)?meta.map(m=>[m[0],m[1],m[2],m[3]]):[[0,0,W,H]];
  for(const [cx,cy,cw,ch] of cells){ const x1=Math.min(W,cx+cw), y1=Math.min(H,cy+ch); let shirtTop=-1, pantsTop=-1; const need=Math.max(4,cw*0.05);
    if(meta){ for(let y=cy;y<y1;y++){ let nr=0, nb=0; for(let x=cx;x<x1;x++){ const i=(y*W+x)*4; if(isRed(i)) nr++; else if(isBlue(i)) nb++; }
        if(shirtTop<0 && nr>=need) shirtTop=y; else if(shirtTop>=0 && pantsTop<0 && nb>=need*1.5 && y>shirtTop+ch*0.12) { pantsTop=y; break; } } }
    for(let y=cy;y<y1;y++) for(let x=cx;x<x1;x++){ const q=y*W+x, i=q*4;
      if(isRed(i)) part[q]=(pantsTop>=0 && y>pantsTop+3)?2:1;
      else if(isBlue(i)) part[q]=(shirtTop>=0 && y<shirtTop)?4:3;
      else if(shirtTop>=0 && y<shirtTop && p[i+3]>=8 && p[i+2]>p[i]+28 && p[i+2]>p[i+1]+12) part[q]=5; } capKeep(part,W,cx,cy,x1,shirtTop);
    if(pantsTop>=0 && !(piN==='Stripe' && !chSt && !chPa)) uniPipeCell(p,part,W,cx,x1,pantsTop+4,y1,PIPE_STYLES[piN],ST,lift(UNI_COLORS[st2N]||[236,236,232])); }   /* the cap's lighter blue (sheen); bat graphics left alone */
  const put=(i,col,k)=>{ p[i]=Math.min(255,col[0]*k); p[i+1]=Math.min(255,col[1]*k); p[i+2]=Math.min(255,col[2]*k); };
  let M=null;
  for(let q=0;q<W*H;q++){ const t=part[q]; if(!t) continue; const i=q*4, r=p[i], b=p[i+2];
    if(t===1){ if(!chSh) continue; (M||(M=new Uint8Array(W*H)))[q]=1; put(i,S,(Math.max(0,Math.min(1,(r-150)/102))*0.75+0.25)*0.85); }
    else if(t===2){ if(chSt) put(i,ST,(Math.max(0,Math.min(1,(r-150)/102))*0.75+0.25)*0.85); }
    else if(t===3){ if(chPa) (Math.max(...UNI_COLORS[paN])<60?put(i,UNI_COLORS[paN],Math.min(1,b/200)):put(i,P,b/146));   /* DW 2026-12-01: black pants stay black */ }
    else if(t===4){ if(chHa) put(i,HA,b/146); } }
  if(M){ const fix=[]; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const q=y*W+x, i=q*4; if(M[q] || p[i+3]<8) continue; const r=p[i], gg=p[i+1], b=p[i+2], mx=Math.max(gg,b), e=r-mx; if(e<18 || b<gg-4) continue;
      let near=false; for(let dy=-3;dy<=3&&!near;dy++){ const yy=y+dy; if(yy<0||yy>=H) continue; for(let dx=-3;dx<=3;dx++){ const xx=x+dx; if(xx>=0&&xx<W&&M[yy*W+xx]){ near=true; break; } } }
      if(near) fix.push(i,e,mx); }
    for(let n=0;n<fix.length;n+=3){ const i=fix[n], w=fix[n+1]/252, mx=fix[n+2]; p[i]=Math.min(255,mx+S[0]*w); p[i+1]=Math.min(255,p[i+1]+S[1]*w); p[i+2]=Math.min(255,p[i+2]+S[2]*w*0.6); } }
  g.putImageData(d,0,0); return c; }
function uniMenus(onPick){   // fills any <select class="uniSel" data-k="batShirt|batPants|batStripe|batHat|fld...">
  return el=>{ el.innerHTML=(/Pipe$/.test(el.dataset.k)?Object.keys(PIPE_STYLES):(/Stripe|Hat/.test(el.dataset.k)?UNI_SAME:[]).concat(Object.keys(UNI_COLORS))).map(n=>`<option>${n}</option>`).join(''); el.value=UNI[el.dataset.k]; el.onchange=()=>{ uniSave(el.dataset.k, el.value); onPick(); }; }; }

const RUNA={"ready": {"n": 18, "cols": 18, "rows": 1, "wpx": 386, "hpx": 676, "cx": [0.699, 0.6653, 0.6285, 0.5859, 0.5542, 0.526, 0.5086, 0.4939, 0.4836, 0.4773, 0.4743, 0.4652, 0.444, 0.4277, 0.4217, 0.4091, 0.3953, 0.4137], "src": __MEDIA["field3d_33_16"]}, "move_right": {"n": 14, "cols": 11, "rows": 2, "wpx": 1044, "hpx": 689, "cx": [0.7637, 0.7703, 0.7772, 0.7837, 0.7841, 0.7743, 0.7562, 0.7214, 0.6732, 0.6002, 0.5055, 0.4431, 0.375, 0.3079], "src": __MEDIA["field3d_33_17"]}, "dive_right": {"n": 26, "cols": 9, "rows": 3, "wpx": 1209, "hpx": 482, "cx": [0.7572, 0.7233, 0.6828, 0.6506, 0.6031, 0.3743, 0.3511, 0.3298, 0.287, 0.2724, 0.2546, 0.2372, 0.2266, 0.2142, 0.2009, 0.1891, 0.1773, 0.1676, 0.1604, 0.1526, 0.1476, 0.1397, 0.1328, 0.1284, 0.1253, 0.1246], "src": __MEDIA["field3d_33_18"]}, "getup": {"n": 6, "cols": 6, "rows": 1, "wpx": 315, "hpx": 495, "cx": [0.4963, 0.4847, 0.4771, 0.4753, 0.4777, 0.4731], "src": __MEDIA["field3d_33_19"]}, "throw": {"n": 13, "cols": 13, "rows": 1, "wpx": 594, "hpx": 714, "cx": [0.4734, 0.4708, 0.4749, 0.4916, 0.5089, 0.5243, 0.5233, 0.5138, 0.5345, 0.5379, 0.5491, 0.5468, 0.551], "src": __MEDIA["field3d_33_20"]}};   /* DW: runners wear orange shirts and black pants */
const INF={"ready": {"n": 18, "cols": 18, "rows": 1, "wpx": 386, "hpx": 676, "cx": [0.699, 0.6653, 0.6285, 0.5859, 0.5542, 0.526, 0.5086, 0.4939, 0.4836, 0.4773, 0.4743, 0.4652, 0.444, 0.4277, 0.4217, 0.4091, 0.3953, 0.4137], "src": __MEDIA["field3d_33_21"]}, "move_right": {"n": 14, "cols": 11, "rows": 2, "wpx": 1044, "hpx": 689, "cx": [0.7637, 0.7703, 0.7772, 0.7837, 0.7841, 0.7743, 0.7562, 0.7214, 0.6732, 0.6002, 0.5055, 0.4431, 0.375, 0.3079], "src": __MEDIA["field3d_33_22"]}, "dive_right": {"n": 26, "cols": 9, "rows": 3, "wpx": 1209, "hpx": 482, "cx": [0.7572, 0.7233, 0.6828, 0.6506, 0.6031, 0.3743, 0.3511, 0.3298, 0.287, 0.2724, 0.2546, 0.2372, 0.2266, 0.2142, 0.2009, 0.1891, 0.1773, 0.1676, 0.1604, 0.1526, 0.1476, 0.1397, 0.1328, 0.1284, 0.1253, 0.1246], "src": __MEDIA["field3d_33_23"]}, "getup": {"n": 6, "cols": 6, "rows": 1, "wpx": 315, "hpx": 495, "cx": [0.4963, 0.4847, 0.4771, 0.4753, 0.4777, 0.4731], "src": __MEDIA["field3d_33_24"]}, "throw": {"n": 13, "cols": 13, "rows": 1, "wpx": 594, "hpx": 714, "cx": [0.4734, 0.4708, 0.4749, 0.4916, 0.5089, 0.5243, 0.5233, 0.5138, 0.5345, 0.5379, 0.5491, 0.5468, 0.551], "src": __MEDIA["field3d_33_25"]}};   // per animation: atlas (cols x rows), full-size frame px, body centre per frame
const FT_PX=6.2/640;       // the player is ~6.2 ft tall; ~640 px in the full-size frames
const AFPS={ready:10, move_right:15, dive_right:22, getup:9, throw:14};
const RUN_LOOP=[5,6,7,8,9,10,11,12,13];   // the running stride part of the move
const BASES={W:[0,106,'2nd'], A:[-53,53,'3rd'], D:[53,53,'1st'], S:[0,50,'the pitcher'], X:[0,0,'home']};
const SPOTS={ '3B':[-58.5,65.5,'IF']   /* DW 2026-11-25: 5 ft closer to the line */, 'SS':[-42,118,'IF'],   /* DW 2026-11-19: shortstop 4 ft toward third */ 'MI':[8,127,'IF'], '2B':[40,114,'IF'], '1B':[58.5,65.5,'IF'], 'LF':[-157,243,'OF'], 'CF':[0,292,'OF'], 'RF':[157,243,'OF'], 'C':[0,-6,'C'], 'P':[0,50,'P'], 'R':[3,0.7,'R'] , 'R1':[53,53,'BR'], 'R2':[0,106,'BR'], 'R3':[-53,53,'BR']};
const BASE_FT=[70,75,80,85,90].includes(+window.__baseFt)?+window.__baseFt:75, BK=BASE_FT/75; if(BK!==1){ for(const k of ['W','A','D']){ BASES[k][0]*=BK; BASES[k][1]*=BK; } for(const k of ['3B','SS','MI','2B','1B','R1','R2','R3']){ SPOTS[k][0]*=BK; SPOTS[k][1]*=BK; } }   /* the infielders play the same spots relative to the bags */
   // R = the batter running to 1st; DW 2026-11-17: LF/RF 20 ft closer to the lines, then another 20 ft (DW: still too far off)
const FIELDERS={bases:[null,null,null,null], on:true, list:[], align:{strikes:1, hand:1}, target:null, play:null};
let OF_2K_SHIFT=7;
function alignSpot(pos){
  let [x,y,kind]=SPOTS[pos]; const al=FIELDERS.align;
  if(pos==='MI') x = al.hand>0 ? 8 : -8;          // DW: right side of 2nd vs lefties, left side vs righties
  if(al.strikes>=2 && ['3B','1B','LF','RF'].includes(pos)){   // DW: two strikes -> corner infielders 15 ft more off the line; LF/RF came too far, so they move 7 ft
    const r=Math.hypot(x,y), th=Math.atan2(x,y), nt=th-Math.sign(th)*(['LF','RF'].includes(pos)?OF_2K_SHIFT:15)/r; x=r*Math.sin(nt); y=r*Math.cos(nt); }
  return [x,y,kind];
}
function setAlign(o){ Object.assign(FIELDERS.align,o||{}); if(!FIELDERS.play) resetFielders(); }
function buildFielders(){
  const geo=new THREE.PlaneGeometry(1,1); geo.translate(0.5,0.5,0);
  const mkT=(src,k,run)=>{ const img=new Image(); const t=new THREE.Texture(img); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; img.onload=()=>{ const im0=window.__phone?shrinkImg(img,2048):img;   /* phonemem3 2026-12-13 */ (window.__uniTex=window.__uniTex||[]).push({t,img:im0,kind:run?'bat':'fld',run}); const rc=uniRecolor(im0,run?'bat':'fld'); t.image=rc; t.needsUpdate=true; FIELDERS.list.forEach(f=>{ if(!!f.isRun===run) f.mats[k].map.needsUpdate=true; }); }; img.src=src; return t; };
  const texs={}, rtexs={}; for(const k in INF){ texs[k]=mkT(INF[k].src,k,false); rtexs[k]=mkT((RUNA[k]||INF[k]).src,k,true); }
  const shTex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), gr=g.createRadialGradient(32,32,4,32,32,32);
    gr.addColorStop(0,'rgba(0,0,0,.6)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })();
  let k=0;
  for(const pos of Object.keys(SPOTS)){
    const isRun=['R','BR'].includes(SPOTS[pos][2]), TX=isRun?rtexs:texs;
    const mats={}; for(const a in INF){ const t=TX[a].clone(); t.source=TX[a].source; t.repeat.set(1/INF[a].cols,1/INF[a].rows); mats[a]=new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:0.35,color:0xdcdcd6,side:THREE.DoubleSide}); }
    const grp=new THREE.Group(), mesh=new THREE.Mesh(geo,mats.ready); mesh.renderOrder=7; grp.add(mesh); scene.add(grp);
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(4,2.4),new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.renderOrder=5; scene.add(sh);
    if(!['C','P','R'].includes(SPOTS[pos][2])){ mesh.layers.enable(2); sh.layers.enable(2); }   // no catcher in the sandbox picture: he'd stand in front of its camera
    FIELDERS.list.push({isRun, r:ROSTER[pos]||null, pos, kind:SPOTS[pos][2], grp, mesh, sh, mats, x:0, y:0, anim:'ready', fi:(k*5)%18, acc:Math.random(), flip:false, once:null, run:null}); k++;
  }
  resetFielders();
}
function resetFielders(){ for(const f of FIELDERS.list){ const [x,y]=alignSpot(f.pos); f.x=x; f.y=y; f.v=0; f.run=null; f.task=null; f.toBag=null; f.relayed=false; f.animRate=1; if(f.kind==='R'){ f.running=false; f.x=FIELDERS.align.hand>0?3:-3; f.y=0.7; } if(f.kind==='BR'){ const b=+f.pos[1]; f.base=b; { const c=BASEXY[b], n=BASEXY[b+1], l=Math.hypot(n[0]-c[0],n[1]-c[1]); f.x=c[0]+(n[0]-c[0])/l; f.y=c[1]+(n[1]-c[1])/l; }   /* DW 2026-11-20: he waits on the edge of the bag nearest the next base */ f.on=!!FIELDERS.bases[b]; f.running=false; } setAnim(f,'ready',false); } }
function setAnim(f,a,once,flip){ f.anim=a; f.fi=a==='ready'?Math.floor(Math.random()*18):0; f.acc=0; f.once=once?{}:null; if(flip!==undefined) f.flip=flip; f.mesh.material=f.mats[a]; f.diveBase=null; }
function camRight(){ const e=camera.matrixWorld.elements; const v=new THREE.Vector2(e[0],e[2]); return v.normalize(); }   // camera's right, in three.js x/z
function screenDir(f,tx,ty){ const cr=camRight(); const d=W(tx,ty).sub(W(f.x,f.y)); return Math.sign(d.x*cr.x+d.z*cr.y)||1; }   // +1 = toward screen right
function drawFielder(f){
  let anim=f.anim;
  if(f.kind==='C' && anim==='ready'){ anim='getup'; f.mesh.material=f.mats.getup; }   // DW: catcher was too big standing; he sits in his crouch (the kneeling frame, seen from behind)
  const A=INF[anim]; let i=f.kind==='C'&&f.anim==='ready'?0:f.fi;
  if(anim==='ready'){ const n=A.n, p=i%(2*n-2); i=p<n?p:2*n-2-p; }        // ping-pong idle
  else if(anim==='move_right') i=RUN_LOOP[i%RUN_LOOP.length];
  else i=Math.min(i,A.n-1);
  const r=Math.floor(i/A.cols), c=i%A.cols, t=f.mesh.material.map; t.offset.set(c/A.cols, 1-(r+1)/A.rows);
  const SC=f.kind==='OF'?1.2:f.kind==='C'?0.85:1;   // DW: outfielders looked a bit small; catcher too big
  const wft=A.wpx*FT_PX*SC, hft=A.hpx*FT_PX*SC, anc=(anim==='dive_right'?A.cx[0]:A.cx[i]);
  f.mesh.scale.set(wft,hft,1); f.mesh.position.x=-anc*wft;
  const lefty=f.r&&f.r.lefty&&(anim==='ready'||anim==='getup');   // DW: Joey Miller and Brandon Yoder throw lefty (mirrored when standing)
  f.grp.scale.x=(f.flip!==lefty)?-1:1; f.grp.position.copy(W(f.x,f.y,0));
  f.grp.rotation.y=Math.atan2(camera.position.x-f.grp.position.x, camera.position.z-f.grp.position.z);
  // shadow under the body (the dive carries the body sideways inside the frame)
  let sx=f.x, sy=f.y; if(f.anim==='dive_right'){ const cr=camRight(), off=(A.cx[i]-A.cx[0])*wft*(f.flip?-1:1); sx+=cr.x*off; sy+=-cr.y*off; }
  f.sh.position.copy(W(sx,sy,0.06)); f.sh.scale.set(f.anim==='dive_right'?2:1,1,1); f.sh.rotation.z=f.anim==='dive_right'?-Math.atan2(-camRight().y,camRight().x):0;
}
function animDone(f){ return f.once && f.fi>=INF[f.anim].n-1; }
function landDive(f){ const A=INF.dive_right, cr=camRight(), off=(A.cx[A.n-1]-A.cx[0])*A.wpx*FT_PX*(f.flip?-1:1); f.x+=cr.x*off; f.y+=-cr.y*off; }

/* ---- the play: who goes, who dives, who cuts it off ---- */
// DW: fielders run at the speed of their Range rating. Everyone is B (average) for now. 99 = Elite+ (~26 ft/s), 50 = B (~20 ft/s), 1 = Rec- (~14 ft/s)
const RANGE_GRADE={'Elite':95,'A':75,'B':50,'C':35,'D':22,'Rec':8}; let RANGE_DEFAULT='B';
function rangeSpeed(f){ const v=(f&&f.r)?(f.r.field??f.r.range):RANGE_GRADE[RANGE_DEFAULT]; return (12+14.5*Math.pow(Math.max(0,v)/99,1.2))*(window.__dT?window.__dT.speed:1); }   /* level 30 = 26.5 ft/s, 25 = 23.6, 20 = 20.8, 15 = 18.1 */   /* DW 2026-11-20: his range is his fielding-by-position rating */   // Range: 99 ~26 ft/s, 85 ~24, 45 ~19
/* DW 2026-11-18 (OBP far too low): fielders don't start at full speed. They build up to their range speed (about 1.5 s), so the
   distance they can cover in a given time is real, and they never go faster than their range speed */
let ACCEL=17;   /* DW 2026-11-25: the infield drill can tune it */   // ft/s/s
function coverTime(f,dd){ if(dd<=0) return 0; const v=rangeSpeed(f), ta=v/ACCEL, da=0.5*v*ta; return dd<=da ? Math.sqrt(2*dd/ACCEL) : ta+(dd-da)/v; }
function coverDist(f,tt){ if(tt<=0) return 0; const v=rangeSpeed(f), ta=v/ACCEL; return tt<ta ? 0.5*ACCEL*tt*tt : v*(tt-ta/2); }
let PLAYSTEP=0;
function runStep(f,dt){ if(f.vStep!==PLAYSTEP-1 && f.vStep!==PLAYSTEP) f.v=0; f.vStep=PLAYSTEP; f.v=Math.min(rangeSpeed(f),(f.v||0)+ACCEL*dt); return f.v*dt; }   // stops = starts again from a standstill
function reactT(f){ const v=(f&&f.r)?f.r.firstStep:50; return (0.45-0.25*v/99)*(window.__dT?window.__dT.react:1); }                       // First Step
function diveReach(f){ const v=(f&&f.r)?f.r.diving:50; return (6+5*v/99)*(window.__dT?window.__dT.dive:1); }                              // Diving: how far the dive reaches
function errChance(f, air){ window.__lastHard=!air && !!arguments[2] && !(f&&f.kind==='OF'); /* DW 2026-11-22 catch rates: fly ball caught 98% at level 30 (Elite+), grounder fielded clean 95%, 1% less per level down (99 = level 30 ... 1 = level 1). Position fielding rating. Same-class teams. */
  if(air && f && f.kind!=='OF'){ let w=0; try{ w=WIND.mph||0; }catch(e){} return GM.ifPop0+(w>=GM.windyMph?GM.ifPopWind:0); }   /* DW 2026-11-22 infield popups */
  const v=(f&&f.r)?(f.r.field??f.r.fielding??50):50, below=Math.max(0,Math.min(29,Math.round((99-v)/(98/29)))); return (air?GM.flyMiss0:(arguments[2]?GM.gbHardMiss0:GM.gbMiss0))+GM.missPerLevel*below; }
const GM={ ifPop0:0.01, ifPopWind:0.05, windyMph:10, flyMiss0:0.02, gbMiss0:0.05, gbHardMiss0:0.20, throwMiss0:0.03, throwPerLevel:0.0025, missPerLevel:0.01 };
window.__GM=GM;   /* test hook */
function errFlash(f,cp,p,kind,k){ p*=0.75;   /* DW 2026-11-25: 25% fewer errors */ try{ const nm=String((typeof NAME!=='undefined'&&NAME[f.pos])||f.pos||'').replace(/ \(.*\)/,'');
    const lab=kind==='throw'?'Throw':kind==='wall'?'Off the wall':(cp&&cp.air)?'Catch':'Fielding';
    try{ const L=window.__errL||(window.__errL=[]), last=nm.split(' ').slice(-1)[0]||nm, bn={D:'1st',W:'2nd',A:'3rd',X:'home',S:'the pitcher'}[k]||'';
      L.push(last+' '+(kind==='throw'?'throw'+(bn?' to '+bn:''):kind==='wall'?'off the wall':(cp&&cp.air)?(f.kind==='OF'?'catch':'popup catch'):(window.__lastHard?'hard grounder':'grounder'))+' '+(p*100).toFixed(2).replace(/0+$/,'').replace(/\.$/,'')+'%'); }catch(e){}
    const D=(globalThis.top&&globalThis.top.document)||globalThis.document; let el=D.getElementById('errFlash'); if(!el){ el=D.createElement('div'); el.id='errFlash'; el.style.cssText="position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:9999;pointer-events:none;padding:6px 16px;border-radius:8px;background:rgba(10,14,20,.88);color:#ff4d5a;font:800 20px/1 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.05em;box-shadow:0 3px 12px rgba(0,0,0,.5);transition:opacity .4s"; D.body.appendChild(el); }
    el.textContent=lab+' error chance: '+(p*100).toFixed(p<0.1?1:0).replace(/\.0$/,'')+'% · '+nm; el.style.opacity='1'; clearTimeout(el._t); el._t=setTimeout(()=>{ el.style.opacity='0'; },2600); }catch(e){} return p; }   /* DW 2026-11-22: show the chance on every play */
function errList(){ const L=window.__errL||[]; window.__errL=[]; if(!L.length) return;   /* DW 2026-11-23: every error chance on the play, while the next batter gets set */
  const D=(globalThis.top&&globalThis.top.document)||globalThis.document; let el=D.getElementById('errList'); if(!el){ el=D.createElement('div'); el.id='errList'; el.style.cssText="position:fixed;left:50%;top:40px;transform:translateX(-50%);z-index:9999;pointer-events:none;max-width:92vw;text-align:center;padding:6px 14px;border-radius:8px;background:rgba(10,14,20,.85);color:#e8eef5;font:700 17px/1.25 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.03em;box-shadow:0 3px 12px rgba(0,0,0,.5);transition:opacity .4s"; D.body.appendChild(el); }
  el.textContent='Error chances: '+L.join(' · '); el.style.opacity='1'; clearTimeout(el._t); el._t=setTimeout(()=>{ el.style.opacity='0'; },6000); }
function levelsBelow(v){ return Math.max(0,Math.min(29,Math.round((99-(v??50))/(98/29)))); }   /* DW 2026-11-22: game math, mirrored on the Game Math tab of his sheet */   // position Fielding + Hands
function armSpeed(f){ const v=(f&&f.r)?f.r.arm:50; return (36+72*Math.pow(Math.max(0,v)/99,1.4))*(window.__dT&&window.__dT.arm||1); }   /* DW 2026-11-21: all levels 10 ft/s (7 mph) slower. level 30 = 108 ft/s (73 mph), 25 = 91, 20 = 76, 15 = 62, 10 = 50 */                                 // Arm: 99 ~110 ft/s (75 mph), 45 ~83 ft/s
let REACT=0.3, SPD={IF:21, OF:24}, REACH=3.5, DIVE=9, CATCH_H=7.5, DIVE_H=4, IF_R=175;
function passiveMove(P,tp){ if(!tp) return; P.cover=P.cover||{};
  if(Math.hypot(tp.x,tp.y)>150){ const of=FIELDERS.list.filter(f=>f.kind==='OF').sort((a,b)=>Math.hypot(a.x-tp.x,a.y-tp.y)-Math.hypot(b.x-tp.x,b.y-tp.y))[0];
    P.ofPick={x:tp.x,y:tp.y}; P.cutFor=of&&of.pos; const used=new Set(FIELDERS.list.filter(f=>f.task&&f.kind==='IF').map(f=>f.pos)); const cut=pickCutoff(P,used); if(cut && !cut.task){ P.cutter=cut; cut.task={type:'cut', at:0.15}; } }
  assignCover(P);
  for(const f of FIELDERS.list){ if(f.task || !(f.kind==='IF'||f.kind==='OF')) continue; const dx=tp.x-f.x, dy=tp.y-f.y, d=Math.hypot(dx,dy)||1, go=Math.min(f.kind==='OF'?40:25, d*0.35); f.task={type:'chase', tx:f.x+dx/d*go, ty:f.y+dy/d*go, stop:0}; } }   /* the rest drift over to back up the play */
/* everybody else does his job: bases covered, cutoff man out, so a homer or a foul looks like any other ball until it is decided */
function foulRoom(s){ const a=Math.abs(Math.atan2(s.x,s.y)*180/Math.PI); if(a<=45) return true; const r=Math.hypot(s.x,s.y), e=(a-45)*Math.PI/180;
  if(s.y<-22) return false;   /* the backstop */ return r*Math.sin(e)<=38 && r*Math.cos(e)<=fenceR(s.x<0?-45:45)-2; }   /* foul ground runs about 38 ft out from the lines (Claude's figure) */
function inPlay(x,y){ const a=Math.atan2(x,y)*180/Math.PI, r=Math.hypot(x,y);
  if(Math.abs(a)<=45){ const R=fenceR(a)-3; return r>R?[x*R/r,y*R/r]:[x,y]; }
  const s=x<0?-1:1, e=(Math.abs(a)-45)*Math.PI/180, along=Math.max(0,Math.min(r*Math.cos(e), fenceR(45*s)-3)), off=Math.min(r*Math.sin(e), 36), c=Math.SQRT1_2;
  let X=s*c*along+s*c*off, Y=c*along-c*off; if(Y<-20){ Y=-20; } return [X,Y]; }   /* stays inside the fence and in foul ground (about 38 ft off the lines) */
let ROB=null; const LEAP_H=10.6;   /* DW 2026-11-26: top of a leap at the wall, glove up (about 7.5 ft standing reach plus a 3 ft jump; Claude's figure) */
function leapFind(fl){ const S=fl.samples, L=fl.landed; let best=null;
  for(const s of S){ if(s.t<0.6) continue; if(L && s.t>=L.t-0.02) break; if(fl.wallAt && s.t>=fl.wallAt.t) break;
    const a=Math.atan2(s.x,s.y)*180/Math.PI; if(Math.abs(a)>45) continue; const R=fenceR(a), r=Math.hypot(s.x,s.y);
    if(r<R-6) continue; if(r>R+1.8) break; if(s.h<=CATCH_H || s.h>LEAP_H) continue;
    const k=Math.min(r,R-1.5)/(r||1), sx=s.x*k, sy=s.y*k;
    for(const f of FIELDERS.list){ if(f.kind!=='OF') continue; const need=reactT(f)+coverTime(f,Math.max(0,Math.hypot(sx-f.x,sy-f.y)-1));
      if(need<=s.t-0.75 && (!best || s.h<best.s.h)) best={f,s,stand:{x:sx,y:sy},need,over:r>R}; } }
  return best; }
function leapOdds(c){ const R=c.f.r||{}, fld=((R.field??R.fielding)??50)/99, rg=(R.range??50)/99, hi=(c.s.h-CATCH_H)/(LEAP_H-CATCH_H);
  return Math.max(0.12, Math.min(0.85, 0.3+0.35*fld+0.2*rg-0.25*hi-(c.over?0.15:0))); }   /* Claude's figures: higher and over the fence is harder */
function leapPlan(fl,c){ ROB=c; let P; try{ P=planPlay0(fl); }finally{ ROB=null; } if(!P || P.passive) return P;
  P.leap=true; if(P.fielder && P.fielder.task){ P.fielder.task.tx=c.stand.x; P.fielder.task.ty=c.stand.y; } return P; }
window.__dbCheerMs=function(S,tc,L){ try{ if((window.__lastCarry||0)>=420){ for(const q of S){ const a=Math.atan2(q.x,q.y)*180/Math.PI; if(Math.hypot(q.x,q.y)>=0.5*fenceR(Math.max(-45,Math.min(45,a)))) return Math.max(250,q.t*1000); } } }catch(e){} return Math.max(700,((tc!=null?tc:L.t)-1.2)*1000); };   /* DW 2026-12-05 hitsnd: big crack = cheer at halfway out */
function planPlay(fl){ try{ if((window.__derbyOn||window.__bpOn) && fl && fl.hr && !fl.foul && !fl.__cheer && window.__dbCheerFly && fl.samples && fl.samples.length){ fl.__cheer=true; const S2=fl.samples; let tc=null; for(const q of S2){ const a=Math.atan2(q.x,q.y)*180/Math.PI; if(Math.hypot(q.x,q.y)>=fenceR(Math.max(-45,Math.min(45,a)))){ tc=q.t; break; } } const L=fl.landed||S2[S2.length-1]; window.__dbCheerFly(Math.hypot(L.x,L.y), window.__dbCheerMs(S2,tc,L));   /* DW 2026-12-05 pullpow: a little earlier */ } }catch(e){}   /* DW 2026-12-02: cheer as it goes out */
  if(!fl.foul) return planLeap(fl);
  const L=fl.landed, air=fl.samples.filter(s=>s.t>=0.12 && s.h<=CATCH_H && (!L||s.t<L.t-0.02) && foulRoom(s));
  let can=false; for(const f of FIELDERS.list){ if(!(f.kind==='IF'||f.kind==='OF')) continue; for(const s of air){ if(reactT(f)+coverTime(f,Math.hypot(s.x-f.x,s.y-f.y)-REACH)<=s.t){ can=true; break; } } if(can) break; }
  if(can){ const P=planPlay0(Object.assign({},fl,{foul:false, samples:fl.samples.filter(s=>(!L||s.t<L.t-0.02) ? foulRoom(s) : false).concat(L?[]:[])}));
    if(P && !P.passive && P.how==='caught' && P.catch && P.catch.air && !P.bobble){ P.foulCatch=true; P.note=P.note.replace(/^Caught by/,'Caught in foul territory by'); return P; }
    for(const f of FIELDERS.list) f.task=null; for(const k in P||{}) if(P.diver) P.diver=null; }
  return planPlay0(fl); }
function planLeap(fl){ const off=!!window.__derbyOn || window.__robOff===true;
  if(fl.hr && !off){ const c=leapFind(fl); if(c && Math.random()<leapOdds(c)*0.9){ const keep={hr:fl.hr, wall:fl.wall, wallAt:fl.wallAt};
      fl.hr=false; fl.wall=false; fl.wallAt=null; fl.robbed=true; const P=leapPlan(fl,c);
      if(P && !P.passive && P.how==='caught'){ P.robbed=true; P.note=P.note.replace(/^Caught by (.*)\.$/, '$1 leaped at the wall and robbed a home run!'); return P; }
      Object.assign(fl,keep); fl.robbed=false; for(const f of FIELDERS.list) f.task=null; } return planPlay0(fl); }
  const P=planPlay0(fl); if(fl.hr || off) return P;
  if(!(P && !P.passive && P.how==='caught' && P.catch && P.catch.air)){ const c=leapFind(fl); if(c && Math.random()<leapOdds(c)){ for(const f of FIELDERS.list) f.task=null;
      const Q=leapPlan(fl,c); if(Q && !Q.passive && Q.how==='caught'){ Q.note=Q.note.replace(/^Caught by (.*)\.$/, 'Leaping catch at the wall by $1!'); return Q; }
      for(const f of FIELDERS.list) f.task=null; return planPlay0(fl); } }
  return P; }
function planPlay0(fl){
  const S=fl.samples, L=fl.landed, P={t0:0, note:'', events:[], ballHeld:null, done:false};
  if(fl.foul){ P.passive=true; P.chase=true; P.foulLive=true;   /* nobody knows it is foul yet: the two nearest fielders go after it and the runners take off */
    const tp=L||S.at(-1); if(tp){ const c=FIELDERS.list.filter(f=>f.kind==='IF'||f.kind==='OF').map(f=>({f,d:Math.hypot(f.x-tp.x,f.y-tp.y)})).sort((a,b)=>a.d-b.d).slice(0,2);
      for(const o of c){ if(o.f.task) continue; const k=Math.min(1,80/(o.d||1)); o.f.task={type:'chase', tx:o.f.x+(tp.x-o.f.x)*k, ty:o.f.y+(tp.y-o.f.y)*k, stop:2}; } }
    try{ passiveMove(P,tp); }catch(e){} return P; }
  if(fl.hr){ P.passive=true; P.chase=true;   // DW: even on a likely homer the nearest outfielder (both, if it's between them) runs after it
    let tp=null; for(const s of S){ const r=Math.hypot(s.x,s.y); if(r>=fenceR(Math.atan2(s.x,s.y)*180/Math.PI)-4){ tp=s; break; } }
    if(!tp) tp=S.at(-1); chasers(tp.x,tp.y,null,0);
    try{ passiveMove(P,tp); }catch(e){}
    P.hrLive=true; P.hrOutT=tp.t; { const of=FIELDERS.list.filter(g=>g.kind==='OF').sort((a,b)=>Math.hypot(a.x-tp.x,a.y-tp.y)-Math.hypot(b.x-tp.x,b.y-tp.y))[0]; if(of) setTimeout(()=>{ if(FIELDERS.play===P) ratePop(of,'Range'); },500); }   /* DW 2026-11-22: tag on homers too */   /* DW 2026-11-18: you can still run the bases until it clears the fence, so a homer isn't given away */
    return P; }
  const fs=FIELDERS.list, best={}, dive={}; const popUp=S.reduce((m,s)=>Math.max(m,s.h||0),0)>=22;   /* DW 2026-11-25: was 35 */   /* DW 2026-11-23 */
  for(const f of fs){ if(f.kind==='C'||f.kind==='P'||f.kind==='R'||f.kind==='BR') continue;
    for(const s of S){ if(s.t<0.12 || s.h>CATCH_H) continue; const r=Math.hypot(s.x,s.y); const airS=(!L||s.t<L.t-0.02); if(f.kind==='IF' && r>IF_R && !(popUp && airS && r<=235)) continue; if(r>fenceR(Math.atan2(s.x,s.y)*180/Math.PI)-2) continue;
      if(f.kind==='IF' && !airS && r>125) continue;   /* DW 2026-11-25 */ const d=Math.hypot(s.x-f.x,s.y-f.y), back=f.kind==='IF' && popUp && airS && r>Math.hypot(f.x,f.y)+3, need=reactT(f)+coverTime(f,d-REACH)*(back?1.35:1);   /* DW 2026-11-25: was 2 */   /* going back on a popup: half speed */
      if(need<=s.t){ best[f.pos]={t:s.t,x:s.x,y:s.y,h:s.h,need,back,air:(!L||s.t<L.t-0.02) && (!fl.wallAt||s.t<fl.wallAt.t)}; break; } }
    if(f.kind==='IF' && !best[f.pos]){ let m=null; for(const s of S){ if(s.t<0.12 || s.h>DIVE_H) continue; if(Math.hypot(s.x,s.y)>IF_R) break;
        const d=Math.hypot(s.x-f.x,s.y-f.y), mg=d-REACH-coverDist(f,s.t-reactT(f)); if(mg<=diveReach(f) && (!m||mg<m.mg)) m={mg,t:s.t,x:s.x,y:s.y}; }
      if(m) dive[f.pos]=m; }
  }
  if(ROB){ for(const k in best) delete best[k]; for(const k in dive) delete dive[k]; const s=ROB.s; best[ROB.f.pos]={t:s.t,x:s.x,y:s.y,h:s.h,need:ROB.need,back:false,air:true,leap:true}; }   /* DW 2026-11-26: his leap at the wall */
  const order=Object.entries(best).sort((a,b)=>a[1].t-b[1].t);
  let firstIF=order.find(([p])=>SPOTS[p][2]==='IF'); const firstOF=order.find(([p])=>SPOTS[p][2]==='OF');
  const byPos=p=>fs.find(f=>f.pos===p);
  if(firstIF && firstIF[1].air){ const c=order.filter(([p,v])=>SPOTS[p][2]==='IF' && v.air && v.t<=firstIF[1].t+0.4).map(([p,v])=>[p,v,Math.hypot(v.x-byPos(p).x,v.y-byPos(p).y)]).sort((a,b)=>a[2]-b[2])[0]; if(c) firstIF=[c[0],c[1]]; }
  if(firstIF && firstIF[1].air && firstOF && firstOF[1].air && (popUp ? Math.hypot(firstIF[1].x,firstIF[1].y)>Math.max(125, Math.hypot(byPos(firstIF[0]).x,byPos(firstIF[0]).y)+35) : Math.hypot(firstIF[1].x,firstIF[1].y)>125)) firstIF=null;   /* DW 2026-11-25: both can catch it: shallow = infielder, deeper = outfielder coming in */   /* DW 2026-11-23: on a popup whoever gets there first takes it */   /* outfielder's ball: he is coming in on it */
  let fielder=null, catchPt=null, how='';
  /* DW 2026-11-18: the pitcher can stab a liner or a grounder hit right back at him (only what he can reach by reflex) */
  let stab=null; const pf=fs.find(f=>f.kind==='P');
  if(pf){ for(const s of S){ if(s.t<0.15) continue; if(s.t>0.9) break; if(s.h>7.2) continue;
      /* DW: how much he gets to depends on his reactions (First Step) and his defense (Fielding/Hands, Diving) */
      const R=pf.r||{}, rx=(R.firstStep??50)/99, def=((R.field??R.fielding??50)+(R.hands??50)+(R.diving??50))/297;
      const d=Math.hypot(s.x-pf.x,s.y-pf.y), reach=1.8+1.6*rx+0.8*def+Math.max(0,s.t-reactT(pf))*(6+5*rx);
      if(d<=reach){ const air=(!L||s.t<L.t-0.02);
        if(Math.random()<(air?0.18:0.32)+0.25*rx+0.3*def) stab={t:s.t,x:s.x,y:s.y,h:s.h,air}; break; } } }
  if(stab){ fielder=pf; catchPt=stab; how=stab.air?'caught':'fielded'; P.stab=true; }
  else if(firstIF && (!firstOF || firstIF[1].t<=firstOF[1].t+0.15 || (popUp && firstIF[1].air && firstOF[1].air))){ fielder=byPos(firstIF[0]); catchPt=firstIF[1]; how=catchPt.air?'caught':'fielded'; }
  else {
    const dv=Object.entries(dive).sort((a,b)=>a[1].mg-b[1].mg)[0];
    if(dv && (!firstOF || dv[1].t<firstOF[1].t)){
      const f=byPos(dv[0]), ok=dv[1].mg<=diveReach(f)*0.6 && Math.random()<0.35+0.4*(f.r?f.r.diving:50)/99;
      P.diver={f, at:dv[1], ok};
      if(ok){ fielder=f; catchPt=dv[1]; how='diving stop'; }
    }
    if(!fielder){
      if(firstOF){ fielder=byPos(firstOF[0]); catchPt=firstOF[1]; how=catchPt.air?'caught':'fielded'; }
      else { const e=S.at(-1); let bf=null,bd=1e9; for(const f of fs) if(f.kind==='OF'){ const d=Math.hypot(e.x-f.x,e.y-f.y); if(d<bd){bd=d;bf=f;} }
        fielder=bf; catchPt={t:Math.max(e.t, reactT(bf)+coverTime(bf,bd-REACH)), x:e.x, y:e.y, h:0, air:false}; how='fielded'; }
    }
  }
  /* DW 2026-11-18: a catch he only just gets to (on the dead run, reaching) isn't automatic: sometimes it falls in front of him or off the glove tip */
  if(how==='caught' && catchPt.air && fielder.kind!=='P' && !P.stab && L && !catchPt.leap){
    const need=reactT(fielder)+coverTime(fielder,Math.hypot(catchPt.x-fielder.x,catchPt.y-fielder.y)-REACH), slack=catchPt.t-need;
    const fld=((fielder.r&&(fielder.r.field??fielder.r.fielding))??50)/99, pMiss= slack<0.45 ? (0.6-0.3*fld)*(1-Math.max(0,slack)/0.45) : 0;
    if(Math.random()<pMiss){ let g=null; for(const s of S){ if(s.t<L.t || s.h>CATCH_H) continue; const r=Math.hypot(s.x,s.y); if(r>fenceR(Math.atan2(s.x,s.y)*180/Math.PI)-2) continue;
        if(reactT(fielder)+coverTime(fielder,Math.hypot(s.x-fielder.x,s.y-fielder.y)-REACH)<=s.t){ g=s; break; } }
      if(!g){ const e=S.at(-1); g={x:e.x,y:e.y,h:0,t:Math.max(e.t, reactT(fielder)+coverTime(fielder,Math.hypot(e.x-fielder.x,e.y-fielder.y)-REACH))}; }
      catchPt={t:g.t,x:g.x,y:g.y,h:g.h,air:false}; how='fielded'; P.justMissed=true;
      if(fielder.kind==='IF' && Math.hypot(catchPt.x,catchPt.y)>130){ let bo=null,bd=1e9; for(const f of fs) if(f.kind==='OF'){ const d=Math.hypot(catchPt.x-f.x,catchPt.y-f.y); if(d<bd){ bd=d; bo=f; } }   /* DW 2026-11-25: past the infield it's the outfielder's ball */
        if(bo){ fielder=bo; catchPt=Object.assign({},catchPt,{t:Math.max(catchPt.t, reactT(bo)+coverTime(bo,bd-REACH))}); } } } }
  if(fielder && fielder.kind==='IF' && how==='fielded' && catchPt && !catchPt.air && !P.stab && window.__dwGround!==false && Math.abs(fielder.x*catchPt.y-fielder.y*catchPt.x)/(Math.hypot(catchPt.x,catchPt.y)||1)<4){   /* DW 2026-11-25: his own straight-on move */
    for(const s of S){ if(s.t<catchPt.t || s.h>CATCH_H) continue; const r=Math.hypot(s.x,s.y); if(r>IF_R || r>125) break; const need=reactT(fielder)+coverTime(fielder,Math.hypot(s.x-fielder.x,s.y-fielder.y)-REACH);
      if(need<=s.t-0.8){ if(s.t-catchPt.t<=0.6) catchPt=Object.assign({},catchPt,{t:s.t,x:s.x,y:s.y,h:s.h,need,set:true}); break; } } }
  if(fielder && fielder.kind==='IF' && how==='fielded' && catchPt && !catchPt.air && !catchPt.set && !P.stab && !P.diver && window.__dwGround!==false){ const L0=Math.hypot(fielder.x,fielder.y)||1, sd=(RUN3D.leftArm&&RUN3D.leftArm(fielder.r&&fielder.r.name)?-1:1)*((catchPt.x-fielder.x)*(-fielder.y)+(catchPt.y-fielder.y)*fielder.x)/L0;
    if(sd>3 || sd<-3){ for(const s of S){ if(s.t<catchPt.t || s.h>CATCH_H) continue; const r=Math.hypot(s.x,s.y); if(r>IF_R || r>Math.max(125,Math.hypot(fielder.x,fielder.y)+10)) break; const need=reactT(fielder)+coverTime(fielder,Math.hypot(s.x-fielder.x,s.y-fielder.y)-REACH);
        if(need<=s.t-(sd<0?0.35:0.6)){ if(s.t-catchPt.t<=0.45) catchPt=Object.assign({},catchPt,{t:s.t,x:s.x,y:s.y,h:s.h,need,set:true}); break; } } } }   /* DW 2026-11-25: backhand: he gets there a beat early so his reach plays */
  P.fielder=fielder; P.catch=catchPt; P.how=how; setTimeout(()=>{ if(FIELDERS.play===P) ratePop(fielder,'Range'); },500);
  /* DW 2026-11-18: playing it off the wall: an outfielder can bobble the carom; his position defense decides how often */
  const offWall=fl.wallAt && catchPt && catchPt.t>=fl.wallAt.t && fielder.kind==='OF', wallErr=offWall ? 0.03+0.25*(1-((fielder.r&&(fielder.r.field??fielder.r.fielding))??50)/99)+(fl.wallAt.low?0.04:0) : 0;
  if(fielder.kind!=='C' && !catchPt.leap && Math.random()<errFlash(fielder,catchPt,(offWall?0:errChance(fielder, catchPt&&catchPt.air, !(catchPt&&catchPt.air) && fielder.kind!=='OF' && (how==='diving stop' || Math.hypot(catchPt.x-fielder.x,catchPt.y-fielder.y)>20 || (fl.ev||0)>=95)))+wallErr, offWall?'wall':null)){ if(!catchPt.air && !offWall){ const k=Math.random()<0.7?'ricochet':'whiff'; P.bobKind=k; P.bobble=99; P.defl={k}; if(how==='caught') how=P.how='fielded'; } else { const air=catchPt.air, ks=air?['juggle','drop']:['juggle','drop','kick'], k=ks[Math.floor(Math.random()*ks.length)];   /* DW 2026-11-18: show it: he juggles it, drops it and picks it up, or kicks it */
    P.bobKind=k; P.bobble=k==='juggle'?0.9+0.4*Math.random():k==='drop'?1.2+0.4*Math.random():1.5+0.5*Math.random(); P.bobDir=Math.random()*Math.PI*2; P.bobDist=k==='kick'?3+2.5*Math.random():1.2+1.5*Math.random(); if(how==='caught') how=P.how='fielded'; } }   // DW: Fielding/Hands ratings: now and then he bobbles it
  // where he is headed: run so he gets there right at the catch (or as soon as he can)
  fielder.task={type:'field', tx:catchPt.x, ty:catchPt.y, at:catchPt.t, dive: P.diver&&P.diver.f===fielder, half: !!(catchPt.back && fielder.kind==='IF')};
  if(P.diver && P.diver.f!==fielder) P.diver.f.task={type:'divemiss', tx:P.diver.at.x, ty:P.diver.at.y, at:P.diver.at.t};
  else if(P.diver) fielder.task.dive=true;
  // ball got to an outfielder: an infielder goes out to cut off the throw
  if(fielder.kind==='OF'){ chasers(catchPt.x,catchPt.y,fielder,14);
    const used=new Set([P.diver&&P.diver.f.pos].filter(Boolean)); P.ofPick={x:catchPt.x,y:catchPt.y};
    P.cutReady = P.diver ? P.diver.at.t+0.2 : 0.15; P.cutFor=fielder.pos;   // he breaks once it's clearly through to the outfield
    const cut=pickCutoff(P, used); if(cut){ P.cutter=cut; cut.task={type:'cut', at:P.cutReady}; }
  }
  const name=NAME; P.name=name; assignCover(P);
  if(P.diver && !P.diver.ok) P.note=`${name[P.diver.f.pos]} dove and couldn't reach it. `;
  if(P.justMissed) P.note+=`${name[fielder.pos]} couldn't quite get to it. `;
  P.fl=fl; P.wallAt=(fl.wallAt && !(how==='caught' && catchPt && catchPt.t<fl.wallAt.t)) ? fl.wallAt : null; P.S=S;   /* DW: no carom call on a ball that was caught */ P.note+= P.bobble ? `${name[fielder.pos]} ${P.bobKind==='drop'?'dropped it':P.bobKind==='kick'?'kicked it':'bobbled it'}.` : how==='caught' ? `Caught by ${name[fielder.pos]}.` : how==='diving stop' ? `Diving stop by ${name[fielder.pos]}!` : `Fielded by ${name[fielder.pos]}.`;
  return P;
}
function chasers(x,y,except,stopShort){   // the outfielder(s) nearest the ball go after it; a second one too when it's between them
  const ofs=FIELDERS.list.filter(f=>f.kind==='OF'&&f!==except).map(f=>({f,d:Math.hypot(f.x-x,f.y-y)})).sort((a,b)=>a.d-b.d); if(!ofs.length) return;
  const d1=except?Math.hypot(except.x-x,except.y-y):ofs[0].d;
  for(const o of ofs){ if(except || o!==ofs[0]){ if(o.d>d1*1.35+15) continue; } if(o.f.task) continue;
    const r=Math.hypot(x,y), fr=fenceR(Math.atan2(x,y)*180/Math.PI)-3, k=r>fr?fr/r:1; o.f.task={type:'chase', tx:x*k, ty:y*k, stop:stopShort}; }
}
function targetBase(P){ if(P.lastKey) return P.lastKey; try{ const r=leadRunner(P); if(r && !r.out){ const to=Math.max(Math.ceil(Math.max(r.target,r.s)-1e-6), sureBase(P)+1); return to>=4?'X':to===3?'A':'W'; } }catch(e){} return 'W'; }
function sureBase(P){ let best=0; try{ const now=P.now||0, tp=Math.max((P.catch&&P.catch.t)||0, P.cutReady||0), dt=Math.max(0,tp-now);   /* DW 2026-11-23: where the runners will be when the outfielder picks it up */
  for(const r of (P.runners||[])){ if(r.out||r.scored) continue; const go=r.batter||r.target>r.s+0.01||r.forced, p=Math.min(4, r.s+(go?dt*(18+10*(r.speed||75)/99)/BASE_FT:0)); best=Math.max(best, Math.floor(p+0.5)); } }catch(e){} return Math.min(3,best); }   /* past halfway = he's making that base */   // where the cutoff lines up before you pick (2nd)
const CUT_AT=0.6;   /* DW 2026-11-25: 60% */   /* the cutoff man stands 70% of the way from the outfielder to the base, on the line of the throw */
function cutPoint(P){ const b=bagSpot(targetBase(P)), h=P.pending&&P.pending.f.kind==='OF'?P.pending.f:(P.held&&P.held.f.kind==='OF'?P.held.f:null), p=h||P.ofPick; return [p.x+(b[0]-p.x)*CUT_AT, p.y+(b[1]-p.y)*CUT_AT]; }
function pickCutoff(P,used){ const want={LF:'SS',RF:'2B',CF:'MI'}[P.cutFor]; if(want && !used.has(want) && (!P.lastKey || P.lastKey==='W')){ const w=FIELDERS.list.find(f=>f.pos===want&&f.kind==='IF'); if(w) return w; }
  const [cx,cy]=cutPoint(P); let best=null,bd=1e9;
  for(const f of FIELDERS.list){ if(f.kind!=='IF' || used.has(f.pos) || ['3B','1B'].includes(f.pos)) continue; const d=Math.hypot(f.x-cx,f.y-cy); if(d<bd){bd=d;best=f;} } return best; }
function ofCarry(f){ return 75+210*Math.pow(Math.max(0,(f.r?f.r.arm:45))/99,1.3); }   /* on the fly: level 30 = 310 ft, 25 = 264, 20 = 222, 15 = 182 */   /* long throws are aimed to one-hop the base, through the cutoff man's head. How far an outfielder can throw it on the fly: about 300 ft for Elite+, 220 for a B arm */
function ofThrow(P,f,to,t0){ const from=[f.x,f.y], D=Math.hypot(to[0]-from[0],to[1]-from[1]), sp=armSpeed(f), ux=(to[0]-from[0])/(D||1), uy=(to[1]-from[1])/(D||1);
  const air=Math.min(D>150?Math.max(D*0.6,D-60):D, ofCarry(f)), ad=Math.max(0.25,air/sp), short=air<D-1, arc=Math.min(air*0.35, 32.2*ad*ad/8), h1=short?0.15:3.5;
  const aimAt=[from[0]+ux*air, from[1]+uy*air], Q=physThrow(from,aimAt,t0,sp,5,h1,short), ta=Q.dur;   /* DW 2026-12-02: flown through the wind */
  const L0=[Q.end[0],Q.end[1]], off=(L0[0]-aimAt[0])*(-uy)+(L0[1]-aimAt[1])*ux, end=short?[to[0]-uy*off, to[1]+ux*off]:L0;
  const rem=short?Math.hypot(end[0]-L0[0],end[1]-L0[1]):0, rx=rem?(end[0]-L0[0])/rem:ux, ry=rem?(end[1]-L0[1])/rem:uy;
  const v0=sp*0.55, v1=Math.max(12,v0*0.35), gd=short?2*rem/(v0+v1):0, acc=short?(v0-v1)/(gd||1):0, hop=Math.min(4,arc*0.12);
  const fn=tt=>{ const e=tt-t0; if(e<=ta) return Q.fn(tt);
    const g=Math.min(gd,e-ta), s=v0*g-0.5*acc*g*g, left=1-s/(rem||1); return [L0[0]+rx*s, L0[1]+ry*s, Math.max(0.2, hop*left*left*Math.abs(Math.sin(Math.PI*s/28)))]; };
  const cutSpot=D>60?[from[0]+ux*D*CUT_AT, from[1]+uy*D*CUT_AT]:null;   /* the cutoff man: 70% of the way to the base, on the line */
  P.ballFly={from,to,t0,dur:ta+gd,arc,fn,of:f,len:D,ux,uy,cutSpot,phys:true}; }   /* DW: a short throw lands, bounces, slows and rolls the rest of the way */
function tryCut(P,t){ const b=P.ballFly, c=P.cutter; if(!b||!b.of||!c||P.cutPending) return 'none';
  let best=null; for(let tt=t; tt<=b.t0+b.dur; tt+=0.02){ const q=b.fn(tt), d=Math.hypot(q[0]-c.x,q[1]-c.y), reach=rangeSpeed(c)*Math.max(0,tt-t-0.15)*0.9+3, toEnd=Math.hypot(q[0]-b.to[0],q[1]-b.to[1]); if(toEnd<12) break; if(d<=reach){ if(!best) best={tt,q,first:true}; if(q[2]<=CUT_HIGH){ best={tt,q}; break; } } }
  if(!best) return 'missed'; if(best.first) return 'high';
  P.cutPending={at:best.tt, x:best.q[0], y:best.q[1]}; return 'cut'; }
const CUT_HIGH=9.5;   /* ft: anything higher sails over the cutoff man's glove */
function onTurf(){ return TURF_LOOK ? !TURF_LOOK.nat : !PARK.grass; }   /* artificial turf: not a grass park and not one of the dirt-field looks */
/* on turf an infielder skips the throw to 1st on purpose: a low, hard throw that hits the carpet about three quarters of the way and comes up into the glove */
function bounceThrow(P,from,to,t0,speed){ const D=Math.hypot(to[0]-from[0],to[1]-from[1]), ux=(to[0]-from[0])/D, uy=(to[1]-from[1])/D, s1=D*0.76, d1=s1/speed, v2=speed*0.92, d2=(D-s1)/v2, a1=Math.min(1.6,32.2*d1*d1/8), top=3.6;
  const fn=tt=>{ const e=Math.max(0,tt-t0); if(e<=d1){ const u=e/d1; return [from[0]+ux*s1*u, from[1]+uy*s1*u, Math.max(0.15, 5*(1-u)+a1*4*u*(1-u))]; }
    const u=Math.min(1,(e-d1)/d2), s=s1+(D-s1)*u; return [from[0]+ux*s, from[1]+uy*s, 0.15+(top-0.15)*Math.sin(Math.PI/2*u)]; };
  P.ballFly={from,to,t0,dur:d1+d2,arc:a1,fn,len:D,ux,uy,bounce:true}; }
/* DW 2026-11-22: a bad throw: high (sails over his glove), low (skips in the dirt and through him), or wide left or right; it gets past, bounces and rolls */
function wildThrow(P,f,t0){ const b=P.ballFly, from=b.from, to=b.to, D=Math.hypot(to[0]-from[0],to[1]-from[1])||1, ux=(to[0]-from[0])/D, uy=(to[1]-from[1])/D, px=-uy, py=ux;
  const kind=['high','low','left','right'][Math.floor(Math.random()*4)], side=kind==='left'?-1:kind==='right'?1:0, off=side*(5+Math.random()*7), sp=D/Math.max(0.3,b.dur); let past=18+Math.random()*30;
  const M=[to[0]+px*off, to[1]+py*off], Ef=d=>[M[0]+ux*d+px*off*0.6, M[1]+uy*d+py*off*0.6]; try{ while(past>4 && !foulRoom({x:Ef(past)[0],y:Ef(past)[1]})) past-=3; }catch(e){} const E=Ef(past), dur1=Math.max(0.3,Math.hypot(M[0]-from[0],M[1]-from[1])/sp), Lp=Math.hypot(E[0]-M[0],E[1]-M[1]), v1=Math.max(18,sp*0.45), dur2=2*Lp/v1;
  const H=kind==='high'?9.5+Math.random()*2:kind==='low'?0.2:3.5+Math.random()*1.5;
  const fn=tt=>{ const e=Math.max(0,tt-t0); if(e<=dur1){ const u=e/dur1; const h=kind==='low'? (u<0.85? 5*(1-u/0.85)+0.15 : 0.15+1.2*Math.sin(Math.PI*(u-0.85)/0.15)) : 5+(H-5)*u+Math.min(6,D*0.04)*4*u*(1-u); return [from[0]+(M[0]-from[0])*u, from[1]+(M[1]-from[1])*u, Math.max(0.15,h)]; }
    const g=Math.min(dur2,e-dur1), s_=v1*g-0.5*(v1/dur2)*g*g, u=Math.min(1,s_/(Lp||1)), hop=Math.max(0, (kind==='high'?H:2.2)*Math.pow(1-u,2)*Math.abs(Math.cos(Math.PI*u*2.5)));
    return [M[0]+(E[0]-M[0])*u, M[1]+(E[1]-M[1])*u, Math.max(0.15,hop)]; };
  P.ballFly={from,to:E,t0,dur:dur1+dur2,arc:0,fn,len:D,ux,uy,wild:{kind,M,E,tPast:t0+dur1}}; P.wildBy=f.pos; P.wildKind=kind; }
/* DW 2026-12-02: a throw flies through the same air as the flag. The fielder aims for calm air (to arrive in distance/speed seconds),
   then drag and the wind act on it: into the wind it dies and comes in late and low, with the wind it carries, across it drifts off line. */
function windNow(h){ let m=0,d=0; try{ m=WIND.mph||0; d=WIND.dir||0; }catch(e){} if(!m) return [0,0]; let g=1; try{ if(flag&&flag.ts!=null) g=Math.max(0,1+0.25*Math.sin(flag.ts*0.9)+0.15*Math.sin(flag.ts*2.7+1)+0.1*Math.sin(flag.ts*5.3+2)); }catch(e){}
  const k=m*1.4667*g*Math.min(1.2,0.55+0.45*Math.max(0,h)/10), a=d*Math.PI/180; return [Math.sin(a)*k, Math.cos(a)*k]; }
function physThrow(from,to,t0,speed,h0,h1,stopAtGround){ const D=Math.hypot(to[0]-from[0],to[1]-from[1])||1, ux=(to[0]-from[0])/D, uy=(to[1]-from[1])/D, Ta=Math.max(0.25,D/speed), PK=PITCH_DRAG_K, DT=1/240;
  const W=windNow(6), Wx=W[0], Wy=W[1];
  const run=(v0,wind,tMax)=>{ let x=from[0],y=from[1],h=h0,vx=v0[0],vy=v0[1],vh=v0[2],t=0; const pts=[[x,y,h]]; let hitG=false;
    for(let n=0;n<2400;n++){ const air=h>0.2, hf=air?wind*Math.min(1.2,0.55+0.45*Math.max(0,h)/10)/Math.min(1.2,0.55+0.45*6/10):0, rx=vx-Wx*hf, ry=vy-Wy*hf, sp=Math.hypot(rx,ry,vh);
      vx+=-PK*sp*rx*DT; vy+=-PK*sp*ry*DT; vh+=(-32.17-PK*sp*vh)*DT;
      if(!air && vh<=0.5){ const hs=Math.hypot(vx,vy)||1, dv=Math.min(hs,14*DT); vx-=vx/hs*dv; vy-=vy/hs*dv; vh=Math.max(vh,0); }   /* rolling */
      x+=vx*DT; y+=vy*DT; h+=vh*DT; t+=DT;
      if(h<=0.15 && vh<0){ if(stopAtGround && tMax==null){ h=0.15; pts.push([x,y,h]); hitG=true; break; } h=0.15; vh=Math.abs(vh)>6?Math.abs(vh)*0.35:0; vx*=0.8; vy*=0.8; }   /* skips off the ground */
      pts.push([x,y,Math.max(0.15,h)]);
      if(tMax!=null){ if(t>=tMax) break; } else { const al=(x-from[0])*ux+(y-from[1])*uy; if(al>=D) break; if(h<=0.2 && Math.hypot(vx,vy)<3) break; } }
    return {pts,T:t,end:[x,y,h],ve:[vx,vy,vh],hitG}; };
  const v=[ux*D/Ta, uy*D/Ta, (h1-h0)/Ta+16.085*Ta];
  /* he feels the wind and allows for most of it (THROW_WIND_AIM); the rest shows up as a throw that is late, high, short or off line */
  for(let i=0;i<10;i++){ const r=run(v,THROW_WIND_AIM,Ta), e=[to[0]-r.end[0], to[1]-r.end[1], h1-r.end[2]]; if(Math.hypot(e[0],e[1],e[2])<0.02) break; v[0]+=e[0]/Ta; v[1]+=e[1]/Ta; v[2]+=e[2]/Ta; }
  const F=run(v,1,null), P=F.pts, T=Math.max(0.2,F.T);
  const fn=tt=>{ const fi=Math.max(0,Math.min(P.length-1.000001,(tt-t0)/DT)), i=fi|0, k=fi-i, p0=P[i], p1=P[Math.min(P.length-1,i+1)]; return [p0[0]+(p1[0]-p0[0])*k, p0[1]+(p1[1]-p0[1])*k, p0[2]+(p1[2]-p0[2])*k]; };
  return {fn,dur:T,end:F.end,ve:F.ve,hitG:F.hitG,D,ux,uy}; }
const THROW_WIND_AIM=0.7;
function throwBall(P,from,to,t0,speed){ const d=Math.hypot(to[0]-from[0],to[1]-from[1]), dur0=Math.max(0.25,d/speed), Q=physThrow(from,to,t0,speed,5,3.5,false);
  P.ballFly={from,to,t0,dur:Q.dur,arc:Math.min(d*0.35, 32.2*dur0*dur0/8),fn:Q.fn,len:d,ux:Q.ux,uy:Q.uy,phys:true}; }   // DW: weaker arm = slower throw with more hump; 2026-12-02 flown through the wind
window.__wt={throwBall:(...a)=>throwBall(...a),ofThrow:(...a)=>ofThrow(...a),W:()=>WIND};   /* test hook */
const PITCHER_SPOT={pos:'P', kind:'P', x:0, y:50};
// DW: every base is covered all the time. If a base's own man is busy with the ball, the next one in line takes it.
const COVER_ORDER={D:['1B','P','2B'], W:'nearest:SS,MI,2B,P', A:['3B','SS','MI'], X:['C'], S:['P']};   // DW: 2nd = whoever of SS/MI/2B/pitcher is closest and isn't playing the ball   // DW: if the 1st baseman is making the play the pitcher covers 1st
function assignCover(P){ const busy=new Set([P.fielder&&P.fielder.pos, P.diver&&P.diver.f.pos, P.cutter&&P.cutter.pos].filter(Boolean)), used=new Set(); P.cover={};
  for(const k of ['X','D','A','W','S']){ let order=COVER_ORDER[k]; if(k==='W' && P.fielder && P.fielder.pos==='MI') order=['SS','2B','P']; if(k==='W' && P.cutter){ order=P.cutter.pos==='SS'?['MI','2B','P']:P.cutter.pos==='2B'?['SS','MI','P']:P.cutter.pos==='MI'?['SS','2B','P']:order; }   /* DW: the SS takes 2nd when the middle infielder is making the play */
    if(typeof order==='string'){ const [bx,by]=bagSpot(k); order=order.split(':')[1].split(',').map(p=>FIELDERS.list.find(g=>g.pos===p)).filter(g=>g&&!busy.has(g.pos)&&!used.has(g.pos)).sort((a,b)=>Math.hypot(a.x-bx,a.y-by)-Math.hypot(b.x-bx,b.y-by)).map(g=>g.pos); }
    for(const pos of order){ if(busy.has(pos)||used.has(pos)) continue; used.add(pos);
      const f=FIELDERS.list.find(g=>g.pos===pos); P.cover[k]=f; if(!f.task) f.task={type:'cover', base:k}; break; } } }
function bagSpot(k){ const b=BASES[k]; if(k==='X') return [-1.8,0.9]; if(k==='S') return [0,50]; if(k==='D') return [b[0]-1.34,b[1]+1.06]; if(k==='A') return [b[0]+0.64,b[1]+1.52]; return [b[0]*0.97,b[1]*0.97+ (k==='W'?2:0)]; }
const ROSTER={
"P": {
"name": "Faron Fry",
"lefty": false,
"range": 77,
"arm": 85,
"field": 82,
"fieldTier": "Major-",
"firstStep": 77,
"diving": 82,
"hands": 82,
"throwAcc": 85,
"error": 82,
"speed": 72,
"tiers": {
"Range": "Watch List+",
"Arm": "Major",
"Speed": "Watch List-",
"First Step": "Watch List+",
"Diving": "Major-",
"Hands": "Major-",
"Throw Accuracy": "Major",
"Error %": "Major-",
"P": "Major-"
}
},
"C": {
"name": "Ryan Harvey",
"lefty": false,
"range": 60,
"arm": 85,
"field": 85,
"fieldTier": "Major",
"firstStep": 60,
"diving": 85,
"hands": 85,
"throwAcc": 85,
"error": 85,
"speed": 35,
"tiers": {
"Range": "AA-",
"Arm": "Major",
"Speed": "C",
"First Step": "AA-",
"Diving": "Major",
"Hands": "Major",
"Throw Accuracy": "Major",
"Error %": "Major",
"C": "Major"
}
},
"1B": {
"name": "Austyn Dawe",
"lefty": false,
"range": 60,
"arm": 82,
"field": 85,
"fieldTier": "Major",
"firstStep": 60,
"diving": 85,
"hands": 85,
"throwAcc": 82,
"error": 85,
"speed": 35,
"tiers": {
"Range": "AA-",
"Arm": "Major-",
"Speed": "C",
"First Step": "AA-",
"Diving": "Major",
"Hands": "Major",
"Throw Accuracy": "Major-",
"Error %": "Major",
"1B": "Major"
}
},
"2B": {
"name": "Tyler Ervine",
"lefty": false,
"range": 60,
"arm": 82,
"field": 65,
"fieldTier": "AA",
"firstStep": 60,
"diving": 65,
"hands": 65,
"throwAcc": 82,
"error": 65,
"speed": 55,
"tiers": {
"Range": "AA-",
"Arm": "Major-",
"Speed": "A",
"First Step": "AA-",
"Diving": "AA",
"Hands": "AA",
"Throw Accuracy": "Major-",
"Error %": "AA",
"2B": "AA"
}
},
"MI": {
"name": "Jeremy Fry",
"lefty": false,
"range": 82,
"arm": 92,
"field": 99,
"fieldTier": "Elite+",
"firstStep": 82,
"diving": 99,
"hands": 99,
"throwAcc": 92,
"error": 99,
"speed": 65,
"tiers": {
"Range": "Major-",
"Arm": "Elite-",
"Speed": "AA",
"First Step": "Major-",
"Diving": "Elite+",
"Hands": "Elite+",
"Throw Accuracy": "Elite-",
"Error %": "Elite+",
"MI": "Elite+"
}
},
"SS": {
"name": "Joe Bennett",
"lefty": false,
"range": 85,
"arm": 92,
"field": 85,
"fieldTier": "Major",
"firstStep": 85,
"diving": 85,
"hands": 85,
"throwAcc": 92,
"error": 85,
"speed": 85,
"tiers": {
"Range": "Major",
"Arm": "Elite-",
"Speed": "Major",
"First Step": "Major",
"Diving": "Major",
"Hands": "Major",
"Throw Accuracy": "Elite-",
"Error %": "Major",
"SS": "Major"
}
},
"3B": {
"name": "Joey Miller",
"lefty": true,
"range": 96,
"arm": 89,
"field": 99,
"fieldTier": "Elite+",
"firstStep": 96,
"diving": 99,
"hands": 99,
"throwAcc": 89,
"error": 99,
"speed": 92,
"tiers": {
"Range": "Elite",
"Arm": "Major+",
"Speed": "Elite-",
"First Step": "Elite",
"Diving": "Elite+",
"Hands": "Elite+",
"Throw Accuracy": "Major+",
"Error %": "Elite+",
"3B": "Elite+"
}
},
"LF": {
"name": "Tyler Storey",
"lefty": false,
"range": 75,
"arm": 65,
"field": 75,
"fieldTier": "Watch List",
"firstStep": 75,
"diving": 75,
"hands": 75,
"throwAcc": 65,
"error": 75,
"speed": 75,
"tiers": {
"Range": "Watch List",
"Arm": "AA",
"Speed": "Watch List",
"First Step": "Watch List",
"Diving": "Watch List",
"Hands": "Watch List",
"Throw Accuracy": "AA",
"Error %": "Watch List",
"LF": "Watch List"
}
},
"CF": {
"name": "Brandon Yoder",
"lefty": true,
"range": 99,
"arm": 55,
"field": 99,
"fieldTier": "Elite+",
"firstStep": 99,
"diving": 99,
"hands": 99,
"throwAcc": 55,
"error": 99,
"speed": 99,
"tiers": {
"Range": "Elite+",
"Arm": "A",
"Speed": "Elite+",
"First Step": "Elite+",
"Diving": "Elite+",
"Hands": "Elite+",
"Throw Accuracy": "A",
"Error %": "Elite+",
"CF": "Elite+"
}
},
"RF": {
"name": "Arlis Miller",
"lefty": false,
"range": 92,
"arm": 75,
"field": 99,
"fieldTier": "Elite+",
"firstStep": 92,
"diving": 99,
"hands": 99,
"throwAcc": 75,
"error": 99,
"speed": 85,
"tiers": {
"Range": "Elite-",
"Arm": "Watch List",
"Speed": "Major",
"First Step": "Elite-",
"Diving": "Elite+",
"Hands": "Elite+",
"Throw Accuracy": "Watch List",
"Error %": "Elite+",
"RF": "Elite+"
}
},
"_batter": {
"name": "Ryan Harvey",
"speed": 85,
"speedTier": "Major"
},
"_pitcher": {
"name": "Faron Fry",
"control": "Major",
"accuracy": 85,
"experience": 85
},
"_lineup": [
{
"name": "Arlis Miller",
"lefty": false,
"speed": 85,
"power": 82,
"eye": 75,
"bat": 86,
"pos": "RF",
"bf": {"GM": 90, "PA": 435, "AB": 390, "H": 246, "1B": 70, "2B": 51, "3B": 30, "HR": 95, "RBI": 239, "R": 261, "BB": 45, "K": 6, "IF 1B": 4, "GR 2B": 0, "GO": 27, "GIDP": 1, "OF FLY OUT": 82, "IF POP OUT": 0, "LINE OUT": 10, "FOUL OUT": 0, "SAC FLY": 0, "FC": 2, "AVG": ".631", "OBP": ".669", "SLG": "1.646", "HR%": "21.8%", "BIP OUTS": 120, "GO%": "23.3%", "OF FLY%": "68.3%", "IF POP%": "0.0%", "LINE%": "8.3%", "y26": {"GM": 25, "PA": 120, "AB": 110, "H": 73, "1B": 15, "2B": 16, "3B": 11, "HR": 31, "RBI": 76, "R": 75, "BB": 10, "K": 0}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Arlis",
"last": "Miller",
"ht": "6' 1\"",
"wt": "205",
"prv": "Major",
"pos1": "Outfield",
"pos2": "",
"no": "7",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "60",
"OB": "251",
"PA": "337",
"OBA": ".745",
"H": "218",
"AB": "304",
"AVG": ".717",
"1B": "75",
"2B": "42",
"3B": "16",
"HR": "85",
"RBI": "214",
"R": "223",
"BB": "33"
},
"abil": {
"Power": "Major-",
"Line Drive": "Major+",
"Gap and Go": "Major+",
"Cut/Backspin": "AA+",
"Pull/Push": "Major+",
"Hit a Hole": "Major+",
"Keep It In": "Major+",
"Batter's Eye": "Watch List",
"Placement": "Major+",
"On Base %": "Major+",
"Range": "Elite+",
"Arm": "Watch List",
"Error %": "Elite+",
"Speed": "Major",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "A",
"2B": "A",
"MI": "B",
"SS": "B",
"3B": "B",
"LF": "Elite-",
"CF": "Major",
"RF": "Elite+"
}
},
{
"name": "Jeremy Fry",
"lefty": false,
"speed": 65,
"power": 55,
"eye": 82,
"bat": 82,
"pos": "MI",
"bf": {"GM": 95, "PA": 452, "AB": 373, "H": 252, "1B": 102, "2B": 62, "3B": 16, "HR": 72, "RBI": 227, "R": 278, "BB": 76, "K": 3, "IF 1B": 3, "GR 2B": 0, "GO": 26, "GIDP": 0, "OF FLY OUT": 60, "IF POP OUT": 5, "LINE OUT": 8, "FOUL OUT": 1, "SAC FLY": 3, "FC": 7, "AVG": ".676", "OBP": ".726", "SLG": "1.507", "HR%": "15.9%", "BIP OUTS": 99, "GO%": "26.3%", "OF FLY%": "60.6%", "IF POP%": "5.1%", "LINE%": "8.1%", "y26": {"GM": 25, "PA": 121, "AB": 104, "H": 68, "1B": 38, "2B": 12, "3B": 3, "HR": 15, "RBI": 61, "R": 71, "BB": 16, "K": 1}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Jeremy",
"last": "Fry",
"ht": "5' 10\"",
"wt": "175",
"prv": "Major",
"pos1": "Infield",
"pos2": "Pitcher",
"no": "21",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "60",
"OB": "236",
"PA": "333",
"OBA": ".709",
"H": "197",
"AB": "294",
"AVG": ".670",
"1B": "102",
"2B": "39",
"3B": "6",
"HR": "50",
"RBI": "175",
"R": "207",
"BB": "39"
},
"abil": {
"Power": "A",
"Line Drive": "Major+",
"Gap and Go": "Watch List",
"Cut/Backspin": "A",
"Pull/Push": "Major+",
"Hit a Hole": "Major+",
"Keep It In": "Major+",
"Batter's Eye": "Major-",
"Placement": "Major+",
"On Base %": "Major+",
"Range": "Elite+",
"Arm": "Elite-",
"Error %": "Elite+",
"Speed": "AA",
"Control": "AA",
"Deception": "AA",
"Experience": "B"
},
"field": {
"P": "AA",
"C": "Major",
"1B": "AA",
"2B": "Elite",
"MI": "Elite+",
"SS": "Elite+",
"3B": "Elite-",
"LF": "AA",
"CF": "A",
"RF": "AA"
}
},
{
"name": "Tyler Ervine",
"lefty": false,
"speed": 55,
"power": 96,
"eye": 62,
"bat": 92,
"pos": "2B",
"bf": {"GM": 83, "PA": 378, "AB": 342, "H": 243, "1B": 81, "2B": 33, "3B": 8, "HR": 121, "RBI": 282, "R": 239, "BB": 31, "K": 2, "IF 1B": 3, "GR 2B": 0, "GO": 17, "GIDP": 2, "OF FLY OUT": 51, "IF POP OUT": 12, "LINE OUT": 3, "FOUL OUT": 1, "SAC FLY": 6, "FC": 9, "AVG": ".711", "OBP": ".725", "SLG": "1.915", "HR%": "32.0%", "BIP OUTS": 85, "GO%": "22.4%", "OF FLY%": "60.0%", "IF POP%": "14.1%", "LINE%": "3.5%", "y26": {"GM": 25, "PA": 115, "AB": 104, "H": 77, "1B": 22, "2B": 14, "3B": 1, "HR": 40, "RBI": 81, "R": 76, "BB": 11, "K": 1}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Tyler",
"last": "Ervine",
"ht": "6' 4\"",
"wt": "255",
"prv": "Major",
"pos1": "Infield",
"pos2": "",
"no": "28",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "60",
"OB": "247",
"PA": "316",
"OBA": ".782",
"H": "223",
"AB": "292",
"AVG": ".764",
"1B": "86",
"2B": "30",
"3B": "1",
"HR": "106",
"RBI": "235",
"R": "229",
"BB": "24"
},
"abil": {
"Power": "Elite",
"Line Drive": "Elite-",
"Gap and Go": "A-",
"Cut/Backspin": "Major",
"Pull/Push": "Elite-",
"Hit a Hole": "Elite-",
"Keep It In": "Elite-",
"Batter's Eye": "AA-",
"Placement": "Elite-",
"On Base %": "Elite-",
"Range": "AA",
"Arm": "Major-",
"Error %": "AA",
"Speed": "A",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "Elite",
"2B": "AA",
"MI": "A",
"SS": "B",
"3B": "AA",
"LF": "C",
"CF": "D",
"RF": "C"
}
},
{
"name": "Joe Bennett",
"lefty": false,
"speed": 85,
"power": 92,
"eye": 38,
"bat": 86,
"pos": "SS",
"bf": {"GM": 78, "PA": 349, "AB": 325, "H": 212, "1B": 70, "2B": 37, "3B": 15, "HR": 90, "RBI": 217, "R": 198, "BB": 18, "K": 3, "IF 1B": 4, "GR 2B": 0, "GO": 23, "GIDP": 1, "OF FLY OUT": 56, "IF POP OUT": 3, "LINE OUT": 6, "FOUL OUT": 1, "SAC FLY": 6, "FC": 10, "AVG": ".652", "OBP": ".659", "SLG": "1.689", "HR%": "25.8%", "BIP OUTS": 89, "GO%": "27.0%", "OF FLY%": "62.9%", "IF POP%": "3.4%", "LINE%": "6.7%", "y26": {"GM": 17, "PA": 75, "AB": 72, "H": 49, "1B": 16, "2B": 8, "3B": 0, "HR": 25, "RBI": 49, "R": 47, "BB": 3, "K": 0}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Joseph",
"last": "Bennett",
"ht": "6' 3\"",
"wt": "240",
"prv": "Major",
"pos1": "Infield",
"pos2": "Outfield",
"no": "99",
"tourn": "10",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "52",
"OB": "205",
"PA": "276",
"OBA": ".743",
"H": "199",
"AB": "270",
"AVG": ".737",
"1B": "70",
"2B": "37",
"3B": "1",
"HR": "91",
"RBI": "204",
"R": "186",
"BB": "6"
},
"abil": {
"Power": "Elite-",
"Line Drive": "Major+",
"Gap and Go": "AA+",
"Cut/Backspin": "Elite-",
"Pull/Push": "Major+",
"Hit a Hole": "Major+",
"Keep It In": "Major+",
"Batter's Eye": "C+",
"Placement": "Major+",
"On Base %": "Major+",
"Range": "Major",
"Arm": "Elite-",
"Error %": "Major",
"Speed": "Major",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "AA",
"1B": "AA+",
"2B": "Major",
"MI": "Major",
"SS": "Major",
"3B": "Major",
"LF": "Major",
"CF": "Major",
"RF": "Major"
}
},
{
"name": "Austyn Dawe",
"lefty": false,
"speed": 35,
"power": 92,
"eye": 62,
"bat": 77,
"pos": "1B",
"bf": {"GM": 89, "PA": 402, "AB": 379, "H": 254, "1B": 86, "2B": 45, "3B": 8, "HR": 115, "RBI": 261, "R": 221, "BB": 21, "K": 7, "IF 1B": 3, "GR 2B": 0, "GO": 31, "GIDP": 1, "OF FLY OUT": 56, "IF POP OUT": 4, "LINE OUT": 18, "FOUL OUT": 0, "SAC FLY": 2, "FC": 2, "AVG": ".670", "OBP": ".684", "SLG": "1.741", "HR%": "28.6%", "BIP OUTS": 110, "GO%": "29.1%", "OF FLY%": "50.9%", "IF POP%": "3.6%", "LINE%": "16.4%", "y26": {"GM": 25, "PA": 108, "AB": 101, "H": 66, "1B": 21, "2B": 7, "3B": 4, "HR": 34, "RBI": 71, "R": 59, "BB": 7, "K": 0}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Austyn",
"last": "Dawe",
"ht": "6' 3\"",
"wt": "275",
"prv": "Major",
"pos1": "Infield",
"pos2": "",
"no": "4",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "60",
"OB": "224",
"PA": "308",
"OBA": ".727",
"H": "200",
"AB": "284",
"AVG": ".704",
"1B": "72",
"2B": "32",
"3B": "4",
"HR": "92",
"RBI": "221",
"R": "198",
"BB": "24"
},
"abil": {
"Power": "Elite-",
"Line Drive": "Watch List",
"Gap and Go": "AA-",
"Cut/Backspin": "Major+",
"Pull/Push": "Watch List",
"Hit a Hole": "Watch List",
"Keep It In": "Watch List",
"Batter's Eye": "AA-",
"Placement": "Watch List",
"On Base %": "Watch List",
"Range": "Major",
"Arm": "Major-",
"Error %": "Major",
"Speed": "C",
"Control": "AA-",
"Deception": "AA-",
"Experience": "A"
},
"field": {
"P": "AA-",
"C": "Major",
"1B": "Major",
"2B": "AA-",
"MI": "A",
"SS": "A",
"3B": "AA+",
"LF": "C",
"CF": "D",
"RF": "C"
}
},
{
"name": "Tyler Storey",
"lefty": false,
"speed": 75,
"power": 85,
"eye": 58,
"bat": 70,
"pos": "LF",
"bf": {"GM": 75, "PA": 320, "AB": 292, "H": 189, "1B": 66, "2B": 45, "3B": 7, "HR": 71, "RBI": 192, "R": 183, "BB": 25, "K": 5, "IF 1B": 3, "GR 2B": 0, "GO": 17, "GIDP": 2, "OF FLY OUT": 51, "IF POP OUT": 9, "LINE OUT": 7, "FOUL OUT": 1, "SAC FLY": 3, "FC": 6, "AVG": ".647", "OBP": ".669", "SLG": "1.579", "HR%": "22.2%", "BIP OUTS": 86, "GO%": "22.1%", "OF FLY%": "59.3%", "IF POP%": "10.5%", "LINE%": "8.1%", "y26": {"GM": 21, "PA": 83, "AB": 76, "H": 52, "1B": 19, "2B": 10, "3B": 4, "HR": 19, "RBI": 57, "R": 48, "BB": 7, "K": 1}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Tyler",
"last": "Storey",
"ht": "6' 0\"",
"wt": "230",
"prv": "Major",
"pos1": "Outfield",
"pos2": "",
"no": "3",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "48",
"OB": "153",
"PA": "219",
"OBA": ".699",
"H": "137",
"AB": "203",
"AVG": ".675",
"1B": "52",
"2B": "22",
"3B": "4",
"HR": "59",
"RBI": "144",
"R": "127",
"BB": "16"
},
"abil": {
"Power": "Major",
"Line Drive": "AA+",
"Gap and Go": "AA-",
"Cut/Backspin": "AA+",
"Pull/Push": "AA+",
"Hit a Hole": "AA+",
"Keep It In": "AA+",
"Batter's Eye": "A+",
"Placement": "AA+",
"On Base %": "AA+",
"Range": "Watch List",
"Arm": "AA",
"Error %": "Watch List",
"Speed": "Watch List",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "A",
"2B": "B",
"MI": "B",
"SS": "B",
"3B": "B",
"LF": "Watch List",
"CF": "Watch List",
"RF": "Watch List"
}
},
{
"name": "Ryan Harvey",
"lefty": false,
"speed": 35,
"power": 99,
"eye": 52,
"bat": 52,
"pos": "C",
"bf": {"GM": 64, "PA": 273, "AB": 266, "H": 154, "1B": 47, "2B": 19, "3B": 1, "HR": 87, "RBI": 184, "R": 141, "BB": 6, "K": 4, "IF 1B": 0, "GR 2B": 0, "GO": 10, "GIDP": 1, "OF FLY OUT": 66, "IF POP OUT": 14, "LINE OUT": 5, "FOUL OUT": 1, "SAC FLY": 1, "FC": 2, "AVG": ".579", "OBP": ".586", "SLG": "1.639", "HR%": "31.9%", "BIP OUTS": 96, "GO%": "11.5%", "OF FLY%": "68.8%", "IF POP%": "14.6%", "LINE%": "5.2%", "y26": {"GM": 15, "PA": 56, "AB": 52, "H": 26, "1B": 11, "2B": 3, "3B": 0, "HR": 12, "RBI": 30, "R": 25, "BB": 3, "K": 1}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Ryan",
"last": "Harvey",
"ht": "6' 5\"",
"wt": "305",
"prv": "Major",
"pos1": "DH",
"pos2": "Outfield",
"no": "35",
"tourn": "8",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "39",
"OB": "133",
"PA": "197",
"OBA": ".675",
"H": "121",
"AB": "185",
"AVG": ".654",
"1B": "33",
"2B": "10",
"3B": "0",
"HR": "78",
"RBI": "160",
"R": "124",
"BB": "12"
},
"abil": {
"Power": "Elite+",
"Line Drive": "C+",
"Gap and Go": "C+",
"Cut/Backspin": "Elite",
"Pull/Push": "C+",
"Hit a Hole": "C+",
"Keep It In": "C+",
"Batter's Eye": "A-",
"Placement": "C+",
"On Base %": "C+",
"Range": "Major",
"Arm": "Major",
"Error %": "Major",
"Speed": "C",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "Major",
"2B": "Major",
"MI": "Major",
"SS": "Major",
"3B": "Major",
"LF": "Major",
"CF": "Major",
"RF": "Major"
}
},
{
"name": "Faron Fry",
"lefty": false,
"speed": 72,
"power": 79,
"eye": 75,
"bat": 80,
"pos": "P",
"bf": {"GM": 79, "PA": 301, "AB": 252, "H": 136, "1B": 44, "2B": 38, "3B": 6, "HR": 48, "RBI": 130, "R": 146, "BB": 48, "K": 2, "IF 1B": 2, "GR 2B": 0, "GO": 27, "GIDP": 2, "OF FLY OUT": 61, "IF POP OUT": 7, "LINE OUT": 5, "FOUL OUT": 2, "SAC FLY": 1, "FC": 5, "AVG": ".540", "OBP": ".611", "SLG": "1.310", "HR%": "15.9%", "BIP OUTS": 102, "GO%": "28.4%", "OF FLY%": "59.8%", "IF POP%": "6.9%", "LINE%": "4.9%", "y26": {"GM": 19, "PA": 69, "AB": 60, "H": 30, "1B": 10, "2B": 7, "3B": 1, "HR": 12, "RBI": 30, "R": 34, "BB": 9, "K": 0}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Faron",
"last": "Fry",
"ht": "6' 3\"",
"wt": "208",
"prv": "Major",
"pos1": "Infield",
"pos2": "Pitcher",
"no": "22",
"tourn": "11",
"bats": "R",
"throws": "R"
},
"conf": {
"GM": "53",
"OB": "164",
"PA": "227",
"OBA": ".722",
"H": "141",
"AB": "204",
"AVG": ".691",
"1B": "56",
"2B": "29",
"3B": "3",
"HR": "53",
"RBI": "148",
"R": "145",
"BB": "23"
},
"abil": {
"Power": "Watch List+",
"Line Drive": "Major-",
"Gap and Go": "Watch List+",
"Cut/Backspin": "AA+",
"Pull/Push": "Major-",
"Hit a Hole": "Major-",
"Keep It In": "Major-",
"Batter's Eye": "Watch List",
"Placement": "Major-",
"On Base %": "Major-",
"Range": "Major-",
"Arm": "Major",
"Error %": "Major-",
"Speed": "Watch List-",
"Control": "Major-",
"Deception": "Major-",
"Experience": "A"
},
"field": {
"P": "Major-",
"C": "Major",
"1B": "Major-",
"2B": "Elite-",
"MI": "Elite-",
"SS": "Watch List",
"3B": "Watch List",
"LF": "AA",
"CF": "A",
"RF": "AA"
}
},
{
"name": "Joey Miller",
"lefty": true,
"speed": 92,
"power": 55,
"eye": 89,
"bat": 96,
"pos": "3B",
"bf": {"GM": 61, "PA": 194, "AB": 160, "H": 98, "1B": 37, "2B": 30, "3B": 14, "HR": 17, "RBI": 76, "R": 102, "BB": 33, "K": 2, "IF 1B": 2, "GR 2B": 0, "GO": 14, "GIDP": 0, "OF FLY OUT": 28, "IF POP OUT": 3, "LINE OUT": 1, "FOUL OUT": 0, "SAC FLY": 1, "FC": 5, "AVG": ".613", "OBP": ".675", "SLG": "1.294", "HR%": "8.8%", "BIP OUTS": 46, "GO%": "30.4%", "OF FLY%": "60.9%", "IF POP%": "6.5%", "LINE%": "2.2%", "y26": {"GM": 18, "PA": 50, "AB": 40, "H": 26, "1B": 10, "2B": 5, "3B": 2, "HR": 9, "RBI": 20, "R": 30, "BB": 10, "K": 1}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Joseph",
"last": "Miller",
"ht": "6' 0\"",
"wt": "215",
"prv": "Major",
"pos1": "Infield",
"pos2": "",
"no": "6",
"tourn": "9",
"bats": "L",
"throws": "L"
},
"conf": {
"GM": "30",
"OB": "71",
"PA": "91",
"OBA": ".780",
"H": "58",
"AB": "78",
"AVG": ".744",
"1B": "27",
"2B": "14",
"3B": "4",
"HR": "13",
"RBI": "47",
"R": "57",
"BB": "13"
},
"abil": {
"Power": "A",
"Line Drive": "Elite+",
"Gap and Go": "Elite",
"Cut/Backspin": "A",
"Pull/Push": "Elite+",
"Hit a Hole": "Elite+",
"Keep It In": "Elite+",
"Batter's Eye": "Major+",
"Placement": "Elite+",
"On Base %": "Elite+",
"Range": "Elite+",
"Arm": "Major+",
"Error %": "Elite+",
"Speed": "Elite-",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "Elite+",
"2B": "Elite-",
"MI": "Major",
"SS": "Major",
"3B": "Elite+",
"LF": "AA",
"CF": "AA-",
"RF": "AA"
}
},
{
"name": "Brandon Yoder",
"lefty": true,
"speed": 99,
"power": 62,
"eye": 75,
"bat": 62,
"pos": "CF",
"bf": {"GM": 95, "PA": 392, "AB": 358, "H": 195, "1B": 46, "2B": 71, "3B": 28, "HR": 50, "RBI": 180, "R": 199, "BB": 32, "K": 7, "IF 1B": 5, "GR 2B": 0, "GO": 38, "GIDP": 0, "OF FLY OUT": 72, "IF POP OUT": 9, "LINE OUT": 5, "FOUL OUT": 3, "SAC FLY": 2, "FC": 13, "AVG": ".545", "OBP": ".579", "SLG": "1.318", "HR%": "12.8%", "BIP OUTS": 124, "GO%": "30.6%", "OF FLY%": "58.1%", "IF POP%": "7.3%", "LINE%": "4.0%", "y26": {"GM": 25, "PA": 98, "AB": 90, "H": 50, "1B": 13, "2B": 14, "3B": 6, "HR": 17, "RBI": 49, "R": 54, "BB": 8, "K": 2}},
"prof": {
"team": "DanSmith/Proton/Thunder/RoofX/RF/BD",
"class": "Major",
"first": "Brandon",
"last": "Yoder",
"ht": "5' 11\"",
"wt": "180",
"prv": "Major",
"pos1": "Outfield",
"pos2": "",
"no": "24",
"tourn": "11",
"bats": "L",
"throws": "L"
},
"conf": {
"GM": "60",
"OB": "186",
"PA": "282",
"OBA": ".660",
"H": "158",
"AB": "254",
"AVG": ".622",
"1B": "54",
"2B": "44",
"3B": "8",
"HR": "52",
"RBI": "139",
"R": "163",
"BB": "28"
},
"abil": {
"Power": "AA-",
"Line Drive": "AA-",
"Gap and Go": "Elite-",
"Cut/Backspin": "AA",
"Pull/Push": "AA-",
"Hit a Hole": "AA-",
"Keep It In": "AA-",
"Batter's Eye": "Watch List",
"Placement": "AA-",
"On Base %": "AA-",
"Range": "Elite+",
"Arm": "A",
"Error %": "Elite+",
"Speed": "Elite+",
"Control": "D",
"Deception": "D",
"Experience": "D"
},
"field": {
"P": "D",
"C": "Major",
"1B": "B",
"2B": "C",
"MI": "C",
"SS": "D",
"3B": "D",
"LF": "Elite+",
"CF": "Elite+",
"RF": "Elite+"
}
}
]
};   // DW 2026-11-17: Dan Smith team, ratings from the Google sheet ('2026 A+ Players')
const POSN={'3B':'3B','SS':'SS','MI':'MI','2B':'2B','1B':'1B','LF':'LF','CF':'CF','RF':'RF','C':'C','P':'P'};
const NAME0={'3B':'third baseman','SS':'shortstop','MI':'middle infielder','2B':'second baseman','1B':'first baseman','LF':'left fielder','CF':'center fielder','RF':'right fielder','C':'catcher','P':'pitcher'};
const NAME=Object.fromEntries(Object.keys(NAME0).map(p=>[p, ROSTER[p]?ROSTER[p].name+' ('+p+')':'the '+NAME0[p]]));
function startThrow(P,f,k,t){   // the man with the ball throws to base k (an outfielder hits the cutoff, who relays it on)
  P.lastKey=k; P.idleSince=null; P.finishAt=null;
  if(f.kind==='OF'){ try{ const used=new Set(Object.values(P.cover||{}).filter(q=>q&&q.pos).map(q=>q.pos)); used.add(f.pos); const c=pickCutoff(P,used); if(c && c!==P.cutter){ if(P.cutter && P.cutter.task && P.cutter.task.type==='cut') P.cutter.task=null; P.cutter=c; c.task={type:'cut', at:t}; } }catch(e){} }   /* DW 2026-12-01 */
  const fq=((f.r&&(f.r.field??f.r.fielding))??75)/99;   /* DW 2026-11-23: quicker release, better fielders quickest */
  if(!P.toss && f.kind==='IF'){ const [qx,qy]=bagSpot(k), cv=P.cover&&P.cover[k], tx=cv&&cv!==f?cv.x:qx, ty=cv&&cv!==f?cv.y:qy; if(Math.hypot(tx-f.x,ty-f.y)<35) P.toss=true; }   /* close to the base: underhand toss, no windup */
  const rel=P.toss ? 0.1 : (f.kind==='P'||f.kind==='C' ? 0.2 : f.kind==='IF' ? 0.34-0.16*fq : 0.25);   /* DW 2026-11-23: outfielders come up throwing */
  if(f.mats && !P.toss){ setAnim(f,'throw',true,screenDir(f,BASES[k][0],BASES[k][1])>0); f.fi=4; }
  P.pending={f,k,at:t+rel};
}
function releaseThrow(P,t){ const {f,k}=P.pending; P.pending=null; P.held=null; P.thrower=f; if(!P.toss) ratePop(f,'Arm');
  const relay=false;   /* DW: an outfielder's throw goes all the way to the base; press the same key again while it's low enough and the cutoff man cuts it */
  { const r=P.cover[k]||PITCHER_SPOT, [bx,by]=bagSpot(k), near=Math.hypot(r.x-bx,r.y-by)<4, to=near?[bx,by]:[r.x+(bx-r.x)*0.3, r.y+(by-r.y)*0.3]; P.recv=r; P.recvBase=k;
    if(f.kind==='OF'){ const c=P.cutter, bs=bagSpot(k), Dk=Math.hypot(bs[0]-f.x,bs[1]-f.y); if(c && c.mats!==undefined && c!==P.cover[k] && Dk>150 && Math.hypot(c.x-f.x,c.y-f.y)<Dk-30){ c.task=null; P.recv=c; P.cutDirect=1; ofThrow(P,f,[c.x,c.y],t); } else ofThrow(P,f,to,t); }   /* DW 2026-12-01: off the wall he hits the cutoff man */ else if(k==='D' && !P.toss && f.kind==='IF' && onTurf() && Math.hypot(to[0]-f.x,to[1]-f.y)>45 && Math.random()<0.7){ bounceThrow(P,[f.x,f.y],to,t,armSpeed(f)); P.bounced=true; } else throwBall(P,[f.x,f.y],to,t,P.toss?Math.max(40,armSpeed(f)*0.5):armSpeed(f)); if(P.toss){ P.toss=false; P.tossedTo=k; } }
  try{ const tv=f.r?(f.r.field??f.r.fielding??50):50; if(!P.toss && P.ballFly && Math.random()<errFlash(f,null,GM.throwMiss0+GM.throwPerLevel*levelsBelow(tv),'throw',k)) wildThrow(P,f,t); }catch(e){}   /* DW 2026-11-22: throws 90% at Elite+ */
  (P.throws=P.throws||[]).push(k);
  if(P.wantCut){ P.wantCut=false; const r=tryCut(P,t); P.cutMsg=r==='high'?'Too high to cut':r==='missed'?'Already past the cutoff':''; }
  else if(f.kind==='OF' && P.cutter && P.ballFly && P.ballFly.of && !P.ballFly.wild && ((P.ballFly.len||0)>150 || (autoDefOn() && (P.ballFly.len||0)>110 && Math.random()<0.8))){ P.longCut=(P.ballFly.len||0)>150; const r=tryCut(P,t); if(r==='cut') P.autoCut=true; }   /* DW 2026-12-01: off the wall = always cut */   /* DW 2026-11-22: most outfield throws are cut off */
}
function lateReplan(P,f,T,t){ const S=P.S||[]; let hit=null;
  if(f.kind==='P' && !P._pPast){ P._pPast=true; let best=null;
    for(const g of FIELDERS.list){ if(!(g.kind==='IF'||g.kind==='OF')) continue;
      for(const s of S){ if(s.t<=t || s.h>CATCH_H) continue; const r=Math.hypot(s.x,s.y); if(r>fenceR(Math.atan2(s.x,s.y)*180/Math.PI)-2) continue;
        if(t+0.15+coverTime(g,Math.hypot(s.x-g.x,s.y-g.y)-REACH)<=s.t){ if(!best||s.t<best.s.t) best={g,s}; break; } } }
    if(!best){ const e=S.at(-1); if(e){ let bd=1e9; for(const g of FIELDERS.list){ if(!(g.kind==='IF'||g.kind==='OF')) continue; const d=Math.hypot(e.x-g.x,e.y-g.y); if(d<bd){ bd=d; best={g,s:{x:e.x,y:e.y,h:0,t:Math.max(e.t,t+coverTime(g,d-REACH))}}; } } } }
    if(best){ const g=best.g, s=best.s, nm=P.name||{};
      for(const h of FIELDERS.list) if(h.task && (h.task.type==='cover'||h.task.type==='cut') && h!==g) h.task=null;
      if(P.cutter){ P.cutter=null; }
      f.task=null; P.stab=false; P.fielder=g; P.catch={t:s.t,x:s.x,y:s.y,h:s.h,air:false}; P.how='fielded';
      g.task={type:'field', tx:s.x, ty:s.y, at:s.t};
      if(g.kind==='OF'){ try{ chasers(s.x,s.y,g,14); P.ofPick={x:s.x,y:s.y}; P.cutReady=t+0.2; P.cutFor=g.pos; const cut=pickCutoff(P,new Set()); if(cut){ P.cutter=cut; cut.task={type:'cut', at:P.cutReady}; } }catch(e){} }
      try{ assignCover(P); }catch(e){}
      P.note=P.note.replace(/(Caught|Fielded) by [^.]*\(P\)\.\s*$/, '')+`Got past ${nm[f.pos]||'the pitcher'}. Fielded by ${nm[g.pos]||g.pos}.`;
      return; } }
  for(const s of S){ if(s.t<=t || s.h>CATCH_H) continue; const r=Math.hypot(s.x,s.y); if(r>fenceR(Math.atan2(s.x,s.y)*180/Math.PI)-2) continue;
    if(t+coverTime(f,Math.hypot(s.x-f.x,s.y-f.y)-REACH)<=s.t){ hit=s; break; } }
  if(!hit){ const e=S.at(-1)||{x:T.tx,y:T.ty,t}; hit={x:e.x,y:e.y,h:0,t:Math.max(e.t, t+coverTime(f,Math.hypot(e.x-f.x,e.y-f.y)-REACH))}; }
  const wasCaught=P.how==='caught';
  P.catch={t:hit.t,x:hit.x,y:hit.y,h:hit.h,air:false}; T.tx=hit.x; T.ty=hit.y; T.at=hit.t;
  if(wasCaught){ P.how='fielded'; P.note=P.note.replace(/Caught by (.*?)\.$/,'Fielded by $1.'); P.wallAt=(P.fl&&P.fl.wallAt)||P.wallAt; }
  if(P.ofPick){ P.ofPick={x:hit.x,y:hit.y}; } }
const RATE_T=["Elite+","Elite","Elite-","Major+","Major","Major-","Watch List+","Watch List","Watch List-","AA+","AA","AA-","A+","A","A-","B+","B","B-","C+","C","C-","D+","D","D-","E+","E","E-","Rec+","Rec","Rec-"];
function ratePop(f,kind){ try{ if(localStorage.getItem('sbRatePop')==='0' || !f || !f.r) return; const tier=kind==='Range'?f.r.fieldTier:(f.r.tiers&&f.r.tiers.Arm), lv=30-RATE_T.indexOf(tier); if(!(lv>=1&&lv<=30)) return;
  const c=renderer.domElement, host=c.parentNode; if(!host) return; const el=document.createElement('div'); el.className='ratepop'; const ofR=kind==='Range'&&f.kind==='OF'; let rn=true; try{ rn=localStorage.getItem('sbRateName')!=='0'; }catch(_){} const lab=rn?tier:String(lv); el.textContent=ofR?lab:kind+' '+lab;   /* DW 2026-11-21: rating name by default */   /* DW 2026-11-20: outfielders get a see-through yellow bubble with just the number, off to the side he is running away from */
  el.style.cssText=ofR?'position:absolute;z-index:40;pointer-events:none;font:800 14px/26px system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000;background:rgba(255,77,90,.38);border:1.5px solid rgba(255,77,90,.85);border-radius:13px;min-width:26px;height:26px;padding:0 6px;white-space:nowrap;text-align:center;transform:translate(-50%,-50%);box-sizing:content-box'
    :'position:absolute;z-index:40;pointer-events:none;font:700 13px/1 system-ui,sans-serif;color:#111;background:'+(kind==='Range'?'#ff4d5a':'#7fe0ff')+';border-radius:6px;padding:3px 7px;transform:translate(-50%,-100%);white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.6)';
  host.appendChild(el); const t0=performance.now(); let side=0, lastX=null; if(ofR && f.task && f.task.tx!=null){ const a0=W(f.x,f.y,4).project(camera).x, a1=W(f.task.tx,f.task.ty,4).project(camera).x; side=a1>a0?-1:1; }
  const tick=()=>{ const age=performance.now()-t0; if(age>1000 || !el.isConnected){ el.remove(); return; } const v=W(f.x,f.y,ofR?4:8.5).project(camera); let ox=ofR?0:(v.x>0?-90:90), oy=ofR?0:-34;
    if(ofR){ const px=(v.x*0.5+0.5)*c.clientWidth; if(lastX!=null && Math.abs(px-lastX)>0.25) side=px>lastX?-1:1; lastX=px; ox=(side||1)*85; }
    el.style.left=(c.offsetLeft+(v.x*0.5+0.5)*c.clientWidth+ox)+'px'; el.style.top=(c.offsetTop+(-v.y*0.5+0.5)*c.clientHeight+oy)+'px'; el.style.display=(v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1)?'':'none'; el.style.opacity=age>800?String((1000-age)/200):'1'; requestAnimationFrame(tick); }; tick(); }catch(e){} }
function padThump(vol){ try{ const a=window.__thumpCtx||(window.__thumpCtx=new (window.AudioContext||window.webkitAudioContext)()); if(a.state==='suspended') a.resume(); const n=Math.floor(a.sampleRate*0.18), b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<n;i++){ const e=Math.exp(-i/(a.sampleRate*0.03)); d[i]=(Math.random()*2-1)*e*0.6+Math.sin(2*Math.PI*85*i/a.sampleRate)*e; }
    const src=a.createBufferSource(); src.buffer=b; const lp=a.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=380; const g=a.createGain(); g.gain.value=Math.min(1,vol||0.8); src.connect(lp).connect(g).connect(a.destination); src.start(); }catch(e){} }   /* DW 2026-11-22: ball off the padding */
function liveCall(text){ try{ parent.postMessage({f3d:'call', text},'*'); }catch(e){} }
function playCalls(P,t){ const nm=P.name&&P.fielder?String(P.name[P.fielder.pos]).replace(/ \(.*\)/,''):'he';
  if(P.wallAt && !P.saidWall && t>=P.wallAt.t && !(P.catch && P.catch.t<P.wallAt.t)){ P.saidWall=true; padThump(0.5+0.5*Math.min(1,(P.wallAt.vn||30)/70)); const w=P.wallAt, hard=(w.vn||0)>55;
    liveCall(w.low ? (hard?pickOne(['Off the base of the wall, and it ricochets away!','It caroms off the bottom of the wall and kicks away!']):pickOne(['Off the base of the wall.','It rattles around at the base of the wall.']))
                   : (hard?pickOne(['Off the wall! It caroms back toward the infield!','Off the wall, and a big carom!']):pickOne(['Off the wall.','It hits off the wall.'])))+(w.sign?' Hit '+w.sign+'!':''); }
  if(P.justMissed && !P.saidMiss && P.fl && P.fl.landed && t>=P.fl.landed.t){ P.saidMiss=true; liveCall(pickOne([`${nm} can't quite get there!`,`It falls in front of ${nm}!`,`Just out of reach of ${nm}!`])); }
  if(!P.bobble && P.how==='caught' && P.catch && !P.saidCatch && t>=P.catch.t+0.1){ P.saidCatch=true; liveCall(P.robbed?pickOne([`${nm} goes up at the wall and takes a home run away!`,`Over the wall, and ${nm} brings it back! Home run robbed!`]):P.leap?pickOne([`${nm} leaps at the wall and makes the catch!`,`Leaping grab at the wall by ${nm}!`]):pickOne([`Caught by ${nm}.`,`${nm} makes the catch.`,`And ${nm} has it.`])); }   /* DW 2026-11-22 */
  if(P.bobble && P.catch && !P.saidBob && t>=P.catch.t+0.15){ P.saidBob=true; if(P.defl) return;
    liveCall(P.bobKind==='drop'?((P.campT!=null && P.catch.t-P.campT>=0.5 && P.fl && (P.fl.la||0)>=22)?pickOne([`${nm} drops it!`,`And ${nm} drops the ball!`]):pickOne(['Off his glove!',`${nm} almost brought it in!`,`It's off the glove of ${nm}!`])):P.bobKind==='kick'?pickOne([`${nm} kicks it!`,`It's kicked away by ${nm}!`]):pickOne([`${nm} bobbles it!`,`${nm} juggles it!`])); } }
function pickOne(a){ return a[Math.floor(Math.random()*a.length)]; }
function deflectStart(P,t){ const d=P.defl; d.go=true; const c=P.catch, f=P.fielder, S=P.S||[]; let i=0; while(i<S.length-1 && S[i+1].t<c.t) i++; const a=S[Math.max(0,i-1)], b=S[Math.min(S.length-1,i+1)];
  let ux=c.x, uy=c.y, vin=40; if(a && b && b.t>a.t){ ux=b.x-a.x; uy=b.y-a.y; vin=Math.hypot(ux,uy)/(b.t-a.t); } const ul=Math.hypot(ux,uy)||1; ux/=ul; uy/=ul; vin=Math.max(15,Math.min(140,vin));
  let dx=ux, dy=uy, v0, dur, hops, h0=1.2;
  if(d.k==='whiff'){ v0=vin*0.92; dur=Math.min(2.6,0.5+v0/40); hops=vin>70?0:1; }   /* it goes right on by at the speed it had */
  else { const sd=Math.random()<0.5?-1:1, an=sd*(0.9+Math.random()*1.0), ca=Math.cos(an), sa=Math.sin(an); dx=ux*ca-uy*sa; dy=ux*sa+uy*ca; v0=vin*(0.22+0.2*Math.random()); dur=0.7+0.5*Math.random(); hops=Math.random()<0.5?1:2; h0=2.0; }   /* off his glove or body, left or right */
  const L=v0*dur*0.55, E=[c.x+dx*L, c.y+dy*L], t0=t;
  const fn=tt=>{ const u=Math.max(0,Math.min(1,(tt-t0)/dur)), sdist=L*(1-(1-u)*(1-u)), hh=hops?Math.max(0.12,(h0+1.6*hops)*Math.abs(Math.sin(Math.PI*hops*u))*(1-u)+0.12):0.12+Math.max(0,h0*(1-4*u)); return [c.x+dx*sdist, c.y+dy*sdist, hh]; };
  P.recv=null; P.ballFly={fn, t0, dur, to:E, from:[c.x,c.y], defl:true, wild:{E, said:true, tPast:t0, kind:'defl'}};
  let g=null, bd=1e9; for(const q of FIELDERS.list){ if(!(q.kind==='IF'||q.kind==='OF'||q.kind==='P')) continue; const dd=Math.hypot(q.x-E[0],q.y-E[1]); if(dd<bd){ bd=dd; g=q; } } if(g){ g.task={type:'loose', tx:E[0], ty:E[1]}; g.toBag=null; }   /* the nearest man goes after it right away */
  if(f && f!==g){ f.task={type:'none'}; } try{ liveCall(d.k==='whiff'?pickOne(['Right through him!','It goes under the glove!','He misses it, and it rolls on by!']):pickOne(['Off the glove, and it kicks away!','It caroms off him!','Knocked down, but it gets away!'])); }catch(e){} }
function stepPlay(t,dt){ { const P=FIELDERS.play; if(P && P.defl && !P.defl.go && P.catch && t>=P.catch.t && !P.held){ try{ deflectStart(P,t); }catch(e){ console.error('deflect',e); P.defl.go=true; P.bobble=1.2; } } }
  const P=FIELDERS.play; PLAYSTEP++; if(!P || (P.passive && !P.chase)) return;
  if(!P.passive) playCalls(P,t);
  if(P.foulLive && !P.saidFoul && typeof flight!=='undefined' && flight && flight.landed && t>=flight.landed.t){ P.saidFoul=true; liveCall('@FOUL:'+(flight.landed.fb?'field':'stands')); }   /* DW 2026-11-22 */
  if(P.hrLive && !P.saidHR && P.hrOutT!=null && t>=P.hrOutT){ P.saidHR=true; let ch=''; try{ if(window.__chHit && window.__chHitSound && flight && flight.samples && !P.chHit){ P.chHit=window.__chHit(flight.samples)||0; if(P.chHit && P.chHit.t!=null){ const T0=P.chHit.t, snd=P.chHit.sound; const iv=setInterval(()=>{ const PP=FIELDERS.play; if(PP!==P){ clearInterval(iv); return; } if((P.now||0)>=T0){ clearInterval(iv); window.__chHitSound(snd,1); } },30); } } }catch(e){}   /* DW 2026-11-22: clang, concrete, gong */ try{ if(window.__chCleared && flight && flight.samples){ const nm=window.__chCleared(flight.samples.map(q=>[q.x,q.y,q.h])); if(nm){ const d=flight.landed?Math.round(flight.landed.dist):0; ch=' He cleared '+nm+'!'+(d?' '+d+' feet.':''); } } }catch(e){} try{ if(!ch && (PARK.hou3||PARK.tor3||PARK.polo3) && flight){ if(flight.chStop) ch=' Off '+flight.chStop+'!'; else if(/^(the upper deck|the Crawford Boxes)$/.test(flight.goneIn||'')) ch=' Into '+flight.goneIn+'!'; } }catch(e){}   /* hou3 2026-12-19 (DW): name the sign, the upper deck */ liveCall(pickOne(['That ball is gone!','Over the fence! Home run!','Goodbye! Home run!'])+ch);   /* DW 2026-11-22: Champions landmarks */ }   /* DW 2026-11-22 */
  /* DW: once the closest man is camped under a fly or pop-up, everyone else running at it pulls up */
  if(P.campT==null && P.catch && P.catch.air && P.fielder && Math.hypot(P.fielder.x-P.catch.x, P.fielder.y-P.catch.y)<REACH*0.6+1.5) P.campT=t;   /* DW 2026-11-22: when he got there (camped vs on the run) */
  if(!P.underIt && P.catch && P.catch.air && P.fielder && !P.bobble && (Math.hypot(P.fielder.x-P.catch.x, P.fielder.y-P.catch.y)<REACH*0.6+1.5 || (P.held&&P.held.f===P.fielder))){ P.underIt=true;
    for(const g of FIELDERS.list){ if(g===P.fielder || !g.task) continue; if(g.task.type==='chase' || (g.task.type==='divemiss' && t<g.task.at-0.3)){ g.task={type:'none'}; if(g.anim==='move_right') setAnim(g,'ready',false); } } }
  for(const f of FIELDERS.list){
    const T=f.task; if(!T) continue;
    if(T.type==='walkoff'){ const dx=T.tx-f.x, dy=T.ty-f.y, d=Math.hypot(dx,dy); if(d>1){ const st=Math.min(d,8*dt); f.x+=dx/d*st; f.y+=dy/d*st; f.animRate=0.5; if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,T.tx,T.ty)>0); else f.flip=screenDir(f,T.tx,T.ty)>0; } else if(f.anim==='move_right'){ f.animRate=1; setAnim(f,'ready',false); } continue; }   /* DW 2026-11-25 */
    if(T.type==='chase'){ if(!T.cl){ T.cl=1; const q=inPlay(T.tx,T.ty); T.tx=q[0]; T.ty=q[1]; } const dx=T.tx-f.x, dy=T.ty-f.y, d=Math.hypot(dx,dy);
      if(t>reactT(f) && d>(T.stop||1)){ const step=Math.min(d-(T.stop||1), runStep(f,dt)); f.x+=dx/d*step; f.y+=dy/d*step; if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,T.tx,T.ty)>0); }
      else if(f.anim==='move_right') setAnim(f,'ready',false);
      continue; }
    if(T.type==='loose'){ const dx=T.tx-f.x, dy=T.ty-f.y, d=Math.hypot(dx,dy); if(t>reactT(f) && d>1.5){ const step=Math.min(d-1.5, runStep(f,dt)); f.x+=dx/d*step; f.y+=dy/d*step; if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,T.tx,T.ty)>0); P.idleSince=t; } continue; }   /* DW 2026-11-22: chasing a loose ball */
    if(T.type==='field' || T.type==='divemiss'){
      if(T.phase===undefined){ T.phase='run'; }
      if(T.phase==='run'){
        const isDive=T.type==='divemiss'||T.dive, stopAt=isDive?diveReach(f)*0.8:REACH*0.6;
        const dx=T.tx-f.x, dy=T.ty-f.y, d=Math.hypot(dx,dy);
        if(t>reactT(f) && d>stopAt){ const step=Math.min(d-stopAt, runStep(f,dt)*(T.half?0.5:1)); f.x+=dx/d*step; f.y+=dy/d*step; if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,T.tx,T.ty)>0); }
        else if(f.anim==='move_right' && !isDive) setAnim(f,'ready',false);
        if(isDive && t>=T.at-0.2){ setAnim(f,'dive_right',true,screenDir(f,T.tx,T.ty)>0); T.phase='dive'; }
        if(!isDive && f===P.fielder && t>=T.at && !P.held && !(P.bobble && t>T.at+0.05) && d>REACH+1) lateReplan(P,f,T,t);   /* DW: fielders never speed up; if he isn't there, the ball goes on by and he gets it where he can */
        else if(!isDive && t>=T.at+(P.bobble&&f===P.fielder?P.bobble:0)){ T.phase='hold'; P.held={f}; P.idleSince=t; if(f.anim==='move_right') setAnim(f,'ready',false); }   /* DW: no running in place once he has it */
      } else if(T.phase==='dive'){
        if(T.type==='field' && t>=T.at && !P.held){ P.held={f}; }
        if(animDone(f)){ landDive(f); setAnim(f,'getup',true); T.phase='getup'; }
      } else if(T.phase==='getup'){
        if(animDone(f)){ setAnim(f,'ready',false); T.phase='hold'; if(T.type==='field') P.idleSince=t; else f.task={type:'none'}; }
      }
    } else if(T.type==='cut'){
      if(t<T.at) continue;
      if(P.ballFly && P.ballFly.cutSpot && !f.relayed){ T.tx=P.ballFly.cutSpot[0]; T.ty=P.ballFly.cutSpot[1]; }
      else if(!f.relayed && !(P.recv===f && P.ballFly)){ const [cx,cy]=cutPoint(P); T.tx=cx; T.ty=cy; }
      const dx=T.tx-f.x, dy=T.ty-f.y, d=Math.hypot(dx,dy);
      if(d>1 && !(P.held&&P.held.f===f)){ const step=Math.min(d, runStep(f,dt)); f.x+=dx/d*step; f.y+=dy/d*step; if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,T.tx,T.ty)>0); }
      else if(f.anim==='move_right'){ setAnim(f,'ready',false); }
    } else if(T.type==='tobag'){
      const [bx,by]=bagSpot(T.base), dx=bx-f.x, dy=by-f.y, d=Math.hypot(dx,dy);
      if(d>0.8){ const step=Math.min(d, runStep(f,dt)); f.x+=dx/d*step; f.y+=dy/d*step; if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,bx,by)>0); P.idleSince=t; }
      else { setAnim(f,'ready',false); f.toBag=null; T.type='none'; P.idleSince=t; (P.throws=P.throws||[]).push('step'+T.base); }
    } else if(T.type==='cover'){
      let [bx,by]=bagSpot(T.base); { const src=P.held?P.held.f:P.fielder, B=BASES[T.base];   /* the bag's corners point up/down the middle and across: he takes the one facing the man with the ball */
        if(src && src!==f && T.base==='W'){ const sx=src.x-B[0], sy=src.y-B[1]; if(Math.abs(sx)>Math.abs(sy)){ bx=B[0]+Math.sign(sx)*1.25; by=B[1]; } else { bx=B[0]; by=B[1]+Math.sign(sy)*1.25; } } }
      const dx=bx-f.x, dy=by-f.y, d=Math.hypot(dx,dy);
      if(t>reactT(f) && d>0.8 && !(P.held&&P.held.f===f)){ const step=Math.min(d, runStep(f,dt)); f.x+=dx/d*step; f.y+=dy/d*step; if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,bx,by)>0); }
      else if(f.anim==='move_right'){ setAnim(f,'ready',false); }
    }
    if(f.anim==='throw' && animDone(f)) setAnim(f,'ready',false);
  }
  /* DW 'still running in place': anyone showing the run cycle who didn't actually move this frame drops into his ready stance */
  for(const f of FIELDERS.list){ if(f.kind==='R'||f.kind==='BR') continue; const mv=f._lx===undefined?1:Math.hypot(f.x-f._lx,f.y-f._ly); f._lx=f.x; f._ly=f.y;
    if(f.anim==='move_right'){ f._still=mv<0.02?(f._still||0)+dt:0; if(f._still>0.08){ setAnim(f,'ready',false); f._still=0; } } else f._still=0; }
  if(P.pending && t>=P.pending.at) releaseThrow(P,t);
  if(P.longCut && P.ballFly && P.ballFly.of && !P.ballFly.wild && P.cutter && !P.cutPending){ const r=tryCut(P,t); if(r==='cut') P.autoCut=true; else if(r==='missed') P.longCut=false; }   /* DW 2026-12-01: he keeps lining up for it */
  if(P.cutPending && P.cutter){ const cp=P.cutPending, c=P.cutter, dx=cp.x-c.x, dy=cp.y-c.y, d=Math.hypot(dx,dy); if(d>0.5){ const st=Math.min(d,rangeSpeed(c)*dt); c.x+=dx/d*st; c.y+=dy/d*st; }
    if(t>=cp.at && P.ballFly){ P.ballFly=null; P.cutPending=null; c.relayed=true; P.recv=c; P.held={f:c}; P.idleSince=t; P.cutNote=NAME[c.pos]+' cut it off'; (P.throws=P.throws||[]).push('cut'); setAnim(c,'ready',false); } }
  if(P.ballFly && P.ballFly.wild && !P.ballFly.wild.said && t>=P.ballFly.wild.tPast){ const w=P.ballFly.wild; w.said=true; const rn=P.recv&&NAME[P.recv.pos]?String(NAME[P.recv.pos]).replace(/ \(.*\)/,''):'him';
    liveCall(w.kind==='high'?pickOne(['The throw is high! It gets by '+rn+'!','Over his head! The ball is loose!']):w.kind==='low'?pickOne(['The throw is in the dirt and it gets through '+rn+'!','Short hop, and it skips past '+rn+'!']):pickOne(['The throw is wide! It gets past '+rn+'!','Wild throw! It gets away from '+rn+'!'])); }
  if(P.ballFly && P.ballFly.wild && t>=P.ballFly.t0+P.ballFly.dur){ const E=P.ballFly.wild.E; P.ballFly=null; let g=null, bd=1e9; for(const q of FIELDERS.list){ if(!(q.kind==='IF'||q.kind==='OF'||q.kind==='P'||q.kind==='C')) continue; const d=Math.hypot(q.x-E[0],q.y-E[1]); if(d<bd){ bd=d; g=q; } }
    P.loose={x:E[0],y:E[1],g}; P.held=null; if(g){ g.task={type:'loose', tx:E[0], ty:E[1]}; g.toBag=null; } }   /* DW 2026-11-22: he goes and gets it */
  if(P.loose){ const L=P.loose, g=L.g; if(!g || Math.hypot(g.x-L.x,g.y-L.y)<=3.5){ P.loose=null; P.recv=g; P.held={f:g||P.recv}; P.idleSince=t; if(g){ g.task=null; setAnim(g,'ready',false); } } }   /* he runs it down */
  if(P.ballFly && t>=P.ballFly.t0+P.ballFly.dur){ P.ballFly=null; const r=P.recv; P.held={f:r}; if(P.cutDirect && r===P.cutter){ P.cutDirect=0; r.relayed=true; P.cutNote=NAME[r.pos]+' cut it off'; (P.throws=P.throws||[]).push('cut'); setAnim(r,'ready',false); } P.passFrom=P.thrower||null; P.idleSince=t;
    if(P.relayTo && r===P.cutter){ r.relayed=true; const k=P.relayTo; P.relayTo=null; startThrow(P,r,k,t); } }   // the cutoff man relays it straight on to the base you picked
  if(P.held && !P.pending && !P.ballFly && P.idleSince!=null) P.finishAt=(window.__drillOn && P.hbK===1)?P.idleSince+0.5:P.idleSince+((P.how==='caught'&&!P.bobble&&P.fielder&&P.fielder.kind==='OF'&&!(P.runners||[]).some(r=>!r.out&&!r.scored))?1.0:2.0);   /* DW 2026-11-22: caught with nobody on: on to the next batter */   /* DW 2026-11-18: ball held two seconds = next batter (but not while runners are still running) */   // DW: no key, he holds the ball; the play wraps up after a few seconds
  stepRunners(P,t,dt);
}
/* ===== Base runners (DW): the batter runs to 1st by himself; hold Up to run the lead runner, Down to stop / go back (see runnerTargets) ===== */
const BASEXY=[[0,0],[53,53],[0,106],[-53,53],[0,0]].map(p=>[p[0]*BK,p[1]*BK]), BASEKEY=[null,'D','W','A','X'];
function pathXY(sv){ const i=Math.max(0,Math.min(3,Math.floor(sv))), u=Math.max(0,Math.min(1,sv-i)), a=BASEXY[i], b=BASEXY[i+1]; return [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u]; }

/* DW 2026-11-19 approved base path (every runner): he angles out wide before each bag he is rounding (9 ft swing-out, circle radius = 9/0.293),
   takes one smooth left curve through the bag, and runs straight into the bag he stops at. The path only ever bends left. Speed is unchanged
   (same feet per second as before, from his Speed rating), so nothing is lost rounding the bags. */
const RUNP={SW:9,T1:17};
function runBuild(start,s0,D){ const R=RUNP.SW/0.293, mid=[0,53*BK], k0=Math.floor(s0+1e-6), raw=[start.slice()], mark={};
  /* DW 2026-11-20: his default for more than one base is the BOW-OUT path: from home he angles out 9 ft and rounds 1st on the 31 ft circle; between bags he runs one curve
     that bows out to the edge of the infield grass (11.25 ft outside the baseline halfway, radius about 68 ft); after 3rd a 31 ft circle takes him onto the line home.
     One base on its own is a straight line. Same code as buildPath (bow) in the Arlis running sandbox. */
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], len=a=>Math.hypot(a[0],a[1]), rot=(a,t)=>[a[0]*Math.cos(t)-a[1]*Math.sin(t), a[0]*Math.sin(t)+a[1]*Math.cos(t)], ang=(p,c)=>Math.atan2(p[1]-c[1],p[0]-c[0]);
  const arc=(C,Rr,a0,a1)=>{ let da=a1-a0; while(da<-1e-6) da+=2*Math.PI; while(da>=2*Math.PI) da-=2*Math.PI; if(da>4.6) return; const n=Math.max(1,Math.ceil(da*Rr/0.5)); for(let i=1;i<=n;i++){ const a=a0+da*i/n; raw.push([C[0]+Rr*Math.cos(a),C[1]+Rr*Math.sin(a)]); } };
  const SAG=11.25, half=BASE_FT/2, Rb=(half*half+SAG*SAG)/(2*SAG), th=Math.asin(half/Rb), cur=start;
  if(D-k0<2){ const on=pathXY(Math.min(D-0.05, s0+Math.min(0.12,(D-s0)/2))); if(Math.hypot(on[0]-start[0],on[1]-start[1])>0.8) raw.push(on); raw.push(BASEXY[D].slice()); mark[D]=raw.length-1; }   /* DW 2026-11-25: straight line (tag-ups too) */
  const q=Math.SQRT1_2, TOUCH=[null,[q*(BASE_FT-4),q*BASE_FT],[0,106*BK-Math.SQRT2],[-q*(BASE_FT-4),q*BASE_FT],null], PB=i=>(i>k0&&i<D&&TOUCH[i])||BASEXY[i];   /* DW 2026-11-20: a bag he rounds is always touched on its inside corner (the corner pointing at the pitcher) */
  if(D-k0>=2) for(let i=k0+1;i<=D;i++){ const B=PB(i), A=PB(i-1), first=i===k0+1;
    if(i===1){ const R=RUNP.T1/1.5/0.293 /* DW 2026-11-20: wider bow before 1st on a ball outside the infield (sandbox 'Bow out before 1st base' 17 ft, provisional) */, h1=ang(PB(2),B)-th, C=[B[0]-R*Math.sin(h1),B[1]+R*Math.cos(h1)], v=sub(C,cur), d=len(v);
      if(d>R*1.001){ const al=Math.asin(R/d), dir=rot([v[0]/d,v[1]/d],-al), L=Math.sqrt(d*d-R*R), T=[cur[0]+dir[0]*L,cur[1]+dir[1]*L]; raw.push(T); arc(C,R,ang(T,C),ang(B,C)); } }   /* decided too late to swing out: straight to the bag */
    else if(i<4){ const m=[(A[0]+B[0])/2,(A[1]+B[1])/2], ch=sub(B,A), hl=len(ch)/2, Rb=(hl*hl+SAG*SAG)/(2*SAG), o=[ch[1],-ch[0]], ol=len(o), C=[m[0]-o[0]/ol*(Rb-SAG),m[1]-o[1]/ol*(Rb-SAG)];   /* the bow circle goes exactly through both aim points */
      if(!first) arc(C,Rb,ang(A,C),ang(B,C));
      else if(Math.abs(len(sub(cur,C))-Rb)<1.5 || len(sub(cur,A))<3) arc(C,Rb,ang(cur,C),ang(B,C)); }   /* already running straight at the bag: he keeps his line and bows out after it */
    else if(!first && raw.length>1){ const p1=raw[raw.length-1]; let jb=raw.length-2; while(jb>0 && len(sub(p1,raw[jb]))<2) jb--;   /* fix 2026-11-20: the point before the bag can be the bag itself, which gave no heading and no turn at 3rd */
      const q0=raw[jb], h=Math.atan2(p1[1]-q0[1],p1[0]-q0[0]), C=[A[0]-R*Math.sin(h),A[1]+R*Math.cos(h)], v=sub(C,B), d=len(v);
      if(d>R*1.001){ const be=Math.asin(R/d), dr=rot([v[0]/d,v[1]/d],be), L=Math.sqrt(d*d-R*R), T=[B[0]+dr[0]*L,B[1]+dr[1]*L]; arc(C,R,ang(A,C),ang(T,C)); } }
    raw.push(B.slice()); mark[i]=raw.length-1; }
  let cum=[0]; for(let i=1;i<raw.length;i++) cum.push(cum[i-1]+len(sub(raw[i],raw[i-1])));
  if(D-k0<2){ const bs={}; bs[D]=cum[cum.length-1]; return {raw,cum,bs,s0,k0,D,i:0}; }
  /* even 0.5 ft spacing, then round off the small corner where two curves meet at a bag (two 4 ft passes, as in the sandbox) */
  const LT=cum[cum.length-1], N=Math.max(2,Math.ceil(LT/0.5)), ds=LT/N, P=[]; let j=0;
  for(let i=0;i<=N;i++){ const sd=Math.min(LT,i*ds); while(j<raw.length-2&&cum[j+1]<sd) j++; const u=(sd-cum[j])/Math.max(1e-9,cum[j+1]-cum[j]); P.push([raw[j][0]+(raw[j+1][0]-raw[j][0])*u, raw[j][1]+(raw[j+1][1]-raw[j][1])*u]); }
  for(let pass=0;pass<2;pass++){ const Q=P.map(p=>p.slice()); for(let i=1;i<N;i++){ const w=Math.min(8,i,N-i); let x=0,y=0; for(let k=-w;k<=w;k++){ x+=Q[i+k][0]; y+=Q[i+k][1]; } P[i][0]=x/(2*w+1); P[i][1]=y/(2*w+1); } }
  const c2=[0]; for(let i=1;i<=N;i++) c2.push(c2[i-1]+len(sub(P[i],P[i-1])));
  const bs={}; for(const k in mark) bs[k]=c2[Math.max(1,Math.min(N,Math.round(cum[mark[k]]/ds)))];
  return {raw:P,cum:c2,bs,s0,k0,D,i:0}; }
function runPrep(r,dir,P){ const f=r.f;
  if(dir<0){ if(!r.bk){ r.bk={s0:r.s,x:f.x,y:f.y}; r.cp=null; } return 1; }
  r.bk=null; let D=Math.min(4,Math.max(Math.ceil(r.target-1e-6),Math.floor(r.s+1e-6)+1));
  if(D<4 && D===Math.floor(r.s+1e-6)+1 && r.s-Math.floor(r.s+1e-6)<0.6 && P && !(P.fielder && P.fielder.kind!=='OF')) D++;   /* DW 2026-11-20: a ball to the outfield = the rounded path for everyone (home to 2nd/3rd/home, 1st to 3rd/home, 2nd to home); ground ball to an infielder = straight line */
  //   /* a ball through to the outfield: he takes the wide turn at 1st and holds on the bag unless you send him */
  else if(P && typeof RUNK!=='undefined' && RUNK.up && D<4 && D===Math.floor(r.s+1e-6)+1 && leadRunner(P)===r && !(r.batter && D===1) && !(P.fielder && P.fielder.kind!=='OF')) D++;   /* Up held: he is going on, so he sets up the wide turn early. DW 2026-11-20: on a ground ball he runs perfectly straight to the bag */
  if(!r.cp || D>r.cp.D || r.s<r.cp.s0-1e-6){ const old=r.cp, was=(old && r.s>=old.s0-1e-6)?runXY(r,1):null;
    if(old && old.start && old.D>=2 && D>old.D && r.s>=old.s0-1e-6){ r.cp=runBuild(old.start,old.s0,D); r.cp.start=old.start; } else { r.cp=runBuild([f.x,f.y],Math.min(r.s,D-1e-4),D); r.cp.start=[f.x,f.y]; }
    if(was){ r.off=null; const nw=runXY(r,1); r.off=[was[0]-nw[0],was[1]-nw[1],performance.now()]; if(Math.hypot(r.off[0],r.off[1])>6) r.off=null; } }
  const c=r.cp, k=Math.min(c.D-1,Math.floor(r.s+1e-6)), L= k===c.k0 ? c.bs[k+1]/Math.max(0.02,(k+1-c.s0)) : c.bs[k+1]-c.bs[k]; return BASE_FT/Math.max(40*BK,Math.min(160*BK,L)); }
function runXY(r,dir){ const p=runXY0(r,dir); if(r.off && dir>0 && r.cp){ const k=Math.exp(-(performance.now()-r.off[2])/250); if(k<0.01) r.off=null; else { p[0]+=r.off[0]*k; p[1]+=r.off[1]*k; } } return p; }
function runXY0(r,dir){ const c=r.cp;
  if(dir<0||!c){ const b=r.bk; if(!b) return pathXY(r.s); const k=Math.max(0,Math.ceil(b.s0-1e-6)-1), B=BASEXY[k], u=(b.s0-k)>1e-6?Math.max(0,Math.min(1,(r.s-k)/(b.s0-k))):0; if(r.s<k-1e-6) return pathXY(r.s);   /* DW 2026-11-25: past the bag, back along the line */ return [B[0]+(b.x-B[0])*u,B[1]+(b.y-B[1])*u]; }
  const s=Math.max(c.s0,Math.min(c.D,r.s)), k=Math.min(c.D-1,Math.floor(s+1e-9)); let a;
  if(k===c.k0) a=c.bs[k+1]*(s-c.s0)/Math.max(1e-6,(k+1-c.s0)); else a=c.bs[k]+(c.bs[k+1]-c.bs[k])*(s-k);
  let i=c.i||0; if(c.cum[i]>a) i=0; while(i<c.cum.length-2&&c.cum[i+1]<a) i++; c.i=i; const u=Math.max(0,Math.min(1,(a-c.cum[i])/Math.max(1e-9,c.cum[i+1]-c.cum[i])));
  return [c.raw[i][0]+(c.raw[i+1][0]-c.raw[i][0])*u, c.raw[i][1]+(c.raw[i+1][1]-c.raw[i][1])*u]; }
function initRunners(P){ const list=[]; const R=FIELDERS.list.find(g=>g.kind==='R');
  if(R) list.push({f:R, name:(ROSTER._batter||{}).name||'The batter', speed:(ROSTER._batter||{}).speed||75, orig:0, s:0, last:0, target:1, batter:true});
  for(const b of [1,2,3]){ const r=FIELDERS.bases[b]; if(!r) continue; const f=FIELDERS.list.find(g=>g.pos==='R'+b); list.push({f, name:r.name, speed:r.speed||75, orig:b, s:b, last:b, target:b}); }
  /* forced runners go on their own */
  for(const r of list){ if(r.batter) continue; let forced=true; for(let k=0;k<r.orig;k++) if(!list.some(q=>q.orig===k)) forced=false; r.forced=forced; if(forced) r.target=r.orig+1; }
  P.runners=list; P.runStart=0.45; RUNK.up=RUNK.down=false; }
function leadRunner(P){ return (P.runners||[]).filter(r=>!r.out&&!r.scored).sort((a,b)=>(b.s-a.s)||((a.batter?1:0)-(b.batter?1:0))||(b.orig-a.orig))[0]; }
function forceAt(P,r,next,dir){ if(dir<=0) return false; if(r.batter) return next===1; return !!r.forced && next===r.orig+1 && !P.runners.some(q=>q.out&&(q.batter||q.orig<r.orig)); }
/* he slides by himself: the man with the ball, or a throw in the air, is within 25 ft of him or of the bag he is running to (the slide itself starts inside 10 ft of the bag, as before). The slide keys still work for the lead runner. Nobody slides into 1st on the batter's run through the bag. */
function slideWanted(P,r,f){ const to=Math.round(r.target); if(r.batter && to===1) return false;
  if(P.slideTap!=null && r===leadRunner(P) && (P.now||0)-P.slideTap<2.5) return true;
  const bg=BASEXY[to]||[0,0], near=(x,y)=>Math.hypot(x-f.x,y-f.y)<=25 || Math.hypot(x-bg[0],y-bg[1])<=25;
  const h=P.held&&!P.ballFly&&!P.pending&&!P.loose?P.held.f:null;   /* DW 2026-11-22: no tag while the ball is loose */ if(h && near(h.x,h.y)) return true;
  if(P.ballFly){ const b=playBallPos(P.now||0); if(b && near(b[0],b[1])) return true; }
  return false; }
function liveRun(P,n){ try{ const b=window.__bugD; if(!b || (b.outs|0)>=2 || !n) return; P.liveRuns=(P.liveRuns|0)+n; const k=b.half?'home':'vis', c=Object.assign({},b); c[k]=(b[k]|0)+P.liveRuns; c.noPulse=true; drawBug(c); try{ parent.postMessage({f3d:'run', n:P.liveRuns},'*'); }catch(e){} }catch(e){} }
/* scoring the defense the way a baseball scorer does: the man who has the ball when a runner is put out gets the putout, everyone who handled it before him on the play gets an assist */
function defTrack(P){ try{ const D=P.def||(P.def={po:[],a:[],e:[],chain:[]}), hp=P.held&&P.held.f?P.held.f.pos:null; if(hp && hp!==P._dh) D.chain.push(hp); P._dh=hp;
    for(const r of P.runners){ if(!r.out || r._dc) continue; r._dc=1; const who=hp||D.chain[D.chain.length-1]||(P.fielder&&P.fielder.pos); if(!who) continue; D.po.push(who);
      const li=D.chain.lastIndexOf(who), seen=new Set(); for(let i=0;i<(li<0?D.chain.length:li);i++){ const q=D.chain[i]; if(q!==who && !seen.has(q)){ seen.add(q); D.a.push(q); } } } }catch(e){} }
function defResult(P){ try{ if(!P || P.passive) return null; const D=P.def||{po:[],a:[],e:[]}, o={po:D.po.slice(), a:D.a.slice(), e:[], roe:false};
    if(P.bobble && P.fielder){ const B=(P.runners||[]).find(r=>r.batter), air=!!(P.catch&&P.catch.air), reached=!!(B && !B.out); if(reached && (air || P.fielder.kind!=='OF')){ o.e.push(P.fielder.pos); o.roe=reached; } }   /* a dropped fly or pop-up, or an infielder's bobble that lets the batter reach */
    if(P.wildBy && !o.e.includes(P.wildBy)) o.e.push(P.wildBy);   /* DW 2026-11-22: a throwing error */
    return o; }catch(e){ return null; } }
const PICKLE={lv:5, ramp:0.35};   /* DW 2026-11-23: rundown = 5 speed levels slower, 0.35 s to get going again after each turn */
function hrFlash(P){ const D=(globalThis.top&&globalThis.top.document)||document; if(!P||P.practice||window.__bpOn) return;   /* DW 2026-11-24: BP = distance said only, no big FT sign over the next pitch */
  const n=Math.max(1,(P.runners||[]).filter(r=>!r.out&&!r.scored).length), ft=Math.round(projectedCarry(flight)), slam=n>=4, kind=slam?'GRAND SLAM':n===1?'SOLO HOME RUN':n+'-RUN HOME RUN';
  if(!D.getElementById('hrFlashCss')){ const st=D.createElement('style'); st.id='hrFlashCss'; st.textContent=`#hrFlash{position:fixed;left:50%;top:31vh;transform:translate(-50%,-50%) scale(.6);z-index:9998;pointer-events:none;text-align:center;opacity:0;transition:opacity .3s,transform .35s cubic-bezier(.2,1.4,.4,1);font-family:'Barlow Condensed',system-ui,sans-serif;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.85),0 0 2px #000}
#hrFlash.on{opacity:1;transform:translate(-50%,-50%) scale(1)} #hrFlash .ft{font-weight:900;font-size:clamp(70px,13vw,190px);line-height:.9;letter-spacing:.02em;color:#ff4d5a} #hrFlash .ft small{font-size:.38em;margin-left:.12em;color:#fff}
#hrFlash .k{font-weight:900;font-size:clamp(26px,4.4vw,64px);letter-spacing:.12em;line-height:1;margin-top:4px;background:rgba(8,12,18,.72);padding:6px 22px;border-radius:10px;display:inline-block;border:2px solid rgba(255,77,90,.6)}
#hrFlash.slam .k{background:#c8102e;border-color:#ff4d5a;animation:hrPulse .55s ease-in-out infinite alternate} #hrFlash.slam .ft{animation:hrPulse .55s ease-in-out infinite alternate}
@keyframes hrPulse{from{transform:scale(1);filter:brightness(1)}to{transform:scale(1.12);filter:brightness(1.35)}}`; D.head.appendChild(st); }
  let el=D.getElementById('hrFlash'); if(!el){ el=D.createElement('div'); el.id='hrFlash'; D.body.appendChild(el); }
  { let lx=0; try{ const sm=flight&&flight.samples; if(sm&&sm.length) lx=sm.at(-1).x; }catch(e){} el.style.left=lx<0?'74%':'26%'; }   /* DW 2026-12-01: never over the ball */ el.className=slam?'slam':''; el.innerHTML='<div class="ft">'+ft+'<small>FT</small></div><div class="k">'+kind+'</div>'; void el.offsetWidth; el.classList.add('on'); clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove('on'),slam?5000:3800); }
function stepRunners(P,t,dt){ if(P.ended && P.runners) return;   /* DW 2026-12-01: play is scored, no more outs */ if(!P.runners) initRunners(P);
  if(window.__drillOn && P.runners){ if(!P._drSp){ P._drSp=1; for(const r of P.runners) if(r.batter) r.speed=window.__drillRun||50; } const B=P.runners.find(r=>r.batter); if(B && P.t1B==null && B.s>=1-1e-3) P.t1B=t; if(P.hbK===1 && P.b1T==null) P.b1T=P.hbT; }   /* DW 2026-11-25: infield drill timing */ if(t<P.runStart) { P.finishAt=null; return; }
  if(P.hrLive && !P.hrGone && t>=P.hrOutT){ P.hrGone=true; try{ hrFlash(P); }catch(e){} P.finishAt=Math.max(t+1.0, (flight&&flight.landed?flight.landed.t:0)+1.0, (flight&&flight.tg?flight.tg.t+2.6:0));   /* tsmash: watch the target go down */   /* DW 2026-11-19: watch it come down behind the fence before the next batter */ { const b=window.__bugD, over=b && b.lim>0 && ((b.half?b.hrh:b.hrv)|0)>=b.lim; if(!over) liveRun(P, P.runners.filter(r=>!r.out&&!r.scored).length); }   /* a homer: everybody's run goes up as it clears the fence (not when it is over the limit) */
    for(const r of P.runners){ if(r.out||r.scored) continue; r.s=r.target=4; r.scored=true; r.stopAt=null; r.ovPh=null; r.ov=0; r.f.running=false; setAnim(r.f,'ready',false); } }   // DW: it's gone, the play ends here (no trot)
  if(P.hrGone){ return; }
  const h=P.held&&!P.ballFly&&!P.pending&&!P.loose?P.held.f:null;   /* DW 2026-11-22: no tag while the ball is loose */
  const onBag=k=>{ if(!h||!h.mats||h.toBag) return false; const [bx,by]=bagSpot(BASEKEY[k]); return Math.hypot(h.x-bx,h.y-by)<3.6; };
  if(P.how==='caught' && !P.bobble && P.held && !P.flyBack){ P.flyBack=true; for(const r of P.runners){ if(r.batter){ r.out=true; r.res='out on the catch'; startExit(r); } else { r.target=r.orig; r.forced=false; } } }
  if(!P.hrGone) runnerTargets(P); else for(const r of P.runners) if(!r.out&&!r.scored) r.target=4;
  let busy=false;
  /* DW 2026-11-20: an infielder holding the ball goes after a runner caught off his base (stopped or heading back), cautiously; the throw keys still work */
  if(h && h.mats && h.kind!=='OF' && !h.toBag && !P.thirdOutT){ let best=null, bd=1e9;
    for(const r of P.runners){ if(r.out||r.scored||r.ovPh||r.sl) continue; if(Math.abs(r.s-Math.round(r.s))*BASE_FT<=RUN_SNAP) continue; if(r.target>r.s+0.008) continue;
      const d=Math.hypot(r.f.x-h.x,r.f.y-h.y); if(d<bd){ bd=d; best=r; } }
    if(best && bd<95){ P.chaseT=(P.chaseT||0)+dt; busy=true; P.idleSince=t;
      if(P.chaseT>0.35 && bd>1){ P.chaseV=Math.min(18+10*((h.r&&h.r.speed)||75)/99,(P.chaseV||0)+ACCEL*dt); const st=Math.min(bd, P.chaseV*dt);   /* DW 2026-11-20: he runs him down at his own Speed rating (same feet per second as a runner with that rating) */ h.x+=(best.f.x-h.x)/bd*st; h.y+=(best.f.y-h.y)/bd*st; P.chasing=h;
        const fl=screenDir(h,best.f.x,best.f.y)>0; if(h.anim!=='move_right') setAnim(h,'move_right',false,fl); else h.flip=fl; } }
    else { P.chaseT=0; P.chaseV=0; } }
  else { P.chaseT=0; P.chaseV=0; }
  for(const k of [1,2,3,4]){ if(onBag(k)){ if(P.hbK!==k){ P.hbK=k; P.hbT=t; } } else if(P.hbK===k) P.hbK=null; }   /* DW 2026-11-25 */
  const tagReady=k=>P.hbK===k && t-P.hbT>=0.2;
  for(const r of P.runners){ if(r.exit){ stepExit(r,dt); const E=r.exit; if(E.i<E.pts.length && E.pts[E.i][2]==='run') busy=true; } }   /* the play waits while the batter runs through 1st */   /* walking off never holds up the next batter */
  for(const r of P.runners){ if(r.out||r.scored) continue; const f=r.f; f.running=true; if(f.kind==='BR') f.on=true;
    if(h && !r.ovPh && !r.sl && Math.abs(r.s-Math.round(r.s))*BASE_FT>RUN_SNAP && Math.hypot(h.x-f.x,h.y-f.y)<3.2){ r.out=true; r.res='tagged out'; startExit(r); continue; }   /* a fielder with the ball tags a runner who is off the base */
    const dir=Math.sign(r.target-r.s);
    { const kb=Math.round(r.s); if(Math.abs(r.s-kb)*BASE_FT<=2.8) r.safeOn=kb; else if(r.safeOn!=null && Math.abs(r.s-r.safeOn)*BASE_FT>2.8) r.safeOn=null; }   /* DW 2026-11-23: back on the bag = safe, no late tag */
    { const off=Math.abs(r.s-Math.round(r.s))*BASE_FT>RUN_SNAP, ifBall=(P.held&&P.held.f&&P.held.f.kind!=='OF')||(P.ballFly&&P.recv&&P.recv.kind!=='OF');   /* DW 2026-11-23: in a pickle */
      if(!off) r.pk=false; else if(dir && r.ldir && dir!==r.ldir && ifBall && !r.sl){ r.pk=true; r.pkT=t; } if(dir) r.ldir=dir; }
    const sp=(18+10*Math.max(1,(r.speed||50)-(r.pk?PICKLE.lv*98/29:0))/99)/BASE_FT*(P.hrGone?0.75:1)*(r.pk&&r.pkT!=null?Math.min(1,0.15+0.85*(t-r.pkT)/PICKLE.ramp):1);
    if(r.ovPh){ /* DW: on a grounder he runs through 1st 12 ft, pulls up and walks back; on an overthrow (Up) he heads back to the bag and on to 2nd */
      const b1=pathXY(1), b0=pathXY(0), ux=b1[0]-b0[0], uy=b1[1]-b0[1], ul=Math.hypot(ux,uy), go=r.target>1;
      if(go && r.ovPh!=='go'){ r.ovPh='go'; f.animRate=1; }
      if(r.ovPh==='out'){ r.ovV=Math.max(6, r.ovV-34*dt); r.ov+=r.ovV*dt; busy=true; if(r.ov>=r.ovMax){ r.ov=r.ovMax; r.ovPh='back'; } }
      else if(r.ovPh==='back'){ r.ov=Math.max(0, r.ov-5*dt); f.animRate=0.5; busy=true; }
      else { r.ov=Math.max(0, r.ov-sp*BASE_FT*0.8*dt); busy=true; }
      const back=r.ovPh!=='out', x=b1[0]+ux/ul*r.ov, y=b1[1]+uy/ul*r.ov; f.x=x; f.y=y;
      if(r.ov<=0){ r.ovPh=null; f.animRate=1; if(!go) setAnim(f,'ready',false); }
      else { const tx=back?b1[0]:x+ux, ty=back?b1[1]:y+uy; if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,tx,ty)>0); else f.flip=screenDir(f,tx,ty)>0; }
      if(r.ovPh || !go) continue; }
    if(r.sl){ busy=true; const q=r.sl, Z=RUN3D.slideZ, G=RUN3D.SLIDE; q.t+=dt*(q.t<G.at?(q.rate||1):1); { const dd=Math.abs(q.to-r.s)*BASE_FT; if(!q.res && (dd<=4.0 || r.safeOn===q.to) && q.safeAt==null) q.safeAt=t;   /* DW 2026-12-01: was 2.8 ft */   /* DW 2026-11-22: his leading foot is on the bag: safe, no late tag */
        const frc=forceAt(P,r,q.to,q.dir); if(q.safeAt==null && !frc && q.tagAt==null && onBag(q.to) && dd<=6) q.tagAt=t;   /* DW 2026-11-22: the glove still has to come down on him */
        if(q.safeAt==null && !q.res && ((frc && onBag(q.to)) || (q.tagAt!=null && t>=q.tagAt))){ q.res=(frc?'out at ':'tagged out at ')+['home','1st','2nd','3rd','home'][q.to]; q.resDd=dd; }
        if(q.safeAt!=null && q.ballAt==null && onBag(q.to)) q.ballAt=t; }
      const adv=q.kd*(Z(Math.min(q.t,G.at))-Z(G.t0))+(q.t>G.at?q.k2*(Z(q.t)-Z(G.at)):0); runPrep(r,q.dir,P); r.s=q.s0+q.dir*Math.min(q.dist,adv)/BASE_FT; r.target=q.to;
      if(q.res && q.t>=G.at+0.25){ r.sl=null; f.slideT=null; r.out=true; r.res=q.res; startExit(r); continue; }
      if(q.t>=RUN3D.slideDur-0.03){ r.s=q.to; r.sl=null; f.slideT=null; if(q.dir>0) r.last=q.to; } else f.slideT=q.t;
      { const [sx,sy]=runXY(r,q.dir); if(q.p0){ const u=Math.max(0,Math.min(1,Math.min(q.dist,adv)/q.dist)); f.x=q.p0[0]+(q.c[0]-q.p0[0])*u; f.y=q.p0[1]+(q.c[1]-q.p0[1])*u; } else { f.x=sx; f.y=sy; } } if(f.anim!=='move_right') setAnim(f,'move_right',false,false); continue; }
    if(RUN3D.slideZ && !r.ovPh && slideWanted(P,r,f) && Math.abs(r.target-Math.round(r.target))<1e-6 && Math.abs(r.target-r.s)>0.008){ const G=RUN3D.SLIDE, Z=RUN3D.slideZ, to=Math.round(r.target), dist=Math.abs(to-r.s)*BASE_FT, reach=G.reach, zs=Z(G.at)-Z(G.t0);
      if(Math.abs(to-r.s)<=1 && dist<=Math.min(zs+reach,G.start||10) && dist>reach+2){ r.sl={p0:[f.x,f.y], c:([null,[53*BK-1.3,53*BK-0.1],[0,106.07*BK],[-(53*BK-1.3),53*BK-0.1],[0,0.7]][to]||BASEXY[to]||[0,0]) /* the middle of the bag as it is drawn */, rate:Math.min(1.6,zs/(dist-reach)), t:G.t0, s0:r.s, to, dir:Math.sign(to-r.s), dist, kd:(dist-reach)/zs, k2:reach/(Z(9)-Z(G.at))}; P.slideTap=null; } }
    if(dir>0 && r.target-r.s<=0.008 && r.target<4 && Math.abs(r.target-Math.round(r.target))<1e-6 && f.anim==='move_right' && typeof RUNK!=='undefined' && RUNK.up && leadRunner(P)===r && !r.keyLock && !(r.batter && r.target<=1 && P.fielder && P.fielder.kind!=='OF')) r.target=Math.round(r.target)+1;   /* Up held and he is a step from the bag: he keeps going, no stop on the bag */
    if(Math.abs(r.target-r.s)>0.008){ busy=true; r.moved=true;
      const next=dir>0?Math.floor(r.s+1e-6)+1:Math.ceil(r.s-1e-6)-1;   /* the bag he's heading for */
      if(onBag(next)){ const dbl=P.flyBack&&!r.tagged&&dir<0, frc=dbl||forceAt(P,r,next,dir); if((frc && Math.abs(next-r.s)*BASE_FT>2.0) || (Math.abs(next-r.s)*BASE_FT<=4.5 && Math.abs(next-r.s)*BASE_FT>2.8 && r.safeOn!==next && tagReady(next))){ r.out=true; r.res=(dbl?'doubled off ':frc?'out at ':'tagged out at ')+['home','1st','2nd','3rd','home'][next]; startExit(r); continue; } }
      const rk=runPrep(r,dir,P); let ns=r.s+dir*Math.min(Math.abs(r.target-r.s), sp*dt*rk);
      if(dir>0 && sp*dt*rk>=Math.abs(r.target-r.s) && r.target<4 && Math.abs(r.target-Math.round(r.target))<1e-6 && typeof RUNK!=='undefined' && RUNK.up && leadRunner(P)===r && !r.keyLock && !(r.batter && r.target<=1 && P.fielder && P.fielder.kind!=='OF')){ const left=sp*dt*rk-Math.abs(r.target-r.s); r.target=Math.round(r.target)+1; ns=Math.min(r.target, ns+left); } if(dir>0 && Math.floor(ns+1e-6)>Math.floor(r.s+1e-6)) r.last=Math.floor(ns+1e-6);
      if(r.batter && !r.ovDone && dir>0 && r.s<1 && ns>=1-1e-6 && r.target<=1 && P.fielder && P.fielder.kind!=='OF' && !(P.how==='caught'&&!P.bobble)){ r.s=1; r.ovDone=true; r.ovPh='out'; r.ov=0; r.ovV=sp*BASE_FT; r.ovMax=12+Math.random(); continue; }
      r.s=ns;
      const [x,y]=runXY(r,dir); const [tx,ty]=pathXY(r.s+dir*0.05); f.x=x; f.y=y; if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,tx,ty)>0); else f.flip=screenDir(f,tx,ty)>0;
    } else { if(r.batter && !r.ovDone && r.target===1 && r.s<1 && P.fielder && P.fielder.kind!=='OF' && !(P.how==='caught'&&!P.bobble)){ const sp0=(18+10*r.speed/99); r.s=1; r.ovDone=true; r.ovPh='out'; r.ov=0; r.ovV=sp0; r.ovMax=12+Math.random(); continue; }   /* DW 2026-11-22 run-through fix */
      r.s=r.target; if(f.anim==='move_right') setAnim(f,'ready',false); if(Math.abs(r.s-Math.round(r.s))*BASE_FT>RUN_SNAP){ busy=true; P.offBase=t; }   /* a runner standing between bases: the play stays live */
      { const cn=RUN_CORNER[Math.round(r.s)]; if(cn && Math.abs(r.s-Math.round(r.s))<1e-6 && r.moved){ const dx=cn[0]-f.x, dy=cn[1]-f.y, d=Math.hypot(dx,dy); if(d>0.05 && d<8){ const st=Math.min(d,5*dt); f.x+=dx/d*st; f.y+=dy/d*st; } } }
      if(r.s>=4){ r.scored=true; if(!r.exit){ liveRun(P,1); r.exit={pts:[[f.x+5.5,f.y-5.5,'jog'],[f.x+10,f.y-8,'walk'],[f.x+19,f.y-6,'walk']], i:0}; f.running=true; } } }
  }
  defTrack(P);
  const B=P.runners.find(r=>r.batter); if(B && !P.run) P.run={}; if(B){ P.run.done=!busy; P.run.res = B.out ? B.res : B.s>=1 ? (B.s>=4?'scored':B.s>=3?'safe at 3rd':B.s>=2?'safe at 2nd':'safe at 1st') : null; }
  if(busy || (P.hrLive && !P.hrGone)) P.finishAt=null; else if(P.finishAt==null && !P.held && !P.ballFly && t>P.runStart+6) P.finishAt=t+1.5;
  if(flight && flight.windHeld && !P.saidWind){ const tl=(P.how==='caught'&&P.catch)?P.catch.t:(flight.landed?flight.landed.t:1e9); if(t>=tl+0.7){ P.saidWind=true; try{ liveCall('@Q:The wind held that one up!'); }catch(e){} } }   /* DW 2026-11-22 */
  if(!P.passive && !P.practice && !P.hrLive && !P.ended){ const outs=runOuts()+P.runners.filter(r=>r.out).length; if(outs>=3){ if(!P.thirdOutT) P.thirdOutT=t; if(!P.walkOff){ P.walkOff=true; for(const g of FIELDERS.list){ if(g.kind==='IF'||g.kind==='OF'||g.kind==='P'||g.kind==='C'){ const side=(window.__bugD&&window.__bugD.half)?1:-1;   /* DW 2026-12-01 */ g.toBag=null; g.task={type:'walkoff', tx:side*(DUGOUT[0]+((g.x*7)%9)), ty:DUGOUT[1]+((g.y*3)%7)}; } } }
      if(!P.saidEnd && t>=P.thirdOutT+0.9){ P.saidEnd=true; try{ liveCall('@Q:End of the inning!'); }catch(e){} try{ bigNote('3 OUTS · END OF THE INNING'); }catch(e){} for(const g of FIELDERS.list){ if(g.kind==='IF'||g.kind==='OF'||g.kind==='P'||g.kind==='C'){ const side=(window.__bugD&&window.__bugD.half)?1:-1;   /* DW 2026-12-01 */ g.task={type:'walkoff', tx:side*(DUGOUT[0]+((g.x*7)%9)), ty:DUGOUT[1]+((g.y*3)%7)}; } } } P.finishAt=Math.min(P.finishAt==null?1e9:P.finishAt, P.thirdOutT+3.0); }   /* DW 2026-11-25: they walk off for 2 seconds */ }   /* DW 2026-11-22: third out ends it, whatever is still moving */
}
const DUGOUT=[82,26];
function bigNote(txt){ const D=(globalThis.top&&globalThis.top.document)||document; let el=D.getElementById('bigNote'); if(!el){ el=D.createElement('div'); el.id='bigNote'; el.style.cssText="position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:70;pointer-events:none;padding:10px 26px;border-radius:12px;background:rgba(10,14,20,.86);border:2px solid #ff4d5a;color:#ff4d5a;font:800 34px/1 'Barlow Condensed',system-ui,sans-serif;letter-spacing:.06em;box-shadow:0 6px 24px rgba(0,0,0,.5);transition:opacity .35s"; D.body.appendChild(el); } el.textContent=txt; el.style.opacity='1'; clearTimeout(el._t); el._t=setTimeout(()=>{ el.style.opacity='0'; },1900); }   /* DW 2026-11-25: make double plays and the 3rd out clear */   /* DW: an out runner veers off into foul ground and walks back to the dugout (1st-base side) */
function outNumWord(P){ let o=0; try{ o=runOuts()+((P&&P.runners)||[]).filter(q=>q.out).length; }catch(e){ return ''; } return o>=1&&o<=3?' Out number '+['one','two','three'][o-1]+'.':''; }   /* DW 2026-11-23 */
function outCall(r){ const P=FIELDERS.play; if(!P||P.passive||!r||!r.res) return; if(/catch/.test(r.res)){ const w=outNumWord(P); if(w) liveCall('@Q:'+w.trim()); return; } P.nOuts=(P.nOuts||0)+1; const n=P.nOuts;
  const L=f=>{ const w=String((f&&NAME[f.pos])||'').replace(/ \(.*\)/,'').trim().split(/\s+/); return w[w.length-1]||'he'; }, h=P.held&&P.held.f, p=P.passFrom, m=/(home|1st|2nd|3rd)/.exec(r.res), base=m?({home:'home','1st':'first','2nd':'second','3rd':'third'})[m[1]]:'';
  let t='';
  if(n===1){ if(r.batter && base==='first'){ const w=outNumWord(P); if(w) liveCall('@Q:'+w.trim()); return; } if(/doubled/.test(r.res)) t='And he is doubled off '+base+'!'; else if(h&&p&&p!==h) t=L(p)+' over to '+L(h)+' for one'; else if(h) t=L(h)+(/tagged/.test(r.res)?' puts the tag on for one':' steps on '+(base||'the bag')+' for one'); }
  if(n===2) try{ bigNote('DOUBLE PLAY!'); }catch(e){}
  if(n===2) t=(P.nOuts1st?'and ':'and on to ')+(base||'the bag')+(base==='first'?', in time for the double play!':' for the double play!');
  else if(n===3) t='Triple play!';
  if(n===1 && r.batter) P.nOuts1st=true; { const w=outNumWord(P); t=t?t.replace(/[.!]?$/,m=>m||'.')+w:w.trim(); } if(t) liveCall('@Q:'+t); }   /* DW 2026-11-22 */
function startExit(r){ try{ outCall(r); }catch(e){} const f=r.f; const pts=[];
  if(r.batter && /1st/.test(r.res||'') && r.s<1.05){ const b1=pathXY(1), b0=pathXY(0), ux=b1[0]-b0[0], uy=b1[1]-b0[1], ul=Math.hypot(ux,uy), go=8+2*Math.random(), ex=b1[0]+ux/ul*go, ey=b1[1]+uy/ul*go;
    pts.push([ex, ey, 'run'], [ex+ux/ul*4+5, ey+uy/ul*4-5, 'jog']); }   /* full speed through the bag and 8 to 10 ft past it, then he peels off into foul ground */
  else if(r.res==='out at 1st'){ pts.push([f.x+9, f.y+5, 'jog'], [f.x+14, f.y-2, 'walk']); }   /* runs through the bag, peels off into foul ground */
  pts.push([DUGOUT[0], DUGOUT[1], 'walk']); r.exit={pts, i:0}; f.running=true; }
function stepExit(r,dt){ const f=r.f, E=r.exit; if(E.i>=E.pts.length){ return false; }
  const [tx,ty,mode]=E.pts[E.i], sp=mode==='run'?(18+10*(r.speed||50)/99):mode==='jog'?14:8, dx=tx-f.x, dy=ty-f.y, d=Math.hypot(dx,dy);
  if(d<0.6){ E.i++; if(E.i>=E.pts.length){ f.running=false; f.animRate=1; if(f.kind==='BR') f.on=false; setAnim(f,'ready',false); return false; } return true; }
  const st=Math.min(d, sp*dt); f.x+=dx/d*st; f.y+=dy/d*st; f.animRate=mode==='run'?1:mode==='jog'?0.8:0.5;
  if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,tx,ty)>0); else f.flip=screenDir(f,tx,ty)>0; return true; }
function runnersResult(P){ if(!P||!P.runners) return null; const bases=[null,null,null,null], runs=[], outs=[];
  for(const r of P.runners){ if(r.out) outs.push({name:r.name, res:r.res}); else if(r.scored||r.s>=4) runs.push(r.name); else { const b=r.target>r.s?r.target:Math.round(r.s); if(b>=4){ runs.push(r.name); continue; } if(b>=1&&b<=3) bases[b]={name:r.name, speed:r.speed}; } }
  return {bases, runs, outs}; }
/* DW 2026-11-18 runner controls: hold Up = the lead runner runs, hold Down = he goes back, let go = he stops where he is.
   Forced runners (and the batter to 1st) run on their own. Runners behind the lead keep going on their own as far as the runner ahead allows,
   until Down is tapped on the lead (they hold at the base they're running to) or that base's key is pressed: 6 = 1st, 8 = 2nd, 4 = 3rd. */
const RUNK={up:false, down:false, downAt:0}; window.__F3DI={RUNK, leadRunner, armSpeed, flyUp, runOuts, get P(){ return FIELDERS.play; }, get BASEXY(){ return BASEXY; }, get BASE_FT(){ return BASE_FT; }};   /* DW 2026-11-23: read by the computer baserunner (home screen patch) */
function flyUp(P){ return !!(P && P.how==='caught' && P.catch && (P.now||0)<P.catch.t); }
function runOuts(){ return ((window.__bugD||{}).outs)|0; }
function runMin(r){ if(!r.batter && flyUp(FIELDERS.play) && runOuts()<2) return r.orig; return (r.batter||r.forced)?r.orig+1:r.orig; }
const RUN_SNAP=6, RUN_CORNER=[null,[53*BK-1.3,53*BK],[0,106*BK-1.3],[-(53*BK-1.3),53*BK],null];   /* the inside corner of each bag (the one pointing at the pitcher) */
/* can a runner behind the lead tag up on this fly ball and beat the throw to the next base? */
function canTagUp(P,r,m){ const nx=r.orig+1, c=P.catch, f=P.fielder; if(!c||!f||nx>4) return false; const B=BASEXY[nx], d=Math.hypot(c.x-B[0],c.y-B[1]);
  const run=BASE_FT/(18+10*r.speed/99)+0.35, thr=0.6+d/armSpeed(f); return run+0.25+(m||0)<thr; }
function runnerTargets(P){ const live=P.runners.filter(r=>!r.out&&!r.scored).sort((a,b)=>(b.s-a.s)||((a.batter?1:0)-(b.batter?1:0))||(b.orig-a.orig)); if(!live.length) return;
  const now=performance.now();
  for(const r of live){ if(P.flyBack && !r.batter && !r.tagged){ if(r.s<=r.orig+0.001){ r.tagged=true; } } }
  const two=runOuts()>=2;   /* DW 2026-11-23: two outs = everybody goes on contact and nobody comes back */
  if(two && P.flyBack){ for(const r of live){ if(r.endT===undefined) r.endT=Math.min(4, r.s+0.1); r.target=Math.max(r.s, r.endT); } return; }   /* third out on the catch: a couple more steps and he eases up */
  live.forEach((r,i)=>{
    if(P.flyBack && !r.batter && !r.tagged){ r.target=r.orig; return; }   // caught fly ball: back to tag up first
    const mn=P.flyBack?r.orig:runMin(r);
    if(i===0){ // the lead runner: you drive him
      if(P._leadRef!==r){ const first=P._leadRef===undefined; P._leadRef=r; if(!first && Math.abs(r.s-Math.round(r.s))*75<=RUN_SNAP && (RUNK.up||RUNK.down)) r.keyLock=true; }   /* DW 2026-11-23: a fresh key press for the new lead runner */
      if(r.keyLock && !RUNK.up && !RUNK.down) r.keyLock=false; const KU=RUNK.up&&!r.keyLock, KD=RUNK.down&&!r.keyLock;
      if(!r.batter && !r.flyHeld && flyUp(P) && runOuts()<2){ r.flyHeld=true; r.target=r.orig; }
      if(P.flyBack && !r.batter && r.tagged && (r.orig===2||r.orig===3) && !KU && !KD && runOuts()+P.runners.filter(q=>q.out).length<3){ if(r.autoTag===undefined) r.autoTag=canTagUp(P,r,0.4); if(r.autoTag){ r.target=Math.min(4,r.orig+1); return; } }   /* DW 2026-11-23: deep fly, he tags and goes himself */   /* fly ball in the air: he stays until you send him */
      /* DW 2026-11-20: HOLD Up/8 = he runs for the next base, HOLD Down/2 = he goes back, let go = he stops. Let go anywhere close to a base (6 ft) and he is on it. */
      r.got=Math.max(r.got||0, Math.floor(r.s+0.02)); const hrK=!!(P.hrLive && !P.hrGone); const mn2=hrK?(r.batter?Math.max(2,r.got):Math.max(r.orig,r.got)):(P.how==='caught'&&!r.batter)?mn:Math.max(mn,r.got);   /* DW 2026-11-25: on a homer you drive the lead runner, he never goes by himself */
      if(KU) r.target=Math.min(4, Math.floor(r.s+1e-6)+1);
      else if(two && !r.batter && r.target<Math.min(4,r.orig+1)) r.target=Math.min(4, Math.max(Math.floor(r.s+1e-6)+1, r.orig+1));   /* two outs: he's off on contact */
      else if(two && !r.batter && r.target>=r.orig+1-1e-6 && !(KD && now-RUNK.downAt>250)){ }
      else if(KD && now-RUNK.downAt>250 && !(two && !r.batter && Math.ceil(r.s-1e-6)-1<=r.orig)) r.target=Math.max(mn2, Math.ceil(r.s-1e-6)-1);
      else { const nb=Math.round(r.s); r.target=Math.abs(r.s-nb)*75<=RUN_SNAP?nb:r.s; if(r.target<mn2-1e-3) r.target=mn2; }
      return; }
    if(!r.batter && flyUp(P) && runOuts()<2){ if(r.tagGo===undefined) r.tagGo=canTagUp(P,r);
      r.target=r.tagGo?r.orig:(r.forced?r.orig+0.5:r.orig); return; }   /* fly ball, less than 2 outs: deep enough to tag and make it = he stays on the bag to tag up; otherwise a forced runner goes halfway */
    if(P.flyBack && !r.batter){ const cap=Math.ceil(live[i-1].target-1e-6)-1; r.target=r.tagGo?Math.max(r.orig, Math.min(cap, r.orig+1)):r.orig; return; }   /* after the catch: he tags and goes if he can make it, otherwise he stays */
    if(r.batter && flyUp(P)){ r.target=Math.max(r.target,1); return; }
    if(r.batter && P.fielder && P.fielder.kind!=='OF' && r.s<=1+1e-3){ r.target=1; return; }
    const ahead=live[i-1], cap=Math.ceil(ahead.target-1e-6)-1;
    let t=cap; if(r.stopAt!=null) t=Math.min(t, r.stopAt);
    r.target=Math.max(Math.min(t,4), Math.min(mn, cap>=mn?mn:cap));
  }); }
function runnerKey(e,down){ const P=FIELDERS.play; if(!P || (P.passive && !(P.hrLive && !P.hrGone) && !P.foulLive) || !P.runners) return;
  if(e.target && /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  const kc=e.code||'';
  if(e.key==='ArrowUp'||kc==='Numpad8'){ e.preventDefault(); e.stopImmediatePropagation(); RUNK.up=down; if(down && !e.repeat) for(const q of P.runners) q.stopAt=null; }
  else if(e.key==='ArrowDown'||kc==='Numpad2'){ e.preventDefault(); e.stopImmediatePropagation(); if(down && !RUNK.down){ RUNK.downAt=performance.now();
      const live=P.runners.filter(r=>!r.out&&!r.scored).sort((a,b)=>b.s-a.s);   // tap Down: the lead stops, and the runners behind hold at the base they're running to
      live.slice(1).forEach(r=>{ r.stopAt=Math.max(runMin(r), Math.floor(r.s+1e-6)); }); }
    RUNK.down=down; }
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'||kc==='Numpad4'||kc==='Numpad6'){ e.preventDefault(); e.stopImmediatePropagation(); if(down && !e.repeat) P.slideTap=P.now||0; return; }   /* slide keys */
  else if(false){ const m=null, base=0;
    const live=P.runners.filter(r=>!r.out&&!r.scored).sort((a,b)=>b.s-a.s);
    for(const r of live.slice(1)) if(r.s<base-1e-3 && r.target>=base-1e-3 && Math.floor(r.s+1e-6)<base){ r.stopAt=Math.max(runMin(r),base); e.preventDefault(); break; } }
  else return;
  P.idleSince=P.now||0; P.finishAt=null; }
addEventListener('keydown',e=>runnerKey(e,true),true); addEventListener('keyup',e=>runnerKey(e,false),true);
addEventListener('blur',()=>{ RUNK.up=RUNK.down=false; });
addEventListener('keyup',e=>{ if(e.key==='ArrowUp'||e.code==='Numpad8') RUNK.up=false; else if(e.key==='ArrowDown'||e.code==='Numpad2') RUNK.down=false; },true);
function setRunners(b){ FIELDERS.bases=[null].concat((b||[]).slice(1,4).map(x=>x||null)); while(FIELDERS.bases.length<4) FIELDERS.bases.push(null); if(!FIELDERS.play) resetFielders(); }
function playBallPos(t){ const P=FIELDERS.play; if(!P || P.passive) return null; if(P.loose) return [P.loose.x,P.loose.y,0.2];
  if(P.ballFly && P.ballFly.fn) return P.ballFly.fn(Math.min(t,P.ballFly.t0+P.ballFly.dur));
  if(P.ballFly){ const b=P.ballFly, u=Math.min(1,(t-b.t0)/b.dur); return [b.from[0]+(b.to[0]-b.from[0])*u, b.from[1]+(b.to[1]-b.from[1])*u, 5-1.5*u+b.arc*4*u*(1-u)]; }
  if(P.bobble && P.catch && P.fielder && !P.held && t>=P.catch.t){ const f=P.fielder, u=Math.min(1,(t-P.catch.t)/P.bobble), cr=camRight(), sd=(f.r&&f.r.lefty?-1:1)*0.85;
    const gx=f.x+cr.x*sd, gy=f.y-cr.y*sd, gh=3.3, dx=Math.sin(P.bobDir)*P.bobDist, dy=Math.cos(P.bobDir)*P.bobDist;
    if(P.bobKind==='juggle'){ const k=Math.min(1,u*1.15); return [gx+dx*0.25*Math.sin(Math.PI*k), gy+dy*0.25*Math.sin(Math.PI*k), gh+2.4*Math.abs(Math.sin(2*Math.PI*k))*(1-0.35*k)]; }
    const out=P.bobKind==='kick'?0.3:0.35, back=0.75;   // the ball gets away, sits, then he picks it up
    if(u<out){ const v=u/out, hop=P.bobKind==='kick'?0.9*Math.abs(Math.sin(2*Math.PI*v))*(1-v):0; return [gx+dx*v, gy+dy*v, P.bobKind==='kick'?0.12+hop:Math.max(0.12,gh*(1-v*v*2.2))+0.6*Math.max(0,Math.sin(Math.PI*(v-0.45)/0.55))*(v>0.45?1:0)]; }
    if(u<back) return [gx+dx, gy+dy, 0.12];
    const v=(u-back)/(1-back); return [gx+dx*(1-v), gy+dy*(1-v), 0.12+(gh-0.12)*v]; }
  if(P.held){ const f=P.held.f; if(!f.mats) return [f.x,f.y,3.5];
    try{ const I=RUN3D.inst.get(f), thr=!!(P.pending && P.pending.f===f), hb=I&&I.b&&(thr?I.b.RightHand:I.b.LeftHand);   /* 3D fielder: the ball rides in the pocket of his glove, and goes to his throwing hand for the throw */
      if(hb){ const v=hb.getWorldPosition(new THREE.Vector3()); if(!thr && I.b.LeftHandMiddle1){ const m=I.b.LeftHandMiddle1.getWorldPosition(new THREE.Vector3()); v.addScaledVector(m.sub(v),1.5); }
        let q=[v.x,-v.z,v.y]; if(Math.hypot(q[0]-f.x,q[1]-f.y)<7 && q[2]>0 && q[2]<11){ window.__gloveBall=(window.__gloveBall|0)+1;
          if(!thr && P.catch && P.fielder===f && t>=P.catch.t && t-P.catch.t<0.14){ const u=(t-P.catch.t)/0.14, h0=P.catch.h!=null?P.catch.h:q[2]; q=[P.catch.x+(q[0]-P.catch.x)*u, P.catch.y+(q[1]-P.catch.y)*u, h0+(q[2]-h0)*u]; }   /* it settles from where it was caught into the pocket */
          return q; } } }catch(e){}
    const cr=camRight(), lefty=!!(f.r&&f.r.lefty), sc=f.kind==='OF'?1.2:f.kind==='C'?0.85:1;
    let side, h;   /* DW: the ball sits in his glove; when he throws it moves to his throwing hand */
    if(P.pending && P.pending.f===f){ const dir=screenDir(f,BASES[P.pending.k][0],BASES[P.pending.k][1]); side=-dir*1.1; h=5.6; }
    else if(f.anim==='move_right' || f.toBag){ side=(lefty?-1:1)*0.7; h=3.6; }
    else { side=(lefty?-1:1)*0.85; h=f.kind==='C'?2.2:3.3; }
    side*=sc; h*=sc;
    /* camRight is in three.js x/z; field coords are (x, -z) */
    return [f.x+cr.x*side, f.y-cr.y*side, h]; }
  return null; }

/* DW 2026-11-20: 3D Arlis Miller is the runner for everyone (for now). His model loads from players/arlis_runner.js; if that file is missing
   the old runner pictures stay. The plate view still draws its small runners from the pictures. */
/* DW 2026-11-25: bare throwing hand (no white batting glove) on the 3D fielders and runners */
/* From the moves sandbox (players3d/arlis/sandbox3/index.html), 2026-11-25. Needs THREE and V3=THREE.Vector3.
   bareRightHand(root) = right hand to skin; bareRightHand(root,'Left',[120,82,45]) = left hand to glove leather (no white inside the glove).
   Call once after the 3D Arlis loads, before any uniform reskin copies the texture. */
// paint the right batting glove the colour of his skin: find the texture area used by the right hand's vertices and fill it
function bareRightHand(inner,side='Right',fixed=null){ const V3=THREE.Vector3;
 inner.traverse(o=>{if(!o.isSkinnedMesh||!o.material||!o.material.map||!o.material.map.image)return;
  const g=o.geometry,uv=g.attributes.uv,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,idx=g.index,bones=o.skeleton.bones;
  const isR=bones.map(b=>new RegExp(side+'Hand').test(b.name)),isHead=bones.map(b=>/Head$|HeadTop/.test(b.name));
  o.skeleton.pose();o.updateMatrixWorld(true);const hb=bones.find(b=>new RegExp(side+'Hand$').test(b.name)),fb=bones.find(b=>new RegExp(side+'ForeArm$').test(b.name));
  const wp=hb.getWorldPosition(new V3()),dir=wp.clone().sub(fb.getWorldPosition(new V3())).normalize(),pos=g.attributes.position,tv=new V3();
  const handV=new Float32Array(uv.count);for(let v=0;v<uv.count;v++){tv.fromBufferAttribute(pos,v);o.applyBoneTransform(v,tv);tv.applyMatrix4(o.matrixWorld);const d=tv.sub(wp).dot(dir);handV[v]=d;}
  const fl=wp.distanceTo(fb.getWorldPosition(new V3()));
  const wOn=(v,f)=>{if(f===isR){const d=handV[v];const p=d>0.02*fl?1:0;let w=0;for(let k=0;k<4;k++){const b=si.getComponent(v,k);if(f[b])w+=sw.getComponent(v,k);}return Math.max(p,w);}let w=0;for(let k=0;k<4;k++){const b=si.getComponent(v,k);if(f[b])w+=sw.getComponent(v,k);}return w;};
  const img=o.material.map.image,W=img.width,H=img.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(img,0,0);
  const D=x.getImageData(0,0,W,H).data,flip=o.material.map.flipY;
  const P=v=>[uv.getX(v)*W,(flip?1-uv.getY(v):uv.getY(v))*H];
  // skin tone: median of skin-like texels on the face
  const sk=[];for(let v=0;v<uv.count;v++)if(wOn(v,isHead)>0.8){const [px,py]=P(v);const i=((Math.min(H-1,py|0))*W+Math.min(W-1,px|0))*4,r=D[i],gg=D[i+1],b=D[i+2];if(r>120&&r>gg+12&&gg>b+5&&r<245)sk.push([r,gg,b]);}
  if(fixed){sk.length=0;for(let k=0;k<11;k++)sk.push(fixed);}if(sk.length<10)return;const med=k=>sk.map(a=>a[k]).sort((a,b)=>a-b)[sk.length>>1];const col=`rgb(${med(0)},${med(1)},${med(2)})`;
  x.fillStyle=col;x.strokeStyle=col;x.lineWidth=3;x.lineJoin='round';let nt=0,mt=null;
  const tri=idx?idx.count/3:uv.count/3;for(let t=0;t<tri;t++){const a=idx?idx.getX(3*t):3*t,b=idx?idx.getX(3*t+1):3*t+1,cc=idx?idx.getX(3*t+2):3*t+2;
   const wr=wOn(a,isR)+wOn(b,isR)+wOn(cc,isR);if(wr<0.3)continue;const A=P(a),B=P(b),C=P(cc);
   if(wr>=0.9){x.beginPath();x.moveTo(...A);x.lineTo(...B);x.lineTo(...C);x.closePath();x.fill();x.lineWidth=14;x.stroke();nt++;(mt||(mt=[])).push([A,B,C]);}
   else{(mt||(mt=[])).push([A,B,C]);}}
  // edge of the hand (wrist): only turn the white glove leather into skin, leave the sleeve/uniform alone
  if(mt){const m=document.createElement('canvas');m.width=W;m.height=H;const mx=m.getContext('2d');mx.fillStyle='#fff';mx.strokeStyle='#fff';mx.lineWidth=28;mx.lineJoin='round';
   for(const [A,B,C] of mt){mx.beginPath();mx.moveTo(...A);mx.lineTo(...B);mx.lineTo(...C);mx.closePath();mx.fill();mx.stroke();}
   const MD=mx.getImageData(0,0,W,H).data,ID=x.getImageData(0,0,W,H),d=ID.data,sc=[med(0),med(1),med(2)];
   for(let i=0;i<d.length;i+=4){if(!MD[i])continue;const r=d[i],g2=d[i+1],b2=d[i+2],mxv=Math.max(r,g2,b2),mn=Math.min(r,g2,b2);if(mn>150&&mxv-mn<40){d[i]=sc[0];d[i+1]=sc[1];d[i+2]=sc[2];}}
   x.putImageData(ID,0,0);}
  /* DW 2026-12-22: the paint ran over onto neighbouring pieces of the picture (brown specks on the pants and cap). Every piece that isn't the hand gets its own pixels back */
  {const k=document.createElement('canvas');k.width=W;k.height=H;const kx=k.getContext('2d');kx.fillStyle='#fff';kx.beginPath();
   for(let t=0;t<tri;t++){const v=[0,1,2].map(q=>idx?idx.getX(3*t+q):3*t+q);if(wOn(v[0],isR)+wOn(v[1],isR)+wOn(v[2],isR)>=0.3)continue;const [A,B,C]=v.map(P);kx.moveTo(...A);kx.lineTo(...B);kx.lineTo(...C);kx.closePath();}
   kx.fill('nonzero');const K=kx.getImageData(0,0,W,H).data,ID=x.getImageData(0,0,W,H),d=ID.data;for(let i=0;i<d.length;i+=4)if(K[i+3]>40){d[i]=D[i];d[i+1]=D[i+1];d[i+2]=D[i+2];}x.putImageData(ID,0,0);}
  const tex=new THREE.CanvasTexture(c);tex.flipY=o.material.map.flipY;tex.colorSpace=o.material.map.colorSpace;tex.wrapS=o.material.map.wrapS;tex.wrapT=o.material.map.wrapT;tex.needsUpdate=true;
  o.material=o.material.clone();o.material.map=tex;console.log(side+' hand painted',nt,'triangles',col);});
}

const RUN3D={ready:false, tried:false, failed:false, inst:new Map(), FT:(73/12)/0.977,   /* DW 2026-11-25: Arlis is 6 ft 1, 205 lb */ cyc:2, runDur:1.25,
  key:n=>n.replace(/mixamorig:?/,''),
  load(){ if(this.tried) return; this.tried=true;
    const go=()=>{ try{ if(!window.__ARLIS_RUNNER || !THREE.GLTFLoader){ this.failed=true; return; }
        const bin=atob(window.__ARLIS_RUNNER), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); window.__ARLIS_RUNNER=null;
        new THREE.GLTFLoader().parse(u.buffer,'',g=>{ try{ this.setup(g); }catch(e){ console.error('3D runner',e); this.failed=true; } }, e=>{ console.error('3D runner',e); this.failed=true; }); }catch(e){ console.error('3D runner',e); this.failed=true; } };
    if(window.__ARLIS_RUNNER) return go();
    window.__loadJS=window.__loadJS||function(path,ok,bad,n){ n=n||0; const d=window.document, sc=d.createElement('script'); sc.src=(window.__PARKS_BASE||'')+path+(n?('?r='+n+'_'+Date.now()):''); sc.onload=ok; sc.onerror=()=>{ sc.remove(); if(n<2){ setTimeout(()=>window.__loadJS(path,ok,bad,n+1), n?2000:800); } else bad(); }; d.head.appendChild(sc); };   /* DW 2026-11-23: retry before giving up */
    window.__loadJS('players/arlis_runner.js', ()=>{ window.__loadJS('players/arlis_moves.js', ()=>window.__loadJS('players/dw_moves.js', go, ()=>{ console.warn('DW moves file missing: players/dw_moves.js'); go(); }), ()=>{ console.warn('3D fielders file missing: players/arlis_moves.js (the fielder pictures are used)'); go(); }); }, ()=>{ this.failed=true; console.warn('3D runner file missing: players/arlis_runner.js (the old runner pictures are used)'); }); },
  clone(source){ const sl=new Map(), cl=new Map(), c=source.clone(); const pt=(a,b)=>{ sl.set(b,a); cl.set(a,b); for(let i=0;i<a.children.length;i++) pt(a.children[i],b.children[i]); }; pt(source,c);
    c.traverse(n=>{ if(!n.isSkinnedMesh) return; const sm=sl.get(n); n.skeleton=sm.skeleton.clone(); n.bindMatrix.copy(sm.bindMatrix); n.skeleton.bones=sm.skeleton.bones.map(b=>cl.get(b)); n.bind(n.skeleton,n.bindMatrix); }); return c; },
  setup(g){ const sc=g.scene, B={}; sc.traverse(o=>{ if(o.isBone) B[this.key(o.name)]=o; if(o.isMesh){ o.frustumCulled=false; if(o.material){ o.material.metalness=0; o.material.roughness=0.85; } } }); try{ if(this.keepRaw) this.keepRaw(sc,bareRightHand); bareRightHand(sc); bareRightHand(sc,'Left',[120,82,45]); }catch(e){ console.error('bare hand',e); }   /* DW 2026-11-25: no white inside the glove either */
    sc.updateMatrixWorld(true); const V=()=>new THREE.Vector3(), l=B.LeftArm.getWorldPosition(V()), r=B.RightArm.getWorldPosition(V()); this.yaw=Math.atan2(l.z-r.z,l.x-r.x);   /* turn him so he faces +z */
    const h0=B.Hips.position.clone(), lock=c=>{ const hp=c.tracks.find(t=>/Hips\.position$/.test(t.name)); if(hp){ const v=hp.values; for(let i=0;i<v.length;i+=3){ v[i]=h0.x; v[i+2]=h0.z; } } return c; };   /* in place: the game moves him */
    this.run=lock(g.animations.find(a=>a.name==='run')); this.runDur=this.run.duration;
    const pb=g.animations.find(a=>a.name==='pitch_baseball'); this.stand=lock(THREE.AnimationUtils.subclip(pb||this.run,'stand',0,2,30));
    this.src=sc;
    /* DW 2026-11-20: 3D fielders (Resmondo, the home team, in blue). Moves are DW's motion capture pack already fitted to Arlis (players/arlis_moves.js). */
    this.mv=null; if(window.__ARLIS_MOVES){ try{ this.mv={}; for(const k in window.__ARLIS_MOVES){ const c=lock(THREE.AnimationClip.parse(window.__ARLIS_MOVES[k])); c.t0=c.tracks.reduce((m,t)=>Math.min(m,t.times[0]),1e9); this.mv[k]=c; } window.__ARLIS_MOVES=null; }catch(e){ console.error('3D fielders',e); this.mv=null; } }
    if(this.mv && window.__DW_MOVES){ try{ for(const k in window.__DW_MOVES){ const c=lock(THREE.AnimationClip.parse(window.__DW_MOVES[k])); c.t0=0; this.mv[k]=c; } }catch(e){ console.error('DW moves',e); } }
    if(this.mv){ try{ let mat=null; sc.traverse(o=>{ if(o.isSkinnedMesh&&!mat) mat=o.material; }); const img=mat.map.image, cv=window.document.createElement('canvas'); cv.width=img.width; cv.height=img.height; const g2=cv.getContext('2d',{willReadFrequently:true}); g2.drawImage(img,0,0);
        const d=g2.getImageData(0,0,cv.width,cv.height), px=d.data, col=(UNI_COLORS[UNI.fldShirt]||[0,119,200]);
        for(let i=0;i<px.length;i+=4){ const r=px[i], gg=px[i+1], b=px[i+2]; if(r>1.8*gg+4 && r>1.8*b+4 && r>25){ const k=r/235; px[i]=Math.min(255,col[0]*k); px[i+1]=Math.min(255,col[1]*k); px[i+2]=Math.min(255,col[2]*k); } }
        g2.putImageData(d,0,0); const tx=new THREE.CanvasTexture(cv); tx.flipY=mat.map.flipY; tx.colorSpace=mat.map.colorSpace; tx.wrapS=mat.map.wrapS; tx.wrapT=mat.map.wrapT; tx.anisotropy=4; this.fmat=mat.clone(); this.fmat.map=tx; }catch(e){ console.error('3D fielders colour',e); this.fmat=null; } }
    { const I=this.make(); let last=0, cross=0; I.aRun.setEffectiveWeight(1); I.aStand.setEffectiveWeight(0); for(let i=0;i<=80;i++){ I.mixer.setTime(this.runDur*i/80*0.999); I.root.updateMatrixWorld(true); const d=I.b.LeftFoot.getWorldPosition(V()).y-I.b.RightFoot.getWorldPosition(V()).y, sg=Math.sign(d); if(sg&&last&&sg!==last) cross++; if(sg) last=sg; } this.cyc=Math.max(1,Math.round(cross/2)); I.mixer.setTime(0);
      this.spare=[I]; I.root.visible=true; I.root.position.copy(W(0,60,-40)); try{ renderer.compile(scene,camera); }catch(e){} I.root.visible=false; }   /* warm the shaders now, not at the crack of the bat */
    for(const f of FIELDERS.list) if(f.isRun && !this.inst.has(f)) this.inst.set(f,this.spare.pop()||this.make());
    this.ready=true; this.loadGlove(); this.loadSlide(); if(this.fo) try{ this.feed(this.fo.o,this.fo.cam); }catch(e){ console.error('3D feed',e); } },
  make(fld){ const inner=this.clone(this.src), root=new THREE.Group(), b={}; { const m0=fld?this.fmat:this.rmat; if(m0) inner.traverse(o=>{ if(o.isSkinnedMesh) o.material=m0; }); } inner.scale.setScalar(this.FT); inner.rotation.y+=this.yaw; root.add(inner); root.rotation.order='YXZ'; root.visible=false; scene.add(root);
    inner.traverse(o=>{ if(o.isBone) b[this.key(o.name)]=o; o.layers.enable(3); });
    const mixer=new THREE.AnimationMixer(inner), aRun=mixer.clipAction(this.run), aStand=mixer.clipAction(fld&&this.mv&&this.mv.infield_waiting?this.mv.infield_waiting:this.stand); if(fld){ const n=(this._ph=(this._ph||0)+1); aStand.setLoop(THREE.LoopPingPong,Infinity); aStand.time=((n*0.618034)%1)*6.2; aStand.timeScale=0.78+((n*0.381966)%1)*0.5; } aRun.play(); aStand.play(); aRun.setEffectiveWeight(0); aStand.setEffectiveWeight(1);
    return {root,inner,b,mixer,aRun,aStand,h:null,ht:0,v:0,last:null,fld:!!fld,acts:{},act:null,wa:0,dive:0}; },
  sync(dt){ if(!this.ready){ if(!this.tried && typeof scene!=='undefined') this.load(); return; }
    { const now=performance.now(), rdt=this.t0?Math.max(0.001,Math.min(0.3,(now-this.t0)/1000)):dt; this.t0=now; dt=rdt; }   /* real time between frames: the game's own step is capped, the runners' movement is not */
    if(this.skinKey!==uniKey3D()) this.reskin();
    for(const [f,I] of this.inst){ let want=I.fld?this.fmat:this.rmat; if(this.dress) want=this.dress(I,this.nameOf(f,I),want||this.mat0||null)||want;   /* DW 2026-12-22: his own body, face and skin (js/fielder-looks.js) */ if(this.back){ const nm=this.nameOf(f,I); this.back(I,nm,nm?((I.fld&&f.r&&f.r.no)||(window.__jerseyNo&&window.__jerseyNo(nm))||''):'',UNI_COLORS[UNI[I.fld?'fldShirt':'batShirt']]||[200,0,20]); }   /* his own name and number */ if(want && I.mat!==want){ I.inner.traverse(o=>{ if(o.isSkinnedMesh && !o.userData.back) o.material=want; }); I.mat=want; } }   /* DW 2026-11-23: nobody keeps an old uniform */
    const PL=FIELDERS.play, fld3=!!this.mv && !window.__noFld3D;
    for(const f of FIELDERS.list){ const isF=fld3 && (f.kind==='IF'||f.kind==='OF'||f.kind==='P'||(f.kind==='C'&&pit3D())); if(f.kind==='C' && !isF){ const I0=this.inst.get(f); if(I0 && I0.root.visible){ I0.root.visible=false; I0.last=null; I0.act=null; f.mesh.visible=true; } } if(!f.isRun && !isF){ continue; } let I=this.inst.get(f); if(!I){ I=this.make(isF); this.inst.set(f,I); if(isF) this.addGlove(I,f); }
      if(isF){ this.fielder(f,I,dt,PL); continue; }
      if(!f.grp.visible){ I.root.visible=false; I.last=null; I.h=null; I.v=0; continue; }
      f.mesh.visible=false; I.root.visible=true;
      let v=0; if(I.last && dt>0){ const dx=f.x-I.last[0], dy=f.y-I.last[1], d=Math.hypot(dx,dy); v=d/dt; if(v>60){ v=0; I.h=null; } else if(d>0.004 && v>1.5) I.ht=Math.atan2(dx,-dy); }   /* DW 2026-12-01: Buddy Wolf twirled on 1st */
      else I.ht=Math.atan2(-f.x,f.y||1e-3);   /* standing on a base: looking in at the plate */
      I.last=[f.x,f.y]; I.v+=(v-I.v)*Math.min(1,dt*12);
      if(!I.cr && this.mv && this.mv.infield_waiting){ I.cr=1; I.aStand.stop(); I.aStand=I.mixer.clipAction(this.mv.infield_waiting); I.aStand.setLoop(THREE.LoopPingPong,Infinity); I.aStand.time=Math.random()*6; I.aStand.timeScale=0.8+Math.random()*0.4; I.aStand.play(); }
      if(I.v<0.8 && f.slideT==null){ const BS=[[53*BK,53*BK],[0,106*BK],[-53*BK,53*BK],[0,0]]; let bi=-1; for(let i=0;i<3;i++) if(Math.hypot(f.x-BS[i][0],f.y-BS[i][1])<12) bi=i;
        if(bi>=0){ const hp=Math.atan2(-f.x,f.y||1e-3), nb=BS[bi+1], hn=Math.atan2(nb[0]-f.x,-(nb[1]-f.y)); let d=hn-hp; d=Math.atan2(Math.sin(d),Math.cos(d)); I.ht=hp+d*0.45;
          /* DW 2026-11-22: on 1st he faces home, left foot on the edge of the bag toward 2nd, right foot off toward 2nd.
             On 3rd: left foot on the edge toward home, right foot off toward home (so he faces the infield) */
          const B=BS[bi], u=(a,b)=>{ const l=Math.hypot(a,b)||1; return [a/l,b/l]; };
          { const th=u(-B[0],-B[1]), pm=u(-B[0],50*BK-B[1]), lk=u(th[0]+pm[0],th[1]+pm[1]); I.ht=Math.atan2(lk[0],-lk[1]);   /* DW 2026-11-30: looking in between the pitcher and home */
            const nx=u(nb[0]-B[0],nb[1]-B[1]);   /* toward the next base; the 2 ft bags at 1st and 3rd sit inside the corner, 2nd is centred on its point */
            I.bagT = bi===1 ? [B[0]+nx[0]*0.95, B[1]+nx[1]*0.95] : bi===0 ? [B[0]+th[0]*1.0+nx[0]*1.95, B[1]+th[1]*1.0+nx[1]*1.95] : [B[0]+th[0]*1.95+u(-th[1],th[0])[0]*0.85, B[1]+th[1]*1.95+u(-th[1],th[0])[1]*0.85]; } } else I.bagT=null; } else I.bagT=null;
      let om=0; if(I.h==null) I.h=I.ht; else { let d=I.ht-I.h; d=Math.atan2(Math.sin(d),Math.cos(d)); if(Math.abs(d)>2) I.whirl=true; else if(Math.abs(d)<0.12) I.whirl=false; const st=d*Math.min(1,dt*(I.whirl?6:12)); I.h+=st; om=dt>0?st/dt:0; }
      I.omS=(I.omS||0)+(om-(I.omS||0))*Math.min(1,dt*3); const roll=-Math.max(0,Math.min(0.12,I.v*I.omS/32.2*0.35));   /* leans left only, into the turn */
      I.root.position.copy(W(f.x,f.y,0)); if(I.bo){ I.root.position.x+=I.bo[0]; I.root.position.z+=I.bo[1]; } I.root.rotation.set(0,I.h,roll); { const PLr=FIELDERS.play, rr=PLr&&PLr.runners&&PLr.runners.find(q=>q.f===f), k=bodyK(rr?(rr.name||(rr.batter&&ROSTER._batter&&ROSTER._batter.name)):null); I.root.scale.set(k[0]*k[1],k[0],k[0]*k[1]); }
      const sm=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); }, wr=sm(1.2,6,I.v);
      if(f.slideT!=null){ const PLs=FIELDERS.play, rs=PLs&&PLs.runners&&PLs.runners.find(q=>q.f===f); if(!rs||!rs.sl||PLs.ended) f.slideT=null; }   /* DW 2026-12-01: slide pose stuck after a 3rd out on a slide */
      let sw=0; if(f.slideT!=null && this.slideClip){ if(!I.aSlide){ I.aSlide=I.mixer.clipAction(this.slideClip); I.aSlide.play(); I.aSlide.setEffectiveTimeScale(0); } const d=this.slideDur, t=Math.min(f.slideT,d-0.02), ss=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); };
        sw=Math.min(ss(this.SLIDE.t0,this.SLIDE.t0+0.1,t), 1-ss(d-0.25,d-0.03,t)); I.aSlide.time=t; I.aSlide.setEffectiveWeight(sw); I.root.rotation.set(0,I.h+this.SLIDE.yaw,0); } else if(I.aSlide) I.aSlide.setEffectiveWeight(0);
      I.aRun.setEffectiveWeight(wr*(1-sw)); I.aStand.setEffectiveWeight((1-wr)*(1-sw));
      const cps=Math.max(I.v,1)/(2*5.2*(0.55+0.45*Math.min(1,I.v/26))); I.aRun.setEffectiveTimeScale(cps*this.runDur/this.cyc);
      I.mixer.update(dt);
      /* plant the left foot on the bag's edge (stand only): move the body until the foot sits on the spot */
      { I.bo=I.bo||[0,0]; const k=Math.min(1,dt*8);
        if(I.bagT && I.v<0.8 && I.b.LeftFoot){ I.root.updateMatrixWorld(true); const lf=I.b.LeftFoot.getWorldPosition(I._v||(I._v=new THREE.Vector3())), tg=W(I.bagT[0],I.bagT[1],0), ex=tg.x-lf.x, ez=tg.z-lf.z;
          if(Math.hypot(ex,ez)<6){ I.bo[0]+=ex*k; I.bo[1]+=ez*k; } }
        else { I.bo[0]*=1-k; I.bo[1]*=1-k; } }
      } } };
RUN3D.nameOf=function(f,I){ if(I.fld) return f.r&&f.r.name; const P=FIELDERS.play, r=P&&P.runners&&P.runners.find(q=>q.f===f); return r?(r.name||(r.batter&&ROSTER._batter&&ROSTER._batter.name)):null; };
/* one fielder: ready stance (infield ready for everyone), run to the ball, then the move that fits: infield field-and-throw, hard shot quick throw, outfield high fly, missed catch on a bobble */
/* DW 2026-11-20: the teams switch sides, so the shirts switch too: fielders wear the fielding team's colour, runners the batting team's */
/* DW 2026-11-22: body height (0 feet .. 1 top of head) for every texel of the 3D player's texture, from the model's own triangles, so pants, stripes and cap can be told apart */
function uniKey3D(side){ const k=q=>[UNI[q+'Shirt'],UNI[q+'Pants'],UNI[q+'Stripe'],UNI[q+'Hat'],UNI[q+'Pipe']].join('/'); return side?k(side):k('bat')+'|'+k('fld'); }
RUN3D.heightMap=function(W,H){ if(this._hm && this._hm.W===W) return this._hm.a; try{ let mesh=null; this.src.traverse(o=>{ if(o.isSkinnedMesh && !mesh && o.material===this.mat0) mesh=o; }); if(!mesh) this.src.traverse(o=>{ if(o.isSkinnedMesh && !mesh) mesh=o; });
    const G=mesh.geometry, P=G.attributes.position, U=G.attributes.uv, I=G.index; if(!P||!U) return null; let y0=1e9, y1=-1e9; for(let k=0;k<P.count;k++){ const y=P.getY(k); if(y<y0) y0=y; if(y>y1) y1=y; }
    const cv=window.document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d'); g.lineWidth=2; const fy=this.mat0.map.flipY, n=I?I.count:P.count;
    for(let t=0;t<n;t+=3){ const v=[0,1,2].map(j=>I?I.getX(t+j):t+j), hv=(P.getY(v[0])+P.getY(v[1])+P.getY(v[2]))/3, c=Math.round(1+254*(hv-y0)/(y1-y0)), st='rgb('+c+','+c+','+c+')'; g.fillStyle=st; g.strokeStyle=st; g.beginPath();
      v.forEach((q,j)=>{ const x=U.getX(q)*W, y=(fy?1-U.getY(q):U.getY(q))*H; if(j) g.lineTo(x,y); else g.moveTo(x,y); }); g.closePath(); g.fill(); g.stroke(); }
    const D=g.getImageData(0,0,W,H).data, a=new Float32Array(W*H); for(let q=0;q<W*H;q++){ const v=D[q*4]; a[q]=D[q*4+3]>0&&v?(v-1)/254:0; }
    for(let it=0;it<4;it++){ const b=a.slice(); for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ const q=y*W+x; if(b[q]) continue; const m=b[q-1]||b[q+1]||b[q-W]||b[q+W]; if(m) a[q]=m; } }   /* spread into the seams */
    this._hm={W,a}; return a; }catch(e){ console.error('heightMap',e); return null; } };
window.__run3d=RUN3D;   /* test hook */
RUN3D.reskin=function(){ this.skinKey=uniKey3D(); try{
  if(!this.mat0){ let m=null; this.src.traverse(o=>{ if(o.isSkinnedMesh&&!m) m=o.material; }); this.mat0=m; this.skins={}; this.skins[UNI_DEF.batShirt]=m; }
  const mk=side=>{ const name=uniKey3D(side); if(this.skins[name]) return this.skins[name]; const mat=this.mat0, img=mat.map.image, cv=window.document.createElement('canvas'); cv.width=img.width; cv.height=img.height; const g2=cv.getContext('2d',{willReadFrequently:true}); g2.drawImage(img,0,0);
    const d=g2.getImageData(0,0,cv.width,cv.height), px=d.data, L=c=>{ const m=Math.max(...c); return m<70?c.map(v=>v+(70-m)*0.6):c; }, col=L(UNI_COLORS[UNI[side+'Shirt']]||[0,119,200]), pc=L(UNI_COLORS[UNI[side+'Pants']]||[236,236,232]), hc=L(UNI_COLORS[uniHat(side)]||pc), sc=L(UNI_COLORS[uniStripe(side)]||col), hm=this.heightMap(cv.width,cv.height);
    for(let i=0;i<px.length;i+=4){ const r=px[i], gg=px[i+1], b=px[i+2]; if(r>1.8*gg+4 && r>1.8*b+4 && r>25){ const hv=hm?hm[i>>2]:0, k=r/235, c=hv>0.915?hc:col; px[i]=Math.min(255,c[0]*k); px[i+1]=Math.min(255,c[1]*k); px[i+2]=Math.min(255,c[2]*k); continue; }
      if(!hm) continue; const hv=hm[i>>2]; if(!hv) continue; const mx=Math.max(r,gg,b), mn=Math.min(r,gg,b), sat=(mx-mn)/(mx+1), skin=r>gg && gg>b && r-b>35;
      if(hv>0.06 && hv<0.553){ if(sat<0.22 && mx>110){ const k=(0.3*r+0.59*gg+0.11*b)/236; px[i]=Math.min(255,pc[0]*k); px[i+1]=Math.min(255,pc[1]*k); px[i+2]=Math.min(255,pc[2]*k); }
        else if(b>=r && mx<110 && mx>15 && b>gg*0.9){ if(uniPipe(side)==='None'){ const k=0.92; px[i]=Math.min(255,pc[0]*k); px[i+1]=Math.min(255,pc[1]*k); px[i+2]=Math.min(255,pc[2]*k); continue; } const k=0.55+mx/240; px[i]=Math.min(255,sc[0]*k); px[i+1]=Math.min(255,sc[1]*k); px[i+2]=Math.min(255,sc[2]*k); } }
      else if(hv>=0.553 && hv<=0.915 && !skin && sat<0.22 && mx>110){ const k=Math.max(0.35,(0.3*r+0.59*gg+0.11*b)/236)*0.9; px[i]=Math.min(255,col[0]*k); px[i+1]=Math.min(255,col[1]*k); px[i+2]=Math.min(255,col[2]*k); }   /* DW 2026-12-01: no white on the shirts */
      else if(hv>0.915 && !skin && ((sat<0.22 && mx>110) || (b>=r && mx<110 && mx>15))){ const k=Math.max(0.35,(0.3*r+0.59*gg+0.11*b)/236); px[i]=Math.min(255,hc[0]*k); px[i+1]=Math.min(255,hc[1]*k); px[i+2]=Math.min(255,hc[2]*k); } }
    g2.putImageData(d,0,0); const tx=new THREE.CanvasTexture(cv); tx.flipY=mat.map.flipY; tx.colorSpace=mat.map.colorSpace; tx.wrapS=mat.map.wrapS; tx.wrapT=mat.map.wrapT; tx.anisotropy=4; const m=mat.clone(); m.map=tx; return (this.skins[name]=m); };
  this.fmat=mk('fld'); this.rmat=mk('bat');
  const put=I=>{ const m=I.fld?this.fmat:this.rmat; I.inner.traverse(o=>{ if(o.isSkinnedMesh && !o.userData.back) o.material=m; }); };
  for(const I of this.inst.values()) put(I); for(const I of (this.spare||[])) put(I);
  }catch(e){ console.error('3D reskin',e); } };
window.__DW_MOVES=window.__DW_MOVES||{};   /* DW's own moves, filmed in his driveway: players/dw_moves.js */
RUN3D.MOVE={ dw_glove_side_reach:{pick:1.8,hold:2.24,s0:0.6,waist:2.2}, dw_hr_rob_2:{pick:1.25,hold:2.45,s0:0.6,waist:2.2}, dw_hr_rob_1:{pick:1.0,hold:2.9,s0:0.3,waist:2.1}, dw_pitcher_stab:{pick:2.5,hold:3.93,s0:2.0,waist:3.4}, dw_backhand_reach:{pick:1.6,hold:2.44,s0:0.5,waist:2.1}, dw_grounder_straight_on:{pick:2.8,hold:4.44,s0:1.7,waist:3.6}, infield_throw:{pick:0.77,hold:1.02,rel:1.57,yaw:1.61}, catcher_throw_to_base:{pick:0.55,hold:1.0,rel:1.57,yaw:0.50}, outfield_catch_high_ball:{pick:5.95,hold:6.45,lead:1.3,gnd:1}, failed_catch:{pick:2.17,hold:3.9,lead:1.2,gnd:1}, infield_stand_and_throw:{rel:1.73,yaw:1.10} };
RUN3D.fielder=function(f,I,dt,P){
  if(!f.grp.visible){ I.root.visible=false; I.last=null; I.h=null; I.v=0; I.act=null; return; }
  f.mesh.visible=false; I.root.visible=true; const mir=I.mir=this.leftArm&&this.leftArm(f.r&&f.r.name)?-1:1;   /* DW 2026-12-22: throws lefty = the whole man mirrored (glove on his right hand) */
  if(I.play!==P){ I.play=P; I.act=null; I.got=false; I.thr=null; I.p0=[f.x,f.y]; }
  let v=0, moved=false; if(I.last && dt>0){ const dx=f.x-I.last[0], dy=f.y-I.last[1], d=Math.hypot(dx,dy); v=d/dt; if(v>60){ v=0; I.h=null; } else if(d>0.004){ I.ht=Math.atan2(dx,-dy); moved=true; } }
  I.last=[f.x,f.y]; I.v+=(v-I.v)*Math.min(1,dt*12);
  const home=Math.atan2(-f.x,f.y||1e-3), now=P?P.now||0:0, T=f.task, M=this.MOVE;
  const start=(clip,t,mode,yaw)=>{ const c=this.mv[clip]; if(!c) return; let a=I.acts[clip]; if(!a){ a=I.acts[clip]=I.mixer.clipAction(c); a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true; }
    for(const k in I.acts) if(I.acts[k]!==a && !(I.pa===I.acts[k] && mode==='throw')) I.acts[k].stop(); if(mode!=='throw') I.pa=null; a.reset(); a.play(); a.timeScale=0; a.setEffectiveWeight(0); I.act={clip,a,c,t:Math.max(c.t0,t),mode,yaw}; I.cur=a; a.time=I.act.t; };
  if(P && !P.passive && f.anim!=='dive_right' && f.anim!=='getup'){
    /* the catch or pickup, timed so the glove meets the ball */
    if(f===P.fielder && T && T.type==='field' && P.catch && !I.got && !P.held){ const air=!!P.catch.air || (P.bobble && P.catch.h>2.5), bob=!!P.bobble, hard=f.kind==='IF' && P.catch.t<1.0;
      let st=null; if(!air && !bob && f.kind==='IF' && this.mv && I.p0 && !T.dive && window.__dwGround!==false){ const L0=Math.hypot(I.p0[0],I.p0[1])||1, lat=Math.abs(I.p0[0]*T.ty-I.p0[1]*T.tx)/(Math.hypot(T.tx,T.ty)||1), sd=mir*((T.tx-I.p0[0])*(-I.p0[1])+(T.ty-I.p0[1])*I.p0[0])/L0;   /* sd: how far to his right (backhand side) */
        if(lat<4 && this.mv.dw_grounder_straight_on) st='dw_grounder_straight_on'; else if(sd>3 && this.mv.dw_backhand_reach) st='dw_backhand_reach'; else if(sd<-3 && this.mv.dw_glove_side_reach) st='dw_glove_side_reach'; }   /* DW 2026-11-25: his own moves */
      if(!st && f.kind==='P' && P.stab && !bob && (P.catch.h||0)>=4.3 && this.mv && this.mv.dw_pitcher_stab && I.p0 && window.__dwGround!==false){ const L0=Math.hypot(I.p0[0],I.p0[1])||1, sd=mir*((T.tx-I.p0[0])*(-I.p0[1])+(T.ty-I.p0[1])*I.p0[0])/L0; if(sd>0.3 && sd<3.2) st='dw_pitcher_stab'; }   /* DW 2026-11-25: high one at the pitcher, his throwing-hand side */   /* DW 2026-11-25: the ball's line runs right at where he stood (he may still charge it) */
      if(!st && air && !bob && f.kind==='OF' && P.catch.leap && this.mv && this.mv.dw_hr_rob_1) st=P.robClip||(P.robClip=(this.mv.dw_hr_rob_2 && Math.random()<0.5)?'dw_hr_rob_2':'dw_hr_rob_1');   /* DW 2026-11-26: HR rob 1 */
      const clip=st?st:air?(bob?'failed_catch':'outfield_catch_high_ball'):(hard?'catcher_throw_to_base':'infield_throw'), m=M[clip], at=P.catch.t+(bob&&!air?P.bobble:0), ttc=at-now, lead=m.lead||m.pick-0.12;
      const dwGo=st && (/^dw_hr_rob/.test(st) ? ttc>0.04 && Math.hypot(f.x-T.tx,f.y-T.ty)<=8 : st==='dw_pitcher_stab' ? ttc>0.04 : st==='dw_glove_side_reach' ? ttc>0.3 && Math.hypot(f.x-T.tx,f.y-T.ty)<=REACH+1.2 : ttc>0.3 && Math.hypot(f.x-T.tx,f.y-T.ty)<=REACH*0.6+1);   /* he gets set first, then his own move from that frame on, no fade */
      if(dwGo){ start(clip,Math.max(m.s0,m.pick-ttc),'catch',home); I.act.dw=Math.min(ttc,m.pick-m.s0); I.act.ts=I.act.t; I.wa=1; try{ this.dwGlove(I,m); }catch(e){} if(/^dw_hr_rob/.test(clip) && m.gh!=null) I.act.up=Math.max(0,Math.min(3.3,(P.catch.h||0)-m.gh*I.root.scale.y)); window.__dwUsed=(window.__dwUsed|0)+1; I.got=true; }
      else if(!(st && ttc>0.3) && ttc<(m.lead||m.pick-0.12) && ttc>-0.25 && Math.hypot(f.x-T.tx,f.y-T.ty)<9){ if(st){ const c2='infield_throw', m2=M[c2]; if(ttc<m2.pick-0.12){ start(c2,m2.pick-ttc,'catch',home); I.got=true; } } else { start(clip,m.pick-ttc,'catch',home); I.got=true; } } }
    /* the throw: the release in the move lands on the game's release */
    const dwW=I.act && I.act.dw!=null && I.act.mode==='catch' && I.act.t<M[I.act.clip].waist && P.pending && P.pending.at-now>0.3;
    if(P.pending && P.pending.f===f && I.thr!==P.pending && !dwW){ I.thr=P.pending; if(I.act && I.act.dw!=null){ I.pa=I.cur; I.pw=1; } const k=P.pending.k, B=BASES[k]||[0,50], bear=Math.atan2(B[0]-f.x,-(B[1]-f.y));
      const clip=f.kind==='OF'?'infield_stand_and_throw':(I.act&&M[I.act.clip]&&M[I.act.clip].rel&&I.act.mode==='catch'?I.act.clip:'infield_throw'), m=M[clip];
      start(clip,m.rel-Math.max(0,P.pending.at-now)-0.05,'throw',bear-m.yaw*mir); I.wa=Math.max(I.wa,0.6); }
    /* the tag: the man at the bag with the ball bends down to the runner coming in when it is not a force */
    if(f.kind!=='OF' && (!I.act || I.act.mode==='catch') && P.held && P.held.f===f && !P.pending && P.runners && (I.tagP!==P || now-I.tagAt>2.5)){ for(const r of P.runners){ if(r.out||r.scored||!r.f) continue; const to=Math.round(r.target), dir=Math.sign(r.target-r.s); if(!dir && !r.sl) continue;
        const B=BASEXY[to]; if(!B || Math.hypot(B[0]-f.x,B[1]-f.y)>7) continue; if(Math.hypot(r.f.x-f.x,r.f.y-f.y)>15 || forceAt(P,r,to,dir||1)) continue;
        I.tagP=P; I.tagAt=now; window.__tags=(window.__tags|0)+1; window.__tagInfo=[f.pos,to,+f.x.toFixed(1),+f.y.toFixed(1),+r.f.x.toFixed(1),+r.f.y.toFixed(1)]; start('infield_throw',M.infield_throw.pick-0.32,'tag',Math.atan2(r.f.x-f.x,-(r.f.y-f.y))); I.wa=Math.max(I.wa,0.5); break; } } }
  if(I.act){ const A=I.act, m=M[A.clip]; A.t+=dt; if(A.dw!=null && P && P.catch && !P.held){ const tt=P.catch.t-now; if(tt>0) A.t=tt>A.dw?m.s0:m.pick-tt; } if(A.mode==='tag'){ A.t=Math.min(A.t,m.pick); A.el=(A.el||0)+dt; } if(A.mode==='catch' && A.t>m.hold) A.t=m.hold;
    if(A.mode==='catch' && (!P || (P.held && P.held.f!==f && A.t>=m.hold) || (A.t>=m.hold && I.v>2.5) || (!P.held && A.t>=m.hold && now>(P.catch?P.catch.t:0)+1.2))) I.act=null;
    else if(A.mode==='tag' && A.el>1.1) I.act=null;
    else if(A.mode==='throw' && A.t>=A.c.duration-0.03) I.act=null;
    else { A.a.time=Math.min(A.c.duration-1e-3,A.t); I.ht=A.yaw; } }
  else if(!moved || I.v<1) I.ht=f.kind==='C'?Math.PI:(P && P.held && P.held.f===f && I.h!=null)?I.h:home;   /* DW 2026-11-30: the catcher looks out at the field */
  if(I.h==null) I.h=I.ht; else { let d=I.ht-I.h; d=Math.atan2(Math.sin(d),Math.cos(d)); I.h+=d*Math.min(1,dt*(I.act?9:12)); }
  /* no dive in the motion pack yet: he lays out toward the ball and gets back up */
  const dv=f.anim==='dive_right'?1:0; I.dive+=(dv-I.dive)*Math.min(1,dt*(dv?14:5)); if(dv && T) I.h=Math.atan2(T.tx-f.x,-(T.ty-f.y));
  const sc=f.kind==='OF'?1.15:1; { const k=bodyK(f.r&&f.r.name); I.root.scale.set(mir*sc*k[0]*k[1],sc*k[0],sc*k[0]*k[1]); }   /* DW 2026-11-22: his own size */ I.root.position.copy(W(f.x,f.y,0.25*I.dive)); { let ox=0, oy=0; const A=I.act; if(A && A.dw!=null && A.mode==='catch' && P && P.catch){ const m=M[A.clip]; if(m && m.gl){ const c=Math.cos(I.h), sn=Math.sin(I.h), lx=m.gl[0]*I.root.scale.x, lz=m.gl[1]*I.root.scale.z, gx=lx*c+lz*sn, gz=-lx*sn+lz*c; let dx=P.catch.x-(f.x+gx), dy=P.catch.y-(f.y-gz); const L=Math.hypot(dx,dy); if(L>3){ dx*=3/L; dy*=3/L; }
      const sm=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/((b-a)||1e-3))); return x*x*(3-2*x); }, w=A.t<=m.pick ? sm(Math.min(A.ts,m.pick-0.35),m.pick,A.t) : 1-sm(m.pick+0.15,m.hold,A.t); ox=dx*w; oy=dy*w; } }
    I.dwo=I.dwo||[0,0]; const kk=Math.min(1,dt*(I.act&&I.act.dw!=null?30:8)); I.dwo[0]+=(ox-I.dwo[0])*kk; I.dwo[1]+=(oy-I.dwo[1])*kk; if(Math.abs(I.dwo[0])+Math.abs(I.dwo[1])>0.005){ I.root.position.x+=I.dwo[0]; I.root.position.z-=I.dwo[1]; } }   /* DW 2026-11-26: glove onto the ball */ I.root.rotation.set(1.32*I.dive,I.h,0);
  const sm=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); }, wr=Math.max(sm(1.2,6,I.v),I.dive);
  I.wa+=((I.act?1:0)-I.wa)*Math.min(1,dt*10); if(I.pa){ I.pw-=dt/0.2; if(I.pw<=0 || I.pa===I.cur){ if(I.pa!==I.cur) I.pa.stop(); I.pa=null; } } for(const k in I.acts){ const a=I.acts[k]; a.setEffectiveWeight(I.cur===a?I.wa*(I.pa?1-I.pw:1):(I.pa===a?I.wa*I.pw:0)); }
  I.aRun.setEffectiveWeight((1-I.wa)*wr); I.aStand.setEffectiveWeight((1-I.wa)*(1-wr));
  const cps=Math.max(I.v,1)/(2*5.2*(0.55+0.45*Math.min(1,I.v/26))); I.aRun.setEffectiveTimeScale(cps*this.runDur/this.cyc);
  I.mixer.update(dt);
  /* these two moves drift up off the ground in the recording: keep his lower foot on the grass */
  { let lift=0; if(I.cur && I.wa>0.02){ const cn=I.cur.getClip().name.replace(/^mc_/,''), m=M[cn]; if(m && m.gnd){ I.root.updateMatrixWorld(true); const V=this._v||(this._v=new THREE.Vector3()), ly=I.b.LeftToeBase.getWorldPosition(V).y, ry=I.b.RightToeBase.getWorldPosition(V).y; lift=Math.max(0,Math.min(ly,ry)-0.25*sc)*I.wa; } }
    I.lift=(I.lift||0)+(lift-(I.lift||0))*Math.min(1,dt*20); if(I.lift>0.01) I.root.position.y-=I.lift; }
  { const A=I.act; if(A && A.up>0 && /^dw_hr_rob/.test(A.clip)){ const u=(A.t-M[A.clip].pick)/0.42; if(Math.abs(u)<1) I.root.position.y+=A.up*(1-u*u); } }   /* DW 2026-11-26: the rest of the leap, on the same timing as his own jump */
  I.root.scale.x*=mir; try{ this.footFlat(I); }catch(e){} I.root.scale.x*=mir; };   /* the feet are levelled on the unmirrored body (its turns can't be read mirrored); heights are the same */
RUN3D.dwGlove=function(I,m){ if(m.gl || !I.gloveGrp) return; const A=I.act, T=THREE; for(const k in I.acts) I.acts[k].setEffectiveWeight(I.acts[k]===A.a?1:0); I.aRun.setEffectiveWeight(0); I.aStand.setEffectiveWeight(0);
  A.a.time=m.pick; I.mixer.update(0); I.root.updateMatrixWorld(true); const p=I.gloveGrp.getWorldPosition(new T.Vector3()); I.root.worldToLocal(p); m.gl=[p.x, p.z]; m.gh=p.y; A.a.time=A.t; I.mixer.update(0); };   /* the glove at the catch frame, in his own body's frame */
RUN3D.footFlat=function(I){ const T=THREE, K=this._ff||(this._ff={a:new T.Vector3(),b:new T.Vector3(),c:new T.Vector3(),d:new T.Vector3(),q:new T.Quaternion(),p:new T.Quaternion(),w:new T.Quaternion()});
  const turn=(bone,from,to)=>{ K.q.setFromUnitVectors(from.normalize(),to.normalize()); bone.parent.getWorldQuaternion(K.p); bone.getWorldQuaternion(K.w); K.q.multiply(K.w); bone.quaternion.copy(K.p.invert().multiply(K.q)); bone.updateMatrixWorld(true); };
  I.root.updateMatrixWorld(true); const g=I.root.getWorldPosition(K.d).y;
  for(const side of ['Left','Right']){ const F=I.b[side+'Foot'], B=I.b[side+'ToeBase'], E=I.b[side+'Toe_End']; if(!F||!B) continue;
    const pf=F.getWorldPosition(K.a), ah=pf.y-g, w=Math.max(0,Math.min(1,(0.7-ah)/0.25)); if(w<=0) continue;   /* only a foot that is down on the grass */
    const cur=B.getWorldPosition(K.b).sub(pf), L=cur.length(), hz=Math.hypot(cur.x,cur.z)||1e-6, down=-cur.y, want=0.4*L;
    if(down<want){ const nd=down+(want-down)*w, h=Math.sqrt(Math.max(0,L*L-nd*nd)); K.c.set(cur.x/hz*h,-nd,cur.z/hz*h); turn(F,cur.clone(),K.c.clone()); }
    if(E){ const pb=B.getWorldPosition(K.a), ce=E.getWorldPosition(K.b).sub(pb); if(ce.y>0){ const L2=ce.length(), hz2=Math.hypot(ce.x,ce.z)||1e-6, ny=ce.y*(1-w), h2=Math.sqrt(Math.max(0,L2*L2-ny*ny)); K.c.set(ce.x/hz2*h2,ny,ce.z/hz2*h2); turn(B,ce.clone(),K.c.clone()); } } } };   /* DW 2026-11-22: feet flat, toes on the grass */
/* the pitcher/batter screen: the same 3D players drawn from its camera into a see-through picture the sandbox lays over its park picture (like the flag) */
RUN3D.feed=function(o,cam){ this.fo={o,cam}; if(!this.ready) return; const T=THREE, v=new T.Vector3(); let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  const pts=[[0,0],[75,75],[-75,75],[0,130]]; for(let a=-50;a<=50;a+=10){ const r=400; pts.push([r*Math.sin(a*Math.PI/180),r*Math.cos(a*Math.PI/180)]); pts.push([150*Math.sin(a*Math.PI/180),150*Math.cos(a*Math.PI/180)]); }
  for(const q of pts) for(const h of [0,8.5]){ v.copy(W(q[0],q[1],h)).project(cam); if(v.z>1) continue; const px=(v.x+1)/2*o.w, py=(1-v.y)/2*o.h; x0=Math.min(x0,px); x1=Math.max(x1,px); y0=Math.min(y0,py); y1=Math.max(y1,py); }
  x0=Math.max(0,Math.floor(x0)); y0=Math.max(0,Math.floor(y0)); x1=Math.min(o.w,Math.ceil(x1)); y1=Math.min(o.h,Math.ceil(y1)); const ff=window.__fielderFeed; if(x1-x0<8 || y1-y0<8 || !ff){ return; }
  const r=this.fr || new T.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true}); r.setClearColor(0x000000,0); r.outputColorSpace=renderer.outputColorSpace; r.toneMapping=renderer.toneMapping; r.toneMappingExposure=renderer.toneMappingExposure; r.setPixelRatio(window.__phone?0.75:1); r.setSize(x1-x0,y1-y0,false);   /* phlag 2026-12-22: on a phone this layer had more pixels than the phone's own picture (1440 wide) and copied 30 times a second */
  const c=cam.clone(); c.layers.set(3); c.setViewOffset(o.w,o.h,x0,y0,x1-x0,y1-y0); c.updateProjectionMatrix(); scene.traverse(l=>{ if(l.isLight) l.layers.enable(3); });
  this.fr=r; this.fc=c; this.fn=0; ff.gl={canvas:r.domElement, x:x0, y:y0, w:x1-x0, h:y1-y0}; };
RUN3D.feedDraw=function(){ if(!this.fr || ACTIVE || !window.__fielderFeed) return; if(!window.__fielderFeed.gl){ if(this.fo) this.feed(this.fo.o,this.fo.cam); return; }
  /* phlag 2026-12-22: the home run derby has no fielders, yet this empty layer was drawn and copied to the batter screen 30 times a second (the biggest graphics job on a phone). Nobody to show = nothing drawn */
  { const none=!FIELDERS.list.some(f=>f.grp.visible); window.__fielderFeed.gl.off=none; if(none) return; }
  if(window.__phone && window.__pitchAir) return;   /* phlag 2026-12-22: phones: the far-off fielders hold still while the pitch is in the air, so nothing competes with the ball and the swing */
  if((this.fn=(this.fn+1)%(window.__phone?4:2))!==0) return; const bg=scene.background; scene.background=null; const fL=this.fL||(this.fL=(()=>{ const a=[]; scene.traverse(l=>{ if(l.isLight) a.push(l); }); return a; })()), fg=this.FEED_GAIN||1.5; for(const l of fL) l.intensity*=fg; try{ this.fr.render(scene,this.fc); const dc=this.fr.domElement; dc.__fv=(dc.__fv|0)+1; }catch(e){} for(const l of fL) l.intensity/=fg; scene.background=bg; };
RUN3D.GLOVE_COL={tan:[1,1,1], brown:[0.62,0.42,0.30], dark:[0.38,0.25,0.19], black:[0.17,0.17,0.18], red:[0.85,0.20,0.20], blue:[0.25,0.42,0.95], grey:[0.62,0.62,0.64]};
RUN3D.GFIT={size:2.4, up:-0.35, out:0.25, side:0.0, tilt:0, flip:0};   /* DW 2026-12-22: pocket on the palm side, facing his left thigh (was turned around) */   /* in palm lengths (wrist to middle knuckle) */
RUN3D.loadGlove=function(){ if(this.gTried) return; this.gTried=true; const sc=window.document.createElement('script'); sc.src=(window.__PARKS_BASE||'')+'players/glove_mizuno.js';
  sc.onload=()=>{ try{ const bin=atob(window.__GLOVE_GLB), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); window.__GLOVE_GLB=null;
      new THREE.GLTFLoader().parse(u.buffer,'',g=>{ try{ let m=null; g.scene.traverse(o=>{ if(o.isMesh&&!m) m=o; }); if(!m) return; m.geometry.computeBoundingBox(); this.gGeo=m.geometry; this.gMat=m.material; this.gMat.metalness=0; this.gMat.roughness=0.9; this.gBox=m.geometry.boundingBox.clone();
        for(const [f,I] of this.inst) if(I.fld) this.addGlove(I,f); }catch(e){ console.error('glove',e); } }, e=>console.error('glove',e)); }catch(e){ console.error('glove',e); } };
  sc.onerror=()=>console.warn('glove file missing: players/glove_mizuno.js (fielders have no glove)'); window.document.head.appendChild(sc); };
RUN3D.gloveTint=function(I,f){ if(!I.glove) return; const c=this.GLOVE_COL[(f&&f.r&&f.r.glove)||'tan']||this.GLOVE_COL.tan; I.glove.material.color.setRGB(c[0],c[1],c[2]); };
RUN3D.addGlove=function(I,f){ if(!this.gGeo) return; if(I.glove){ this.gloveTint(I,f); return; }
  const H=I.b.LeftHand, M1=I.b.LeftHandMiddle1, T1=I.b.LeftHandThumb1; if(!H||!M1||!T1) return;
  const fd=M1.position.clone(), L=fd.length(); fd.normalize(); const t=T1.position.clone(); t.addScaledVector(fd,-t.dot(fd)).normalize(); const n=new THREE.Vector3().crossVectors(t,fd).normalize();
  const G=this.GFIT, bx=this.gBox, s=G.size*L/(bx.max.y-bx.min.y), X=t.clone().multiplyScalar(G.flip?1:-1), Z=n.clone().multiplyScalar(G.flip?1:-1);   /* model: fingers +y, pocket +z */
  const grp=new THREE.Group(); grp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,fd,Z)); grp.scale.setScalar(s);
  grp.position.copy(fd).multiplyScalar(G.up*L).addScaledVector(Z,G.out*L).addScaledVector(X,G.side*L);
  const mesh=new THREE.Mesh(this.gGeo,this.gMat.clone()); mesh.frustumCulled=false; mesh.layers.enable(3); mesh.position.set(-(bx.min.x+bx.max.x)/2,-bx.min.y,-(bx.min.z+bx.max.z)/2); mesh.rotation.x=G.tilt; grp.add(mesh); H.add(grp); I.glove=mesh; I.gloveGrp=grp; for(const k of ['Index1','Middle1','Ring1','Pinky1','Thumb1']){ const fb=I.b['LeftHand'+k]; if(fb) fb.scale.setScalar(0.05); }   /* his fingers are inside the glove */ this.gloveTint(I,f); };
RUN3D.SLIDE={t0:0.2, at:0.8, reach:1.4, yaw:0};
RUN3D.loadSlide=function(){ if(this.sTried) return; this.sTried=true; const sc=window.document.createElement('script'); sc.src=(window.__PARKS_BASE||'')+'players/arlis_slide.js';
  sc.onload=()=>{ try{ const d=window.__ARLIS_SLIDE; window.__ARLIS_SLIDE=null; const c=THREE.AnimationClip.parse(d.clip), h0=this.src.getObjectByProperty('isBone',true); let hip=null; this.src.traverse(o=>{ if(o.isBone && this.key(o.name)==='Hips') hip=o; });
      const hp=c.tracks.find(t=>/Hips\.position$/.test(t.name)); if(hp && hip){ const v=hp.values; for(let i=0;i<v.length;i+=3){ v[i]=hip.position.x; v[i+2]=hip.position.z; } }   /* in place: the game moves him */
      this.slideClip=c; this.slideDur=d.dur; const z=d.z; this.slideZ=t=>{ const f=Math.max(0,Math.min(z.length-1.001,t*60)), i=f|0; return z[i]+(z[i+1]-z[i])*(f-i); }; }catch(e){ console.error('slide',e); } };
  sc.onerror=()=>console.warn('slide file missing: players/arlis_slide.js (runners do not slide)'); window.document.head.appendChild(sc); };
try{ if(window.__fielderLooks) window.__fielderLooks(RUN3D,THREE); }catch(e){ console.error('looks',e); }
window.__RUN3D=RUN3D; RUN3D._dbg=()=>({scene,camera,renderer,FIELDERS});
function pit3D(){ return !!(RUN3D.ready && RUN3D.mv && !window.__noFld3D && (flight || DEF.on)); }   /* once the ball is hit (or in defense practice) the pitcher is a 3D fielder like the rest */
function updateFielders(dt,t){
  for(const f of FIELDERS.list){
    f.grp.visible=f.sh.visible=FIELDERS.on && !window.__noPeople && !(window.__derbyOn && f.kind!=='P') && (f.kind!=='P' || Math.hypot(f.x,f.y-50)>1.5 || pit3D()) && (f.kind!=='R' || !!f.running) && (f.kind!=='BR' || !!f.on); if(!f.grp.visible) continue;
    f.acc+=dt*AFPS[f.anim]*(f.animRate||1); while(f.acc>=1){ f.acc-=1; if(!f.once || f.fi<INF[f.anim].n-1) f.fi++; }
    drawFielder(f);
  }
  { const PLv=FIELDERS.play, live=!!(PLv && !PLv.ended && !PLv.practice);   window.__fieldersList=()=>FIELDERS.list; /* DW 2026-11-22: no batter in the box between plays on the big field */
    for(const f of FIELDERS.list){ if(f.kind!=='R') continue; const rr=live&&PLv.runners?PLv.runners.find(q=>q.f===f):null, act=!!rr && !rr.scored && (!rr.out || (rr.exit && rr.exit.i<rr.exit.pts.length)) && !(rr.out && Math.hypot(f.x,f.y)<9 && !(rr.exit&&rr.exit.i<rr.exit.pts.length)); if(!live || (PLv.runners && !act)){ if(f.grp.visible){ f.grp.visible=false; f._hidNB=true; } } else if(f._hidNB){ f.grp.visible=true; f._hidNB=false; } } }
  try{ RUN3D.sync(dt); RUN3D.feedDraw(); }catch(e){ if(!RUN3D.err){ RUN3D.err=e; console.error('3D runner',e); } }
  { const P=FIELDERS.play; if(P && !P.passive && P.queued && P.held && !P.pending && !P.ballFly){ const k=P.queued; P.queued=null; throwKey(P,k); } try{ autoDef(P); }catch(e){} }
  const el=document.getElementById('throwTo'); if(el){ const P=FIELDERS.play; if(P && !P.passive && FIELDERS.on){ el.style.display=''; el.innerHTML=(P.held&&!P.pending&&!P.ballFly?'Ball held by <b>'+NAME[P.held.f.pos]+'</b>':P.ballFly||P.pending?'Throw to <b>'+BASES[P.lastKey||'W'][2]+'</b>'+(P.ballFly&&P.ballFly.of&&P.cutter&&!P.cutPending?' <small>(press '+(P.lastKey||'W')+' again to cut it)</small>':'')+(P.cutMsg?' · '+P.cutMsg:''):'Ball in play')+' &nbsp;<small>W 2nd · A 3rd · D 1st · S pitcher · X home</small>'; } else el.style.display='none'; }
}
function setFielders(on){ FIELDERS.on=!!on; }
addEventListener('keydown',e=>{ const k={KeyW:'W',KeyA:'A',KeyD:'D',KeyS:'S',KeyX:'X'}[e.code]; const P=FIELDERS.play; if(!k || !P || P.passive || (k==='S' && window.__derbyOn)) return;
  if(e.target && /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault();
  if(P.pending && P.pending.f.kind==='OF' && k===P.pending.k){ P.wantCut=true; return; }
  if(P.ballFly && P.ballFly.of && k===P.lastKey){ const r=tryCut(P,P.now||0); P.cutMsg=r==='high'?'Too high to cut':r==='missed'?'Already past the cutoff':''; return; }   /* DW: same key again cuts a low throw */
  if(P.ballFly || P.pending || !P.held){ P.queued=k; return; }   /* DW 'keys not working': a key pressed before he has the ball is remembered; he throws the moment he gets it */
  throwKey(P,k); });
function fixCover(P,k,h){ const [bx,by]=bagSpot(k), c=P.cover[k], far=c=>!c||c===h||c.x===undefined||Math.hypot(c.x-bx,c.y-by)>28&&!(c.task&&c.task.type==='cover');
  if(!far(c)) return; let best=null, bd=1e9; const taken=new Set(Object.entries(P.cover).filter(([q])=>q!==k).map(([,v])=>v));
  for(const g of FIELDERS.list){ if(g===h||!g.mats||g.isRun||g.kind==='R'||g.kind==='BR'||taken.has(g)) continue; const d=Math.hypot(g.x-bx,g.y-by); if(d<bd){ bd=d; best=g; } }
  if(best){ P.cover[k]=best; best.task={type:'cover', base:k}; } }
/* DW 2026-11-22: "Computer plays defense". The man with the ball looks for a moment, then throws to the base where he can get the
   most advanced runner out (forced or tagged); if nobody can be beaten he throws ahead of the lead runner. Nobody running: he holds it
   (held 2 s = next batter, as before). Your own W A D S X keys still win if you press one. */
function autoDefOn(){ try{ return window.__drillOn ? !!window.__drillAuto : !!window.__autoDef; }catch(e){ return false; } }
function autoDef(P){ if(!P||P.passive||P.practice||!autoDefOn()) return; if(!P.held||P.pending||P.ballFly||P.queued) return;
  const h=P.held.f; if(!h||!h.mats||h.toBag) return; const t=P.now||0;
  if(P._adF!==h){ const fq=((h.r&&(h.r.field??h.r.fielding))??75)/99; P._adF=h; P._adT=t+(h.kind==='IF'?0.08+0.2*(1-fq):0.12); return; }   /* DW 2026-11-23: infielders don't hang on to it */
  if(t<P._adT) return;
  const KEY={1:'D',2:'W',3:'A',4:'X'}; let best=null, lead=null;
  for(const r of (P.runners||[])){ if(r.out||r.scored) continue; const tb=Math.round(r.target); if(Math.abs(r.target-r.s)<0.03) continue; const k=KEY[tb]; if(!k) continue; if(h.kind==='OF' && tb<=1 && !(P.flyBack && r.target<r.s && !r.tagged)) continue;   /* DW 2026-11-22: outfielders throw to 2nd, not back to 1st */
    const cands=[tb]; if(h.kind==='OF' && r.target>r.s+0.01){ const t2=Math.floor(r.s+0.5)+1; if(t2>tb && t2<=4) cands.push(t2); }   /* DW 2026-11-23: throw ahead of him, not behind */
    for(const tb2 of cands){ const k2=KEY[tb2]; const rt=Math.abs(tb2-r.s)*BASE_FT/(18+10*(r.speed||75)/99);
    const [bx,by]=bagSpot(k2), d=Math.hypot(h.x-bx,h.y-by), tt=d<4?0:0.45+d/armSpeed(h)+(h.kind==='OF'&&d>170?0.7:0), m=rt-tt;
    if(m>0.1 && (!best || tb2>best.tb)) best={k:k2,tb:tb2,m};
    if(!lead || tb2>lead.tb) lead={k:k2,tb:tb2,m}; } }
  if(!best && h.kind==='OF'){ let adv=0, any=false; for(const r of (P.runners||[])){ if(r.out||r.scored) continue; any=true; adv=Math.max(adv, Math.floor(r.s+0.5)); } if(any){ const tb=Math.min(4,Math.max(2,adv+1)); best={k:KEY[tb],tb,m:0}; } }   /* DW 2026-11-22: nobody on, no throw in */   /* DW 2026-11-22: outfielder throws ahead of the lead runner */
  if(!best) best=lead;
  if(best && best.tb===4 && h.pos==='SS' && P.how!=='caught'){ const r3=(P.runners||[]).find(r=>!r.out&&!r.scored&&Math.round(r.target)===4&&r.s>=2.5), bat=(P.runners||[]).find(r=>r.batter&&!r.out&&r.s<1);   /* DW 2026-11-23: take the out at 1st, give up the run */
    let win=false; try{ win=S.half===1 && S.inning>=7 && teamRuns(1)<=teamRuns(0) && teamRuns(1)+1>teamRuns(0); }catch(e){}
    if(r3 && bat && !forceAt(P,r3,4,1) && !win) best={k:'D',tb:1,m:0}; }
  if(!best){ P._adT=t+0.25; return; }   // nobody running right now: look again shortly
  P._adT=t+1e9; P._adLog=(P._adLog||[]).concat(h.pos+'>'+best.k); throwKey(P,best.k); }
window.__defPlay=()=>FIELDERS.play;   // for testing

/* DW 2026-11-22: slow-motion replay of just the slide on a close play. Frames are copied (small) only while someone is sliding. */
const SLREC={frames:[], until:0, live:new Map(), playing:false};
function slideRec(){ if(SLREC.playing) return; const P=FIELDERS.play, now=performance.now();
  const sl=[]; if(P && P.runners) for(const r of P.runners) if(r.sl) sl.push(r);
  for(const r of sl){ if(!SLREC.live.has(r.sl)){ SLREC.live.set(r.sl,{r, t0:now}); if(SLREC.frames.length && now>SLREC.until+400) SLREC.frames=[]; } }
  for(const [q,o] of Array.from(SLREC.live)){ if(o.r.sl===q) continue; SLREC.live.delete(q);   /* this slide just ended: was it close? */
    const out=!!o.r.out, close = out ? (q.resDd!=null && q.resDd<=5.5) : (q.ballAt!=null && q.safeAt!=null && q.ballAt-q.safeAt<=0.6);
    if(close){ const name=(o.r.name||'').trim(), base=['home','1st','2nd','3rd','home'][q.to]; SLREC.pending={t0:o.t0-250, t1:now+350, call:out?'OUT':'SAFE', name, base}; } }
  if(sl.length) SLREC.until=now+500;
  if(sl.length) SLREC.base=sl[0].sl.to;
  if((sl.length || now<SLREC.until) && SLREC.base!=null){ const c=renderer.domElement;   /* copy only the area round the bag, at full detail: the replay is just the slide */
    const [bx,by]=bagSpot(BASEKEY[SLREC.base]), v=W(bx,by,2).project(camera), cx=(v.x+1)/2*c.width, cy=(1-v.y)/2*c.height;
    const cw=Math.round(Math.max(240,c.width*0.30)), ch=Math.round(cw*9/16), x0=Math.max(0,Math.min(c.width-cw,Math.round(cx-cw/2))), y0=Math.max(0,Math.min(c.height-ch,Math.round(cy-ch*0.6)));
    const k=document.createElement('canvas'); k.width=cw; k.height=ch; k.getContext('2d').drawImage(c,x0,y0,cw,ch,0,0,cw,ch); SLREC.frames.push({t:now,c:k}); if(SLREC.frames.length>150) SLREC.frames.shift(); }
  if(SLREC.pending && now>=SLREC.pending.t1){ const pd=SLREC.pending; SLREC.pending=null; playSlideReplay(pd); } }
window.__slRec=SLREC; window.__fieldPlay=()=>FIELDERS.play; window.__playSlideReplay=pd=>playSlideReplay(pd);   // for testing
function playSlideReplay(pd){ const fr=SLREC.frames.filter(f=>f.t>=pd.t0 && f.t<=pd.t1); if(fr.length<4) return;
  SLREC.playing=true; try{ window.__setPaused && window.__setPaused(true,true); }catch(e){}
  const rc=renderer.domElement.getBoundingClientRect(), D=window.document, ov=D.createElement('div');
  ov.style.cssText='position:fixed;left:'+rc.left+'px;top:'+rc.top+'px;width:'+rc.width+'px;height:'+rc.height+'px;z-index:9999;background:#000;pointer-events:auto;cursor:pointer';
  const cv=D.createElement('canvas'); cv.width=fr[0].c.width; cv.height=fr[0].c.height; cv.style.cssText='width:100%;height:100%;object-fit:contain;display:block;image-rendering:auto';
  const tag=D.createElement('div'); tag.style.cssText='position:absolute;left:14px;top:12px;font:700 22px/1.1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.08em;color:#ff4d5a;background:rgba(5,7,12,.7);padding:6px 12px;border-radius:8px';
  tag.textContent='SLOW MOTION REPLAY'+(pd.name?' · '+pd.name.toUpperCase():'')+' AT '+pd.base.toUpperCase();
  const call=D.createElement('div'); call.style.cssText='position:absolute;left:50%;bottom:9%;transform:translateX(-50%);font:800 64px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.06em;color:#fff;text-shadow:0 3px 0 '+(pd.call==='OUT'?'#b3121b':'#1a7f37')+',0 0 18px rgba(0,0,0,.7);opacity:0;transition:opacity .25s';
  call.textContent=pd.call; ov.append(cv,tag,call); D.body.appendChild(ov);
  const g=cv.getContext('2d'), SLOW=4, span=fr[fr.length-1].t-fr[0].t, t0=Date.now(); let done=false;
  const end=()=>{ if(done) return; done=true; ov.remove(); SLREC.playing=false; SLREC.frames=[]; try{ window.__setPaused && window.__setPaused(false,true); }catch(e){} };
  ov.addEventListener('click',end);
  (function step(){ if(done) return; const e=(Date.now()-t0)/SLOW, tt=fr[0].t+Math.min(span,e); let i=0; while(i<fr.length-1 && fr[i+1].t<=tt) i++; g.drawImage(fr[i].c,0,0);
    if(e>=span*0.7) call.style.opacity='1'; if((Date.now()-t0)>=span*SLOW+1500){ end(); return; } setTimeout(step,33); })(); }
function throwKey(P,k){
  P.lastKey=k; if(!P.held) return; const h=P.held.f, own={'1B':'D','3B':'A'}[h.pos]; try{ fixCover(P,k,h); }catch(e){}
  const [bx,by]=bagSpot(k), mine=Math.hypot(h.x-bx,h.y-by), cov=P.cover[k];
  if(!h.toBag && mine<1.2) return;   // already on the bag
  const covT = cov&&cov!==h&&cov.mats ? Math.hypot(cov.x-bx,cov.y-by)/rangeSpeed(cov) : (cov&&cov!==h?0:1e9);
  if(h.mats && !h.toBag && (own===k || mine/rangeSpeed(h) < covT) && mine<90){ h.toBag=k; h.task={type:'tobag', base:k}; return; }   // DW: he runs to the bag himself if he gets there first (the 1st baseman always tries first on D)
  if(h.toBag===k){ h.toBag=null; h.task={type:'none'}; P.toss=mine<35; }   // same key again: give it to the man covering (a soft toss when close)
  startThrow(P,h,k,P.now||0); }   // DW: he only throws when you press a base key
// sandbox: the fielders drawn live on top of its park picture (layer 2 only, transparent)
let FEED2=null;
function setFielderFeed(o){   // DW (smoothness): the sandbox draws the fielders itself from a list of sprite corners, so no picture is copied out of the 3D park
  if(!o){ FEED2=null; window.__fielderFeed=null; return; }
  try{ const T=THREE, m=new T.Matrix4().makeBasis(new T.Vector3(...o.xa),new T.Vector3(...o.ya),new T.Vector3(...o.za));
    const cam=new T.PerspectiveCamera(o.fov,o.w/o.h,0.5,4000); cam.position.fromArray(o.pos); cam.quaternion.setFromRotationMatrix(m); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    FEED2={cam,W:o.w,H:o.h,sig:null}; window.__fielderFeed={ver:0, sprites:[], shadows:[], W:o.w, H:o.h}; try{ RUN3D.feed(o,cam); }catch(e){ console.error('3D feed',e); } }catch(e){ FEED2=null; window.__fielderFeed=null; } }
function fielderSprites(){ const ff=window.__fielderFeed; if(!FEED2||!ff) return; const cam=FEED2.cam, Wd=FEED2.W, Hd=FEED2.H, v=new THREE.Vector3();
  const P=(obj,x,y)=>{ v.set(x,y,0).applyMatrix4(obj.matrixWorld); const d=v.distanceTo(cam.position); v.project(cam); return [(v.x+1)/2*Wd,(1-v.y)/2*Hd,d,v.z]; };
  const spr=[], shd=[];
  for(const f of FIELDERS.list){ if(!f.grp.visible || !f.mesh.layers.isEnabled(2)) continue; f.grp.updateMatrixWorld(true); f.sh.updateMatrixWorld(true);
    const t=f.mesh.material.map, img=t&&t.image; if(!img || !img.width) continue;
    const tl=P(f.mesh,0,1), tr=P(f.mesh,1,1), bl=P(f.mesh,0,0); if(tl[3]>1||bl[3]>1) continue;
    const sw=t.repeat.x*img.width, sh=t.repeat.y*img.height, sx=t.offset.x*img.width, sy=(1-t.offset.y-t.repeat.y)*img.height;
    { const I3=RUN3D.fr&&RUN3D.inst.get(f); if(!(I3&&I3.root.visible)) spr.push({img, sx, sy, sw, sh, o:tl, a:tr, b:bl, d:tl[2]}); }
    if(f.sh.visible){ const st=f.sh.material.map.image; shd.push({img:st, o:P(f.sh,-2,1.2), a:P(f.sh,2,1.2), b:P(f.sh,-2,-1.2)}); } }
  spr.sort((p,q)=>q.d-p.d); ff.sprites=spr; ff.shadows=shd; ff.ver++; }


// ---- pitcher and batter on the field (DW 2026-11-17): the same video sprites as the sandbox
const PEOPLE={"p_set": {"src": __MEDIA["field3d_33_26"], "w": 208, "h": 330, "ax": 94, "ay": 314, "ppf": 59.400000000000006}, "p_fin": {"src": __MEDIA["field3d_33_27"], "w": 134, "h": 331, "ax": 61, "ay": 296, "ppf": 59.400000000000006}, "b_stance": {"src": __MEDIA["field3d_33_28"], "w": 252, "h": 899, "ax": 115.0263060392738, "ay": 897.0, "ppf": 155.65217391304347}, "b_fin": {"src": __MEDIA["field3d_33_29"], "w": 378, "h": 917, "ax": 76.97533206831119, "ay": 915.0, "ppf": 155.65217391304347}}; const PPL={};
function buildPeople(){
  const geo=new THREE.PlaneGeometry(1,1); geo.translate(0.5,0.5,0);
  const mats={}; for(const k in PEOPLE){ const img=new Image(), t=new THREE.Texture(img); t.colorSpace=THREE.SRGBColorSpace; img.onload=()=>{ (window.__uniTex=window.__uniTex||[]).push({t,img,kind:k.startsWith('p_')?'fld':'bat'}); const rc=uniRecolor(img,k.startsWith('p_')?'fld':'bat'); if(rc!==img) t.image=rc; t.needsUpdate=true; }; img.src=PEOPLE[k].src; mats[k]=new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:0.35,color:0xd8d8d2,side:THREE.DoubleSide}); }
  for(const who of ['p','b']){ const grp=new THREE.Group(), mesh=new THREE.Mesh(geo,mats[who==='p'?'p_set':'b_stance']); mesh.renderOrder=7; grp.add(mesh); scene.add(grp); PPL[who]={grp,mesh,mats}; }
}
const RWP=new Map();
function rwPerson(fin){ try{ const H=(typeof HITTER!=='undefined')?HITTER:null, R=H&&window.__RW&&window.__RW[H.sheet]; if(!R||!R.img||!R.meta||!R.meta.length) return null;
  const idx=fin?R.meta.length-1:0, key=H.sheet+':'+idx+':'+(R.img.width||0); let c=RWP.get(key); if(c) return c;
  const m=R.meta[idx], k=R.img.__s||1, cv=document.createElement('canvas'); cv.width=Math.max(1,Math.round(m[2]*k)); cv.height=Math.max(1,Math.round(m[3]*k));
  cv.getContext('2d').drawImage(R.img,m[0]*k,m[1]*k,m[2]*k,m[3]*k,0,0,cv.width,cv.height);
  const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace;
  c={mat:new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:0.35,color:0xd8d8d2,side:THREE.DoubleSide}), d:{w:m[2],h:m[3],ax:-m[4],ay:-m[5],ppf:742/(76/12)}};
  RWP.set(key,c); return c; }catch(e){ return null; } }   /* DW 2026-12-02: the real batter, small, on the field screen */
function placePerson(who,key,x,y,flip){ const P=PPL[who]; if(!P) return; let d=PEOPLE[key]; P.mesh.material=P.mats[key]; if(who==='b'){ const rp=rwPerson(false);   /* DW: always his still stance */ if(rp){ d=rp.d; P.mesh.material=rp.mat; flip=!flip; } }   /* the swing sheets are drawn as a righty seen from behind home (the generic picture is the other way) */
  const w=d.w/d.ppf, h=d.h/d.ppf; P.mesh.scale.set(w,h,1); P.mesh.position.set(-d.ax/d.ppf, -(d.h-d.ay)/d.ppf, 0);
  P.grp.position.copy(W(x,y,0)); P.grp.scale.x=flip?-1:1; P.grp.rotation.order='YXZ'; P.grp.rotation.y=Math.atan2(camera.position.x-P.grp.position.x, camera.position.z-P.grp.position.z); { const dx=camera.position.x-P.grp.position.x, dz=camera.position.z-P.grp.position.z, dy=camera.position.y-(P.grp.position.y+h*0.5); P.grp.rotation.x=-Math.atan2(dy,Math.hypot(dx,dz)); }   /* DW 2026-12-02: face the camera up and down too */
  const pf=who==='p'&&FIELDERS.list.find(g=>g.kind==='P'); P.grp.visible=FIELDERS.on && !window.__noPeople && !(pf && (Math.hypot(pf.x,pf.y-50)>1.5 || pit3D())); }
function updatePeople(){ const after=!!flight, lefty=FIELDERS.align.hand>0;
  placePerson('p', after?'p_fin':'p_set', 0, 50, false);
  placePerson('b', after?'b_fin':'b_stance', lefty?2.99:-2.99, 0.67, !lefty); const rn=FIELDERS.list.find(g=>g.kind==='R'); if(rn&&rn.running) PPL.bGone=true; if(PPL.bGone&&PPL.b) PPL.b.grp.visible=false; }
function dirtRecolor(t,rgb){ try{ const img=t.image, c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const g=c.getContext('2d'); g.drawImage(img,0,0);
  const D=g.getImageData(0,0,c.width,c.height), d=D.data; let sum=0,n=0;
  for(let i=0;i<d.length;i+=4) if(d[i+3]>200){ const l=0.3*d[i]+0.59*d[i+1]+0.11*d[i+2]; if(d[i]>d[i+2]+25){ sum+=l; n++; } }
  const avg=sum/Math.max(1,n);
  for(let i=0;i<d.length;i+=4){ const r=d[i],gg=d[i+1],b=d[i+2]; if(r<=b+25) continue;   // leave the white chalk and plate alone
    const l=(0.3*r+0.59*gg+0.11*b)/avg; d[i]=Math.min(255,rgb[0]*l); d[i+1]=Math.min(255,rgb[1]*l); d[i+2]=Math.min(255,rgb[2]*l); }
  g.putImageData(D,0,0); t.image=c; t.needsUpdate=true; }catch(e){} }   // DW: Fenway's dirt is a light tan, not our red clay
/* DW 2026-11-20: turf looks (colours researched from turf makers: field green / lime panels, solid, olive, clay brown or terracotta infields, grey, all green, black, blue) */
const TURF_LOOKS={ solid:{A:[78,112,46],B:[78,112,46],pat:'solid',dirt:[112,78,52]}, lime:{A:[116,152,52],B:[64,102,40],dirt:[112,78,52]}, olive:{A:[100,112,50],B:[56,80,40],dirt:[160,86,54]},
  checker:{A:[106,130,58],B:[72,94,40],pat:'checker',dirt:[160,86,54]}, grey:{dirt:[112,114,118]}, green:{dirt:[62,94,44]}, black:{dirt:[46,46,50]}, blue:{A:[54,98,172],B:[34,70,138]}, red:{A:[176,48,48],B:[142,34,36],dirt:[70,70,74]}, maroon:{A:[118,34,48],B:[92,24,36],dirt:[70,70,74]}, orange:{A:[216,118,42],B:[186,96,30],dirt:[112,78,52]}, gold:{A:[214,174,48],B:[184,146,32]}, kelly:{A:[62,162,72],B:[46,136,58]}, forest:{A:[46,88,42],B:[34,68,32]}, teal:{A:[36,132,132],B:[24,106,108]}, sky:{A:[112,162,212],B:[88,138,190]}, navy:{A:[42,58,112],B:[28,42,88]}, purple:{A:[108,64,156],B:[84,46,128]}, pink:{A:[224,124,164],B:[198,100,140]}, black2:{A:[52,54,58],B:[36,38,42]}, silver:{A:[150,154,160],B:[122,126,132]}, tan:{A:[186,160,116],B:[160,134,94]},   /* turfcolors 2026-12-18 (DW): more turf colours (red clay, except grey-black infield on red/maroon and brown on orange) */
  gclay:{nat:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[156,76,46]}, gbrown:{nat:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[120,86,58]}, gsand:{nat:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[178,148,106]},
  sclay:{nat:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[156,76,46],skin:1}, sbrown:{nat:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[120,86,58],skin:1}, ssand:{nat:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[178,148,106],skin:1}, dry:{nat:1,pat:'solid',A:[128,132,66],B:[104,112,56],dirt:[134,104,74],skin:1},
  osc:{nat:1,pat:'solid',A:[88,127,42],B:[80,119,38],dirt:[161,96,66]},
  swe:{nat:1,split:1,pat:'solid',A:[118,156,74],B:[86,126,58],C:[52,90,46],F:[80,118,58],G:[92,138,56],dirt:[180,148,112]},   /* swe 2026-12-20 (DW): Softball World: turf infield (wide light and dark stripes, a dark green collar round the dirt) and turf foul ground, real grass in the outfield, sandy dirt */
  cin:{pat:'solid',A:[120,148,104],B:[120,148,104],dirt:[196,112,98]},   /* cin 2026-12-22: only the fallback; cinPaint draws the whole ground */
  pif:{nat:1,pat:'solid',A:[96,146,50],B:[96,146,50],dirt:[178,150,116],skin:1},   /* pif 2026-12-22: only the fallback; pifPaint draws the whole ground */
  fod:{nat:1,pat:'solid',A:[104,164,60],B:[84,144,50],dirt:[214,176,128]},   /* fod 2026-12-21: Dreams' bright green criss-cross mowing and its light tan dirt (from DW's picture) */
  grif:{nat:1,pat:'solid',A:[94,142,58],B:[86,132,52],dirt:[178,122,82]},   /* grif 2026-12-19: Griffith's grass and its orange-tan dirt (from the painting) */
  mai:{nat:1,roll:1,rollK:0.045,rollW:15,pat:'solid',A:[94,146,66],B:[94,146,66],dirt:[178,74,46],track:15,circ:[200,154,106]},   /* mai 2026-12-21: Maimonides Park turf (colours from DW's picture, toned down), red-orange base paths and a 15 ft red track, tan circles round home and the pitcher */
  tor:{nat:1,roll:1,rollK:0.17,rollW:24,pat:'solid',A:[96,129,67],B:[96,129,67],dirt:[202,133,91]},   /* tor3 2026-12-20 (DW: match his picture): grass/turf and dirt colours sampled from his photo, ~24 ft light/dark bands (light 122,161,90 / dark 84,120,64) */
  lv:{grain:0.55,arc:85,pits:'lv',pat:'solid',A:[81,146,54],B:[81,146,54],dirt:[132,92,70]},   /* lv 2026-12-21: Las Vegas: bright green turf (DW "brighten it up"), brown dirt only in the cut-outs */
  tok:{roll:1,rollK:0.035,rollW:15,pits:1,pat:'solid',A:[96,162,58],B:[96,162,58],dirt:[172,104,68]},   /* tok3 2026-12-21: the Tokyo Dome's bright green turf (sampled from DW's picture), dirt only in the sliding pits */
  hou:{nat:1,rollY:1,pat:'solid',A:[108,158,56],B:[100,148,52],dirt:[150,94,60]},   /* hou3 2026-12-19 (DW): Houston's grass, its dirt and its mowing: straight bands across the field */   /* osc 2026-12-18: Osceola County Stadium, grass + dirt from DW's 3rd photo */
  rclay:{nat:1,roll:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[156,76,46]}, rbrown:{nat:1,roll:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[120,86,58]}, rsand:{nat:1,roll:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[178,148,106]}, qclay:{nat:1,roll:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[156,76,46],skin:1}, qbrown:{nat:1,roll:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[120,86,58],skin:1}, qsand:{nat:1,roll:1,pat:'solid',A:[98,148,58],B:[90,138,54],dirt:[178,148,106],skin:1},   /* DW 2026-11-20: the same grass with light roller stripes from the mower */ };   /* DW 2026-11-20: dirt fields too. skin = the whole infield is dirt (no infield grass), like most softball parks */
const TURF_LOOK=(()=>{ const tp=['night','melDay','wvc','dea','deaReal','dea2Real','custom'].includes(PARK_ID); let v='std'; try{ v=(PARK_ID==='custom'&&window.__TURF)||PARK.turfEdit||localStorage.getItem(tp?'sbTurf':'sbTurf:'+PARK_ID)||PARK.turfDef||'std'; }catch(e){} return (tp ? (!PARK.grass && !PARK.groundPhoto && TURF_LOOKS[v]) : ((!/Real$/.test(PARK_ID)||PARK.turfDef||PARK.turfEdit) && TURF_LOOKS[v]))||null; })();   /* turfall_2026-11-24: any regular field can take a turf or dirt look */
if(TURF_LOOK && TURF_LOOK.dirt) PARK.dirt=TURF_LOOK.dirt;
/* turfpat 2026-12-18 (DW): "Give me a drop down for turf patterns ... the same pattern is getting boring. Have one turf that has SW48 on YouTube carved into the outfield." */
const TURF_PAT=(()=>{ const tp=['night','melDay','wvc','dea','deaReal','dea2Real','custom'].includes(PARK_ID); let v=''; try{ v=(PARK_ID==='custom'&&window.__TURFPAT)||PARK.turfPatEdit||localStorage.getItem(tp?'sbTurfPat':'sbTurfPat:'+PARK_ID)||PARK.turfPatDef||''; }catch(e){} return v; })();
const TURF_LOOK2=TURF_LOOK||(()=>{ if(!TURF_PAT) return null; const tp=['night','melDay','wvc','dea','deaReal','dea2Real','custom'].includes(PARK_ID); const ok=tp ? (!PARK.grass && !PARK.groundPhoto) : !/Real$/.test(PARK_ID); return ok?{A:[104,152,62],B:[72,114,44]}:null; })();   /* a pattern on the standard green turf */
/* dirtpick 2026-12-18 (DW): pick the infield dirt separately from the turf (Edit a field, Build your own field) */
const DIRT_RGB={clay:[156,76,46],brown:[120,86,58],sandy:[178,148,106],terra:[160,86,54],tan:[190,160,120],grey:[112,114,118],dkgrey:[70,70,74],black:[46,46,50]};
const DIRT_PICK=(()=>{ let v=''; try{ v=(PARK_ID==='custom'&&window.__DIRT)||PARK.dirtEdit||PARK.dirtDef||''; }catch(e){} return DIRT_RGB[v]||null; })();
const TURF_LOOK3=DIRT_PICK ? Object.assign({},TURF_LOOK2||{},{dirt:DIRT_PICK}) : TURF_LOOK2; if(DIRT_PICK) PARK.dirt=DIRT_PICK;
let PAT_MASK=null;
function patMask(){ if(PAT_MASK!==null) return PAT_MASK; try{ const cw=1200, ch=150, c=document.createElement('canvas'); c.width=cw; c.height=ch; const g=c.getContext('2d'); g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='middle';
    let fs=130; g.font='900 '+fs+'px Arial Black, Arial, sans-serif'; const w=g.measureText('SW48 on YouTube').width; g.save(); g.translate(cw/2,ch/2); g.scale(Math.min(1,(cw-40)/w),1); g.fillText('SW48 on YouTube',0,6); g.restore();
    const d=g.getImageData(0,0,cw,ch).data, m=new Float32Array(cw*ch); for(let i=0;i<cw*ch;i++) m[i]=d[i*4+3]/255;
    const R=fenceR(0), W=Math.min(290,R*0.78), Y0=Math.max(175,Math.min(225,R*0.56));   /* centered about two thirds of the way to the center field fence; tall letters so they read from home */
    PAT_MASK={m,cw,ch,x0:-W/2,kx:W/cw,yc:Y0,ky:100/ch}; }catch(e){ PAT_MASK=false; } return PAT_MASK; }
function patT(X,Y,t0){ const P=TURF_PAT, fl=Math.floor;
  switch(P){ case 'solid': return 0.5; case 'bands': return (fl((X+600)/30)&1)?1:0; case 'thin': return (fl((X+600)/8)&1)?1:0; case 'cross': return (fl((Y+600)/20)&1)?1:0;
    case 'checker': return ((fl((X+600)/15)+fl((Y+600)/15))&1)?1:0; case 'bigcheck': return ((fl((X+600)/32)+fl((Y+600)/32))&1)?1:0;
    case 'diamond': return ((fl((X+Y+1200)/18)+fl((X-Y+1200)/18))&1)?1:0; case 'rings': return (fl(Math.hypot(X,Y)/16)&1)?1:0;
    case 'sunburst': return (fl((Math.atan2(X,Y)*180/Math.PI+90)/6)&1)?1:0;
    case 'plaid': return 0.5*((fl((X+600)/24)&1)+(fl((Y+600)/24)&1));
    case 'chevron': return (fl((Y-Math.abs(X)*0.6+1200)/18)&1)?1:0; case 'wave': return (fl((Y+10*Math.sin(X/22)+600)/16)&1)?1:0;
    case 'sw48': return (fl((X+600)/15)&1)?1:0; }
  return t0; }
function patBox(X,Y){ const M=patMask(); if(!M) return false; return X>M.x0-12 && X<-M.x0+12 && Math.abs(Y-M.yc)<M.ch*M.ky/2+6; }
function patLogo(X,Y){ if(TURF_PAT!=='sw48') return 0; const M=patMask(); if(!M) return 0; const cx=Math.round((X-M.x0)/M.kx), cy=Math.round((M.yc-Y)/M.ky+M.ch/2); if(cx<0||cy<0||cx>=M.cw||cy>=M.ch) return 0; return M.m[cy*M.cw+cx]; }
const WALL_LOOK=PARK.wallRGB ? PARK.wallRGB.map(v=>0.15+v/255*1.6) : (()=>{ let v='park'; try{ v=localStorage.getItem('sbWall')||'park'; }catch(e){} return ({black:[1,1,1], green:[0.55,1.25,0.8], navy:[0.2,0.3,0.8], royal:[0.32,0.42,1.6], red:[1.7,0.28,0.26], grey:[2.6,2.65,2.7], tan:[1.9,1.4,0.85]})[v]||null; })();
const SKIN_R=88;
/* DW 2026-11-20 'the sides are messed up': the sharp infield picture drew the foul-ground dirt track a little differently from the big field picture, which left notches where the two met. The sharp picture now fades out 18 to 24 ft outside the foul lines, so the track comes from one picture only */
function patchTrim(t,ext){ if(!t || !t.image) return; try{ const img=t.image, w=img.width, h=img.height, c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(img,0,0); const D=g.getImageData(0,0,w,h), d=D.data, kx=(ext[1]-ext[0])/w, ky=(ext[3]-ext[2])/h;
  for(let y=0;y<h;y++){ const Y=ext[3]-(y+0.5)*ky; for(let x=0;x<w;x++){ const X=ext[0]+(x+0.5)*kx, f=(Math.abs(X)-Y)*0.7071; if(f>18){ const i=(y*w+x)*4+3; d[i]=f>=24?0:d[i]*(24-f)/6; } } }
  g.putImageData(D,0,0); t.image=c; t.needsUpdate=true; }catch(e){ console.error('patch trim',e); } }
/* a built stadium uses the Night park's ground: beyond 170 ft it is stretched or squeezed along each line from home so the warning track meets the new fence */
function baseWarp(t,ext,clear){ if(BK===1 || !t || !t.image || (/^ssp/.test(PARK_ID)&&BASE_FT===80)) return; try{ const img=t.image, w=img.width, h=img.height, c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(img,0,0);
  const S=g.getImageData(0,0,w,h), O=g.createImageData(w,h), s=new Uint32Array(S.data.buffer), o=new Uint32Array(O.data.buffer), kx=(ext[1]-ext[0])/w, ky=(ext[3]-ext[2])/h, R0=60, R1=BASE_FT, R2=106.07*BK, R3=Math.max(250,R2+120);
  const G=new Float32Array(Math.ceil(R3)+2); for(let r=0;r<G.length;r++) G[r]= r<=R0 ? 1 : r<=R1 ? (R0+(r-R0)*(75-R0)/(R1-R0))/r : r<=R2 ? 1/BK : r<R3 ? (106.07+(r-R2)*(R3-106.07)/(R3-R2))/r : 1;
  for(let y=0,i=0;y<h;y++){ const Y=ext[3]-(y+0.5)*ky; for(let x=0;x<w;x++,i++){ const X=ext[0]+(x+0.5)*kx, r=Math.hypot(X,Y); if(r<=R0 || r>=R3){ o[i]=s[i]; continue; }
      const r0=Math.floor(r), m=G[r0]+(G[r0+1]-G[r0])*(r-r0), sx=Math.floor((X*m-ext[0])/kx), sy=Math.floor((ext[3]-Y*m)/ky);
      o[i]=(sx>=0&&sx<w&&sy>=0&&sy<h)?s[sy*w+sx]:(clear?0:s[i]); } }
  g.putImageData(O,0,0); t.image=c; t.needsUpdate=true; }catch(e){ console.error('base warp',e); } }
function parkWarp(t,ext){ if(!PARK.fr || PARK.noWarp || !t || !t.image) return; try{ const img=t.image, w=img.width, h=img.height, c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(img,0,0);
  const S=g.getImageData(0,0,w,h), O=g.createImageData(w,h), s=new Uint32Array(S.data.buffer), o=new Uint32Array(O.data.buffer), kx=(ext[1]-ext[0])/w, ky=(ext[3]-ext[2])/h, R0=170;
  const fn=a=>{ const x=Math.min(45,Math.abs(a)); return x<=22.5 ? 385-20*x/22.5 : 365-40*(x-22.5)/22.5; }, K=new Float32Array(901); for(let i=0;i<=900;i++){ const a=-45+i*0.1; K[i]=(fn(a)-R0)/(PARK.fr(a)-R0); }
  for(let y=0,i=0;y<h;y++){ const Y=ext[3]-(y+0.5)*ky; for(let x=0;x<w;x++,i++){ const X=ext[0]+(x+0.5)*kx, r=Math.hypot(X,Y); if(r<=R0){ o[i]=s[i]; continue; }
      const a=Math.atan2(X,Y)*57.29578, q=(a<-45?-45:a>45?45:a)*10+450, i0=Math.floor(q), k=K[i0]+(K[Math.min(900,i0+1)]-K[i0])*(q-i0), m=(R0+(r-R0)*k)/r, sx=Math.floor((X*m-ext[0])/kx), sy=Math.floor((ext[3]-Y*m)/ky);
      o[i]=(sx>=0&&sx<w&&sy>=0&&sy<h)?s[sy*w+sx]:s[i]; } }
  g.putImageData(O,0,0); t.image=c; t.needsUpdate=true; }catch(e){ console.error('park warp',e); } }
function turfRecolor(t,ext){ const L=TURF_LOOK3; if(!L || !t || !t.image) return; try{ const img=t.image, c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(img,0,0);
  const D=g.getImageData(0,0,c.width,c.height), d=D.data, w=c.width, h=c.height, A=L.A, B=L.B, dc=L.dirt, kx=(ext[1]-ext[0])/w, ky=(ext[3]-ext[2])/h;
  const NAT=(L.nat||L.grain)?(()=>{ const gw=340, gh=300, a=new Float32Array(gw*gh), b=new Float32Array(gw*gh), hs=(i,j,q)=>{ let h=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(q,982451653))|0; h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967295; }, vn=(x,y,q)=>{ const i=Math.floor(x), j=Math.floor(y), fx=x-i, fy=y-j, u=fx*fx*(3-2*fx), v=fy*fy*(3-2*fy); return (hs(i,j,q)*(1-u)+hs(i+1,j,q)*u)*(1-v)+(hs(i,j+1,q)*(1-u)+hs(i+1,j+1,q)*u)*v; };
    for(let j=0;j<gh;j++) for(let i=0;i<gw;i++){ const X=-340+i*2, Y=-80+j*2; a[j*gw+i]=0.45*vn(X/70,Y/70,1)+0.33*vn(X/22,Y/22,2)+0.22*vn(X/7,Y/7,3); b[j*gw+i]=vn(X/45,Y/45,4); }
    const cw=680, ch=600, c=new Float32Array(cw*ch); for(let j=0;j<ch;j++) for(let i=0;i<cw;i++){ const X=-340+i, Y=-80+j; c[j*cw+i]=0.6*vn(X/3.3,Y/3.3,5)+0.4*vn(X/1.4,Y/1.4,6); }   /* DW 2026-11-21 (more realistic): 1 ft grid of clumps and thin spots */
    return {a,b,c,cw,ch,gw,gh,hs}; })():null;
  const TW=Math.max(8,Math.round(26/kx)), TH=Math.max(8,Math.round(20/ky)), TILE=new Float32Array(TW*TH); if(L.skin){ const x0=Math.round((-13-ext[0])/kx), y0=Math.round((ext[3]-149)/ky); for(let v=0;v<TH;v++) for(let u=0;u<TW;u++){ const j=((y0+v)*w+x0+u)*4; TILE[v*TW+u]=(0.3*d[j]+0.59*d[j+1]+0.11*d[j+2])/80||1; } }
  for(let y=0,i=0;y<h;y++){ const Y=ext[3]-y*ky; for(let x=0;x<w;x++,i+=4){ const r=d[i], gg=d[i+1], b=d[i+2]; if(d[i+3]===0 || (r<45&&gg<45&&b<45)) continue; if(r>170&&gg>170&&b>170) continue;
      let dd=Math.max(0,Math.min(1,(r-gg+18)/50)), sk=0, spT=false, spC=false, spF=false; if(L.split){ const X=ext[0]+x*kx, dp=Math.hypot(X,Y-50), foul=Y<Math.abs(X); if(dd>0 && !(dp<113 && Y>Math.abs(X)-9)) dd=0; spT=dp<118 || (foul && Math.hypot(X,Y)<175); spC=dp>=111 && dp<118 && Y>Math.abs(X)-14; spF=spT && !spC && Y<Math.abs(X)-3; }   /* swe: dirt only on the infield; turf inside the arc and in foul ground, grass beyond */ if(L.pits){ const pm=(L.pits==='lv'?lvPit:tokPit)(ext[0]+x*kx,Y); dd=pm; }   /* tok3: turf everywhere but the pits */ if(L.skin && dd<1){ const X=ext[0]+x*kx, e=Math.min(Y-Math.abs(X)+1.5, SKIN_R-Math.hypot(X,Y-50)); if(e>0){ sk=Math.min(1,e/1.5); } } let G0=r,G1=gg,G2=b, D0=r,D1=gg,D2=b;
      if(L.split && dd<1){ const X=ext[0]+x*kx, c=spC?L.C:!spT?L.G:spF?L.F:((Math.floor((X+605)/10)&1)?L.A:L.B), n=spT?0.97+0.06*((Math.imul(Math.floor(X*3)+999,73856093)^Math.imul(Math.floor(Y*3)+999,19349663))>>>0)/4294967295:1; G0=c[0]*n; G1=c[1]*n; G2=c[2]*n; }
      else if(A && dd<1){ let tt; if(L.pat==='solid') tt=0.5; else if(L.pat==='checker'){ const X=ext[0]+x*kx; tt=((Math.floor((X+600)/15)+Math.floor((Y+600)/15))&1)?1:0; } else tt=Math.max(0,Math.min(1,(gg-98)/32)); if(TURF_PAT){ const Xp=ext[0]+x*kx; tt=patT(Xp,Y,tt); const lg=patLogo(Xp,Y); if(TURF_PAT==='sw48' && patBox(Xp,Y)) tt=0.15; if(lg>0) tt=tt*(1-lg)+1.7*lg; }   /* turfpat */
        const n=1; G0=(B[0]+(A[0]-B[0])*tt)*n; G1=(B[1]+(A[1]-B[1])*tt)*n; G2=(B[2]+(A[2]-B[2])*tt)*n; }
      if(NAT && dd<1 && !spT){ const Xn=ext[0]+x*kx, gi=Math.max(0,Math.min(NAT.gw-1.001,(Xn+340)/2)), gj=Math.max(0,Math.min(NAT.gh-1.001,(Y+80)/2)), i0=gi|0, j0=gj|0, fx=gi-i0, fy=gj-j0, k0=j0*NAT.gw+i0, k1=k0+NAT.gw, bl=T=>(T[k0]*(1-fx)+T[k0+1]*fx)*(1-fy)+(T[k1]*(1-fx)+T[k1+1]*fx)*fy;
        let mm=1+0.42*Math.max(-0.5,Math.min(0.5,(bl(NAT.a)-0.5)*1.5)); let yel=(bl(NAT.b)-0.5)*0.16;
        { const ci=Math.max(0,Math.min(NAT.cw-1,Math.round(Xn+340))), cj=Math.max(0,Math.min(NAT.ch-1,Math.round(Y+80))), cl=NAT.c[cj*NAT.cw+ci]; if(cl>0.62) mm*=1-0.55*(cl-0.62); else if(cl<0.34){ mm*=1+0.5*(0.34-cl); yel+=0.35*(0.34-cl); }   /* darker lush clumps, paler thin spots */
          mm*=0.955+0.09*NAT.hs(Math.floor(Xn*2.2),Math.floor(Y*2.2),7);   /* blade grain, the same on the close-up and the wide ground */
          for(const sp of [[-140,253],[0,290],[140,253]]){ const dw=Math.hypot(Xn-sp[0],Y-sp[1]); if(dw<13){ const k=1-dw/13; mm*=1+0.07*k; yel+=0.10*k; } }   /* worn spots where the outfielders stand */
          if(!L.roll && !L.rollY){ const sw=Xn/5.5+200, fr=sw-Math.floor(sw), e=Math.min(1,Math.min(fr,1-fr)/0.12); mm*=1+((Math.floor(sw)&1)?0.022:-0.022)*e; } }   /* faint mower passes */
        if(L.grain){ mm=1+(mm-1)*L.grain; yel*=L.grain*0.4; }   /* lv 2026-12-21 (DW "texture the turf some"): the grass grain, softer on turf */
        if(L.rollY){ const sw=Y/14+100, fr=sw-Math.floor(sw), e=Math.min(1,Math.min(fr,1-fr)/0.06); mm*=1+((Math.floor(sw)&1)?0.11:-0.11)*e; }   /* hou3: bands across the field, like the picture */
        if(L.roll){ const sw=Xn/(L.rollW||12)+100, fr=sw-Math.floor(sw), e=Math.min(1,Math.min(fr,1-fr)/0.07); mm*=1+((Math.floor(sw)&1)?(L.rollK||0.06):-(L.rollK||0.06))*e; }
        if(TURF_PAT && !A){ const tp=patT(Xn,Y,0.5), lg=patLogo(Xn,Y); mm*=1+0.10*(tp-0.5)+0.16*lg; }   /* turfpat: mowed into real grass */
        G0*=mm*(1+yel); G1*=mm; G2*=mm*(1-yel); }   /* real grass is never one flat colour: soft lighter and darker patches, a little yellow here and there; roll = the mower's roller leaves light and dark 12 ft bands */
      let dcx=dc, forced=false; if(L.track||L.circ){ const X=ext[0]+x*kx; if(L.track){ const aa=Math.atan2(X,Y)*57.29578, rr=Math.hypot(X,Y); if(Math.abs(aa)<=47 && rr>170){ const q=Math.min(45,Math.abs(aa)), fb=q<=22.5?385-20*q/22.5:365-40*(q-22.5)/22.5, fm=fenceR(Math.max(-45,Math.min(45,aa))); if(rr>fb-L.track*(fb-170)/Math.max(20,fm-170)){ dd=1; forced=true; } } }   /* mai 2026-12-21: a red warning track (this picture is the standard ground before parkWarp stretches it to the park's fence) */
        if(L.circ && (Math.hypot(X,Y)<13 || Math.hypot(X,Y-50)<8)){ dcx=L.circ; dd=1; forced=true; } }   /* mai: tan circles round home and the pitcher */
      if(dcx && (dd>0||sk>0)){ let l=(forced||L.pits)?1:(0.3*r+0.59*gg+0.11*b)/80; if(sk>dd){ let u=(x+4*TW)%(2*TW), v=(y+4*TH)%(2*TH); if(u>=TW) u=2*TW-1-u; if(v>=TH) v=2*TH-1-v; l=l*(1-sk)+TILE[v*TW+u]*sk; dd=Math.max(dd,sk); }   /* DW: the filled-in infield wears the same dirt as the edges (a piece of the real dirt behind 2nd, repeated) */ D0=dcx[0]*l; D1=dcx[1]*l; D2=dcx[2]*l; if(L.pits){ const Xd=ext[0]+x*kx, n=tokDirtN(Xd,Y)*(1-0.12*Math.max(0,1-dd*2.2)); D0*=n; D1*=n; D2*=n*0.98; } }
      d[i]=Math.min(255,G0+(D0-G0)*dd); d[i+1]=Math.min(255,G1+(D1-G1)*dd); d[i+2]=Math.min(255,G2+(D2-G2)*dd); } }
  g.putImageData(D,0,0); t.image=c; t.needsUpdate=true; }catch(e){ console.error('turf look',e); } }
/* ===== DW 2026-11-22: Champ Stadium: the fence and everything behind it modelled in 3D, drawn crisp from DW's photos =====
   Angles: 0 = center field, + toward right field. Strip x (DW's panorama) -> angle: a = -45 + (x-86.5)*90/3780.
   Heights come from the panorama (10 ft wall top = row 823, 0.164 ft per row at the fence). Boards stand 5 ft behind the fence (DW). */
const CH={ PX:(window.__phone?12:24),   /* phonemem3 2026-12-13: phones half */ back:5, fonts:false, Z:[] };
/* DW 2026-11-22: "Make everything pop out clickable": each piece knows its spot on its mesh (uv box) and how to draw itself big */
function chZadd(id,mesh,u0,v0,u1,v1,draw,live){ CH.Z.push({id,mesh,u0,v0,u1,v1,draw,live}); }
function chZoomItem(id){ const z=CH.Z.find(q=>q.id===id); if(!z) return null; if(z.live) return {kind:'canvas', src:z.live(), live:z.live};
  if(z.shot) return {kind:'canvas', src:z.draw()};
  if(!z.big){ z.big=z.draw(); } return {kind:'canvas', src:z.big}; }
/* DW 2026-11-22: "Helmer's wall, video board, score tower and flags should all be pop outable": the whole piece, photographed in 3D.
   An invisible plane just behind each piece catches the click (its own small parts still win), and chShot() renders it big from the plate side. */
function chProxy(id,P0,P1,h0,h1,pts){ const w=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]), m=new THREE.Mesh(new THREE.PlaneGeometry(w,h1-h0),new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide}));
  m.position.copy(W((P0[0]+P1[0])/2,(P0[1]+P1[1])/2,(h0+h1)/2)); m.rotation.y=Math.atan2(P1[1]-P0[1],P1[0]-P0[0]); scene.add(m);
  CH.Z.push({id,mesh:m,u0:0,v0:0,u1:1,v1:1,shot:true,draw:()=>chShot(pts)}); return m; }
function chShot(pts){ const V=pts.map(p=>p.isVector3?p:W(p[0],p[1],p[2])), C=new THREE.Vector3(); V.forEach(v=>C.add(v)); C.divideScalar(V.length);
  const H=W(0,0,C.y), side=V[V.length-1].clone().sub(V[0]); side.y=0; side.normalize(); const dir=new THREE.Vector3(-side.z,0,side.x); if(dir.dot(H.clone().sub(C))<0) dir.negate();   // look square at the piece, from the field side
  let hw=0, hh=0, dd=0; for(const v of V){ const q=v.clone().sub(C); hw=Math.max(hw,Math.abs(q.dot(side))); hh=Math.max(hh,Math.abs(q.y)); dd=Math.max(dd,q.dot(dir)); }
  const sz=renderer.getSize(new THREE.Vector2()), pr0=renderer.getPixelRatio(); let cw=sz.x, chh=sz.y, resized=false; if(cw<50||chh<50){ cw=1600; chh=900; renderer.setSize(cw,chh,false); resized=true; }
  const asp=cw/chh, vf=34, hf=2*Math.atan(Math.tan(vf*Math.PI/360)*asp), d=Math.max(hh/Math.tan(vf*Math.PI/360), hw/Math.tan(hf/2))*1.12+dd;
  const cam=new THREE.PerspectiveCamera(vf,asp,2,6000); cam.position.copy(C).addScaledVector(dir,d); cam.position.y+=d*0.06; cam.lookAt(C); cam.updateMatrixWorld(true);
  renderer.setPixelRatio(Math.min(3,Math.max(1,2600/cw))); renderer.render(scene,cam); const el=renderer.domElement, kx=el.width/cw, ky=el.height/chh;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const v of V){ const p=v.clone().project(cam), X=(p.x+1)/2*el.width, Y=(1-p.y)/2*el.height; x0=Math.min(x0,X); x1=Math.max(x1,X); y0=Math.min(y0,Y); y1=Math.max(y1,Y); }
  const mx=(x1-x0)*0.06+10*kx, my=(y1-y0)*0.08+10*ky; x0=Math.max(0,x0-mx); y0=Math.max(0,y0-my); x1=Math.min(el.width,x1+mx); y1=Math.min(el.height,y1+my);
  const out=rCanvas(Math.max(2,Math.round(x1-x0)),Math.max(2,Math.round(y1-y0))); out.getContext('2d').drawImage(el,x0,y0,x1-x0,y1-y0,0,0,out.width,out.height);
  renderer.setPixelRatio(pr0); if(resized) renderer.setSize(sz.x,sz.y,false); return out; }
function chBuildPop(){ const B=CH.back, L=(a0,a1,back,h0,h1,n)=>{ const pts=[]; for(let k=0;k<=n;k++){ const a=a0+(a1-a0)*k/n, [x,y]=chP(a,back); pts.push([x,y,h0],[x,y,h1]); } return pts; };
  // score tower (bay 2), batter's eye (bays 4-7), video board (bay 8): a plane 1.5 ft behind each face
  for(const [id,i0,i1,top] of [['tower',2,2,55],['eye',4,7,47],['vbAll',8,8,53]]){ const a0=chBay(i0)[0], a1=chBay(i1)[1], pts=L(a0,a1,B,0,top,6);
    const n=i1-i0+1; for(let k=0;k<n;k++){ const [b0,b1]=chBay(i0+k); chProxy(id,chP(b0,B+1.5),chP(b1,B+1.5),0,top,pts); } }
  // pennants on the LF hill: the whole 5-6-5 block, its poles and the hill top under them
  { const AC=-35.5, span=5*22+19, r0=fenceR(AC)+74.5, da=(span/2+3)/r0*180/Math.PI, a0=AC-da, a1=AC+da, b=chHillH(73), pts=L(a0,a1,74.5,b-1,b+45,6);
    chProxy('flags',chP(a0,78),chP(AC,78),b-1,b+45,pts); chProxy('flags',chP(AC,78),chP(a1,78),b-1,b+45,pts); }
  // Helmer's Wall: follows its curve in 5 pieces
  { const A0=17.5, A1=58, rr=(a,e)=>fenceR(Math.min(45,a))+38+(a>45?(a-45)*1.6:0)+e, P=(a,e)=>{ const r=rr(a,e), t=a*Math.PI/180; return [r*Math.sin(t),r*Math.cos(t)]; };
    const pts=[]; for(let k=0;k<=8;k++){ const a=A0+(A1-A0)*k/8, [x,y]=P(a,0); pts.push([x,y,0],[x,y,27]); }
    for(let k=0;k<5;k++){ const a=A0+(A1-A0)*k/5, b=A0+(A1-A0)*(k+1)/5; chProxy('helmers',P(a,1.5),P(b,1.5),0,27,pts); } } }
function chPick(ndcX,ndcY,cam){ if(!CH.Z.length) return null; const rc=new THREE.Raycaster(); rc.setFromCamera({x:ndcX,y:ndcY},cam);
  const ms=[...new Set(CH.Z.map(z=>z.mesh))]; const hs=rc.intersectObjects(ms,true); for(const h of hs){ if(!h.uv) continue; const m=ms.includes(h.object)?h.object:h.object.parent;
    const z=CH.Z.find(q=>q.mesh===m && h.uv.x>=q.u0 && h.uv.x<=q.u1 && h.uv.y>=q.v0 && h.uv.y<=q.v1); if(z) return {kind:'ch', id:z.id}; } return null; }
/* where each piece lands in a picture rendered from 'cam' (the plate view), for clicks there */
function chZquads(cam,w,h){ const out=[]; for(const z of CH.Z){ const m=z.mesh, P=m.geometry.parameters; if(!P||P.width==null) continue; m.updateMatrixWorld(true);
    const q=[[z.u0,z.v1],[z.u1,z.v1],[z.u1,z.v0],[z.u0,z.v0]].map(([u,v])=>{ const p=m.localToWorld(new THREE.Vector3((u-0.5)*P.width+(m.userData.ox||0),(v-0.5)*P.height,0)); p.project(cam); return [(p.x+1)/2*w,(1-p.y)/2*h,p.z]; });
    if(q.every(p=>p[2]<1)) out.push({id:z.id,q:q.map(p=>[p[0],p[1]])}); } return out; }
function chBig(wft,hft,fn){ const p=Math.min(90,Math.max(30,Math.round(1600/Math.max(wft,hft)))), c=rCanvas(Math.round(wft*p),Math.round(hft*p)); fn(c.getContext('2d'),c.width,c.height,p); return c; }
const chA=x=>-45+(x-86.5)*90/3780;
const chP=(a,extra)=>{ const r=fenceR(a)+(extra||0), t=a*Math.PI/180; return [r*Math.sin(t), r*Math.cos(t)]; };
async function chFonts(){ if(CH.fonts) return; const F=(PKD()||{}).fonts||{};
  const L=[['ChSlab',F.slab],['ChScript',F.script],['ChCond',F.cond]];
  for(const [n,src] of L){ if(!src) continue; try{ const ff=new FontFace(n,`url(${src})`); await ff.load(); window.document.fonts.add(ff); }catch(e){ console.warn('font',n,e); } }
  CH.fonts=true; }
const chSlab=(px)=>`${px}px ChSlab, "Rockwell Extra Bold", Rockwell, Georgia, serif`;
const chScript=(px)=>`${px}px ChScript, "Brush Script MT", cursive`;
const chCond=(px,w)=>`${w||700} ${px}px ChCond, "Oswald", "Arial Narrow", Arial, sans-serif`;
function chTex(c){ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=renderer.capabilities.getMaxAnisotropy(); t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; return t; }
function chNoise(g,w,h,amt,seed,sx,sy){ const im=g.getImageData(0,0,w,h), d=im.data, r=mulberry(seed||1);
  /* speed 2026-12-14: the same noise as rFbmT(x/sx, y/sy, seed, P, 3), bit for bit, with the per-column and per-row parts worked out once
     instead of for every pixel (was ~2 s of every Champions load) */
  const SX=sx||40, SY=sy||40, S0=seed||3, P0=Math.max(1,Math.round(w/SX)), O=3;
  const XI=[], XJ=[], U=[]; for(let o=0;o<O;o++){ XI.push(new Int32Array(w)); XJ.push(new Int32Array(w)); U.push(new Float64Array(w)); }
  for(let x=0;x<w;x++){ let xx=x/SX, p=P0; for(let o=0;o<O;o++){ const xi=Math.floor(xx), xf=xx-xi; XI[o][x]=((xi%p)+p)%p; XJ[o][x]=(((xi+1)%p)+p)%p; U[o][x]=xf*xf*(3-2*xf); xx*=2; p*=2; } }
  const HA=[], HB=[], V=new Float64Array(O); for(let o=0;o<O;o++){ HA.push(new Float64Array(P0<<o)); HB.push(new Float64Array(P0<<o)); }
  for(let y=0;y<h;y++){
    let yy=y/SY, p=P0; for(let o=0;o<O;o++){ const yi=Math.floor(yy), yf=yy-yi, y0=((yi%p)+p)%p, y1=(((yi+1)%p)+p)%p, s=S0+o*17, A=HA[o], B=HB[o];
      for(let k=0;k<p;k++){ A[k]=rHash(k,y0,s); B[k]=rHash(k,y1,s); } V[o]=yf*yf*(3-2*yf); yy*=2; p*=2; }
    for(let x=0;x<w;x++){ const i=(y*w+x)*4; if(!d[i+3]) continue;
      let f=0,a=0.5,t=0; for(let o=0;o<O;o++){ const i0=XI[o][x], i1=XJ[o][x], u=U[o][x], v=V[o], A=HA[o], B=HB[o], qa=A[i0], qb=A[i1], qc=B[i0], qd=B[i1];
        f+=a*(qa+(qb-qa)*u+(qc-qa)*v+(qa-qb-qc+qd)*u*v); t+=a; a*=0.5; }
      const n=(f/t-0.5)*amt+(r()-0.5)*amt*0.35; d[i]=Math.max(0,Math.min(255,d[i]+n)); d[i+1]=Math.max(0,Math.min(255,d[i+1]+n)); d[i+2]=Math.max(0,Math.min(255,d[i+2]+n)); } }
  g.putImageData(im,0,0); }
/* a flat face between two angles, standing 'back' ft behind the fence, from height h0 to h1 */
function chFace(a0,a1,h0,h1,canvas,o){ o=o||{}; const back=o.back!=null?o.back:CH.back;
  const [x0,y0]=chP(a0,back), [x1,y1]=chP(a1,back), w=Math.hypot(x1-x0,y1-y0);
  const mat=o.basic? new THREE.MeshBasicMaterial({map:chTex(canvas),transparent:!!o.alpha,alphaTest:o.alpha?0.5:0,fog:false,side:THREE.DoubleSide})
                   : new THREE.MeshLambertMaterial({map:chTex(canvas),transparent:!!o.alpha,alphaTest:o.alpha?0.5:0,side:THREE.DoubleSide});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h1-h0),mat); const mx=(x0+x1)/2, my=(y0+y1)/2, k=o.fwd?(1-o.fwd/Math.hypot(mx,my)):1;
  m.position.copy(W(mx*k,my*k,(h0+h1)/2)); m.rotation.y=Math.atan2(y1-y0,x1-x0); if(o.order) m.renderOrder=o.order; scene.add(m); m.userData.w=w; return m; }
function chCanvas(wft,hft,px){ const p=px||CH.PX, c=rCanvas(Math.round(wft*p),Math.round(hft*p)); c.px=p; return c; }
/* ---- the parts of the big centre-field wall ---- */
const CH_GREEN='#163538', CH_GREEN2='#183a3d', CH_TRIM='#21474a';   /* DW 2026-11-22: a slightly darker green than the outfield fence */    /* measured from DW's day photos: the tower is a very dark blue-grey */
function chWallBase(g,c,top){ const p=c.px, H=c.height; g.fillStyle=CH_GREEN; g.fillRect(0,H-top*p,c.width,top*p);
  g.fillStyle='rgba(0,0,0,0.25)'; g.fillRect(0,H-top*p,c.width,0.5*p); }
function chHeader(g,cx,yTop,w,h,p,emblem){   /* dark slate sign with a double white line, scrolls, stars, clock or ball emblem, and the lettering */
  const x=cx-w/2, y=yTop, r=0.6*p;
  g.save(); g.fillStyle='#1a3639'; g.strokeStyle='#e9ecea';
  const archW=w*0.42, archH=h*0.45;
  g.beginPath(); g.moveTo(x,y+archH*0.55); g.lineTo(cx-archW/2-0.8*p,y+archH*0.55); g.lineTo(cx-archW/2,y+archH*0.2); g.quadraticCurveTo(cx,y-archH*0.55,cx+archW/2,y+archH*0.2); g.lineTo(cx+archW/2+0.8*p,y+archH*0.55); g.lineTo(x+w,y+archH*0.55); g.lineTo(x+w,y+h); g.lineTo(x,y+h); g.closePath(); g.fill();
  g.lineWidth=0.22*p; g.save(); g.translate(cx,y+h/2); g.scale(0.965,0.9); g.translate(-cx,-(y+h/2)); g.stroke(); g.restore();
  const by=y+archH*0.55+0.5*p; g.lineWidth=0.14*p; g.strokeRect(x+0.6*p,by+h*0.34,w-1.2*p,h-(by-y)-h*0.34-0.6*p);
  // scroll curls at the shoulders
  for(const s of [-1,1]){ const sx=cx+s*(archW/2+2.2*p), sy=y+archH*0.62; g.beginPath(); g.arc(sx,sy,0.75*p,0,Math.PI*2); g.lineWidth=0.2*p; g.stroke(); g.beginPath(); g.arc(sx+s*0.2*p,sy+0.1*p,0.3*p,0,Math.PI*2); g.fillStyle='#e9ecea'; g.fill(); }
  // stars
  g.fillStyle='#f2f3f1'; const star=(sx,sy,R)=>{ g.beginPath(); for(let k=0;k<10;k++){ const rr=k&1?R*0.45:R, t=-Math.PI/2+k*Math.PI/5; g.lineTo(sx+rr*Math.cos(t),sy+rr*Math.sin(t)); } g.closePath(); g.fill(); };
  for(const s of [-1,1]) [[archW*0.62,0.55],[archW*0.85,0.48],[archW*1.08,0.4]].forEach(([dx,R],k)=>star(cx+s*dx,y+archH*0.75+k*0.15*p,R*p));
  // emblem
  const ey=y+archH*0.2;
  if(emblem==='clock'){ const R=archH*0.55; g.fillStyle='#f4f4f0'; g.beginPath(); g.arc(cx,ey,R,0,Math.PI*2); g.fill(); g.strokeStyle='#1d2422'; g.lineWidth=0.12*p; g.stroke();
    g.strokeStyle='#202020'; for(let k=0;k<12;k++){ const t=k*Math.PI/6; g.lineWidth=(k%3?0.07:0.14)*p; g.beginPath(); g.moveTo(cx+Math.cos(t)*R*0.8,ey+Math.sin(t)*R*0.8); g.lineTo(cx+Math.cos(t)*R*0.93,ey+Math.sin(t)*R*0.93); g.stroke(); }
    CH.clock={cx,cy:ey,R}; }
  else { const R=archH*0.6; g.fillStyle='#f4f4f0'; g.beginPath(); g.moveTo(cx-R*0.85,ey-R*0.75); g.lineTo(cx+R*0.85,ey-R*0.75); g.quadraticCurveTo(cx+R*0.95,ey+R*0.4,cx,ey+R*1.05); g.quadraticCurveTo(cx-R*0.95,ey+R*0.4,cx-R*0.85,ey-R*0.75); g.fill();
    g.fillStyle='#1a3639'; g.beginPath(); g.arc(cx,ey-R*0.05,R*0.58,0,Math.PI*2); g.fill(); g.strokeStyle='#f4f4f0'; g.lineWidth=0.1*p; g.beginPath(); g.arc(cx,ey-R*0.05,R*0.48,0,Math.PI*2); g.stroke();
    g.beginPath(); g.arc(cx-R*0.95,ey-R*0.05,R*0.75,-0.55,0.55); g.stroke(); g.beginPath(); g.arc(cx+R*0.95,ey-R*0.05,R*0.75,Math.PI-0.55,Math.PI+0.55); g.stroke(); }
  // lettering: WIDE WORLD OF SPORTS (DW: no ESPN)
  const ty=by+h*0.34+(h-(by-y)-h*0.34-0.6*p)/2; let fs=h*0.36; g.fillStyle='#f4f5f2'; g.textBaseline='middle'; g.textAlign='left';
  const parts=[['WIDE WORLD ',1],['OF ',0.62],['SPORTS',1]]; let tw; do{ tw=0; for(const [t,k] of parts){ g.font=chSlab(fs*k); tw+=g.measureText(t).width; } if(tw>w*0.88) fs*=0.96; else break; }while(fs>4);
  let tx=cx-tw/2; for(const [t,k] of parts){ g.font=chSlab(fs*k); g.fillText(t,tx,ty+(k<1?fs*0.1:0)); tx+=g.measureText(t).width; }
  g.restore(); }
/* champads 2026-12-18 (DW): Softball Center logo centred in the red part of both Champion banners and a smaller SW48 logo centred in the blue
   part (no white board behind them); SW48 replaces Hess on the sign above. The pictures are in media/champ-ads.js; chAdsReady() decodes them first. */
const CHAD={};
function chAdOn(){ const t=Date.now(); return t>=Date.UTC(2026,11,18,17) && t<Date.UTC(2026,11,19,5); }   /* noon to midnight ET, Dec 18 2026 */
window.__chLinks=Object.assign(window.__chLinks||{}, {lambright:'https://lambrightleatherco.com/', sbc:'https://www.facebook.com/SoftballCenter', sw48:'https://www.youtube.com/@sw48', hess:'https://www.youtube.com/@sw48'});   /* DW 2026-12-18: Softball Center -> its Facebook page, SW48 (banners + the old Hess sign) -> the SW48 YouTube page */   /* champads2: a Champions piece with a link opens it instead of zooming */
function chAdsReady(){ const M=window.__MEDIA||{}; return Promise.all(['chad_sbc','chad_sw48','chad_sw48band','chad_sticker','chad_lambright'].map(k=>{ if(!M[k]||CHAD[k]) return null; const im=new Image(); im.src=M[k]; return im.decode().then(()=>{ CHAD[k]=im; }).catch(()=>{}); })); }
function chChampAds(g,x,y,w,h){ const S=CHAD.chad_sbc, B=CHAD.chad_sw48; if(!S||!B) return false;
  g.save(); g.fillStyle='#cc3540'; g.fillRect(x,y,w,h);
  g.fillStyle='#1f2e72'; g.beginPath(); g.moveTo(x+w,y+h*0.43); g.lineTo(x+w,y+h); g.lineTo(x+w*0.18,y+h*0.93); g.closePath(); g.fill();
  g.fillStyle='#1d2130'; g.beginPath(); g.moveTo(x,y+h); g.lineTo(x,y+h*0.985); g.lineTo(x+w*0.18,y+h*0.93); g.lineTo(x+w,y+h); g.closePath(); g.fill();
  /* red part: from the top down to the diagonal; centred left-right on the banner and up-down in the red at that spot */
  const sw=w*0.9, sh=sw*S.naturalHeight/S.naturalWidth, rcx=x+w/2, redBot=y+h*(0.93-(0.5-0.18)/0.82*0.5); g.drawImage(S,rcx-sw/2,(y+redBot)/2-sh/2,sw,sh); CHAD.fr={sbc:[(rcx-sw/2-x)/w,((y+redBot)/2-sh/2-y)/h,(rcx+sw/2-x)/w,((y+redBot)/2+sh/2-y)/h]};   /* links 2026-12-18: where the logos sit, as banner fractions */
  /* blue triangle: SW48 on its inscribed circle, smaller than the Softball Center logo */
  const A=[x+w,y+h*0.43], Bv=[x+w,y+h], C=[x+w*0.18,y+h*0.93], L=(P,Q)=>Math.hypot(P[0]-Q[0],P[1]-Q[1]), a=L(Bv,C), b=L(A,C), c=L(A,Bv), per=a+b+c;
  const ix=(a*A[0]+b*Bv[0]+c*C[0])/per, iy=(a*A[1]+b*Bv[1]+c*C[1])/per, area=Math.abs((Bv[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(Bv[1]-A[1]))/2, r=area/(per/2);
  const d=Math.min(2*r*0.92, sw*0.8); g.drawImage(B,ix-d/2,iy-d/2,d,d); CHAD.fr.sw48=[(ix-d/2-x)/w,(iy-d/2-y)/h,(ix+d/2-x)/w,(iy+d/2-y)/h]; g.restore(); return true; }
function chChampion(g,x,y,w,h,p){   /* the red and blue Champion banner */
  if(chChampAds(g,x,y,w,h)) return;
  g.save(); g.fillStyle='#cc3540'; g.fillRect(x,y,w,h);
  g.fillStyle='#1f2e72'; g.beginPath(); g.moveTo(x+w,y+h*0.43); g.lineTo(x+w,y+h); g.lineTo(x+w*0.18,y+h*0.93); g.closePath(); g.fill();
  g.fillStyle='#1d2130'; g.beginPath(); g.moveTo(x,y+h); g.lineTo(x,y+h*0.985); g.lineTo(x+w*0.18,y+h*0.93); g.lineTo(x+w,y+h); g.closePath(); g.fill();
  g.fillStyle='#cc3540'; g.beginPath(); g.moveTo(x,y+h*0.985); g.lineTo(x+w*0.18,y+h*0.93); g.lineTo(x+w,y+h*0.43); g.lineTo(x+w,y); g.lineTo(x,y); g.closePath(); g.fill();
  const logo=(cx,cy,R)=>{ g.fillStyle='#ffffff'; g.beginPath(); g.ellipse(cx,cy,R*1.25,R,0,0,Math.PI*2); g.fill();
    g.fillStyle='#cc3540'; g.beginPath(); g.ellipse(cx-R*0.12,cy,R*0.62,R*0.5,0,Math.PI/2,Math.PI*1.5); g.fill();
    g.fillStyle='#1f2e72'; g.beginPath(); g.ellipse(cx-R*0.12,cy,R*0.62,R*0.5,0,-Math.PI/2,Math.PI/2); g.fill();
    g.fillStyle='#ffffff'; g.fillRect(cx-R*0.16,cy-R*0.5,R*0.1,R); g.fillStyle=g.__bg||'#1f2e72'; g.beginPath(); g.moveTo(cx+R*1.3,cy-R*0.34); g.lineTo(cx+R*0.5,cy-R*0.2); g.lineTo(cx+R*0.5,cy+R*0.2); g.lineTo(cx+R*1.3,cy+R*0.34); g.closePath(); g.fill(); };
  // script wordmark
  g.fillStyle='#ffffff'; g.textBaseline='alphabetic'; g.textAlign='left'; let fs=w*0.4; g.font=chScript(fs); let tw=g.measureText('Champion').width; { const k=Math.min(1,w*0.9/(tw+fs*0.62)); fs*=k; tw*=k; g.font=chScript(fs); } /* chbold */
  const lx=x+(w-(tw+fs*0.62))/2, ly=y+h*0.32; g.__bg='#cc3540'; logo(lx+fs*0.3,ly-fs*0.28,fs*0.26); g.fillStyle='#ffffff'; g.fillText('Champion',lx+fs*0.62,ly);
  g.font=chCond(fs*0.34,900); g.textAlign='center'; g.fillText('S T A D I U M',lx+fs*0.62+tw*0.42,ly+fs*0.4);
  for(const [dx,dy] of [[0.86,0.24],[0.94,0.3],[0.9,0.4]]){ g.beginPath(); g.arc(x+w*dx,y+h*0.3*0+ly-y+fs*dy*0.6,0.18*p,0,Math.PI*2); g.fill(); }
  g.__bg='#1f2e72'; logo(x+w*0.72,y+h*0.8,w*0.16);
  g.restore(); }
function chHess(g,x,y,w,h,p){ { const I=CHAD.chad_sw48band; if(I){ g.save(); g.fillStyle='#14245c'; g.fillRect(x,y,w,h); const r=Math.min(w/I.naturalWidth,h/I.naturalHeight), dw=I.naturalWidth*r, dh=I.naturalHeight*r; g.drawImage(I,x+(w-dw)/2,y+(h-dh)/2,dw,dh); g.restore(); return; } } g.save(); g.fillStyle='#f5f6f2'; g.fillRect(x,y,w,h); g.strokeStyle='#cfd2cc'; g.lineWidth=0.15*p; g.strokeRect(x,y,w,h);
  const iw=w*0.5, ih=h*0.7, ix=x+(w-iw)/2, iy=y+(h-ih)/2; g.fillStyle='#1f6b4a'; g.fillRect(ix,iy,iw,ih); g.fillStyle='#f5f6f2'; g.fillRect(ix+0.35*p,iy+0.35*p,iw-0.7*p,ih-0.7*p);
  g.beginPath(); g.ellipse(x+w/2,y+h/2,iw*0.47,ih*0.42,0,0,Math.PI*2); g.strokeStyle='#1f6b4a'; g.lineWidth=0.16*p; g.stroke();
  g.fillStyle='#1f6b4a'; g.font=chCond(ih*0.55,700); g.textAlign='center'; g.textBaseline='middle'; g.fillText('HESS',x+w/2,y+h/2+ih*0.03); g.restore(); }
function chScreenMesh(g,x,y,w,h,p,seed){   /* batter's eye windscreen: dark charcoal fabric */
  g.save(); g.fillStyle='#143134'; g.fillRect(x,y,w,h); const r=mulberry(seed||7); g.globalAlpha=0.08; g.fillStyle='#000';
  for(let k=0;k<w*h/(p*p)*0.6;k++) g.fillRect(x+r()*w,y+r()*h,0.6*p,0.04*p); g.globalAlpha=1;
  const gr=g.createLinearGradient(0,y,0,y+h); gr.addColorStop(0,'rgba(255,255,255,0.04)'); gr.addColorStop(1,'rgba(0,0,0,0.12)'); g.fillStyle=gr; g.fillRect(x,y,w,h); g.restore(); }
function chFrame(g,x,y,w,h,p,t){ g.save(); g.strokeStyle=CH_TRIM; g.lineWidth=(t||0.6)*p; g.strokeRect(x,y,w,h); g.strokeStyle='rgba(255,255,255,0.08)'; g.lineWidth=0.1*p; g.strokeRect(x-(t||0.6)*p*0.4,y-(t||0.6)*p*0.4,w+(t||0.6)*p*0.8,h+(t||0.6)*p*0.8); g.restore(); }
/* pillars with a gold ball on top */
function chPillar(a,top,o){ o=o||{}; const env=realEnv(), back=CH.back-0.4, [x,y]=chP(a,back), th=-a*Math.PI/180, grp=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({color:0x163538, roughness:0.85, metalness:0.05}), cap=new THREE.MeshStandardMaterial({color:0x1c4245, roughness:0.75, metalness:0.05});
  const wdt=o.w||2.6, b=new THREE.Mesh(new THREE.BoxGeometry(wdt,top,wdt),mat); b.position.y=top/2; grp.add(b);
  for(const [hh,yy,ww] of [[0.6,top-1.6,wdt+0.6],[0.5,top-0.25,wdt+0.9],[0.4,top+0.2,wdt*0.7]]){ const c=new THREE.Mesh(new THREE.BoxGeometry(ww,hh,ww),cap); c.position.y=yy; grp.add(c); }
  for(let k=1;k<6;k++){ const l=new THREE.Mesh(new THREE.BoxGeometry(wdt+0.12,0.08,wdt+0.12),cap); l.position.y=top*0.12*k+6; if(l.position.y<top-3) grp.add(l); }
  const ball=new THREE.Mesh(new THREE.SphereGeometry(o.ball||0.85,24,16), new THREE.MeshStandardMaterial({color:0xd6b25a, metalness:0.85, roughness:0.3, envMap:env, emissive:0x2a1e00}));
  ball.position.y=top+0.4+(o.ball||0.85); grp.add(ball);
  grp.position.copy(W(x,y,0)); grp.rotation.y=th; scene.add(grp); return grp; }
/* ===== the big wall: [strip x of each pillar] and what fills each bay ===== */
const CH_PIL=[1075,1140,1270,1560,1700,1820,1965,2110,2240,2510];
const chH=y=>10+(823-y)*0.164;   // panorama row -> feet at the fence
function chBay(i){ return [chA(CH_PIL[i]),chA(CH_PIL[i+1])]; }
function chBuildWall(){
  const TOP=49, p=CH.PX;
  const fx=(x,i)=>(x-CH_PIL[i])/(CH_PIL[i+1]-CH_PIL[i]);   // strip x -> 0..1 across bay i
  for(let i=0;i<CH_PIL.length-1;i++){
    const [a0,a1]=chBay(i); const tmp=chP(a0,CH.back), tmp2=chP(a1,CH.back), wft=Math.hypot(tmp2[0]-tmp[0],tmp2[1]-tmp[1]);
    const HT=i===2||i===8?54:TOP, c=chCanvas(wft,HT), g=c.getContext('2d'), W_=c.width, H_=c.height, Y=h=>H_-h*p, X=f=>f*W_;
    const rects=[]; const rec=(id,x,y,w,h,draw,live)=>rects.push({id,u0:x/W_,u1:(x+w)/W_,v0:1-(y+h)/H_,v1:1-y/H_,draw,live});
    if(i===8){ g.fillStyle=CH_GREEN2; g.fillRect(0,Y(TOP+1),W_,(TOP+1)*p); }
    else chWallBase(g,c,TOP);
    if(i===0){ chScreenMesh(g,X(0.08),Y(46),X(0.84),36*p,p,3); chFrame(g,X(0.08),Y(46),X(0.84),36*p,p); }
    if(i===1){ const x0=X(fx(1166,1)), x1=X(fx(1265,1)); chChampion(g,x0,Y(39),x1-x0,(39-13.4)*p,p); chFrame(g,x0,Y(39),x1-x0,(39-13.4)*p,p,0.5); const wf=(x1-x0)/p; rec('champL',x0,Y(39),x1-x0,(39-13.4)*p,()=>chBig(wf,25.6,(G,w,h,q)=>chChampion(G,0,0,w,h,q))); }
    if(i===2){ const x0=X(fx(1282,2)), x1=X(fx(1548,2)); chHeader(g,(x0+x1)/2,Y(53.2),x1-x0,(53.2-40.2)*p,p,'clock'); { const wf=(x1-x0)/p; rec('sbHead',x0,Y(53.6),x1-x0,13.4*p,()=>chBig(wf+1,14.4,(G,w,h,q)=>{ G.fillStyle='#163538'; G.fillRect(0,0,w,h); chHeader(G,w/2,0.6*q,wf*q,13*q,q,'clock'); })); }
      const l0=X(fx(1280,2)), l1=X(fx(1557,2)); g.fillStyle='#0d0f0f'; g.fillRect(l0-0.5*p,Y(38.8),l1-l0+p,(38.8-23.6)*p);   // the light panel goes on its own mesh in front
      g.fillStyle='#151a19'; g.fillRect(l0+2*p,Y(23),l1-l0-4*p,(23-12.5)*p); chFrame(g,l0+2*p,Y(23),l1-l0-4*p,(23-12.5)*p,p,0.35);
      g.fillStyle='#202826'; for(const yy of [20.6,18.4]) g.fillRect(l0+(l1-l0)*0.78,Y(yy),(l1-l0)*0.06,0.25*p);
      CH.led={a0:chA(1280), a1:chA(1557), h0:24.1, h1:38.5}; }
    if(i===3){ const x0=X(fx(1572,3)), x1=X(fx(1686,3)); chHess(g,x0,Y(48.4),x1-x0,(48.4-41.4)*p,p); chChampion(g,x0,Y(39.3),x1-x0,(39.3-12)*p,p); chFrame(g,x0,Y(39.3),x1-x0,(39.3-12)*p,p,0.5); const wf=(x1-x0)/p;
      rec('hess',x0,Y(48.4),x1-x0,7*p,()=>chBig(wf,7,(G,w,h,q)=>chHess(G,0,0,w,h,q))); rec('champR',x0,Y(39.3),x1-x0,27.3*p,()=>chBig(wf,27.3,(G,w,h,q)=>chChampion(G,0,0,w,h,q))); }
    if(i>=4 && i<=7){ chScreenMesh(g,X(0.03),Y(46.5),X(0.94),35*p,p,11+i); chFrame(g,X(0.03),Y(46.5),X(0.94),35*p,p,0.7);
      g.fillStyle=CH_TRIM; g.fillRect(X(0.03),Y(30),X(0.94),0.5*p); }
    if(i===8){ const x0=X(fx(2246,8)), x1=X(fx(2502,8)); chHeader(g,(x0+x1)/2,Y(51),x1-x0,(51-38.6)*p,p,'ball'); { const wf=(x1-x0)/p; rec('vbHead',x0,Y(51.4),x1-x0,12.8*p,()=>chBig(wf+1,13.8,(G,w,h,q)=>{ G.fillStyle='#183a3d'; G.fillRect(0,0,w,h); chHeader(G,w/2,0.6*q,wf*q,12.4*q,q,'ball'); })); }
      const s0=X(fx(2270,8)), s1=X(fx(2486,8)); g.fillStyle='#0b0c0d'; g.fillRect(s0-0.9*p,Y(36.2),s1-s0+1.8*p,(36.2-11.4)*p); chFrame(g,s0-0.9*p,Y(36.2),s1-s0+1.8*p,(36.2-11.4)*p,p,0.5);
      CH.scr={a0:chA(2270), a1:chA(2486), h0:12.4, h1:35}; }
    chNoise(g,W_,H_,10,20+i,60,60);
    const fm=chFace(a0,a1,0,HT,c,{alpha:true}); for(const r of rects) chZadd(r.id,fm,r.u0,r.v0,r.u1,r.v1,r.draw,r.live);
    for(const r of rects) if((r.id==='champL'||r.id==='champR') && CHAD.fr && CHAD.fr.sw48) for(const k of ['sbc','sw48']){ const f=CHAD.fr[k], U=t=>r.u0+t*(r.u1-r.u0), V=t=>r.v1-t*(r.v1-r.v0);   /* links: the logo itself opens its page */
      CH.Z.unshift({id:k,mesh:fm,u0:U(f[0]),v0:V(f[3]),u1:U(f[2]),v1:V(f[1]),draw:r.draw}); } }
  for(let k=0;k<CH_PIL.length;k++){ const top=k>=8?52.5:53; chPillar(chA(CH_PIL[k]),top); }
  /* champads sticker (DW 2026-12-18): the inside-joke sticker, full height of the batter's eye, on its own panel in front of the pillars.
     Shows ONLY from noon to midnight Eastern on Dec 18 2026 (17:00-05:00 UTC; DW moved the end from 10 PM to midnight); outside that it is hidden.
     champads2 (DW 12-18): Lambright Leather gift card ad (stacked) on each side of the sticker, same hours; clicking it opens LambrightLeatherCo.com. */
  { const im=CHAD.chad_sticker; if(im){ const a0=chA(CH_PIL[4]), a1=chA(CH_PIL[8]), am=(a0+a1)/2, B=CH.back-2.5, h0=11.5, h1=46.5, sh=(h1-h0)*0.97, sw=sh*im.naturalWidth/im.naturalHeight, da=sw/(fenceR(am)+B)*180/Math.PI;
    const c=chCanvas(sw,sh,window.__phone?12:32); c.getContext('2d').drawImage(im,0,0,c.width,c.height); const zm=(h0+h1)/2;
    const m=chFace(am-da/2,am+da/2,zm-sh/2,zm+sh/2,c,{alpha:true,back:B}); const on=chAdOn;
    m.visible=on(); (window.__every||((f,ms)=>setInterval(f,ms)))(()=>{ m.visible=on(); },30000); } }
  { const im=CHAD.chad_lambright; if(im){ const a0=chA(CH_PIL[4]), a1=chA(CH_PIL[8]), am=(a0+a1)/2, B=CH.back-2.6, zm=(11.5+46.5)/2, sh=31, sw=sh*im.naturalWidth/im.naturalHeight, R=fenceR(am)+B;
    const c=chCanvas(sw,sh,window.__phone?12:32); c.getContext('2d').drawImage(im,0,0,c.width,c.height); const ms=[];
    for(const o of [-30.5,30.5]){ const ac=am+o/R*180/Math.PI, da=sw/R*180/Math.PI, m=chFace(ac-da/2,ac+da/2,zm-sh/2,zm+sh/2,c,{back:B}); ms.push(m); chZadd('lambright',m,0,0,1,1,()=>c); }
    let last=null; const upd=()=>{ const v=chAdOn(); for(const m of ms) m.visible=v; if(last!==null && last!==v) setTimeout(()=>{ try{ window.__bgRefresh&&window.__bgRefresh(); }catch(e){} },300); last=v; }; upd(); (window.__every||((f,ms2)=>setInterval(f,ms2)))(upd,30000); } }
  // the live light panel (scoreboard) and the video screen: self-lit, on their own meshes just in front of the wall
  const chFront=(a0,a1)=>{ let bay=0; for(let k=0;k<CH_PIL.length-1;k++){ const [b0,b1]=chBay(k); if(a0>=b0-1e-6 && a0<=b1) { bay=k; break; } } const [b0,b1]=chBay(bay), P=chP(b0,CH.back), Q=chP(b1,CH.back), ex=Q[0]-P[0], ey=Q[1]-P[1]; let m=CH.back; for(const a of [a0,a1]){ const t=a*Math.PI/180, dx=Math.sin(t), dy=Math.cos(t), den=dx*ey-dy*ex; if(Math.abs(den)<1e-9) continue; const sR=(P[0]*ey-P[1]*ex)/den; m=Math.min(m, sR-fenceR(a)); } return m-0.35; };   /* DW 2026-12-02: in front of the wall panel at both ends */
  const lc=lbPanel(window.__LBD||null), lt=chTex(lc), led=chFace(CH.led.a0,CH.led.a1,CH.led.h0,CH.led.h1,lc,{basic:true,back:chFront(CH.led.a0,CH.led.a1),order:2}); led.material.map=lt;
  const vc=rCanvas(1600,1); vc.height=Math.round(1600*(CH.scr.h1-CH.scr.h0)/((chA(2486)-chA(2270))*Math.PI/180*(fenceR(9)+CH.back)));
  VB.card=vc; VB.cardTex=chTex(vc); window.__LBcard=vc; const scr=chFace(CH.scr.a0,CH.scr.a1,CH.scr.h0,CH.scr.h1,vc,{basic:true,back:chFront(CH.scr.a0,CH.scr.a1),order:2}); scr.material.map=VB.cardTex;
  const corners=(m)=>{ m.updateMatrixWorld(true); const w=m.geometry.parameters.width/2, h=m.geometry.parameters.height/2; return [[-w,h],[w,h],[w,-h],[-w,-h]].map(([x,y])=>m.localToWorld(new THREE.Vector3(x,y,0))); };
  window.__CHB={canvas:lc, tex:lt, led:corners(led), vb:corners(scr)};
  chZadd('led',led,0,0,1,1,null,()=>window.__CHB.canvas); chZadd('vb',scr,0,0,1,1,null,()=>VB.card);
  try{ drawBoardCard(VB.cardData||null); }catch(e){}
}
/* ===== the wall: "Wide World of Sports" signs in left and right field ===== */
function chWallSign(a0,a1,h0,h1){ const [x0,y0]=chP(a0), [x1,y1]=chP(a1), w=Math.hypot(x1-x0,y1-y0), c=chCanvas(w,h1-h0,40), g=c.getContext('2d');
  g.fillStyle='#ffffff'; g.textBaseline='middle'; g.textAlign='left'; let fs=c.height*0.8; const parts=[['WIDE WORLD ',1],['OF ',0.62],['SPORTS',1]]; let tw;
  do{ tw=0; for(const [t,k] of parts){ g.font=chSlab(fs*k); tw+=g.measureText(t).width; } if(tw>c.width*0.98) fs*=0.97; else break; }while(fs>4);
  let tx=(c.width-tw)/2; for(const [t,k] of parts){ g.font=chSlab(fs*k); g.fillText(t,tx,c.height/2+(k<1?fs*0.12:0)); tx+=g.measureText(t).width; }
  const m=chFace(a0,a1,h0,h1,c,{back:-0.2,alpha:false}); m.material.transparent=true; m.material.depthWrite=false; m.renderOrder=3;
  chZadd('wwos'+(a0<0?'L':'R'),m,0,0,1,1,()=>{ const b=rCanvas(c.width+80,c.height+60), q=b.getContext('2d'); q.fillStyle='#285a63'; q.fillRect(0,0,b.width,b.height); q.drawImage(c,40,30); return b; }); return m; }
/* ===== LF hill: a grass berm rising behind the 8 ft wall, pennants along the top (73 ft behind the fence, DW) ===== */
function chGrassTex(){ const c=rCanvas(512,512), g=c.getContext('2d'), im=g.createImageData(512,512), d=im.data;
  for(let y=0;y<512;y++) for(let x=0;x<512;x++){ const n=rFbmT(x/24,y/24,5,512/24,4), f=rHash(x,y,9), i=(y*512+x)*4, L=0.75+0.35*n+0.12*(f-0.5);
    d[i]=72*L; d[i+1]=116*L; d[i+2]=58*L; d[i+3]=255; } g.putImageData(im,0,0); const t=rTex(c); t.repeat.set(1,1); return t; }
function chHillH(d){ if(d<0) return 0; const s=t=>t<=0?0:t>=1?1:t*t*(3-2*t); return 6+18*s(d/76)-16*s((d-80)/45); }
/* ground height (ft) at field point x,y: the LF hill behind the wall, else 0 (game: home run balls rest on it) */
function chGround(x,y){ const A0=-52, A1=-18.5, a=Math.atan2(x,y)*180/Math.PI; if(!(a>=A0&&a<=A1)) return 0;
  const r0=fenceR(Math.max(-45,a))+1+(a<-45?(-45-a)*2.5:0), dd=Math.hypot(x,y)-r0; if(dd<0) return 0;
  let h=chHillH(Math.min(140,dd)); const edge=Math.min(1,(A1-a)/4)*Math.min(1,(a-A0)/7), e2=edge*edge*(3-2*edge); return h*e2+(1-e2)*3; }
function chBuildHill(){ const A0=-52, A1=-18.5, NA=90, ND=40, pos=[], uv=[], idx=[];
  for(let j=0;j<=ND;j++) for(let i=0;i<=NA;i++){ const a=A0+(A1-A0)*i/NA, dd=140*j/ND, r=fenceR(Math.max(-45,a))+1+dd+(a<-45?(-45-a)*2.5:0), t=a*Math.PI/180;
    let h=chHillH(dd); const edge=Math.min(1,(A1-a)/4)*Math.min(1,(a-A0)/7); const e2=edge*edge*(3-2*edge); h=h*e2+(1-e2)*3;
    pos.push(r*Math.sin(t),h,-r*Math.cos(t)); uv.push(r*t/18,dd/18); }
  for(let j=0;j<ND;j++) for(let i=0;i<NA;i++){ const a=j*(NA+1)+i, b=a+1, c=a+NA+1, d=c+1; idx.push(a,c,b,b,c,d); }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx); geo.computeVertexNormals();
  const nr=geo.attributes.normal.array, col=[]; for(let i=0;i<nr.length;i+=3){ const k=0.62+0.38*Math.max(0,Math.min(1,nr[i+1]*0.9-nr[i+2]*0.25*0)); const v=Math.floor(i/3), j=Math.floor(v/(NA+1)), far=Math.min(1,Math.max(0,(j/ND*140-90)/50)); const q=(0.78+0.22*k)*(1-0.4*far); col.push(q,q,q); }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const t=chGrassTex(); t.wrapS=t.wrapT=THREE.RepeatWrapping; const mat=new THREE.MeshBasicMaterial({map:t,vertexColors:true,fog:false,side:THREE.DoubleSide}); const m=new THREE.Mesh(geo,mat); scene.add(m);
  /* DW: the hill's grass looks like the outfield grass: a patch of right-center grass from the field picture, mirrored so it repeats without seams
     (12-22, v782: moved in from the fence, whose shadow in the corner of the patch showed as a dark star on the hill) */
  try{ const src=(PKD()||{}).field; if(src){ const im=new Image(); im.onload=()=>{ const pf=im.width/(FIELD_X1-FIELD_X0), X=(x)=>(x-FIELD_X0)*pf, Yp=(y)=>(FIELD_Y1-y)*pf, gw=80, gh=40;
      const c=rCanvas(Math.round(gw*pf),Math.round(gh*pf)); c.getContext('2d').drawImage(im,X(55),Yp(316),gw*pf,gh*pf,0,0,c.width,c.height); const tx=chTex(c); tx.wrapS=tx.wrapT=THREE.MirroredRepeatWrapping;
      const uv=geo.attributes.uv.array; for(let i=0;i<uv.length;i+=2){ uv[i]=uv[i]*18/gw; uv[i+1]=uv[i+1]*18/gh; } geo.attributes.uv.needsUpdate=true; mat.map=tx; mat.needsUpdate=true; }; im.src=src; } }catch(e){ console.warn('hill grass',e); }
  chBuildPennants(); }
/* pennants: DW's photo shows two staggered rows of sponsor pennants on tall poles */
/* DW 2026-11-22 (his photo of the hill): 16 pennants in three staggered rows, 5 on top, 6 in the middle, 5 on the bottom, each pointing RIGHT
   from its own pole, a small gap between them so no flag touches another. Advertisers are placeholders until DW adds his own. */
const CH_PEN=[ // top row (5)   /* DW 2026-12-02: team flags [bg, text, name, logo, trim] */
  ['#9ccbf0','#1d4fbf','RESMONDO','res','#1d4fbf'],['#c8202e','#ffffff','DAN SMITH','ds','#14234d'],['#f26a21','#111111','JUNO','juno','#111111'],['#f2b705','#111111','SHORE OL','shore','#c8202e'],['#000000','#ffffff','','i57','#d62128'],
  // middle row (6)
  ['#8d2820','#ffffff','','westpoint','#111111'],['#8c251e','#ffffff','','behappy','#ffffff'],['#0d0f1e','#ffffff','','greinert','#d8263a'],['#f4f4f2','#ffffff','','dirtyvegas','#6a3fa0'],['#8b221c','#ffffff','','worshams','#1e3f8f'],['#34434f','#ffffff','','bayarea','#c9a24a'],
  // bottom row (5)
  ['#ffffff','#111111','','envy','#f2c230'],['#020202','#ffffff','','anarchy','#39d61f'],['#1e5fd8','#ffffff','','primetime','#111111'],['#2a3f8f','#ffffff','ACS'],['#14245c','#ffffff','','sw48','#d62128']];
const CH_LOGO_IM={};
window.__CH_LOGOS={"i57": __MEDIA["field3d_33_30"], "westpoint": __MEDIA["field3d_33_31"], "behappy": __MEDIA["field3d_33_32"], "greinert": __MEDIA["field3d_33_33"], "dirtyvegas": __MEDIA["field3d_33_34"], "worshams": __MEDIA["field3d_33_35"], "bayarea": __MEDIA["field3d_33_36"], "envy": __MEDIA["field3d_33_37"], "anarchy": __MEDIA["field3d_33_38"], "primetime": __MEDIA["field3d_33_39"], "sw48": __MEDIA["field3d_33_40"]};   /* chflags 2026-12-08 */
function chLogoIm(k){ let im=CH_LOGO_IM[k]; if(!im && window.__CH_LOGOS[k]){ im=CH_LOGO_IM[k]=new Image(); im.src=window.__CH_LOGOS[k]; } if(!im && typeof TEAM_LOGO_SRC!=='undefined' && TEAM_LOGO_SRC[k]){ im=CH_LOGO_IM[k]=new Image(); im.src=TEAM_LOGO_SRC[k]; } return im||null; }
function chTeamPennant(bg,fg,txt,logo,trim,S){ S=S||1; const W2=1024*S, H2=512*S, c=rCanvas(W2,H2), g=c.getContext('2d');
  const tri=()=>{ g.beginPath(); g.moveTo(0,0); g.lineTo(W2,H2/2); g.lineTo(0,H2); g.closePath(); };
  const draw=()=>{ g.clearRect(0,0,W2,H2); g.fillStyle=trim; tri(); g.fill();   /* trim colour edge */
    g.save(); g.beginPath(); const k=22*S; g.moveTo(0,k); g.lineTo(W2-k*2.2,H2/2); g.lineTo(0,H2-k); g.closePath(); g.fillStyle=bg; g.fill(); g.restore();
    g.fillStyle='rgba(255,255,255,0.92)'; g.fillRect(0,0,40*S,H2);
    const im=logo&&chLogoIm(logo); let x=70*S;
    if(im && im.complete && im.naturalWidth){ const ar=im.naturalWidth/im.naturalHeight*0.842, x0=58*S, fitH=0.86*(H2-0.5*x0)/(1+0.5*0.86*ar), h=txt?330*S:fitH, w=txt?Math.min(380*S,h*ar):fitH*ar, hh=w/ar; if(!txt) x=x0;   /* chflags: logo-only flags fill the triangle */ g.save(); g.shadowColor='rgba(0,0,0,0.35)'; g.shadowBlur=10*S; g.drawImage(im,x,H2/2-hh/2,w,hh); g.restore(); x+=w+26*S; }
    if(txt){ const maxW=Math.max(120*S,W2*0.8-x); let fs=170*S; const fit=()=>{ const w=g.measureText(txt).width; return w<=maxW && fs*0.74<=H2*(1-(x+w)/W2)*0.96; }; g.font=chCond(fs,900); while(!fit() && fs>30){ fs-=4; g.font=chCond(fs,900); } /* chbold */
    g.textAlign='left'; g.textBaseline='middle'; g.lineJoin='round'; g.lineWidth=Math.max(7*S,fs*0.09); g.strokeStyle=fg==='#ffffff'?trim:'rgba(255,255,255,0.55)'; g.strokeText(txt,x,H2/2+fs*0.04); g.fillStyle=fg; g.fillText(txt,x,H2/2+fs*0.04); }
    g.strokeStyle='rgba(0,0,0,0.22)'; g.lineWidth=5*S; tri(); g.stroke(); };
  draw(); const im=logo&&chLogoIm(logo); if(im && !(im.complete && im.naturalWidth)) im.addEventListener('load',()=>{ draw(); if(c.__tex) c.__tex.needsUpdate=true; });
  return c; }
function chPennantCanvas(bg,fg,txt,S,logo,trim){ if(window.__phone) S=(S||1)*0.5;   /* phonemem3 2026-12-13 */ if(logo) return chTeamPennant(bg,fg,txt,logo,trim,S); S=S||1; const W2=1024*S, H2=512*S, c=rCanvas(W2,H2), g=c.getContext('2d');   /* hoist (pole side) on the LEFT, point on the RIGHT */
  g.fillStyle=bg; g.beginPath(); g.moveTo(0,0); g.lineTo(W2,H2/2); g.lineTo(0,H2); g.closePath(); g.fill();
  g.strokeStyle='rgba(0,0,0,0.22)'; g.lineWidth=5*S; g.stroke(); g.fillStyle='rgba(255,255,255,0.92)'; g.fillRect(0,0,40*S,H2);
  let fs=250*S; const fit=()=>{ const w=g.measureText(txt).width; return w<=720*S && fs*0.74<=H2*(1-(70*S+w)/W2)*0.96; }; g.font=chCond(fs,900); while(!fit() && fs>30){ fs-=4; g.font=chCond(fs,900); } g.textAlign='left'; g.textBaseline='middle'; g.lineJoin='round'; const lt=/^#(f|e|d)/i.test(fg); g.lineWidth=Math.max(6,fs*0.09); g.strokeStyle=lt?'rgba(0,0,0,0.45)':'rgba(255,255,255,0.6)'; g.strokeText(txt,70*S,H2/2+fs*0.04); g.fillStyle=fg; g.fillText(txt,70*S,H2/2+fs*0.04); /* chbold */ return c; }
function chBuildPennants(){ const env=realEnv();
  const poleMat=new THREE.MeshStandardMaterial({color:0x9aa0a6, metalness:0.85, roughness:0.32, envMap:env, envMapIntensity:0.9});      // brushed aluminium
  const footMat=new THREE.MeshStandardMaterial({color:0x3a3d40, metalness:0.6, roughness:0.5, envMap:env}), goldMat=new THREE.MeshStandardMaterial({color:0xd8b45a, metalness:0.9, roughness:0.25, envMap:env});
  CH.pens=[]; const S=22, L=19, Hh=8, GAP=1.6, AC=-35.5;   // column spacing, flag length, flag height (ft); centre of the group
  const rows=[ {n:5,c0:0.5,top:24+2*(Hh+GAP),dd:76,k0:0}, {n:6,c0:0,top:24+(Hh+GAP),dd:74.5,k0:5}, {n:5,c0:0.5,top:24,dd:73,k0:11} ];   // back rows sit a little deeper so their poles pass behind the front flags
  const span=5*S+L;
  for(const R of rows) for(let i=0;i<R.n;i++){ const k=R.k0+i, off=(R.c0+i)*S-span/2, aC=AC+0, r0=fenceR(AC)+R.dd, a=AC+off/r0*180/Math.PI, r=fenceR(a)+R.dd, t=a*Math.PI/180, base=chHillH(R.dd), X=r*Math.sin(t), Y=r*Math.cos(t);
    const ph=R.top+0.9;
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.19,ph,16),poleMat); pole.position.copy(W(X,Y,base+ph/2)); scene.add(pole);
    const foot=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.38,1.1,16),footMat); foot.position.copy(W(X,Y,base+0.55)); scene.add(foot);
    const truck=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.35,14),footMat); truck.position.copy(W(X,Y,base+ph+0.17)); scene.add(truck);
    const fin=new THREE.Mesh(new THREE.SphereGeometry(0.26,16,12),goldMat); fin.position.copy(W(X,Y,base+ph+0.55)); scene.add(fin);
    const [bg,fg,txt,lg,tr]=CH_PEN[k], cv=chPennantCanvas(bg,fg,txt,1,lg,tr), geo=new THREE.PlaneGeometry(L,Hh); geo.translate(L/2+0.22,0,0); const cvT=chTex(cv); cv.__tex=cvT;
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:cvT,transparent:true,alphaTest:0.4,side:THREE.DoubleSide,fog:false,color:0xdedede}));
    (CH.penPoles=CH.penPoles||[]).push({X,Y,base,k,top:R.top,Hh,L,ph});
    m.position.copy(W(X,Y,base+R.top-Hh/2)); m.lookAt(W(0,0,base+R.top-Hh/2)); m.userData.ox=L/2+0.22; scene.add(m); CH.pens.push(m);
    for(const yy of [R.top-0.6,R.top-Hh+0.6]){ const clip=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.22,0.3,12),footMat); clip.position.copy(W(X,Y,base+yy)); scene.add(clip); }   // the two snap rings holding the flag
    chZadd('pen'+k,m,0,0,1,1,()=>chPennantCanvas(bg,fg,txt,1.6,lg,tr)); } }
/* our flag (the first field's big flag) in right center, between the video board and the right-center light tower (DW) */
function chFlagO(){ const a=18.5*Math.PI/180, R=fenceR(18.5)+24; return {px:R*Math.sin(a), py:R*Math.cos(a)}; }
/* ===== Helmer's Wall (DW): the cream stucco wall behind right field, mission-style parapets ===== */
function chStucco(){ const PF=32, TW=32*PF, TH=28*PF, c=rCanvas(TW,TH), g=c.getContext('2d'), im=g.createImageData(TW,TH), d=im.data, r=mulberry(19);
  const streak=new Float32Array(TW); for(let k=0;k<34;k++){ const x0=Math.floor(r()*TW), w=4+Math.floor(r()*30), a=0.08+r()*0.14; for(let x=x0;x<x0+w;x++) streak[x%TW]=Math.max(streak[x%TW],a*Math.sin(Math.PI*(x-x0)/w)); }
  const gN=rFbmRow(TW,18,18,13,TW/18,5), gB=rFbmRow(TW,160,160,7,TW/160,3), gS=rFbmRow(TW,6,40,3,TW/6,2);   /* speed 2026-12-14: same numbers, a row at a time */
  for(let y=0;y<TH;y++){ const hft=(TH-y)/PF, rN=gN(y).slice(), rB=gB(y).slice(), rS=hft>8?gS(y):null; for(let x=0;x<TW;x++){ const n=rN[x], f=rHash(x,y,4), big=rB[x], i=(y*TW+x)*4;
    let L=0.92+0.24*(n-0.5)+0.1*(f-0.5)+0.16*(big-0.5);
    if(hft>8) L-=streak[x]*Math.min(1,(hft-8)/6)*(0.6+0.4*rS[x]);   // rain streaks running down from the parapet
    if(hft<2.2) L*=0.8+0.2*(hft/2.2)*(0.7+0.3*n);                                        // grime and splash at the foot
    const jx=Math.min(x%(16*PF),16*PF-x%(16*PF)); if(jx<3) L*=0.62; else if(jx<5) L*=1.08;  // control joints every 16 ft
    if(Math.abs(hft-9)<0.08) L*=0.6; else if(Math.abs(hft-9.12)<0.06) L*=1.1;            // reveal line at 9 ft
    d[i]=Math.min(255,240*L); d[i+1]=Math.min(255,222*L); d[i+2]=Math.min(255,138*L);   /* DW: true Disney yellow */ d[i+3]=255; } }
  g.putImageData(im,0,0); const t=rTex(c); return t; }
function chBuildHelmers(){ const A0=17.5, A1=58, back=38, base=21, pos=[], uv=[], idx=[];
  const prof=CH.helmProf=s=>{ const P=58, q=((s%P)+P)%P, c=29, dx=Math.abs(q-c); if(dx<4) return base+5.6; if(dx<5) return base+5.0; if(dx<11){ const t=(dx-5)/6; return base+5.0-4.6*Math.sin(t*Math.PI/2); } return base+0.4*(dx<12?1:0); };
  let s=0, prev=null; const pts=[]; for(let a=A0;a<=A1+1e-6;a+=0.12){ const r=fenceR(Math.min(45,a))+back+(a>45?(a-45)*1.6:0), t=a*Math.PI/180, x=r*Math.sin(t), y=r*Math.cos(t); if(prev) s+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y]; pts.push([x,y,s]); }
  pts.forEach(([x,y,s],k)=>{ const h=prof(s); pos.push(x,0,-y, x,h,-y); uv.push(s/32,0, s/32,h/28); if(k<pts.length-1){ const b=k*2; idx.push(b,b+2,b+1,b+1,b+2,b+3); } });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx); geo.computeVertexNormals();
  const st=chStucco(); scene.add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:st,color:0xffffff,side:THREE.DoubleSide})));
  /* DW 2026-11-23: a real 2 ft thick wall: back face, capped top that follows the parapets, ends closed */
  const T=CH.helmT=2.0, strip=(fn,mat)=>{ const P=[], I=[], U=[]; pts.forEach((q,k)=>{ const v=fn(q); P.push(...v[0],...v[1]); U.push(q[2]/32,0,q[2]/32,1); if(k<pts.length-1){ const b=k*2; I.push(b,b+2,b+1,b+1,b+2,b+3); } });
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); const m=new THREE.Mesh(g,mat); scene.add(m); return m; };
  const at=(x,y,e,h)=>{ const r=Math.hypot(x,y), k=(r+e)/r; return [x*k,h,-y*k]; };
  { const P=[], I=[], U=[]; pts.forEach(([x,y,s],k)=>{ const h=prof(s); P.push(...at(x,y,T,0),...at(x,y,T,h)); U.push(s/32,0,s/32,h/28); if(k<pts.length-1){ const b=k*2; I.push(b,b+2,b+1,b+1,b+2,b+3); } });
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:st,color:0xd8cfa8,side:THREE.DoubleSide}))); }   // back face (a little darker)
  const capM=new THREE.MeshLambertMaterial({color:0xf2e4a8,side:THREE.DoubleSide});
  strip(([x,y,s])=>{ const h=prof(s); return [at(x,y,-0.35,h+0.15), at(x,y,T+0.35,h+0.15)]; }, capM);        // the cap on top
  strip(([x,y,s])=>{ const h=prof(s); return [at(x,y,-0.35,h-0.5), at(x,y,-0.35,h+0.15)]; }, capM);          // its front lip
  strip(([x,y,s])=>{ const h=prof(s); return [at(x,y,T+0.35,h-0.5), at(x,y,T+0.35,h+0.15)]; }, capM);        // its back lip
  for(const q of [pts[0],pts[pts.length-1]]){ const [x,y,s]=q, h=prof(s), g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([...at(x,y,0,0),...at(x,y,T,0),...at(x,y,T,h),...at(x,y,0,h)],3)); g.setIndex([0,1,2,0,2,3]); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:st,color:0xe8dfbf,side:THREE.DoubleSide}))); }
  { const AA=pts.map(([x,y])=>Math.atan2(x,y)*180/Math.PI); CH.helmTop=a=>{ if(a<AA[0]||a>AA[AA.length-1]) return 26.6; let lo=0, hi=AA.length-1; while(hi-lo>1){ const m=(lo+hi)>>1; if(AA[m]<=a) lo=m; else hi=m; } const q=(a-AA[lo])/Math.max(1e-6,AA[hi]-AA[lo]); return prof(pts[lo][2]+(pts[hi][2]-pts[lo][2])*q); }; }
  // pilasters every 29 ft
  const pm=new THREE.MeshLambertMaterial({map:st,color:0xf6eedc}); for(const [x,y,s] of pts){ if(Math.abs(((s+14.5)%29)-0)<0.35){ const h=prof(s), r=Math.hypot(x,y), b=new THREE.Mesh(new THREE.BoxGeometry(2.2,h+0.6,1.2),pm); const f=1-0.5/r; b.position.copy(W(x*f,y*f,(h+0.6)/2)); b.rotation.y=Math.atan2(x,y)*-1; scene.add(b); } }
}
/* ===== RF corner bleachers (aluminium) with fans ===== */
function chBuildBleachers(){ const rows=12, a0=46.5, a1=60, alu=new THREE.MeshStandardMaterial({color:0x9aa1a6, metalness:0.7, roughness:0.45, envMap:realEnv()}), riser=new THREE.MeshLambertMaterial({color:0x54595d});
  for(let k=0;k<rows;k++){ const r=338+k*2.6, h=2+k*1.45, pts=[]; for(let a=a0;a<=a1;a+=0.5){ const t=a*Math.PI/180; pts.push([r*Math.sin(t),r*Math.cos(t)]); }
    scene.add(ribbonUV(pts,h-1.45,h,riser,8)); const seat=ribbonUV(pts.map(([x,y])=>{ const f=1+1.1/Math.hypot(x,y); return [x*f,y*f]; }),h,h+0.18,alu,8); scene.add(seat);
    const top=[]; for(const [x,y] of pts){ const f=1+2.4/Math.hypot(x,y); top.push([x*f,y*f]); } }
  // fans: little seated people on flat cards turned toward the field
  const r=mulberry(77), SK=['#e9c3a0','#c99a74','#a57452','#7a5038','#5a3a28'], SH=['#c8202e','#24418f','#e8e8e8','#222','#1f6b4a','#e07b1f','#6b2c86','#2b9fd6','#f2c230','#888'];
  for(let n=0;n<70;n++){ const k=Math.floor(r()*rows), a=a0+0.6+r()*(a1-a0-1.2), rr=338+k*2.6+1.2, h=2+k*1.45+0.18, t=a*Math.PI/180;
    const c=rCanvas(64,128), g=c.getContext('2d'), sk=SK[Math.floor(r()*SK.length)], sh=SH[Math.floor(r()*SH.length)];
    g.fillStyle=sh; g.beginPath(); g.roundRect(14,44,36,46,10); g.fill(); g.fillStyle='#3a3f4a'; g.fillRect(16,86,32,30); g.fillStyle=sk; g.beginPath(); g.arc(32,30,13,0,Math.PI*2); g.fill();
    if(r()<0.45){ g.fillStyle=SH[Math.floor(r()*SH.length)]; g.beginPath(); g.arc(32,24,13.5,Math.PI,0); g.fill(); g.fillRect(32,22,18,4); }
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,3.4),new THREE.MeshLambertMaterial({map:chTex(c),transparent:true,alphaTest:0.4})); m.position.copy(W(rr*Math.sin(t),rr*Math.cos(t),h+1.6)); m.lookAt(W(0,0,h+1.6)); scene.add(m); }
}
/* ===== trees ringing the park, dark at night ===== */
function chBuildTrees(){ const r=mulberry(41), mk=()=>{ const c=rCanvas(256,256), g=c.getContext('2d'); for(let k=0;k<26;k++){ const x=40+r()*176, y=40+r()*130, R=24+r()*34; const gr=g.createRadialGradient(x-R*0.3,y-R*0.3,R*0.1,x,y,R); gr.addColorStop(0,'#2f5a2a'); gr.addColorStop(1,'#16301a'); g.fillStyle=gr; g.beginPath(); g.arc(x,y,R,0,Math.PI*2); g.fill(); }
    g.fillStyle='#2a2118'; g.fillRect(122,170,12,86); return chTex(c); };
  const texs=[mk(),mk(),mk()];
  for(let a=-75;a<=75;a+=2.2){ if(a>14 && a<62) continue; const d=(a<-18?560:520)+r()*60, t=a*Math.PI/180, s=45+r()*35, m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshLambertMaterial({map:texs[Math.floor(r()*3)],transparent:true,alphaTest:0.45,color:0x9fb39a}));
    m.position.copy(W(d*Math.sin(t),d*Math.cos(t),s/2-2)); m.lookAt(W(0,0,s/2)); scene.add(m); } }

/* DW 2026-11-22: the sky from the Real Champ Stadium (his dusk photo, lights, poles and wires taken out), on a dome 360 deg around */
/* DW 2026-11-22: "put the actual sky in": his own photo's sky and tree tops, laid on a band behind the park so from the plate it sits just as in the photo
   (52 photo rows per degree, wall top at 1 deg, +-60 deg round from center, blending into the dome at the edges). */
function chBuildSkyBand(){ const src=(PKD()||{}).skyband; if(!src) return; const im=new Image(); im.onload=()=>{ const t=new THREE.Texture(im); t.needsUpdate=true; t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=renderer.capabilities.getMaxAnisotropy();
    const A0=-60, A1=60, E0=-9, E1=20, NA=120, NE=58, R=1100, pos=[], uv=[], idx=[];   /* DW 2026-11-23: down past the horizon, no black band */
    for(let j=0;j<=NE;j++){ const e=E0+(E1-E0)*j/NE; for(let i=0;i<=NA;i++){ const a=(A0+(A1-A0)*i/NA)*Math.PI/180; const p=W(R*Math.sin(a),R*Math.cos(a),5+R*Math.tan(e*Math.PI/180)); pos.push(p.x,p.y,p.z); uv.push(i/NA,Math.max(0.002,(e+1)/21)); } }
    for(let j=0;j<NE;j++) for(let i=0;i<NA;i++){ const b=j*(NA+1)+i; idx.push(b,b+1,b+NA+1, b+1,b+NA+2,b+NA+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,fog:false,depthWrite:false,toneMapped:false})); m.renderOrder=-0.4; m.frustumCulled=false; scene.add(m); CH.skyBand=m; };
  im.src=src; }
function chBuildSky(){ const src=(PKD()||{}).sky; if(!src) return; const im=new Image(); im.onload=()=>{ const t=new THREE.Texture(im); t.needsUpdate=true; t.colorSpace=THREE.SRGBColorSpace||t.colorSpace; t.wrapS=THREE.RepeatWrapping; t.wrapT=THREE.ClampToEdgeWrapping; t.anisotropy=renderer.capabilities.getMaxAnisotropy();
    const NA=128, NE=60, R=1700, E0=-60, E1=90, pos=[], uv=[], idx=[];
    for(let j=0;j<=NE;j++){ const e=(E0+(E1-E0)*j/NE)*Math.PI/180; for(let i=0;i<=NA;i++){ const a=(-180+360*i/NA)*Math.PI/180; const p=W(R*Math.sin(a)*Math.cos(e),R*Math.cos(a)*Math.cos(e),R*Math.sin(e)); pos.push(p.x,p.y,p.z); uv.push(i/NA,Math.max(0,(E0+(E1-E0)*j/NE+10)/100)); } }
    for(let j=0;j<NE;j++) for(let i=0;i<NA;i++){ const b=j*(NA+1)+i; idx.push(b,b+1,b+NA+1, b+1,b+NA+2,b+NA+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,fog:false,depthWrite:false,toneMapped:false})); m.renderOrder=-1; m.frustumCulled=false; scene.add(m); };
  im.src=src;
  // a dark tree line all the way round on the horizon (as in the photo), so no black gap shows under the sky
  const c=rCanvas(4096,256), g=c.getContext('2d'), r=mulberry(77); g.fillStyle='#141c1a'; g.beginPath(); g.moveTo(0,256);
  let x=0; while(x<4096){ const w=26+r()*40, h=72+38*rFbmT(x/64,3,5,64,3)+12*r(); for(let k=0;k<=8;k++){ const t=k/8; g.lineTo(x+w*t,256-h-14*Math.sin(Math.PI*t)); } x+=w*0.8; } g.lineTo(4096,256-80); g.lineTo(4096,256); g.closePath(); g.fill();
  const tt=chTex(c); tt.wrapS=THREE.RepeatWrapping; const cy=new THREE.Mesh(new THREE.CylinderGeometry(1150,1150,120,180,1,true),new THREE.MeshBasicMaterial({map:tt,alphaTest:0.5,side:THREE.DoubleSide,fog:false}));
  cy.position.y=60; cy.renderOrder=-0.5; scene.add(cy); }   // drawn first, so the ground and the park always cover it

/* DW 2026-11-22: "He cleared Helmer's Wall!" etc. Landmarks the announcer can name. chCleared(path) takes the ball's flight as
   [[x,y,z],...] in field feet (x right, y toward CF, z up) and returns the name of the first landmark the ball passed OVER, else null. */
const CH_LAND=[
  {name:"the flags",         a0:-44.5, a1:-26.5, R:a=>fenceR(a)+73, h:a=>chHillH(73)+44.5},
  {name:"the clock tower",   a0:chA(1282), a1:chA(1548), R:a=>fenceR(a)+5, h:a=>53.6},
  {name:"the scoreboard",    a0:chA(1075), a1:chA(1700), R:a=>fenceR(a)+5, h:a=>53},
  {name:"the batter's eye",  a0:chA(1700), a1:chA(2240), R:a=>fenceR(a)+5, h:a=>53},
  {name:"the video board",   a0:chA(2240), a1:chA(2510), R:a=>fenceR(a)+5, h:a=>52.5},
  {name:"Helmer's Wall",     a0:17.5, a1:58, R:a=>fenceR(Math.min(45,a))+38+(a>45?(a-45)*1.6:0), h:a=>(CH.helmTop?CH.helmTop(a):26.6)}];   /* DW 2026-11-23: its real top line */
function chCleared(path){ if(!path||path.length<2) return null;
  for(let i=1;i<path.length;i++){ const [x0,y0,z0]=path[i-1], [x1,y1,z1]=path[i], r0=Math.hypot(x0,y0), r1=Math.hypot(x1,y1), a=Math.atan2(x1,y1)*180/Math.PI;
    for(const L of CH_LAND){ if(a<L.a0||a>L.a1) continue; const R=L.R(a); if(r0<R && r1>=R){ const t=(R-r0)/(r1-r0), z=z0+(z1-z0)*t; if(z>L.h(a)+(L.name==="Helmer's Wall"||L.name==='the flags'?0:0.35)) return L.name; } } }
  return null; }

/* DW 2026-11-22: the lights of the other fields and the parking lots, where they are in his Real photo (angle, degrees above the tree line, 1 = field light tower) */
const CH_FARL=[[-37.82,2.21,1],[-37.13,3.0,1],[-31.63,1.04,1],[-28.7,1.72,1],[-27.3,1.48,0],[-25.08,1.61,1],[-15.87,1.05,1],[-14.87,1.48,1],[-8.77,0.38,0],[-5.46,0.73,0],[-3.8,0.2,0],[-1.08,2.21,1],[1.37,0.69,0],[3.3,0.21,0],[4.85,0.75,0],[9.46,0.79,0],[15.68,0.84,0],[19.37,2.48,1],[21.99,0.8,0],[22.65,0.71,0],[27.89,0.67,0],[28.23,0.81,0],[32.63,0.6,0],[34.51,0.57,0],[36.94,0.41,0],[39.7,2.5,1],[43.75,0.43,0]];
function chBuildFarLights(){ const glowC=rCanvas(128,128), g=glowC.getContext('2d'), gr=g.createRadialGradient(64,64,2,64,64,64);
  gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.12,'rgba(235,240,255,0.9)'); gr.addColorStop(0.35,'rgba(190,205,255,0.25)'); gr.addColorStop(1,'rgba(160,180,255,0)'); g.fillStyle=gr; g.fillRect(0,0,128,128);
  const gt=chTex(glowC), poleM=new THREE.MeshLambertMaterial({color:0x3c4146}), headM=new THREE.MeshBasicMaterial({color:0xf4f6ff,fog:false});
  const D=660, eTree=Math.atan(62/560);
  for(const [a,rel,kind] of CH_FARL){ const t=a*Math.PI/180, d=D+(kind?0:60), h=5+d*Math.tan(eTree+rel*Math.PI/180), X=d*Math.sin(t), Y=d*Math.cos(t);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(kind?0.5:0.3,kind?0.8:0.4,h,8),poleM); pole.position.copy(W(X,Y,h/2)); scene.add(pole);
    if(kind){ const head=new THREE.Mesh(new THREE.BoxGeometry(9,5,1.2),headM); head.position.copy(W(X,Y,h+2)); head.lookAt(W(0,0,h)); scene.add(head); }
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,color:kind?0xffffff:0xfff0dc,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));
    const S=kind?26:11; sp.scale.set(S,S,1); sp.position.copy(W(X*0.995,Y*0.995,h+(kind?2:0.5))); sp.renderOrder=4; scene.add(sp); } }

/* DW 2026-11-22: "make the infield grass more clear, less blurry". The drone picture is soft up close, so the infield gets a sharp copy:
   the same picture drawn at 16 px per ft with fine grass and dirt grain laid over it, fading out at the edges. */
function chFieldHi(){ const src=(PKD()||{}).field; if(!src) return; const im=new Image(); im.onload=()=>{ try{
    const x0=-118, x1=118, y0=-22, y1=165, PX=(window.__phone?8:16),   /* phonemem 2026-12-12: half on phones */ Wd=(x1-x0)*PX, Ht=(y1-y0)*PX, pf=im.width/(FIELD_X1-FIELD_X0);
    const c=rCanvas(Wd,Ht), g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high';
    g.drawImage(im,(x0-FIELD_X0)*pf,(FIELD_Y1-y1)*pf,(x1-x0)*pf,(y1-y0)*pf,0,0,Wd,Ht);
    /* DW 2026-11-23: the sides still looked blurry. The field picture is ~5 px per ft, so close to the camera every grass/dirt edge was a 1 ft smear.
       Re-cut each edge sharp: find how 'dirt' vs 'grass' each pixel is, steepen that across the edge, and move the colour by the difference (keeps the shading). */
    try{ const D=g.getImageData(0,0,Wd,Ht), d=D.data, N=Wd*Ht; let gs=[0,0,0,0], ds=[0,0,0,0];
      for(let i=0;i<N;i+=7){ const r=d[i*4],gg=d[i*4+1],b=d[i*4+2]; if(gg>r+12) { gs[0]+=r; gs[1]+=gg; gs[2]+=b; gs[3]++; } else if(r>gg+30 && r>b+50){ ds[0]+=r; ds[1]+=gg; ds[2]+=b; ds[3]++; } }
      if(gs[3]>100 && ds[3]>100){ const G=[gs[0]/gs[3],gs[1]/gs[3],gs[2]/gs[3]], Dc=[ds[0]/ds[3],ds[1]/ds[3],ds[2]/ds[3]], V=[Dc[0]-G[0],Dc[1]-G[1],Dc[2]-G[2]], L2=V[0]*V[0]+V[1]*V[1]+V[2]*V[2], L=Math.sqrt(L2);
        const T=new Float32Array(N), Wt=new Float32Array(N);
        for(let i=0;i<N;i++){ const q=i*4, x=d[q]-G[0], y=d[q+1]-G[1], z=d[q+2]-G[2], t=(x*V[0]+y*V[1]+z*V[2])/L2, px=x-t*V[0], py=y-t*V[1], pz=z-t*V[2], perp=Math.sqrt(px*px+py*py+pz*pz)/L;
          T[i]=t; Wt[i]=Math.max(0,Math.min(1,(0.55-perp)/0.25)); }   // chalk, shadows and anything off the grass-dirt line are left alone
        for(let y=1;y<Ht-1;y++) for(let x=1;x<Wd-1;x++){ const i=y*Wd+x; if(!Wt[i]) continue;
          const t=(T[i]*4+T[i-1]+T[i+1]+T[i-Wd]+T[i+Wd])/8; if(t<0.08||t>0.92) continue;   // only pixels on an edge
          const u=Math.max(0,Math.min(1,(t-0.38)/0.24)), sh=u*u*(3-2*u), k=(sh-t)*Wt[i], q=i*4;
          d[q]=Math.max(0,Math.min(255,d[q]+k*V[0])); d[q+1]=Math.max(0,Math.min(255,d[q+1]+k*V[1])); d[q+2]=Math.max(0,Math.min(255,d[q+2]+k*V[2])); }
        g.putImageData(D,0,0); } }catch(e){ console.warn('edge cut',e); }
    // grain tile (512 px = 32 ft, seamless): fine speckle, blade clumps and 1-2 ft patches, so the grass keeps its texture at a distance too
    const T=512, n=rCanvas(T,T), ng=n.getContext('2d'), id=ng.createImageData(T,T), dd=id.data, r=mulberry(911);
    for(let y=0;y<T;y++) for(let x=0;x<T;x++){ const i=y*T+x, v=128+(r()-0.5)*60+70*(rFbmT(x/3,y/3,5,T/3,2)-0.5)+80*(rFbmT(x/14,y/14,9,T/14,3)-0.5)+50*(rFbmT(x/48,y/48,13,T/48,2)-0.5);
      dd[i*4]=dd[i*4+1]=dd[i*4+2]=Math.max(0,Math.min(255,v)); dd[i*4+3]=255; } ng.putImageData(id,0,0);
    ng.lineCap='round'; for(let k=0;k<9000;k++){ const x=r()*T, y=r()*T, a=r()*Math.PI*2, l=2+r()*5; ng.strokeStyle=r()<0.5?'rgba(30,30,30,0.35)':'rgba(235,235,235,0.3)'; ng.lineWidth=0.8+r()*0.7; ng.beginPath(); ng.moveTo(x,y); ng.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); ng.stroke(); }
    g.globalCompositeOperation='overlay'; g.globalAlpha=0.7; g.fillStyle=g.createPattern(n,'repeat'); g.fillRect(0,0,Wd,Ht);
    // soft edges so it melts into the full field picture
    g.globalCompositeOperation='destination-in'; g.globalAlpha=1; const m=rCanvas(x1-x0,y1-y0), mg=m.getContext('2d'), md=mg.createImageData(m.width,m.height);
    for(let y=0;y<m.height;y++) for(let x=0;x<m.width;x++){ const e=Math.min(x,m.width-1-x,y,m.height-1-y), a=Math.max(0,Math.min(1,(e-2)/12)); md.data[(y*m.width+x)*4+3]=255*a*a*(3-2*a); }
    mg.putImageData(md,0,0); g.imageSmoothingEnabled=true; g.drawImage(m,0,0,Wd,Ht); g.globalCompositeOperation='source-over';
    const t=chTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,y1-y0), realGround(new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})));
    mesh.rotation.x=-Math.PI/2; mesh.position.copy(W((x0+x1)/2,(y0+y1)/2,0.01)); mesh.renderOrder=0; scene.add(mesh); }catch(e){ console.warn('field hi',e); } };
  im.src=src; }

/* DW 2026-11-22: what the ball HITS beyond the fence, and its sound: the flags, scoreboard tower, batter's eye and video board ring like metal,
   Helmer's Wall thuds like concrete, the clock itself goes "gong". chHit(samples) -> {name, sound:'metal'|'concrete'|'gong', i, t} or null.
   samples: [{x,y,h,t}] or [[x,y,h],...] in field feet. */
const CH_CLOCK={a:chA(1415), h:52.0, R:3.2};
/* DW 2026-11-23: "it needs to be able to go thru the flags if it hits the holes between them". Each pennant is a triangle (hoist 8 ft tall at the pole,
   coming to a point 19 ft to the right) facing home, on a 0.1-0.19 ft aluminium pole. The ball (12 in softball, 0.16 ft radius) hits only cloth or a pole. */
function chFlagHit(A,B){ const F=CH.penPoles; if(!F||!F.length) return null; const BR=0.16; let best=null;
  for(const f of F){ const r=Math.hypot(f.X,f.Y), nx=f.X/r, ny=f.Y/r, tx=f.Y/r, ty=-f.X/r;   // n points away from home, t = to the right (toward CF)
    const sA=(A.x-f.X)*nx+(A.y-f.Y)*ny, sB=(B.x-f.X)*nx+(B.y-f.Y)*ny;
    if(sA<=0 && sB>0){ const q=sA/(sA-sB), x=A.x+(B.x-A.x)*q, y=A.y+(B.y-A.y)*q, z=A.h+(B.h-A.h)*q, u=(x-f.X)*tx+(y-f.Y)*ty-0.22, v=z-(f.base+f.top-f.Hh/2);
      if(u>=-BR && u<=f.L+BR && Math.abs(v)<=f.Hh/2*Math.max(0,1-Math.max(0,u)/f.L)+BR && (!best||q<best.q)) best={q,what:'flag',f}; }
    // the pole: closest approach of the ball's path to the pole line
    const dx=B.x-A.x, dy=B.y-A.y, L2=dx*dx+dy*dy; if(L2>1e-9){ const q=Math.max(0,Math.min(1,((f.X-A.x)*dx+(f.Y-A.y)*dy)/L2)), d=Math.hypot(A.x+dx*q-f.X,A.y+dy*q-f.Y), z=A.h+(B.h-A.h)*q;
      if(d<=0.2+BR && z>=f.base && z<=f.base+f.ph+0.8 && (!best||q<best.q)) best={q,what:'pole',f}; } }
  return best; }
function chHit(path){ if(!path||path.length<2) return null; const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<path.length;i++){ const A=P(path[i-1]), B=P(path[i]);
    { const fh=chFlagHit(A,B); if(fh) return {name:fh.what==='pole'?'a flag pole':'the flags', sound:'metal', i, t:A.t!=null&&B.t!=null?A.t+(B.t-A.t)*fh.q:null}; }
    const r0=Math.hypot(A.x,A.y), r1=Math.hypot(B.x,B.y), a=Math.atan2(B.x,B.y)*180/Math.PI;
    for(const L of CH_LAND){ if(a<L.a0||a>L.a1) continue; const R=L.R(a); if(!(r0<R && r1>=R)) continue; const f=(R-r0)/(r1-r0), z=A.h+(B.h-A.h)*f, t=A.t!=null&&B.t!=null?A.t+(B.t-A.t)*f:null;
      if(L.name==="the flags") continue;   // DW 2026-11-23: checked flag by flag below, so a ball can go through the gaps
      if(L.name==="Helmer's Wall"){ const top=L.h(a), Tk=CH.helmT||2;   /* DW 2026-11-23: the face, the top edge, or landing on the cap */
        if(z<=top-0.3) return {name:L.name, sound:'concrete', i, t};
        if(z<=top+0.32) return {name:L.name, sound:'concrete', i, t, top:true};
        for(let j=i;j<path.length;j++){ const C=P(path[j-1]), D=P(path[j]), c0=Math.hypot(C.x,C.y), c1=Math.hypot(D.x,D.y); if(c0<R+Tk && c1>=R+Tk){ const g=(R+Tk-c0)/(c1-c0), zb=C.h+(D.h-C.h)*g; if(zb<=top+0.16) return {name:L.name, sound:'concrete', i:j, t:C.t!=null&&D.t!=null?C.t+(D.t-C.t)*g:null, top:true}; break; } }
        continue; }
      if(z>L.h(a)+0.35) continue;   /* DW 2026-11-24: off the very top = off it (it drops), not over */
      if(L.name==="the clock tower"){ const dx=(a-CH_CLOCK.a)*Math.PI/180*R; if(Math.hypot(dx,z-CH_CLOCK.h)<=CH_CLOCK.R+0.15) return {name:"the clock", sound:'gong', i, t}; }
      const inF=Q=>Q && a>=Q.a0 && a<=Q.a1 && z>=Q.h0-0.1 && z<=Q.h1+0.1;   /* DW 2026-12-02: glass only on the lit faces, concrete around them */
      return {name:L.name, sound:(inF(CH.scr)||inF(CH.led))?'glass':'concrete', i, t}; } }
  return null; }
function chHitSound(kind,vol){ if(kind==='glass' && window.__impactSound){ window.__impactSound('glass',40); return; } try{ const AC=window.__sbAudio?window.__sbAudio():(window.__chAC||(window.__chAC=new (window.AudioContext||window.webkitAudioContext)())); if(AC.state==='suspended') AC.resume(); try{ window.__impDuck&&window.__impDuck(); }catch(e){}
  const now=AC.currentTime, out=AC.createGain(); out.gain.value=(vol==null?0.8:vol)*1.7; out.connect(AC.destination);   /* hitsnd 2026-12-05: shared audio, louder */
  const noise=(dur,f,q,g0)=>{ const b=AC.createBuffer(1,Math.ceil(AC.sampleRate*dur),AC.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(AC.sampleRate*dur*0.18));
    const s=AC.createBufferSource(); s.buffer=b; const bp=AC.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=f; bp.Q.value=q; const g=AC.createGain(); g.gain.value=g0; s.connect(bp); bp.connect(g); g.connect(out); s.start(now); };
  const tone=(f,dur,g0,type)=>{ const o=AC.createOscillator(); o.type=type||'sine'; o.frequency.value=f; const g=AC.createGain(); g.gain.setValueAtTime(0.0001,now); g.gain.exponentialRampToValueAtTime(g0,now+0.004); g.gain.exponentialRampToValueAtTime(0.0001,now+dur); o.connect(g); g.connect(out); o.start(now); o.stop(now+dur+0.05); };
  if(kind==='metal'){ noise(0.05,3200,0.8,1.2); [[612,0.9,0.35],[1471,0.7,0.25],[2287,0.5,0.18],[3390,0.35,0.12],[4810,0.25,0.08]].forEach(([f,d,g])=>tone(f,d,g)); }        // a clang: hard click plus inharmonic ringing
  else if(kind==='concrete'){ noise(0.09,700,0.7,2.2); noise(0.04,2400,1.2,0.5); tone(95,0.12,0.6); }                                                                          // a dull, short thud
  else if(kind==='splash'){ noise(0.5,900,0.6,2.4); noise(0.25,2600,0.9,0.9); const o=AC.createOscillator(); o.frequency.setValueAtTime(420,now); o.frequency.exponentialRampToValueAtTime(110,now+0.18); const g=AC.createGain(); g.gain.setValueAtTime(0.0001,now); g.gain.exponentialRampToValueAtTime(0.5,now+0.01); g.gain.exponentialRampToValueAtTime(0.0001,now+0.25); o.connect(g); g.connect(out); o.start(now); o.stop(now+0.3); }   // aub 2026-12-18: a plunk and a splash (the river)
  else if(kind==='net'){ noise(0.22,320,0.7,1.5); noise(0.3,1900,0.6,0.3); tone(68,0.14,0.22); }   // swenet 2026-12-20 DW: 'a tennis ball hitting a net', a soft thwump and a rustle
  else if(kind==='balloon'){   /* pif 2026-12-22 DW: the blow-up can is "a balloon basically", a soft spongy sound: a deep padded whump that sags in pitch, a rubbery wobble, a puff of air, no click */
    const soft=(f0,f1,dur,g0,at)=>{ const o=AC.createOscillator(), g=AC.createGain(), s=now+(at||0); o.type='sine'; o.frequency.setValueAtTime(f0,s); o.frequency.exponentialRampToValueAtTime(f1,s+dur*0.7); g.gain.setValueAtTime(0.0001,s); g.gain.exponentialRampToValueAtTime(g0,s+0.018); g.gain.exponentialRampToValueAtTime(0.0001,s+dur); o.connect(g); g.connect(out); o.start(s); o.stop(s+dur+0.05); };
    const k=0.94+Math.random()*0.12; soft(165*k,78*k,0.34,0.62); soft(248*k,132*k,0.2,0.26); soft(96*k,118*k,0.26,0.2,0.13); soft(112*k,84*k,0.24,0.1,0.27); noise(0.3,240,0.6,1.3); noise(0.42,620,0.5,0.28); }
  else if(kind==='leaves'){ noise(0.45,3400,0.5,1.1); noise(0.3,1500,0.8,0.6); noise(0.08,600,1,0.8); }                                                                       // aub 2026-12-18: crashing through leaves and twigs
  else if(kind==='gong'){ noise(0.06,900,1,0.6); [[98,4.5,0.42],[147.6,3.8,0.3],[211,3.2,0.22],[296,2.6,0.16],[418,2.0,0.1],[99.3,4.5,0.3]].forEach(([f,d,g])=>tone(f,d,g)); }  // a big gong with a slow beat
  }catch(e){} }

/* DW's easter egg (2026-11-22, "don't forget"): DW himself, 5 ft 8, leaning his back on a flag pole at the top of the hill in left field */
function chBuildDW(){ const src=(PKD()||{}).dw, P=(CH.penPoles||[]).find(p=>p.k===11); if(!src||!P) return; const im=new Image(); im.onload=()=>{
    const t=new THREE.Texture(im); t.needsUpdate=true; t.colorSpace=THREE.SRGBColorSpace||t.colorSpace; const H=5.67, Wd=H*im.width/im.height;
    const geo=new THREE.PlaneGeometry(Wd,H); geo.translate(0,H/2,0);
    const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:0.5,side:THREE.DoubleSide,color:0xe6e6e6}));
    const grp=new THREE.Group(); grp.position.copy(W(P.X,P.Y,P.base-0.15)); grp.lookAt(W(0,0,P.base)); grp.rotation.x=0; scene.add(grp); grp.lookAt(W(0,0,P.base-0.15));
    m.position.set(-Wd/2-0.05,0,0.25); m.rotation.z=-0.1; grp.add(m); };
  im.src=src; }
/* ===== DW 2026-11-23: Sandy Springs Park Field #3 (Smoky Mountain Classic, Maryville TN), built from his photos =====
   315-330-355-335-315, 10 ft black chain-link fence with the yellow top, green distance signs with gold numbers, the Smoky logo between LF and LC,
   the Sandy Springs Park sign between RC and RF, the GUEST / INNING / HOME scoreboard in right center (live), four light poles, the tree line from his broadcast picture */
function sspTex(src){ return new Promise(ok=>{ if(!src){ ok(null); return; } const im=new Image(); im.onload=()=>{ const t=new THREE.Texture(im); t.needsUpdate=true; t.colorSpace=THREE.SRGBColorSpace||t.colorSpace; t.anisotropy=renderer.capabilities.getMaxAnisotropy(); ok(t); }; im.onerror=()=>ok(null); im.src=src; }); }
function sspCanvasTex(c){ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace||t.colorSpace; t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
function sspChainMat(){ if(window.__sspChain) return window.__sspChain;
  const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'); g.clearRect(0,0,256,256);
  const n=12, s=256/n;   /* one tile = 2 ft, 2 in diamonds */
  g.strokeStyle='rgba(20,22,21,1)'; g.lineWidth=3.2; g.lineCap='round';
  for(let k=-n;k<=2*n;k++){ g.beginPath(); g.moveTo(k*s,0); g.lineTo(k*s+256,256); g.stroke(); g.beginPath(); g.moveTo(k*s,256); g.lineTo(k*s+256,0); g.stroke(); }
  const t=sspCanvasTex(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(5,5);
  const m=new THREE.MeshLambertMaterial({map:t, transparent:true, depthWrite:false, side:THREE.DoubleSide, color:0x2a2d2b, emissive:0x050605});
  m.userData.panelFt=10; window.__sspChain=m; return m; }
function sspFencePosts(){ const mat=new THREE.MeshLambertMaterial({color:0x1b1d1c}), H=fenceH(0);
  for(let a=-45;a<=45.01;a+=1.6){ const r=fenceR(a)+0.15, th=a*Math.PI/180, m=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.13,H,8),mat); m.position.copy(W(r*Math.sin(th),r*Math.cos(th),H/2)); scene.add(m); } }
/* the distance signs: dark green, gold numbers and a thin gold rim, wired to the fence near the top (his 315 picture) */
function sspSignCanvas(txt){ const c=document.createElement('canvas'); c.width=512; c.height=352; const g=c.getContext('2d');
  g.fillStyle='#1d4a2d'; g.fillRect(0,0,512,352); g.strokeStyle='#d8b65a'; g.lineWidth=10; g.strokeRect(14,14,484,324);
  g.fillStyle='#e8c766'; g.font='bold 236px Arial, Helvetica, sans-serif'; g.textAlign='center'; g.textBaseline='alphabetic';
  const mt=g.measureText(txt), asc=mt.actualBoundingBoxAscent||170, dsc=mt.actualBoundingBoxDescent||0; g.save(); g.translate(256,176); g.scale(0.92,1); g.fillText(txt,0,(asc-dsc)/2); g.restore();
  for(const [x,y] of [[30,30],[482,30],[30,322],[482,322]]){ g.fillStyle='#9a9c98'; g.beginPath(); g.arc(x,y,6,0,7); g.fill(); }
  return c; }
function sspFlat(tex,a,w,h,base,inset){ const r=fenceR(a)-(inset||0.35), th=a*Math.PI/180, m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshLambertMaterial({map:tex, transparent:true, alphaTest:0.05, side:THREE.DoubleSide, emissive:0x1a1a1a, emissiveMap:tex}));
  m.position.copy(W(r*Math.sin(th),r*Math.cos(th),base+h/2)); m.lookAt(W(0,0,base+h/2)); m.renderOrder=2; scene.add(m); return m; }
function sspSigns(){ for(const [a,d] of [[-43,PARK.LF],[-22.5,PARK.LC],[0,PARK.CF],[22.5,PARK.RC],[43,PARK.RF]]) sspFlat(sspCanvasTex(sspSignCanvas(String(d))),a,6.0,4.1,fenceH(a)-8.0); }
/* fence banners: the Smoky Mountain Classic logo on black vinyl (LF-LC), the Sandy Springs Park sign (RC-RF) */
async function sspBanners(){ const P=PKD();
  const lg=await new Promise(ok=>{ if(!P.smoky){ ok(null); return; } const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>ok(null); i.src=P.smoky; });
  if(lg){ const c=document.createElement('canvas'); c.width=1500; c.height=1080; const g=c.getContext('2d'); g.fillStyle='#0d1522'; g.fillRect(0,0,1500,1080);
    g.strokeStyle='#29507f'; g.lineWidth=14; g.strokeRect(10,10,1480,1060); const s=Math.min(1380/lg.width,980/lg.height); g.drawImage(lg,(1500-lg.width*s)/2,(1080-lg.height*s)/2,lg.width*s,lg.height*s);
    for(let k=0;k<6;k++) for(const y of [26,1054]){ g.fillStyle='#b8bcc2'; g.beginPath(); g.arc(30+k*288,y,8,0,7); g.fill(); }
    sspFlat(sspCanvasTex(c),-33.5,12.5,9.0,0.5); }
  const sg=await sspTex(P.sign); if(sg) sspFlat(sg,33.5,14.1,8.0,1.0); }
/* the scoreboard: GUEST / INNING / HOME and BALL / STRIKE / OUT in red lights, the Sandy Springs Park panel under it, on two steel posts */
const SSB_SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcfgd'};
function sspSeg(g,ch,x,y,h,on){ const w=h*0.55, t=h*0.12, segs=SSB_SEG[ch]||'';
  const S={a:[x+t,y,w-2*t,t],d:[x+t,y+h-t,w-2*t,t],g:[x+t,y+h/2-t/2,w-2*t,t],f:[x,y+t,t,h/2-t*1.2],b:[x+w-t,y+t,t,h/2-t*1.2],e:[x,y+h/2+t*0.2,t,h/2-t*1.2],c:[x+w-t,y+h/2+t*0.2,t,h/2-t*1.2]};
  for(const k of 'abcdefg'){ const lit=on&&segs.includes(k); g.fillStyle=lit?'#ff2a14':'#2a0805'; g.shadowColor=lit?'rgba(255,40,20,0.9)':'transparent'; g.shadowBlur=lit?h*0.12:0; const r=S[k]; g.fillRect(r[0],r[1],r[2],r[3]); } g.shadowBlur=0; }
function sspNum(g,v,cx,y,h,digits){ const s=v==null?'':String(v), w=h*0.55, gap=h*0.18, tot=digits*w+(digits-1)*gap; let x=cx-tot/2;
  for(let i=0;i<digits;i++){ const ch=s.length>=digits-i? s[s.length-(digits-i)] : null; sspSeg(g,ch,x,y,h,ch!=null); x+=w+gap; } }
function sspBoardDraw(d){ const B=window.__SSB; if(!B) return; const g=B.g, Wd=1024, Hd=460;
  g.fillStyle='#0c0c0d'; g.fillRect(0,0,Wd,Hd); g.strokeStyle='#d9d9d6'; g.lineWidth=8; g.strokeRect(6,6,Wd-12,Hd-12);
  g.fillStyle='#f2f2ee'; g.font='italic bold 46px Arial, Helvetica, sans-serif'; g.textAlign='center'; g.textBaseline='middle';
  g.fillText('GUEST',190,52); g.fillText('INNING',512,52); g.fillText('HOME',834,52); g.fillText('BALL',150,330); g.fillText('STRIKE',500,330); g.fillText('OUT',820,330);
  g.font='bold 34px Arial, Helvetica, sans-serif'; g.fillText('H',418,165); g.fillText('E',606,165);
  const ls=(d&&d.ls)||[], sc=i=>ls[i]?(ls[i].r|0):0, inn=Math.max(1,...ls.map(t=>(t.inn||[]).filter(v=>v!=null).length));
  sspNum(g,d?sc(0):null,190,92,150,2); sspNum(g,d?inn:null,512,92,150,2); sspNum(g,d?sc(1):null,834,92,150,2);
  sspNum(g,d?(d.b|0):null,265,285,92,1); sspNum(g,d?(d.s|0):null,655,285,92,1); sspNum(g,d?(d.o|0):null,915,285,92,1);
  B.tex.needsUpdate=true; }
function sspScoreboard(){ const a=17.8, R=fenceR(a)+32, th=a*Math.PI/180, grp=new THREE.Group(); grp.position.copy(W(R*Math.sin(th),R*Math.cos(th),0)); grp.lookAt(W(0,0,0));
  const c=document.createElement('canvas'); c.width=1024; c.height=460; const tex=sspCanvasTex(c); window.__SSB={c,g:c.getContext('2d'),tex}; sspBoardDraw(window.__LBD||null);
  const BW=18, BH=BW*460/1024, base=19;   /* DW 2026-11-23: above the 14 ft fence */
  const face=new THREE.Mesh(new THREE.PlaneGeometry(BW,BH), new THREE.MeshBasicMaterial({map:tex, fog:false})); face.position.set(0,base+BH/2,0.05); grp.add(face);
  const box=new THREE.Mesh(new THREE.BoxGeometry(BW+0.6,BH+0.6,1.4), new THREE.MeshLambertMaterial({color:0x151516})); box.position.set(0,base+BH/2,-0.7); grp.add(box);
  const pc=document.createElement('canvas'); pc.width=1024; pc.height=128; const q=pc.getContext('2d'); q.fillStyle='#f4f5f1'; q.fillRect(0,0,1024,128); q.strokeStyle='#1f6a37'; q.lineWidth=6; q.strokeRect(6,6,1012,116);
  q.fillStyle='#1f6a37'; q.font='bold 74px Georgia, "Times New Roman", serif'; q.textAlign='center'; q.textBaseline='middle'; q.fillText('Sandy Springs Park',512,68);
  for(const x of [70,954]){ q.save(); q.translate(x,64); for(const [r,s] of [[-0.6,1],[0.6,1]]){ q.save(); q.rotate(r); q.beginPath(); q.ellipse(0,-14*s,13,26,0,0,7); q.fill(); q.restore(); } q.restore(); }
  const pt=sspCanvasTex(pc), ph=BW*128/1024*0.9; const pn=new THREE.Mesh(new THREE.PlaneGeometry(BW,ph), new THREE.MeshLambertMaterial({map:pt, emissive:0x2a2a2a, emissiveMap:pt})); pn.position.set(0,base-ph/2-0.6,0.05); grp.add(pn);
  const steel=new THREE.MeshLambertMaterial({color:0x3a3d40}); for(const x of [-BW*0.32,BW*0.32]){ const p=new THREE.Mesh(new THREE.BoxGeometry(0.7,base+BH-1,0.7),steel); p.position.set(x,(base+BH-1)/2,-1.2); grp.add(p); }
  scene.add(grp); }
/* light poles: four tall poles behind the fence where his broadcast picture shows them, plus one off each foul line */
function sspLightPole(a,R,H,glowTex){ const th=a*Math.PI/180, grp=new THREE.Group(); grp.position.copy(W(R*Math.sin(th),R*Math.cos(th),0));
  const galv=new THREE.MeshLambertMaterial({color:0x8d9296, emissive:0x15171a}), dark=new THREE.MeshLambertMaterial({color:0x34383c});
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.95,H,14),galv); pole.position.y=H/2; grp.add(pole);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(11,0.5,0.5),galv); arm.position.set(0,H-1.5,0.4); grp.add(arm);
  const arm2=arm.clone(); arm2.position.y=H+1.6; grp.add(arm2);
  const lens=new THREE.MeshBasicMaterial({color:0xfffcf2, fog:false}), hot=new THREE.SpriteMaterial({map:glowTex,color:0xf4f8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0.85});
  for(const yy of [H-0.6,H+2.5]) for(let k=0;k<4;k++){ const f=new THREE.Group(); f.position.set(-4.2+k*2.8,yy,1.1); f.rotation.x=0.5;
    const hs=new THREE.Mesh(new THREE.BoxGeometry(2.0,1.4,0.9),dark); f.add(hs); const l=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.1),lens); l.position.z=0.47; f.add(l);
    const s=new THREE.Sprite(hot); s.scale.set(7,7,1); s.position.z=0.9; f.add(s); grp.add(f); }
  const big=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xeaf2ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0.4})); big.position.set(0,H+1,4); big.scale.set(60,48,1); grp.add(big); { const [lx,ly]=f65P(a,R-1.1); lampAdd(lx,ly,H-1.6,H+3.5,10.6,2,'a light pole',big); }
  scene.add(grp); grp.lookAt(W(0,0,0)); grp.rotation.x=0; grp.rotation.z=0; return grp; }
/* the tree line: his day broadcast picture, sky cut away, graded for night; 70 ft behind the fence and carried past both poles */
const SSP_TREEGAP=[[-70,15],[-20,15],[-6,60],[3,70],[9,150],[34,150],[40,70],[47,30],[70,30]];   /* DW 2026-11-23: angle (deg), feet behind the fence */
function sspTreeGap(a){ const G=SSP_TREEGAP; if(a<=G[0][0]) return G[0][1]; for(let i=1;i<G.length;i++) if(a<=G[i][0]){ const [a0,g0]=G[i-1],[a1,g1]=G[i], t=(a-a0)/(a1-a0), u=t*t*(3-2*t); return g0+(g1-g0)*u; } return G[G.length-1][1]; }
async function sspTrees(){ const P=PKD(), J=P.treesJ, tex=await sspTex(P.trees); if(!tex||!J) return;
  const N=260, pos=[], uv=[], idx=[], LX=J.LX, RX=J.RX;
  for(let k=0;k<=N;k++){ const x=J.W*k/N, a=-45+(x-LX)*90/(RX-LX), ac=Math.max(-45,Math.min(45,a)), Rf=fenceR(ac)+(Math.abs(a)>45?(Math.abs(a)-45)*2:0), Rt=Rf+sspTreeGap(a), s=Rt/Rf, th=a*Math.PI/180, X=Rt*Math.sin(th), Y=Rt*Math.cos(th), u=x/J.W;
    const hTop=(fenceH(ac)+J.top*J.pxft)*s, hF=fenceH(ac)*s;
    for(const [h,py] of [[hTop,0],[hF,J.top-6],[0,J.top-5]]){ pos.push(X,h,-Y); uv.push(u,1-py/J.H); }   /* DW 2026-11-23: no photo fence behind ours */
    if(k<N){ const b=k*3; idx.push(b,b+3,b+1, b+1,b+3,b+4, b+1,b+4,b+2, b+2,b+4,b+5); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:0.4,side:THREE.DoubleSide,fog:false})); m.renderOrder=-1; scene.add(m); }
async function sspBuild(){ try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x0b140c); }catch(e){}
  await sspTrees(); sspFencePosts(); sspSigns(); await sspBanners(); sspScoreboard();
  const glow=makeGlow(); for(const a of [-34.4,-15.8,16.0,33.1]) sspLightPole(a,fenceR(a)+(a<0?8:38),78,glow);   /* DW 2026-11-23: LF/LC poles right behind the fence */
  for(const s of [-1,1]) sspLightPole(s*58,215,72,glow); }
/* the Real versions: our distance numbers painted on the picture's fence as the park's green signs with gold numbers */
function sspPaintSign(g,X,Y,h,txt){ const c=sspSignCanvas(txt), hh=Math.max(8,h*0.62), ww=hh*512/352; g.drawImage(c,Math.round(X-ww/2),Math.round(Y-hh/2),Math.round(ww),Math.round(hh)); }

/* ===== Sandy Springs round 2 (DW 2026-11-23 evening) =====
   "The dirt and grass look blurry. Make a smoky field with the actual dirt in the picture and real grass from one of the pictures."
   The field picture only says WHERE dirt and grass are (5 px per ft). The colour now comes from his own photos, repeated at true size:
   dirt cut from the broadcast shot behind home, grass from the left-field corner shot. Sharp at every distance (the GPU picks the detail level). */
function sspTile(src){ const t=new THREE.Texture(); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace||t.colorSpace; t.anisotropy=renderer.capabilities.getMaxAnisotropy(); t.userData.ok=0;
  if(src){ const im=new Image(); im.onload=()=>{ t.image=im; t.needsUpdate=true; t.userData.ok=1; if(t.userData.u) t.userData.u.value=1; }; im.src=src; } return t; }
/* sspmask 2026-12-21 (DW: on his iPhone the Sandy Springs infield dirt showed patches of grass; computers were fine). The shader used to decide
   dirt vs grass for every screen pixel from the field picture's colour, read blurred with a mip-level bias. iPhone graphics chips do that
   blurred read differently, so speckled dirt fell under the cut-off and turned to grass. Now the same sums run ONCE here on the CPU at
   about 2.5 px per ft (R = dirt amount, G = warning track), smoothed, and the shader only looks the answer up: the same on every device. */
function sspMask(src){ const t=new THREE.Texture(); t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; t.userData.ok={value:0}; if(!src) return t;
  const im=new Image(); im.onload=()=>{ try{ const W=750, H=Math.max(1,Math.round(W*im.height/im.width)), c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d',{willReadFrequently:true});
      g.imageSmoothingQuality='high'; g.filter='blur(1.5px)'; g.drawImage(im,0,0,W,H); g.filter='none'; const D=g.getImageData(0,0,W,H), d=D.data, L=new Float32Array(256); for(let i=0;i<256;i++) L[i]=Math.pow(i/255,2.2);
      const Gc=[108,140,86].map(v=>Math.pow(v/255,2.2)), Dc=[166,124,96].map(v=>Math.pow(v/255,2.2)), V=[Dc[0]-Gc[0],Dc[1]-Gc[1],Dc[2]-Gc[2]], VV=V[0]*V[0]+V[1]*V[1]+V[2]*V[2], dd=Dc[0]-Dc[1];
      const ss=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); };
      for(let i=0;i<d.length;i+=4){ const r=L[d[i]], gg=L[d[i+1]], b=L[d[i+2]], tt=((r-Gc[0])*V[0]+(gg-Gc[1])*V[1]+(b-Gc[2])*V[2])/VV;
        d[i]=Math.round(255*ss(0.18,0.45,tt)); d[i+1]=Math.round(255*ss(0.05,0.12,(r-gg)-dd)); d[i+2]=0; d[i+3]=255; }
      g.putImageData(D,0,0); t.image=c; t.needsUpdate=true; t.userData.ok.value=1; }catch(e){ console.error('ssp mask',e); } };
  im.src=src; return t; }
function sspGroundReal(mat){ const P=PKD(); if(!P || !P.dirtT || !P.grassT || !mat.onBeforeCompile) return;
  const tD=sspTile(P.dirtT), tG=sspTile(P.grassT), uOn={value:0}, tM=sspMask(P.field); tD.userData.u=uOn; tG.userData.u=uOn; const ob=mat.onBeforeCompile;
  mat.onBeforeCompile=function(sh,r){ ob.call(this,sh,r); /* ssp-real-ground */ sh.uniforms.tSD={value:tD}; sh.uniforms.tSG={value:tG}; sh.uniforms.tSM={value:tM}; sh.uniforms.uSOn=uOn; sh.uniforms.uSM=tM.userData.ok;
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tSD; uniform sampler2D tSG; uniform sampler2D tSM; uniform float uSOn; uniform float uSM;')
     .replace('#include <map_fragment>',`#include <map_fragment>
      if(uSOn>0.5 && uSM>0.5){ vec2 sp=vec2(vWP.x,-vWP.z); vec3 c0=texture2D(map,vMapUv,1.6).rgb;   /* a softened read: the field picture has speckle baked in */
        vec3 Gc=pow(vec3(108.,140.,86.)/255.,vec3(2.2)), Dc=pow(vec3(166.,124.,96.)/255.,vec3(2.2)), V=Dc-Gc;
        float t=dot(c0-Gc,V)/dot(V,V); vec4 mk=texture2D(tSM,vMapUv); float ts=mk.r;   /* sspmask 2026-12-21: dirt or grass now comes from a mask worked out once on the CPU (sspMask), not guessed per pixel on the graphics chip */
        vec3 ex=mix(Gc,Dc,clamp(t,0.0,1.0)); float rat=clamp(dot(c0,vec3(0.3,0.59,0.11))/max(0.002,dot(ex,vec3(0.3,0.59,0.11))),0.82,1.2);
        float w=smoothstep(0.38,0.62,texture2D(tBig,sp/41.0).r); mat2 R=mat2(0.8,-0.6,0.6,0.8);
        vec3 d=mix(texture2D(tSD,sp/4.0).rgb, texture2D(tSD,R*sp/4.6+0.31).rgb, w);
        vec3 g=mix(texture2D(tSG,sp/4.5).rgb, texture2D(tSG,R*sp/5.2+0.57).rgb, w);
        float trk=mk.g;   /* the warning track is redder: keep its colour */
        diffuseColor.rgb=mix(mix(g,d,ts)*rat, d*c0/Dc, trk); }`); };
  mat.needsUpdate=true; }

/* the bases are 80 ft here; the ground picture was drawn from the aerial at 80 ft, so it is not stretched again (baseWarp) */

/* ===== the tennis courts past the right-centre fence (DW: "If the ball lands in the tennis court have it make a sound like a hard ball hitting pavement")
   Corners placed from DW's measured pins on the aerial (338, 376, 390, 430 ft). Four courts, 2 x 2, inside a 10 ft chain-link fence. */
const SSP_COURT=[[24,413],[90,469],[267,374],[196,265]];
function sspInCourt(x,y){ let c=false; const P=SSP_COURT; for(let i=0,j=P.length-1;i<P.length;j=i++){ const [xi,yi]=P[i],[xj,yj]=P[j]; if((yi>y)!==(yj>y) && x<(xj-xi)*(y-yi)/(yj-yi)+xi) c=!c; } return c; }
function sspCourts(){ const [A,B,C,D]=SSP_COURT, L=Math.hypot(D[0]-A[0],D[1]-A[1]), Wd=Math.hypot(B[0]-A[0],B[1]-A[1]), PX=8;
  const cv=document.createElement('canvas'); cv.width=Math.round(L*PX); cv.height=Math.round(Wd*PX); const g=cv.getContext('2d');
  g.fillStyle='#3f6a55'; g.fillRect(0,0,cv.width,cv.height);
  const ct=(cx,cy)=>{ const w=78*PX, h=36*PX, x=cx-w/2, y=cy-h/2; g.fillStyle='#2f5f7c'; g.fillRect(x,y,w,h); g.strokeStyle='#f2f2ec'; g.lineWidth=2*PX/12*1.0;
    g.strokeRect(x,y,w,h); const s=4.5*PX; g.beginPath(); g.moveTo(x,y+s); g.lineTo(x+w,y+s); g.moveTo(x,y+h-s); g.lineTo(x+w,y+h-s);
    g.moveTo(cx-21*PX,y+s); g.lineTo(cx-21*PX,y+h-s); g.moveTo(cx+21*PX,y+s); g.lineTo(cx+21*PX,y+h-s); g.moveTo(cx-21*PX,cy); g.lineTo(cx+21*PX,cy); g.stroke();
    g.strokeStyle='#e9e9e2'; g.lineWidth=0.25*PX; g.beginPath(); g.moveTo(cx,y-3*PX); g.lineTo(cx,y+h+3*PX); g.stroke(); };   /* net */
  for(const fx of [0.25,0.75]) for(const fy of [0.27,0.73]) ct(cv.width*fx, cv.height*fy);
  const tex=new THREE.CanvasTexture(cv); tex.colorSpace=THREE.SRGBColorSpace||tex.colorSpace; tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const pos=[], P=[A,D,C,B], uv=[[0,1],[1,1],[1,0],[0,0]]; for(const p of P) pos.push(p[0],0.03,-p[1]);
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2)); geo.setIndex([0,1,2, 0,2,3]);
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,color:0x9aa3a0,side:THREE.DoubleSide})); m.renderOrder=-2; scene.add(m);   /* a bit darker: at night it sits outside the field lights */
  try{ const fm=sspChainMat(); scene.add(ribbonUV([A,B,C,D,A],0,10,fm,fm.userData.panelFt||10)); }catch(e){} }
/* a hard ball on pavement: a sharp crack, a short ring, almost no thud. Louder for a harder hit */
function sspPaveSound(v){ const a=fAudio(); if(!a) return; try{ const t0=a.currentTime, k=Math.max(0.12,Math.min(1,v/55));
  const n=Math.floor(a.sampleRate*0.08), b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(a.sampleRate*0.009));
  const s=a.createBufferSource(); s.buffer=b; const bp=a.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=2600; bp.Q.value=0.9; const gn=a.createGain(); gn.gain.value=0.9*k;
  s.connect(bp); bp.connect(gn); gn.connect(a.destination); s.start(t0);
  const o=a.createOscillator(), og=a.createGain(); o.type='triangle'; o.frequency.setValueAtTime(1350,t0); o.frequency.exponentialRampToValueAtTime(820,t0+0.06);
  og.gain.setValueAtTime(0.0001,t0); og.gain.exponentialRampToValueAtTime(0.32*k,t0+0.002); og.gain.exponentialRampToValueAtTime(0.0001,t0+0.07); o.connect(og); og.connect(a.destination); o.start(t0); o.stop(t0+0.09);
  const o2=a.createOscillator(), g2=a.createGain(); o2.type='sine'; o2.frequency.value=210; g2.gain.setValueAtTime(0.0001,t0); g2.gain.exponentialRampToValueAtTime(0.12*k,t0+0.003); g2.gain.exponentialRampToValueAtTime(0.0001,t0+0.05); o2.connect(g2); g2.connect(a.destination); o2.start(t0); o2.stop(t0+0.06); }catch(e){} }
/* a ball that comes down on the courts bounces high off the hard court (keeps far more of its speed than on grass), rolls, and stops at the court fence */
function sspCourtBounce(fl){ if(!fl || fl.foul || !fl.samples || fl.samples.length<3) return; const S=fl.samples; let j=-1;
  for(let i=1;i<S.length;i++){ const s=S[i], r=Math.hypot(s.x,s.y), a=Math.atan2(s.x,s.y)*57.29578; if(Math.abs(a)>45 || r<fenceR(a)+1) continue; if(s.h<=0.6 && s.h<=S[i-1].h){ if(sspInCourt(s.x,s.y)) j=i; break; } }
  if(j<1) return; const A0=S[j-1], B0=S[j], dt0=Math.max(0.005,B0.t-A0.t); let vx=(B0.x-A0.x)/dt0, vy=(B0.y-A0.y)/dt0, vz=(B0.h-A0.h)/dt0;
  const H0=Math.max(0,B0.h); let x=B0.x, y=B0.y, t=B0.t, h=H0; const keep=S.slice(0,j).concat([{x,y,h:H0,t}]), hits=[{t,v:Math.abs(vz)}], dt=0.02; let stop=false;
  const step=()=>{ const nx=x+vx*dt, ny=y+vy*dt; if(!sspInCourt(nx,ny)){ vx*=-0.15; vy*=-0.15; stop=true; return; } x=nx; y=ny; };   /* the court fence takes the speed off */
  for(let b=0;b<9;b++){ vz=-vz*0.6; vx*=0.86; vy*=0.86; if(Math.abs(vz)<4) break;
    for(let k=0;k<200;k++){ t+=dt; vz-=32.2*dt; step(); h+=vz*dt; if(h<=H0){ h=H0; keep.push({x,y,h,t}); hits.push({t,v:Math.abs(vz)}); break; } keep.push({x,y,h,t}); } }
  let sp=Math.hypot(vx,vy); const ux=sp?vx/sp:0, uy=sp?vy/sp:0;
  for(let k=0;k<600 && sp>0.3;k++){ sp-=3.2*dt; if(sp<=0) break; vx=ux*sp; vy=uy*sp; step(); t+=dt; keep.push({x,y,h:H0,t}); if(stop) break; }
  window.__sspCourt={n:hits.length,x:Math.round(x),y:Math.round(y),v:hits.map(h=>Math.round(h.v))};
  fl.samples=keep; fl.courtRest=true; if(fl.landed) fl.landed=Object.assign({},fl.landed,{t:keep[keep.length-1].t});
  const st=fl.start||performance.now(); for(const hh of hits) setTimeout(()=>{ if(flight===fl) sspPaveSound(hh.v); }, Math.max(0, st+hh.t*1000-performance.now())); }

/* ssp4: sharp dirt grain from his close-up photo laid over the broadcast picture's dirt (DW 2026-11-23: blurry) */
function sspPhotoGrain(mat){ const P=PKD(); if(!P || !P.dirtT) return mat; const tD=sspTile(P.dirtT), uOn={value:0}; tD.userData.u=uOn; const ob=mat.onBeforeCompile;
  mat.onBeforeCompile=function(sh,r){ if(ob) ob.call(this,sh,r); /* ssp4-grain */ sh.uniforms.tSD2={value:tD}; sh.uniforms.uSOn2=uOn;
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tSD2; uniform float uSOn2;')
     .replace('#include <map_fragment>',`#include <map_fragment>
      if(uSOn2>0.5){ vec2 sp=vec2(vWP.x,-vWP.z); vec3 Dc=pow(vec3(166.,124.,96.)/255.,vec3(2.2)); vec3 lw=vec3(0.3,0.59,0.11);
        float w=smoothstep(0.38,0.62,texture2D(tBig,sp/41.0).r); mat2 R=mat2(0.8,-0.6,0.6,0.8);
        vec3 g=mix(texture2D(tSD2,sp/4.0).rgb, texture2D(tSD2,R*sp/4.6+0.31).rgb, w);
        float ratio=dot(g,lw)/dot(Dc,lw), pl=dot(diffuseColor.rgb,lw)/dot(Dc,lw);
        diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.0,ratio,0.9), g*pl, 0.35); }`); };
  mat.needsUpdate=true; return mat; }


/* ===== Lasorda Legacy Park (Transformed), DW 2026-11-25: his picture's trees, buildings and scoreboard behind our fence, graded for night ===== */
async function llpTrees(){ const P=PKD(), J=P.treesJ, tex=await sspTex(P.trees); if(!tex||!J) return;
  const N=260, pos=[], uv=[], idx=[], LX=J.LX, RX=J.RX, GAP=45;
  for(let k=0;k<=N;k++){ const x=J.W*k/N, a=-45+(x-LX)*90/(RX-LX), ac=Math.max(-45,Math.min(45,a)), Rf=fenceR(ac)+(Math.abs(a)>45?(Math.abs(a)-45)*2:0), Rt=Rf+GAP, s=Rt/Rf, th=a*Math.PI/180, X=Rt*Math.sin(th), Y=Rt*Math.cos(th), u=x/J.W;
    const hTop=(fenceH(ac)+J.top*J.pxft)*s, hF=fenceH(ac)*s;
    for(const [h,py] of [[hTop,0],[hF,J.top-1],[0,J.top+6]]){ pos.push(X,h,-Y); uv.push(u,1-py/J.H); }
    if(k<N){ const b=k*3; idx.push(b,b+3,b+1, b+1,b+3,b+4, b+1,b+4,b+2, b+2,b+4,b+5); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:0.4,side:THREE.DoubleSide,fog:false})); m.renderOrder=-1; scene.add(m); }
async function llpBuild(){ try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x0b100c); }catch(e){}
  await llpTrees();
  const glow=makeGlow(); for(const a of [-31.6,-15.9,20.2,36.4]) sspLightPole(a,fenceR(a)+25,70,glow); }   /* the 4 poles in his picture */

async function champBuild(){ window.__chCleared=chCleared; window.__chCFSpan=[chA(1075),chA(2510)];   /* chbonus5 2026-12-18 (DW): the center field wall = under the scoreboard, batter's eye and video board */ window.__CH_LAND=CH_LAND; window.__chHit=chHit; window.__chHitSound=chHitSound; window.__chGround=chGround; await chFonts(); chBuildSky(); chBuildSkyBand();
  try{ const G=window.__outerGround; if(G){ G.geometry.dispose(); G.geometry=new THREE.CircleGeometry(720,128); } }catch(e){}   /* DW 2026-11-23: the ground stops, the sky shows behind the wall */
  await chAdsReady(); chBuildWall(); chBuildHill(); chBuildHelmers(); chBuildBleachers(); chBuildTrees(); chBuildFarLights(); chFieldHi(); chBuildDW(); chBuildPop();
  chWallSign(-35,-25.5,2.2,6.0); chWallSign(26.5,35.5,2.6,7.0); }

/* ==== fen65 2026-12-18 (DW): Fenway 1965 built in 3D from his 1960s night picture ====
   Left: the 37 ft green wood wall (manual scoreboard), Lansdowne Street buildings, lattice light towers, round gas sign, Cities Service sign.
   Center: 17 ft wall with two bullpen doors, the dark empty seats, the bleachers, the clock, the Buck Printing Co neon sign.
   Right: low wall, the covered right field grandstand. Foul grandstands down both lines.
   Ball rules (DW): every green wall is wood (thud); a ball into the crowd disappears; it can leave the park over the wall in left
   and over the top of the bleachers / grandstand roof. Our own waving flag on the pole at the end of the big wall. */
const F65={ a0:-7.9, aRoof:33, roofB:45, roofT:4, slope:0.33 };   /* DW 2026-12-18: lower, gentler stands like his pictures */
F65.dep=a=>a<24?85:a<32?85+(a-24)*15/8:100;                 // how deep the stands go behind the wall (ft)
F65.hF=a=>a<=11.1?Math.max(5,fenceH(Math.min(45,a)))+2:a>=17?7:19-12*(a-11.1)/5.9;   /* DW 2026-12-18: the stands step down smoothly where the 17 ft wall ends */              // front rail of the stands, a little above the wall
F65.sH=(a,d)=>F65.hF(a)+F65.slope*d;                          // seat surface height d ft behind the wall
F65.back=a=>F65.sH(a,F65.dep(a))+6;                           // top of the back wall
F65.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
F65.roofD0=a=>F65.dep(a)*0.42;                                 // the roof covers the back part of the grandstand
F65.foul={ slope:0.5, dep:105, roofB:56 };
/* hittable things behind the walls (DW 2026-12-18 "Is all that stuff hitable?"): boxes standing square to home plate */
F65.obs=[];
function f65Ob(x,y,h0,h1,w,d,sound,name,o){ F65.obs.push(Object.assign({x,y,h0,h1,w,d,sound,name},o||{})); }
function f65ObHit(ob,x,y,h){ const rx=x-ob.x, ry=y-ob.y, far=(ob.w+ob.d)/2+0.5; if(h>ob.h1+0.16 || h<ob.h0-0.16 || rx*rx+ry*ry>far*far) return false;   /* quickob 2026-12-23: a ball nowhere near it is ruled out first (same answers, far less math at contact on fields with many poles, palms and trees) */
  const L=Math.hypot(ob.x,ob.y)||1, ux=ob.x/L, uy=ob.y/L, dr=rx*ux+ry*uy, dt=rx*uy-ry*ux, B=0.16;
  if(ob.cyl) return Math.hypot(rx,ry)<=ob.w/2+B && h>=ob.h0-B && h<=ob.h1+B;
  return Math.abs(dt)<=ob.w/2+B && Math.abs(dr)<=ob.d/2+B && h>=ob.h0-B && h<=ob.h1+B; }
function f65P(a,r){ const t=a*Math.PI/180; return [r*Math.sin(t), r*Math.cos(t)]; }
function f65Wood(){ if(R_.f65w) return R_.f65w; const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(65);
  g.fillStyle='#3b6a55'; g.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=32){ const v=(r()-0.5)*14; g.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/100})`; g.fillRect(x,0,32,512);   // board to board shade
    g.fillStyle='rgba(10,25,18,.55)'; g.fillRect(x,0,2,512); g.fillStyle='rgba(255,255,255,.05)'; g.fillRect(x+2,0,1,512); }
  for(let k=0;k<5000;k++){ const v=(r()-0.5); g.fillStyle=`rgba(${v>0?220:0},${v>0?235:0},${v>0?225:0},${Math.abs(v)*0.12})`; g.fillRect(r()*512,r()*512,1+r()*2,4+r()*18); }   // grain
  for(let k=0;k<26;k++){ const x=r()*512, y=120+r()*380, R=4+r()*9; const gr=g.createRadialGradient(x,y,0,x,y,R); gr.addColorStop(0,'rgba(235,235,215,.22)'); gr.addColorStop(1,'rgba(235,235,215,0)'); g.fillStyle=gr; g.fillRect(x-R,y-R,2*R,2*R); }   // ball marks
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide, emissive:0x08160f}); m.userData.panelFt=16; return R_.f65w=m; }
/* crowd: 1960s night crowd, mostly white shirts, rows of seats */
function f65CrowdTex(empty,seed){   /* DW 2026-12-18: real-size people (16 px per ft), rows on concrete steps, an aisle in every 64 ft */
  const c=rCanvas(1024,512), g=c.getContext('2d'), r=mulberry(seed||7), rows=12, rh=512/rows, AW=40;
  g.fillStyle=empty?'#1b3328':'#232a26'; g.fillRect(0,0,1024,512);
  for(let j=0;j<rows;j++){ const y0=j*rh;
    g.fillStyle=empty?'#2b4a3c':'#5d625c'; g.fillRect(0,y0+rh*0.8,1024,rh*0.2);                        // concrete step
    g.fillStyle=empty?'#21402f':'#2a4a3b'; g.fillRect(AW,y0+rh*0.42,1024-AW,rh*0.36);                     // green seat backs
    if(empty){ for(let x=AW;x<1024;x+=27){ g.fillStyle='#2f5a46'; g.fillRect(x+2,y0+rh*0.34,22,rh*0.44); g.fillStyle='#173024'; g.fillRect(x+2,y0+rh*0.74,22,3); } continue; }
    for(let x=AW+2+r()*4;x<1024-14;){ const w=21+r()*8; if(r()<0.1){ x+=w; continue; }
      const q=r(), sh=q<0.5?[236,234,226]:q<0.62?[176,198,226]:q<0.7?[222,206,156]:q<0.78?[62,66,74]:q<0.84?[196,72,62]:q<0.9?[112,146,96]:q<0.95?[150,120,90]:[242,216,118];
      const k=0.8+r()*0.25, cx=x+w/2, top=y0+rh*0.36+r()*4;
      g.fillStyle=`rgb(${Math.min(255,sh[0]*k)|0},${Math.min(255,sh[1]*k)|0},${Math.min(255,sh[2]*k)|0})`; g.beginPath(); g.moveTo(x+1,y0+rh*0.82); g.lineTo(x+2,top+5); g.quadraticCurveTo(cx,top-3,x+w-2,top+5); g.lineTo(x+w-1,y0+rh*0.82); g.fill();   // shoulders and shirt
      g.fillStyle='rgba(0,0,0,.18)'; g.fillRect(x+1,y0+rh*0.7,w-2,rh*0.12);
      const sk=r(), hat=r()<0.22; g.fillStyle=sk<0.12?'#5a3a28':sk<0.2?'#8a5e40':`rgb(${214+r()*25|0},${160+r()*30|0},${128+r()*25|0})`; g.beginPath(); g.ellipse(cx,top-4,6.5,7.5,0,0,Math.PI*2); g.fill();   // head
      g.fillStyle=hat?(r()<0.5?'#2b2b30':'#c8c2b2'):(r()<0.6?'#2a211b':'#6b5036'); if(hat){ g.fillRect(cx-8,top-10,16,3); g.fillRect(cx-6,top-15,12,6); } else { g.beginPath(); g.ellipse(cx,top-8,6.5,4,0,Math.PI,0); g.fill(); }
      x+=w+r()*3; } }
  g.fillStyle='#6a706a'; g.fillRect(0,0,AW,512); g.fillStyle='#4d524d'; for(let y=0;y<512;y+=rh/2) g.fillRect(0,y,AW,3); g.fillStyle='#2c4a3c'; g.fillRect(AW-3,0,3,512); g.fillRect(0,0,3,512);   // aisle stairs + rails
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
/* a sloped seating bank over angles a0..a1 (fair, behind the wall) */
function f65Bank(a0,a1,mat,N,dA,dB){ const pos=[], uv=[], idx=[], M=6; let s=0, prev=null;
  for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, R=F65.R(a), dep=F65.dep(a), [x,y]=f65P(a,R+1); if(prev) s+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y];
    const d0=dA?dA(a):1, d1=dB?dB(a):dep; for(let j=0;j<=M;j++){ const d=d0+(d1-d0)*j/M, [px,py]=f65P(a,R+d); pos.push(...W(px,py,F65.sH(a,d)).toArray()); uv.push(s/64, d*1.09/32); } }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const k=i*(M+1)+j, k2=k+M+1; idx.push(k,k2,k+1, k+1,k2,k2+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); scene.add(m); return m; }
/* a vertical strip following angles a0..a1 at distance R(a)+off(a), heights h0(a)..h1(a) */
function f65Strip(a0,a1,off,h0,h1,mat,N){ const pos=[], uv=[], idx=[]; let s=0, prev=null;
  for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, [x,y]=f65P(a,F65.R(a)+off(a)); if(prev) s+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y];
    pos.push(...W(x,y,h0(a)).toArray(), ...W(x,y,h1(a)).toArray()); uv.push(s/16,0, s/16,1); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); scene.add(m); return m; }
/* a flat sign facing home plate */
function f65Sign(c,a,r,h,w,hh,lit,name,snd){ const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,hh), lit?new THREE.MeshBasicMaterial({map:t,transparent:true,fog:false}):new THREE.MeshLambertMaterial({map:t,transparent:true,emissive:0x202020,emissiveMap:t}));
  const [x,y]=f65P(a,r); m.position.copy(W(x,y,h)); m.lookAt(W(0,0,h)); scene.add(m); f65Ob(x,y,h-hh/2,h+hh/2,w,2,snd||'wood',name||'the sign'); return m; }
function f65Box(x,y,h,w,d,ht,mat,face){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,ht,d),mat); m.position.copy(W(x,y,h+ht/2)); if(face!==false) m.lookAt(W(0,0,h+ht/2)); scene.add(m); return m; }
function f65Neon(txt,w,h,col,font){ const c=rCanvas(w,h), g=c.getContext('2d'); g.font=font; g.textAlign='center'; g.textBaseline='middle';
  g.shadowColor=col; g.shadowBlur=h*0.12; g.fillStyle=col; const L=txt.split('\n'); L.forEach((s,i)=>g.fillText(s,w/2,h*(i+0.5)/L.length)); g.shadowBlur=0; g.fillStyle='#fff3ec'; g.globalAlpha=0.55; L.forEach((s,i)=>g.fillText(s,w/2,h*(i+0.5)/L.length)); return c; }
/* lattice steel light tower with a big rectangular bank of lamps */
function f65Tower(a,r,H,glowTex){ const [x,y]=f65P(a,r), grp=new THREE.Group(); f65Ob(x,y,0,H,9,9,'metal','the light tower'); { const [bx,by]=f65P(a,r-3.2); f65Ob(bx,by,H-2,H+20.5,35,3,'glass','the light tower'); lampAdd(bx,by,H-2,H+20.5,35,3,'the light tower'); } grp.position.copy(W(x,y,0)); grp.lookAt(W(0,0,0));
  const steel=new THREE.MeshLambertMaterial({color:0x9aa0a6, emissive:0x1c1e20, fog:false}), B0=7, B1=2.6;
  const leg=(sx,sz)=>{ const a3=new THREE.Vector3(sx*B0,0,sz*B0), b3=new THREE.Vector3(sx*B1,H,sz*B1), L=a3.distanceTo(b3), m=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.45,L,6),steel); m.position.copy(a3).add(b3).multiplyScalar(0.5); m.lookAt(b3); m.rotateX(Math.PI/2); grp.add(m); };
  leg(-1,-1); leg(1,-1); leg(-1,1); leg(1,1);
  const pts=[], bw=h=>B0+(B1-B0)*h/H; for(let h=0;h<H-2;h+=8){ const w0=bw(h), w1=bw(h+8);
    for(const [ax,az,bx,bz] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]){ pts.push(ax*w0,h,az*w0, bx*w1,h+8,bz*w1, bx*w0,h,bz*w0, ax*w1,h+8,az*w1, ax*w1,h+8,az*w1, bx*w1,h+8,bz*w1); } }
  const lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3)); grp.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x8d939a, fog:false})));
  const c=rCanvas(512,320), g=c.getContext('2d'); g.fillStyle='#2a2d31'; g.fillRect(0,0,512,320);
  for(let j=0;j<6;j++) for(let i=0;i<10;i++){ const cx=30+i*50.2, cy=30+j*52; const gr=g.createRadialGradient(cx,cy,0,cx,cy,22); gr.addColorStop(0,'#ffffff'); gr.addColorStop(0.55,'#fffbea'); gr.addColorStop(0.8,'#e8e0c4'); gr.addColorStop(1,'#3a3a36'); g.fillStyle=gr; g.beginPath(); g.arc(cx,cy,21,0,Math.PI*2); g.fill(); }
  const bank=new THREE.Mesh(new THREE.PlaneGeometry(34,21),new THREE.MeshBasicMaterial({map:rTex(c,{rep:false}),fog:false})); bank.position.set(0,H+9,3.2); bank.rotation.x=0.12; grp.add(bank);
  const backP=new THREE.Mesh(new THREE.BoxGeometry(35,22,1.2),new THREE.MeshLambertMaterial({color:0x2c2f33,fog:false})); backP.position.set(0,H+9,2.4); backP.rotation.x=0.12; grp.add(backP);
  if(!PARK.day){ const big=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xfff2d6,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0.55})); big.position.set(0,H+9,8); big.scale.set(90,70,1); grp.add(big); LAMPS[LAMPS.length-1].glow=big; }
  scene.add(grp); return grp; }
/* brick building with lit windows */
function f65BldgTex(seed,lit,col){ const c=rCanvas(256,512), g=c.getContext('2d'), r=mulberry(seed); g.fillStyle=col||'#4a2a24'; g.fillRect(0,0,256,512);
  for(let k=0;k<1500;k++){ g.fillStyle=`rgba(0,0,0,${r()*0.15})`; g.fillRect(r()*256,r()*512,6,2); }
  for(let y=24;y<500;y+=36) for(let x=14;x<240;x+=26){ const on=r()<lit*(0.6+0.8*r()*r()); g.fillStyle=on?(r()<0.7?'#f2d488':'#fff0c0'):'#14171c'; g.fillRect(x,y,14,20); if(on){ g.fillStyle='rgba(120,80,30,.35)'; g.fillRect(x,y+12,14,8); } }
  return rTex(c); }
function f65Building(a,r,w,d,h,seed,lit,col){ const [x,y]=f65P(a,r), t=f65BldgTex(seed,lit,col); t.repeat.set(Math.max(1,Math.round(w/50)),h/80); const side=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.4,color:0x9a9a9a}), top=new THREE.MeshLambertMaterial({color:0x1a1716});
  const m=f65Box(x,y,0,w,d,h,[side,side,top,top,side,side]); f65Ob(x,y,0,h,w,d,'concrete','a building'); return m; }
/* manual scoreboard on the big wall */
function f65Scoreboard(a0,a1,h0,h1){ const N=24, pos=[], uv=[], idx=[]; let w=0, prev=null;
  for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, [x,y]=f65P(a,F65.R(a)-0.4); if(prev) w+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y]; pos.push(...W(x,y,h0).toArray(), ...W(x,y,h1).toArray()); uv.push(i/N,0, i/N,1); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
  const hh=h1-h0, c=rCanvas(1600,Math.round(1600*hh/w)), g=c.getContext('2d'), H=c.height, p=1600/w;
  g.fillStyle='#21382d'; g.fillRect(0,0,1600,H); g.strokeStyle='#e9e7da'; g.lineWidth=p*0.35; g.strokeRect(p*0.4,p*0.4,1600-p*0.8,H-p*0.8);
  g.fillStyle='#e9e7da'; g.font=`bold ${p*1.6}px Arial Narrow, Arial`; g.textBaseline='middle';
  const teams=['NEW YORK','CHICAGO','DETROIT','CLEVELAND','BALTIMORE','MINNESOTA'], col=k=>p*22+k*p*4.4;
  for(let k=0;k<10;k++){ g.textAlign='center'; g.fillText(k<9?String(k+1):'R',col(k),p*2.2); }
  teams.forEach((tm,i)=>{ const y=p*4.8+i*p*2.3; g.textAlign='left'; g.fillStyle='#e9e7da'; g.fillText(tm,p*2,y); for(let k=0;k<10;k++){ g.fillStyle='#0f1813'; g.fillRect(col(k)-p*1.4,y-p*1,p*2.8,p*2); g.fillStyle='#e9e7da'; g.textAlign='center'; if(k<5+(i%4)) g.fillText(String((i*7+k*3)%4===0?1:0),col(k),y); } });
  g.textAlign='left'; g.font=`bold ${p*1.4}px Arial Narrow, Arial`; [['AT BAT',p*2],['BALL',p*20],['STRIKE',p*36],['OUT',p*54]].forEach(([s,xx])=>g.fillText(s,xx,H-p*1.6));
  const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx); geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.25,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}))); }
function f65Door(a,w,h){ const c=rCanvas(256,240), g=c.getContext('2d'); g.fillStyle='#2f5948'; g.fillRect(0,0,256,240); g.fillStyle='#24463a'; for(let y=8;y<240;y+=18) g.fillRect(0,y,256,3); g.strokeStyle='#1a3329'; g.lineWidth=10; g.strokeRect(5,5,246,230);
  const t=rTex(c,{rep:false}), m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
  const [x,y]=f65P(a,F65.R(a)-0.3); m.position.copy(W(x,y,h/2)); m.lookAt(W(0,0,h/2)); scene.add(m); }
function f65Clock(a){ const r=F65.R(a)+F65.dep(a)-6, base=F65.back(a)-6, [x,y]=f65P(a,r), H=base+22;
  /* clockreal 2026-12-20 (DW "match the realistic picture"): like his 1965 picture, a green board with white lettering and lit orange numbers, braced at the sides, with a small lit time display on top (shows the player's real time) */
  const wt=f65Wood().map.clone(); wt.needsUpdate=true; wt.repeat.set(34/16,H/16); const green=new THREE.MeshLambertMaterial({map:wt,color:0xb4c8bc,emissive:0x07130d});
  const trim=new THREE.MeshLambertMaterial({color:0x223f33,emissive:0x050c09}), dark=new THREE.MeshLambertMaterial({color:0x1b1d1c,emissive:0x050505});
  f65Box(x,y,0,34,10,H,green); f65Box(x,y,H,35,11,0.8,trim); f65Box(x,y,base+3.4,35,11,0.6,trim);   // board, cap, bottom trim
  f65Ob(x,y,base,H,34,10,'concrete','the clock tower');
  { const grp=new THREE.Group(); grp.position.copy(W(x,y,base+6)); grp.lookAt(W(0,0,base+6)); scene.add(grp);
    for(const s of [-1,1]){ const sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(s*5.5,0); sh.lineTo(0,7.5); sh.closePath(); const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false}),trim); m.position.set(s*17,0,-0.6); grp.add(m); } }   // side braces, like the picture
  const S=1024, c=rCanvas(S,S*20/34|0), g=c.getContext('2d'), gl=rCanvas(c.width,c.height), q=gl.getContext('2d'), CW=c.width, CH=c.height, rr=mulberry(1965);
  g.fillStyle='#2e5a49'; g.fillRect(0,0,CW,CH); for(let k=0;k<4000;k++){ const v=rr()-0.5; g.fillStyle=`rgba(${v>0?220:0},${v>0?235:0},${v>0?225:0},${Math.abs(v)*0.1})`; g.fillRect(rr()*CW,rr()*CH,1+rr()*2,3+rr()*12); }   // weathered green paint
  g.strokeStyle='rgba(235,235,220,.75)'; g.lineWidth=5; g.strokeRect(18,18,CW-36,CH-36);
  q.fillStyle='#000'; q.fillRect(0,0,CW,CH);
  const txt=(s,x0,y0,px,al)=>{ for(const [ctx,col] of [[g,'#ecebe0'],[q,'#3a3a36']]){ ctx.font=`bold ${px}px "Arial Narrow", Arial, Helvetica`; ctx.textAlign=al||'center'; ctx.textBaseline='middle'; ctx.fillStyle=col; ctx.fillText(s,x0,y0); } };
  txt('FENWAY PARK  \u2022  HOME OF THE RED SOX',CW/2,74,42); g.fillStyle='rgba(235,235,220,.6)'; g.fillRect(40,112,CW-80,4);
  txt('TEMPERATURE',80,250,64,'left'); txt('TIME',80,410,64,'left');
  const lit=(s,x0,y0)=>{ for(const [ctx,col,glow] of [[g,'#ffb347',0],[q,'#ff9a30',28]]){ ctx.font='bold 92px "Courier New", monospace'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.shadowColor='#ff8a20'; ctx.shadowBlur=glow; ctx.fillStyle=col; ctx.fillText(s,x0,y0); ctx.shadowBlur=0; } };
  g.fillStyle='#141614'; g.fillRect(610,196,300,108); g.fillRect(610,356,300,108); lit('68\u00b0',650,252);   // lamp boxes
  const ft=rTex(c,{rep:false}), fe=rTex(gl,{rep:false}); ft.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(34,20),new THREE.MeshLambertMaterial({map:ft,emissive:0xffffff,emissiveMap:fe,emissiveIntensity:1}));
  const [px,py]=f65P(a,r-5.06); panel.position.copy(W(px,py,base+13)); panel.lookAt(W(0,0,base+13)); scene.add(panel);
  // the small lit time display on top
  const [tx,ty]=f65P(a,r); f65Box(tx,ty,H+0.8,11,3,4.6,dark); f65Ob(tx,ty,H+0.8,H+5.4,11,3,'glass','the clock');
  const tc=rCanvas(512,200), tg=tc.getContext('2d'), tt=rTex(tc,{rep:false});
  const tm=new THREE.Mesh(new THREE.PlaneGeometry(10,4),new THREE.MeshBasicMaterial({map:tt})); const [mx,my]=f65P(a,r-1.52); tm.position.copy(W(mx,my,H+3.1)); tm.lookAt(W(0,0,H+3.1)); scene.add(tm);
  const draw=()=>{ const d=new Date(), h=(d.getHours()%12)||12, s=h+':'+String(d.getMinutes()).padStart(2,'0');
    for(const [ctx,col,glow] of [[tg,0,0]]){ ctx.fillStyle='#120c08'; ctx.fillRect(0,0,512,200); ctx.font='bold 150px "Courier New", monospace'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='rgba(255,140,40,.08)'; ctx.fillText('88:88',256,108); ctx.shadowColor='#ff7a18'; ctx.shadowBlur=26; ctx.fillStyle='#ffa040'; ctx.fillText(s,256,108); ctx.shadowBlur=0; }
    for(const [ctx] of [[g]]){ ctx.fillStyle='#141614'; ctx.fillRect(610,356,300,108); } for(const ctx of [q]){ ctx.fillStyle='#000'; ctx.fillRect(600,346,320,128); } lit(s.padStart(5,' '),640,412); tt.needsUpdate=ft.needsUpdate=fe.needsUpdate=true; };
  draw(); (window.__every||((f,ms)=>setInterval(f,ms)))(draw,20000); }
/* foul-line grandstands: along the low walls, both sides, with a roof over the back */
function f65FoulStand(s,crowd){ const P0=s<0?WALLS.left[WALLS.left.length-1]:WALLS.right[0], P1=s<0?WALLS.left[0]:WALLS.right[WALLS.right.length-1], L=Math.hypot(P1[0]-P0[0],P1[1]-P0[1])+60;
  const u=[(P1[0]-P0[0])/(L-60),(P1[1]-P0[1])/(L-60)], n=[s*u[1],-s*u[0]], F=F65.foul, pos=[], uv=[], idx=[], NA=24, M=6;   // n points away from the field
  for(let i=0;i<=NA;i++){ const sa=L*i/NA; for(let j=0;j<=M;j++){ const d=0.6+(F.dep-0.6)*j/M; pos.push(...W(P0[0]+u[0]*sa+n[0]*d,P0[1]+u[1]*sa+n[1]*d,4+F.slope*d).toArray()); uv.push(sa/64,d*1.12/32); } }
  for(let i=0;i<NA;i++) for(let j=0;j<M;j++){ const k=i*(M+1)+j, k2=k+M+1; idx.push(k,k2,k+1, k+1,k2,k2+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,crowd));
  const green=new THREE.MeshLambertMaterial({color:0x2c5243, side:THREE.DoubleSide}), roofM=new THREE.MeshLambertMaterial({color:0x22392f, side:THREE.DoubleSide});
  const pt=(sa,d,h)=>W(P0[0]+u[0]*sa+n[0]*d,P0[1]+u[1]*sa+n[1]*d,h), quad=(A,B,C,D,m)=>{ const gg=new THREE.BufferGeometry().setFromPoints([A,B,C,A,C,D]); gg.computeVertexNormals(); scene.add(new THREE.Mesh(gg,m)); };
  const d0=F.dep*0.45, top=F.roofB+4; quad(pt(0,d0,F.roofB),pt(L,d0,F.roofB),pt(L,F.dep+2,top),pt(0,F.dep+2,top),roofM);   // the roof
  quad(pt(0,d0,F.roofB-2.5),pt(L,d0,F.roofB-2.5),pt(L,d0,F.roofB+0.6),pt(0,d0,F.roofB+0.6),green);                          // its front edge (fascia)
  quad(pt(0,F.dep+2,0),pt(L,F.dep+2,0),pt(L,F.dep+2,top),pt(0,F.dep+2,top),green);                                            // back wall
  const post=new THREE.MeshLambertMaterial({color:0x2a4a3d}); for(let sa=20;sa<L;sa+=36){ const d=d0+1, h0=4+F.slope*d; const m=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,F.roofB-h0,8),post); m.position.copy(pt(sa,d,(F.roofB+h0)/2)); scene.add(m); }
  return {P0,u,n,L}; }
async function f65Build(){ const glowTex=makeGlow(), r=mulberry(1965);
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x0c0d0e); }catch(e){}
  // the street and lots behind the walls (cover the picture's ground out there)
  { const pos=[], idx=[], N=120; for(let i=0;i<=N;i++){ const a=-47+94*i/N, R=F65.R(a)+0.25, [x0,y0]=f65P(a,R), [x1,y1]=f65P(a,R+420); pos.push(...W(x0,y0,0.06).toArray(), ...W(x1,y1,0.06).toArray()); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x17181a})); m.renderOrder=0; scene.add(m); }
  const crowd=new THREE.MeshBasicMaterial({map:f65CrowdTex(false,11), color:0xf2efe6}), crowd2=new THREE.MeshBasicMaterial({map:f65CrowdTex(false,23), color:0xf2efe6}), empty=new THREE.MeshLambertMaterial({map:f65CrowdTex(true,3), emissive:0x0b1611});
  const green=new THREE.MeshLambertMaterial({color:0x33604d, side:THREE.DoubleSide, emissive:0x07120d});
  // center field: the dark empty seats behind the 17 ft wall, then the bleachers and the grandstand round to the right field pole
  f65Bank(F65.a0,2.6,empty,8); f65Bank(2.6,F65.aRoof,crowd,40); f65Bank(F65.aRoof,45.6,crowd2,16,null,F65.roofD0); f65Bank(F65.aRoof,45.6,new THREE.MeshBasicMaterial({map:crowd2.map, color:0x77756e}),16,F65.roofD0,null);   /* under the roof: in its shade */
  for(let k=0;k<7;k++){ const a=4+k*4.2; f65Strip(a,a+0.35,b=>1+0*b,b=>F65.hF(b),b=>F65.hF(b)+0.6,green,1); }   // (aisle rails out front)
  f65Strip(F65.a0,45.6,a=>F65.dep(a)+0.5,()=>0,a=>F65.back(a),green,60);                                         // back wall of the stands
  f65Strip(F65.a0,45.6,()=>0.5,a=>fenceH(Math.min(45,a)),a=>F65.hF(a),green,60);                                  // front of the stands above the wall
  { const a=F65.a0, R=F65.R(a), pts=[]; for(let j=0;j<=8;j++){ const d=F65.dep(a)*j/8; pts.push([...f65P(a,R+d)]); } const ws=[]; pts.forEach(([x,y],j)=>ws.push(W(x,y,0),W(x,y,Math.max(fenceH(a),F65.sH(a,F65.dep(a)*j/8))+(j===8?6:0))));
    const gi=[]; for(let j=0;j<8;j++){ const k=j*2; gi.push(k,k+2,k+1,k+1,k+2,k+3); } const g=new THREE.BufferGeometry().setFromPoints(ws); g.setIndex(gi); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,green)); }   // end wall at the big wall
  // the right field roof
  { const pos=[], idx=[], N=16; for(let i=0;i<=N;i++){ const a=F65.aRoof+(45.6-F65.aRoof)*i/N, R=F65.R(a), d0=F65.roofD0(a), d1=F65.dep(a)+0.5, [x0,y0]=f65P(a,R+d0), [x1,y1]=f65P(a,R+d1);
      pos.push(...W(x0,y0,F65.roofB).toArray(), ...W(x1,y1,F65.roofB+F65.roofT).toArray()); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0x22392f, side:THREE.DoubleSide})));
    f65Strip(F65.aRoof,45.6,a=>F65.roofD0(a),()=>F65.roofB-2.5,()=>F65.roofB+0.6,green,16);
    const post=new THREE.MeshLambertMaterial({color:0x2a4a3d}); for(let a=F65.aRoof+1.5;a<45.6;a+=4){ const d=F65.roofD0(a)+1, h0=F65.sH(a,d), [x,y]=f65P(a,F65.R(a)+d), m=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,F65.roofB-h0,8),post); m.position.copy(W(x,y,(F65.roofB+h0)/2)); scene.add(m); } }
  // foul-line grandstands
  F65.fs=[f65FoulStand(-1,crowd2), f65FoulStand(1,crowd)];
  // on the walls: the scoreboard, two bullpen doors
  f65Scoreboard(-31,-19.5,3,20); f65Door(-3.6,10,9.5); f65Door(4.4,10,9.5);
  // Lansdowne Street and the city behind left and center
  const brick=['#4a2a24','#55322a','#3e2a26','#5b3b2c','#4a3a32','#3a3430'];
  for(let k=0;k<22;k++){ const a=-47+k*3.0+r()*1.2, R=F65.R(a)+(a<F65.a0?80+r()*70:F65.dep(Math.max(a,F65.a0))+50+r()*90), h=a<F65.a0?38+r()*30:45+r()*25; f65Building(a,R,60+r()*40,40,h,100+k,0.12+r()*0.16,brick[k%brick.length]); }
  for(let k=0;k<9;k++){ const a=-40+k*10+r()*3, R=850+r()*200; f65Building(a,R,80+r()*50,60,95+r()*70,300+k,0.22,'#2c2a2c'); }
  { const [x,y]=f65P(44,1050), t=f65BldgTex(77,0.5,'#3a3735'); f65Box(x,y,0,60,60,230,new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.5}));   // a domed tower far off in right
    const dome=new THREE.Mesh(new THREE.SphereGeometry(22,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshLambertMaterial({color:0xb8913a,emissive:0x3a2a08})); dome.position.copy(W(x,y,230)); scene.add(dome);
    const sp=new THREE.Mesh(new THREE.ConeGeometry(2.5,26,10),new THREE.MeshLambertMaterial({color:0xb8913a,emissive:0x3a2a08})); sp.position.copy(W(x,y,265)); scene.add(sp); }
  // light towers: two behind the big wall, one in left center, one behind the right field grandstand
  f65Tower(-35,F65.R(-35)+48,150,glowTex); f65Tower(-11,F65.R(-11)+70,150,glowTex); f65Tower(36,F65.R(36)+F65.dep(36)+14,145,glowTex);
  // signs
  { const c=rCanvas(512,512), g=c.getContext('2d'); g.fillStyle='#f4f1e6'; g.beginPath(); g.arc(256,256,250,0,Math.PI*2); g.fill(); g.strokeStyle='#c8202b'; g.lineWidth=22; g.beginPath(); g.arc(256,256,236,0,Math.PI*2); g.stroke();
    g.fillStyle='#1d3a8a'; g.font='bold 120px Georgia, serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('CALSO',256,190);
    g.fillStyle='#c8202b'; g.beginPath(); g.moveTo(140,270); g.lineTo(256,330); g.lineTo(372,270); g.lineTo(372,310); g.lineTo(256,370); g.lineTo(140,310); g.fill(); g.fillStyle='#1d3a8a'; g.beginPath(); g.moveTo(140,330); g.lineTo(256,390); g.lineTo(372,330); g.lineTo(372,370); g.lineTo(256,430); g.lineTo(140,370); g.fill();
    f65Sign(c,-32.5,F65.R(-32.5)+52,98,22,22,true,'the Calso sign','metal'); const [x,y]=f65P(-32.5,F65.R(-32.5)+53); const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.9,87,8),new THREE.MeshLambertMaterial({color:0x6a6e72})); pole.position.copy(W(x,y,43.5)); scene.add(pole); f65Ob(x,y,0,87,1.8,1.8,'metal','the sign pole',{cyl:true}); }
  { const c=rCanvas(512,640), g=c.getContext('2d'); g.fillStyle='#f6f3ea'; g.beginPath(); g.ellipse(256,230,200,224,0,0,Math.PI*2); g.fill(); g.strokeStyle='#c11f24'; g.lineWidth=26; g.stroke();
    g.fillStyle='#c11f24'; g.font='bold italic 92px Georgia, serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('CITIES',256,180); g.fillText('SERVICE',256,285);
    g.shadowColor='#ff3b22'; g.shadowBlur=18; g.fillStyle='#ff5a3a'; g.font='bold 78px Arial Narrow, Arial'; g.fillText('PRODUCTS',256,560);
    f65Sign(c,-17.5,F65.R(-17.5)+125,92,26,32.5,true,'the Cities Service sign','metal'); const [x,y]=f65P(-17.5,F65.R(-17.5)+128); f65Box(x,y,0,60,40,74,new THREE.MeshLambertMaterial({map:f65BldgTex(55,0.45,'#4a3a32'),emissive:0xffffff,emissiveMap:f65BldgTex(55,0.45,'#4a3a32'),emissiveIntensity:0.5})); f65Ob(x,y,0,74,60,40,'concrete','a building'); }
  { const c=rCanvas(768,320), g=c.getContext('2d'); g.fillStyle='#f1ece0'; g.fillRect(0,0,768,320); g.strokeStyle='#8a2b26'; g.lineWidth=12; g.strokeRect(6,6,756,308);
    g.fillStyle='#3a2a22'; g.font='bold 64px Georgia, serif'; g.textAlign='left'; g.textBaseline='middle'; g.fillText("BOSTON'S",40,80); g.fillText('FAVORITE',40,160); g.fillText('CHOICE',40,240);
    g.fillStyle='#6b3b1f'; g.fillRect(560,70,90,210); g.fillRect(588,30,34,50); g.fillStyle='#e8d9b0'; g.fillRect(568,140,74,80);
    f65Sign(c,-9.6,F65.R(-9.6)+30,58,30,12.5,false); }
  { const c=rCanvas(640,320), g=c.getContext('2d'); g.fillStyle='#efe9d8'; g.fillRect(0,0,640,320); g.fillStyle='#2b2018'; g.font='italic bold 96px Georgia, serif'; g.textBaseline='middle'; g.fillText('Old',30,110); g.fillText('Harbor',30,215); g.font='bold 34px Arial'; g.fillText('ALE',40,290);
    g.fillStyle='#c79a5c'; g.fillRect(470,40,120,250); g.fillStyle='#7a3c20'; g.beginPath(); g.arc(530,120,40,0,Math.PI*2); g.fill();
    f65Sign(c,2.2,F65.R(2.2)+F65.dep(2.2)+18,F65.back(2.2)+14,24,12,false); }
  f65Sign(f65Neon('BUCK\nPRINTING CO',1024,420,'#ff3b2a','bold 150px Arial, Helvetica'),15.5,F65.R(15.5)+F65.dep(15.5)+60,F65.back(15.5)+30,40,16.5,true,'the Buck Printing sign','glass');
  { const c=rCanvas(768,256), g=c.getContext('2d'); g.fillStyle='#f2efe6'; g.fillRect(0,0,768,256); g.fillStyle='#14385f'; g.font='bold 70px Arial Narrow, Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('THE JIMMY FUND',440,90); g.font='bold 46px Arial Narrow, Arial'; g.fillText('HELP FIGHT CANCER',440,180);
    g.fillStyle='#1d6e3a'; g.beginPath(); g.arc(110,128,80,0,Math.PI*2); g.fill(); g.fillStyle='#fff'; g.font='bold 70px Georgia'; g.fillText('J',110,132);
    f65Sign(c,38.5,F65.R(38.5)+F65.dep(38.5)-6,F65.roofB+F65.roofT+8,36,12,false); }
  { const c=rCanvas(512,256), g=c.getContext('2d'); g.fillStyle='#ecebe4'; g.fillRect(0,0,512,256); g.fillStyle='#24323e'; g.font='bold 54px Arial Narrow, Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('FENWAY PARK',256,90); g.font='bold 40px Arial Narrow, Arial'; g.fillText('PARKING',256,170);
    f65Sign(c,19.5,F65.R(19.5)+F65.dep(19.5)+30,F65.back(19.5)+8,20,10,false); }
  f65Clock(25.5);
  window.__chCleared=f65Cleared; window.__f65Stop=f65Stop;
}
function f65FlagO(){ const a=-8.6, R=F65.R(a)+14; const [x,y]=f65P(a,R); f65Ob(x,y,0,78,1.3,1.3,'metal','the flag pole',{cyl:true}); return {px:x, py:y, poleH:78}; }
/* where a batted ball meets the stands, the grandstand roof or the back wall: the ball is gone there (DW 2026-12-18) */
function f65Gone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), a=Math.atan2(B.x,B.y)*180/Math.PI, rB=Math.hypot(B.x,B.y), rA=Math.hypot(A.x,A.y);
    const lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    if(!noObs && rB>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if(f65ObHit(ob,x,y,h)){ let snd=ob.sound, nm=ob.name; if(ob.disk && Math.hypot((x-ob.x)*(ob.y/Math.hypot(ob.x,ob.y))-(y-ob.y)*(ob.x/Math.hypot(ob.x,ob.y)),h-ob.disk[0])>ob.disk[1]+0.16){ snd='concrete'; nm='the clock tower'; } return Object.assign(lerp(f,nm),{ob:true,sound:snd,dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]}); } } }
    if(a>=F65.a0 && a<=45.6){ const R=F65.R(a), dB=rB-R, dA=rA-F65.R(Math.atan2(A.x,A.y)*180/Math.PI), dep=F65.dep(a);
      if(dB>=0.5 && dB<=dep && B.h<=F65.sH(a,dB)){ if(a<2.6 && PARK.f65) return Object.assign(lerp(1,"the batter's eye"),{h:F65.sH(a,dB),eye:true,ob:true,sound:'wood',dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]});   /* eyewood 2026-12-19 (DW): the green batter's eye in center is wood: the ball bounces off it, it never disappears */
        return lerp(1,'the crowd'); }
      if(a>=F65.aRoof && dB>=F65.roofD0(a) && dB<=dep+0.5){ const top=F65.roofB+F65.roofT*(dB-F65.roofD0(a))/(dep+0.5-F65.roofD0(a)); if(B.h>=F65.roofB-2.5 && B.h<=top+0.3) return lerp(1,'the roof'); if(A.h>top && B.h<=top) return lerp(1,'the roof'); }
      if(dA<=dep+0.5 && dB>dep+0.5){ const f=(dep+0.5-dA)/Math.max(1e-6,dB-dA), h=A.h+(B.h-A.h)*f; if(h<=F65.back(a)) return a<2.6 && PARK.f65 ? Object.assign(lerp(f,"the batter's eye"),{eye:true,back:true,ob:true,sound:'wood',dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]}) : lerp(f,'the back wall'); } }   /* eyeroll: the wall at the back of the eye is wood too */
    for(const fs of (F65.fs||[])){ const d=(B.x-fs.P0[0])*fs.n[0]+(B.y-fs.P0[1])*fs.n[1], s=(B.x-fs.P0[0])*fs.u[0]+(B.y-fs.P0[1])*fs.u[1], dA=(A.x-fs.P0[0])*fs.n[0]+(A.y-fs.P0[1])*fs.n[1], F=F65.foul;
      if(s<0 || s>fs.L) continue;
      if(dA<0.6 && d>=0.6 && A.h+(B.h-A.h)*Math.max(0,Math.min(1,(0.6-dA)/Math.max(1e-6,d-dA)))<4) break;   // under the rail: the low wall handles it
      if(d>=0.6 && d<=F.dep && B.h<=4+F.slope*d && dA>=0.6-1e-6) return lerp(1,'the crowd');
      if(d>=0.6 && dA<0.6 && B.h<=4+F.slope*d) return lerp(1,'the crowd');
      if(d>=F.dep*0.45 && d<=F.dep+2 && B.h>=F.roofB-2.5 && B.h<=F.roofB+4.3) return lerp(1,'the roof'); } }
  return null; }
function f65Stop(fl){ if(!fl || !fl.samples || fl.samples.length<3 || !(fl.hr || fl.foul)) return;
  const GONE=PARK.ct?ctGone:PARK.hou3?houGone:PARK.grf?grGone:PARK.tor3?(PARK.tok?tokGone:torGone):PARK.polo3?poloGone:PARK.swe?sweGone:PARK.fod?fodGone:PARK.mai?maiGone:PARK.lv?lvGone:PARK.cin?cinGone:PARK.pif?pifGone:f65Gone, S=fl.samples, g=GONE(S); if(!g) return;
  if(PARK.pif && g.what==='the giant can'){ pifCanDrop(fl,g); return; }   /* pif 2026-12-22: the can is a balloon */
  if(PARK.lv && g.lv){ lvBounce(fl,g); return; }   /* lv 2026-12-21: the slope, the back wall, the net */
  if(g.eye){ f65Eye(fl,g); return; }
  if(PARK.swe && (g.what==='the net' || (g.ob && g.what==='a net pole'))){ sweNetBounce(fl,g); return; }
  if(g.ob){ const [dx,dy,dh,dt]=g.dir, dl=Math.hypot(dx,dy)||1, back=PARK.ct?0.8:(PARK.hou3||PARK.tor3||PARK.polo3)?(g.sound==='glass'?1.5:2.5):g.sound==='concrete'?3:4.5; const keep=S.slice(0,g.i).concat([Object.assign({},S[g.i],{x:g.x,y:g.y,h:g.h,t:g.t})]);
    let x=g.x, y=g.y, h=g.h, t=g.t, vz=Math.min(0,dh/Math.max(0.01,dt))*0.2; const vx=-dx/dl*back/0.6, vy=-dy/dl*back/0.6, held=PARK.swe && sweBehind(x,y);   /* swetree 2026-12-23: what is behind the net stays behind it */
    for(let k=0;k<300;k++){ const st=0.04; t+=st; vz-=32.2*st; const sl=k*st<0.6?1:0, nx=x+vx*st*sl, ny=y+vy*st*sl; if(!held || sweBehind(nx,ny)){ x=nx; y=ny; } h+=vz*st; if(h<=0){ h=0; keep.push({x,y,h,t}); break; } keep.push({x,y,h,t}); }
    const lamp=/light (tower|pole)$/.test(g.what)?lampAt(g.x,g.y,g.h):null; fl.samples=keep; fl.chStop=g.what; (fl.impacts=fl.impacts||[]).push({t:g.t, kind:lamp?'lamp':g.sound, v:40, lamp:lamp?{x:g.x,y:g.y,h:g.h,o:lamp}:undefined, tree:g.what==='a tree'?{x:g.x,y:g.y,h:g.h}:undefined}); fl.impacts=fl.impacts.filter(m=>m.t<=g.t+0.01||m===fl.impacts[fl.impacts.length-1]); fl.impacts.sort((a,b)=>a.t-b.t);
    if(PARK.lv){ const g3=GONE(keep.slice(g.i),true); if(g3 && g3.lv){ g3.i+=g.i; lvBounce(fl,g3); return; } }   /* lv: off a pole onto the slope or into the net */
    const g2=GONE(keep.slice(g.i),true); if(g2 && g2.eye){ g2.i+=g.i; g2.after=true; f65Eye(fl,g2); return; }   /* eyeroll: off a pole or sign onto the eye */ if(g2){ const j=g.i+g2.i; fl.samples=keep.slice(0,j).concat([Object.assign({},keep[j],{x:g2.x,y:g2.y,h:g2.h,t:g2.t})]); fl.goneT=g2.t; fl.goneIn=g2.what; }
    const L=fl.samples[fl.samples.length-1]; if(fl.landed) fl.landed=Object.assign({},fl.landed,{t:L.t}); fl.hop2=null; return; }
  const keep=S.slice(0,g.i).concat([Object.assign({},S[g.i],{x:g.x,y:g.y,h:g.h,t:g.t})]);
  fl.samples=keep; fl.goneT=g.t; fl.goneIn=g.what; if(fl.impacts) fl.impacts=fl.impacts.filter(m=>m.t<=g.t+0.01); if(g.snd) (fl.impacts=fl.impacts||[]).push({t:g.t, kind:g.snd, v:30});   /* fod: the corn rustles */ if(fl.landed) fl.landed=Object.assign({},fl.landed,{t:g.t}); fl.hop2=null; }
/* eyewood 2026-12-19 (DW "Its wood it should bounce off"): a ball into the green batter's eye (center, behind the 17 ft wall) bounces off the sloped wood
   like a hard surface (45% back off the face, a little rub along it), may bounce again, and drops onto the eye or back onto the field */
function f65Eye(fl,g){ const S=fl.samples, keep=S.slice(0,g.i).concat([Object.assign({},S[g.i],{x:g.x,y:g.y,h:g.h,t:g.t})]), [dx,dy,dh,dt]=g.dir, s=F65.slope, nl=Math.hypot(s,1), E=0.35, RUB=0.7, LIP=2, G=32.2;
  /* eyeroll 2026-12-22 (DW): off the eye it takes a short hop or two, rolls down the slope and drops behind the 390 fence; it never comes back onto the field.
     a = angle, d = ft behind the fence, vr = speed away from home, vt = speed across, vz = up */
  const k0=Math.max(0.005,dt), r0=Math.hypot(g.x,g.y)||1, ux=g.x/r0, uy=g.y/r0, vx=dx/k0, vy=dy/k0; let a=Math.atan2(g.x,g.y)*180/Math.PI, d=r0-F65.R(a), h=g.h, t=g.t, vr=vx*ux+vy*uy, vt=vx*uy-vy*ux, vz=dh/k0, roll=false, nB=1;
  const imp=[{t, kind:'wood', v:Math.hypot(vr,vt,vz)}], put=()=>{ const [x,y]=f65P(a,F65.R(a)+d); keep.push({x,y,h,t}); };
  const bounce=()=>{ const nr=-s/nl, nz=1/nl, vn=vr*nr+vz*nz; if(vn<0){ vr=(vr-vn*nr)*RUB-E*vn*nr; vz=(vz-vn*nz)*RUB-E*vn*nz; vt*=RUB; }
    const T=2*(vz-s*vr)/G, go=-vr*T, room=Math.max(0,d-LIP-1); if(T>0 && go>room){ const k=Math.sqrt(room/go); vr*=k; vz*=k; vt*=k; }   /* the hop always comes down on the eye */
    if(vz-s*vr<3){ roll=true; vz=0; } };
  if(g.back){ vr=-0.2*Math.abs(vr); vz=Math.min(0,vz)*0.5; vt*=0.5; d=Math.min(d,F65.dep(a)-0.5); } else bounce();
  for(let k=0;k<700;k++){ const st=0.02; t+=st; if(roll){ vr-=6.2*st; vt*=1-0.8*st; } else vz-=G*st;   /* a ball rolling down the slope */
    d+=vr*st; a+=vt*st/(F65.R(a)+d)*180/Math.PI; if(a<F65.a0+0.25){ a=F65.a0+0.25; vt=Math.abs(vt)*0.3; } else if(a>2.45){ a=2.45; vt=-Math.abs(vt)*0.3; }   /* stays on the eye, between the big wall and the crowd */
    if(d>F65.dep(a)-0.5){ d=F65.dep(a)-0.5; vr=-Math.abs(vr)*0.3; } if(d<=LIP){ d=LIP; h=Math.max(h,F65.sH(a,d)); put(); break; }
    if(roll) h=F65.sH(a,d); else { h+=vz*st; if(h<=F65.sH(a,d)){ h=F65.sH(a,d); const sp=Math.hypot(vr,vt,vz); if(nB<4){ if(sp>8) imp.push({t,kind:'wood',v:sp}); bounce(); nB++; } else { roll=true; vz=0; } } }
    put(); }
  { let v=0; const top=h; while(h>0){ t+=0.02; v+=G*0.02; h=Math.max(0,h-v*0.02); put(); if(fl.goneT==null && h<top-3) fl.goneT=t; } imp.push({t,kind:'wood',v:18}); }   /* over the edge and down behind the fence, out of sight */
  fl.samples=keep; fl.chStop=fl.chStop||"the batter's eye"; fl.eyeHit=true; fl.impacts=(fl.impacts||[]).filter(m=>m.t<=g.t+(g.after?0.01:-0.01)).concat(imp).sort((p,q)=>p.t-q.t);
  { const L=keep[keep.length-1]; fl.landed=Object.assign({x:L.x,y:L.y,dist:Math.hypot(L.x,L.y)},fl.landed||{},{t, hillT:g.t}); } fl.hop2=null; }   /* hillT: the call comes when it hits the eye, not after the roll */
/* the live call: "He cleared ..." only when it leaves the park */
function f65Cleared(path){ if(!path||path.length<2) return null;
  for(let i=1;i<path.length;i++){ const [x0,y0,z0]=path[i-1], [x1,y1,z1]=path[i], a=Math.atan2(x1,y1)*180/Math.PI, r0=Math.hypot(x0,y0), r1=Math.hypot(x1,y1);
    if(a<F65.a0 && a>=-45){ const R=F65.R(a)+1; if(r0<R && r1>=R && z0+(z1-z0)*(R-r0)/(r1-r0)>fenceH(a)) return 'the Green Monster'; }
    if(a>=F65.a0 && a<=45.6){ const R=F65.R(a)+F65.dep(a)+0.5; if(r0<R && r1>=R) return a>=F65.aRoof?'the roof':'the bleachers'; } }
  return null; }
/* ==== colt3d 2026-12-18 (DW "Change colt stadium to 3d"): Colt Stadium, Houston, built in 3D from his night picture ====
   Left and right: a 10 ft teal wood wall covered in billboards, with open bleachers full of people behind it.
   Center: the navy wall with the Phillips 66 scoreboard (left) and the Houston Bank & Trust scoreboard (right),
   the US flag and the Texas flag behind them (our waving flag, both move with the wind), downtown Houston lit up beyond.
   Two lattice light towers, white foul poles, grandstands down both lines. Same ball rules as Fenway 1965:
   everything behind the wall is hittable, a ball into the crowd disappears, it can leave the park over the
   scoreboards / center wall and over the top of the bleachers. */
const CT={ aS:19.5, aW:15.6, lean:3.2, aE:47, bL0:-15.2, bL1:-4.3, bR0:4.3, bR1:15.2, bTop:36, cTop:33, bOff:1.6, slope:0.27, foul:{slope:0.36, dep:100} };
CT.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
CT.dep=a=>88;
CT.hF=a=>fenceH(Math.max(-45,Math.min(45,a)))+2;
CT.sH=(a,d)=>CT.hF(a)+CT.slope*d;
CT.back=a=>CT.sH(a,CT.dep(a))+1.6;
CT.top=a=>Math.abs(a)<CT.bR0?CT.cTop:CT.bTop;           // scoreboards a little taller than the navy wall between them
function ctWood(){ if(R_.ctw) return R_.ctw; const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(62);
  g.fillStyle='#2b4c45'; g.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=32){ const v=(r()-0.5)*12; g.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/100})`; g.fillRect(x,0,32,512); g.fillStyle='rgba(8,20,18,.55)'; g.fillRect(x,0,2,512); }
  for(let k=0;k<4000;k++){ const v=(r()-0.5); g.fillStyle=`rgba(${v>0?220:0},${v>0?235:0},${v>0?230:0},${Math.abs(v)*0.1})`; g.fillRect(r()*512,r()*512,1+r()*2,4+r()*18); }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide, emissive:0x081412}); m.userData.panelFt=16; return R_.ctw=m; }
/* a curved strip standing at R(a)+off from angle a0 to a1, heights h0..h1, texture stretched once across it */
function ctCurved(a0,a1,off,h0,h1,mat,N){ const pos=[], uv=[], idx=[]; N=N||40;
  for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, [x,y]=f65P(a,CT.R(a)+off); pos.push(...W(x,y,h0).toArray(), ...W(x,y,h1).toArray()); uv.push(i/N,0, i/N,1); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); scene.add(m); return m; }
function ctArc(a0,a1,off){ let s=0, prev=null; for(let i=0;i<=60;i++){ const a=a0+(a1-a0)*i/60, [x,y]=f65P(a,CT.R(a)+off); if(prev) s+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y]; } return s; }
function ctBank(a0,a1,mat,N){ const pos=[], uv=[], idx=[], M=6; let s=0, prev=null; const inL=a1<0;   /* the end nearest center field slants back toward the pole (DW 2026-12-18) */
  for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, R=CT.R(a), dep=CT.dep(a), [x,y]=f65P(a,R+1); if(prev) s+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y];
    for(let j=0;j<=M;j++){ const d=1+(dep-1)*j/M, w=inL?i/N:1-i/N, ad=a+(inL?-1:1)*CT.lean*(d/dep)*w, [px,py]=f65P(ad,CT.R(ad)+d); pos.push(...W(px,py,CT.sH(ad,d)).toArray()); uv.push(s/64, d*1.09/32); } }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const k=i*(M+1)+j, k2=k+M+1; idx.push(k,k2,k+1, k+1,k2,k2+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); scene.add(m); return m; }
function ctStrip(a0,a1,off,h0,h1,mat,N){ const pos=[], uv=[], idx=[]; let s=0, prev=null;
  for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, [x,y]=f65P(a,CT.R(a)+off(a)); if(prev) s+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y];
    pos.push(...W(x,y,h0(a)).toArray(), ...W(x,y,h1(a)).toArray()); uv.push(s/16,0, s/16,1); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); scene.add(m); return m; }
/* a stairway aisle up the bleachers at angle a */
function ctAisle(a,mat){ const pos=[], idx=[], R=CT.R(a), dep=CT.dep(a), hw=2.3/R*180/Math.PI, M=8;
  for(let j=0;j<=M;j++){ const d=1+(dep-1)*j/M, ad=a+Math.sign(a)*3.2*(d/dep); for(const s of [-1,1]){ const [x,y]=f65P(ad+s*hw,CT.R(ad)+d); pos.push(...W(x,y,CT.sH(ad,d)+0.12).toArray()); }   /* the aisles lean out toward the poles, like the picture */ if(j<M){ const k=j*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,mat)); }
/* side wall closing the bleachers next to the scoreboards */
function ctEndWall(a,mat){ const dep=CT.dep(a), ws=[], gi=[];
  for(let j=0;j<=8;j++){ const d=dep*j/8, ad=a+Math.sign(a)*CT.lean*(d/dep), [x,y]=f65P(ad,CT.R(ad)+d); ws.push(W(x,y,0),W(x,y,Math.max(fenceH(ad),CT.sH(ad,d))+(j===8?1.6:0.6))); if(j<8){ const k=j*2; gi.push(k,k+2,k+1,k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry().setFromPoints(ws); g.setIndex(gi); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,mat)); }
/* the billboards on the wall: one long picture per side, leaving the distance number's patch clear */
function ctNum(g,txt,cx,cy,hpx,col){ g.save(); g.translate(cx,cy); g.scale(0.8,1.15); g.font=`bold ${hpx/1.15*1.32}px "Arial Narrow", Arial, Helvetica, sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col||'#f2f0e8'; g.fillText(txt,0,0); g.restore(); }
function ctAdStrip(a0,a1,gapA,ads,num){ const L=ctArc(a0,a1,-0.35), PX=34, Wc=Math.min(4096,Math.round(L*PX)), p=Wc/L, Hh=8.6, Hc=Math.round(Hh*p), c=rCanvas(Wc,Hc), g=c.getContext('2d');
  g.fillStyle='#2b4c45'; g.fillRect(0,0,Wc,Hc);
  const sOf=a=>ctArc(a0,a,-0.35), gs=sOf(gapA-1.25), ge=sOf(gapA+1.25);
  const lay=(list,s0,s1)=>{ const tot=list.reduce((q,o)=>q+o.w,0), gap=0.9, k=(s1-s0-gap*(list.length+1))/tot; let s=s0+gap; for(const o of list){ const w=o.w*k; g.save(); g.translate(s*p,0.35*p); g.beginPath(); g.rect(0,0,w*p,Hc-0.7*p); g.clip(); o.draw(g,w*p,Hc-0.7*p); g.restore(); s+=w+gap; } };
  const cut=ads.findIndex(o=>o.after); lay(ads.slice(0,cut),0,gs); lay(ads.slice(cut),ge,L); if(num) ctNum(g,num,sOf(gapA)*p,Hc*0.5,6.2*p);
  const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  ctCurved(a0,a1,-0.35,0.7,0.7+Hh,new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.22,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),60); }
function ctTxt(g,s,x,y,font,col,al){ g.font=font; g.fillStyle=col; g.textAlign=al||'center'; g.textBaseline='middle'; g.fillText(s,x,y); }
function ctFit(g,s,x,y,maxW,px,style,col,al){ let f=px; g.font=`${style} ${f}px Arial`; while(f>8 && g.measureText(s).width>maxW){ f-=2; g.font=`${style} ${f}px Arial`; } ctTxt(g,s,x,y,`${style} ${f}px ${style.indexOf('serif')>=0?'Georgia, serif':'Arial Narrow, Arial'}`.replace('serif ',''),col,al); }
const CT_ADS_L=[
  { w:22, draw(g,w,h){ g.fillStyle='#e9eef2'; g.fillRect(0,0,w,h); g.fillStyle='#1c2f5a'; g.fillRect(0,0,w,h*0.42); ctFit(g,'INDULGE YOURSELF',w*0.5,h*0.21,w*0.9,h*0.3,'bold','#fff');
      g.fillStyle='#6b3b1f'; g.fillRect(w*0.08,h*0.5,w*0.2,h*0.42); g.fillStyle='#d8b26a'; g.fillRect(w*0.1,h*0.55,w*0.16,h*0.08); ctFit(g,'Folger\u2019s',w*0.63,h*0.62,w*0.6,h*0.26,'bold italic','#8a1d1d'); ctFit(g,'MOUNTAIN GROWN COFFEE',w*0.63,h*0.84,w*0.6,h*0.13,'bold','#333'); } },
  { w:26, draw(g,w,h){ g.fillStyle='#f3eedc'; g.fillRect(0,0,w,h); g.fillStyle='#c9a27a'; g.beginPath(); g.ellipse(w*0.2,h*0.5,w*0.1,h*0.36,0,0,Math.PI*2); g.fill(); g.fillStyle='#3a2a22'; g.fillRect(w*0.12,h*0.15,w*0.16,h*0.12);
      ctFit(g,'The man ahead',w*0.64,h*0.32,w*0.6,h*0.24,'italic','#3a2a22'); ctFit(g,'is using Mollé',w*0.64,h*0.62,w*0.6,h*0.24,'bold italic','#9a2420'); ctFit(g,'BRUSHLESS SHAVE',w*0.64,h*0.86,w*0.6,h*0.12,'bold','#3a2a22'); } },
  { w:28, draw(g,w,h){ g.fillStyle='#f6f1e2'; g.fillRect(0,0,w,h); ctFit(g,'The greatest name',w*0.42,h*0.16,w*0.7,h*0.16,'italic','#333'); ctFit(g,'in bourbon',w*0.42,h*0.34,w*0.7,h*0.16,'italic','#333');
      ctFit(g,'OLD',w*0.42,h*0.55,w*0.5,h*0.22,'bold','#b8222a'); ctFit(g,'CROW',w*0.42,h*0.8,w*0.7,h*0.3,'bold','#b8222a');
      g.fillStyle='#a86b22'; g.fillRect(w*0.82,h*0.3,w*0.09,h*0.62); g.fillRect(w*0.845,h*0.1,w*0.04,h*0.22); g.fillStyle='#f3e6c0'; g.fillRect(w*0.825,h*0.5,w*0.08,h*0.22); } },
  { w:30, draw(g,w,h){ g.fillStyle='#e8eef6'; g.fillRect(0,0,w,h); g.strokeStyle='#1d3f8a'; g.lineWidth=h*0.05; g.strokeRect(h*0.04,h*0.04,w-h*0.08,h*0.92);
      ctFit(g,'IF YOU \u2665 THE METS -',w*0.42,h*0.33,w*0.74,h*0.26,'bold','#1d3f8a'); ctFit(g,'TAKE I-10 EAST',w*0.42,h*0.68,w*0.74,h*0.28,'bold','#1d3f8a');
      g.fillStyle='#fff'; g.beginPath(); g.arc(w*0.88,h*0.5,h*0.3,0,Math.PI*2); g.fill(); g.strokeStyle='#d8551f'; g.lineWidth=h*0.05; g.stroke(); ctFit(g,'NY',w*0.88,h*0.52,h*0.4,h*0.26,'bold','#1d3f8a'); } },
  { after:true, w:20, draw(g,w,h){ g.fillStyle='#e4e8ea'; g.fillRect(0,0,w,h); g.fillStyle='#b01e2e'; g.fillRect(0,h*0.72,w,h*0.28); ctFit(g,'Foley\u2019s',w*0.5,h*0.4,w*0.85,h*0.48,'bold italic','#b01e2e'); ctFit(g,'DOWNTOWN \u00b7 SHARPSTOWN',w*0.5,h*0.86,w*0.85,h*0.16,'bold','#fff'); } },
  { w:24, draw(g,w,h){ g.fillStyle='#e88c1e'; g.fillRect(0,0,w,h); g.fillStyle='#f6c85a'; g.fillRect(w*0.04,h*0.1,w*0.36,h*0.8); for(let k=0;k<3;k++){ g.fillStyle=['#c9875f','#8a5a3c','#e0b08a'][k]; g.beginPath(); g.arc(w*(0.1+k*0.1),h*0.4,h*0.12,0,Math.PI*2); g.fill(); g.fillStyle=['#2b5ea8','#c0392b','#2e7d32'][k]; g.fillRect(w*(0.07+k*0.1),h*0.55,w*0.06,h*0.3); }
      ctFit(g,'One of',w*0.7,h*0.33,w*0.5,h*0.34,'bold italic','#fff4d8'); ctFit(g,'a kind',w*0.7,h*0.7,w*0.5,h*0.34,'bold italic','#fff4d8'); } } ];
const CT_ADS_R=[
  { w:20, draw(g,w,h){ g.fillStyle='#f7f1dc'; g.fillRect(0,0,w,h); g.fillStyle='#c0262d'; g.fillRect(0,0,w,h*0.22); ctFit(g,'SUN LUCK HOUSE RESTAURANTS',w*0.5,h*0.11,w*0.92,h*0.16,'bold','#fff');
      ctFit(g,'Alfredo\u2019s',w*0.25,h*0.42,w*0.42,h*0.22,'bold italic','#7a1d1d'); ctFit(g,'DINE & DANCE',w*0.25,h*0.74,w*0.42,h*0.14,'bold','#333');
      g.fillStyle='#f2c21b'; g.fillRect(w*0.52,h*0.3,w*0.44,h*0.62); ctFit(g,'POLY-ASIAN',w*0.74,h*0.5,w*0.4,h*0.2,'bold','#b8222a'); ctFit(g,'GRAND OPENING',w*0.74,h*0.76,w*0.4,h*0.13,'bold','#333'); } },
  { w:24, draw(g,w,h){ g.fillStyle='#f4f6f8'; g.fillRect(0,0,w,h); ctFit(g,'First City National Bank of Houston',w*0.5,h*0.2,w*0.8,h*0.12,'italic','#555');
      g.fillStyle='#c4262e'; g.fillRect(w*0.12,h*0.4,h*0.32,h*0.18); g.fillStyle='#1d3f8a'; g.fillRect(w*0.12,h*0.6,h*0.32,h*0.18); ctFit(g,'FIRSTCITY',w*0.58,h*0.6,w*0.62,h*0.36,'bold italic','#1d3f8a'); } },
  { after:true, w:36, draw(g,w,h){ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#bfe3f3'); gr.addColorStop(1,'#eaf6fb'); g.fillStyle=gr; g.fillRect(0,0,w,h);
      g.fillStyle='#f4f4f4'; g.beginPath(); g.ellipse(w*0.2,h*0.62,w*0.13,h*0.07,0,0,Math.PI*2); g.fill(); g.fillRect(w*0.16,h*0.42,w*0.04,h*0.38); g.fillStyle='#1a5a9a'; g.fillRect(w*0.08,h*0.6,w*0.24,h*0.035);
      ctFit(g,'COLORADO SPRINGS',w*0.63,h*0.3,w*0.6,h*0.3,'bold','#163f7a'); ctFit(g,'FLY FRONTIER',w*0.63,h*0.7,w*0.5,h*0.26,'bold italic','#c4262e'); } },
  { w:28, draw(g,w,h){ g.fillStyle='#f3e9d6'; g.fillRect(0,0,w,h); ctFit(g,'BEEF.',w*0.2,h*0.22,w*0.36,h*0.24,'bold','#333'); ctFit(g,'WHY SPACE ALIENS',w*0.2,h*0.5,w*0.36,h*0.14,'bold','#333'); ctFit(g,'STEAL OUR COWS.',w*0.2,h*0.72,w*0.36,h*0.14,'bold','#333');
      g.fillStyle='#8a3524'; g.beginPath(); g.ellipse(w*0.68,h*0.52,w*0.24,h*0.34,0.1,0,Math.PI*2); g.fill(); g.fillStyle='#c46a50'; g.beginPath(); g.ellipse(w*0.66,h*0.5,w*0.18,h*0.22,0.1,0,Math.PI*2); g.fill(); g.strokeStyle='#f0d9b8'; g.lineWidth=h*0.04; for(let k=0;k<3;k++){ g.beginPath(); g.moveTo(w*(0.55+k*0.08),h*0.3); g.lineTo(w*(0.52+k*0.08),h*0.72); g.stroke(); } } },
  { w:24, draw(g,w,h){ g.fillStyle='#fbf4ee'; g.fillRect(0,0,w,h); g.fillStyle='#f2c7c7'; g.beginPath(); g.arc(w*0.3,h*0.42,h*0.22,0,Math.PI*2); g.fill(); g.fillStyle='#e4b04a'; g.beginPath(); g.moveTo(w*0.18,h*0.55); g.lineTo(w*0.42,h*0.55); g.lineTo(w*0.3,h*0.95); g.fill(); g.fillStyle='#c4262e'; g.beginPath(); g.arc(w*0.3,h*0.18,h*0.06,0,Math.PI*2); g.fill();
      ctFit(g,'ICE CREAM',w*0.72,h*0.4,w*0.48,h*0.26,'bold','#c4262e'); ctFit(g,'delicious any way!',w*0.72,h*0.72,w*0.48,h*0.14,'italic','#333'); } } ];
/* the two scoreboards and the navy wall between them */
function ctBoard(a0,a1,top,draw,name,snd){ const L=ctArc(a0,a1,CT.bOff), Wc=2048, Hc=Math.round(Wc*top/L), c=rCanvas(Wc,Hc), g=c.getContext('2d'); draw(g,Wc,Hc,Wc/L);
  const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  ctCurved(a0,a1,CT.bOff,0,top,new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.32,side:THREE.DoubleSide}),30);
  const back=new THREE.MeshLambertMaterial({color:0x1b2235}); ctCurved(a0,a1,CT.bOff+3,0,top,back,30);   // its back, 3 ft deep
  { const pos=[], idx=[], N=30; for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, [x0,y0]=f65P(a,CT.R(a)+CT.bOff), [x1,y1]=f65P(a,CT.R(a)+CT.bOff+3); pos.push(...W(x0,y0,top).toArray(), ...W(x1,y1,top).toArray()); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
    const gg=new THREE.BufferGeometry(); gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); gg.setIndex(idx); gg.computeVertexNormals(); scene.add(new THREE.Mesh(gg,new THREE.MeshLambertMaterial({color:0x2a3048,side:THREE.DoubleSide}))); }
  for(let a=a0;a<a1-0.01;a+=1){ const b=Math.min(a1,a+1), m=(a+b)/2, [x,y]=f65P(m,CT.R(m)+CT.bOff+1.5); f65Ob(x,y,0,top,(b-a)*Math.PI/180*CT.R(m)+0.6,3.2,snd,name); } }
function ctPhillips(g,W_,H,p){ g.fillStyle='#16224a'; g.fillRect(0,0,W_,H); const hd=H*0.24;
  g.fillStyle='#24468f'; g.fillRect(p*0.6,p*0.6,W_-p*1.2,hd); g.strokeStyle='#e9eef6'; g.lineWidth=p*0.35; g.strokeRect(p*0.6,p*0.6,W_-p*1.2,hd);
  { const cx=p*6.5, cy=p*0.6+hd/2, r=hd*0.42; g.fillStyle='#fff'; g.beginPath(); g.moveTo(cx-r,cy-r*0.85); g.lineTo(cx+r,cy-r*0.85); g.lineTo(cx+r*0.92,cy+r*0.2); g.lineTo(cx,cy+r); g.lineTo(cx-r*0.92,cy+r*0.2); g.closePath(); g.fill();
    g.fillStyle='#c4262e'; g.beginPath(); g.moveTo(cx-r*0.85,cy-r*0.72); g.lineTo(cx+r*0.85,cy-r*0.72); g.lineTo(cx+r*0.78,cy+r*0.15); g.lineTo(cx,cy+r*0.85); g.lineTo(cx-r*0.78,cy+r*0.15); g.closePath(); g.fill();
    ctTxt(g,'PHILLIPS',cx,cy-r*0.5,`bold ${r*0.26}px Arial`,'#fff'); ctTxt(g,'66',cx,cy+r*0.08,`bold ${r*0.75}px Arial`,'#fff'); }
  ctFit(g,'Hospitality on the Highway',W_*0.56,p*0.6+hd/2,W_*0.72,hd*0.55,'bold italic','#fff');
  const y0=hd+p*2.2; ctTxt(g,'AMERICAN',W_*0.27,y0,`bold ${p*1.9}px Arial Narrow, Arial`,'#f2c21b'); ctTxt(g,'NATIONAL',W_*0.75,y0,`bold ${p*1.9}px Arial Narrow, Arial`,'#f2c21b');
  g.fillStyle='#f2c21b'; g.fillRect(p*1.5,y0+p*1.2,W_*0.46,p*0.18); g.fillRect(W_*0.52,y0+p*1.2,W_*0.46,p*0.18);
  const AL=[['LOS ANGELES','MINNESOTA'],['DETROIT','WASHINGTON'],['KANSAS CITY','BOSTON'],['BALTIMORE','CLEVELAND']], NL=[['ST LOUIS','MILWAUKEE'],['LOS ANGELES','SAN FRANCISCO'],['NEW YORK','PHILADELPHIA'],['PITTSBURGH','CHICAGO']], r=mulberry(66);
  const col=(list,x0)=>list.forEach((pr,i)=>{ const y=y0+p*3.4+i*p*2.6; pr.forEach((tm,j)=>{ const x=x0+j*W_*0.235; ctTxt(g,tm,x,y,`bold ${p*1.15}px Arial Narrow, Arial`,'#e9eef6','left'); for(let k=0;k<2;k++){ g.fillStyle='#0b1230'; g.fillRect(x+W_*0.14+k*p*2.4,y-p*1,p*2,p*2); ctTxt(g,String(Math.floor(r()*10)),x+W_*0.14+k*p*2.4+p,y,`bold ${p*1.6}px Arial`,'#f6e7a8'); } }); });
  col(AL,p*1.5); col(NL,W_*0.52); g.fillStyle='rgba(255,255,255,.05)'; for(let x=0;x<W_;x+=p*4) g.fillRect(x,hd+p*0.6,1,H); }
function ctHBT(g,W_,H,p){ g.fillStyle='#16224a'; g.fillRect(0,0,W_,H); const hd=H*0.26;
  g.fillStyle='#f4f6f2'; g.fillRect(p*0.6,p*0.6,W_-p*1.2,hd); g.strokeStyle='#24468f'; g.lineWidth=p*0.3; g.strokeRect(p*0.6,p*0.6,W_-p*1.2,hd);
  ctFit(g,'Houston Bank & Trust',W_*0.5,p*0.6+hd*0.38,W_*0.86,hd*0.5,'bold','#14254f'); ctTxt(g,'1801 MAIN AT JEFFERSON',W_*0.42,p*0.6+hd*0.8,`bold ${hd*0.16}px Arial Narrow, Arial`,'#14254f'); ctTxt(g,'MEMBER F.D.I.C.',W_*0.84,p*0.6+hd*0.82,`bold ${hd*0.1}px Arial`,'#14254f');
  const bx=p*0.6, by=hd+p*1.4, bw=W_-p*1.2, bh=H-by-p*0.6; g.fillStyle='#3d6f73'; g.fillRect(bx,by,bw,bh);
  const Y=f=>by+bh*f, cE='#f6efc8', sm=`bold ${p*1.2}px Arial Narrow, Arial`;
  ctTxt(g,'HOUSTON',bx+p*3,Y(0.08),sm,cE); ctTxt(g,'VISITORS',bx+bw-p*3.2,Y(0.08),sm,cE);
  [['BALL',0.33,'0'],['STRIKE',0.5,'0'],['OUT',0.66,'0']].forEach(([s,f,v])=>{ ctTxt(g,s,bx+bw*f,Y(0.08),sm,cE); ctTxt(g,v,bx+bw*f,Y(0.2),`bold ${p*2}px Arial`,'#ffe9a0'); });
  for(let i=0;i<9;i++){ ctTxt(g,String(i+1),bx+bw*(0.34+i*0.055),Y(0.36),sm,cE); }
  ['CINCINNATI','HOUSTON'].forEach((tm,j)=>{ const y=Y(0.5+j*0.14); ctTxt(g,tm,bx+bw*0.2,y,sm,cE); for(let i=0;i<9;i++){ g.fillStyle='#0e1f22'; g.fillRect(bx+bw*(0.34+i*0.055)-p*0.9,y-p*0.9,p*1.8,p*1.8); if(i<4) ctTxt(g,String((i+j)%3===0?1:0),bx+bw*(0.34+i*0.055),y,`bold ${p*1.4}px Arial`,'#ffe9a0'); } });
  for(let k=0;k<6;k++){ const y=Y(0.22+k*0.13); ctTxt(g,String(k%3),bx+p*1.6,y,sm,'#ffe9a0'); ctTxt(g,String((k+1)%3),bx+bw-p*1.6,y,sm,'#ffe9a0'); }
  ctTxt(g,'AT BAT',bx+bw*0.2,Y(0.88),sm,cE); ctTxt(g,'24',bx+bw*0.33,Y(0.88),`bold ${p*2}px Arial`,'#ffe9a0'); ctTxt(g,'AVERAGE',bx+bw*0.62,Y(0.88),sm,cE); ctTxt(g,'.353',bx+bw*0.78,Y(0.88),`bold ${p*2}px Arial`,'#ffe9a0'); }
function ctNavy(g,W_,H,p){ g.fillStyle='#1a2552'; g.fillRect(0,0,W_,H); const r=mulberry(9); for(let x=0;x<W_;x+=p*4){ g.fillStyle=`rgba(255,255,255,${0.02+r()*0.03})`; g.fillRect(x,0,p*4,H); g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(x,0,2,H); } }
/* Texas flag cloth (moves with our waving US flag) */
function ctTexasMat(){ const W_=988, H_=520, c=rCanvas(W_,H_), x=c.getContext('2d'); x.fillStyle='#f4f2ec'; x.fillRect(0,0,W_,H_/2); x.fillStyle='#b3202e'; x.fillRect(0,H_/2,W_,H_/2); x.fillStyle='#22336b'; x.fillRect(0,0,W_/3,H_);
  x.fillStyle='#f6f4ee'; x.beginPath(); const cx=W_/6, cy=H_/2, r=H_*0.19; for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, rr=k%2?r*0.382:r; x.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a)); } x.closePath(); x.fill();
  x.fillStyle='#e9e6dc'; x.fillRect(0,0,14,H_); return new THREE.MeshPhongMaterial({map:rTex(c,{rep:false}), shininess:28, specular:0x262626, side:THREE.DoubleSide}); }
CT.flagA=[-4.9,4.9]; CT.flagH=88;
function ctFlagO(){ const out=CT.flagA.map(a=>{ const [x,y]=f65P(a,CT.R(a)+10); f65Ob(x,y,0,CT.flagH,1.3,1.3,'metal','the flag pole',{cyl:true}); return [x,y]; }); return {px:out[0][0], py:out[0][1], poleH:CT.flagH, k:1.5}; }
function ctTexasFlag(){ try{ if(!flag||!flag.mesh) return; const [ux,uy]=f65P(CT.flagA[0],CT.R(CT.flagA[0])+10), [tx,ty]=f65P(CT.flagA[1],CT.R(CT.flagA[1])+10);
  realFlagPole(tx,ty,CT.flagH); const m=new THREE.Mesh(flag.mesh.geometry,ctTexasMat()); m.frustumCulled=false; m.position.copy(W(tx,ty,0)).sub(W(ux,uy,0)); scene.add(m); }catch(e){ console.error('texas flag',e); } }
/* downtown Houston beyond center field, city lights all round the horizon */
function ctSkyline(){ const grp=new THREE.Group(), r=mulberry(1962);
  const winTex=(seed,lit)=>{ const c=rCanvas(128,512), g=c.getContext('2d'), q=mulberry(seed); g.fillStyle='#182030'; g.fillRect(0,0,128,512);
    for(let y=0;y<512;y+=16){ const row=q()<0.75; for(let x=0;x<128;x+=16){ const on=row?q()<lit+0.25:q()<lit*0.3; g.fillStyle=on?(q()<0.6?`rgba(255,${205+q()*30|0},${140+q()*40|0},${0.6+0.4*q()})`:`rgba(220,232,255,${0.5+0.4*q()})`):'#0f141e'; g.fillRect(x+2,y+3,12,10); } }
    g.fillStyle='rgba(0,0,0,.35)'; for(let x=0;x<128;x+=32) g.fillRect(x,0,2,512);
    const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; };
  const mats=[0,1,2,3,4,5].map(k=>new THREE.MeshBasicMaterial({map:winTex(200+k,0.3+0.05*k), color:0xe8e2d4, fog:false})), roof=new THREE.MeshBasicMaterial({color:0x06070a, fog:false}), red=new THREE.MeshBasicMaterial({color:0xff3322, fog:false});
  const tw=[[-1.5,3500,95,560],[1.2,3600,90,500],[3.6,3450,80,430],[-4.2,3550,100,380],[6.2,3500,75,340],[0.0,3350,70,320],[-6.4,3450,85,270],[8.4,3400,90,250],[2.4,3300,60,240],[-2.8,3350,70,210],[5.0,3300,55,200],[-8.6,3400,80,180],[10.5,3500,100,170],[-0.8,3650,110,420],[4.4,3700,95,470]];
  for(const [a,R,w,h] of tw){ const [x,y]=f65P(a,R), k=Math.floor(r()*6), mt=mats[k].clone(); mt.map=mats[k].map.clone(); mt.map.repeat.set(Math.max(1,Math.round(w/64)),h/256); mt.map.needsUpdate=true;
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w*0.8),[mt,mt,roof,roof,mt,mt]); m.position.copy(W(x,y,h/2-20)); m.lookAt(W(0,0,h/2-20)); grp.add(m);
    if(h>500){ const b=new THREE.Mesh(new THREE.SphereGeometry(3,8,6),red); b.position.copy(W(x,y,h-17)); grp.add(b); } }
  for(let k=0;k<70;k++){ const a=-75+r()*150, R=1700+r()*1900, w=60+r()*120, h=30+r()*80, [x,y]=f65P(a,R), mt=mats[k%6];
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w*0.8),[mt,mt,roof,roof,mt,mt]); m.position.copy(W(x,y,h/2-10)); m.lookAt(W(0,0,h/2-10)); grp.add(m); }
  { const c=rCanvas(4096,128), g=c.getContext('2d'), q=mulberry(713); g.clearRect(0,0,4096,128);
    for(let k=0;k<9000;k++){ const x=q()*4096, y=60+Math.pow(q(),2.2)*66, s=q()<0.9?1.2:2.2; g.fillStyle=q()<0.7?`rgba(255,${190+q()*50|0},${110+q()*60|0},${0.35+q()*0.6})`:`rgba(210,225,255,${0.3+q()*0.6})`; g.fillRect(x,y,s,s); }
    const gr=g.createLinearGradient(0,40,0,128); gr.addColorStop(0,'rgba(255,170,90,0)'); gr.addColorStop(1,'rgba(255,170,90,.10)'); g.fillStyle=gr; g.fillRect(0,40,4096,88);
    const t=rTex(c,{rep:false}); t.wrapS=THREE.RepeatWrapping; t.repeat.set(3,1);
    const ring=new THREE.Mesh(new THREE.CylinderGeometry(3700,3700,260,96,1,true),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.BackSide,fog:false,depthWrite:false}));
    ring.position.copy(W(0,0,60)); grp.add(ring); }
  scene.add(grp); }
/* foul-line grandstands: open, no roof */
function ctFoulStand(s,crowd,concrete){ const P0=s<0?WALLS.left[WALLS.left.length-1]:WALLS.right[0], P1=s<0?WALLS.left[0]:WALLS.right[WALLS.right.length-1], L=Math.hypot(P1[0]-P0[0],P1[1]-P0[1])+60;
  const u=[(P1[0]-P0[0])/(L-60),(P1[1]-P0[1])/(L-60)], n=[s*u[1],-s*u[0]], F=CT.foul, pos=[], uv=[], idx=[], NA=24, M=6;
  for(let i=0;i<=NA;i++){ const sa=L*i/NA; for(let j=0;j<=M;j++){ const d=0.6+(F.dep-0.6)*j/M; pos.push(...W(P0[0]+u[0]*sa+n[0]*d,P0[1]+u[1]*sa+n[1]*d,4+F.slope*d).toArray()); uv.push(sa/64,d*1.12/32); } }
  for(let i=0;i<NA;i++) for(let j=0;j<M;j++){ const k=i*(M+1)+j, k2=k+M+1; idx.push(k,k2,k+1, k+1,k2,k2+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,crowd));
  const pt=(sa,d,h)=>W(P0[0]+u[0]*sa+n[0]*d,P0[1]+u[1]*sa+n[1]*d,h), quad=(A,B,C,D,m)=>{ const gg=new THREE.BufferGeometry().setFromPoints([A,B,C,A,C,D]); gg.computeVertexNormals(); scene.add(new THREE.Mesh(gg,m)); };
  const top=4+F.slope*F.dep+1.6; quad(pt(0,F.dep+1,0),pt(L,F.dep+1,0),pt(L,F.dep+1,top),pt(0,F.dep+1,top),concrete);   // back wall
  for(let sa=30;sa<L-10;sa+=45){ const w=3; const a0=pt(sa-w/2,0.8,4.05), a1=pt(sa+w/2,0.8,4.05), b0=pt(sa-w/2,F.dep,4+F.slope*F.dep+0.05), b1=pt(sa+w/2,F.dep,4+F.slope*F.dep+0.05); quad(a0,a1,b1,b0,CT.aisleM||concrete); }   // aisles
  return {P0,u,n,L}; }
/* colt crowd (DW 2026-12-18 "look like the picture"): packed, colourful 1960s crowd on low bleacher rows */
function ctCrowdTex(seed){ const c=rCanvas(1024,512), g=c.getContext('2d'), r=mulberry(seed||5), rows=14, rh=512/rows;
  g.fillStyle='#4a3a30'; g.fillRect(0,0,1024,512);
  const shirts=[[236,234,226],[236,234,226],[228,226,214],[200,210,222],[170,190,215],[150,160,170],[205,190,160],[120,95,75],[90,70,60],[60,72,110],[190,70,60],[215,185,90],[110,140,95],[235,220,190],[180,175,200]];
  for(let j=0;j<rows;j++){ const y0=j*rh; g.fillStyle='#5b4a3e'; g.fillRect(0,y0+rh*0.82,1024,rh*0.18);
    for(let x=r()*4;x<1024;x+=8+r()*4){ if(r()<0.04) continue; const sh=shirts[Math.floor(r()*shirts.length)], k=0.82+r()*0.25, bw=8+r()*3;
      g.fillStyle=`rgb(${Math.min(255,sh[0]*k)|0},${Math.min(255,sh[1]*k)|0},${Math.min(255,sh[2]*k)|0})`; g.fillRect(x,y0+rh*0.36,bw,rh*0.5);
      g.fillStyle='rgba(0,0,0,.18)'; g.fillRect(x+bw-2,y0+rh*0.36,2,rh*0.5);
      const sk=r(); g.fillStyle=sk<0.12?'#5a3e2e':sk<0.25?'#b98a66':`rgb(${215+r()*25|0},${168+r()*30|0},${135+r()*25|0})`; g.beginPath(); g.arc(x+bw/2,y0+rh*0.28,3.6,0,Math.PI*2); g.fill();
      const hat=r(); if(hat<0.18){ g.fillStyle=hat<0.08?'#e8e4d8':hat<0.13?'#3a3430':'#7a1f22'; g.fillRect(x+bw/2-4.5,y0+rh*0.16,9,3); } } }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
async function ctBuild(){ const glowTex=makeGlow();
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x0b0c0d); }catch(e){}
  { const pos=[], idx=[], N=120; for(let i=0;i<=N;i++){ const a=-48+96*i/N, R=CT.R(a)+0.25, [x0,y0]=f65P(a,R), [x1,y1]=f65P(a,R+420); pos.push(...W(x0,y0,0.06).toArray(), ...W(x1,y1,0.06).toArray()); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x141517})); m.renderOrder=0; scene.add(m); }
  const crowd=new THREE.MeshBasicMaterial({map:ctCrowdTex(31), color:0xf2efe8}), crowd2=new THREE.MeshBasicMaterial({map:ctCrowdTex(47), color:0xf2efe8});
  const concrete=new THREE.MeshLambertMaterial({color:0x3a3c3e, side:THREE.DoubleSide, emissive:0x0c0c0c}), aisle=new THREE.MeshLambertMaterial({color:0x8a5a40, side:THREE.DoubleSide, emissive:0x2a160c}), ledge=new THREE.MeshLambertMaterial({color:0x9a6a48, side:THREE.DoubleSide, emissive:0x2a1a10}), teal=new THREE.MeshLambertMaterial({color:0x2b4c45, side:THREE.DoubleSide, emissive:0x061210});
  for(const s of [-1,1]){ const a0=s<0?-CT.aE:CT.aS, a1=s<0?-CT.aS:CT.aE;
    ctBank(a0,a1,s<0?crowd:crowd2,40);
    for(let a=CT.aS+3.4;a<CT.aE-1;a+=5.0) ctAisle(s*a,aisle);
    ctStrip(a0,a1,()=>0.5,a=>fenceH(Math.max(-45,Math.min(45,a))),a=>CT.hF(a),ledge,50);              // front of the bleachers above the wall
    ctStrip(a0,a1,a=>CT.dep(a)+0.5,()=>0,a=>CT.back(a),concrete,50);                                    // back wall
    ctEndWall(s*CT.aS,concrete); }
  CT.aisleM=aisle; CT.fs=[ctFoulStand(-1,crowd2,concrete), ctFoulStand(1,crowd,concrete)];
  ctAdStrip(-41.6,-CT.aW,-22.5,CT_ADS_L,String(PARK.LC)); ctAdStrip(CT.aW,41.6,22.5,CT_ADS_R,String(PARK.RC));
  ctBoard(CT.bL0,CT.bL1,CT.bTop,ctPhillips,'the Phillips 66 scoreboard','metal');
  ctBoard(CT.bL1,CT.bR0,CT.cTop,ctNavy,'the center field wall','wood');
  ctBoard(CT.bR0,CT.bR1,CT.bTop,ctHBT,'the Houston Bank & Trust scoreboard','metal');
  for(const [a0,a1] of [[-CT.aW,CT.bL0],[CT.bR1,CT.aW]]) ctCurved(a0,a1,CT.bOff,0,CT.bTop,new THREE.MeshLambertMaterial({color:0x1a2552,side:THREE.DoubleSide}),4);   // fill to the bleachers
  { const L=ctArc(-CT.bR0,CT.bR0,-0.32), Wc=2048, Hc=Math.round(Wc*8.6/L), c=rCanvas(Wc,Hc), g=c.getContext('2d'), p=Wc/L; g.fillStyle='#1a2552'; g.fillRect(0,0,Wc,Hc); ctNum(g,String(PARK.CF),Wc/2,Hc*0.5,7.4*p,'#ffffff'); const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
    ctCurved(-CT.bR0,CT.bR0,-0.32,0.7,9.3,new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),20);
    for(const [a0,a1] of [[CT.bL0,CT.bL1],[CT.bR0,CT.bR1],[-CT.aW,CT.bL0],[CT.bR1,CT.aW]]) ctCurved(a0,a1,-0.32,0.7,9.3,new THREE.MeshLambertMaterial({color:0x1a2552,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),12); }   // the center of the wall is navy like the boards above it
  f65Tower(-18.5,CT.R(-18.5)+CT.dep(-18.5)+18,150,glowTex); f65Tower(17.5,CT.R(17.5)+CT.dep(17.5)+18,150,glowTex);
  f65Tower(-62,520,130,glowTex); f65Tower(62,520,130,glowTex);
  ctSkyline();
  window.__chCleared=ctCleared; }
/* where a ball meets the bleachers or the foul grandstands (gone), the back wall (gone) */
function ctGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), a=Math.atan2(B.x,B.y)*180/Math.PI, rB=Math.hypot(B.x,B.y), rA=Math.hypot(A.x,A.y), aA=Math.atan2(A.x,A.y)*180/Math.PI;
    const lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    if(!noObs && rB>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if(f65ObHit(ob,x,y,h)) return Object.assign(lerp(f,ob.name),{ob:true,sound:ob.sound,dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]}); } }
    if(Math.abs(a)>=CT.aS+CT.lean*Math.max(0,Math.min(1,(rB-CT.R(a))/CT.dep(a))) && Math.abs(a)<=CT.aE){ const R=CT.R(a), dB=rB-R, dA=rA-CT.R(aA), dep=CT.dep(a);
      if(dB>=0.5 && dB<=dep && B.h<=CT.sH(a,dB)) return lerp(1,'the bleachers');
      if(dA<=dep+0.5 && dB>dep+0.5){ const f=(dep+0.5-dA)/Math.max(1e-6,dB-dA), h=A.h+(B.h-A.h)*f; if(h<=CT.back(a)) return lerp(f,'the back wall'); } }
    for(const fs of (CT.fs||[])){ const d=(B.x-fs.P0[0])*fs.n[0]+(B.y-fs.P0[1])*fs.n[1], s=(B.x-fs.P0[0])*fs.u[0]+(B.y-fs.P0[1])*fs.u[1], dA=(A.x-fs.P0[0])*fs.n[0]+(A.y-fs.P0[1])*fs.n[1], F=CT.foul;
      if(s<0 || s>fs.L) continue;
      if(dA<0.6 && d>=0.6 && A.h+(B.h-A.h)*Math.max(0,Math.min(1,(0.6-dA)/Math.max(1e-6,d-dA)))<4) break;
      if(d>=0.6 && d<=F.dep && B.h<=4+F.slope*d) return lerp(1,'the crowd'); } }
  return null; }
/* the live call: "He cleared ..." only when it leaves the park */
function ctCleared(path){ if(!path||path.length<2) return null;
  for(let i=1;i<path.length;i++){ const [x0,y0,z0]=path[i-1], [x1,y1,z1]=path[i], a=Math.atan2(x1,y1)*180/Math.PI, r0=Math.hypot(x0,y0), r1=Math.hypot(x1,y1);
    if(Math.abs(a)<CT.aW){ const R=CT.R(a)+CT.bOff+3; if(r0<R && r1>=R) return a<CT.bL1?'the Phillips 66 scoreboard':a<CT.bR0?'the center field wall':a<CT.bR1?'the Houston Bank & Trust scoreboard':'the scoreboard'; }
    else if(Math.abs(a)>=CT.aS+CT.lean && Math.abs(a)<=CT.aE){ const R=CT.R(a)+CT.dep(a)+0.5; if(r0<R && r1>=R) return 'the bleachers'; } }
  return null; }
/* ==== aub 2026-12-18 (DW): Auburn Park (Chicago) built in 3D from his day picture ====
   A 12 ft weathered wood fence with 13 painted signs (6 in left, AUBURN LUMBER CO. in center, 6 in right), wooden bleachers full of fans down both lines.
   Behind left: grass banks and the river, a footpath, tan brick buildings. Behind center and right: the street with the trolley tracks, two streetcars,
   telephone poles, brick apartment buildings and frame houses, trees, the city further out. Our own waving flag on a pole in right center.
   Ball rules (DW, like Fenway 1965): the wood fence thuds; everything behind the fence can be hit (houses and poles thud, brick buildings thud dull,
   streetcars clang, trees rustle) and the ball drops after; a ball into the river splashes and is gone; a ball into the crowd is gone. */
const AUB={ obs:[], H:12 };
AUB.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
AUB.st0=a=>a<-12?30+(-12-a)*3:30;                        // near curb of the street, ft behind the fence (it bends away behind left center); close, so a long home run can reach it
AUB.st1=a=>AUB.st0(a)+34;                                 // far curb
function aubOb(x,y,h0,h1,w,d,sound,name,o){ AUB.obs.push(Object.assign({x,y,h0,h1,w,d,sound,name},o||{})); }
function aubNoiseCanvas(w,h,base,amt,seed,streak){ const c=rCanvas(w,h), g=c.getContext('2d'), r=mulberry(seed||1); g.fillStyle=base; g.fillRect(0,0,w,h);
  for(let k=0;k<w*h/60;k++){ const v=r()-0.5; g.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)*amt})`; g.fillRect(r()*w,r()*h,streak?1+r()*2:2+r()*4,streak?3+r()*10:2+r()*4); } return c; }
/* weathered grey-brown board fence */
function aubWood(){ if(R_.aubw) return R_.aubw; const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(1933);
  g.fillStyle='#7a6a58'; g.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=26){ const v=(r()-0.5)*40; g.fillStyle=`rgb(${122+v|0},${107+v*0.9|0},${88+v*0.8|0})`; g.fillRect(x,0,26,512);
    g.fillStyle='rgba(30,22,14,.75)'; g.fillRect(x,0,2,512); g.fillStyle='rgba(255,245,225,.08)'; g.fillRect(x+2,0,1,512); }
  for(let k=0;k<6000;k++){ const v=r()-0.5; g.fillStyle=`rgba(${v>0?235:20},${v>0?225:14},${v>0?205:8},${Math.abs(v)*0.16})`; g.fillRect(r()*512,r()*512,1+r()*1.5,6+r()*30); }   // grain
  for(let k=0;k<40;k++){ const x=r()*512, y=r()*512; g.fillStyle='rgba(40,28,18,.5)'; g.beginPath(); g.ellipse(x,y,2+r()*2,3+r()*4,0,0,Math.PI*2); g.fill(); }   // knots
  for(let y=96;y<512;y+=256){ g.fillStyle='rgba(30,22,14,.35)'; g.fillRect(0,y,512,10); }   // the rails behind show through as a darker band
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide}); m.userData.panelFt=14; return R_.aubw=m; }
/* the painted signs on the fence */
function aubSignCanvas(s,wFt,hFt){ const W2=1400, H2=Math.round(W2*hFt/wFt), c=rCanvas(W2,H2), g=c.getContext('2d'), r=mulberry(s.seed||5);
  g.fillStyle=s.bg; g.fillRect(0,0,W2,H2); g.strokeStyle=s.bd||s.fg; g.lineWidth=H2*0.045; g.strokeRect(H2*0.05,H2*0.05,W2-H2*0.1,H2-H2*0.1);
  g.textAlign='center'; g.textBaseline='middle'; const L=s.lines;
  L.forEach((ln,i)=>{ const [txt,sz,font,col]=ln, y=H2*(s.ys?s.ys[i]:(i+0.5)/L.length); let px=H2*sz; g.font=`${font||'bold'} ${px}px ${s.face||'Georgia, serif'}`;
    while(g.measureText(txt).width>W2*0.88 && px>8){ px*=0.94; g.font=`${font||'bold'} ${px}px ${s.face||'Georgia, serif'}`; }
    g.fillStyle=col||s.fg; g.fillText(txt,W2/2+(s.xo||0)*W2,y); });
  if(s.arrow){ g.fillStyle=s.fg; const y=H2*0.62, x=W2*0.86; g.beginPath(); g.moveTo(x,y-H2*0.09); g.lineTo(x+H2*0.12,y); g.lineTo(x,y+H2*0.09); g.fill(); g.fillRect(x-H2*0.16,y-H2*0.035,H2*0.17,H2*0.07); }
  // sun-faded paint, flaking, board seams showing through
  for(let x=0;x<W2;x+=W2/(wFt/0.55)){ g.fillStyle='rgba(20,14,8,.28)'; g.fillRect(x,0,2,H2); }
  for(let k=0;k<3500;k++){ const v=r(); g.fillStyle=v<0.6?`rgba(240,232,214,${r()*0.10})`:`rgba(60,45,30,${r()*0.12})`; g.fillRect(r()*W2,r()*H2,2+r()*14,1+r()*4); }
  for(let k=0;k<70;k++){ g.fillStyle=`rgba(120,104,84,${0.35+r()*0.4})`; g.beginPath(); g.ellipse(r()*W2,r()*H2,3+r()*14,2+r()*6,r()*3,0,Math.PI*2); g.fill(); }
  return c; }
const AUB_SIGNS=[
  { a:[-42.6,-37.3], bg:'#2f5a3a', fg:'#efe6c8', lines:[['AUBURN PARK BANK',0.36],['SAVE WITH US',0.22]], ys:[0.38,0.74] },
  { a:[-37.0,-31.7], bg:'#1f2f4f', fg:'#f2efe6', lines:[['CHICAGO DEFENDER',0.33],['READ THE NEWS',0.22]], ys:[0.38,0.74] },
  { a:[-31.4,-26.1], bg:'#24324c', fg:'#f2efe6', lines:[["OAKLEY'S",0.30],['PHARMACY',0.30],['79TH ST.',0.17]], ys:[0.26,0.55,0.8] },
  { a:[-25.8,-20.5], bg:'#8a2a22', fg:'#f3e9d2', lines:[['THE LEADER',0.32],['CLOTHING CO.',0.30]], ys:[0.36,0.70] },
  { a:[-20.2,-14.9], bg:'#2c5a38', fg:'#efe6c8', lines:[["WM. J. SCHORLING'S",0.25],['PARK',0.40]], ys:[0.33,0.70] },
  { a:[-14.6,-9.3], bg:'#ece5d2', fg:'#2a2420', lines:[['NEGRO BASEBALL',0.25],['ALL STAR GAME',0.20],['SATURDAY',0.17]], ys:[0.27,0.56,0.82] },
  { a:[-8.8,8.8], bg:'#6a6a3c', fg:'#f1ead2', bd:'#e8dfc0', lines:[['AUBURN LUMBER CO.',0.62]], face:'"Arial Black", Impact, Arial, sans-serif', font:'900' },
  { a:[9.3,14.6], bg:'#d8c58e', fg:'#2b2216', lines:[['SOUTH SIDE',0.32],['COAL & WOOD',0.27]], ys:[0.38,0.72] },
  { a:[14.9,20.2], bg:'#1f2a36', fg:'#f2ecdc', lines:[["PERRY'S",0.36],['RESTAURANT',0.26],['CHICKEN & STEAKS',0.13]], ys:[0.28,0.6,0.84] },
  { a:[20.5,25.8], bg:'#1d2c4c', fg:'#f2ecdc', lines:[['AUBURN THEATRE',0.27],['VAUDEVILLE DAILY',0.19]], ys:[0.4,0.74] },
  { a:[26.1,31.4], bg:'#b3201f', fg:'#fbf3e6', lines:[['DRINK',0.15,'bold'],['Coca-Cola',0.46,'italic bold'],['5\u00a2 IN BOTTLES',0.14]], ys:[0.2,0.52,0.84], face:'Georgia, "Times New Roman", serif' },
  { a:[31.7,37.0], bg:'#efe7d3', fg:'#1e3d24', lines:[["WRIGLEY'S",0.30,'bold',"#b3201f"],['SPEARMINT GUM',0.22],['FOR THE TEETH',0.15]], ys:[0.27,0.57,0.82], arrow:true },
  { a:[37.3,42.6], bg:'#1d3550', fg:'#f2ecdc', lines:[['THE FAIR STORE',0.28],["CHICAGO'S GREATEST",0.18]], ys:[0.38,0.74] } ];
function aubSigns(){ const h0=2.4, h1=11.3;
  AUB_SIGNS.forEach((s,k)=>{ s.seed=40+k; const N=Math.max(6,Math.round((s.a[1]-s.a[0])*1.5)), pos=[], uv=[], idx=[]; let w=0, prev=null;
    for(let i=0;i<=N;i++){ const a=s.a[0]+(s.a[1]-s.a[0])*i/N, [x,y]=f65P(a,AUB.R(a)-0.22); if(prev) w+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y]; pos.push(...W(x,y,h0).toArray(), ...W(x,y,h1).toArray()); uv.push(i/N,0, i/N,1); if(i<N){ const q=i*2; idx.push(q,q+2,q+1, q+1,q+2,q+3); } }
    const t=rTex(aubSignCanvas(s,w,h1-h0),{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-3, polygonOffsetUnits:-3}))); }); }
/* a flat polar ribbon on the ground: angles a0..a1, from R(a)+o0(a) to R(a)+o1(a) */
function aubGround(a0,a1,o0,o1,h,mat,N,uS){ const pos=[], uv=[], idx=[]; let s=0, prev=null; uS=uS||40;
  for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, R=AUB.R(a), [x0,y0]=f65P(a,R+o0(a)), [x1,y1]=f65P(a,R+o1(a)); if(prev) s+=Math.hypot(x0-prev[0],y0-prev[1]); prev=[x0,y0];
    pos.push(...W(x0,y0,h).toArray(), ...W(x1,y1,h).toArray()); uv.push(s/uS,0, s/uS,(o1(a)-o0(a))/uS); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); scene.add(m); return m; }
/* a ribbon on the ground along a world polyline (river, footpath) */
function aubPath(pts,wid,h,mat,uS){ const pos=[], uv=[], idx=[]; let s=0; uS=uS||40;
  for(let i=0;i<pts.length;i++){ const p=pts[i], q=pts[Math.min(pts.length-1,i+1)], o=pts[Math.max(0,i-1)], dx=q[0]-o[0], dy=q[1]-o[1], L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L, w=(typeof wid==='function'?wid(i/(pts.length-1)):wid)/2;
    if(i) s+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]); pos.push(...W(p[0]+nx*w,p[1]+ny*w,h).toArray(), ...W(p[0]-nx*w,p[1]-ny*w,h).toArray()); uv.push(0,s/uS, 2*w/uS,s/uS); if(i<pts.length-1){ const k=i*2; idx.push(k,k+1,k+2, k+1,k+3,k+2); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); scene.add(m); return m; }
function aubSmooth(P,n){ const out=[]; for(let i=0;i<P.length-1;i++){ const p0=P[Math.max(0,i-1)], p1=P[i], p2=P[i+1], p3=P[Math.min(P.length-1,i+2)];
    for(let k=0;k<n;k++){ const t=k/n, t2=t*t, t3=t2*t; out.push([0,1].map(j=>0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3))); } } out.push(P[P.length-1]); return out; }
/* daytime brick building: rows of windows with white sills */
function aubBldgTex(seed,col,floors,cols,store){ const c=rCanvas(256,256), g=c.getContext('2d'), r=mulberry(seed); g.fillStyle=col; g.fillRect(0,0,256,256);
  for(let k=0;k<2200;k++){ g.fillStyle=`rgba(${r()<0.5?0:255},${r()<0.5?0:240},${r()<0.5?0:220},${r()*0.09})`; g.fillRect(r()*256,r()*256,5,2); }
  const fh=256/floors, cw=256/cols;
  for(let f=0;f<floors;f++) for(let i=0;i<cols;i++){ const x=i*cw+cw*0.28, y=f*fh+fh*0.22, w=cw*0.44, h=fh*0.56;
    if(store && f===floors-1){ g.fillStyle='#2a3036'; g.fillRect(i*cw+cw*0.08,y-fh*0.05,cw*0.84,h+fh*0.12); g.fillStyle='rgba(170,190,205,.35)'; g.fillRect(i*cw+cw*0.1,y,cw*0.8,h*0.5); continue; }
    g.fillStyle='#e9e3d4'; g.fillRect(x-2,y-2,w+4,h+5); g.fillStyle=r()<0.15?'#4b5560':'#1c2228'; g.fillRect(x,y,w,h); g.fillStyle='rgba(170,195,215,.28)'; g.fillRect(x,y,w,h*0.45); g.fillStyle='#e9e3d4'; g.fillRect(x,y+h*0.48,w,2); }
  g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(0,0,256,5);
  return rTex(c); }
function aubBox(x,y,h,w,d,ht,mat,face){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,ht,d),mat); m.position.copy(W(x,y,h+ht/2)); if(face==null) m.lookAt(W(0,0,h+ht/2)); else { m.lookAt(W(x+face[0],y+face[1],h+ht/2)); } scene.add(m); return m; }
function aubBuilding(a,off,w,d,ht,seed,col,o){ o=o||{}; const [x,y]=f65P(a,AUB.R(a)+off), fl=Math.max(2,Math.round(ht/11)), t=aubBldgTex(seed,col,fl,Math.max(3,Math.round(w/10)),o.store);
  t.wrapS=THREE.ClampToEdgeWrapping; const side=new THREE.MeshLambertMaterial({map:t}), t2=aubBldgTex(seed+1,col,fl,Math.max(3,Math.round(d/10))), sd=new THREE.MeshLambertMaterial({map:t2}), top=new THREE.MeshLambertMaterial({color:0x3c3632});
  aubBox(x,y,0,w,d,ht,[sd,sd,top,top,side,side]);
  const cor=new THREE.MeshLambertMaterial({color:new THREE.Color(col).multiplyScalar(0.75)}); aubBox(x,y,ht,w+1.2,d+1.2,1.6,cor);   // cornice
  if(o.chim){ const [cx,cy]=f65P(a+o.chim,AUB.R(a)+off+d*0.2); aubBox(cx,cy,ht,3,3,9,new THREE.MeshLambertMaterial({color:0x6a3a2c})); }
  aubOb(x,y,0,ht+1.6,w,d,'concrete',o.name||'a building',{win:{fl,cols:Math.max(3,Math.round(w/10)),store:!!o.store,ht}}); }
/* frame house with a gable roof and a front porch */
function aubHouse(a,off,w,d,h,col,roof,seed){ const [x,y]=f65P(a,AUB.R(a)+off), r=mulberry(seed);
  const c=rCanvas(256,256), g=c.getContext('2d'); g.fillStyle=col; g.fillRect(0,0,256,256);
  for(let yy=0;yy<256;yy+=8){ g.fillStyle='rgba(0,0,0,.09)'; g.fillRect(0,yy,256,1.5); }   // clapboard siding
  for(const [wx,wy] of [[40,40],[150,40],[40,150],[150,150]]){ g.fillStyle='#f4f1ea'; g.fillRect(wx-4,wy-4,64,82); g.fillStyle='#232a30'; g.fillRect(wx,wy,56,74); g.fillStyle='#f4f1ea'; g.fillRect(wx+26,wy,4,74); g.fillRect(wx,wy+35,56,4); }
  const t=rTex(c,{rep:false}), wall=new THREE.MeshLambertMaterial({map:t}), side=new THREE.MeshLambertMaterial({color:new THREE.Color(col).multiplyScalar(0.85)}), top=new THREE.MeshLambertMaterial({color:roof});
  aubBox(x,y,0,w,d,h,[side,side,top,top,wall,side]);
  // gable roof: a prism, ridge across the front
  const rh=w*0.42, sh=new THREE.Shape(); sh.moveTo(-d/2-1.5,0); sh.lineTo(0,rh); sh.lineTo(d/2+1.5,0); sh.lineTo(-d/2-1.5,0);
  const rg=new THREE.ExtrudeGeometry(sh,{depth:w+2,bevelEnabled:false}); rg.translate(0,0,-(w+2)/2); rg.rotateY(Math.PI/2);
  const rm=new THREE.Mesh(rg,new THREE.MeshLambertMaterial({color:roof})); rm.position.copy(W(x,y,h)); rm.lookAt(W(0,0,h)); scene.add(rm);
  // front gable end (the triangle over the front wall)
  { const tg=new THREE.Shape(); tg.moveTo(-w/2,0); tg.lineTo(0,rh*0.92); tg.lineTo(w/2,0); tg.lineTo(-w/2,0); const m=new THREE.Mesh(new THREE.ShapeGeometry(tg),side); const [fx,fy]=f65P(a,AUB.R(a)+off-d/2-0.05); m.position.copy(W(fx,fy,h)); m.lookAt(W(0,0,h)); scene.add(m); }
  // porch: a floor, a roof and posts
  { const [px,py]=f65P(a,AUB.R(a)+off-d/2-4); const pm=new THREE.MeshLambertMaterial({color:0xece8de}); aubBox(px,py,0,w*0.9,8,1.5,pm); aubBox(px,py,9,w*0.95,9,0.8,new THREE.MeshLambertMaterial({color:roof}));
    for(const s of [-0.42,0,0.42]){ const [qx,qy]=f65P(a+Math.atan2(s*w,AUB.R(a)+off)*180/Math.PI,AUB.R(a)+off-d/2-7.6); aubBox(qx,qy,1.5,0.6,0.6,7.5,pm); } }
  aubOb(x,y,0,h+rh,w+2,d+3,'wood','a house',{win:{house:true,ht:h,w}}); void r; }
/* the streetcar: cream and red, a row of windows, a trolley pole up to the wire */
function aubStreetcar(a,off,tx){ const [x,y]=f65P(a,AUB.R(a)+off), L=46, Wd=8.6, H=11;
  const c=rCanvas(1024,256), g=c.getContext('2d'); g.fillStyle='#e8dcc0'; g.fillRect(0,0,1024,256); g.fillStyle='#b8452c'; g.fillRect(0,150,1024,106); g.fillStyle='#7a2d1e'; g.fillRect(0,146,1024,8); g.fillRect(0,236,1024,20);
  for(let i=0;i<12;i++){ const wx=40+i*80; g.fillStyle='#2b3138'; g.fillRect(wx,40,58,88); g.fillStyle='rgba(180,200,215,.35)'; g.fillRect(wx,40,58,34); }
  g.fillStyle='#e8dcc0'; g.font='bold 34px Georgia, serif'; g.textAlign='center'; g.fillText('AUBURN PARK  \u2022  79TH ST.',512,200); g.fillStyle='#3a3a3a'; g.fillRect(0,0,1024,14);
  const t=rTex(c,{rep:false}), side=new THREE.MeshLambertMaterial({map:t});
  const ec=rCanvas(256,256), eg=ec.getContext('2d'); eg.fillStyle='#e8dcc0'; eg.fillRect(0,0,256,256); eg.fillStyle='#b8452c'; eg.fillRect(0,150,256,106); eg.fillStyle='#2b3138'; eg.fillRect(40,40,176,88); eg.fillStyle='#f3e6b0'; eg.beginPath(); eg.arc(128,200,16,0,Math.PI*2); eg.fill();
  const end=new THREE.MeshLambertMaterial({map:rTex(ec,{rep:false})}), roof=new THREE.MeshLambertMaterial({color:0x5a5650});
  const th=Math.atan2(x,y)+Math.PI/2, ux=Math.sin(th), uy=Math.cos(th);   // along the street
  const m=aubBox(x,y,1.2,L,Wd,H,[end,end,roof,roof,side,side]);
  aubBox(x,y,H+1.2,L-6,Wd-2.4,1.4,roof);   // clerestory
  for(const s of [-1,1]) aubBox(x+ux*s*L*0.33,y+uy*s*L*0.33,0,7,6,1.3,new THREE.MeshLambertMaterial({color:0x222222}));   // trucks
  { const bx=x-ux*L*0.3, by=y-uy*L*0.3; aubRod(W(bx,by,H+2.6),W(bx+ux*13,by+uy*13,19),0.12,new THREE.MeshLambertMaterial({color:0x2a2a2a})); }   // trolley pole up to the wire
  aubOb(x,y,0,H+3,L,Wd,'metal','the streetcar',{along:[ux,uy]}); void tx; return m; }
function aubRod(A,B,rad,mat){ const L=A.distanceTo(B), m=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,L,6),mat); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize()); scene.add(m); return m; }
/* wood telephone poles along the far curb with cross arms, wires between them; the trolley wire over the street */
function aubPoles(){ const pm=new THREE.MeshLambertMaterial({color:0x5a4634}), tops=[], wire=[], H=34;
  for(let a=-21;a<=58;a+=6.5){ const [x,y]=f65P(a,AUB.R(a)+AUB.st1(a)+6);
    aubRod(W(x,y,0),W(x,y,H),0.55,pm); aubBox(x,y,H-3,9,0.5,0.5,pm); tops.push([x,y,H-2.6]); aubOb(x,y,0,H,1.3,1.3,'wood','a telephone pole',{cyl:true});
    const [sx,sy]=f65P(a,AUB.R(a)+AUB.st0(a)+19); wire.push(W(sx,sy,19)); aubRod(W(x,y,20),W(sx,sy,19.4),0.06,new THREE.MeshBasicMaterial({color:0x2a2a2a})); }
  const P=[]; for(let i=1;i<tops.length;i++){ const A=tops[i-1], B=tops[i]; for(const [dz,ds] of [[0,-3.5],[0,3.5],[-1.6,0]]){ P.push(W(A[0],A[1],A[2]+dz),W(B[0],B[1],B[2]+dz)); void ds; } }
  for(let i=1;i<wire.length;i++) P.push(wire[i-1],wire[i]);
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(P),new THREE.LineBasicMaterial({color:0x2a2a2a}))); }
/* trees 2026-12-19 (DW: "get the real trees from the original griffith and auburn pics"): the trees are cut out of DW's own Griffith Stadium and
   Auburn Park pictures (media/trees.js, loaded only for those two parks) and drawn as camera-facing picture cards, cheaper than the old ball-shaped
   leaves. card: hgt = card height in tree sizes (x s ft), bot = card bottom above the ground (crown-only pictures get a trunk under them). */
const TREES={ tex:{}, set:null, sets:{ aub:['a_big','a_top','a_b3l','a_b3r'], grif:['g_round','g_willow','g_round','g_round'] },
  card:{ g_willow:{hgt:30,bot:0}, g_round:{hgt:22,bot:11}, a_big:{hgt:34,bot:12}, a_top:{hgt:27,bot:15}, a_b3l:{hgt:27,bot:15}, a_b3r:{hgt:25,bot:15} } };
async function treesReady(set){ TREES.set=null; try{
  if(!(window.__MEDIA||{}).tree_a_big) await new Promise(res=>window.__loadJS('media/trees.js'+window.__AV('media/trees.js'),res,res));
  const M=window.__MEDIA||{}; for(const k of TREES.sets[set]){ if(!M['tree_'+k]) return; if(!TREES.tex[k]){ const t=await loadTex(M['tree_'+k]); t.generateMipmaps=true; TREES.tex[k]=t; } }
  TREES.set=set; }catch(e){ console.error('trees',e); } }
function treeCard(x,y,s,seed){ const r=mulberry(seed+77), L=TREES.sets[TREES.set], k=L[Math.floor(r()*L.length)%L.length], tex=TREES.tex[k], C=TREES.card[k];
  const h=C.hgt*s*(0.92+r()*0.16), w=h*tex.image.width/tex.image.height, z0=C.bot*s;
  if(z0>0){ const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.55*s,0.9*s,z0+h*0.35,6),AUB.trunkMat||(AUB.trunkMat=new THREE.MeshLambertMaterial({color:0x3b3026}))); tr.position.copy(W(x,y,(z0+h*0.35)/2)); scene.add(tr); }
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex, alphaTest:0.45, transparent:false, toneMapped:false, color:PARK.day?0xffffff:0x3c4440}));   /* swe2: trees at night are dark shapes */
  sp.center.set(0.5,0); sp.scale.set(r()<0.5?-w:w,h,1); sp.position.copy(W(x,y,z0)); scene.add(sp);
  aubOb(x,y,z0+h*0.25,z0+h,Math.max(12*s,w*0.8),Math.max(12*s,w*0.8),'leaves','a tree',{cyl:true}); }
/* leafy summer tree */
function aubTree(x,y,s,seed){ if(TREES.set) return treeCard(x,y,s,seed); const r=mulberry(seed), trunk=new THREE.MeshLambertMaterial({color:0x4a3a2c}), H=14*s;
  const t=new THREE.Mesh(new THREE.CylinderGeometry(0.9*s,1.3*s,H,7),trunk); t.position.copy(W(x,y,H/2)); scene.add(t);
  const lv=AUB.leafMat||(AUB.leafMat=[0x3f6a2e,0x4f7a34,0x355e28,0x5a8a3c].map(c=>new THREE.MeshLambertMaterial({color:c, flatShading:true})));
  for(let k=0;k<6;k++){ const R=(7+r()*5)*s, m=new THREE.Mesh(new THREE.IcosahedronGeometry(R,1),lv[k%lv.length]); m.position.copy(W(x+(r()-0.5)*12*s,y+(r()-0.5)*12*s,H+R*0.55+r()*8*s)); m.rotation.set(r()*3,r()*3,r()*3); scene.add(m); }
  aubOb(x,y,H*0.6,H+22*s,22*s,22*s,'leaves','a tree',{cyl:true}); }
/* 1920s-40s crowd on wooden bleachers: hats (straw boaters, fedoras), suits and white shirts */
function aubCrowdTex(seed){ const c=rCanvas(1024,512), g=c.getContext('2d'), r=mulberry(seed||9), rows=10, rh=512/rows;
  g.fillStyle='#6b5d4c'; g.fillRect(0,0,1024,512);
  for(let j=0;j<rows;j++){ const y0=j*rh; g.fillStyle='#8a7a64'; g.fillRect(0,y0+rh*0.74,1024,rh*0.12); g.fillStyle='#4a3f33'; g.fillRect(0,y0+rh*0.86,1024,rh*0.14);   // seat plank and riser
    for(let x=r()*8;x<1024;x+=8+r()*7){ if(r()<0.12) continue;
      const q=r(), sh=q<0.4?[236,234,226]:q<0.55?[70,62,56]:q<0.68?[150,120,90]:q<0.78?[96,98,110]:q<0.86?[205,190,160]:q<0.92?[120,70,60]:[180,160,200];
      const k=0.8+r()*0.25; g.fillStyle=`rgb(${sh[0]*k|0},${sh[1]*k|0},${sh[2]*k|0})`; g.fillRect(x,y0+rh*0.36,8,rh*0.42);
      const sk=r(), sc=sk<0.7?[92+r()*40,62+r()*26,44+r()*20]:[200+r()*30,160+r()*30,130+r()*25]; g.fillStyle=`rgb(${sc[0]|0},${sc[1]|0},${sc[2]|0})`; g.beginPath(); g.arc(x+4,y0+rh*0.29,3.4,0,Math.PI*2); g.fill();
      const ht=r(); if(ht<0.45){ g.fillStyle=`rgb(${222+r()*20|0},${200+r()*20|0},${150+r()*20|0})`; g.fillRect(x-1.5,y0+rh*0.2,11,2.2); g.fillRect(x+0.5,y0+rh*0.13,7,3.2); }   // straw boater
      else if(ht<0.8){ g.fillStyle=r()<0.5?'#2c2a28':'#5a4a3a'; g.fillRect(x-1,y0+rh*0.2,10,2); g.fillRect(x+0.5,y0+rh*0.12,7,3.6); } } }   // fedora
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
/* wooden bleachers down a foul line, behind the low wall */
AUB.foul={ slope:0.42, dep:62 };
function aubFoulStand(s,crowd){ const P0=s<0?WALLS.left[WALLS.left.length-1]:WALLS.right[0], P1=s<0?WALLS.left[0]:WALLS.right[WALLS.right.length-1], L0=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]), L=L0+40;
  const u=[(P1[0]-P0[0])/L0,(P1[1]-P0[1])/L0], n=[s*u[1],-s*u[0]], F=AUB.foul, pos=[], uv=[], idx=[], NA=24, M=6;
  for(let i=0;i<=NA;i++){ const sa=L*i/NA; for(let j=0;j<=M;j++){ const d=0.6+(F.dep-0.6)*j/M; pos.push(...W(P0[0]+u[0]*sa+n[0]*d,P0[1]+u[1]*sa+n[1]*d,4+F.slope*d).toArray()); uv.push(sa/64,d*1.1/32); } }
  for(let i=0;i<NA;i++) for(let j=0;j<M;j++){ const k=i*(M+1)+j, k2=k+M+1; idx.push(k,k2,k+1, k+1,k2,k2+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,crowd));
  const wood=aubWood(), pt=(sa,d,h)=>W(P0[0]+u[0]*sa+n[0]*d,P0[1]+u[1]*sa+n[1]*d,h), quad=(A,B,C,D,m)=>{ const gg=new THREE.BufferGeometry().setFromPoints([A,B,C,A,C,D]); gg.computeVertexNormals(); scene.add(new THREE.Mesh(gg,m)); };
  const top=4+F.slope*F.dep; quad(pt(0,F.dep+1,0),pt(L,F.dep+1,0),pt(L,F.dep+1,top+5),pt(0,F.dep+1,top+5),wood);   // back wall
  quad(pt(L,0.6,0),pt(L,F.dep+1,0),pt(L,F.dep+1,top+5),pt(L,0.6,4),wood);                                         // end wall at the outfield end
  return {P0,u,n,L}; }
async function aubBuild(){ const r=mulberry(1924); AUB.obs=[]; AUB.wire=[]; await treesReady('aub');
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x55703f); }catch(e){}
  // grass everywhere behind the fence
  const grassC=aubNoiseCanvas(256,256,'#5f8545',0.22,3), grassT=rTex(grassC), grass=new THREE.MeshLambertMaterial({map:grassT});
  aubGround(-62,62,()=>0.3,()=>760,0.05,grass,124,30);
  // the street (two trolley tracks), sidewalks both sides
  { const c=aubNoiseCanvas(512,256,'#6c6a66',0.25,5), g=c.getContext('2d'); for(const y of [52,84,160,192]){ g.fillStyle='#3a3836'; g.fillRect(0,y,512,5); g.fillStyle='rgba(220,220,220,.35)'; g.fillRect(0,y,512,1.5); }
    for(let x=0;x<512;x+=14){ g.fillStyle='rgba(40,34,28,.35)'; g.fillRect(x,40,6,60); g.fillRect(x,148,6,60); }   // ties showing between the stones
    const t=rTex(c); const m=new THREE.MeshLambertMaterial({map:t}); aubGround(-25,62,AUB.st0,AUB.st1,0.09,m,90,34);
    const sw=new THREE.MeshLambertMaterial({map:rTex(aubNoiseCanvas(256,256,'#a9a49a',0.18,6))}); aubGround(-25,62,a=>AUB.st0(a)-7,AUB.st0,0.1,sw,90,8); aubGround(-25,62,AUB.st1,a=>AUB.st1(a)+8,0.1,sw,90,8); }
  // the river behind left: grass banks, water a little below the ground
  { const P=aubSmooth([[-470,190],[-400,250],[-330,285],[-283,298],[-252,330],[-232,370],[-250,425],[-290,480],[-340,520],[-420,560]],8); AUB.river=P;
    const wc=rCanvas(512,512), g=wc.getContext('2d'), rr=mulberry(8); g.fillStyle='#4e6f78'; g.fillRect(0,0,512,512);
    for(let k=0;k<1400;k++){ g.fillStyle=`rgba(${rr()<0.5?210:20},${rr()<0.5?230:40},${rr()<0.5?240:50},${rr()*0.18})`; g.fillRect(rr()*512,rr()*512,12+rr()*40,1.5); }
    const wt=rTex(wc); AUB.rw=(i)=>52+14*Math.sin(i*3.1);
    aubPath(P,f=>AUB.rw(f)+16,0.07,new THREE.MeshLambertMaterial({color:0x49663a}),40);   // the darker bank
    aubPath(P,AUB.rw,0.08,new THREE.MeshPhongMaterial({map:wt, color:0xb4c8cc, specular:0x8899aa, shininess:60}),60);
    // a footpath along the near bank
    const Q=P.map(([x,y],i)=>{ const p=P[Math.min(P.length-1,i+1)], o=P[Math.max(0,i-1)], dx=p[0]-o[0], dy=p[1]-o[1], L=Math.hypot(dx,dy)||1; return [x-dy/L*(-62),y+dx/L*(-62)]; }).filter(([x,y])=>Math.hypot(x,y)>AUB.R(Math.atan2(x,y)*180/Math.PI)+12);
    if(Q.length>3) aubPath(Q,6,0.085,new THREE.MeshLambertMaterial({color:0xc9c0ae}),10); }
  // fans
  const crowd=new THREE.MeshLambertMaterial({map:aubCrowdTex(11)}), crowd2=new THREE.MeshLambertMaterial({map:aubCrowdTex(23)});
  AUB.fs=[aubFoulStand(-1,crowd), aubFoulStand(1,crowd2)];
  aubSigns();
  // buildings close behind left center (between the fence and the bend of the street)
  aubBuilding(-22,28,52,30,34,11,'#b8a07c'); aubBuilding(-27,95,60,40,40,12,'#a88d6c');
  // across the street: center and left center
  const across=(a,d)=>AUB.st1(a)+14+d/2;
  aubBuilding(-15,across(-15,36),50,36,28,13,'#8d8f8c'); aubBuilding(-8,across(-8,40),46,40,24,14,'#6e5f55',{store:true}); aubBuilding(0,across(0,46),62,46,56,15,'#8a3e2e',{chim:3}); aubBuilding(8,across(8,40),50,40,44,16,'#b19a78');
  // right center: brick storefront blocks
  aubBuilding(14,across(14,40),50,40,40,17,'#7c3a2c',{store:true}); aubBuilding(19.5,across(19.5,40),44,40,34,18,'#9a4a36',{store:true}); aubBuilding(24.5,across(24.5,38),38,38,30,19,'#8b5a42');
  // right: frame houses with porches
  const hc=[['#d9c79b',0x6a3a2e],['#eeece6',0x4c4c50],['#c9cfd6',0x4a3c34],['#e4d7b0',0x5a3a2a],['#f2efe6',0x3e4048],['#cdb48f',0x5e3c30]];
  [29,34,39,44,49,54].forEach((a,i)=>aubHouse(a,AUB.st1(a)+30+(i%2)*5,26,32,24,hc[i][0],hc[i][1],60+i));
  // further out: more blocks, a water tower, the city
  for(let k=0;k<10;k++){ const a=-30+k*8.5+r()*3, off=AUB.st1(a)+120+r()*140; aubBuilding(a,off,50+r()*40,40,30+r()*30,100+k,['#8a3e2e','#a88d6c','#7c5a46','#b8a07c','#6e5f55'][k%5]); }
  for(let k=0;k<9;k++){ const a=-34+k*9+r()*4, off=700+r()*250; aubBuilding(a,off,80+r()*50,60,48+r()*40,300+k,['#8c8a86','#a59a88','#76706a'][k%3],{name:'a building'}); }
  { const [x,y]=f65P(-3,AUB.R(-3)+520), m=new THREE.MeshLambertMaterial({color:0x7a7066}); for(const [dx,dy] of [[-6,-6],[6,-6],[-6,6],[6,6]]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,70,6),m); l.position.copy(W(x+dx,y+dy,35)); scene.add(l); }
    const tk=new THREE.Mesh(new THREE.CylinderGeometry(14,14,22,20),new THREE.MeshLambertMaterial({color:0x8a7a62})); tk.position.copy(W(x,y,81)); scene.add(tk);
    const cn=new THREE.Mesh(new THREE.ConeGeometry(15,9,20),new THREE.MeshLambertMaterial({color:0x5a5048})); cn.position.copy(W(x,y,96.5)); scene.add(cn); aubOb(x,y,0,101,30,30,'metal','the water tower',{cyl:true}); }
  // streetcars, poles and wires, trees
  aubStreetcar(-6,AUB.st0(-6)+10); aubStreetcar(17,AUB.st0(17)+24);
  aubPoles();
  for(const [a,off,s] of [[-37,20,0.9],[-31,26,1.0],[-15.5,16,0.8],[-12,180,1.3],[-4,AUB.st1(-4)+12,1],[10.5,AUB.st1(10.5)+8,0.9],[27,AUB.st1(27)+14,1.1],[31.5,AUB.st1(31.5)+62,1.2],[41.5,AUB.st1(41.5)+16,1],[52,AUB.st1(52)+12,1.1],[-50,150,1.3],[-36,240,1.4],[3,AUB.st1(3)+90,1.3],[46,AUB.st1(46)+70,1.3]]){ const [x,y]=f65P(a,AUB.R(a)+off); aubTree(x,y,s,Math.round(a*13+off)); }
  for(let k=0;k<34;k++){ const a=-58+k*3.5+r()*2, off=260+r()*300, [x,y]=f65P(a,AUB.R(a)+off); aubTree(x,y,1.2+r()*0.6,900+k); }
  window.__chCleared=aubCleared; }
function aubFlagO(){ const a=6.2, R=AUB.R(a)+22, [x,y]=f65P(a,R); aubOb(x,y,0,55,1.2,1.2,'metal','the flag pole',{cyl:true}); return {px:x, py:y, poleH:55}; }
function aubInRiver(x,y){ const P=AUB.river; if(!P) return false; let best=1e9, bi=0; for(let i=0;i<P.length;i++){ const d=Math.hypot(P[i][0]-x,P[i][1]-y); if(d<best){ best=d; bi=i; } } return best<=AUB.rw(bi/(P.length-1))/2; }
/* DW 2026-12-18: did the ball hit a window on the face toward home plate? (same window grid as the building and house pictures) */
function aubWindow(ob,x,y,h){ const W0=ob.win, L=Math.hypot(ob.x,ob.y)||1, ux=ob.x/L, uy=ob.y/L, rx=x-ob.x, ry=y-ob.y, dr=rx*ux+ry*uy, dt=rx*uy-ry*ux;
  if(dr>-ob.d/2+2.5 || h>W0.ht || h<0) return false;   // only the front wall, below the roof line
  const q=(W0.ht-h)/W0.ht;
  if(W0.house){ const w=W0.w, inR=u=>[[40,40],[150,40],[40,150],[150,150]].some(([wx,wy])=>u*256>=wx-2 && u*256<=wx+58 && q*256>=wy-2 && q*256<=wy+76), u=(dt+w/2)/w; return inR(u)||inR(1-u); }
  const u=(dt+(ob.w)/2)/ob.w; if(u<0||u>1) return false; const fu=u*W0.cols%1, ff=q*W0.fl, fq=ff%1, fl=Math.floor(ff);
  if(W0.store && fl===W0.fl-1) return fu>=0.08 && fu<=0.92 && fq>=0.15 && fq<=0.84;
  return fu>=0.26 && fu<=0.74 && fq>=0.2 && fq<=0.8; }
/* where a batted ball hits something behind the fence, goes into the river or into the crowd */
function aubGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), rB=Math.hypot(B.x,B.y);
    const lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    if(!noObs && rB>150) for(const ob of AUB.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f;
        if(ob.along){ const rx=x-ob.x, ry=y-ob.y, al=rx*ob.along[0]+ry*ob.along[1], ac=rx*ob.along[1]-ry*ob.along[0]; if(!(Math.abs(al)<=ob.w/2+0.16 && Math.abs(ac)<=ob.d/2+0.16 && h>=ob.h0-0.16 && h<=ob.h1+0.16)) continue; }
        else if(!f65ObHit(ob,x,y,h)) continue;
        if(ob.win && aubWindow(ob,x,y,h)) return Object.assign(lerp(f,'a window'),{ob,sound:'glass',dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]});   /* DW 2026-12-18: a window = breaking glass */
        return Object.assign(lerp(f,ob.name),{ob,sound:ob.sound,dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]}); } }
    if(B.h<=1.0 && rB>AUB.R(Math.atan2(B.x,B.y)*180/Math.PI) && aubInRiver(B.x,B.y)) return Object.assign(lerp(1,'the river'),{splash:true});
    for(const fs of (AUB.fs||[])){ const d=(B.x-fs.P0[0])*fs.n[0]+(B.y-fs.P0[1])*fs.n[1], s=(B.x-fs.P0[0])*fs.u[0]+(B.y-fs.P0[1])*fs.u[1], dA=(A.x-fs.P0[0])*fs.n[0]+(A.y-fs.P0[1])*fs.n[1], F=AUB.foul;
      if(s<0 || s>fs.L) continue;
      if(dA<0.6 && d>=0.6 && A.h+(B.h-A.h)*Math.max(0,Math.min(1,(0.6-dA)/Math.max(1e-6,d-dA)))<4) break;   // under the rail: the low wall handles it
      if(d>=0.6 && d<=F.dep+1 && B.h<=4+F.slope*d) return lerp(1,'the crowd');
      if(dA<=F.dep+1 && d>F.dep+1){ const f=(F.dep+1-dA)/Math.max(1e-6,d-dA), h=A.h+(B.h-A.h)*f; if(h<=4+F.slope*F.dep+5) return lerp(f,'the bleachers'); } } }
  return null; }
function aubStop(fl){ if(!fl || !fl.samples || fl.samples.length<3 || !(fl.hr || fl.foul)) return;
  const S=fl.samples, g=aubGone(S); if(!g) return;
  const cut=(keep,gg)=>{ fl.samples=keep; fl.goneT=gg.t; fl.goneIn=gg.what; if(gg.splash){ fl.chStop=fl.chStop||'the river'; (fl.impacts=fl.impacts||[]).push({t:gg.t, kind:'splash', v:40}); } };
  if(g.ob){ const [dx,dy,dh,dt]=g.dir, dl=Math.hypot(dx,dy)||1, back=g.sound==='leaves'?0.8:g.sound==='concrete'?3:4.5; const keep=S.slice(0,g.i).concat([Object.assign({},S[g.i],{x:g.x,y:g.y,h:g.h,t:g.t})]);
    let x=g.x, y=g.y, h=g.h, t=g.t, vz=Math.min(0,dh/Math.max(0.01,dt))*(g.sound==='leaves'?0.05:0.2); const vx=-dx/dl*back/0.6, vy=-dy/dl*back/0.6;
    for(let k=0;k<300;k++){ const st=0.04; t+=st; vz-=32.2*st; const sl=k*st<0.6?1:0; x+=vx*st*sl; y+=vy*st*sl; h+=vz*st; if(h<=0){ h=0; keep.push({x,y,h,t}); break; } keep.push({x,y,h,t}); }
    fl.samples=keep; fl.chStop=g.what; (fl.impacts=fl.impacts||[]).push({t:g.t, kind:g.sound, v:40, tree:g.what==='a tree'?{x:g.x,y:g.y,h:g.h}:undefined}); fl.impacts=fl.impacts.filter(m=>m.t<=g.t+0.01||m===fl.impacts[fl.impacts.length-1]); fl.impacts.sort((a,b)=>a.t-b.t);
    const g2=aubGone(keep.slice(g.i),true); if(g2){ const j=g.i+g2.i; fl.samples=keep.slice(0,j).concat([Object.assign({},keep[j],{x:g2.x,y:g2.y,h:g2.h,t:g2.t})]); fl.goneT=g2.t; fl.goneIn=g2.what; if(g2.splash) fl.impacts.push({t:g2.t, kind:'splash', v:30}); }
    const L=fl.samples[fl.samples.length-1]; if(fl.landed) fl.landed=Object.assign({},fl.landed,{t:L.t}); fl.hop2=null; return; }
  const keep=S.slice(0,g.i).concat([Object.assign({},S[g.i],{x:g.x,y:g.y,h:g.h,t:g.t})]);
  if(fl.impacts) fl.impacts=fl.impacts.filter(m=>m.t<=g.t+0.01); cut(keep,g); if(fl.landed) fl.landed=Object.assign({},fl.landed,{t:g.t}); fl.hop2=null; }
/* the live call: "He cleared ..." when it flies over the street */
function aubCleared(path){ if(!path||path.length<2) return null;
  for(let i=1;i<path.length;i++){ const [x0,y0,z0]=path[i-1], [x1,y1]=path[i], a=Math.atan2(x1,y1)*180/Math.PI, r0=Math.hypot(x0,y0), r1=Math.hypot(x1,y1);
    if(a>=-40 && a<=45 && z0>8){ const R=AUB.R(a)+AUB.st1(a); if(r0<R && r1>=R) return 'the street'; } }
  return null; }
/* ==== hou3 2026-12-19 (DW "Houston real field lets make it 3d"): Daikin Park, Houston, built in 3D from his picture ====
   Left: the 19 ft hand-operated scoreboard wall (GEICO band, BetMGM, Higginbotham, nittotire.com) with the Crawford Boxes right behind it,
   the cream concourse with arches, the row of sponsor signs, the train on its track, the steel-and-glass wall and two lattice light towers.
   Left center: the 22 ft wall with the bullpen windows, Doggett banner and the distance. Center: 10 ft teal padded wall (Insperity, Veritex),
   the batter's eye, the deck with the Budweiser banners, the Oxy, Gallagher and PNC signs on the glass. Right: the 7 ft wall of sponsor panels,
   the lower deck, the Chevy / Silverado fascia with the yellow ribbon board, the upper deck and the Daikin scoreboard (shows our game).
   A closed roof over it all. Ball rules like Colt Stadium: every sign is hittable and the announcer names it; a ball into the seats disappears;
   "Into the upper deck!" (right) and "Into the Crawford Boxes!" (left). */
const HOU={ lfA:-11.6, eyA:-4.5, cfA:4.5, rfA:11.5, aE:47, lfD:30, lfFac:31.5, lfTop:64, cfD:40, cfBack:41, rfD:40, rfFas:40.5, upD0:42, upD1:96, upBack:97, brdOff:99, roofH:205 };
HOU.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
HOU.lfH=(a,d)=>fenceH(Math.max(-45,Math.min(45,a)))+1+0.38*d;              // Crawford Boxes rows
HOU.lfBT=a=>HOU.lfH(a,HOU.lfD);
HOU.cfH=d=>11+0.4*d;                                                       // center field deck
HOU.lowH=(a,d)=>fenceH(Math.max(-45,Math.min(45,a)))+1+0.3*d;              // right field lower deck
HOU.lowT=a=>HOU.lowH(a,HOU.rfD);
HOU.fasT=a=>HOU.lowT(a)+12;                                                // top of the Chevy fascia
HOU.upH=(a,d)=>HOU.fasT(a)+0.38*(d-HOU.upD0);
HOU.upT=a=>HOU.upH(a,HOU.upD1);
HOU.glass=a=>a<HOU.lfA?52:Math.min(110,52+(a-HOU.lfA)*2.4);               // the glass wall's distance behind the fence
HOU.glassH0=a=>a<HOU.lfA?HOU.lfTop:58;
HOU.brd=[11,28]; HOU.brdH=[60,99]; HOU.est=[29.2,33.2];
HOU.signs=[];   // hit zones {s:'lf'|'glass'|'cfrail'|'cfback'|'fas'|'board', a0,a1,h0,h1,name,snd}
function houSign(s,a0,a1,h0,h1,name,snd){ HOU.signs.push({s,a0,a1,h0,h1,name,snd:snd||'metal'}); }
function houSignAt(s,a,h){ for(const z of HOU.signs) if(z.s===s && a>=z.a0 && a<=z.a1 && h>=z.h0 && h<=z.h1) return z; return null; }
function houWall(){ if(R_.houw) return R_.houw; const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(77);
  g.fillStyle='#3e5b5d'; g.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=64){ const gr=g.createLinearGradient(x,0,x+64,0); gr.addColorStop(0,'rgba(0,0,0,.22)'); gr.addColorStop(0.12,'rgba(255,255,255,.05)'); gr.addColorStop(0.5,'rgba(255,255,255,.08)'); gr.addColorStop(0.88,'rgba(255,255,255,.03)'); gr.addColorStop(1,'rgba(0,0,0,.25)'); g.fillStyle=gr; g.fillRect(x,0,64,512); }
  for(let k=0;k<2500;k++){ const v=r()-0.5; g.fillStyle=`rgba(${v>0?200:0},${v>0?220:0},${v>0?220:0},${Math.abs(v)*0.06})`; g.fillRect(r()*512,r()*512,1+r()*3,1+r()*3); }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide, emissive:0x0a1414}); m.userData.panelFt=5; return R_.houw=m; }
/* a picture laid along the wall (or any curve at R(a)+off), px per foot p */
function houFace(a0,a1,off,h0,h1,draw,o){ o=o||{}; const L=ctArc(a0,a1,off), PX=Math.min(o.px||32,(o.maxW||4096)/L), Wc=Math.max(16,Math.round(L*PX)), Hc=Math.max(8,Math.round((h1-h0)*PX)), c=rCanvas(Wc,Hc), g=c.getContext('2d');
  const sOf=a=>ctArc(a0,a,off)*PX; draw(g,Wc,Hc,PX,sOf);
  const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=o.basic?new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,polygonOffset:!!o.po,polygonOffsetFactor:-3,polygonOffsetUnits:-3}):new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:o.emi!=null?o.emi:0.3,side:THREE.DoubleSide,polygonOffset:!!o.po,polygonOffsetFactor:-3,polygonOffsetUnits:-3,transparent:!!o.alpha,alphaTest:o.alpha?0.3:0});   /* polo3: o.alpha = see-through where nothing is drawn */
  const mesh=ctCurved(a0,a1,off,h0,h1,m,o.N||Math.max(8,Math.round(Math.abs(a1-a0)*1.5))); mesh.userData.canvas=c; mesh.userData.tex=t; return mesh; }
/* a seating bank (or any sloped surface) between d0 and d1 behind the fence, height hf(a,d) */
function houBank(a0,a1,d0,d1,hf,mat,N,uvK){ const pos=[], uv=[], idx=[], M=6; let s=0, prev=null; uvK=uvK||64;
  for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, [x,y]=f65P(a,HOU.R(a)+d0); if(prev) s+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y];
    for(let j=0;j<=M;j++){ const d=d0+(d1-d0)*j/M, [px,py]=f65P(a,HOU.R(a)+d); pos.push(...W(px,py,hf(a,d)).toArray()); uv.push(s/uvK, (d-d0)*1.09/32); } }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const k=i*(M+1)+j, k2=k+M+1; idx.push(k,k2,k+1, k+1,k2,k2+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); scene.add(m); return m; }
/* today's crowd: orange and navy, white, grey; dark green seats */
function houCrowdTex(seed){ const c=rCanvas(1024,512), g=c.getContext('2d'), r=mulberry(seed||5), rows=16, rh=512/rows;
  g.fillStyle='#24302c'; g.fillRect(0,0,1024,512);
  const shirts=[[236,112,40],[236,112,40],[226,96,30],[28,40,72],[28,40,72],[40,52,90],[236,236,232],[236,236,232],[150,152,158],[60,60,64],[24,24,26],[190,40,40],[120,150,190],[230,190,120],[250,140,70]];
  for(let j=0;j<rows;j++){ const y0=j*rh; g.fillStyle='#1d2a26'; g.fillRect(0,y0+rh*0.8,1024,rh*0.2);
    for(let x=r()*4;x<1024;x+=7.5+r()*3.5){ if(r()<0.06){ g.fillStyle='#2f4a40'; g.fillRect(x,y0+rh*0.45,7,rh*0.35); continue; } const sh=shirts[Math.floor(r()*shirts.length)], k=0.8+r()*0.28, bw=7+r()*3;
      g.fillStyle=`rgb(${Math.min(255,sh[0]*k)|0},${Math.min(255,sh[1]*k)|0},${Math.min(255,sh[2]*k)|0})`; g.fillRect(x,y0+rh*0.38,bw,rh*0.46);
      g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(x+bw-2,y0+rh*0.38,2,rh*0.46);
      const sk=r(); g.fillStyle=sk<0.15?'#5a3e2e':sk<0.3?'#a87a58':`rgb(${212+r()*28|0},${166+r()*30|0},${132+r()*25|0})`; g.beginPath(); g.arc(x+bw/2,y0+rh*0.3,3.3,0,Math.PI*2); g.fill();
      const hat=r(); if(hat<0.3){ g.fillStyle=hat<0.14?'#1c2846':hat<0.24?'#e86f22':'#f0f0ee'; g.fillRect(x+bw/2-4,y0+rh*0.17,8,3); } } }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
/* ---- the wall faces ---- */
function houBox(g,x,y,w,h,bg,bd,bdw){ g.fillStyle=bg; g.fillRect(x,y,w,h); if(bd){ g.strokeStyle=bd; g.lineWidth=bdw||Math.max(2,h*0.06); g.strokeRect(x+g.lineWidth/2,y+g.lineWidth/2,w-g.lineWidth,h-g.lineWidth); } }
function houTeamsBoard(g,x0,y0,w,h,p,games,r){ const rowH=h/games.length; g.font=`bold ${Math.round(rowH*0.5)}px Arial Narrow, Arial`; g.textBaseline='middle';
  games.forEach((tm,i)=>{ const y=y0+i*rowH; for(let k=0;k<14;k++){ const cx=x0+w*(0.24+k*0.054); g.fillStyle='#21362f'; g.fillRect(cx-rowH*0.34,y+rowH*0.12,rowH*0.68,rowH*0.76); }
    ctTxt(g,tm,x0+w*0.02,y+rowH/2,`bold ${Math.round(rowH*0.5)}px Arial Narrow, Arial`,'#f2f2ea','left');
    for(let k=0;k<9;k++){ const cx=x0+w*(0.24+k*0.054); if(r()<0.85) ctTxt(g,String(r()<0.6?0:Math.floor(r()*4)),cx,y+rowH/2,`bold ${Math.round(rowH*0.56)}px Arial`,'#f2f2ea'); }
    for(let k=10;k<13;k++){ const cx=x0+w*(0.24+k*0.054); ctTxt(g,String(Math.floor(r()*(k===10?14:k===11?20:3))),cx,y+rowH/2,`bold ${Math.round(rowH*0.56)}px Arial`,'#f6d65a'); } }); }
function houLFBoard(g,Wc,Hc,p,sOf){ const r=mulberry(519); g.fillStyle='#2e4842'; g.fillRect(0,0,Wc,Hc);
  for(let x=0;x<Wc;x+=p*2.5){ g.fillStyle='rgba(0,0,0,.18)'; g.fillRect(x,0,2,Hc); }
  const band=p*2.2, mid0=sOf(-34.6), mid1=sOf(-31.4);
  g.fillStyle='#1e3fa0'; g.fillRect(0,0,mid0,band); g.fillStyle='#2a52c4'; g.fillRect(mid1,0,Wc-mid1,band);
  for(let k=0;k<4;k++) ctFit(g,'GEICO',mid0*(k+0.5)/4,band*0.55,mid0/4*0.7,band*0.75,'bold','#ffffff');
  for(let k=0;k<2;k++){ const x=mid1+(Wc-mid1)*(k*0.5+0.18); ctFit(g,'GOOD LEADS THE WAY',x,band*0.55,(Wc-mid1)*0.3,band*0.55,'bold','#ffffff'); ctFit(g,'UNITED WAY',x+(Wc-mid1)*0.2,band*0.55,(Wc-mid1)*0.12,band*0.5,'bold','#ffffff'); }
  const T1=['DAN SMITH','RESMONDO','JUNO','SHORE OL','CREATOR','STEELE\u2019S','MEMPHIS','TEXAS'], T2=['SW48','BIG C','AVG DUDE','TOO HEFTY','SOFTBALL CTR','SHORT STOP','RITCH\u2019S','LEGENDS'];
  houTeamsBoard(g,p*3.4,band+p*0.5,mid0-p*3.6,Hc-band-p*4.6,p,T1,r); houTeamsBoard(g,mid1+p*0.4,band+p*0.5,Wc-mid1-p*0.8,Hc-band-p*4.6,p,T2,r);
  houBox(g,mid0,0,mid1-mid0,Hc,'#141516','#2b2c2e',p*0.3); g.fillStyle='#c9a227'; g.fillRect((mid0+mid1)/2-p*1.4,Hc*0.32,p*2.8,p*2.4); ctFit(g,'BetMGM',(mid0+mid1)/2,Hc*0.62,(mid1-mid0)*0.85,p*1.9,'bold','#f0f0f0');
  { const x=sOf(-39), w=sOf(-35.5)-x; houBox(g,x,Hc-p*3.6,w,p*3,'#f4f5f7','#1d2f6a',p*0.25); ctFit(g,'Higginbotham',x+w*0.56,Hc-p*2.1,w*0.75,p*1.8,'bold','#1d2f6a'); g.strokeStyle='#1d2f6a'; g.lineWidth=p*0.2; g.beginPath(); g.arc(x+w*0.12,Hc-p*2.1,p*0.9,0,Math.PI*2); g.stroke(); }
  { const x=sOf(-26.2), w=sOf(-22.6)-x; houBox(g,x,Hc-p*3.6,w,p*3,'#141414','#d8d8d8',p*0.2); ctFit(g,'NITTOTIRE.COM',x+w/2,Hc-p*2.1,w*0.85,p*1.9,'bold italic','#ffffff'); }
  ctNum(g,String(PARK.LF),sOf(-43.3),Hc*0.62,p*5.2,'#f4f4ee'); }
function houLCFace(g,Wc,Hc,p,sOf){ const r=mulberry(366); g.fillStyle='#2f4744'; g.fillRect(0,0,Wc,Hc);
  const bays=[[-21.3,-18.6],[-18.1,-15.3],[-14.8,-12.2]];
  for(const [a0,a1] of bays){ const x0=sOf(a0), x1=sOf(a1), y0=Hc*0.12, y1=Hc*0.94; g.fillStyle='#10171a'; g.fillRect(x0,y0,x1-x0,y1-y0);
    for(let k=0;k<5;k++){ const lx=x0+(x1-x0)*(k+0.5)/5; const gr=g.createRadialGradient(lx,y0+p,0,lx,y0+p,p*1.6); gr.addColorStop(0,'rgba(255,240,200,.9)'); gr.addColorStop(1,'rgba(255,240,200,0)'); g.fillStyle=gr; g.fillRect(lx-p*1.6,y0,p*3.2,p*3); }
    for(let k=0;k<7;k++){ const px=x0+(x1-x0)*(0.08+r()*0.84), ph=p*(4.8+r()*1.2); g.fillStyle=['#e66f24','#1d2846','#dcdcd6','#3a3a3e'][k%4]; g.fillRect(px,y1-ph,p*1.3,ph*0.62); g.fillStyle='#b8876a'; g.beginPath(); g.arc(px+p*0.65,y1-ph-p*0.15,p*0.45,0,Math.PI*2); g.fill(); }
    g.strokeStyle='#5b6c6a'; g.lineWidth=p*0.25; for(let k=1;k<4;k++){ const lx=x0+(x1-x0)*k/4; g.beginPath(); g.moveTo(lx,y0); g.lineTo(lx,y1); g.stroke(); } g.strokeRect(x0,y0,x1-x0,y1-y0); }
  ctNum(g,String(PARK.LC),(sOf(-18.6)+sOf(-18.1))/2+p*2.2,Hc*0.45,p*2.6,'#e9e9e2');
  { const x=sOf(-15.25), w=sOf(-14.85)-x+p*1.6; houBox(g,x-p*0.6,Hc*0.25,w,Hc*0.6,'#f2c418','#c79a00',p*0.2); g.save(); g.translate(x-p*0.6+w/2,Hc*0.55); g.rotate(Math.PI/2); ctFit(g,'DOGGETT',0,0,Hc*0.55,w*0.7,'bold','#1a1a1a'); g.restore(); }
  { const x=sOf(-12.1), w=sOf(-11.6)-x; houBox(g,x,Hc*0.3,w,Hc*0.4,'#ececea','#999',p*0.15); ctFit(g,'WM',x+w/2,Hc*0.45,w*0.8,p*1.6,'bold','#1f6b3a'); } }
function houCFFace(g,Wc,Hc,p,sOf){ g.fillStyle='#3e5b5d'; g.fillRect(0,0,Wc,Hc);
  for(let x=0;x<Wc;x+=p*5){ const gr=g.createLinearGradient(x,0,x+p*5,0); gr.addColorStop(0,'rgba(0,0,0,.22)'); gr.addColorStop(0.5,'rgba(255,255,255,.07)'); gr.addColorStop(1,'rgba(0,0,0,.24)'); g.fillStyle=gr; g.fillRect(x,0,p*5,Hc); }
  const sign=(a0,a1,bg,bd,draw)=>{ const x=sOf(a0), w=sOf(a1)-x, y=Hc*0.22, h=Hc*0.56; houBox(g,x,y,w,h,bg,bd,p*0.25); draw(x,y,w,h); };
  sign(-10.2,-7.2,'#f2f4f6','#9aa0a6',(x,y,w,h)=>{ g.fillStyle='#2b8a4a'; g.fillRect(x+w*0.05,y+h*0.25,h*0.5,h*0.5); ctFit(g,'Insperity',x+w*0.58,y+h/2,w*0.72,h*0.6,'bold','#3a3f44'); });
  sign(-6.4,-3.4,'#141618','#e6e6e6',(x,y,w,h)=>{ ctFit(g,'VERITEX',x+w*0.55,y+h*0.45,w*0.7,h*0.55,'bold','#ffffff'); ctFit(g,'COMMUNITY BANK',x+w*0.55,y+h*0.8,w*0.6,h*0.18,'bold','#cccccc'); });
  ctNum(g,String(PARK.CF),sOf(0),Hc*0.5,p*6.2,'#f4f4ee');
  { const x0=sOf(3.2), x1=sOf(8.9), y0=Hc*0.06, y1=Hc*0.7; g.fillStyle='#121a1c'; g.fillRect(x0,y0,x1-x0,y1-y0); const r=mulberry(12); for(let k=0;k<22;k++){ const px=x0+(x1-x0)*r(); g.fillStyle=['#e66f24','#1d2846','#dcdcd6'][k%3]; g.fillRect(px,y1-p*3.2,p*1.1,p*2.2); g.fillStyle='#b8876a'; g.beginPath(); g.arc(px+p*0.55,y1-p*3.5,p*0.4,0,Math.PI*2); g.fill(); }
    g.strokeStyle='#6c7a78'; g.lineWidth=p*0.2; for(let x=x0;x<x1;x+=p*4){ g.beginPath(); g.moveTo(x,y0); g.lineTo(x,y1); g.stroke(); }
    houBox(g,x0+p*0.6,y1+p*0.3,x1-x0-p*1.2,Hc*0.22,'#f4f4f6','#7c4ab0',p*0.2); const n=4; for(let k=0;k<n;k++){ const cx=x0+(x1-x0)*(k+0.5)/n; ctFit(g,k%2?'SPACE CITY':'Methodist',cx,y1+p*0.3+Hc*0.11,(x1-x0)/n*0.8,Hc*0.16,'bold',k%2?'#7c4ab0':'#1d3f8a'); } }
  sign(9.4,11.4,'#141414','#e0e0e0',(x,y,w,h)=>{ g.fillStyle='#d4a72c'; g.beginPath(); g.moveTo(x+w*0.25,y+h*0.42); g.lineTo(x+w*0.42,y+h*0.42); g.lineTo(x+w*0.45,y+h*0.28); g.lineTo(x+w*0.58,y+h*0.28); g.lineTo(x+w*0.55,y+h*0.42); g.lineTo(x+w*0.75,y+h*0.42); g.lineTo(x+w*0.72,y+h*0.58); g.lineTo(x+w*0.55,y+h*0.58); g.lineTo(x+w*0.52,y+h*0.72); g.lineTo(x+w*0.4,y+h*0.72); g.lineTo(x+w*0.42,y+h*0.58); g.lineTo(x+w*0.22,y+h*0.58); g.closePath(); g.fill(); });
  sign(12,15.4,'#147a3c','#e6e6e6',(x,y,w,h)=>{ ctFit(g,'National',x+w*0.45,y+h*0.5,w*0.5,h*0.6,'bold italic','#ffffff'); ctFit(g,'Car Rental',x+w*0.8,y+h*0.5,w*0.3,h*0.4,'bold','#d9f2c4'); });
  sign(16,19.4,'#141414','#e0b020',(x,y,w,h)=>{ ctFit(g,'SPACE CITY',x+w*0.32,y+h*0.5,w*0.5,h*0.6,'bold italic','#ffffff'); ctFit(g,'HOME NETWORK',x+w*0.76,y+h*0.5,w*0.4,h*0.5,'bold italic','#f2c418'); }); }
function houRFFace(g,Wc,Hc,p,sOf){ g.fillStyle='#3e5b5d'; g.fillRect(0,0,Wc,Hc);
  for(let x=0;x<Wc;x+=p*5){ const gr=g.createLinearGradient(x,0,x+p*5,0); gr.addColorStop(0,'rgba(0,0,0,.22)'); gr.addColorStop(0.5,'rgba(255,255,255,.07)'); gr.addColorStop(1,'rgba(0,0,0,.24)'); g.fillStyle=gr; g.fillRect(x,0,p*5,Hc); }
  const ADS=[[23.2,26.6,'#6a3fb8',(x,y,w,h)=>ctFit(g,'xfinity mobile',x+w/2,y+h/2,w*0.86,h*0.56,'bold','#ffffff')],
    [27.4,30.8,'#1d6fd0',(x,y,w,h)=>{ ctFit(g,'HONDA',x+w*0.56,y+h/2,w*0.7,h*0.6,'bold','#ffffff'); g.strokeStyle='#fff'; g.lineWidth=h*0.06; g.strokeRect(x+w*0.06,y+h*0.25,h*0.5,h*0.5); }],
    [31.6,35.0,'#e2361f',(x,y,w,h)=>ctFit(g,'H-E-B',x+w/2,y+h/2,w*0.8,h*0.72,'bold','#ffffff')],
    [35.8,39.2,'#283a7c',(x,y,w,h)=>{ ctFit(g,'HOUSTON',x+w/2,y+h*0.24,w*0.4,h*0.16,'bold','#d0d6ea'); ctFit(g,'Methodist',x+w/2,y+h*0.6,w*0.82,h*0.5,'bold italic','#ffffff'); }],
    [40.0,43.4,'#3a3f8a',(x,y,w,h)=>{ ctFit(g,'ENERGY',x+w*0.58,y+h*0.32,w*0.66,h*0.34,'bold','#ffffff'); ctFit(g,'TRANSFER',x+w*0.58,y+h*0.7,w*0.66,h*0.34,'bold','#ffffff'); }],
    [44.0,46.9,'#d91f26',(x,y,w,h)=>ctFit(g,'Coca-Cola',x+w/2,y+h/2,w*0.86,h*0.62,'bold italic','#ffffff')]];
  for(const [a0,a1,bg,draw] of ADS){ const x=sOf(a0), w=sOf(Math.min(45,a1))-x, y=Hc*0.12, h=Hc*0.78; if(w<4) continue; houBox(g,x,y,w,h,bg,'#f2c418',p*0.22); g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); draw(x,y,w,h); g.restore(); }
  ctNum(g,String(PARK.RC),sOf(21.6),Hc*0.5,p*4.2,'#f4f4ee'); ctNum(g,String(PARK.RF),sOf(43.7),Hc*0.5,p*3.4,'#f4f4ee'); }
/* ---- behind the left field wall ---- */
const HOU_LF_SIGNS=[['CALPINE','#f4f1e6','#2a5a9a','the Calpine sign'],['DOGGETT','#f2c418','#1a1a1a','the Doggett sign'],['CHENIERE','#f4f4f4','#1d3f8a','the Cheniere sign'],['ConocoPhillips','#f4f4f4','#d0202a','the ConocoPhillips sign'],['HALLIBURTON','#f4f4f4','#c8202a','the Halliburton sign'],
  ['LEXUS','#f4f4f4','#222','the Lexus sign'],['slb','#f4f4f4','#1f4fbf','the SLB sign'],['COTTON','#f4f4f4','#6a4a2a','the Cotton sign'],['reliant','#f4f4f4','#1a7ac8','the Reliant sign'],['Chevron','#f4f4f4','#1d58b4','the Chevron sign']];
function houFacade(g,Wc,Hc,p,sOf){ const a0=-47, a1=HOU.lfA, H0=HOU.lfBT(-30)-1, hOf=h=>Hc-(h-H0)*p, r=mulberry(41), SG0=HOU.lfTop-15.8, SG1=HOU.lfTop-4.3;
  g.fillStyle='#cfc3a2'; g.fillRect(0,0,Wc,Hc); for(let k=0;k<3000;k++){ g.fillStyle=`rgba(90,70,40,${r()*0.06})`; g.fillRect(r()*Wc,r()*Hc,2+r()*8,1+r()*3); }
  for(let y=hOf(H0+4);y>hOf(SG0);y-=p*2.2){ g.fillStyle='rgba(120,100,70,.18)'; g.fillRect(0,y,Wc,1); }
  const AR=['MAVEN','LANDRY\u2019S','CRAWFORD BOXES','','','','','','','',''];
  for(let k=0;k<11;k++){ const ac=-45.5+k*3.05, x=sOf(ac), w=p*12, yb=hOf(H0+1), yt=hOf(H0+15); g.fillStyle='#4b2a24'; g.fillRect(x-w/2,yt,w,yb-yt); g.beginPath(); g.arc(x,yt,w/2,Math.PI,0); g.fill();
    g.fillStyle='#1a1310'; g.fillRect(x-w/2+p*0.6,yt+p*1.8,w-p*1.2,yb-yt-p*1.8); for(let q=0;q<6;q++){ g.fillStyle=['#e66f24','#1d2846','#dcdcd6'][q%3]; g.fillRect(x-w/2+p*(1+q*1.7),yb-p*3.2,p*1.1,p*2.6); g.fillStyle='#b8876a'; g.beginPath(); g.arc(x-w/2+p*(1.55+q*1.7),yb-p*3.5,p*0.42,0,Math.PI*2); g.fill(); }
    const gr=g.createRadialGradient(x,yt+p*2,0,x,yt+p*2,p*4); gr.addColorStop(0,'rgba(255,230,170,.7)'); gr.addColorStop(1,'rgba(255,230,170,0)'); g.fillStyle=gr; g.fillRect(x-p*4,yt-p*2,p*8,p*8);
    if(AR[k]) ctFit(g,AR[k],x,yt-p*1.2,w*0.9,p*1.4,'bold','#f4ead2'); }
  const s0=-46.4, step=(a1-0.8-s0)/HOU_LF_SIGNS.length;
  HOU_LF_SIGNS.forEach(([t,bg,fg,name],k)=>{ const A0=s0+k*step+0.18, A1=s0+(k+1)*step-0.18, x=sOf(A0), w=sOf(A1)-x, h0=SG0, h1=SG1, y=hOf(h1), h=(h1-h0)*p;
    houBox(g,x,y,w,h,bg,'#3a3a3a',p*0.35); ctFit(g,t,x+w/2,y+h*0.55,w*0.82,h*0.5,/^[a-z]/.test(t)?'bold':'bold',fg); houSign('lf',A0,A1,h0,h1,name); });
  { const x=sOf(-28.5), w=sOf(-20)-x; houBox(g,x,hOf(HOU.lfTop-0.4),w,p*3.2,'#23264a','#5a5f8a',p*0.2); ctFit(g,'ASTROS COMMUNITY LEADERS',x+w/2,hOf(HOU.lfTop-2),w*0.8,p*2,'bold','#f4f4f4'); }
  g.fillStyle='#8d8370'; g.fillRect(0,0,Wc,p*0.8); }
function houTrain(a,glowTex){ const R=HOU.R(a)+HOU.lfFac+4.5, [x,y]=f65P(a,R), grp=new THREE.Group(); grp.position.copy(W(x,y,HOU.lfTop)); grp.lookAt(W(0,0,HOU.lfTop)); grp.rotateY(Math.PI/2);
  const blk=new THREE.MeshLambertMaterial({color:0x1d1d20,emissive:0x080808}), red=new THREE.MeshLambertMaterial({color:0xa8281e,emissive:0x2a0806}), gold=new THREE.MeshLambertMaterial({color:0xc9a23a,emissive:0x302408});
  const box=(w,h,d,x0,y0,m)=>{ const mm=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); mm.position.set(x0,y0,0); grp.add(mm); };
  box(56,0.8,0.6,0,0.4,gold); box(16,5,6,-4,4.5,blk); box(6,9,6.4,6,6.5,red); box(10,6,6.2,-14,5,red); box(1.8,4,1.8,-9,9.5,blk);
  for(let k=0;k<4;k++){ const wh=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,6.6,14),red); wh.rotation.x=Math.PI/2; wh.position.set(-10+k*5,1.8,0); grp.add(wh); }
  const lamp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xfff2c0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); lamp.scale.set(8,8,1); lamp.position.set(-18,7,0); grp.add(lamp);
  scene.add(grp); f65Ob(x,y,HOU.lfTop,HOU.lfTop+12,30,7,'metal','the train'); }
/* the steel-and-glass wall, the roof */
function houGlassTex(){ const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(205); g.fillStyle='#141c24'; g.fillRect(0,0,512,512);
  for(let k=0;k<90;k++){ g.fillStyle=`rgba(255,${200+r()*40|0},${140+r()*60|0},${0.2+r()*0.4})`; g.fillRect(r()*512,380+r()*130,2,2); }
  const gr=g.createLinearGradient(0,0,0,512); gr.addColorStop(0,'rgba(120,140,160,.10)'); gr.addColorStop(1,'rgba(120,140,160,.02)'); g.fillStyle=gr; g.fillRect(0,0,512,512);
  g.fillStyle='#55705e'; for(let x=0;x<512;x+=64) g.fillRect(x,0,5,512); for(let y=0;y<512;y+=32) g.fillRect(0,y,512,3);
  g.strokeStyle='#5f7b68'; g.lineWidth=4; for(let x=0;x<512;x+=256){ g.beginPath(); g.moveTo(x,0); g.lineTo(x+256,512); g.moveTo(x+256,0); g.lineTo(x,512); g.stroke(); }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
function houRoofTex(){ const c=rCanvas(512,512), g=c.getContext('2d'); g.fillStyle='#4f574a'; g.fillRect(0,0,512,512);
  g.fillStyle='#3a4038'; for(let x=0;x<512;x+=32) g.fillRect(x,0,3,512); g.fillStyle='#6f7a66'; for(let y=0;y<512;y+=128) g.fillRect(0,y,512,10);
  g.strokeStyle='#76806c'; g.lineWidth=5; for(let y=0;y<512;y+=128){ for(let x=0;x<512;x+=64){ g.beginPath(); g.moveTo(x,y+10); g.lineTo(x+32,y+118); g.lineTo(x+64,y+10); g.stroke(); } }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
function houLampBank(a,R,h,glowTex){ const [x,y]=f65P(a,R), c=rCanvas(512,160), g=c.getContext('2d'); g.fillStyle='#2a2d31'; g.fillRect(0,0,512,160);
  for(let j=0;j<3;j++) for(let i=0;i<10;i++){ const cx=28+i*50.5, cy=28+j*52; const gr=g.createRadialGradient(cx,cy,0,cx,cy,22); gr.addColorStop(0,'#ffffff'); gr.addColorStop(0.6,'#fffbea'); gr.addColorStop(1,'#3a3a36'); g.fillStyle=gr; g.beginPath(); g.arc(cx,cy,21,0,Math.PI*2); g.fill(); }
  const m=new THREE.Mesh(new THREE.PlaneGeometry(60,19),new THREE.MeshBasicMaterial({map:rTex(c,{rep:false}),fog:false,side:THREE.DoubleSide})); m.position.copy(W(x,y,h)); m.lookAt(W(0,0,h-25)); scene.add(m);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xfff6dc,transparent:true,opacity:0.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})); s.scale.set(120,60,1); s.position.copy(W(x,y,h)); scene.add(s); }
/* ---- the Daikin scoreboard: our game on it ---- */
function houBoardDraw(){ const B=HOU.board; if(!B) return; const g=B.g, Wc=B.c.width, Hc=B.c.height, p=B.p;
  let PW=window; try{ if(!PW.__DB && window.parent && window.parent.__DB) PW=window.parent; }catch(e){}
  try{ const st=PW.__DB&&PW.__DB.st, fl=window.__lastFl, w=window.__WIND||(typeof WIND!=='undefined'?WIND:null);   /* smooth 2026-12-20 (DW jitter): only redraw (and re-send to the graphics card) when something on it changed */
    const k=JSON.stringify([window.__LBD||null, window.__LBcardN|0, !!PW.__derbyOn, st?[st.i,st.round,(st.list||[]).map(q=>[q.name,q.hr,q.pts,q.sw,q.sws])]:0, fl?[fl.ev,fl.la,fl.landed&&fl.landed.dist,fl.foul,fl.hr,fl.wall]:0, w&&w.mph?Math.round(w.mph):0, document.fonts?document.fonts.status+document.fonts.size:'']);
    if(k===B.key0) return; B.key0=k; }catch(e){}
  g.fillStyle='#0b0f18'; g.fillRect(0,0,Wc,Hc);
  const hd=Hc*0.15, rib=Hc*0.18, xL=0, wL=Wc*0.2, xC=Wc*0.215, wC=Wc*0.57, xR=Wc*0.8, wR=Wc*0.2, hTop=Hc-hd-rib-p*0.6;
  { g.fillStyle='#0a1020'; g.fillRect(0,0,Wc,hd); const cx=Wc*0.5; g.fillStyle='#2a76e0'; g.beginPath(); g.moveTo(cx-Wc*0.13,hd*0.86); g.lineTo(cx-Wc*0.105,hd*0.14); g.lineTo(cx-Wc*0.08,hd*0.86); g.closePath(); g.fill();
    ctFit(g,'DAIKIN',cx-Wc*0.005,hd*0.55,Wc*0.15,hd*0.8,'bold italic','#3a8af0'); ctFit(g,'PARK',cx+Wc*0.1,hd*0.55,Wc*0.05,hd*0.42,'bold','#ffffff'); g.fillStyle='#1b4fa8'; g.fillRect(0,hd-p*0.3,Wc,p*0.3); }
  g.save(); g.translate(0,hd+p*0.3);
  /* left panel: the derby standings or today's lineup */
  g.fillStyle='#0d2a5c'; g.fillRect(xL,0,wL,hTop); g.fillStyle='#1b4fa8'; g.fillRect(xL,0,wL,hTop*0.11);
  const DBx=PW.__DB, st=DBx&&DBx.st, derby=!!(PW.__derbyOn&&st&&st.list);
  ctFit(g,derby?'HOME RUN DERBY':'NOW BATTING',xL+wL/2,hTop*0.055,wL*0.9,hTop*0.07,'bold','#ffffff');
  let rows=[]; try{ if(derby){ rows=st.list.map((q,i)=>[String(q.name||'').toUpperCase(),String(q.pts!=null?q.pts:(q.hr|0)),i===st.i]); }
    else { const lu=((typeof VB!=='undefined'&&VB.cardData&&VB.cardData.lineup)||[]); rows=lu.map((q,i)=>[(i+1)+'  '+String(q.name||'').toUpperCase(),'',!!q.up]); } }catch(e){}
  rows=rows.slice(0,10); const rh=(hTop*0.86)/Math.max(8,rows.length);
  rows.forEach((rw,i)=>{ const y=hTop*0.13+rh*(i+0.5); if(rw[2]){ g.fillStyle='#e86f22'; g.fillRect(xL+p*0.4,y-rh*0.46,wL-p*0.8,rh*0.92); }
    ctFit(g,rw[0],xL+p*1.2,y,wL*0.72,rh*0.62,'bold','#ffffff','left'); if(rw[1]!=='') ctTxt(g,rw[1],xL+wL-p*1.4,y,`bold ${Math.round(rh*0.66)}px Arial`,'#ffd34a','right'); });
  if(!rows.length) ctFit(g,'DW\u2019S SLOWPITCH 27',xL+wL/2,hTop*0.5,wL*0.9,hTop*0.08,'bold','#ffffff');
  /* center: the batter card the video boards show */
  g.fillStyle='#000'; g.fillRect(xC,0,wC,hTop);
  try{ const vc=(typeof VB!=='undefined'&&VB.card)||null; if(vc&&vc.width){ const k=Math.min(wC/vc.width,hTop/vc.height), w=vc.width*k, h=vc.height*k; g.drawImage(vc,xC+(wC-w)/2,(hTop-h)/2,w,h); } else ctFit(g,'DW\u2019S SLOWPITCH 27',xC+wC/2,hTop/2,wC*0.8,hTop*0.2,'bold','#ffffff'); }catch(e){}
  /* right panel: the last swing */
  g.fillStyle='#0d2a5c'; g.fillRect(xR,0,wR,hTop); g.fillStyle='#1b4fa8'; g.fillRect(xR,0,wR,hTop*0.11); ctFit(g,'LAST HIT',xR+wR/2,hTop*0.055,wR*0.9,hTop*0.07,'bold','#ffffff');
  const fl=window.__lastFl, S=[['EXIT VELO',fl&&fl.ev?Math.round(fl.ev)+' MPH':'-'],['LAUNCH',fl&&fl.la!=null?Math.round(fl.la)+'\u00b0':'-'],['DISTANCE',fl&&fl.landed?Math.round(fl.landed.dist)+' FT':'-'],['RESULT',fl?(fl.foul?'FOUL':fl.hr?'HOME RUN':fl.wall?'OFF THE WALL':'IN PLAY'):'-']];
  try{ const w=window.__WIND||(typeof WIND!=='undefined'?WIND:null); S.push(['WIND',w&&w.mph?Math.round(w.mph)+' MPH':'ROOF CLOSED']); }catch(e){}
  S.forEach(([k,v],i)=>{ const y=hTop*0.17+i*hTop*0.17; ctFit(g,k,xR+wR/2,y,wR*0.85,hTop*0.05,'bold','#9fc0f0'); ctFit(g,v,xR+wR/2,y+hTop*0.075,wR*0.88,hTop*0.085,'bold','#ffffff'); });
  g.restore();
  /* ribbon: the line score / count panel */
  g.fillStyle='#071226'; g.fillRect(0,Hc-rib,Wc,rib); g.fillStyle='#e86f22'; g.fillRect(0,Hc-rib,Wc,p*0.35);
  try{ const lp=lbPanel(window.__LBD||null); if(lp&&lp.width){ const k=Math.min(Wc*0.62/lp.width,(rib-p*0.8)/lp.height), w=lp.width*k, h=lp.height*k; g.drawImage(lp,(Wc-w)/2,Hc-rib+(rib-h)/2+p*0.2,w,h); } }catch(e){}
  ctFit(g,'DW\u2019S SLOWPITCH 27',Wc*0.1,Hc-rib/2,Wc*0.17,rib*0.4,'bold','#ffffff'); ctFit(g,derby?'HR DERBY':'PLAY BALL',Wc*0.9,Hc-rib/2,Wc*0.17,rib*0.4,'bold','#ffd34a');
  B.t.needsUpdate=true; }
function houBoard(){ const [a0,a1]=HOU.brd, off=HOU.brdOff, [h0,h1]=HOU.brdH, L=ctArc(a0,a1,off), p=Math.min(16,4096/L), c=rCanvas(Math.round(L*p),Math.round((h1-h0)*p)), g=c.getContext('2d');
  const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  ctCurved(a0,a1,off,h0,h1,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,fog:false}),30);
  ctCurved(a0-0.3,a1+0.3,off+2.5,h0-3,h1+2,new THREE.MeshLambertMaterial({color:0x1c2230,side:THREE.DoubleSide}),30);   // frame and back
  houSign('board',a0-0.3,a1+0.3,h0-3,h1+2,'the Daikin scoreboard');
  { const steel=new THREE.MeshLambertMaterial({color:0x5c636b,emissive:0x101214}); for(let k=0;k<=5;k++){ const a=a0+0.4+(a1-a0-0.8)*k/5, [x,y]=f65P(a,HOU.R(a)+off+1.2), H=h0-3; const m=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.4,H,10),steel); m.position.copy(W(x,y,H/2)); scene.add(m); }
    for(let k=0;k<=1;k++){ const [x,y]=f65P(HOU.est[k],HOU.R(HOU.est[k])+off+1.2); const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1.3,60,10),steel); m.position.copy(W(x,y,30)); scene.add(m); } }   /* DW 2026-12-19: the board stands up on steel poles, above the suites */
  HOU.board={c,g,t,p};
  try{ const hTop=c.height*(1-0.15-0.18)-p*0.6, vc=rCanvas(1600,Math.round(1600*hTop/(c.width*0.57))); VB.card=vc; VB.cardTex=null; VB.aspR=vc.width/vc.height; window.__LBcard=vc; drawBoardCard(VB.cardData||null); }catch(e){ console.warn('hou card',e); }   /* the batter card the other parks' video boards show */
  houBoardDraw(); (window.__every||((f,ms)=>setInterval(f,ms)))(()=>{ try{ if(!document.hidden) houBoardDraw(); }catch(e){} },500); }
async function houBuild(){ const glowTex=makeGlow(); HOU.signs=[];
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x14161a); }catch(e){}
  const crowd=new THREE.MeshBasicMaterial({map:houCrowdTex(31), color:0xe8e4dc}), crowd2=new THREE.MeshBasicMaterial({map:houCrowdTex(47), color:0xe8e4dc});
  const concrete=new THREE.MeshLambertMaterial({color:0x4a4c4e, side:THREE.DoubleSide, emissive:0x101010}), dark=new THREE.MeshLambertMaterial({color:0x22282a, side:THREE.DoubleSide, emissive:0x080a0a}), teal=houWall();
  /* wall faces */
  houFace(-45,-22,-0.35,0.7,fenceH(-30)-0.4,houLFBoard,{po:true,emi:0.32});
  houFace(-22,HOU.lfA,-0.35,0.7,fenceH(-15)-0.4,houLCFace,{po:true,emi:0.3});
  houFace(HOU.lfA,20,-0.35,0.7,fenceH(5)-0.4,houCFFace,{po:true,emi:0.3});
  houFace(20,45,-0.35,0.7,fenceH(30)-0.4,houRFFace,{po:true,emi:0.32});
  /* left: Crawford Boxes, concourse, signs, train, glass */
  houBank(-47,HOU.lfA,0.5,HOU.lfD,HOU.lfH,crowd,46);
  ctStrip(-47,HOU.lfA,()=>0.5,a=>fenceH(Math.max(-45,Math.min(45,a))),a=>HOU.lfH(a,0.5),dark,40);
  houFace(-47,HOU.lfA,HOU.lfFac,HOU.lfBT(-30)-1,HOU.lfTop,houFacade,{px:18,emi:0.35,N:50});
  houSide(HOU.lfA,0,HOU.lfFac,a=>0,(a,d)=>HOU.lfH(a,d)+1,concrete);
  houBank(-47,HOU.lfA,HOU.lfFac,HOU.glass(-30),()=>HOU.lfTop,concrete,30);   // the train's ledge
  houTrain(-13.6,glowTex);
  const glassM=new THREE.MeshLambertMaterial({map:houGlassTex(),emissive:0xffffff,emissiveIntensity:0.18,side:THREE.DoubleSide}); glassM.map.repeat.set(1,1);
  { const pos=[], uv=[], idx=[], N=80; let s=0, prev=null; for(let i=0;i<=N;i++){ const a=-80+(HOU.brd[0]+80)*i/N, [x,y]=f65P(a,HOU.R(a)+HOU.glass(a)+(a<-45?(-45-a)*2.2:0)); if(prev) s+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y]; const h0=HOU.glassH0(a);
      pos.push(...W(x,y,h0).toArray(), ...W(x,y,HOU.roofH).toArray()); uv.push(s/90,h0/90, s/90,HOU.roofH/90); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,glassM)); }
  f65Tower(-36,HOU.R(-36)+HOU.lfFac+12,150,glowTex); f65Tower(-21,HOU.R(-21)+HOU.lfFac+12,150,glowTex);
  /* center: batter's eye, the deck, signs on the glass */
  /* left-center: the two-level bullpen block (as in DW's photo) */
  houFace(HOU.lfA,HOU.eyA,1.5,0,34,(g,Wc,Hc,p,sOf)=>{ g.fillStyle='#2c4a40'; g.fillRect(0,0,Wc,Hc); const hOf=h=>Hc-h*p;
    for(let x=sOf(HOU.lfA)+p*2;x<Wc-p*4;x+=p*7){ g.fillStyle='#10161a'; g.fillRect(x,hOf(12),p*5,p*7); g.fillRect(x,hOf(24),p*5,p*7); g.fillStyle='rgba(230,120,40,.35)'; g.fillRect(x+p,hOf(7),p*1.2,p*2); g.fillRect(x+p*3,hOf(19),p*1.2,p*2); }
    g.fillStyle='#16191c'; g.fillRect(0,0,Wc,hOf(28)); const L=[['Bank of America','#012169','#fff'],['POINTFIVE','#f3f3f3','#1a7f5a'],['EMCOR','#1f3d7a','#fff']], n=L.length;
    for(let k=0;k<n;k++){ const x0=Wc*k/n+p, w=Wc/n-p*2; houBox(g,x0,p*0.8,w,hOf(28)-p*1.6,L[k][1],'#fff',p*0.2); ctFit(g,L[k][0],x0+w/2,hOf(31),w*0.85,p*3.4,'bold',L[k][2]); } },{px:20,emi:0.3});
  ctCurved(HOU.lfA,HOU.eyA,3.5,0,34,dark,8); ctStrip(HOU.lfA,HOU.eyA,()=>1.5,()=>34,()=>34.4,dark,6);
  /* dead center: the batter's eye, star straight behind the pitcher */
  ctCurved(HOU.eyA,HOU.cfA,1.5,0,46,houFaceMat(()=>{ const c=rCanvas(1024,512), g=c.getContext('2d'), r=mulberry(9), sx=1024*(0-HOU.eyA)/(HOU.cfA-HOU.eyA); g.fillStyle='#2f3a36'; g.fillRect(0,0,1024,512); for(let k=0;k<9000;k++){ g.fillStyle=`rgba(${r()<0.5?0:120},${r()<0.5?20:140},${r()<0.5?10:120},${r()*0.12})`; g.fillRect(r()*1024,r()*512,2,2); }
    g.strokeStyle='rgba(20,26,24,.85)'; g.lineWidth=14; g.beginPath(); for(let k=0;k<10;k++){ const an=-Math.PI/2+k*Math.PI/5, rr=k%2?60:150; g.lineTo(sx+rr*Math.cos(an),250+rr*Math.sin(an)); } g.closePath(); g.stroke(); return c; }),12);
  ctCurved(HOU.eyA,HOU.cfA,3.5,0,46,dark,12); ctStrip(HOU.eyA,HOU.cfA,()=>1.5,()=>46,()=>46.4,dark,8);
  houSide(HOU.eyA,1.5,3.5,a=>34,a=>46,dark);
  for(let a=HOU.eyA;a<HOU.cfA-0.01;a+=1){ const b=Math.min(HOU.cfA,a+1), m=(a+b)/2, [x,y]=f65P(m,HOU.R(m)+2.5); f65Ob(x,y,0,46,(b-a)*Math.PI/180*HOU.R(m)+0.6,2.4,'wood',"the batter's eye"); }
  houBank(HOU.cfA,HOU.rfA,3,HOU.cfD,(a,d)=>HOU.cfH(d),crowd2,16);
  ctStrip(HOU.cfA,HOU.rfA,()=>2.6,a=>fenceH(a),()=>HOU.cfH(3),dark,12);
  houFace(4.8,11.2,14,HOU.cfH(14)+1,HOU.cfH(14)+6.5,(g,Wc,Hc,p)=>{ g.fillStyle='#c8102e'; g.fillRect(0,0,Wc,Hc); for(let k=0;k<3;k++) ctFit(g,'Budweiser',Wc*(k+0.5)/3,Hc*0.55,Wc/3*0.8,Hc*0.7,'bold italic','#ffffff'); },{emi:0.4,px:20});
  houSign('cfrail',4.8,11.2,HOU.cfH(14)+1,HOU.cfH(14)+6.5,'the Budweiser sign');
  houFace(HOU.cfA,HOU.rfA,HOU.cfBack,HOU.cfH(HOU.cfD),62,(g,Wc,Hc,p,sOf)=>{ g.fillStyle='#5a4a40'; g.fillRect(0,0,Wc,Hc); const r=mulberry(3); for(let x=0;x<Wc;x+=p*8){ g.fillStyle='#14181c'; g.fillRect(x+p*0.5,Hc*0.55,p*7,Hc*0.3); for(let q=0;q<3;q++){ g.fillStyle=['#e66f24','#1d2846','#dcdcd6'][(q+Math.floor(r()*3))%3]; g.fillRect(x+p*(1+q*2.2),Hc*0.72,p*1.2,Hc*0.13); } }
    const hOf=h=>Hc-(h-HOU.cfH(HOU.cfD))*p, x0=sOf(5), x1=sOf(8), x2=sOf(8.4), x3=sOf(11.3); houBox(g,x0,hOf(56),x1-x0,6*p,'#d91f26','#fff',p*0.2); ctFit(g,'Coca-Cola',(x0+x1)/2,hOf(53),(x1-x0)*0.8,p*4,'bold italic','#fff');
    houBox(g,x2,hOf(57),x3-x2,7*p,'#1d3f8a','#fff',p*0.2); ctFit(g,'Methodist',(x2+x3)/2,hOf(53.5),(x3-x2)*0.8,p*4.4,'bold italic','#fff'); },{px:16,emi:0.32});
  houSign('cfback',5,8,50,56,'the Coca-Cola sign'); houSign('cfback',8.4,11.3,50,57,'the Methodist sign');
  houBank(HOU.cfA,HOU.rfA,HOU.cfBack,HOU.glass(HOU.rfA),()=>62,concrete,12);
  const glassSign=(a0,a1,h0,h1,draw,name)=>{ const off=a=>HOU.glass(a)-0.6, L=ctArc(a0,a1,off((a0+a1)/2)), p=Math.min(14,2048/L), c=rCanvas(Math.round(L*p),Math.round((h1-h0)*p)); draw(c.getContext('2d'),c.width,c.height,p);
    const t=rTex(c,{rep:false}); houCurvedV(a0,a1,off,h0,h1,new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.5,side:THREE.DoubleSide}),10); houSign('glass',a0,a1,h0,h1,name); };
  glassSign(-8.6,-5.4,64,98,(g,w,h)=>{ g.fillStyle='#f6f6f6'; g.fillRect(0,0,w,h); g.strokeStyle='#5a3f9a'; g.lineWidth=w*0.06; g.beginPath(); g.ellipse(w/2,h*0.5,w*0.36,h*0.3,0,0,Math.PI*2); g.stroke(); g.strokeStyle='#e33b2f'; g.lineWidth=w*0.03; g.beginPath(); g.ellipse(w/2,h*0.5,w*0.26,h*0.2,0,Math.PI*1.1,Math.PI*1.9); g.stroke(); ctFit(g,'OXY',w/2,h*0.5,w*0.5,h*0.16,'bold','#d0202a'); },'the Oxy sign');
  glassSign(-4.4,-2.6,64,73,(g,w,h)=>{ g.fillStyle='#1d2a4a'; g.fillRect(0,0,w,h); ctFit(g,'Gallagher',w/2,h*0.6,w*0.85,h*0.35,'bold','#fff'); g.fillStyle='#fff'; g.beginPath(); g.arc(w/2,h*0.25,h*0.13,0,Math.PI*2); g.fill(); },'the Gallagher sign');
  glassSign(1.2,7.4,66,88,(g,w,h)=>{ g.fillStyle='#f4f4f4'; g.fillRect(0,0,w,h); g.fillStyle='#ef6a1f'; g.beginPath(); g.arc(w*0.2,h/2,h*0.3,0,Math.PI*2); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.moveTo(w*0.16,h*0.32); g.lineTo(w*0.26,h*0.5); g.lineTo(w*0.16,h*0.68); g.fill(); ctFit(g,'PNC',w*0.6,h*0.55,w*0.5,h*0.6,'bold','#3a3a3a'); },'the PNC sign');
  /* right: lower deck, Chevy fascia + ribbon board, upper deck, Daikin board */
  houBank(HOU.rfA,HOU.aE,0.5,HOU.rfD,HOU.lowH,crowd,40);
  ctStrip(HOU.rfA,HOU.aE,()=>0.5,a=>fenceH(Math.min(45,a)),a=>HOU.lowH(a,0.5),dark,40);
  houFace(HOU.rfA,HOU.aE,HOU.rfFas,HOU.lowT(30),HOU.lowT(30)+12,(g,Wc,Hc,p,sOf)=>{ g.fillStyle='#1c1f24'; g.fillRect(0,0,Wc,Hc);
      const rib=4*p, y0=Hc-rib; g.fillStyle='#0c0c0c'; g.fillRect(0,y0,Wc,rib); g.fillStyle='#f2c418'; g.fillRect(0,y0+p*0.3,Wc,rib-p*0.6);
      for(let x=sOf(13);x<Wc;x+=sOf(21)-sOf(13)) ctFit(g,x%2?'DW\u2019S SLOWPITCH 27  \u00b7  HOME RUN DERBY':'DOGGETT  \u00b7  LEARN MORE AT DOGGETT.COM',x,y0+rib/2,(sOf(21)-sOf(13))*0.9,rib*0.6,'bold','#1a1a1a');
      const n=Math.round((HOU.aE-HOU.rfA)/4.7); for(let k=0;k<n;k++){ const A0=HOU.rfA+k*(HOU.aE-HOU.rfA)/n+0.25, A1=HOU.rfA+(k+1)*(HOU.aE-HOU.rfA)/n-0.25, x=sOf(A0), w=sOf(A1)-x, nm=k%2?'Silverado':'Chevy';
        houBox(g,x,p*1.2,w,Hc-rib-p*2.2,'#2a2e34','#56606a',p*0.2); if(k%2) ctFit(g,'SILVERADO',x+w/2,(Hc-rib)/2+p*0.3,w*0.8,p*4,'bold','#e8e8e8'); else { g.fillStyle='#d4a72c'; const cx=x+w*0.3, cy=(Hc-rib)/2+p*0.3, s=p*2.2; g.fillRect(cx-s*1.4,cy-s*0.35,s*2.8,s*0.7); g.fillRect(cx-s*0.45,cy-s*0.8,s*0.9,s*1.6); ctFit(g,'Chevy',x+w*0.66,cy,w*0.5,p*4,'bold','#f0f0f0'); }
        houSign('fas',A0,A1,4.5,12,'the '+nm+' sign'); } },{px:20,emi:0.38,N:50});
  houSign('fas',HOU.rfA,HOU.aE,0,4.4,'the ribbon board');
  houBank(HOU.rfA,HOU.aE,HOU.upD0,HOU.upD1,HOU.upH,crowd2,40);
  ctStrip(HOU.rfA,HOU.aE,()=>HOU.upD0-0.6,a=>HOU.fasT(a),a=>HOU.fasT(a)+1.2,dark,30);
  ctStrip(HOU.rfA,HOU.aE,()=>HOU.upBack,()=>0,a=>HOU.upT(a)+1.5,concrete,30);
  { const sw=(a)=>{ const pos=[], d0=HOU.rfFas, d1=HOU.upBack; const P=(d,h)=>{ const [x,y]=f65P(a,HOU.R(a)+d); return W(x,y,h); }; const pts=[P(d0,0),P(d1,0),P(d1,HOU.upT(a)+1.5),P(d0,HOU.fasT(a))]; const gg=new THREE.BufferGeometry().setFromPoints([pts[0],pts[1],pts[2],pts[0],pts[2],pts[3]]); gg.computeVertexNormals(); scene.add(new THREE.Mesh(gg,concrete)); }; sw(HOU.rfA); sw(HOU.aE); }
  houBoard();
  { const [a0,a1]=HOU.est; houFace(a0,a1,HOU.brdOff,62,94,(g,w,h)=>{ g.fillStyle='#f0c23a'; g.fillRect(0,0,w,h); g.fillStyle='#1d2f5a'; g.beginPath(); g.arc(w/2,h*0.45,w*0.36,0,Math.PI*2); g.fill(); g.fillStyle='#f0c23a'; g.beginPath(); for(let k=0;k<10;k++){ const an=-Math.PI/2+k*Math.PI/5, rr=k%2?w*0.08:w*0.2; g.lineTo(w/2+rr*Math.cos(an),h*0.45+rr*Math.sin(an)); } g.fill(); ctFit(g,'ESTRELLA',w/2,h*0.18,w*0.6,h*0.06,'bold','#fff'); ctFit(g,'JALISCO',w/2,h*0.72,w*0.6,h*0.06,'bold','#fff'); ctFit(g,'Estrella Jalisco',w/2,h*0.9,w*0.85,h*0.08,'bold italic','#1d2f5a'); },{px:10,emi:0.45});
    houSign('board',a0,a1,62,94,'the Estrella Jalisco sign'); }
  ctStrip(HOU.brd[0]-0.5,75,a=>HOU.upBack+(a>45?(a-45)*2:0)+18,()=>HOU.upT(30)+4,()=>HOU.roofH,new THREE.MeshLambertMaterial({map:houRoofTex(),emissive:0x0a0c0a,side:THREE.DoubleSide}),40);   // back of the upper deck up to the roof
  /* foul-line stands */
  CT.aisleM=concrete; HOU.fs=[ctFoulStand(-1,crowd2,concrete), ctFoulStand(1,crowd,concrete)];
  /* the roof */
  { const t=houRoofTex(); t.repeat.set(8,6); const m=new THREE.Mesh(new THREE.PlaneGeometry(1500,1200),new THREE.MeshLambertMaterial({map:t,emissive:0x111410,side:THREE.DoubleSide})); m.rotation.x=Math.PI/2; m.position.copy(W(0,330,HOU.roofH)); scene.add(m); }
  for(const [a,h] of [[-28,168],[-8,180],[14,178],[34,170]]) houLampBank(a,HOU.R(a)+(a<HOU.lfA?HOU.glass(a)-6:120),h,glowTex);
  window.__chCleared=houCleared; }
function houCurvedV(a0,a1,off,h0,h1,mat,N){ const pos=[], uv=[], idx=[]; for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, [x,y]=f65P(a,HOU.R(a)+off(a)); pos.push(...W(x,y,h0).toArray(), ...W(x,y,h1).toArray()); uv.push(i/N,0, i/N,1); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); const m=new THREE.Mesh(g,mat); scene.add(m); return m; }
/* a side wall at angle a from d0 to d1, bottom b(a,d) to top t(a,d) */
function houSide(a,d0,d1,b,t,mat){ const ws=[], gi=[]; for(let j=0;j<=8;j++){ const d=d0+(d1-d0)*j/8, [x,y]=f65P(a,HOU.R(a)+d); ws.push(W(x,y,b(a,d)),W(x,y,t(a,d))); if(j<8){ const k=j*2; gi.push(k,k+2,k+1,k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry().setFromPoints(ws); g.setIndex(gi); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,mat)); }
function houFaceMat(mk){ const t=rTex(mk(),{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.18,side:THREE.DoubleSide}); }
function houFlagO(){ const a=-30, [x,y]=f65P(a,HOU.R(a)+HOU.lfFac+4); f65Ob(x,y,HOU.lfTop,HOU.lfTop+30,1.3,1.3,'metal','a flag pole',{cyl:true}); return {px:x, py:y, poleH:HOU.lfTop+30, k:1.2}; }
/* where a ball meets something behind the wall */
function houGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), aB=Math.atan2(B.x,B.y)*180/Math.PI, aA=Math.atan2(A.x,A.y)*180/Math.PI, rB=Math.hypot(B.x,B.y), rA=Math.hypot(A.x,A.y);
    const lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    const hit=(f,name,snd)=>Object.assign(lerp(f,name),{ob:true,sound:snd||'metal',dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]});
    if(!noObs && rB>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if(f65ObHit(ob,x,y,h)) return hit(f,ob.name,ob.sound); } }
    const dA=rA-HOU.R(aA), dB=rB-HOU.R(aB), cross=D=>(dA<D && dB>=D)?(D-dA)/Math.max(1e-6,dB-dA):-1, hAt=f=>A.h+(B.h-A.h)*f, aAt=f=>aA+(aB-aA)*f;
    const sign=(s,f,dflt,snd)=>{ const z=houSignAt(s,aAt(f),hAt(f)); if(z) return noObs?lerp(f,z.name):hit(f,z.name,z.snd); return dflt?lerp(f,dflt):null; };
    if(Math.abs(aB)<=HOU.aE){
      if(aB<HOU.lfA){ if(dB>=0.5 && dB<=HOU.lfD && B.h<=HOU.lfH(aB,dB)) return lerp(1,'the Crawford Boxes');
        const f=cross(HOU.lfFac); if(f>=0 && hAt(f)<=HOU.lfTop){ const r=sign('lf',f,'the concourse'); if(r) return r; }
        if(dB>HOU.lfFac && dB<HOU.glass(aB) && B.h<=HOU.lfTop) return lerp(1,'the concourse'); }
      else if(aB<HOU.eyA){ if(dB>=0.5 && dB<=4 && B.h<=34) return lerp(1,'the bullpen'); }
      else if(aB<HOU.cfA){ /* batter's eye: an obstacle */ }
      else if(aB<HOU.rfA){ if(dB>=3 && dB<=HOU.cfD && B.h<=HOU.cfH(dB)) return lerp(1,'the seats');
        let f=cross(14); if(f>=0){ const r=sign('cfrail',f,null,'metal'); if(r) return r; }
        f=cross(HOU.cfBack); if(f>=0 && hAt(f)<=62){ const r=sign('cfback',f,'the suites'); if(r) return r; }
        if(dB>HOU.cfBack && dB<HOU.glass(aB) && B.h<=62) return lerp(1,'the concourse'); }
      else { if(dB>=0.5 && dB<=HOU.rfD && B.h<=HOU.lowH(aB,dB)) return lerp(1,'the right field seats');
        let f=cross(HOU.rfFas); if(f>=0){ const h=hAt(f), a=aAt(f), lt=HOU.lowT(a); if(h<=lt) return lerp(f,'the right field seats'); if(h<=lt+12){ const z=houSignAt('fas',a,h-lt); if(z) return noObs?lerp(f,z.name):hit(f,z.name,z.name==='the ribbon board'?'glass':'metal'); } }
        if(dB>=HOU.upD0 && dB<=HOU.upD1 && B.h<=HOU.upH(aB,dB)) return lerp(1,'the upper deck');
        f=cross(HOU.upBack); if(f>=0 && hAt(f)<=HOU.upT(aAt(f))+1.5) return lerp(f,'the upper deck');
        f=cross(HOU.brdOff); if(f>=0){ const r=sign('board',f,null); if(r) return r; }
        if(dB>HOU.upBack+17) return lerp(1,'the upper deck'); }
      { const ga=Math.max(-80,Math.min(HOU.brd[0],aB)); if(aB<HOU.brd[0]){ const f=cross(HOU.glass(ga)); if(f>=0 && hAt(f)>=HOU.glassH0(ga)-2 && hAt(f)<=HOU.roofH){ const r=sign('glass',f,null); if(r) return r; return noObs?lerp(f,'the glass wall'):hit(f,'the glass wall','glass'); } } } }
    if(B.h>=HOU.roofH-1) return noObs?lerp(1,'the roof'):hit(1,'the roof','metal');
    for(const fs of (HOU.fs||[])){ const d=(B.x-fs.P0[0])*fs.n[0]+(B.y-fs.P0[1])*fs.n[1], s=(B.x-fs.P0[0])*fs.u[0]+(B.y-fs.P0[1])*fs.u[1], dA2=(A.x-fs.P0[0])*fs.n[0]+(A.y-fs.P0[1])*fs.n[1], F=CT.foul;
      if(s<0 || s>fs.L) continue;
      if(dA2<0.6 && d>=0.6 && A.h+(B.h-A.h)*Math.max(0,Math.min(1,(0.6-dA2)/Math.max(1e-6,d-dA2)))<4) break;
      if(d>=0.6 && d<=F.dep && B.h<=4+F.slope*d) return lerp(1,'the crowd'); } }
  return null; }
/* the live call (regular games): "He cleared ..." only for the big things he flies over */
function houCleared(path){ return null; }
/* ==== tor3 2026-12-20 (DW "lets build the Toronto Baseball Stadium, call it Toronto"): the dome in Toronto, built in 3D from his two pictures ====
   Real 2023 fences: 328 down the lines, 368 left center, 381 left-center alley, 400 center, 372 right-center alley, 359 right center.
   Wall heights from the club's numbers: 14'4" LF line, 11'2" LC, 12'9" LC alley, 8' CF, 10'9" RC alley, 14'4" RC, 12'7" RF line. Blue padded wall.
   Corners: lower bowl, a fascia with a blue ribbon board and our own signs, the second deck, a row of suites with glass and a ribbon, the upper deck.
   Center: black batter's eye, two-level bullpens left and right of it, the Outfield District deck on top, the hotel windows behind it,
   and the big video board (OUR video board) with the visiting box score on the left board and the home box score on the right one.
   Softball home runs land 30-120 ft past the fence, so the decks, boards and windows sit closer than the real ones (as in Houston) so they can be hit.
   Roof closed (no wind). Signs are our own (DW 2026-12-20 "make them our own signs"). Every sign, board and window is hittable and named;
   a ball into the seats disappears. */
const TOR={ dA:13, eyA:5, aE:47, lowD:30, fas1:31, midD0:34, midD1:52, suite:53, upD0:56, upD1:110, upBack:111,
  penH:30, cfBack:24, hotelTop:36, brd:[-10,10], brdOff:30, brdH:[38,78], sideL:[-18,-11], sideR:[11,18], roofH:250 };
TOR.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
TOR.fH=a=>fenceH(Math.max(-45,Math.min(45,a)));
TOR.lowH=(a,d)=>TOR.fH(a)+1+0.34*d;                    // the lower bowl
TOR.lowT=a=>TOR.lowH(a,TOR.lowD);
TOR.fasT=a=>TOR.lowT(a)+8;                             // top of the ribbon-board fascia
TOR.midH=(a,d)=>TOR.fasT(a)+0.45*(d-TOR.midD0);        // the second deck
TOR.midT=a=>TOR.midH(a,TOR.midD1);
TOR.suiteT=a=>TOR.midT(a)+12;                          // suites (glass) + ribbon
TOR.upH=(a,d)=>TOR.suiteT(a)+0.5*(d-TOR.upD0);         // the upper deck
TOR.upT=a=>TOR.upH(a,TOR.upD1);
TOR.deckH=d=>TOR.penH+0.1*d;                           // Outfield District standing deck over the bullpens
TOR.signs=[];
function torFr(a){ const V=[[-45,328],[-30,368],[-20,381],[0,400],[20,372],[30,359],[45,328]], q=Math.max(-45,Math.min(45,a));
  for(let i=1;i<V.length;i++) if(q<=V[i][0]){ const f=(q-V[i-1][0])/(V[i][0]-V[i-1][0]), s=f*f*(3-2*f)*0.35+f*0.65; return V[i-1][1]+(V[i][1]-V[i-1][1])*s; } return V[V.length-1][1]; }
function torWallH(a){ return a<-37.5?14.33:a<-25?11.17:a<-10?12.75:a<10?8:a<25?10.75:a<37.5?14.33:12.58; }
function torSign(s,a0,a1,h0,h1,name,snd){ TOR.signs.push({s,a0,a1,h0,h1,name,snd:snd||'metal'}); }
function torSignAt(s,a,h){ for(const z of TOR.signs) if(z.s===s && a>=z.a0 && a<=z.a1 && h>=z.h0 && h<=z.h1) return z; return null; }
/* our own signs (DW: no real sponsors) */
const TOR_ADS=[['DW\u2019S SLOWPITCH 27','#0b2a5c','#ffffff','the Slowpitch 27 sign'],['DWSlowpitch.com','#f4f6fa','#0b2a5c','the DW Slowpitch sign'],['SW48 on YouTube','#e62117','#ffffff','the SW48 sign'],
  ['SOFTBALL CENTER','#18191c','#ffd23f','the Softball Center sign'],['HR DERBY \u00b7 9 PM ET NIGHTLY','#c8102e','#ffffff','the Home Run Derby sign'],['DAN SMITH','#0f2340','#ffffff','the Dan Smith sign'],
  ['RESMONDO','#6cace4','#0b1f4a','the Resmondo sign'],['JUNO ATHLETICS','#141414','#f4c430','the Juno sign'],['SHORE OL','#003a70','#ffffff','the Shore OL sign'],['CREATOR TEAM','#4d2a78','#ffffff','the Creator Team sign']];
const TOR_WALL_ADS=[TOR_ADS[0],TOR_ADS[1],TOR_ADS[2],TOR_ADS[3],TOR_ADS[4],TOR_ADS[9],['PLAY FREE · DWSlowpitch.com','#1d6fe0','#ffffff'],['OFFICIAL HR DERBY · 9 PM ET','#0b2a5c','#ffd23f']];   /* DW 2026-12-20: no team banners on the wall, only our game and Creator Team banners (team names stay in the stands) */
function torWall(){ if(R_.torw) return R_.torw; const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(93);
  g.fillStyle='#14306a'; g.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=64){ const gr=g.createLinearGradient(x,0,x+64,0); gr.addColorStop(0,'rgba(0,0,0,.25)'); gr.addColorStop(0.12,'rgba(255,255,255,.05)'); gr.addColorStop(0.5,'rgba(255,255,255,.09)'); gr.addColorStop(0.88,'rgba(255,255,255,.03)'); gr.addColorStop(1,'rgba(0,0,0,.28)'); g.fillStyle=gr; g.fillRect(x,0,64,512); }
  for(let k=0;k<2500;k++){ const v=r()-0.5; g.fillStyle=`rgba(${v>0?200:0},${v>0?215:0},${v>0?255:0},${Math.abs(v)*0.06})`; g.fillRect(r()*512,r()*512,1+r()*3,1+r()*3); }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide, emissive:0x060c1c}); m.userData.panelFt=10; return R_.torw=m; }
/* the blue padded wall with our ads along the top and the distances */
function torWallFace(nums,seed,noSeams){ return (g,Wc,Hc,p,sOf)=>{ const r=mulberry(seed||7); g.fillStyle='#14306a'; g.fillRect(0,0,Wc,Hc);
  if(noSeams){ const gr=g.createLinearGradient(0,0,0,Hc); gr.addColorStop(0,'rgba(255,255,255,.07)'); gr.addColorStop(1,'rgba(0,0,0,.12)'); g.fillStyle=gr; g.fillRect(0,0,Wc,Hc); }   /* DW 2026-12-20: no seams in the center field padding */
  else for(let x=0;x<Wc;x+=p*10){ const gr=g.createLinearGradient(x,0,x+p*10,0); gr.addColorStop(0,'rgba(0,0,0,.24)'); gr.addColorStop(0.06,'rgba(255,255,255,.03)'); gr.addColorStop(0.5,'rgba(255,255,255,.08)'); gr.addColorStop(0.94,'rgba(255,255,255,.03)'); gr.addColorStop(1,'rgba(0,0,0,.26)'); g.fillStyle=gr; g.fillRect(x,0,p*10,Hc); }   /* DW 2026-12-20: padded panels twice as wide (10 ft) */
  g.fillStyle='#0a1c44'; g.fillRect(0,0,Wc,p*0.6);
  const bandH=Math.min(Hc*0.42,p*4.2), by=p*0.9, keep=nums.map(([a])=>sOf(a)), adW=p*24, gap=p*4;
  let k=Math.floor(r()*TOR_WALL_ADS.length);
  for(let x=p*2;x+adW<Wc-p*2;x+=adW+gap){ if(keep.some(nx=>nx>x-p*10 && nx<x+adW+p*10)) continue; const [t,bg,fg]=TOR_WALL_ADS[k++%TOR_WALL_ADS.length]; houBox(g,x,by,adW,bandH,bg,'#ffffff',p*0.2); ctFit(g,t,x+adW/2,by+bandH*0.54,adW*0.88,bandH*0.62,'bold',fg); }
  for(const [a,txt] of nums) ctNum(g,String(txt),sOf(a),Hc*0.56,Math.min(Hc*0.62,p*6),'#f4f6fa'); }; }
/* the crowd: blue, white, navy, red */
function torCrowdTex(seed){ const c=rCanvas(1024,512), g=c.getContext('2d'), r=mulberry(seed||5), rows=16, rh=512/rows;
  g.fillStyle='#1b2738'; g.fillRect(0,0,1024,512);
  const shirts=[[20,74,150],[20,74,150],[30,90,175],[18,32,70],[18,32,70],[236,238,242],[236,238,242],[236,238,242],[200,30,40],[150,152,158],[40,40,46],[120,170,220],[90,140,210],[230,190,120]];
  for(let j=0;j<rows;j++){ const y0=j*rh; g.fillStyle='#16243a'; g.fillRect(0,y0+rh*0.8,1024,rh*0.2);
    for(let x=r()*4;x<1024;x+=7.5+r()*3.5){ if(r()<0.07){ g.fillStyle='#1f3c74'; g.fillRect(x,y0+rh*0.45,7,rh*0.35); continue; } const sh=shirts[Math.floor(r()*shirts.length)], k=0.8+r()*0.28, bw=7+r()*3;
      g.fillStyle=`rgb(${Math.min(255,sh[0]*k)|0},${Math.min(255,sh[1]*k)|0},${Math.min(255,sh[2]*k)|0})`; g.fillRect(x,y0+rh*0.38,bw,rh*0.46);
      g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(x+bw-2,y0+rh*0.38,2,rh*0.46);
      const sk=r(); g.fillStyle=sk<0.15?'#5a3e2e':sk<0.3?'#a87a58':`rgb(${212+r()*28|0},${166+r()*30|0},${132+r()*25|0})`; g.beginPath(); g.arc(x+bw/2,y0+rh*0.3,3.3,0,Math.PI*2); g.fill();
      const hat=r(); if(hat<0.32){ g.fillStyle=hat<0.18?'#134a8e':hat<0.26?'#f0f0ee':'#1d2d5c'; g.fillRect(x+bw/2-4,y0+rh*0.17,8,3); } } }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
/* the ribbon-board fascia between the lower bowl and the second deck: blue LED ribbon on top, our sign panels under it */
function torFascia(a0,a1,seed){ return (g,Wc,Hc,p,sOf)=>{ g.fillStyle='#0c1424'; g.fillRect(0,0,Wc,Hc); const rib=Hc*0.42;
  g.fillStyle='#0a3c8c'; g.fillRect(0,0,Wc,rib); g.fillStyle='rgba(255,255,255,.08)'; for(let x=0;x<Wc;x+=p*0.6) g.fillRect(x,0,1,rib);
  const step=sOf(a0+(a1-a0)*0.5)-sOf(a0); for(let x=step*0.25;x<Wc;x+=step*0.5) ctFit(g,(Math.round(x/step*2)%2)?'DW\u2019S SLOWPITCH 27':'HOME RUN DERBY \u00b7 9 PM ET NIGHTLY',x,rib*0.55,step*0.45,rib*0.62,'bold','#ffffff');
  const n=Math.max(1,Math.round(Math.abs(a1-a0)/5)); let k=seed||0;
  for(let i=0;i<n;i++){ const A0=a0+(a1-a0)*i/n+0.3, A1=a0+(a1-a0)*(i+1)/n-0.3, x=sOf(Math.min(A0,A1)), w=Math.abs(sOf(A1)-sOf(A0)), [t,bg,fg,name]=TOR_ADS[k++%TOR_ADS.length];
    houBox(g,x,rib+p*0.6,w,Hc-rib-p*1.2,bg,'#ffffff',p*0.2); ctFit(g,t,x+w/2,rib+(Hc-rib)/2,w*0.86,(Hc-rib)*0.5,'bold',fg); torSign('fas',Math.min(A0,A1),Math.max(A0,A1),0,(Hc-rib)/p,name); } }; }
/* the suites: glass boxes, lit inside, a thin ribbon on top */
function torSuites(g,Wc,Hc,p){ g.fillStyle='#1a1f28'; g.fillRect(0,0,Wc,Hc); const rib=p*2.4; g.fillStyle='#0a3c8c'; g.fillRect(0,0,Wc,rib);
  for(let x=p*3;x<Wc;x+=p*40) ctFit(g,'DW\u2019S SLOWPITCH 27  \u00b7  DWSlowpitch.com',x+p*17,rib*0.55,p*34,rib*0.7,'bold','#ffffff');
  const r=mulberry(611); for(let x=p;x<Wc-p*5;x+=p*13){ const y0=rib+p*1.2, h=Hc-y0-p*1.4; const gr=g.createLinearGradient(0,y0,0,y0+h); gr.addColorStop(0,'#3a4c62'); gr.addColorStop(1,'#d8c79a'); g.fillStyle=gr; g.fillRect(x,y0,p*12,h);
    for(let q=0;q<3;q++) if(r()<0.7){ g.fillStyle=['#134a8e','#f0f0ee','#1d2d5c','#c8102e'][Math.floor(r()*4)]; g.fillRect(x+p*(1.5+q*3.5),y0+h*0.45,p*1.5,h*0.55); g.fillStyle='#b8876a'; g.beginPath(); g.arc(x+p*(2.25+q*3.5),y0+h*0.38,p*0.6,0,Math.PI*2); g.fill(); }
    g.fillStyle='rgba(255,255,255,.12)'; g.fillRect(x,y0,p*12,h*0.25); g.fillStyle='#2a3240'; g.fillRect(x+p*12,y0,p,h); } }
/* ---- the boards: our video board in the middle, box scores left (visitors) and right (home) ---- */
function torBoardDraw(){ const B=TOR.board; if(!B) return; const g=B.g, Wc=B.c.width, Hc=B.c.height, p=B.p;
  let PW=window; try{ if(!PW.__DB && window.parent && window.parent.__DB) PW=window.parent; }catch(e){}
  { const k=JSON.stringify(window.__LBD||null)+'|'+(window.__LBcardN|0)+'|'+!!(PW.__derbyOn&&PW.__DB&&PW.__DB.st&&PW.__DB.st.list)+'|'+(document.fonts?document.fonts.status+document.fonts.size:''); if(k===B.key0) return; B.key0=k; }   /* smooth 2026-12-20 (DW jitter): redrawn (and its big picture re-sent to the graphics card) only when what it shows changed, not every half second, which hitched the ball flight in Toronto */
  g.fillStyle='#05080f'; g.fillRect(0,0,Wc,Hc);
  const hd=Hc*0.12, rib=Hc*0.2, hTop=Hc-hd-rib-p*0.6;
  g.fillStyle='#0a2a66'; g.fillRect(0,0,Wc,hd); g.fillStyle='#1d6fe0'; g.fillRect(0,hd-p*0.35,Wc,p*0.35);
  ctFit(g,'DW\u2019S SLOWPITCH 27',Wc*0.5,hd*0.55,Wc*0.4,hd*0.72,'bold italic','#ffffff'); ctFit(g,TOR.city||'TORONTO',Wc*0.1,hd*0.55,Wc*0.16,hd*0.5,'bold','#9fc8ff'); ctFit(g,'DWSlowpitch.com',Wc*0.9,hd*0.55,Wc*0.16,hd*0.5,'bold','#ffd34a');
  g.fillStyle='#000'; g.fillRect(0,hd+p*0.3,Wc,hTop);
  try{ const vc=(typeof VB!=='undefined'&&VB.card)||null; if(vc&&vc.width){ const k=Math.min(Wc/vc.width,hTop/vc.height), w=vc.width*k, h=vc.height*k; g.drawImage(vc,(Wc-w)/2,hd+p*0.3+(hTop-h)/2,w,h); } else ctFit(g,'DW\u2019S SLOWPITCH 27',Wc/2,hd+hTop/2,Wc*0.6,hTop*0.25,'bold','#ffffff'); }catch(e){}
  g.fillStyle='#071226'; g.fillRect(0,Hc-rib,Wc,rib); g.fillStyle='#1d6fe0'; g.fillRect(0,Hc-rib,Wc,p*0.35);
  try{ const lp=lbPanel(window.__LBD||null); if(lp&&lp.width){ const k=Math.min(Wc*0.6/lp.width,(rib-p*0.8)/lp.height), w=lp.width*k, h=lp.height*k; g.drawImage(lp,(Wc-w)/2,Hc-rib+(rib-h)/2+p*0.2,w,h); } }catch(e){}
  const derby=!!(PW.__derbyOn&&PW.__DB&&PW.__DB.st&&PW.__DB.st.list);
  ctFit(g,'SW48 on YouTube',Wc*0.1,Hc-rib/2,Wc*0.17,rib*0.36,'bold','#ffffff'); ctFit(g,derby?'HR DERBY':'PLAY BALL',Wc*0.9,Hc-rib/2,Wc*0.17,rib*0.4,'bold','#ffd34a');
  B.t.needsUpdate=true; }
/* a side board: the box score of one team (0 = visitors, 1 = home); in the derby: the standings (left) and the last hit (right) */
function torSideDraw(i,force){ const B=TOR.side&&TOR.side[i]; if(!B) return; const g=B.g, Wc=B.c.width, Hc=B.c.height, p=B.p;
  let PW=window; try{ if(!PW.__DB && window.parent && window.parent.__DB) PW=window.parent; }catch(e){}
  const D=window.__LBD||null, st=PW.__DB&&PW.__DB.st, derby=!!(PW.__derbyOn&&st&&st.list) || !!(D&&D.dby), fl=window.__lastFl;
  let rows=[], title='', sub='', cols=['AB','R','H','HR','RBI'];
  if(derby){ if(i===0){ title='HOME RUN DERBY'; cols=['HR','PTS']; try{ rows=(st&&st.list||[]).map((q,k)=>({n:String(q.name||''),v:[q.hr|0,q.pts!=null?q.pts:(q.hr|0)],up:k===st.i})); }catch(e){} if(!rows.length && D&&D.dby) rows=[{n:String(D.dby.n||'HITTER'),v:[D.dby.hr|0,D.dby.pts|0],up:true}]; }
    else { title='LAST HIT'; cols=['']; rows=[['EXIT VELO',fl&&fl.ev?Math.round(fl.ev)+' MPH':'-'],['LAUNCH',fl&&fl.la!=null?Math.round(fl.la)+'\u00b0':'-'],['DISTANCE',fl&&fl.landed?Math.round(fl.landed.dist)+' FT':'-'],['RESULT',fl?(fl.foul?'FOUL':fl.hr?'HOME RUN':fl.wall?'OFF THE WALL':'IN PLAY'):'-'],['PITCHES LEFT',D&&D.dby&&!D.dby.over?String(D.dby.left|0):'-'],['ROOF','CLOSED']].map(([k,v])=>({n:k,v:[v]})); } }
  else { const bx=(D&&D.box&&D.box[i])||null, ls=(D&&D.ls&&D.ls[i])||{}; title=String((bx&&bx.name)||ls.name||(i?'HOME':'VISITORS')); sub=(i?'HOME':'VISITORS')+'  \u00b7  R '+(ls.r|0)+'  H '+(((D&&D.hits)||[])[i]|0);
    rows=bx&&bx.rows?bx.rows.map(q=>({n:q[0],v:q.slice(1,6),up:!!q[6]})):[]; }
  const key=JSON.stringify([derby,i,title,sub,rows]); if(!force && key===B.key) return; B.key=key;
  g.fillStyle='#05080f'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#1d6fe0'; g.lineWidth=p*0.4; g.strokeRect(p*0.2,p*0.2,Wc-p*0.4,Hc-p*0.4);
  const hd=Hc*0.13; g.fillStyle='#0a2a66'; g.fillRect(p*0.4,p*0.4,Wc-p*0.8,hd); ctFit(g,title.toUpperCase(),Wc/2,p*0.4+hd*0.52,Wc*0.9,hd*0.62,'bold','#ffffff');
  let y=p*0.4+hd+p*0.4; if(sub){ ctFit(g,sub,Wc/2,y+Hc*0.035,Wc*0.9,Hc*0.045,'bold','#ffd34a'); y+=Hc*0.07; }
  const nameW=cols.length===1?0.5:cols.length===2?0.62:0.46, cx=k=>Wc*(nameW+(1-nameW-0.03)*(k+0.5)/cols.length);
  if(cols[0]!==''){ cols.forEach((c,k)=>ctFit(g,c,cx(k),y+Hc*0.025,Wc*0.1,Hc*0.04,'bold','#9fc8ff')); y+=Hc*0.055; }
  const n=Math.max(9,rows.length), rh=Math.min(Hc*0.075,(Hc-y-p)/n);
  rows.slice(0,14).forEach((q,k)=>{ const yy=y+rh*(k+0.5); if(q.up){ g.fillStyle='#1d4fa0'; g.fillRect(p*0.8,yy-rh*0.46,Wc-p*1.6,rh*0.92); } else if(k%2){ g.fillStyle='rgba(255,255,255,.05)'; g.fillRect(p*0.8,yy-rh*0.46,Wc-p*1.6,rh*0.92); }
    const nm=String(q.n).toUpperCase(); if(cols[0]===''){ ctFit(g,nm,p*1.6,yy,Wc*0.46,rh*0.5,'bold','#9fc8ff','left'); ctFit(g,String(q.v[0]),Wc-p*1.6,yy,Wc*0.46,rh*0.62,'bold','#ffffff','right'); return; }
    ctFit(g,(derby?'':(k+1)+' ')+nm,p*1.6,yy,Wc*nameW-p*2.4,rh*0.6,'bold','#ffffff','left'); q.v.forEach((v,j)=>ctFit(g,String(v==null?'':v),cx(j),yy,Wc*0.1,rh*0.64,'bold',j===3&&+v>0?'#ffd34a':'#f2f4f8')); });
  if(!rows.length) ctFit(g,'DW\u2019S SLOWPITCH 27',Wc/2,Hc*0.55,Wc*0.85,Hc*0.08,'bold','#ffffff');
  B.t.needsUpdate=true; }
function torBoards(){ const steel=new THREE.MeshLambertMaterial({color:0x4a5260,emissive:0x0c0e12}), frame=new THREE.MeshLambertMaterial({color:0x10151e,side:THREE.DoubleSide});
  const mk=(a0,a1,pxMax)=>{ const off=TOR.brdOff, [h0,h1]=TOR.brdH, L=ctArc(a0,a1,off), p=Math.min(pxMax,4096/L), c=rCanvas(Math.round(L*p),Math.round((h1-h0)*p)), g=c.getContext('2d'), t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
    ctCurved(a0,a1,off,h0,h1,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,fog:false}),24); ctCurved(a0-0.25,a1+0.25,off+2.5,h0-2.5,h1+2,frame,24); return {c,g,t,p}; };
  const [a0,a1]=TOR.brd, [h0,h1]=TOR.brdH; TOR.board=mk(a0,a1,16); torSign('board',a0-0.25,a1+0.25,h0-2.5,h1+2,'the video board','glass');
  TOR.side=[mk(TOR.sideL[0],TOR.sideL[1],20), mk(TOR.sideR[0],TOR.sideR[1],20)];
  torSign('board',TOR.sideL[0]-0.25,TOR.sideL[1]+0.25,h0-2.5,h1+2,'the scoreboard','glass'); torSign('board',TOR.sideR[0]-0.25,TOR.sideR[1]+0.25,h0-2.5,h1+2,'the scoreboard','glass');
  /* the gaps between the boards: dark panels, and the black band under them down to the hotel roof */
  ctCurved(TOR.sideL[1]+0.25,a0-0.25,TOR.brdOff+1,h0-2.5,h1+2,frame,6); ctCurved(a1+0.25,TOR.sideR[0]-0.25,TOR.brdOff+1,h0-2.5,h1+2,frame,6);
  ctCurved(TOR.sideL[0],TOR.sideR[1],TOR.brdOff+1.5,TOR.hotelTop-0.5,h0-2.5,frame,30);
  for(const a of [TOR.sideL[0]+1,a0-1,a1+1,TOR.sideR[1]-1]){ const [x,y]=f65P(a,TOR.R(a)+TOR.brdOff+2); const m=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.5,h0,10),steel); m.position.copy(W(x,y,h0/2)); scene.add(m); }
  try{ const hTop=TOR.board.c.height*(1-0.12-0.2)-TOR.board.p*0.6, vc=rCanvas(1600,Math.round(1600*hTop/TOR.board.c.width)); VB.card=vc; VB.cardTex=null; VB.aspR=vc.width/vc.height; window.__LBcard=vc; drawBoardCard(VB.cardData||null); }catch(e){ console.warn('tor card',e); }   /* the batter card the other parks' video boards show */
  const tick=()=>{ try{ if(document.hidden) return; torBoardDraw(); torSideDraw(0); torSideDraw(1); }catch(e){} };
  torBoardDraw(); torSideDraw(0,true); torSideDraw(1,true); (window.__every||((f,ms)=>setInterval(f,ms)))(tick,500); }
async function torBuild(){ const glowTex=makeGlow(); TOR.signs=[];
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x12151c); }catch(e){}
  const crowd=new THREE.MeshBasicMaterial({map:torCrowdTex(23), color:0xe6e8ee}), crowd2=new THREE.MeshBasicMaterial({map:torCrowdTex(57), color:0xdfe2ea}), crowd3=new THREE.MeshBasicMaterial({map:torCrowdTex(81), color:0xd0d4de});
  const concrete=new THREE.MeshLambertMaterial({color:0x3c4048, side:THREE.DoubleSide, emissive:0x0e1014}), dark=new THREE.MeshLambertMaterial({color:0x141a24, side:THREE.DoubleSide, emissive:0x05070a});
  /* the wall: one picture per height run */
  const RUNS=[[-45,-37.5,[[-43,PARK.LF]]],[-37.5,-25,[[-30,PARK.LC]]],[-25,-10,[[-20,381]]],[-10,10,[[0,PARK.CF]]],[10,25,[[20,372]]],[25,37.5,[[30,PARK.RC]]],[37.5,45,[[43,PARK.RF]]]];
  RUNS.forEach(([a0,a1,nums],k)=>houFace(a0,a1,-0.35,0.6,TOR.fH((a0+a1)/2)-0.35,torWallFace(nums,11+k*7,a0===-10),{po:true,emi:0.3}));
  /* corners: lower bowl, fascia, second deck, suites, upper deck */
  for(const s of [-1,1]){ const A0=s<0?-TOR.aE:TOR.dA, A1=s<0?-TOR.dA:TOR.aE;
    houBank(A0,A1,0.5,TOR.lowD,TOR.lowH,crowd,40);
    ctStrip(A0,A1,()=>0.5,a=>TOR.fH(a),a=>TOR.lowH(a,0.5),dark,40);
    houFace(A0,A1,TOR.fas1,TOR.lowT(30)-0.2,TOR.fasT(30),torFascia(A0,A1,s<0?0:5),{px:18,emi:0.42,N:50});
    ctStrip(A0,A1,()=>TOR.fas1+0.5,a=>TOR.fasT(a),a=>TOR.fasT(a)+0.8,concrete,30);
    houBank(A0,A1,TOR.midD0,TOR.midD1,TOR.midH,crowd2,40);
    ctStrip(A0,A1,()=>TOR.fas1+0.6,a=>TOR.fasT(a),a=>TOR.midH(a,TOR.midD0),concrete,30);
    houFace(A0,A1,TOR.suite,TOR.midT(30),TOR.suiteT(30),torSuites,{px:14,emi:0.45,N:40}); torSign('suite',A0,A1,0,12,'the suite windows','glass');
    houBank(A0,A1,TOR.upD0,TOR.upD1,TOR.upH,crowd3,40);
    ctStrip(A0,A1,()=>TOR.suite+0.6,a=>TOR.suiteT(a),a=>TOR.upH(a,TOR.upD0),concrete,30);
    ctStrip(A0,A1,()=>TOR.upBack,()=>0,()=>TOR.roofH,new THREE.MeshLambertMaterial({map:houRoofTex(),emissive:0x0a0c10,side:THREE.DoubleSide}),30);
    houSide(s<0?-TOR.dA:TOR.dA,0,TOR.upBack,()=>0,(a,d)=>d<TOR.lowD?TOR.lowH(a,d)+1:d<TOR.midD0?TOR.fasT(a):d<TOR.midD1?TOR.midH(a,d)+1:d<TOR.upD0?TOR.suiteT(a):TOR.upH(a,d)+1,concrete); }
  /* center: batter's eye (black), bullpens left and right of it, the Outfield District deck, the hotel windows */
  ctCurved(-TOR.eyA,TOR.eyA,1.5,0,TOR.penH,houFaceMat(()=>{ const c=rCanvas(512,256), g=c.getContext('2d'), r=mulberry(4); g.fillStyle='#0c0e12'; g.fillRect(0,0,512,256); for(let k=0;k<3000;k++){ g.fillStyle=`rgba(255,255,255,${r()*0.03})`; g.fillRect(r()*512,r()*256,2,2); } return c; }),10);
  for(let a=-TOR.eyA;a<TOR.eyA-0.01;a+=1){ const b=Math.min(TOR.eyA,a+1), m=(a+b)/2, [x,y]=f65P(m,TOR.R(m)+2.5); f65Ob(x,y,0,TOR.penH,(b-a)*Math.PI/180*TOR.R(m)+0.6,2.4,'wood',"the batter's eye"); }
  for(const s of [-1,1]){ const A0=s<0?-TOR.dA:TOR.eyA, A1=s<0?-TOR.eyA:TOR.dA;
    houFace(A0,A1,1.5,0,TOR.penH+4,(g,Wc,Hc,p,sOf)=>{ g.fillStyle='#1a2436'; g.fillRect(0,0,Wc,Hc); const hOf=h=>Hc-h*p;
      for(let x=p*1.5;x<Wc-p*5;x+=p*7){ g.fillStyle='#0b1018'; g.fillRect(x,hOf(13),p*5.5,p*8); g.fillRect(x,hOf(26),p*5.5,p*8); g.fillStyle='rgba(255,220,160,.35)'; g.fillRect(x+p,hOf(8),p*1.2,p*2); g.fillRect(x+p*3,hOf(21),p*1.2,p*2); }
      g.fillStyle='#0a1426'; g.fillRect(0,0,Wc,hOf(TOR.penH)); const L=s<0?[TOR_ADS[2],TOR_ADS[0]]:[TOR_ADS[1],TOR_ADS[3]];
      L.forEach(([t,bg,fg],k)=>{ const x0=Wc*k/L.length+p, w=Wc/L.length-p*2; houBox(g,x0,p*0.6,w,hOf(TOR.penH)-p*1.2,bg,'#fff',p*0.2); ctFit(g,t,x0+w/2,hOf(TOR.penH+2),w*0.85,p*2.6,'bold',fg); });
      const A=L.length; for(let k=0;k<A;k++){ const a0=A0+(A1-A0)*k/A, a1=A0+(A1-A0)*(k+1)/A; torSign('pen',Math.min(a0,a1),Math.max(a0,a1),TOR.penH,TOR.penH+4,L[k][3]); } },{px:20,emi:0.32});
    ctCurved(A0,A1,4,0,TOR.penH,dark,8); }
  ctStrip(-TOR.dA,TOR.dA,()=>1.5,()=>TOR.penH+4,()=>TOR.penH+4.4,dark,20);
  /* DW 12-20: the batter's eye runs black all the way up to the bottom of the video board (better to see a high pitch): no crowd or lit windows in its width */
  const eyeBlk=new THREE.MeshLambertMaterial({color:0x0c0e12, side:THREE.DoubleSide, emissive:0x030405});
  houBank(-TOR.dA,-TOR.eyA,2,TOR.cfBack,(a,d)=>TOR.deckH(d)+0.3,crowd2,12); houBank(TOR.eyA,TOR.dA,2,TOR.cfBack,(a,d)=>TOR.deckH(d)+0.3,crowd2,12);
  houBank(-TOR.eyA,TOR.eyA,2,TOR.cfBack,(a,d)=>TOR.deckH(d)+0.3,eyeBlk,6);
  houFace(-TOR.dA,TOR.dA,TOR.cfBack,TOR.deckH(TOR.cfBack),TOR.hotelTop,(g,Wc,Hc,p)=>{ g.fillStyle='#232a36'; g.fillRect(0,0,Wc,Hc); const r=mulberry(77);
    for(let y=p*0.8;y<Hc-p*2;y+=p*4.4) for(let x=p*0.8;x<Wc-p*2;x+=p*4.6){ const lit=r(); const gr=g.createLinearGradient(0,y,0,y+p*3.4); gr.addColorStop(0,lit<0.6?'#46566e':'#2a3442'); gr.addColorStop(1,lit<0.6?'#e2cf9e':'#4a5466'); g.fillStyle=gr; g.fillRect(x,y,p*3.8,p*3.4); }
    const e0=Wc*(0.5-TOR.eyA/(2*TOR.dA)), e1=Wc*(0.5+TOR.eyA/(2*TOR.dA)); g.fillStyle='#0c0e12'; g.fillRect(e0,0,e1-e0,Hc); },{px:16,emi:0.4});
  torSign('hotel',-TOR.dA,TOR.dA,0,TOR.hotelTop,'the hotel windows','glass');
  ctStrip(-TOR.dA,TOR.dA,()=>TOR.cfBack,()=>TOR.hotelTop,()=>TOR.hotelTop+0.6,dark,20);
  houBank(-TOR.dA,TOR.dA,TOR.cfBack,TOR.brdOff+4,()=>TOR.hotelTop,concrete,20);   // the hotel roof
  torBoards();
  /* foul-line stands, the roof, the lights on the roof ring */
  CT.aisleM=concrete; TOR.fs=[ctFoulStand(-1,crowd2,concrete), ctFoulStand(1,crowd,concrete)];
  { const t=houRoofTex(); t.repeat.set(8,6); const m=new THREE.Mesh(new THREE.PlaneGeometry(1500,1200),new THREE.MeshLambertMaterial({map:t,emissive:0x0c0e12,side:THREE.DoubleSide})); m.rotation.x=Math.PI/2; m.position.copy(W(0,330,TOR.roofH)); scene.add(m); }
  for(const [a,h] of [[-34,150],[-18,158],[18,158],[34,150]]) houLampBank(a,TOR.R(a)+TOR.upBack-4,h,glowTex);
  window.__chCleared=()=>null; }
function torFlagO(){ const a=-24, [x,y]=f65P(a,TOR.R(a)+TOR.fas1+2), b=TOR.fasT(a); f65Ob(x,y,b,b+30,1.3,1.3,'metal','a flag pole',{cyl:true}); return {px:x, py:y, poleH:b+30, k:1.1}; }
/* where a ball meets the stands, a sign, a board or a window */
function torGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), aB=Math.atan2(B.x,B.y)*180/Math.PI, aA=Math.atan2(A.x,A.y)*180/Math.PI, rB=Math.hypot(B.x,B.y), rA=Math.hypot(A.x,A.y);
    const lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    const hit=(f,name,snd)=>Object.assign(lerp(f,name),{ob:true,sound:snd||'metal',dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]});
    if(!noObs && rB>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if(f65ObHit(ob,x,y,h)) return hit(f,ob.name,ob.sound); } }
    const dA=rA-TOR.R(aA), dB=rB-TOR.R(aB), cross=D=>(dA<D && dB>=D)?(D-dA)/Math.max(1e-6,dB-dA):-1, hAt=f=>A.h+(B.h-A.h)*f, aAt=f=>aA+(aB-aA)*f;
    const sign=(s,f,dflt,hOff)=>{ const z=torSignAt(s,aAt(f),hAt(f)-(hOff||0)); if(z) return noObs?lerp(f,z.name):hit(f,z.name,z.snd); return dflt?lerp(f,dflt):null; };
    if(Math.abs(aB)<=TOR.aE && dB>0.4){
      if(Math.abs(aB)>=TOR.dA){
        if(dB<=TOR.lowD && B.h<=TOR.lowH(aB,dB)) return lerp(1,'the seats');
        let f=cross(TOR.fas1); if(f>=0){ const h=hAt(f), a=aAt(f), lt=TOR.lowT(a); if(h<=lt) return lerp(f,'the seats'); if(h<=TOR.fasT(a)){ const r=sign('fas',f,null,lt); if(r) return r; return noObs?lerp(f,'the ribbon board'):hit(f,'the ribbon board','glass'); } }
        if(dB>=TOR.midD0 && dB<=TOR.midD1 && B.h<=TOR.midH(aB,dB)) return lerp(1,'the second deck');
        f=cross(TOR.suite); if(f>=0){ const h=hAt(f), a=aAt(f); if(h<=TOR.midT(a)) return lerp(f,'the second deck'); if(h<=TOR.suiteT(a)) return noObs?lerp(f,'the suite windows'):hit(f,'the suite windows','glass'); }
        if(dB>=TOR.upD0 && dB<=TOR.upD1 && B.h<=TOR.upH(aB,dB)) return lerp(1,'the upper deck');
        if(dB>TOR.upD1) return lerp(1,'the upper deck'); }
      else {
        if(Math.abs(aB)>=TOR.eyA && dB<=4 && B.h<=TOR.penH) return lerp(1,'the bullpen');
        let f=cross(1.5); if(f>=0){ const h=hAt(f); if(h>TOR.penH && h<=TOR.penH+4){ const r=sign('pen',f,null); if(r) return r; } }
        if(dB>=1.5 && dB<=TOR.cfBack && B.h<=TOR.deckH(dB)+0.3 && B.h>TOR.penH-2) return lerp(1,'the Outfield District');
        f=cross(TOR.cfBack); if(f>=0 && hAt(f)<=TOR.hotelTop) return noObs?lerp(f,'the hotel windows'):hit(f,'the hotel windows','glass');
        if(dB>TOR.cfBack && dB<=TOR.brdOff+4 && B.h<=TOR.hotelTop) return lerp(1,'the hotel roof'); }
      { const f=cross(TOR.brdOff); if(f>=0){ const r=sign('board',f,null); if(r) return r; } }
      if(dB>TOR.brdOff+4 && Math.abs(aB)<TOR.dA && B.h<=TOR.brdH[0]) return lerp(1,'the upper deck'); }
    if(B.h>=TOR.roofH-1) return noObs?lerp(1,'the roof'):hit(1,'the roof','metal');
    for(const fs of (TOR.fs||[])){ const d=(B.x-fs.P0[0])*fs.n[0]+(B.y-fs.P0[1])*fs.n[1], s=(B.x-fs.P0[0])*fs.u[0]+(B.y-fs.P0[1])*fs.u[1], dA2=(A.x-fs.P0[0])*fs.n[0]+(A.y-fs.P0[1])*fs.n[1], F=CT.foul;
      if(s<0 || s>fs.L) continue;
      if(dA2<0.6 && d>=0.6 && A.h+(B.h-A.h)*Math.max(0,Math.min(1,(0.6-dA2)/Math.max(1e-6,d-dA2)))<4) break;
      if(d>=0.6 && d<=F.dep && B.h<=4+F.slope*d) return lerp(1,'the crowd'); } }
  return null; }
/* ==== tok3 2026-12-21 (DW "Tokyo Dome real 3d field"): the Tokyo Dome, built in 3D from his two pictures ====
   Real fences: 100 m (328 ft) down the lines, 110 m (361 ft) in the alleys, 122 m (400 ft) to center; a 4 m (13 ft) dark green padded wall
   with a black ribbon along the top. All-turf field with dirt only round home, the pitcher's circle and the bases (sliding pits).
   Behind the wall: one big lower bowl of blue seats (Giants orange and black in the crowd), the center seats covered dark green (batter's eye),
   a row of rail signs on top of the bowl, then the long band of boards: OUR video board in the middle with the green TOKYO DOME letters on top,
   the visitors' box score on the left screen, the home box score on the right, our ad screens outside them; the upper facade with white sign
   boards over that, the light ring, and the white air-supported roof with its cables (184 ft at the top).
   Softball home runs land 30-120 ft past the fence, so (as in Toronto) the boards sit closer than the real ones so they can be hit.
   Roof closed: no wind, 72 F, 50% (dome rule). Signs are our own (no real sponsors). Shares Toronto's board drawing (TOR.board/TOR.side). */
const TOK={ dA:9, aE:47, lowD:36, fas:36.5, brdOff:38, brdH:[35,68], scb:[-8,8], scrL:[-27,-9], scrR:[9,27], adL:[-42,-28], adR:[28,42], upOff:42, upTop:88, ringOff:46,
  roofC:[0,190], roofR:380, roofTop:184, roofRim:104 };
TOK.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
TOK.fH=a=>fenceH(Math.max(-45,Math.min(45,a)));
TOK.lowH=(a,d)=>TOK.fH(a)+1+0.38*d;                    // the lower bowl
TOK.lowT=a=>TOK.lowH(a,TOK.lowD);
TOK.fasT=a=>TOK.lowT(a)+5;                             // top of the rail signs
TOK.roofAt=(x,y)=>{ const d=Math.hypot(x-TOK.roofC[0],y-TOK.roofC[1])/TOK.roofR; return TOK.roofRim+(TOK.roofTop-TOK.roofRim)*Math.max(0,1-d*d); };
function tokFr(a){ const V=[[-45,328],[-22.5,361],[0,400],[22.5,361],[45,328]], q=Math.max(-45,Math.min(45,a));
  for(let i=1;i<V.length;i++) if(q<=V[i][0]){ const f=(q-V[i-1][0])/(V[i][0]-V[i-1][0]), s=f*f*(3-2*f)*0.35+f*0.65; return V[i-1][1]+(V[i][1]-V[i-1][1])*s; } return V[V.length-1][1]; }
/* dirt only in the sliding pits (DW's picture): home circle, pitcher's circle, round pits at the bases (75 ft spots; baseWarp moves them with the bases) */
/* DW 2026-12-21 "bigger, more realistic, not so much dirt in foul territory": the base pits are bigger ovals pulled into fair ground
   (long along the base paths, like his picture), the home circle smaller for 75 ft bases, a soft worn edge; tokDirtN gives the dirt its grain */
const TOK_PITS=[[0,0,11,11,0],[0,50,9,9,0],[50.5,55.5,12,10.5,-45],[0,101,12,10.5,0],[-50.5,55.5,12,10.5,45]];   // x, y, half-length, half-width, turn (deg)
function tokPit(X,Y){ let m=0; for(const [x,y,a,b,t] of TOK_PITS){ const c=Math.cos(t*Math.PI/180), s=Math.sin(t*Math.PI/180), dx=X-x, dy=Y-y, u=dx*c-dy*s, v=dx*s+dy*c, q=Math.hypot(u/a,v/b), e=(1-q)*Math.min(a,b)/0.9; if(e>m) m=e; }
  if(X>Y+0.5 || -X>Y+0.5){ const d=Math.min(Math.abs(X-Y),Math.abs(X+Y))/Math.SQRT2; if(Math.hypot(X,Y)>14) m=Math.min(m,(2.2-d)/0.9); }   // only a sliver of the base pits reaches past the foul lines
  return Math.max(0,Math.min(1,m)); }
function tokDirtN(X,Y){ const h=(i,j)=>{ let k=Math.imul(i,374761393)+Math.imul(j,668265263)|0; k=Math.imul(k^(k>>>13),1274126177); return ((k^(k>>>16))>>>0)/4294967295; }, vn=(x,y)=>{ const i=Math.floor(x), j=Math.floor(y), fx=x-i, fy=y-j, u=fx*fx*(3-2*fx), v=fy*fy*(3-2*fy); return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v; };
  return 0.9+0.12*vn(X/3.5,Y/3.5)+0.06*vn(X/0.8,Y/0.8)+0.05*h(Math.floor(X*6)+5000,Math.floor(Y*6)+5000); }
function tokWall(){ if(R_.tokw) return R_.tokw; const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(1988);
  g.fillStyle='#0d3324'; g.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=64){ const gr=g.createLinearGradient(x,0,x+64,0); gr.addColorStop(0,'rgba(0,0,0,.22)'); gr.addColorStop(0.5,'rgba(255,255,255,.05)'); gr.addColorStop(1,'rgba(0,0,0,.24)'); g.fillStyle=gr; g.fillRect(x,0,64,512); }
  for(let k=0;k<2500;k++){ const v=r()-0.5; g.fillStyle=`rgba(${v>0?180:0},${v>0?230:0},${v>0?200:0},${Math.abs(v)*0.05})`; g.fillRect(r()*512,r()*512,1+r()*3,1+r()*3); }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide, emissive:0x03100a}); m.userData.panelFt=10; return R_.tokw=m; }
/* teamban 2026-12-21 (DW: "On Maimonides Park and Tokyo we need much better banners. They need to look like the teams or Softball Center, the teams' colors, logos"):
   one set of real banners for both walls: each team's own logo on its own colours with a trim stripe, plus Softball Center, SW48 and our own game banners.
   [logo key or '', background, trim, words or '', word colour, what Brodie calls it ("Hit the Dan Smith banner!")]. Logos: TEAM_LOGO_SRC, __CH_LOGOS, champ-ads. */
const TEAM_BAN=[
  ['sbc','#ffffff','#c8102e','','', 'the Softball Center banner'],
  ['ds','#14234d','#c8202e','DAN SMITH','#ffffff','the Dan Smith banner'],
  ['res','#9ccbf0','#1d4fbf','','', 'the Resmondo banner'],
  ['','#0b2a5c','#c8102e','DW\u2019S SLOWPITCH 27','#ffffff','the Slowpitch 27 banner'],
  ['juno','#111111','#f26a21','JUNO ATHLETICS','#f26a21','the Juno banner'],
  ['greinert','#0d0f1e','#d8263a','GREINERT SPORTS','#ffffff', 'the Greinert banner'],
  ['sw48','#14245c','#d62128','SW48 on YouTube','#ffffff','the SW48 banner'],
  ['shore','#f2b705','#c8202e','SHORE OUTDOOR LIVING','#111111', 'the Shore OL banner'],
  ['dirtyvegas','#f4f4f2','#6a3fa0','DIRTY VEGAS','#6a3fa0', 'the Dirty Vegas banner'],
  ['i57','#000000','#d62128','I-57 ROOFING','#ffffff', 'the I-57 banner'],
  ['','#c8102e','#ffffff','HR DERBY \u00b7 9 PM ET NIGHTLY','#ffffff','the Home Run Derby banner'],
  ['westpoint','#8d2820','#111111','','', 'the Westpoint banner'],
  ['primetime','#1e5fd8','#111111','PRIME TIME','#ffffff', 'the Prime Time banner'],
  ['worshams','#f4f6fa','#1e3f8f','','', 'the Worsham banner'],
  ['anarchy','#020202','#39d61f','ANARCHY','#39d61f', 'the Anarchy banner'],
  ['bayarea','#34434f','#c9a24a','BAY AREA LEGENDS','#c9a24a', 'the Bay Area Legends banner'],
  ['behappy','#111111','#8c251e','','', 'the Be Happy banner'],
  ['envy','#ffffff','#f2c230','','', 'the Envy banner'],
  ['','#1d6fe0','#ffffff','PLAY FREE \u00b7 DWSlowpitch.com','#ffffff','the Play Free banner']];
const TEAM_BAN_IM={};
/* sharper banners (DW 12-21 "really blurry"): wider pictures on computers with Full graphics; phones and Light graphics keep 4096 */
function teamBanMaxW(){ try{ if(window.__phone || (window.__gfxLevel && window.__gfxLevel()>0)) return 4096; return Math.min(8192, renderer.capabilities.maxTextureSize||4096); }catch(e){ return 4096; } }
function teamBanSrc(k){ const M=window.__MEDIA||{}; return k==='sbc'?M.chad_sbc:k==='sw48'?(M.chad_sw48||(window.__CH_LOGOS||{}).sw48):((window.__CH_LOGOS||{})[k]||(typeof TEAM_LOGO_SRC!=='undefined'&&TEAM_LOGO_SRC[k])||null); }
function teamBansReady(){ return Promise.all(TEAM_BAN.map(([k])=>{ if(!k||TEAM_BAN_IM[k]) return null; const src=teamBanSrc(k); if(!src) return null; const im=new Image(); im.src=src; return im.decode().then(()=>{ TEAM_BAN_IM[k]=im; }).catch(()=>{}); })); }
/* one banner: team colour, a trim stripe top and bottom with a thin white pinstripe, the logo as big as fits, the words beside it on a wide banner */
function teamBan(g,x,y,w,h,k,p){ const B=TEAM_BAN[((k%TEAM_BAN.length)+TEAM_BAN.length)%TEAM_BAN.length], [key,bg,trim,txt,fg]=B, im=key&&TEAM_BAN_IM[key];
  g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high';
  g.fillStyle=bg; g.fillRect(x,y,w,h);
  const tb=Math.max(1.5,h*0.075); g.fillStyle=trim; g.fillRect(x,y,w,tb); g.fillRect(x,y+h-tb,w,tb);
  g.fillStyle=/^#f/i.test(trim)?'rgba(0,0,0,.25)':'rgba(255,255,255,.85)'; g.fillRect(x,y+tb,w,Math.max(1,tb*0.22)); g.fillRect(x,y+h-tb-Math.max(1,tb*0.22),w,Math.max(1,tb*0.22));
  const iy=y+tb*1.4, ih=h-tb*2.8;
  if(im){ const ar=im.naturalWidth/im.naturalHeight; let lh=ih*0.96, lw=lh*ar;
    if(txt){ if(lw>w*0.42){ lw=w*0.42; lh=lw/ar; } const tx0=x+w*0.05+lw+w*0.04, tw=x+w*0.96-tx0;
      g.drawImage(im,x+w*0.05,iy+(ih-lh)/2,lw,lh); ctFit(g,txt,tx0+tw/2,iy+ih*0.52,tw,ih*0.5,'bold',fg); }
    else { if(lw>w*0.88){ lw=w*0.88; lh=lw/ar; } g.drawImage(im,x+(w-lw)/2,iy+(ih-lh)/2,lw,lh); } }
  else ctFit(g,txt||B[5].replace(/^the | banner$/g,'').toUpperCase(),x+w/2,iy+ih*0.52,w*0.88,ih*0.52,'bold',fg||'#ffffff');
  g.fillStyle='rgba(0,0,0,.35)'; g.fillRect(x+w-Math.max(1,p*0.15),y,Math.max(1,p*0.15),h);
  g.restore(); return B[5]; }
/* which banner a ball hit: recs pushed by the wall faces as they draw {a0,a1,p,H1,ads:[[x0,x1,y0,y1,name]]} (canvas px; y from the top of the wall) */
function teamBanAt(recs,a,h){ for(const w of recs){ if(a<w.a0 || a>w.a1) continue; const x=ctArc(w.a0,a,-0.35)*w.p, y=(w.H1-h)*w.p; for(const b of w.ads) if(x>=b[0] && x<=b[1] && y>=b[2]-w.p*0.5 && y<=b[3]+w.p*0.5) return b[4]; return null; } return null; }
/* the wall picture: black ribbon on top with white writing, our names written white straight on the green padding (like the real wall), the distances */
TOK.wallAds=[];
function tokWallBanner(a,h){ const fh=TOK.fH(a); if(h>fh-0.35-2.6) return null;   // the black ribbon on top is not a banner
  return teamBanAt(TOK.wallAds,a,h); }
function tokWallFace(nums,seed,a0r,a1r){ return (g,Wc,Hc,p,sOf)=>{ const rec={a0:a0r,a1:a1r,p,H1:Hc/p,ads:[]}; TOK.wallAds.push(rec); const r=mulberry(seed||7); g.fillStyle='#0d3324'; g.fillRect(0,0,Wc,Hc);
  for(let x=0;x<Wc;x+=p*10){ const gr=g.createLinearGradient(x,0,x+p*10,0); gr.addColorStop(0,'rgba(0,0,0,.2)'); gr.addColorStop(0.5,'rgba(255,255,255,.05)'); gr.addColorStop(1,'rgba(0,0,0,.22)'); g.fillStyle=gr; g.fillRect(x,0,p*10,Hc); }
  const rib=p*2.6; g.fillStyle='#04140c'; g.fillRect(0,0,Wc,rib); g.fillStyle='#1c5a3c'; g.fillRect(0,rib,Wc,p*0.25);
  for(let x=p*1.5,k=0;x<Wc-p*20;x+=p*30,k++) ctFit(g,k%2?'PLAY FREE AT DWSlowpitch.com':'DW\u2019S SLOWPITCH 27 \u00b7 HOME RUN DERBY 9 PM ET NIGHTLY',x+p*14,rib*0.55,p*28,rib*0.62,'bold','#ffffff');
  /* teamban 2026-12-21: full team banners on the padding (logo + team colours), a strip of green padding between them */
  const keep=nums.map(([a])=>sOf(a)), adW=p*20, gap=p*1.2, y0=rib+p*0.9, bh=Hc-y0-p*1.1; let k=seed;
  for(let x=p*1.5;x+adW<Wc-p*1;x+=adW+gap){ if(keep.some(nx=>nx>x-p*7 && nx<x+adW+p*7)) continue; const nm=teamBan(g,x,y0,adW,bh,k++,p); rec.ads.push([x-gap/2,x+adW+gap/2,y0,y0+bh,nm]); }
  for(const [a,txt] of nums) ctNum(g,String(txt),sOf(a),rib+(Hc-rib)*0.5,Math.min((Hc-rib)*0.6,p*6),'#f4f6fa'); }; }
/* the crowd: blue seats, Giants orange and black, white, navy */
function tokCrowdTex(seed){ const c=rCanvas(1024,512), g=c.getContext('2d'), r=mulberry(seed||5), rows=16, rh=512/rows;
  g.fillStyle='#22324a'; g.fillRect(0,0,1024,512);
  const shirts=[[240,110,30],[240,110,30],[226,96,24],[24,24,28],[24,24,28],[236,238,242],[236,238,242],[236,238,242],[28,44,90],[150,152,158],[200,40,46],[120,170,220],[230,190,120],[250,150,60]];
  for(let j=0;j<rows;j++){ const y0=j*rh; g.fillStyle='#1d2c46'; g.fillRect(0,y0+rh*0.8,1024,rh*0.2);
    for(let x=r()*4;x<1024;x+=7.5+r()*3.5){ if(r()<0.12){ g.fillStyle='#2a4478'; g.fillRect(x,y0+rh*0.45,7,rh*0.35); continue; } const sh=shirts[Math.floor(r()*shirts.length)], k=0.8+r()*0.28, bw=7+r()*3;
      g.fillStyle=`rgb(${Math.min(255,sh[0]*k)|0},${Math.min(255,sh[1]*k)|0},${Math.min(255,sh[2]*k)|0})`; g.fillRect(x,y0+rh*0.38,bw,rh*0.46);
      g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(x+bw-2,y0+rh*0.38,2,rh*0.46);
      const sk=r(); g.fillStyle=sk<0.12?'#3a2a20':`rgb(${200+r()*30|0},${160+r()*30|0},${125+r()*25|0})`; g.beginPath(); g.arc(x+bw/2,y0+rh*0.3,3.3,0,Math.PI*2); g.fill();
      const hat=r(); if(hat<0.35){ g.fillStyle=hat<0.18?'#16161a':hat<0.28?'#f07020':'#f0f0ee'; g.fillRect(x+bw/2-4,y0+rh*0.17,8,3); } } }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
/* the center seats under the boards are covered dark green (the batter's eye) */
function tokEyeTex(){ const c=rCanvas(512,256), g=c.getContext('2d'), r=mulberry(44); g.fillStyle='#0a2a1c'; g.fillRect(0,0,512,256);
  for(let y=0;y<256;y+=16){ g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(0,y+12,512,4); } for(let k=0;k<2500;k++){ g.fillStyle=`rgba(255,255,255,${r()*0.025})`; g.fillRect(r()*512,r()*256,2,2); }
  const t=rTex(c); return t; }
/* the rail signs on top of the bowl: our sign plates, white and coloured */
function tokRail(a0,a1,seed){ return (g,Wc,Hc,p,sOf)=>{ g.fillStyle='#10151c'; g.fillRect(0,0,Wc,Hc);
  const n=Math.max(1,Math.round(Math.abs(a1-a0)/3.2)); let k=seed||0;
  for(let i=0;i<n;i++){ const A0=a0+(a1-a0)*i/n+0.35, A1=a0+(a1-a0)*(i+1)/n-0.35, x=sOf(Math.min(A0,A1)), w=Math.abs(sOf(A1)-sOf(A0));   /* teamban 2026-12-21: team banners (logos, colours) */
    const nm=teamBan(g,x,p*0.5,w,Hc-p*1.0,k++,p); torSign('fas',Math.min(A0,A1),Math.max(A0,A1),0,5,nm.replace(/ banner$/,' sign')); } }; }
/* the upper facade: big white sign boards like the real ones, our names on them */
function tokFacade(a0,a1,seed){ return (g,Wc,Hc,p,sOf)=>{ g.fillStyle='#3a3f48'; g.fillRect(0,0,Wc,Hc); g.fillStyle='#262a31'; g.fillRect(0,Hc-p*3,Wc,p*3);
  for(let x=0;x<Wc;x+=p*2){ g.fillStyle='rgba(255,255,255,.04)'; g.fillRect(x,0,1,Hc); }
  const n=Math.max(1,Math.round(Math.abs(a1-a0)/6)); let k=(seed||0)+9;
  for(let i=0;i<n;i++){ const A0=a0+(a1-a0)*i/n+0.5, A1=a0+(a1-a0)*(i+1)/n-0.5, x=sOf(Math.min(A0,A1)), w=Math.abs(sOf(A1)-sOf(A0)), y0=p*2, h=Hc-p*6;   /* teamban 2026-12-21: team banners in a light frame */
    houBox(g,x,y0,w,h,'#f6f7f8','#9aa0a8',p*0.2); const nm=teamBan(g,x+p*0.6,y0+p*0.6,w-p*1.2,h-p*1.2,k++,p); torSign('up',Math.min(A0,A1),Math.max(A0,A1),0,TOK.upTop,nm.replace(/ banner$/,' sign')); } }; }
/* the ad screens outside the box-score screens: bright adverts for our game */
function tokAdScreen(side){ return (g,Wc,Hc,p)=>{ const L=side<0?[TOR_ADS[0],TOR_ADS[2],TOR_ADS[9]]:[TOR_ADS[4],TOR_ADS[1],TOR_ADS[3]];
  g.fillStyle='#05080f'; g.fillRect(0,0,Wc,Hc); const w=Wc/L.length;
  L.forEach(([t,bg,fg],k)=>{ const x=k*w+p*0.5, ww=w-p, gr=g.createLinearGradient(0,0,0,Hc); gr.addColorStop(0,bg); gr.addColorStop(1,'#05080f'); g.fillStyle=gr; g.fillRect(x,p*0.5,ww,Hc-p);
    g.fillStyle='rgba(255,255,255,.06)'; for(let y=p;y<Hc;y+=p*0.9) g.fillRect(x,y,ww,p*0.12); ctFit(g,t,x+ww/2,Hc*0.42,ww*0.86,Hc*0.18,'bold',fg==='#ffffff'||bg!=='#f4f6fa'?fg:'#0b2a5c');
    ctFit(g,k===1?'PLAY FREE':'DWSlowpitch.com',x+ww/2,Hc*0.7,ww*0.7,Hc*0.09,'bold','#ffd34a'); }); }; }
/* the roof: white air-supported fabric, cables both ways (diamonds from below), brighter near the light ring */
function tokRoofTex(){ const c=rCanvas(512,512), g=c.getContext('2d'); g.fillStyle='#ece6d6'; g.fillRect(0,0,512,512);
  const sag=g.createRadialGradient(256,256,30,256,256,360); sag.addColorStop(0,'rgba(255,255,255,.10)'); sag.addColorStop(1,'rgba(70,60,40,.16)'); g.fillStyle=sag; g.fillRect(0,0,512,512);
  g.strokeStyle='#8f8a7c'; g.lineWidth=7; g.beginPath(); g.moveTo(0,0); g.lineTo(512,512); g.moveTo(512,0); g.lineTo(0,512); g.stroke();
  g.strokeStyle='rgba(120,112,96,.5)'; g.lineWidth=2; g.beginPath(); g.moveTo(0,256); g.lineTo(512,256); g.stroke();
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
/* the ring under the roof: grey steel, catwalks and rows of lights */
function tokRingMat(){ const c=rCanvas(256,256), g=c.getContext('2d'); g.fillStyle='#5c6068'; g.fillRect(0,0,256,256);
  g.fillStyle='#4a4e55'; for(let y=0;y<256;y+=64) g.fillRect(0,y+50,256,6); g.fillStyle='#7a7e86'; for(let y=0;y<256;y+=64) g.fillRect(0,y+56,256,2);
  for(const y of [26,90,154]) for(let x=16;x<256;x+=32){ g.save(); g.translate(x,y); g.scale(1,0.33); const gr=g.createRadialGradient(0,0,0,0,0,13); gr.addColorStop(0,'#ffffff'); gr.addColorStop(0.6,'#fff6dc'); gr.addColorStop(1,'rgba(92,96,104,0)'); g.fillStyle=gr; g.beginPath(); g.arc(0,0,13,0,Math.PI*2); g.fill(); g.restore(); }   /* the strip is 16 ft wide per picture and ~50 ft tall: squash the lamps so they come out round */
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return new THREE.MeshLambertMaterial({map:t, emissive:0xffffff, emissiveMap:t, emissiveIntensity:0.35, side:THREE.DoubleSide}); }
function tokRoof(){ const [cx,cy]=TOK.roofC, Rr=TOK.roofR, NR=24, NA=120, S=70, pos=[], uv=[], col=[], idx=[];
  for(let i=0;i<=NR;i++){ const r=Rr*i/NR; for(let j=0;j<=NA;j++){ const t=j/NA*Math.PI*2, x=cx+r*Math.sin(t), y=cy+r*Math.cos(t); pos.push(...W(x,y,TOK.roofAt(x,y)).toArray()); uv.push(x/S,y/S); const k=0.82+0.22*Math.pow(i/NR,2); col.push(k,k,k*0.98); } }
  for(let i=0;i<NR;i++) for(let j=0;j<NA;j++){ const a=i*(NA+1)+j, b=a+NA+1; idx.push(a,b,a+1, a+1,b,b+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tokRoofTex(), vertexColors:true, color:0xd6d0c2, side:THREE.DoubleSide, fog:false})); scene.add(m); return m; }
/* the TOKYO DOME letters in green on top of the middle board */
function tokLetters(){ houFace(-7,7,TOK.brdOff-0.5,TOK.brdH[1]+2.5,TOK.brdH[1]+9,(g,Wc,Hc,p)=>{ g.fillStyle='#06090c'; g.fillRect(0,0,Wc,Hc); g.shadowColor='#3dff9a'; g.shadowBlur=p*1.2; ctFit(g,'TOKYO DOME',Wc/2,Hc*0.55,Wc*0.8,Hc*0.8,'bold','#59f5a6'); g.shadowBlur=0; },{px:18,basic:true});
  torSign('board',-7,7,TOK.brdH[1]+2.5,TOK.brdH[1]+9,'the Tokyo Dome sign','glass'); }
function tokBoards(){ const steel=new THREE.MeshLambertMaterial({color:0x4a5260,emissive:0x0c0e12}), frame=new THREE.MeshLambertMaterial({color:0x10151e,side:THREE.DoubleSide});
  const [h0,h1]=TOK.brdH, off=TOK.brdOff;
  const mk=(a0,a1,pxMax)=>{ const L=ctArc(a0,a1,off), p=Math.min(pxMax,4096/L), c=rCanvas(Math.round(L*p),Math.round((h1-h0)*p)), g=c.getContext('2d'), t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
    ctCurved(a0,a1,off,h0,h1,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,fog:false}),24); return {c,g,t,p}; };
  ctCurved(TOK.adL[0]-0.4,TOK.adR[1]+0.4,off+1.5,h0-2,h1+2,frame,60);   // one black frame behind the whole band
  TOR.board=mk(TOK.scb[0],TOK.scb[1],16); torSign('board',TOK.scb[0],TOK.scb[1],h0,h1,'the video board','glass');
  TOR.side=[mk(TOK.scrL[0],TOK.scrL[1],16), mk(TOK.scrR[0],TOK.scrR[1],16)];
  torSign('board',TOK.scrL[0],TOK.scrL[1],h0,h1,'the scoreboard','glass'); torSign('board',TOK.scrR[0],TOK.scrR[1],h0,h1,'the scoreboard','glass');
  for(const [r,s] of [[TOK.adL,-1],[TOK.adR,1]]){ houFace(r[0],r[1],off,h0,h1,tokAdScreen(s),{px:12,basic:true}); torSign('board',r[0],r[1],h0,h1,'the big screen','glass'); }
  try{ const hTop=TOR.board.c.height*(1-0.12-0.2)-TOR.board.p*0.6, vc=rCanvas(1600,Math.round(1600*hTop/TOR.board.c.width)); VB.card=vc; VB.cardTex=null; VB.aspR=vc.width/vc.height; window.__LBcard=vc; drawBoardCard(VB.cardData||null); }catch(e){ console.warn('tok card',e); }
  tokLetters();
  const tick=()=>{ try{ if(document.hidden) return; torBoardDraw(); torSideDraw(0); torSideDraw(1); }catch(e){} };
  torBoardDraw(); torSideDraw(0,true); torSideDraw(1,true); (window.__every||((f,ms)=>setInterval(f,ms)))(tick,500); }
async function tokBuild(){ const glowTex=makeGlow(); TOR.signs=[]; TOK.wallAds=[]; TOR.city='TOKYO'; await teamBansReady();   /* teamban */
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x14171c); }catch(e){}
  const crowd=new THREE.MeshBasicMaterial({map:tokCrowdTex(31), color:0xe2e5ec}), crowd2=new THREE.MeshBasicMaterial({map:tokCrowdTex(67), color:0xdadee8});
  const concrete=new THREE.MeshLambertMaterial({color:0x3c4048, side:THREE.DoubleSide, emissive:0x0e1014}), dark=new THREE.MeshLambertMaterial({color:0x141a24, side:THREE.DoubleSide, emissive:0x05070a});
  /* the wall */
  const RUNS=[[-45,-30,[[-43,PARK.LF]]],[-30,-10,[[-22.5,PARK.LC]]],[-10,10,[[0,PARK.CF]]],[10,30,[[22.5,PARK.RC]]],[30,45,[[43,PARK.RF]]]];
  RUNS.forEach(([a0,a1,nums],k)=>houFace(a0,a1,-0.35,0.6,TOK.fH((a0+a1)/2)-0.35,tokWallFace(nums,17+k*7,a0,a1),{po:true,emi:0.3,px:48,maxW:teamBanMaxW()}));
  /* the lower bowl all the way round, the center covered dark green */
  const eyeM=new THREE.MeshLambertMaterial({map:tokEyeTex(), side:THREE.DoubleSide, emissive:0x020805});
  for(const s of [-1,1]){ const A0=s<0?-TOK.aE:TOK.dA, A1=s<0?-TOK.dA:TOK.aE; houBank(A0,A1,0.5,TOK.lowD,TOK.lowH,s<0?crowd:crowd2,40); }
  houBank(-TOK.dA,TOK.dA,0.5,TOK.lowD,TOK.lowH,eyeM,14);
  ctStrip(-TOK.aE,TOK.aE,()=>0.5,a=>TOK.fH(a),a=>TOK.lowH(a,0.5),dark,60);
  /* rail signs on top of the bowl (dark green in the center, like the real one) */
  for(const s of [-1,1]){ const A0=s<0?-TOK.aE:TOK.dA, A1=s<0?-TOK.dA:TOK.aE; houFace(A0,A1,TOK.fas,TOK.lowT(30)-0.2,TOK.fasT(30),tokRail(A0,A1,s<0?0:5),{px:32,emi:0.4,N:50,maxW:teamBanMaxW()}); }
  houFace(-TOK.dA,TOK.dA,TOK.fas,TOK.lowT(0)-0.2,TOK.fasT(0),(g,Wc,Hc,p)=>{ g.fillStyle='#0a2a1c'; g.fillRect(0,0,Wc,Hc); for(const f of [0.2,0.8]){ houBox(g,Wc*f-p*9,p*0.6,p*18,Hc-p*1.2,'#0b2416','#2e7a4c',p*0.2); ctFit(g,'DW\u2019S SLOWPITCH 27',Wc*f,Hc/2,p*15,Hc*0.5,'bold','#e8d24a'); } },{px:16,emi:0.35});
  torSign('fas',-TOK.dA,TOK.dA,0,5,'the Slowpitch 27 sign');
  /* walkway behind the rail, the band of boards, the upper facade, the light ring up to the roof */
  houBank(-TOK.aE,TOK.aE,TOK.fas+0.3,TOK.brdOff+2,a=>TOK.fasT(a)-4,concrete,40);
  ctStrip(-TOK.aE,TOK.aE,()=>TOK.brdOff+1.6,a=>TOK.fasT(a)-4,()=>TOK.brdH[0]-2,dark,40);
  tokBoards();
  for(const [a0,a1] of [[-TOK.aE,TOK.adL[0]-0.4],[TOK.adR[1]+0.4,TOK.aE]]) houBank(a0,a1,TOK.brdOff+1.6,TOK.upOff,(a,d)=>TOK.brdH[0]-2+(d-TOK.brdOff)*0.2,crowd,8);
  for(const [a0,a1] of [[-TOK.aE,TOK.adL[0]-0.4],[TOK.adR[1]+0.4,TOK.aE]]) ctStrip(a0,a1,()=>TOK.upOff-0.5,()=>TOK.brdH[0]-2,()=>TOK.brdH[1]+2,new THREE.MeshBasicMaterial({map:tokCrowdTex(91),color:0xc8ccd6}),8);   // the upper seats in the corners
  houFace(-TOK.aE,TOK.aE,TOK.upOff,TOK.brdH[1]+2,TOK.upTop,tokFacade(-TOK.aE,TOK.aE,2),{px:24,emi:0.45,N:90,maxW:teamBanMaxW()});
  ctStrip(-TOK.aE,TOK.aE,()=>TOK.ringOff,()=>TOK.upTop-1,a=>{ const [x,y]=f65P(a,TOK.R(a)+TOK.ringOff); return TOK.roofAt(x,y)+2; },tokRingMat(),60);
  houBank(-TOK.aE,TOK.aE,TOK.upOff,TOK.ringOff,()=>TOK.upTop,concrete,30);
  for(const a of [-40,-26,-12,0,12,26,40]){ const [x,y]=f65P(a,TOK.R(a)+TOK.ringOff-1.5); houLampBank(a,TOK.R(a)+TOK.ringOff-1.5,Math.min(TOK.roofAt(x,y)-10,TOK.upTop+14),glowTex); }
  for(const s of [-1,1]) houSide(s*TOK.aE,0,TOK.ringOff+1,()=>0,(a,d)=>d<TOK.lowD?TOK.lowH(a,d)+1:d<TOK.brdOff?TOK.fasT(a):TOK.upTop,concrete);
  /* foul-line stands and the roof */
  CT.aisleM=concrete; TOR.fs=[ctFoulStand(-1,crowd2,concrete), ctFoulStand(1,crowd,concrete)];
  tokRoof();
  window.__chCleared=()=>null; }
function tokFlagO(){ const a=-44, [x,y]=f65P(a,TOK.R(a)+TOK.fas+1.5), b=TOK.fasT(a); f65Ob(x,y,b,b+24,1.3,1.3,'metal','a flag pole',{cyl:true}); return {px:x, py:y, poleH:b+24, k:1.0}; }
/* where a ball meets the seats, a sign, a board or the roof */
function tokGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), aB=Math.atan2(B.x,B.y)*180/Math.PI, aA=Math.atan2(A.x,A.y)*180/Math.PI, rB=Math.hypot(B.x,B.y), rA=Math.hypot(A.x,A.y);
    const lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    const hit=(f,name,snd)=>Object.assign(lerp(f,name),{ob:true,sound:snd||'metal',dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]});
    if(!noObs && rB>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if(f65ObHit(ob,x,y,h)) return hit(f,ob.name,ob.sound); } }
    const dA=rA-TOK.R(aA), dB=rB-TOK.R(aB), cross=D=>(dA<D && dB>=D)?(D-dA)/Math.max(1e-6,dB-dA):-1, hAt=f=>A.h+(B.h-A.h)*f, aAt=f=>aA+(aB-aA)*f;
    const sign=(s,f,hOff)=>{ const z=torSignAt(s,aAt(f),hAt(f)-(hOff||0)); if(z) return noObs?lerp(f,z.name):hit(f,z.name,z.snd); return null; };
    if(Math.abs(aB)<=TOK.aE && dB>0.4){
      if(dB<=TOK.lowD && B.h<=TOK.lowH(aB,dB)) return lerp(1,Math.abs(aB)<TOK.dA?"the batter's eye":'the seats');
      let f=cross(TOK.fas); if(f>=0){ const h=hAt(f), a=aAt(f), lt=TOK.lowT(a); if(h<=lt) return lerp(f,Math.abs(a)<TOK.dA?"the batter's eye":'the seats'); if(h<=TOK.fasT(a)){ const r=sign('fas',f,lt); if(r) return r; return lerp(f,'the seats'); } }
      if(dB>TOK.fas && dB<=TOK.brdOff+2 && B.h<=TOK.fasT(aB)-4) return lerp(1,'the seats');
      f=cross(TOK.brdOff); if(f>=0){ const h=hAt(f), a=aAt(f); if(Math.abs(a)<=TOK.adR[1]+0.4){ if(h<TOK.brdH[0]-2) return lerp(f,'the seats'); const r=sign('board',f); if(r) return r; if(h<=TOK.brdH[1]+2) return noObs?lerp(f,'the boards'):hit(f,'the boards','glass'); } }
      f=cross(TOK.upOff); if(f>=0){ const h=hAt(f); if(h<=TOK.brdH[1]+2) return lerp(f,'the upper deck'); if(h<=TOK.upTop){ const r=sign('up',f,TOK.brdH[1]+2); if(r) return r; return noObs?lerp(f,'the upper deck'):hit(f,'the facade','metal'); } }
      if(dB>TOK.brdOff+1.6 && B.h<=TOK.brdH[1]) return lerp(1,'the upper deck');
      if(dB>TOK.ringOff) return lerp(1,'the upper deck'); }
    for(const fs of (TOR.fs||[])){ const d=(B.x-fs.P0[0])*fs.n[0]+(B.y-fs.P0[1])*fs.n[1], s=(B.x-fs.P0[0])*fs.u[0]+(B.y-fs.P0[1])*fs.u[1], dA2=(A.x-fs.P0[0])*fs.n[0]+(A.y-fs.P0[1])*fs.n[1], F=CT.foul;
      if(s<0 || s>fs.L) continue;
      if(dA2<0.6 && d>=0.6 && A.h+(B.h-A.h)*Math.max(0,Math.min(1,(0.6-dA2)/Math.max(1e-6,d-dA2)))<4) break;
      if(d>=0.6 && d<=F.dep && B.h<=4+F.slope*d) return lerp(1,'the crowd'); } }
  return null; }
/* ==== polo3 2026-12-21 (DW "Make real 3d out of polo grounds", from his night picture of the Polo Grounds) ====
   Real fences (1923-63): 279 LF, 450 at the left-center nook, 483 to the clubhouse, 449 at the right-center nook, 258 RF; green walls.
   DW 2026-12-21 (after seeing the first build): "use the actual grand stands and center field building rather than rebuild it" and "use this actual
   dirt and grass". So the stands, bleachers, center field building, lights and the bluff come straight from his picture, standing just behind our
   wall (the picture is matched to the field: its infield gives the camera, its wall line gives each angle); the night sky is cut out so our sky
   and flag show. The ground is his picture's own grass and dirt laid flat and stretched out to our fences (parks/polo.js: field, photo, pj.cols).
   pj.cols: [angle, picture x (0-1), picture row of the wall foot (0-1), height in ft of the picture's top edge, height of the stands there].
   A ball into the stands is gone; one at the center field building bounces off it. Tall foul poles (DW). */
function poloFr(a){ const V=poloFr.V||(poloFr.V=[[-45,279],[-28,450],[-8,463],[-5,483],[5,483],[8,463],[27,449],[45,258]].map(([q,r])=>[q,r*Math.sin(q*Math.PI/180),r*Math.cos(q*Math.PI/180)]));
  a=Math.max(-45,Math.min(45,a)); const t=a*Math.PI/180, dx=Math.sin(t), dy=Math.cos(t);
  for(let i=0;i<V.length-1;i++) if(a>=V[i][0]-1e-9 && a<=V[i+1][0]+1e-9){ const x0=V[i][1], y0=V[i][2], ex=V[i+1][1]-x0, ey=V[i+1][2]-y0; return (x0*ey-y0*ex)/(dx*ey-dy*ex); }
  return 258; }
function poloWallH(a){ return a<=-28?16.8:a>=27?11:9; }
/* DW 12-21 "There is nothing straight about this" -> chose "Rebuild them as clean 3D": real sloped double-deck stands, bleachers and the center field
   clubhouse built along the fence lines (each fence run is straight, so every deck edge is a ruler-straight line), our sharp crowd, his picture's green */
const PG={ off:0.6, front:17, eye:{a0:-5,a1:5,h:45},
  // cross-section (d = feet out from the wall line, h = height)
  low:{d0:1,d1:56,h0:17,k:0.4}, under:44, fac:[28,44,51], up:{d0:29,d1:84,h0:51,k:0.42}, roof:{d:70,b:76,t:81,d1:86,t1:82}, back:85,
  bl:{d1:66,h0:10,k:0.36,top:40}, club:{d:44,h:45}, tower:{w:30,d0:8,d1:36,h:70}, flag:[70,104] };
PG.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
PG.kind=a=>{ const x=Math.abs(a); return x<5?'club':x<12.5?'bl':x<=50?'deck':null; };
PG.lines=()=>PG.L||(PG.L={ deckL:poloLine([-45,-28,-12.5]), blL:poloLine([-12.5,-8,-5]), club:poloLine([-5,5]), blR:poloLine([5,8,12.5]), deckR:poloLine([12.5,27,45]) });
function poloLine(A){ const P=A.map(a=>f65P(a,PG.R(a)+PG.off)), n=[], N=[], S=[0];
  for(let i=0;i<P.length-1;i++){ const tx=P[i+1][0]-P[i][0], ty=P[i+1][1]-P[i][1], l=Math.hypot(tx,ty); n.push([-ty/l,tx/l]); S.push(S[i]+l); }
  for(let k=0;k<P.length;k++){ const a=n[Math.max(0,k-1)], b=n[Math.min(n.length-1,k)]; let mx=a[0]+b[0], my=a[1]+b[1]; const ml=Math.hypot(mx,my); mx/=ml; my/=ml; const c=mx*b[0]+my*b[1]; N.push([mx/c,my/c]); }
  return {A,P,N,S,n}; }
/* feet out past the wall line for a plan point (x,y), using the straight fence run it faces */
function poloD(x,y){ const a=Math.atan2(x,y)*180/Math.PI, L=PG.lines(), ln=Math.abs(a)<5?L.club:Math.abs(a)<12.5?(a<0?L.blL:L.blR):(a<0?L.deckL:L.deckR);
  let i=0; while(i<ln.A.length-2 && a>ln.A[i+1]) i++; const p=ln.P[i], n=ln.n[i]; return (x-p[0])*n[0]+(y-p[1])*n[1]; }
/* one straight-edged band along a fence line, from (d0,h0) to (d1,h1) of the cross-section */
function poloBand(ln,d0,h0,d1,h1,mat,o){ o=o||{}; const pos=[], uv=[], idx=[], vl=Math.hypot(d1-d0,h1-h0);
  ln.P.forEach((p,k)=>{ const N=ln.N[k]; pos.push(...W(p[0]+N[0]*d0,p[1]+N[1]*d0,h0).toArray(), ...W(p[0]+N[0]*d1,p[1]+N[1]*d1,h1).toArray());
    const u=(ln.S[k]+(o.u0||0))/(o.us||64); uv.push(u,0, u,vl*(o.vs||1.09)/32); if(k<ln.P.length-1){ const b=k*2; idx.push(b,b+2,b+1, b+1,b+2,b+3); } });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); if(o.ro) m.renderOrder=o.ro; scene.add(m); return m; }
/* a post or thin box standing at (s along the line, d out) */
function poloAt(ln,s,d){ let i=0; while(i<ln.S.length-2 && s>ln.S[i+1]) i++; const f=(s-ln.S[i])/(ln.S[i+1]-ln.S[i]), p=[ln.P[i][0]+(ln.P[i+1][0]-ln.P[i][0])*f, ln.P[i][1]+(ln.P[i+1][1]-ln.P[i][1])*f], n=ln.n[i]; return [p[0]+n[0]*d, p[1]+n[1]*d, n]; }
function poloFaceTex(w,h,draw){ const c=rCanvas(w,h), g=c.getContext('2d'); draw(g,w,h); const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
async function poloBuild(){
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x101310); }catch(e){}
  const L=PG.lines(), glowTex=makeGlow(), r=mulberry(1954);
  const C1=f65CrowdTex(false,31), C2=f65CrowdTex(false,47), C3=f65CrowdTex(false,59);
  const crowd=(t,c)=>new THREE.MeshBasicMaterial({map:t,color:c,side:THREE.DoubleSide});
  const green=new THREE.MeshBasicMaterial({color:0x1f6a35,side:THREE.DoubleSide}), greenD=new THREE.MeshBasicMaterial({color:0x123f21,side:THREE.DoubleSide}),
        greenR=new THREE.MeshBasicMaterial({color:0x174f2a,side:THREE.DoubleSide}), shade=new THREE.MeshBasicMaterial({color:0x0c1710,side:THREE.DoubleSide});
  const facTex=poloFaceTex(1024,64,(g,w,h)=>{ g.fillStyle='#1f6a35'; g.fillRect(0,0,w,h); g.fillStyle='#d9d3bd'; g.fillRect(0,h*0.12,w,h*0.07); g.fillStyle='#0f3a1e'; g.fillRect(0,h*0.86,w,h*0.14); });
  facTex.wrapS=THREE.RepeatWrapping; const facM=new THREE.MeshBasicMaterial({map:facTex,side:THREE.DoubleSide});
  const P=PG, lo=P.low, up=P.up, rf=P.roof, bl=P.bl;
  // street / lots behind everything
  { const pos=[], idx=[], N=120; for(let i=0;i<=N;i++){ const a=-50+100*i/N, R=PG.R(a)+0.25, [x0,y0]=f65P(a,R), [x1,y1]=f65P(a,R+420); pos.push(...W(x0,y0,0.06).toArray(), ...W(x1,y1,0.06).toArray()); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); scene.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x111312}))); }
  /* the double decks, left and right */
  for(const ln of [L.deckL,L.deckR]){
    poloBand(ln,0.3,0,0.3,P.front,green);                                                                     // green front above the wall
    const dm=PG.fac[0], hm=lo.h0+lo.k*(dm-lo.d0), he=lo.h0+lo.k*(lo.d1-lo.d0);
    poloBand(ln,lo.d0,lo.h0,dm,hm,crowd(C1,0xe4e0d6));                                                       // lower deck, out in the light
    poloBand(ln,dm,hm,lo.d1,he,crowd(C2,0x6d6b64),{u0:13});                                                   // lower deck under the upper deck: shade
    poloBand(ln,lo.d1,he,lo.d1,P.under,shade);                                                                 // back of the lower deck
    poloBand(ln,P.fac[0],P.under,lo.d1,P.under,shade);                                                         // underside of the upper deck
    poloBand(ln,P.fac[0],P.fac[1],P.fac[0],P.fac[2],facM,{us:64,vs:32/10.9});                                 // upper deck facade
    const dr=rf.d, hr=up.h0+up.k*(dr-up.d0), he2=up.h0+up.k*(up.d1-up.d0);
    poloBand(ln,up.d0,up.h0,dr,hr,crowd(C3,0xdedad0),{u0:29});                                                 // upper deck
    poloBand(ln,dr,hr,up.d1,he2,crowd(C1,0x77746c),{u0:41});                                                   // its back rows under the roof
    poloBand(ln,P.back,0,P.back,rf.t1,greenD);                                                                 // back wall
    poloBand(ln,rf.d,rf.b,rf.d,rf.t,green);                                                                    // roof fascia
    poloBand(ln,rf.d,rf.t,rf.d1,rf.t1,greenR);                                                                 // roof
    poloBand(ln,rf.d,rf.b,P.back,rf.b+1,shade);                                                                // roof underside
    // steel posts: lower deck (holding the upper deck) and upper deck (holding the roof)
    const len=ln.S[ln.S.length-1]; for(let s=18;s<len-4;s+=36){ for(const [d,h0,h1,w] of [[42,lo.h0+lo.k*(42-lo.d0),P.under,1.1],[rf.d-1.5,up.h0+up.k*(rf.d-1.5-up.d0),rf.b,0.9]]){
      const [x,y]=poloAt(ln,s,d), m=new THREE.Mesh(new THREE.BoxGeometry(w,h1-h0,w),green); m.position.copy(W(x,y,(h0+h1)/2)); scene.add(m); } }
    // light poles along the roof
    for(let s=10;s<len;s+=26){ const [x,y]=poloAt(ln,s,rf.d1-2), m=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.45,16,6),greenD); m.position.copy(W(x,y,rf.t1+8)); scene.add(m);
      const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.2,2.2),new THREE.MeshBasicMaterial({color:0xfff4d8})); b.position.copy(W(x,y,rf.t1+16.4)); scene.add(b); }
    // big light banks on the roof (three a side)
    for(const f of [0.12,0.5,0.86]){ const [x,y]=poloAt(ln,len*f,rf.d1-3), H=rf.t1+24;
      const lat=new THREE.Mesh(new THREE.BoxGeometry(3,H-rf.t1,3),new THREE.MeshBasicMaterial({color:0x6c7177})); lat.position.copy(W(x,y,(H+rf.t1)/2)); scene.add(lat);
      const c=rCanvas(256,160), g=c.getContext('2d'); g.fillStyle='#3a3f45'; g.fillRect(0,0,256,160);
      for(let j=0;j<3;j++) for(let i=0;i<5;i++){ const cx=28+i*50, cy=28+j*52, gr=g.createRadialGradient(cx,cy,0,cx,cy,22); gr.addColorStop(0,'#ffffff'); gr.addColorStop(0.7,'#fff6d8'); gr.addColorStop(1,'#8a8270'); g.fillStyle=gr; g.beginPath(); g.arc(cx,cy,21,0,Math.PI*2); g.fill(); }
      const st=new THREE.MeshBasicMaterial({color:0x4a4f55}), bank=new THREE.Mesh(new THREE.BoxGeometry(22,13,2),[st,st,st,st,new THREE.MeshBasicMaterial({map:rTex(c,{rep:false}),fog:false}),st]);
      bank.position.copy(W(x,y,H+6)); bank.lookAt(W(0,40,H-60)); scene.add(bank);
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xfff2d6,transparent:true,opacity:0.85,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})); sp.scale.set(80,54,1); sp.position.copy(W(x,y,H+6)); scene.add(sp);
      f65Ob(x,y,rf.t1,H+13,22,6,'metal','a light tower'); } }
  /* end walls: the double decks where they meet the bleachers */
  for(const [ln,k] of [[L.deckL,2],[L.deckR,0]]){ const p=ln.P[k], N=ln.N[k], q=d=>[p[0]+N[0]*d,p[1]+N[1]*d], [x0,y0]=q(0.3), [x1,y1]=q(P.back);
    const g=new THREE.BufferGeometry().setFromPoints([W(x0,y0,0),W(x1,y1,0),W(x1,y1,rf.t1),W(x0,y0,0),W(x1,y1,rf.t1),W(x0,y0,P.front)]); scene.add(new THREE.Mesh(g,greenD)); }
  /* the bleachers either side of the clubhouse */
  for(const ln of [L.blL,L.blR]){
    poloBand(ln,0.3,0,0.3,bl.h0,green);
    poloBand(ln,1,bl.h0,bl.d1,bl.h0+bl.k*(bl.d1-1),crowd(C2,0xe0dcd2),{u0:7});
    poloBand(ln,bl.d1,0,bl.d1,bl.top,greenD); poloBand(ln,bl.d1,bl.top,bl.d1+2,bl.top,greenR); }
  /* the clubhouse: its whole front is the batter's eye (DW: "the middle thing needs to be a batters eye so we can see the ball") */
  { const ln=L.club, cd=P.club.d, ch=P.club.h; poloBand(ln,0.3,0,0.3,ch,new THREE.MeshBasicMaterial({color:0x0b1a10,side:THREE.DoubleSide}));
    poloBand(ln,0.3,ch,cd,ch,greenR); poloBand(ln,0.3,ch,0.3,ch+3,green);
    for(const s of [-1,1]){ const a=s*5, [x0,y0]=f65P(a,PG.R(a)+PG.off), [x1,y1]=f65P(a,PG.R(a)+PG.off+cd); const g=new THREE.BufferGeometry().setFromPoints([W(x0,y0,0),W(x1,y1,0),W(x1,y1,ch),W(x0,y0,0),W(x1,y1,ch),W(x0,y0,ch)]); scene.add(new THREE.Mesh(g,greenD)); }
    // the tower in the middle with our sign and a clock
    const T=P.tower, [tx,ty]=f65P(0,PG.R(0)+PG.off+(T.d0+T.d1)/2), tw=T.w, td=T.d1-T.d0, th=T.h-ch;
    const face=poloFaceTex(512,512*th/tw|0,(g,w,h)=>{ g.fillStyle='#1d5f31'; g.fillRect(0,0,w,h); g.fillStyle='#d9d3bd'; g.fillRect(w*0.06,h*0.05,w*0.88,h*0.58); g.fillStyle='#15502a'; g.fillRect(w*0.1,h*0.09,w*0.8,h*0.5);
      g.fillStyle='#f4efe0'; g.textAlign='center'; g.textBaseline='middle'; g.font=`bold ${h*0.15|0}px "Arial Narrow", Arial, sans-serif`; g.fillText('POLO',w/2,h*0.22); g.fillText('GROUNDS',w/2,h*0.38);
      g.font=`bold ${h*0.07|0}px Arial, sans-serif`; g.fillStyle='#e8c766'; g.fillText('DW\u2019S SLOWPITCH 27',w/2,h*0.52);
      const cx=w/2, cy=h*0.8, R=h*0.13; g.fillStyle='#f4efe0'; g.beginPath(); g.arc(cx,cy,R,0,Math.PI*2); g.fill(); g.strokeStyle='#15502a'; g.lineWidth=R*0.12; g.stroke(); g.lineWidth=R*0.1; g.lineCap='round';
      g.beginPath(); g.moveTo(cx,cy); g.lineTo(cx+R*0.45,cy-R*0.3); g.moveTo(cx,cy); g.lineTo(cx,cy-R*0.75); g.stroke(); });
    const sideM=new THREE.MeshBasicMaterial({color:0x1d5f31}), topM=new THREE.MeshBasicMaterial({color:0x123f21});
    const tower=new THREE.Mesh(new THREE.BoxGeometry(tw,th,td),[sideM,sideM,topM,topM,new THREE.MeshBasicMaterial({map:face}),sideM]); tower.position.copy(W(tx,ty,ch+th/2)); scene.add(tower);
    f65Ob(tx,ty,ch,T.h,tw,td,'concrete','the clubhouse tower'); }
  /* brick apartments past left field */
  { const brick=poloFaceTex(256,256,(g,w,h)=>{ g.fillStyle='#5e2e1f'; g.fillRect(0,0,w,h); for(let y=12;y<h-8;y+=26) for(let x=10;x<w-10;x+=24){ g.fillStyle=r()<0.35?'#f1d58c':'#24160f'; g.fillRect(x,y,12,15); } });
    for(const [a,dist,wd,dp,h] of [[-49,170,70,40,128],[-41,175,60,40,118]]){ const [x,y]=f65P(a,PG.R(a)+dist), m=new THREE.Mesh(new THREE.BoxGeometry(wd,h,dp),new THREE.MeshBasicMaterial({map:brick})); m.position.copy(W(x,y,h/2)); m.lookAt(W(0,0,h/2)); scene.add(m); } }
  const crowdF=new THREE.MeshBasicMaterial({map:f65CrowdTex(false,31), color:0xd8d4ca}), crowdF2=new THREE.MeshBasicMaterial({map:f65CrowdTex(false,47), color:0xd0ccc2});
  PG.fs=[f65FoulStand(-1,crowdF2), f65FoulStand(1,crowdF)];
  for(const [a0,a1,n] of [[-42.6,-38.6,'279'],[38.6,42.6,'258']]) houFace(a0,a1,-0.45,1.2,8.2,(g,Wc,Hc)=>{ g.clearRect(0,0,Wc,Hc); g.save(); g.translate(Wc/2,Hc/2); g.scale(0.8,1.15); g.font=`bold ${Hc*0.8}px "Arial Narrow", Arial, Helvetica, sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#dcd9cf'; g.fillText(n,0,0); g.restore(); },{px:30,emi:0.3,N:12,po:true,alpha:true});
  window.__chCleared=poloCleared; }
/* our waving flag on top of the clubhouse tower */
function poloFlagO(){ const T=PG.tower, [x,y]=f65P(0,PG.R(0)+PG.off+(T.d0+T.d1)/2);
  f65Ob(x,y,PG.flag[0],PG.flag[1],1.3,1.3,'metal','the flag pole',{cyl:true}); return {px:x, py:y, poleH:PG.flag[1], noPole:false}; }
/* what a ball at d feet past the wall line and h feet up is in (null = still in the air) */
function poloIn(a,d,h){ const k=PG.kind(a), lo=PG.low, up=PG.up, rf=PG.roof, bl=PG.bl;
  if(!k || d<=0) return null;
  if(k==='club') return h<=PG.club.h && d>1.5 && d<=PG.club.d ? 'the clubhouse' : null;
  if(k==='bl') return (d<=bl.d1 && h<=bl.h0+bl.k*(d-1)) || (d>bl.d1 && d<=bl.d1+2 && h<=bl.top) ? 'the bleachers' : null;
  if(d<=lo.d1 && h<=lo.h0+lo.k*(d-lo.d0)) return 'the lower deck';
  if(d>=PG.fac[0] && d<=lo.d1+1 && h<PG.under) return 'the lower deck';
  if(d>=up.d0 && d<=PG.back && h>=PG.under && h<=up.h0+up.k*(d-up.d0)) return 'the upper deck';
  if(d>=rf.d && d<=PG.back && h>=rf.b-6 && h<=rf.b) return 'the upper deck';
  if(d>=rf.d && d<=rf.d1 && h>=rf.b && h<=rf.t+(rf.t1-rf.t)*(d-rf.d)/(rf.d1-rf.d)) return 'the roof';
  return null; }
function poloCleared(path){ if(!path||path.length<2) return null; let prev=null;
  for(const q of path){ const a=Math.atan2(q[0],q[1])*180/Math.PI, d=poloD(q[0],q[1]); if(prev && prev<PG.roof.d1 && d>=PG.roof.d1 && PG.kind(a)==='deck' && q[2]>PG.roof.t1) return 'the roof'; prev=d; }
  return null; }
function poloGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), aB=Math.atan2(B.x,B.y)*180/Math.PI, aA=Math.atan2(A.x,A.y)*180/Math.PI, rB=Math.hypot(B.x,B.y);
    const lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    const hit=(f,name,snd)=>Object.assign(lerp(f,name),{ob:true,sound:snd||'metal',dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]});
    if(!noObs && rB>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if(f65ObHit(ob,x,y,h)) return hit(f,ob.name,ob.sound); } }
    if(Math.abs(aB)<=50){ const dA=poloD(A.x,A.y), dB=poloD(B.x,B.y), k=PG.kind(aB);
      if(dB>=0.3 && (dA<0.3 || (!noObs && k==='club' && dA<=PG.club.d))){ const f=Math.max(0,(0.3-dA)/Math.max(1e-6,dB-dA)), h=A.h+(B.h-A.h)*f;   // reaching the wall line
        if(k==='club' && h<=PG.club.h) return noObs?lerp(f,"the batter's eye"):hit(f,"the batter's eye",'wood');
        if(k==='deck' && h<=PG.front) return lerp(f,'the lower deck');
        if(k==='bl' && h<=PG.bl.h0) return lerp(f,'the bleachers'); }
      if(k==='deck' && dA<PG.fac[0] && dB>=PG.fac[0]){ const f=(PG.fac[0]-dA)/Math.max(1e-6,dB-dA), h=A.h+(B.h-A.h)*f; if(h>=PG.under && h<=PG.fac[2]) return lerp(f,'the upper deck'); }
      if(k==='deck' && dA<PG.roof.d && dB>=PG.roof.d){ const f=(PG.roof.d-dA)/Math.max(1e-6,dB-dA), h=A.h+(B.h-A.h)*f; if(h>=PG.roof.b && h<=PG.roof.t) return lerp(f,'the roof'); }
      const w=poloIn(aB,dB,B.h); if(w) return lerp(1,w);
      if(dB>0 && B.h<=0.5) return lerp(1,'the street'); }
    for(const fs of (PG.fs||[])){ const d=(B.x-fs.P0[0])*fs.n[0]+(B.y-fs.P0[1])*fs.n[1], s=(B.x-fs.P0[0])*fs.u[0]+(B.y-fs.P0[1])*fs.u[1], dd=(A.x-fs.P0[0])*fs.n[0]+(A.y-fs.P0[1])*fs.n[1], F=F65.foul;
      if(s<0 || s>fs.L) continue;
      if(dd<0.6 && d>=0.6 && A.h+(B.h-A.h)*Math.max(0,Math.min(1,(0.6-dd)/Math.max(1e-6,d-dd)))<4) break;
      if(d>=0.6 && d<=F.dep && B.h<=4+F.slope*d) return lerp(1,'the crowd');
      if(d>=F.dep*0.45 && d<=F.dep+2 && B.h>=F.roofB-2.5 && B.h<=F.roofB+4.3) return lerp(1,'the roof'); } }
  return null; }
/* ==== grif 2026-12-19 (DW "Make a 3d field of this"): Griffith Stadium, Washington DC, 1958, built from Gary Grigsby's painting and DW's three close-ups ====
   Fence (DW's numbers): 405 down the left field line, 391 in left center, 421 just left of the notch, the wall juts in around the houses
   (408 at the notch), 445 in the deep right-center corner, 373 right center, 320 down the right field line.
   12 ft green wall under the left field bleachers, 31 ft at the notch, 30 ft in right. Left field bleachers packed, with the
   "Always Buy Chesterfield" sign and the Longines clock on top; houses and a big tree behind the notch; the manual scoreboard in the
   right-center wall with the Chesterfield "A HIT!" sign and the Gunther beer sign above it; houses and trees past right; the Capitol
   dome far off. Four lattice light towers, our flag on the notch. Daytime. Ball rules like Fenway 1965: everything behind the wall
   is hittable, a ball into the crowd is gone. */
function grFr(a){ const V=grFr.V||(grFr.V=[[-45,405],[-6.5,421],[-4.5,408],[6,408],[8,422],[14,445],[22.5,373],[45,320]].map(([q,r])=>[q,r*Math.sin(q*Math.PI/180),r*Math.cos(q*Math.PI/180)]));
  a=Math.max(-45,Math.min(45,a)); const t=a*Math.PI/180, dx=Math.sin(t), dy=Math.cos(t);
  for(let i=0;i<V.length-1;i++) if(a>=V[i][0]-1e-9 && a<=V[i+1][0]+1e-9){ const x0=V[i][1], y0=V[i][2], ex=V[i+1][1]-x0, ey=V[i+1][2]-y0; return (x0*ey-y0*ex)/(dx*ey-dy*ex); }
  return 320; }
const GR={ a0:-47, a1:-9, lean:4, dep:92, slope:0.36 };
GR.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
GR.hF=a=>fenceH(Math.max(-45,Math.min(45,a)))+1.5;           // front rail of the bleachers, a little above the wall
GR.sH=(a,d)=>GR.hF(a)+GR.slope*d;                            // seat surface d ft behind the wall
GR.back=a=>GR.sH(a,GR.dep)+5;                                // top of the back wall
GR.ad=(a,d)=>a-GR.lean*(d/GR.dep)*Math.max(0,Math.min(1,(a-GR.a0)/(GR.a1-GR.a0)));   // the center-field end of the bleachers slants back toward the pole (like his picture)
function grWall(){ if(R_.grw) return R_.grw; const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(1958);
  g.fillStyle='#24513b'; g.fillRect(0,0,512,512);
  for(let k=0;k<5000;k++){ const v=r()-0.5; g.fillStyle=`rgba(${v>0?200:0},${v>0?230:0},${v>0?210:0},${Math.abs(v)*0.09})`; g.fillRect(r()*512,r()*512,2+r()*5,2+r()*5); }
  for(let x=0;x<512;x+=128){ g.fillStyle='rgba(10,28,20,.45)'; g.fillRect(x,0,3,512); }   // joints in the concrete every 16 ft
  g.fillStyle='rgba(0,0,0,.10)'; g.fillRect(0,470,512,42);                                 // a little grime at the foot
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide, emissive:0x05100a}); m.userData.panelFt=64; return R_.grw=m; }
/* the left field bleachers: sloped bank, its front above the wall, back wall, slanted end wall */
function grBleachers(crowd,concrete,green){ const N=60, M=6, pos=[], uv=[], idx=[], top=[], end=[]; let s=0, prev=null;
  for(let i=0;i<=N;i++){ const a=GR.a0+(GR.a1-GR.a0)*i/N, [x,y]=f65P(a,GR.R(a)+1); if(prev) s+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y];
    for(let j=0;j<=M;j++){ const d=1+(GR.dep-1)*j/M, ad=GR.ad(a,d), [px,py]=f65P(ad,GR.R(ad)+d); pos.push(...W(px,py,GR.sH(ad,d)).toArray()); uv.push(s/64,d*1.09/32); if(j===M) top.push([px,py,ad]); if(i===N) end.push([px,py,ad,d]); } }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const k=i*(M+1)+j, k2=k+M+1; idx.push(k,k2,k+1, k+1,k2,k2+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,crowd));
  const strip=(P,b,t,mat)=>{ const ws=[], gi=[]; P.forEach((p,j)=>{ ws.push(W(p[0],p[1],b(p)),W(p[0],p[1],t(p))); if(j<P.length-1){ const k=j*2; gi.push(k,k+2,k+1,k+1,k+2,k+3); } }); const gg=new THREE.BufferGeometry().setFromPoints(ws); gg.setIndex(gi); gg.computeVertexNormals(); scene.add(new THREE.Mesh(gg,mat)); };
  strip(top.map(([x,y,a])=>{ const [px,py]=f65P(a,Math.hypot(x,y)+0.5); return [px,py,a]; }),()=>0,p=>GR.back(p[2]),concrete);             // back wall
  ctStrip(GR.a0,GR.a1,()=>0.5,a=>fenceH(Math.max(-45,Math.min(45,a))),a=>GR.hF(a),green,50);                                                 // front of the stands above the wall
  strip([[...f65P(GR.a1,GR.R(GR.a1)+0.5),GR.a1,0]].concat(end),()=>0,p=>Math.max(fenceH(GR.a1),GR.sH(p[2],p[3]||0))+0.8,concrete);           // slanted end wall
  for(let k=0;k<7;k++){ const a=GR.a0+4+k*5.4; ctStrip(a,a+0.25,()=>1,a=>GR.hF(a),a=>GR.hF(a)+0.6,green,1); } }
/* a board or sign standing along the fence line at R(a)+off, drawn once across its width; hittable a degree at a time */
function grBoard(a0,a1,off,h0,h1,draw,name,snd,o){ o=o||{}; const L=ctArc(a0,a1,off), Wc=Math.min(4096,Math.round(L*(o.px||40))), Hc=Math.max(8,Math.round(Wc*(h1-h0)/L)), c=rCanvas(Wc,Hc), g=c.getContext('2d'); draw(g,Wc,Hc,Wc/L);
  const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  ctCurved(a0,a1,off,h0,h1,new THREE.MeshLambertMaterial({map:t,transparent:!!o.alpha,alphaTest:o.alpha?0.3:0,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.1,polygonOffset:!!o.onWall,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),Math.max(4,Math.round((a1-a0)*3)));
  if(!o.onWall && !o.alpha){ const back=new THREE.MeshLambertMaterial({color:0x1f3d2c,side:THREE.DoubleSide}); ctCurved(a0,a1,off+0.8,h0,h1,back,Math.max(4,Math.round((a1-a0)*3))); }
  if(name) for(let a=a0;a<a1-0.01;a+=1){ const b=Math.min(a1,a+1), m=(a+b)/2, [x,y]=f65P(m,GR.R(m)+off+0.4); f65Ob(x,y,h0,h1,(b-a)*Math.PI/180*GR.R(m)+0.6,1.6,snd||'wood',name); } }
function grSerif(g,s,x,y,px,col,al){ g.font=`bold ${px}px Georgia, "Times New Roman", serif`; g.fillStyle=col; g.textAlign=al||'left'; g.textBaseline='alphabetic'; g.fillText(s,x,y); return g.measureText(s).width; }
/* "ALWAYS BUY CHESTERFIELD" (the A, B and C big), the ABC circle, "THEY'RE MILDER!" */
function grChesterLF(g,Wc,Hc,p){ g.fillStyle='#1f5a3b'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#e9efe6'; g.lineWidth=p*0.35; g.strokeRect(p*0.3,p*0.3,Wc-p*0.6,Hc-p*0.6);
  const base=Hc*0.78, big=Hc*0.78, sm=Hc*0.4, cream='#f1f2e8', mid=Wc*0.62;
  const word=(cap,rest,x)=>{ let w=grSerif(g,cap,x,base,big,cream); w+=grSerif(g,rest,x+w,base,sm,cream); return x+w; };
  let x=p*2; x=word('A','LWAYS',x)+p*2.5; x=word('B','UY',x)+p*2.5; word('C','HESTERFIELD',x);
  const r=Hc*0.62, cx=mid, cy=Hc*0.5; g.fillStyle='#e9efe6'; g.beginPath(); g.arc(cx,cy,r,0,Math.PI*2); g.fill(); g.fillStyle='#1f5a3b'; g.beginPath(); g.arc(cx,cy,r*0.9,0,Math.PI*2); g.fill();
  g.textAlign='center'; g.font=`bold ${r*0.9}px Georgia, serif`; g.fillStyle=cream; g.fillText('ABC',cx,cy+r*0.32);
  g.save(); g.translate(cx,cy); g.rotate(-0.5); g.fillStyle='#f4f1e6'; g.fillRect(-r*0.7,-r*0.07,r*1.15,r*0.14); g.fillStyle='#c98a4a'; g.fillRect(r*0.45,-r*0.07,r*0.25,r*0.14); g.restore();   // the cigarette across the ABC
  grSerif(g,"THEY'RE MILDER!",Wc-p*2,base,sm*1.05,cream,'right'); }
function grLongines(g,Wc,Hc){ g.fillStyle='#111'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#e8e8e0'; g.lineWidth=Wc*0.025; g.strokeRect(Wc*0.04,Wc*0.04,Wc*0.92,Hc-Wc*0.08);
  g.fillStyle='#e8e8e0'; g.textAlign='center'; g.font=`bold ${Wc*0.07}px Arial`; g.fillText('OFFICIAL TIME',Wc/2,Hc*0.1); g.font=`bold italic ${Wc*0.17}px Georgia, serif`; g.fillText('LONGINES',Wc/2,Hc*0.24);
  const cx=Wc/2, cy=Hc*0.56, r=Wc*0.3; g.fillStyle='#f3f1e8'; g.fillRect(cx-r,cy-r,r*2,r*2); g.strokeStyle='#111'; g.lineWidth=Wc*0.02; g.strokeRect(cx-r*0.9,cy-r*0.9,r*1.8,r*1.8);
  g.fillStyle='#111'; for(let k=0;k<12;k++){ const t=k*Math.PI/6; g.fillRect(cx+Math.sin(t)*r*0.75-Wc*0.008,cy-Math.cos(t)*r*0.75-Wc*0.02,Wc*0.016,Wc*0.04); }
  g.lineCap='round'; g.strokeStyle='#111'; g.lineWidth=Wc*0.025; g.beginPath(); g.moveTo(cx,cy); g.lineTo(cx+Math.sin(1.1)*r*0.45,cy-Math.cos(1.1)*r*0.45); g.stroke(); g.lineWidth=Wc*0.015; g.beginPath(); g.moveTo(cx,cy); g.lineTo(cx+Math.sin(4.0)*r*0.7,cy-Math.cos(4.0)*r*0.7); g.stroke();
  g.fillStyle='#e8e8e0'; g.font=`${Wc*0.06}px Georgia, serif`; g.fillText("World's Most Honored Watch",Wc/2,Hc*0.94); }
function grChesterRC(g,Wc,Hc,p){ g.fillStyle='#1f5a3b'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#e9efe6'; g.lineWidth=p*0.3; g.strokeRect(p*0.3,p*0.3,Wc-p*0.6,Hc-p*0.6);
  const base=Hc*0.76, big=Hc*0.74, sm=Hc*0.42, cream='#f1f2e8'; let x=p*1.5; const word=(cap,rest)=>{ let w=grSerif(g,cap,x,base,big,cream); w+=grSerif(g,rest,x+w,base,sm,cream); x+=w+p*1.6; };
  word('A','LWAYS'); word('B','UY'); word('C','HESTERFIELD'); }
function grAHit(g,Wc,Hc){ g.clearRect(0,0,Wc,Hc); g.fillStyle='#f3f1e6'; g.beginPath(); g.ellipse(Wc*0.5,Hc*0.42,Wc*0.46,Hc*0.38,0,0,Math.PI*2); g.fill(); g.strokeStyle='#1f5a3b'; g.lineWidth=Wc*0.03; g.stroke();
  g.fillStyle='#1f5a3b'; g.textAlign='center'; g.font=`bold italic ${Hc*0.34}px Georgia, serif`; g.fillText('A HIT!',Wc*0.5,Hc*0.54);
  g.save(); g.translate(Wc*0.5,Hc*0.86); g.rotate(-0.12); g.fillStyle='#d8b17a'; g.beginPath(); g.moveTo(-Wc*0.48,-Hc*0.03); g.lineTo(Wc*0.3,-Hc*0.07); g.quadraticCurveTo(Wc*0.48,-Hc*0.06,Wc*0.48,0); g.quadraticCurveTo(Wc*0.48,Hc*0.06,Wc*0.3,Hc*0.07); g.lineTo(-Wc*0.48,Hc*0.03); g.closePath(); g.fill(); g.restore();   // the bat
  g.fillStyle='#fafafa'; g.beginPath(); g.arc(Wc*0.88,Hc*0.68,Hc*0.08,0,Math.PI*2); g.fill(); }
function grGunther(g,Wc,Hc,p){ g.fillStyle='#f6d23a'; g.fillRect(0,0,Wc,Hc); g.fillStyle='#c4202b'; g.fillRect(p*0.4,p*0.4,Wc-p*0.8,Hc-p*0.8); g.fillStyle='#f6d23a'; g.fillRect(p*0.9,p*0.9,Wc-p*1.8,Hc-p*1.8);
  g.fillStyle='#c4202b'; g.textAlign='center'; g.font=`bold italic ${Hc*0.62}px Georgia, serif`; g.fillText('Gunther',Wc*0.56,Hc*0.7);
  g.fillStyle='#1b2b5a'; g.beginPath(); g.arc(Wc*0.1,Hc*0.5,Hc*0.3,0,Math.PI*2); g.fill(); g.fillStyle='#f6d23a'; g.font=`bold ${Hc*0.36}px Georgia, serif`; g.fillText('G',Wc*0.1,Hc*0.62); }
/* the manual scoreboard in the right-center wall, 1958 American League */
function grScoreboard(g,Wc,Hc,p){ g.fillStyle='#173a28'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#e9e7da'; g.lineWidth=p*0.3; g.strokeRect(p*0.4,p*0.4,Wc-p*0.8,Hc-p*0.8);
  g.fillStyle='#e9e7da'; g.textAlign='center'; g.textBaseline='middle'; g.font=`bold ${p*1.6}px Arial Narrow, Arial`; g.fillText('AMERICAN LEAGUE',Wc/2,p*1.8);
  const teams=['NEW YORK','CHICAGO','DETROIT','CLEVELAND','BOSTON','BALTIMORE','KANSAS CITY'], col=k=>p*12+k*p*2.2, r=mulberry(58);
  g.font=`bold ${p*1}px Arial Narrow, Arial`; for(let k=0;k<10;k++) g.fillText(k<9?String(k+1):'R',col(k),p*3.8);
  teams.forEach((tm,i)=>{ const y=p*5.6+i*p*1.9; g.textAlign='left'; g.fillStyle='#e9e7da'; g.fillText(tm,p*1.2,y); for(let k=0;k<10;k++){ g.fillStyle='#0b1a12'; g.fillRect(col(k)-p*0.8,y-p*0.75,p*1.6,p*1.5); if(k<4+(i%5)){ g.fillStyle='#e9e7da'; g.textAlign='center'; g.fillText(String(r()<0.75?0:1+Math.floor(r()*3)),col(k),y); } } });
  g.textAlign='left'; g.fillStyle='#e9e7da'; g.font=`bold ${p*1.1}px Arial Narrow, Arial`; [['AT BAT',p*1.2],['BALL',p*11],['STRIKE',p*17],['OUT',p*24]].forEach(([s,xx])=>g.fillText(s,xx,Hc-p*1.3));
  g.fillStyle='#0b1a12'; [p*7,p*14.5,p*21.5,p*27.5].forEach(xx=>g.fillRect(xx,Hc-p*2.1,p*1.6,p*1.6)); }
/* the Capitol, far off past left center */
function grCapitol(a,R){ const [x,y]=f65P(a,R), mt=new THREE.MeshLambertMaterial({color:0xd9dbd6}), sh=new THREE.MeshLambertMaterial({color:0xbfc2bd});
  const body=new THREE.Mesh(new THREE.BoxGeometry(420,80,140),[sh,sh,mt,mt,mt,sh]); body.position.copy(W(x,y,40)); body.lookAt(W(0,0,40)); scene.add(body);
  const drum=new THREE.Mesh(new THREE.CylinderGeometry(58,62,70,32),mt); drum.position.copy(W(x,y,115)); scene.add(drum);
  const cols=new THREE.Mesh(new THREE.CylinderGeometry(52,52,36,32),sh); cols.position.copy(W(x,y,168)); scene.add(cols);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(50,32,16,0,Math.PI*2,0,Math.PI/2),mt); dome.scale.set(1,1.3,1); dome.position.copy(W(x,y,186)); scene.add(dome);
  const lan=new THREE.Mesh(new THREE.CylinderGeometry(8,9,26,16),mt); lan.position.copy(W(x,y,262)); scene.add(lan);
  const st=new THREE.Mesh(new THREE.ConeGeometry(4,16,10),new THREE.MeshLambertMaterial({color:0x6d6a62})); st.position.copy(W(x,y,283)); scene.add(st); }
async function grBuild(){ const glowTex=makeGlow(), r=mulberry(1911); AUB.obs=[]; await treesReady('grif');
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x5a7444); }catch(e){}
  { const grass=new THREE.MeshLambertMaterial({map:rTex(aubNoiseCanvas(256,256,'#5f8545',0.22,3))}); aubGround(-62,62,()=>0.3,()=>900,0.05,grass,124,30);   // grass and yards behind the walls
    const street=new THREE.MeshLambertMaterial({map:rTex(aubNoiseCanvas(512,256,'#77746e',0.22,5))}); aubGround(-9,9,()=>66,()=>98,0.08,street,24,34); }   // the street behind the houses in the notch
  const crowd=new THREE.MeshBasicMaterial({map:f65CrowdTex(false,11), color:0xf2efe6}), crowd2=new THREE.MeshBasicMaterial({map:f65CrowdTex(false,23), color:0xf2efe6});
  const green=new THREE.MeshLambertMaterial({color:0x285a40, side:THREE.DoubleSide, emissive:0x06120c}), concrete=new THREE.MeshLambertMaterial({color:0x8d8b84, side:THREE.DoubleSide, emissive:0x101010});
  grBleachers(crowd,concrete,green);
  F65.fs=[f65FoulStand(-1,crowd2), f65FoulStand(1,crowd)]; GR.fs=F65.fs;
  // on top of the bleachers: the Chesterfield sign and the Longines clock over its ABC
  const bk=GR.back(-25); grBoard(-41,-13,GR.dep+0.2,bk,bk+14,grChesterLF,'the Chesterfield sign','wood',{px:36});
  { const aC=-41+28*0.62; grBoard(aC-1.3,aC+1.3,GR.dep+0.2,bk+14,bk+42,grLongines,'the clock','glass',{px:60}); }
  // right center: the scoreboard in the wall, the Chesterfield sign and "A HIT!" over it, the Gunther sign
  grBoard(8.6,13.4,-0.4,3,23,grScoreboard,null,null,{px:48,onWall:true});
  grBoard(6.4,13.4,1.2,30,38,grChesterRC,'the Chesterfield sign','wood',{px:40});
  grBoard(6.6,9.2,1.4,38,46,grAHit,'the Chesterfield sign','wood',{px:40,alpha:true});
  grBoard(13.8,18.2,1.2,30,37,grGunther,'the Gunther sign','metal',{px:40});
  for(const a of [7,12.8,14.2,17.8]){ const [x,y]=f65P(a,GR.R(a)+2); f65Box(x,y,24,0.7,0.7,6,new THREE.MeshLambertMaterial({color:0x2a2a2a})); }
  // behind the notch: the houses the wall had to go around, and the big tree
  const hc=[['#e8e3d6',0x3e3a38],['#c9b79a',0x4a3a32],['#d9d6cf',0x333336],['#b8a48a',0x45352e],['#eeeae2',0x3c3c40]];
  [[-5.4,34],[-1.6,30],[2.2,34],[5.6,40]].forEach(([a,off],i)=>aubHouse(a,off,26,30,30,hc[i][0],hc[i][1],70+i));
  for(const [a,off,s] of [[-7.6,22,1.9],[3.8,112,2.0],[-3.2,85,1.7],[9.5,60,1.6]]){ const [x,y]=f65P(a,GR.R(a)+off); aubTree(x,y,s,Math.round(a*17+off)); }
  // past right: frame houses, trees; brick rows further out
  [[24,60],[29,58],[34,60],[39,62],[44,64],[49,60],[54,64]].forEach(([a,off],i)=>aubHouse(a,off,26,32,32,hc[i%hc.length][0],hc[i%hc.length][1],90+i));
  for(const [a,off,s] of [[24.5,40,1.5],[31.5,110,1.9],[42,105,2.1],[47.5,30,2.2],[52,95,1.8],[26.5,130,1.6]]){ const [x,y]=f65P(a,GR.R(a)+off); aubTree(x,y,s,Math.round(a*13+off)); }
  for(let k=0;k<12;k++){ const a=-12+k*6.5+r()*3, off=a<-6?260+r()*80:170+r()*120; aubBuilding(a,off,50+r()*40,40,32+r()*26,200+k,['#8a3e2e','#a88d6c','#7c5a46','#b8a07c','#6e5f55','#9a4a36'][k%6]); }
  for(let k=0;k<10;k++){ const a=-40+k*9+r()*4, off=700+r()*300; aubBuilding(a,off,80+r()*60,60,50+r()*50,300+k,['#8c8a86','#a59a88','#76706a','#9a8e80'][k%4],{name:'a building'}); }
  for(let k=0;k<26;k++){ const a=-56+k*4.4+r()*2, off=300+r()*280, [x,y]=f65P(a,GR.R(a)+off); aubTree(x,y,1.3+r()*0.6,900+k); }
  grCapitol(-24,2600);
  // light towers: two behind the bleachers, one behind right center, one in right
  f65Tower(-33,GR.R(-33)+GR.dep+14,150,glowTex); f65Tower(-16,GR.R(-16)+GR.dep+16,150,glowTex); f65Tower(17,GR.R(17)+40,150,glowTex); f65Tower(38,GR.R(38)+46,145,glowTex);
  grScoreboard3d();
  F65.obs.push(...AUB.obs.splice(0));
}
/* grif 2026-12-19 (DW): an old school scoreboard up on poles behind the right field wall, halfway between center and the right field line,
   square to the right field wall (so its left side runs away from the plate). "SW48 on YouTube" on top, "DWSlowpitch.com" on the bottom.
   It works: ball/strike/out, runs by inning, runs, hits and home runs (instead of errors) for both teams; the derby shows the hitter. */
const GRB={ W:64, H:34, h0:36, off:5, t0:0.03 };
function grBoardGeo(){ const A=f65P(22.5,grFr(22.5)), B=f65P(45,grFr(45)), L=Math.hypot(B[0]-A[0],B[1]-A[1]), u=[(B[0]-A[0])/L,(B[1]-A[1])/L], n=[-u[1],u[0]];   // n points away from home
  const c0=GRB.t0*L+GRB.W/2, cx=A[0]+u[0]*c0+n[0]*GRB.off, cy=A[1]+u[1]*c0+n[1]*GRB.off; return {u,n,cx,cy}; }
function grLed(g,txt,x,y,h,al){ g.save(); g.font=`bold ${h}px "DS-Digital","Courier New",monospace`; g.textAlign=al||'center'; g.textBaseline='middle'; g.shadowColor='#ff2a1a'; g.shadowBlur=h*0.25; g.fillStyle='#ff3a24'; g.fillText(txt,x,y); g.shadowBlur=0; g.fillStyle='#ffb0a0'; g.globalAlpha=0.35; g.fillText(txt,x,y); g.restore(); }
function grScoreDraw(d){ const B=GRB.cv; if(!B) return; const g=B.g, Wc=B.c.width, Hc=B.c.height, p=Wc/GRB.W;   // p = pixels per foot
  g.fillStyle='#14171c'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#c9ced6'; g.lineWidth=p*0.35; g.strokeRect(p*0.3,p*0.3,Wc-p*0.6,Hc-p*0.6);
  const top=p*8, bot=p*6.5, mid0=top+p*0.6, mid1=Hc-bot-p*0.6;
  // top: SW48 on YouTube
  { g.fillStyle='#0d1014'; g.fillRect(p*0.8,p*0.8,Wc-p*1.6,top-p*1.2); const yt=p*2.6, cx=p*7, cy=top/2+p*0.2; g.fillStyle='#ff0000'; const rw=yt*1.45, rh=yt; g.beginPath(); g.roundRect?g.roundRect(cx-rw/2,cy-rh/2,rw,rh,rh*0.25):g.rect(cx-rw/2,cy-rh/2,rw,rh); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.moveTo(cx-rh*0.2,cy-rh*0.28); g.lineTo(cx+rh*0.32,cy); g.lineTo(cx-rh*0.2,cy+rh*0.28); g.closePath(); g.fill();
    ctFit(g,'SW48 on YouTube',Wc*0.56,cy,Wc*0.74,p*5.4,'bold','#ffffff'); }
  // middle: count, inning rows
  g.fillStyle='#1d2229'; g.fillRect(p*0.8,mid0,Wc-p*1.6,mid1-mid0);
  const dby=d&&d.dby, ls=(d&&d.ls)||[], lab=(t,x,y,sz)=>{ g.font=`bold ${sz}px "Arial Narrow", Arial, sans-serif`; g.fillStyle='#eef1f4'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,x,y); };
  const box=(x,y,w,h)=>{ g.fillStyle='#07090c'; g.fillRect(x-w/2,y-h/2,w,h); g.strokeStyle='#3a414a'; g.lineWidth=p*0.12; g.strokeRect(x-w/2,y-h/2,w,h); };
  const yC=mid0+p*2.6; [['BALL',d?d.b|0:0,Wc*0.2],['STRIKE',d?d.s|0:0,Wc*0.5],['OUT',d?d.o|0:0,Wc*0.78]].forEach(([t,v,x])=>{ lab(t,x-p*3.2,yC,p*2.2); box(x+p*2.8,yC,p*2.6,p*3.6); grLed(g,String(v),x+p*2.8,yC+p*0.1,p*3.2); });
  g.fillStyle='#3a414a'; g.fillRect(p*0.8,mid0+p*5.2,Wc-p*1.6,p*0.2);
  const IX=k=>p*15.5+k*p*3.05, RX=[p*48.5,p*54,p*59.5], yH=mid0+p*6.8, yR=[mid0+p*10.4,mid0+p*14.6];
  for(let k=0;k<10;k++) lab(String(k+1),IX(k),yH,p*2); lab('RUNS',RX[0],yH,p*1.8); lab('HITS',RX[1],yH,p*1.8); lab('HR',RX[2],yH,p*1.8);
  const rows=dby?[{name:String(dby.n||'HITTER'),inn:[],r:dby.pts|0,h:'',hr:dby.hr|0},{name:dby.lab||'PITCHES LEFT',inn:[],r:'',h:'',hr:dby.over?'':String(dby.tot?dby.left|0:dby.left)}]
    :[0,1].map(i=>{ const t=ls[i]||{}; return {name:t.name||(i?'HOME':'VISITOR'),inn:t.inn||[],r:t.r|0,h:((d&&d.hits)||[])[i]|0,hr:t.hr|0}; });
  rows.forEach((t,i)=>{ const y=yR[i]; g.fillStyle='#2c3440'; g.fillRect(p*1.4,y-p*1.7,p*12,p*3.4); ctFit(g,String(t.name).toUpperCase(),p*7.4,y,p*11,p*2.2,'bold','#eef1f4');
    for(let k=0;k<10;k++){ box(IX(k),y,p*2.5,p*3.4); const v=t.inn[k]; if(v!=null && v!=='') grLed(g,String(v).slice(-2),IX(k),y+p*0.1,p*2.9); }
    [t.r,t.h,t.hr].forEach((v,j)=>{ box(RX[j],y,p*4.4,p*3.4); if(v!=='' && v!=null) grLed(g,String(v),RX[j],y+p*0.1,p*2.9); }); });
  // bottom: DWSlowpitch.com
  { const y0=Hc-bot-p*0.2; g.fillStyle='#0d1014'; g.fillRect(p*0.8,y0,Wc-p*1.6,bot-p*0.6); ctFit(g,'DWSlowpitch.com',Wc/2,y0+(bot-p*0.6)/2,Wc*0.86,p*4.6,'bold','#ffd23f'); }
  B.t.needsUpdate=true; }
function grScoreboard3d(){ const {u,n,cx,cy}=grBoardGeo(), PX=40, c=rCanvas(GRB.W*PX,GRB.H*PX), g=c.getContext('2d'), t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const face=new THREE.Mesh(new THREE.PlaneGeometry(GRB.W,GRB.H),new THREE.MeshBasicMaterial({map:t})); const hc=GRB.h0+GRB.H/2;
  face.position.copy(W(cx,cy,hc)); face.lookAt(W(cx-n[0]*10,cy-n[1]*10,hc)); scene.add(face);
  const back=new THREE.Mesh(new THREE.BoxGeometry(GRB.W+1.2,GRB.H+1.2,2.4),new THREE.MeshLambertMaterial({color:0x22272e})); back.position.copy(W(cx+n[0]*1.35,cy+n[1]*1.35,hc)); back.lookAt(W(cx+n[0]*1.35-n[0]*10,cy+n[1]*1.35-n[1]*10,hc)); scene.add(back);
  const steel=new THREE.MeshLambertMaterial({color:0x6a7078,emissive:0x101214}); for(const s of [-0.32,0.32]){ const px=cx+u[0]*s*GRB.W+n[0]*2.2, py=cy+u[1]*s*GRB.W+n[1]*2.2, m=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.4,GRB.h0,10),steel); m.position.copy(W(px,py,GRB.h0/2)); scene.add(m); f65Ob(px,py,0,GRB.h0,2.6,2.6,'metal','the scoreboard pole',{cyl:true}); }
  for(let k=0;k<8;k++){ const s=-0.5+(k+0.5)/8, px=cx+u[0]*s*GRB.W+n[0]*1, py=cy+u[1]*s*GRB.W+n[1]*1; f65Ob(px,py,GRB.h0-0.6,GRB.h0+GRB.H+0.6,GRB.W/8+1.5,4,'metal','the scoreboard'); }
  GRB.cv={c,g,t}; grScoreDraw(window.__LBD||null); }
function grFlagO(){ const a=-0.4, [x,y]=f65P(a,GR.R(a)+6); f65Ob(x,y,0,78,1.3,1.3,'metal','a flag pole',{cyl:true}); return {px:x, py:y, poleH:78}; }
/* where a batted ball meets the bleachers, their back wall or the foul grandstands: gone there */
function grGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), a=Math.atan2(B.x,B.y)*180/Math.PI, rB=Math.hypot(B.x,B.y), rA=Math.hypot(A.x,A.y), aA=Math.atan2(A.x,A.y)*180/Math.PI;
    const lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    if(!noObs && rB>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if(f65ObHit(ob,x,y,h)) return Object.assign(lerp(f,ob.name),{ob:true,sound:ob.sound,dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]}); } }
    const dB=rB-GR.R(a), dA=rA-GR.R(aA), aEnd=GR.a1-GR.lean*Math.max(0,Math.min(1,dB/GR.dep));
    if(a>=GR.a0 && a<=aEnd){
      if(dB>=0.5 && dB<=GR.dep && B.h<=GR.sH(a,dB)) return lerp(1,'the bleachers');
      if(dA<=GR.dep+0.5 && dB>GR.dep+0.5){ const f=(GR.dep+0.5-dA)/Math.max(1e-6,dB-dA), h=A.h+(B.h-A.h)*f; if(h<=GR.back(a)) return lerp(f,'the back wall'); } }
    for(const fs of (GR.fs||[])){ const d=(B.x-fs.P0[0])*fs.n[0]+(B.y-fs.P0[1])*fs.n[1], s=(B.x-fs.P0[0])*fs.u[0]+(B.y-fs.P0[1])*fs.u[1], dd=(A.x-fs.P0[0])*fs.n[0]+(A.y-fs.P0[1])*fs.n[1], F=F65.foul;
      if(s<0 || s>fs.L) continue;
      if(dd<0.6 && d>=0.6 && A.h+(B.h-A.h)*Math.max(0,Math.min(1,(0.6-dd)/Math.max(1e-6,d-dd)))<4) break;
      if(d>=0.6 && d<=F.dep && B.h<=4+F.slope*d) return lerp(1,'the crowd');
      if(d>=F.dep*0.45 && d<=F.dep+2 && B.h>=F.roofB-2.5 && B.h<=F.roofB+4.3) return lerp(1,'the roof'); } }
  return null; }
/* tsmash 2026-12-19 (DW): Target Smash fields. Big targets stand behind a short fence. A home run that hits one knocks it over backwards,
   it sinks away and the hitter scores by how deep it stood (10 / 25 / 50 / 100). Moving targets fly back and forth for more.
   Knock every standing target down = +100 clear bonus and a fresh set rises. tgt = grown-up bullseyes at night, tgtk = kids' day version with
   original cartoon cut-outs (parks/tsmash/<name>.webp: monster truck, T-rex, shark, robot, UFO, ninja, dragon...). Points go to the derby box
   through fl.tg (home-screen __dbLand); just for fun, no ratings. window.__tgReset() = fresh set (each new hitter), window.__tgLeft() = standing count. */
const TG={ list:[], fx:[], dirty:false, resetAt:0, kids:!!PARK.tgKids, hud:null };
const TG_TIER=PARK.tgKids?[null,{r:320,s:46,lift:6,pts:10},{r:337,s:46,lift:4,pts:25},{r:352,s:44,lift:2,pts:50},{r:366,s:42,lift:0,pts:100}]   /* DW 12-20: kids fence 300-305-310, Pro-M ball */
  :[null,{r:300,s:46,lift:6,pts:10},{r:325,s:46,lift:4,pts:25},{r:350,s:44,lift:2,pts:50},{r:380,s:42,lift:0,pts:100}];   /* giant cut-outs: derby home runs here cross 300 ft 40-110 ft up and land 330-440 ft */
const TG_SLOTS=[[-43,1],[-36,2],[-28,3],[-20,2],[-12,4],[12,4],[20,2],[28,3],[36,2],[43,1]];   /* DW 2026-12-19: keep center clear for the batter's eye (80 ft wide) */
const TG_KIDS=[['truck','the monster truck'],['shark','the shark'],['trex','the T-rex'],['robot','the robot'],['@67','the six seven sign'],['@box','the mystery box'],['kraken','the kraken'],['yeti','the yeti'],['volcano','the volcano'],['slime','the slime monster']];
const TG_KIDS2=[['zombie','the zombie'],['controller','the game controller'],['pizza','the pizza'],['rocket','the rocket'],['@67','the six seven sign'],['@box','the mystery box'],['ninja','the ninja'],['truck','the monster truck'],['trex','the T-rex'],['shark','the shark']];   /* the next wave after every target is down */
const TG_MOVERS=PARK.tgKids?[{img:'plane',name:'the airplane',r:330,hc:62,s:48,a0:0,amp:34,   /* DW 12-21: turn before the taller 10-point corner targets (r320, +-43) so the plane is never behind them (re-shipped: the site cache kept the old file) */ per:56,bob:2,pts:250,flip:true,ph:Math.PI/2},   /* DW 12-21: a prop plane slowly flying back and forth across the sky; DW 12-21 later: "they should all fly slow" (per 40->56, UFO 10->34, dragon 14->44) */ {img:'ufo',name:'the UFO',r:318,hc:80,s:26,a0:0,amp:26,per:34,bob:5,pts:150},{img:'dragon',name:'the dragon',r:313,hc:92,s:28,a0:0,amp:34,per:44,bob:8,pts:200,ph:Math.PI}]
  :[{img:'@gold',name:'the golden bullseye',r:285,hc:78,s:20,a0:0,amp:24,per:9,bob:0,pts:150}];
function tgLoadImg(n){ return new Promise(res=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=()=>res(null); const p='parks/tsmash/'+n+'.webp'; im.src=(window.__PARKS_BASE||'')+p+(window.__AV?window.__AV(p):''); }); }
function tgBadge(g,cx,cy,R,txt,fill){ g.save(); g.beginPath(); for(let k=0;k<20;k++){ const a=-Math.PI/2+k*Math.PI/10, rr=k%2?R*0.72:R; g.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a)); } g.closePath();
  g.fillStyle=fill||'#ffd400'; g.fill(); g.lineWidth=R*0.12; g.strokeStyle='#111'; g.stroke(); g.fillStyle='#111'; g.textAlign='center'; g.textBaseline='middle';
  g.font='900 '+Math.round(R*(txt.length>2?0.62:0.8))+'px Impact,Arial Black,sans-serif'; g.fillText(txt,cx,cy+R*0.04); g.restore(); }
function tgBullseye(pts,gold){ const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'), C=256;
  const sets={10:['#d81e1e','#ffffff'],25:['#1556c9','#ffffff'],50:['#111111','#ffffff'],100:['#f2b800','#111111'],150:['#f2c200','#7a4b00']}, [a,b]=sets[pts]||sets[10];
  g.beginPath(); g.arc(C,C,250,0,7); g.fillStyle='#6b4a26'; g.fill();   /* wooden rim */
  for(let k=0;k<6;k++){ g.beginPath(); g.arc(C,C,236-k*38,0,7); g.fillStyle=k%2?b:a; g.fill(); }
  if(gold){ const gr=g.createRadialGradient(C-60,C-60,10,C,C,240); gr.addColorStop(0,'rgba(255,255,255,0.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.beginPath(); g.arc(C,C,236,0,7); g.fillStyle=gr; g.fill(); }
  g.beginPath(); g.arc(C,C,58,0,7); g.fillStyle=pts>=100?'#d81e1e':'#ffd400'; g.fill(); g.lineWidth=6; g.strokeStyle='#111'; g.stroke();
  g.fillStyle=pts>=100?'#fff':'#111'; g.textAlign='center'; g.textBaseline='middle'; g.font='900 '+(String(pts).length>2?62:78)+'px Impact,Arial Black,sans-serif'; g.fillText(String(pts),C,C+3); return c; }
function tgSpecial(kind){ const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d');
  if(kind==='@67'){ /* a neon arcade sign: "6-7" worth 67 */ g.fillStyle='#6b4a26'; g.beginPath(); g.roundRect(14,70,484,372,40); g.fill(); g.fillStyle='#14082c'; g.beginPath(); g.roundRect(32,88,448,336,30); g.fill();
    g.textAlign='center'; g.textBaseline='middle'; g.font='900 250px Impact,Arial Black,sans-serif'; g.shadowColor='#ff2bd6'; g.shadowBlur=30; g.lineWidth=14; g.strokeStyle='#ff2bd6'; g.strokeText('6-7',256,250); g.shadowColor='#2bf0ff'; g.fillStyle='#e9fdff'; g.fillText('6-7',256,250);
    g.shadowBlur=0; g.font='900 54px Impact,Arial Black,sans-serif'; g.fillStyle='#ffd400'; g.fillText('67 POINTS',256,385); return c; }
  if(kind==='@box'){ /* the mystery box: points are a surprise */ g.fillStyle='#6b4a26'; g.fillRect(40,40,432,432); const gr=g.createLinearGradient(0,56,0,456); gr.addColorStop(0,'#ffcf1a'); gr.addColorStop(1,'#ff8a00'); g.fillStyle=gr; g.fillRect(56,56,400,400);
    g.lineWidth=10; g.strokeStyle='#7a3b00'; g.strokeRect(56,56,400,400); g.fillStyle='#7a3b00'; for(const [x,y] of [[80,80],[432,80],[80,432],[432,432]]){ g.beginPath(); g.arc(x,y,12,0,7); g.fill(); }
    g.textAlign='center'; g.textBaseline='middle'; g.font='900 330px Impact,Arial Black,sans-serif'; g.lineWidth=16; g.strokeStyle='#5a2a00'; g.strokeText('?',256,270); g.fillStyle='#fff'; g.fillText('?',256,270); return c; }
  if(kind==='@gold') return tgBullseye(150,true);
  return null; }
function tgCanvas(im,pts,kids,special){ let c;
  if(special) c=tgSpecial(special); else if(!kids) c=tgBullseye(pts); else { c=document.createElement('canvas'); c.width=im.width; c.height=im.height; c.getContext('2d').drawImage(im,0,0); }
  if(kids && special!=='@67' && special!=='@box'){ const g=c.getContext('2d'), R=Math.round(Math.min(c.width,c.height)*0.16); tgBadge(g,c.width-R-6,c.height-R-6,R,String(pts),pts>=150?'#2bf0ff':null); }
  let A=null; try{ A=c.getContext('2d').getImageData(0,0,c.width,c.height).data; }catch(e){} return {c,A}; }
/* DW 12-21: kids targets taller (too many balls sailed over them): standing targets grow by TG_HM, width capped so neighbours don't overlap */
const TG_HM=PARK.tgKids?(window.__tgHM||1.35):1, TG_WCAP=PARK.tgKids?(window.__tgWC||50):999;
function tgSize(t){ const asp=t.cw/t.ch; t.w=asp>=1?t.s:t.s*asp; t.h=asp>=1?t.s/asp:t.s; if(!t.mv && TG_HM!==1){ const k=Math.min(TG_HM, Math.max(1,TG_WCAP/t.w)); t.w*=k; t.h*=TG_HM; } }
function tgMake(o){ const t=Object.assign({hit:false, hitAt:0, gone:false},o); tgSize(t);
  const tex=new THREE.CanvasTexture(t.cv); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=8;
  const mat=new THREE.MeshBasicMaterial({map:tex, transparent:true, alphaTest:0.35, side:THREE.DoubleSide, fog:false}); if(t.cv2){ t.texA=tex; t.texB=new THREE.CanvasTexture(t.cv2); t.texB.colorSpace=THREE.SRGBColorSpace; t.texB.anisotropy=8; }
  const grp=new THREE.Group(), piv=new THREE.Group(), board=new THREE.Mesh(new THREE.PlaneGeometry(t.w,t.h),mat); board.position.y=t.h/2; piv.add(board); t.board=board; grp.add(piv);
  if(!t.mv){ const pm=new THREE.MeshLambertMaterial({color:0x5a3d1e}); for(const s of [-1,1]){ const ph=t.lift+t.h*0.45, p=new THREE.Mesh(new THREE.BoxGeometry(0.8,ph,0.8),pm); p.position.set(s*t.w*0.22,ph/2,-0.9); grp.add(p); } }
  piv.position.y=t.lift; t.grp=grp; t.piv=piv; t.mat=mat; scene.add(grp); tgPlace(t,performance.now()); return t; }
function tgPos(t,T){ if(!t.mv) return {a:t.a, b:t.lift}; const s=T/1000*2*Math.PI/t.per+(t.ph||0); return {a:t.a0+t.amp*Math.sin(s), b:t.hc-t.h/2+t.bob*Math.sin(s*2.3)}; }
function tgDir(t,T){ return t.flip && Math.cos(T/1000*2*Math.PI/t.per+(t.ph||0))<0 ? -1 : 1; }   /* the plane faces the way it flies */
function tgPlace(t,T){ const p=tgPos(t,T), ar=p.a*Math.PI/180, x=t.r*Math.sin(ar), y=t.r*Math.cos(ar); t.grp.position.copy(W(x,y,0)); t.grp.lookAt(W(0,0,0)); if(t.mv) t.piv.position.y=p.b; if(t.flip && t.mat && t.texB){ const m=tgDir(t,T)<0?t.texB:t.texA; if(t.mat.map!==m){ t.mat.map=m; t.mat.needsUpdate=true; } } t.x=x; t.y=y; t.b=p.b; }
async function tgWave(i,list,kids){ const [a,tier]=TG_SLOTS[i], T=TG_TIER[tier]; let im=null, sp=null, name='the '+T.pts+' point target', key='bull';
  if(kids && list){ const [k,nm]=list[i]; name=nm; key=k; if(k[0]==='@') sp=k; else im=await tgLoadImg(k); }
  const pts=sp==='@67'?67:T.pts, cv=tgCanvas(im,pts,kids && (im||sp),sp); return {pts,name,key,cv:cv.c,A:cv.A,cw:cv.c.width,ch:cv.c.height}; }
async function tgBuild(){ const kids=TG.kids, add=[];
  for(let i=0;i<TG_SLOTS.length;i++){ const [a,tier]=TG_SLOTS[i], T=TG_TIER[tier], w0=await tgWave(i,TG_KIDS,kids), waves=[w0]; if(kids) waves.push(await tgWave(i,TG_KIDS2,kids));
    add.push(Object.assign({a,tier,r:T.r,s:T.s,lift:T.lift,waves,wave:0},w0)); }
  for(const m of TG_MOVERS){ let im=null; const sp=m.img[0]==='@'?m.img:null; if(!sp) im=await tgLoadImg(m.img); const cv=tgCanvas(im,m.pts,kids,sp); let ex={}; if(m.flip && im){ const mc=document.createElement('canvas'); mc.width=im.width; mc.height=im.height; const g=mc.getContext('2d'); g.translate(im.width,0); g.scale(-1,1); g.drawImage(im,0,0); const c2=tgCanvas(mc,m.pts,kids,null); ex={cv2:c2.c, A2:c2.A}; } add.push(Object.assign({mv:true,key:m.img,cv:cv.c,A:cv.A,cw:cv.c.width,ch:cv.c.height,lift:0},ex,m)); }
  TG.list=add.map(tgMake); tgHud(); }
/* kids: after a clear the next set of characters rises */
function tgSetWave(t,k){ const w=t.waves&&t.waves[k%t.waves.length]; if(!w || t.wave===k%t.waves.length) return; t.wave=k%t.waves.length; Object.assign(t,w); tgSize(t);
  const b=t.board; b.geometry.dispose(); b.geometry=new THREE.PlaneGeometry(t.w,t.h); b.position.y=t.h/2; t.mat.map.image=t.cv; t.mat.map.needsUpdate=true; }
/* the first target the ball meets on its way out (its board, not the see-through parts of a cut-out); moving ones where they are at that moment */
function tgFind(S,T0){ for(let i=1;i<S.length;i++){ const A=S[i-1], B=S[i]; if(Math.hypot(B.x,B.y)<240) continue;
    for(const t of TG.list){ if(t.hit) continue; const p=tgPos(t,T0+B.t*1000), ar=p.a*Math.PI/180, nx=Math.sin(ar), ny=Math.cos(ar), cx=t.r*nx, cy=t.r*ny;
      const dA=(A.x-cx)*nx+(A.y-cy)*ny, dB=(B.x-cx)*nx+(B.y-cy)*ny; if(!(dA<0 && dB>=0)) continue; const f=-dA/(dB-dA), P={x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, t:A.t+(B.t-A.t)*f};
      const u=(P.x-cx)*ny-(P.y-cy)*nx, v=P.h-p.b; if(Math.abs(u)>t.w/2+0.2 || v<-0.2 || v>t.h+0.2) continue;
      const AA=(t.A2 && tgDir(t,T0+B.t*1000)<0)?t.A2:t.A; if(AA){ const px=Math.max(0,Math.min(t.cw-1,Math.round((u/t.w+0.5)*t.cw))), py=Math.max(0,Math.min(t.ch-1,Math.round((1-v/t.h)*t.ch))); let ok=false; for(let dy=-6;dy<=6&&!ok;dy+=3) for(let dx=-6;dx<=6&&!ok;dx+=3){ const qx=Math.max(0,Math.min(t.cw-1,px+dx)), qy=Math.max(0,Math.min(t.ch-1,py+dy)); if(AA[(qy*t.cw+qx)*4+3]>90) ok=true; } if(!ok) continue; }
      return {t,i,P,dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]}; } }
  return null; }
function tgStop(fl){ fl.tg=null; if(!fl || fl.foul || !fl.hr || !fl.samples || fl.samples.length<3 || !TG.list.length) return; const T0=fl.start||performance.now(), g=tgFind(fl.samples,T0); if(!g) return; tgWatch();
  const t=g.t; t.hit=true; t.hitAt=T0+g.P.t*1000; t.hitP=g.P; let pts=t.pts, what=t.name;
  if(t.key==='@box'){ const bag=[10,25,25,50,50,75,100,150,250]; pts=bag[Math.floor(Math.random()*bag.length)]; t.boxPts=pts; }
  const statics=TG.list.filter(q=>!q.mv), clear=!t.mv && statics.every(q=>q.hit); if(clear){ pts+=100; TG.resetAt=t.hitAt+3200; }
  fl.tg={pts, base:clear?pts-100:pts, what, key:t.key, clear, mv:!!t.mv, t:g.P.t}; t.ptsShown=pts;
  const S=fl.samples, [dx,dy,dh,dt]=g.dir, dl=Math.hypot(dx,dy)||1, keep=S.slice(0,g.i).concat([Object.assign({},S[g.i],g.P)]);   /* it stops on the board and drops */
  let x=g.P.x, y=g.P.y, h=g.P.h, tt=g.P.t, vz=Math.min(0,dh/Math.max(0.01,dt))*0.2; const vx=-dx/dl*5/0.6, vy=-dy/dl*5/0.6;
  for(let k=0;k<300;k++){ const st=0.04; tt+=st; vz-=32.2*st; const sl=k*st<0.6?1:0; x+=vx*st*sl; y+=vy*st*sl; h+=vz*st; if(h<=0){ h=0; keep.push({x,y,h,t:tt}); break; } keep.push({x,y,h,t:tt}); }
  fl.samples=keep; fl.chStop=what; (fl.impacts=fl.impacts||[]).push({t:g.P.t, kind:t.mv?'metal':'wood', v:40}); fl.impacts=fl.impacts.filter(m=>m.t<=g.P.t+0.01||m.kind===(t.mv?'metal':'wood')); fl.impacts.sort((a,b)=>a.t-b.t);
  const L=fl.samples[fl.samples.length-1]; if(fl.landed) fl.landed=Object.assign({},fl.landed,{t:L.t}); fl.hop2=null; }
/* confetti (kids) or wood chips (grown-ups) where the ball hit */
function tgBurst(P,kids){ const n=kids?140:60, pos=new Float32Array(n*3), col=new Float32Array(n*3), vel=[]; const pal=kids?[[1,0.2,0.6],[0.2,0.9,1],[1,0.85,0.1],[0.4,1,0.3],[1,0.45,0.1],[0.7,0.4,1]]:[[0.55,0.38,0.2],[0.8,0.65,0.4],[1,1,1],[0.85,0.15,0.15]];
  const o=W(P.x,P.y,P.h); for(let k=0;k<n;k++){ pos[k*3]=o.x; pos[k*3+1]=o.y; pos[k*3+2]=o.z; const c=pal[k%pal.length]; col[k*3]=c[0]; col[k*3+1]=c[1]; col[k*3+2]=c[2];
    const th=Math.random()*Math.PI*2, ph=Math.random()*Math.PI*0.8, sp=(kids?18:12)*(0.4+Math.random()); vel.push([Math.cos(th)*Math.sin(ph)*sp, Math.cos(ph)*sp+6, Math.sin(th)*Math.sin(ph)*sp]); }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:kids?1.6:1.1, vertexColors:true, transparent:true, opacity:1, fog:false})); scene.add(pts); TG.fx.push({pts,vel,t0:performance.now()}); }
function tgPop(t){ try{ const d=document.createElement('div'), kids=TG.kids; d.className='tgPop'; const nm=t.name.replace(/^the /,'').toUpperCase();
    d.innerHTML='<b>+'+t.ptsShown+'</b><span>'+(t.key==='@box'?'MYSTERY BOX!':nm+'!')+'</span>'+(TG.list.filter(q=>!q.mv).every(q=>q.hit)?'<i>ALL TARGETS DOWN! +100</i>':'');
    window.document.body.appendChild(d); setTimeout(()=>d.remove(),2600); }catch(e){} }
function tgHud(){ try{ if(!PARK.tgt || !TG.list.length){ const o=window.document.getElementById('tgHud'); if(o) o.remove(); return; }   /* fix 2026-12-21: never on other fields (a derby's new-hitter reset called this everywhere: '0 of 0' bar) */ if(!window.document.getElementById('tgStyle')){ const s=document.createElement('style'); s.id='tgStyle'; s.textContent=
  '.tgPop{position:fixed;left:50%;top:26%;transform:translate(-50%,-50%);z-index:9000;pointer-events:none;text-align:center;font-family:Impact,"Arial Black",sans-serif;animation:tgPop 2.6s ease-out forwards;text-shadow:0 4px 0 #000,0 0 24px rgba(0,0,0,.6)}'+
  '.tgPop b{display:block;font-size:110px;line-height:1;color:#ffd400;-webkit-text-stroke:4px #111}.tgPop span{display:block;font-size:44px;color:#fff;-webkit-text-stroke:2px #111;letter-spacing:1px}.tgPop i{display:block;font-style:normal;font-size:40px;color:#2bf0ff;-webkit-text-stroke:2px #111;margin-top:6px}'+
  '@keyframes tgPop{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}22%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-80%) scale(1)}}'+
  '#tgHud{position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:8000;pointer-events:none;background:rgba(10,14,22,.85);border:2px solid #ffd400;border-radius:12px;padding:1px 12px;font:800 13px Inter,system-ui,sans-serif;color:#fff;white-space:nowrap}#tgHud em{font-style:normal;color:#ffd400}';
  window.document.head.appendChild(s); }
  let h=window.document.getElementById('tgHud'); if(!h){ h=document.createElement('div'); h.id='tgHud'; window.document.body.appendChild(h); }
  const st=TG.list.filter(q=>!q.mv), up=st.filter(q=>!q.hit).length; h.innerHTML='🎯 '+(TG.kids?'TARGET SMASH (KIDS)':'TARGET SMASH')+' · <em>'+up+'</em> of '+st.length+' targets standing'; }catch(e){} }
function tgRaise(all){ for(const t of TG.list){ if(!all && !t.gone) continue; t.hit=false; t.gone=false; t.hitAt=0; t.fell=false; t.popped=false; t.grp.visible=true; t.piv.rotation.set(0,0,0); t.mat.opacity=1; t.grp.position.y=0; t.riseAt=performance.now(); if(!t.mv) t.piv.position.y=t.lift; } TG.dirty=true; tgHud(); }
window.__tgReset=()=>{ try{ if(!PARK.tgt) return; TG.resetAt=0; TG.waveN=0; for(const t of TG.list) if(!t.mv) tgSetWave(t,0); tgRaise(true); for(const t of TG.list) t.riseAt=0; }catch(e){} };
window.__tgOn=!!PARK.tgt; window.__TG=TG; window.__tgFind=(S)=>tgFind(S,performance.now());   /* tests */
window.__tgLeft=()=>TG.list.filter(q=>!q.mv && !q.hit).length;
function tgPending(){ return TG.dirty || TG.resetAt || TG.fx.length || TG.list.some(t=>t.riseAt || (t.hit && !t.gone)); }
function tgWatch(){ if(TG.watch) return; TG.watch=setInterval(()=>{ try{ const now=performance.now(); if(!tgPending()){ clearInterval(TG.watch); TG.watch=null; return; } if(now-(TG.lastF||0)>250) tgFrame(now); }catch(e){ clearInterval(TG.watch); TG.watch=null; } },120); }   /* tsmash 2026-12-19: the 3D loop stops once the batter view is back, so finish the fall, new set and batter-view redraw here */
function tgFrame(now){ let busy=false; TG.lastF=now;
  for(const t of TG.list){ if(t.gone) continue; if(t.mv && (!t.hit || now<t.hitAt)) tgPlace(t,now);
    if(t.riseAt){ const u=Math.min(1,(now-t.riseAt)/700); t.grp.position.y=-(1-u)*(t.lift+t.h+4); if(u>=1) t.riseAt=0; busy=true; }
    if(!t.hit || now<t.hitAt) continue; busy=true; const e=(now-t.hitAt)/1000;
    if(!t.popped){ t.popped=true; tgPop(t); tgBurst(t.hitP,TG.kids); tgHud(); }
    if(t.mv){ /* knocked out of the sky: spins and drops */ const y0=t.b; t.piv.position.y=Math.max(-t.h, y0-16*e*e); t.piv.rotation.z=e*7; t.piv.rotation.x=-Math.min(1.4,e*2);
      if(t.piv.position.y<=-t.h+0.01 || e>3.5){ t.gone=true; t.grp.visible=false; TG.dirty=true; } continue; }
    if(e<0.5) t.piv.rotation.x=-(Math.PI/2)*Math.min(1,(e/0.5)*(e/0.5));
    else { t.piv.rotation.x=-Math.PI/2; if(e>0.9){ const u=Math.min(1,(e-0.9)/1.0); t.grp.position.y=-u*(t.lift+6); t.mat.opacity=1-u; if(u>=1){ t.gone=true; t.grp.visible=false; TG.dirty=true; } } } }
  for(let k=TG.fx.length-1;k>=0;k--){ const f=TG.fx[k], e=(now-f.t0)/1000, P=f.pts.geometry.attributes.position, dtf=1/60; busy=true;
    for(let j=0;j<f.vel.length;j++){ const v=f.vel[j]; v[1]-=20*dtf; P.array[j*3]+=v[0]*dtf; P.array[j*3+1]=Math.max(0.2,P.array[j*3+1]+v[1]*dtf); P.array[j*3+2]+=v[2]*dtf; } P.needsUpdate=true; f.pts.material.opacity=Math.max(0,1-e/2.6);
    if(e>2.6){ scene.remove(f.pts); f.pts.geometry.dispose(); f.pts.material.dispose(); TG.fx.splice(k,1); } }
  if(TG.resetAt && now>=TG.resetAt){ TG.resetAt=0; TG.waveN=(TG.waveN|0)+1; for(const t of TG.list) if(!t.mv) tgSetWave(t,TG.waveN); tgRaise(false); busy=true; try{ liveCall('@Q:Here comes a new set of targets!'); }catch(e){} }
  if(TG.dirty && !busy && !flight && !TG.resetAt){ TG.dirty=false; TG.refreshN=(TG.refreshN|0)+1; try{ if(window.__bgRefresh) for(const ms of [50,1500,4000]) setTimeout(()=>{ if(!flight) window.__bgRefresh(); },ms); }catch(e){} } }   /* the batter's picture of the park is redrawn without the fallen targets */
/* ==== swe 2026-12-20 (DW "Make this field artificial turf infield, grass outfield. 300-305-310-305-300. Classic M ball. Softball World, Euless TX. Lets make it real 3d"):
   built from DW's aerial picture and his four broadcast pictures. Artificial turf inside the diamond (wide light/dark stripes, a dark green turf collar around
   the sandy dirt), turf foul ground, real grass in the outfield. 9 ft dark green fence (DW 12-20) with the yellow top, a tall black net on poles behind it, live oaks
   behind left and center, the big grey warehouse with its canopy tower behind right, light poles. DW: a real working scoreboard (the red Visitor/Home board
   over the green sign, like his picture) with the batter's picture on the lower left screen and the "SW48 on YouTube" banner lower right. Daytime. ==== */
const SWE={ net:{off:13, h:34}, brd:{a:-13, off:6, W:48, H:44.4, h0:12}, poles:[-27,-4.5,21,39] };
SWE.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
function sweNetTex(){ const c=rCanvas(256,256), g=c.getContext('2d'); g.clearRect(0,0,256,256); g.strokeStyle='rgba(14,16,18,0.95)'; g.lineWidth=2.2;
  for(let k=0;k<=256;k+=32){ g.beginPath(); g.moveTo(k,0); g.lineTo(k,256); g.stroke(); g.beginPath(); g.moveTo(0,k); g.lineTo(256,k); g.stroke(); }
  const t=rTex(c,{srgb:true}); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
/* the tall black net on steel poles, a little behind the fence, pole to pole */
function sweNet(){ const N=SWE.net, L=ctArc(-46,46,N.off), t=sweNetTex(); t.repeat.set(L/8,N.h/8);
  const m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0.55,depthWrite:false,side:THREE.DoubleSide}); const mesh=ctCurved(-46,46,N.off,0,N.h,m,90); mesh.renderOrder=1;
  const steel=new THREE.MeshLambertMaterial({color:0x2c3034,emissive:0x0a0b0c}), P=[];
  for(let a=-46;a<=46.01;a+=46/5){ const [x,y]=f65P(a,SWE.R(a)+N.off), p=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.6,N.h+1,8),steel); p.position.copy(W(x,y,(N.h+1)/2)); scene.add(p); f65Ob(x,y,0,N.h+1,1.2,1.2,'metal','a net pole',{cyl:true}); P.push(W(x,y,N.h)); }
  const Q=[]; for(let i=1;i<P.length;i++) Q.push(P[i-1],P[i]);   /* the cable along the top */
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(Q),new THREE.LineBasicMaterial({color:0x1a1c1e}))); }
/* a light pole: a tall steel pole with a bank of lamps on top, turned toward the field (lights off in the daytime) */
function sweLightPole(a,off,H,glowTex){ const lit=!PARK.day; const [x,y]=f65P(a,SWE.R(a)+off), steel=new THREE.MeshLambertMaterial({color:0x8e959c,emissive:0x15171a});
  const p=new THREE.Mesh(new THREE.CylinderGeometry(0.9,1.5,H,10),steel); p.position.copy(W(x,y,H/2)); scene.add(p); f65Ob(x,y,0,H,2.4,2.4,'metal','a light pole',{cyl:true});
  const c=rCanvas(256,160), g=c.getContext('2d'); g.fillStyle='#3a3f45'; g.fillRect(0,0,256,160);
  for(let j=0;j<3;j++) for(let i=0;i<5;i++){ const cx=28+i*50, cy=28+j*52, gr=g.createRadialGradient(cx,cy,0,cx,cy,22); gr.addColorStop(0,lit?'#ffffff':'#e9eef2'); gr.addColorStop(0.7,lit?'#fff6d8':'#b7c0c8'); gr.addColorStop(1,lit?'#8a8270':'#4a5056'); g.fillStyle=gr; g.beginPath(); g.arc(cx,cy,21,0,Math.PI*2); g.fill(); }
  const bank=new THREE.Mesh(new THREE.BoxGeometry(16,10,2),[steel,steel,steel,steel,lit?new THREE.MeshBasicMaterial({map:rTex(c,{rep:false}),fog:false}):new THREE.MeshLambertMaterial({map:rTex(c,{rep:false}),emissive:0x202428}),steel]); bank.position.copy(W(x,y,H+3)); bank.lookAt(W(0,60,H-30)); scene.add(bank);
  lampAdd(x,y,H-2,H+8,16,3,'a light pole');
  if(lit && glowTex){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xfff2d6,transparent:true,opacity:0.8,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})); sp.scale.set(70,48,1); sp.position.copy(W(x,y,H+3)); scene.add(sp); LAMPS[LAMPS.length-1].glow=sp; }
  f65Ob(x,y,H-2,H+8,16,3,'metal','a light pole'); }
/* the big grey warehouse behind right field, tilt-up concrete panels, and its open canopy tower */
function sweWarehouse(){ const c=rCanvas(1024,256), g=c.getContext('2d'), r=mulberry(817); g.fillStyle='#a9aba7'; g.fillRect(0,0,1024,256);
  for(let x=0;x<1024;x+=64){ const v=(r()-0.5)*16; g.fillStyle=`rgb(${168+v|0},${170+v|0},${166+v|0})`; g.fillRect(x,0,64,256); g.fillStyle='rgba(60,62,60,.55)'; g.fillRect(x,0,2,256); }
  g.fillStyle='rgba(70,72,70,.35)'; g.fillRect(0,0,1024,10); g.fillStyle='rgba(0,0,0,.10)'; g.fillRect(0,214,1024,42);
  for(let k=0;k<6;k++){ const x=90+k*160; g.fillStyle='#5d6266'; g.fillRect(x,150,70,106); g.fillStyle='rgba(255,255,255,.08)'; for(let y=152;y<256;y+=9) g.fillRect(x,y,70,2); }   // dock doors
  const t=rTex(c,{rep:false}), face=new THREE.MeshLambertMaterial({map:t}), side=new THREE.MeshLambertMaterial({color:0x9c9e9a}), top=new THREE.MeshLambertMaterial({color:0x77797a});
  const blk=(a,off,w,d,h,tex)=>{ const [x,y]=f65P(a,SWE.R(a)+off), m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[side,side,top,top,tex||face,side]); m.position.copy(W(x,y,h/2)); m.lookAt(W(0,0,h/2)); scene.add(m); f65Ob(x,y,0,h,w,d,'concrete','the warehouse'); return [x,y]; };
  blk(18,98,150,120,42); blk(29,98,150,120,42); blk(40,98,150,120,42); blk(53,100,150,120,40);   /* DW 2026-12-20: closer behind right center, shows more and long homers can hit it (concrete thud) */
  // the canopy: four square columns and a flat roof, standing up over the middle of the building
  { const a=29, R=SWE.R(a)+95, mt=new THREE.MeshLambertMaterial({color:0x9a9c98}), dk=new THREE.MeshLambertMaterial({color:0x6f7270});
    const [x,y]=f65P(a,R); const th=Math.atan2(x,y); const ux=Math.cos(th), uy=-Math.sin(th);
    for(const s of [-1,1]) for(const q of [-1,1]){ const px=x+ux*s*14+Math.sin(th)*q*10, py=y+uy*s*14+Math.cos(th)*q*10, m=new THREE.Mesh(new THREE.BoxGeometry(4,58,4),mt); m.position.copy(W(px,py,29)); scene.add(m); }
    const roof=new THREE.Mesh(new THREE.BoxGeometry(46,3,36),dk); roof.position.copy(W(x,y,59.5)); roof.rotation.y=th; scene.add(roof);
    const core=new THREE.Mesh(new THREE.BoxGeometry(22,48,18),new THREE.MeshLambertMaterial({color:0x7c7f7c})); core.position.copy(W(x-ux*20,y-uy*20,24)); core.rotation.y=th; scene.add(core);
    const r2=new THREE.Mesh(new THREE.BoxGeometry(30,2.4,24),dk); const [x2,y2]=f65P(52,SWE.R(52)+100); r2.position.copy(W(x2,y2,52)); scene.add(r2);
    for(const s of [-1,1]){ const m=new THREE.Mesh(new THREE.BoxGeometry(3,52,3),mt); m.position.copy(W(x2+s*11,y2,26)); scene.add(m); } } }
/* ---- the scoreboard: the red Visitor/Home board, the green park sign, the batter's picture on the lower left screen, SW48 on YouTube lower right ---- */
function sweLed(g,txt,x,y,h,al,col){ g.save(); g.font=`bold ${h}px "DS-Digital","Courier New",monospace`; g.textAlign=al||'center'; g.textBaseline='middle'; g.shadowColor=col||'#ffa21a'; g.shadowBlur=h*0.22; g.fillStyle=col||'#ffb22e'; g.fillText(txt,x,y); g.shadowBlur=0; g.globalAlpha=0.35; g.fillStyle='#fff2c8'; g.fillText(txt,x,y); g.restore(); }
function sweCell(g,x,y,w,h,p){ g.fillStyle='#120c0c'; g.fillRect(x,y,w,h); g.strokeStyle='#4a1a1a'; g.lineWidth=p*0.15; g.strokeRect(x,y,w,h); }
function sweBoardDraw(){ const B=SWE.board; if(!B) return; const g=B.g, Wc=B.c.width, Hc=B.c.height, p=B.p, d=window.__LBD||null;
  let PW=window; try{ if(!PW.__DB && window.parent && window.parent.__DB) PW=window.parent; }catch(e){}
  { const k=JSON.stringify(d)+'|'+(document.fonts?document.fonts.status+document.fonts.size:''); if(k===B.key0) return; B.key0=k; }   /* smooth 2026-12-20: only when the score changed (Softball World ball flights hitched every half second) */
  g.clearRect(0,0,Wc,Hc);
  /* top: the red board (12 ft) */
  const rH=12*p; g.save(); g.translate(0,10*p);   /* DW 2026-12-20: the Euless sign goes on top, the score board under it */
  g.fillStyle='#b3242b'; g.fillRect(0,0,Wc,rH); g.strokeStyle='#e8e2dc'; g.lineWidth=p*0.25; g.strokeRect(p*0.2,p*0.2,Wc-p*0.4,rH-p*0.4);
  for(const fx of [0.315,0.685]){ g.fillStyle='#7d1519'; g.fillRect(Wc*fx-p*0.2,p*0.3,p*0.4,rH-p*0.6); }
  const lab=(t,x,y,sz,al,mw)=>{ ctFit(g,t,x,y,mw||Wc*0.27,sz,'bold','#f4f0ea',al||'center'); };
  const ls=(d&&d.ls)||[], dby=d&&d.dby, inn=Math.max(1,...ls.map(t=>{ const a=(t&&t.inn)||[]; let n=0; a.forEach((v,i)=>{ if(v!=null && v!=='') n=i+1; }); return n; })), tm=i=>String((ls[i]&&ls[i].name)||(i?'HOME':'VISITOR')).toUpperCase();
  const dg=(v,cx,cy,w,h)=>{ sweCell(g,cx-w/2,cy-h/2,w,h,p); if(v!=null && v!=='') sweLed(g,String(v),cx,cy+h*0.04,h*0.86); };
  /* DW 2026-12-20 "differentiate the score": the runs are bigger, framed in gold, in bright white-yellow; inning, outs and count stay small and amber */
  const sc=(v,cx,cy,w,h)=>{ g.fillStyle='#f5c518'; g.fillRect(cx-w/2-p*0.45,cy-h/2-p*0.45,w+p*0.9,h+p*0.9); g.fillStyle='#0a0606'; g.fillRect(cx-w/2,cy-h/2,w,h); sweLed(g,String(v),cx,cy+h*0.04,h*0.9,null,'#fff6cf'); };
  if(dby){ lab('HOME RUN DERBY',Wc*0.158,p*2.2,p*2); { const nm=String(dby.n||'').toUpperCase(); ctFit(g,nm,Wc*0.158,p*5.2,Wc*0.28,p*2.6,'bold','#ffd9a0'); }
    lab(dby.L==='PTS'?'POINTS':'HOME RUNS',Wc*0.158,p*8,p*1.7); dg(dby.pts|0,Wc*0.158,p*10,p*6,p*3.2);
    lab(dby.lab||'PITCHES LEFT',Wc*0.5,p*2.2,p*2); dg(dby.over?'':(dby.tot?dby.left|0:dby.left),Wc*0.5,p*6.6,p*9,p*6.4);
    lab('HOME RUNS',Wc*0.842,p*2.2,p*2); dg(dby.hr|0,Wc*0.842,p*6.6,p*7,p*6.4); }
  else { const tl=(t,x)=>ctFit(g,t,x,p*2.3,Wc*0.19,p*2.4,'bold','#f4f0ea'); tl(tm(0),Wc*0.105); tl(tm(1),Wc*0.895);
    sc((ls[0]&&ls[0].r)|0,Wc*0.105,p*7.6,p*6.8,p*6.4); lab('INN',Wc*0.258,p*5.2,p*1.5,null,Wc*0.09); dg(inn,Wc*0.258,p*8.4,p*3.2,p*4.2);
    sc((ls[1]&&ls[1].r)|0,Wc*0.895,p*7.6,p*6.8,p*6.4); lab('OUTS',Wc*0.742,p*5.2,p*1.5,null,Wc*0.09); dg(d?d.o|0:0,Wc*0.742,p*8.4,p*3.2,p*4.2);
    lab('BALL',Wc*0.415,p*5.2,p*1.5,null,Wc*0.13); lab('STRIKE',Wc*0.585,p*5.2,p*1.5,null,Wc*0.13); dg(d?d.b|0:0,Wc*0.415,p*8.4,p*3.2,p*4.2); dg(d?d.s|0:0,Wc*0.585,p*8.4,p*3.2,p*4.2);
    g.fillStyle='#ffb22e'; for(const yy of [p*7.5,p*9.3]){ g.beginPath(); g.arc(Wc*0.5,yy,p*0.35,0,Math.PI*2); g.fill(); } }
  /* middle: the green park sign (9 ft) */
  g.restore();
  const sY=0, sH=9*p; g.fillStyle='#1d6a3a'; g.fillRect(0,sY,Wc,sH); g.strokeStyle='#e8e2dc'; g.lineWidth=p*0.3; g.strokeRect(p*0.2,sY+p*0.2,Wc-p*0.4,sH-p*0.4);
  { const gr=g.createRadialGradient(Wc/2,sY+sH*0.55,0,Wc/2,sY+sH*0.55,Wc*0.5); gr.addColorStop(0,'rgba(240,214,90,.55)'); gr.addColorStop(1,'rgba(240,214,90,0)'); g.fillStyle=gr; g.fillRect(p*0.4,sY+p*0.4,Wc-p*0.8,sH-p*0.8);
    g.save(); g.beginPath(); g.rect(p*0.4,sY+p*0.4,Wc-p*0.8,sH-p*0.8); g.clip(); g.globalAlpha=0.25; g.strokeStyle='#f4e58a'; g.lineWidth=p*0.35; for(let k=0;k<24;k++){ const an=Math.PI+k*Math.PI/23; g.beginPath(); g.moveTo(Wc/2,sY+sH*0.85); g.lineTo(Wc/2+Math.cos(an)*Wc*0.6,sY+sH*0.85+Math.sin(an)*sH); g.stroke(); } g.restore();
    g.fillStyle='#e9e4d6'; g.beginPath(); g.moveTo(Wc*0.22,sY+sH*0.1); g.lineTo(Wc*0.78,sY+sH*0.1); g.lineTo(Wc*0.74,sY+sH*0.36); g.lineTo(Wc*0.26,sY+sH*0.36); g.closePath(); g.fill();
    ctFit(g,'EULESS, TEXAS',Wc/2,sY+sH*0.235,Wc*0.4,sH*0.18,'bold serif','#1d4a2a');
    g.save(); g.shadowColor='rgba(0,0,0,.55)'; g.shadowBlur=p*0.6; ctFit(g,'SOFTBALL WORLD',Wc/2,sY+sH*0.66,Wc*0.9,sH*0.5,'900','#eeeadf'); g.restore(); }
  /* bottom: the screen (batter's picture) and the SW48 banner (14 ft) */
  const bY=10*p+rH+p*1, bH=Hc-bY, vW=Wc*0.52;
  g.fillStyle='#0b0d10'; g.fillRect(0,bY,vW,bH); g.strokeStyle='#3c4148'; g.lineWidth=p*0.35; g.strokeRect(p*0.18,bY+p*0.18,vW-p*0.36,bH-p*0.36);
  try{ const vc=(typeof VB!=='undefined'&&VB.card)||null; if(vc&&vc.width){ const sw=vc.width*0.70, x0=p*0.45, y0=bY+p*0.45, w=vW-p*0.9, h=bH-p*0.9; g.drawImage(vc,0,0,sw,vc.height,x0,y0,w,h); } else ctFit(g,'DW\u2019S SLOWPITCH 27',vW/2,bY+bH/2,vW*0.8,bH*0.2,'bold','#ffffff'); }catch(e){}
  const xB=vW+p*0.8, wB=Wc-xB; SWE.banUV=[xB/Wc,0,1,1-bY/Hc]; g.fillStyle='#1f5134'; g.fillRect(xB,bY,wB,bH); g.strokeStyle='#e8e2dc'; g.lineWidth=p*0.3; g.strokeRect(xB+p*0.2,bY+p*0.2,wB-p*0.4,bH-p*0.4);
  { const cx=xB+wB/2, ly=bY+bH*0.3, rh=bH*0.3, rw=rh*1.42; g.fillStyle='#ff0000'; g.beginPath(); g.roundRect?g.roundRect(cx-rw/2,ly-rh/2,rw,rh,rh*0.24):g.rect(cx-rw/2,ly-rh/2,rw,rh); g.fill();
    g.fillStyle='#fff'; g.beginPath(); g.moveTo(cx-rh*0.18,ly-rh*0.26); g.lineTo(cx+rh*0.3,ly); g.lineTo(cx-rh*0.18,ly+rh*0.26); g.closePath(); g.fill();
    ctFit(g,'SW48',cx,bY+bH*0.62,wB*0.86,bH*0.27,'900','#ffffff'); ctFit(g,'ON YOUTUBE',cx,bY+bH*0.84,wB*0.86,bH*0.15,'bold','#ffd23f'); }
  B.t.needsUpdate=true; B.n=(B.n|0)+1; }   /* sweovl: the batter screen redraws its copy when this count changes */
function sweBoard(){ const S=SWE.brd, PX=40, c=rCanvas(S.W*PX,S.H*PX), g=c.getContext('2d'), t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const [cx,cy]=f65P(S.a,SWE.R(S.a)+S.off), hc=S.h0+S.H/2, th=Math.atan2(cx,cy), ux=Math.cos(th), uy=-Math.sin(th), nx=Math.sin(th), ny=Math.cos(th);   // u along the face, n away from home
  const face=new THREE.Mesh(new THREE.PlaneGeometry(S.W,S.H),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:0.1})); face.position.copy(W(cx,cy,hc)); face.lookAt(W(cx-nx*10,cy-ny*10,hc)); face.renderOrder=2; scene.add(face);
  const frame=new THREE.MeshLambertMaterial({color:0x26292e}); const back=new THREE.Mesh(new THREE.BoxGeometry(S.W+0.8,S.H+0.8,2),frame); back.position.copy(W(cx+nx*1.15,cy+ny*1.15,hc)); back.lookAt(W(cx-nx*10,cy-ny*10,hc)); scene.add(back);
  const steel=new THREE.MeshLambertMaterial({color:0x4a4f55,emissive:0x0c0d0e});
  for(const s of [-0.34,0.34]){ const px=cx+ux*s*S.W+nx*2.4, py=cy+uy*s*S.W+ny*2.4, m=new THREE.Mesh(new THREE.CylinderGeometry(0.9,1.1,S.h0+S.H,10),steel); m.position.copy(W(px,py,(S.h0+S.H)/2)); scene.add(m); f65Ob(px,py,0,S.h0,2.2,2.2,'metal','the scoreboard pole',{cyl:true}); }
  for(let k=0;k<8;k++){ const s=-0.5+(k+0.5)/8, px=cx+ux*s*S.W+nx, py=cy+uy*s*S.W+ny; f65Ob(px,py,S.h0-0.4,S.h0+S.H+0.4,S.W/8+1.2,3.4,'metal','the scoreboard'); }
  SWE.board={c,g,t,p:PX*S.W/40,face}; window.__sweBoard=SWE.board;
  try{ const vc=rCanvas(1600,720); VB.card=vc; VB.cardTex=null; VB.aspR=vc.width/vc.height; window.__LBcard=vc; drawBoardCard(VB.cardData||null); }catch(e){ console.warn('swe card',e); }   /* the batter card the other parks' video boards show; its picture side goes on the lower left screen */
  sweBoardDraw();
  try{ const u=SWE.banUV||[0.53,0,1,0.3]; chZadd('sw48',face,u[0],u[1],u[2],u[3],null,null); chZadd('sweBoard',face,0,0,1,1,null,()=>c); }catch(e){}   /* DW 2026-12-20: click the SW48 banner = his YouTube channel; click the rest of the board = pop it out full size */
  (window.__every||((f,ms)=>setInterval(f,ms)))(()=>{ try{ if(!document.hidden) sweBoardDraw(); }catch(e){} },500); }
async function sweBuild(){ const r=mulberry(2027), glowTex=PARK.day?null:makeGlow(); await treesReady('grif');
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(PARK.day?0x627d44:0x10160c); }catch(e){}
  { const grass=new THREE.MeshLambertMaterial({map:rTex(aubNoiseCanvas(256,256,'#6a8a48',0.2,7))}); aubGround(-62,62,()=>0.3,()=>1200,0.05,grass,124,30); }   // the grass beyond the fence
  sweNet(); sweBoard(); sweWarehouse();
  for(const [a,off] of [[-27,38],[-4.5,44],[21,34],[39,30]]) sweLightPole(a,off,84,glowTex);
  // live oaks behind left and center (behind the net)
  for(let k=0;k<30;k++){ const a=-50+k*2.3+r()*1.6; if(a>-15 && a<-10.5) continue; const off=24+r()*40+(k%3)*18, [x,y]=f65P(a,SWE.R(Math.max(-45,a))+off); aubTree(x,y,1.25+r()*0.45,500+k); }
  for(let k=0;k<5;k++){ const a=-6+k*2.6+r()*1.4, off=26+r()*30, [x,y]=f65P(a,SWE.R(a)+off); aubTree(x,y,1.2+r()*0.4,600+k); }
  for(let k=0;k<26;k++){ const a=-58+k*4.6+r()*2, off=320+r()*260, [x,y]=f65P(a,SWE.R(Math.max(-45,Math.min(45,a)))+off); aubTree(x,y,1.4+r()*0.6,800+k); }   // the tree line far off
  F65.obs.push(...AUB.obs.splice(0)); }
function sweFlagO(){ const a=11, [x,y]=f65P(a,SWE.R(a)+8); f65Ob(x,y,0,60,1.3,1.3,'metal','a flag pole',{cyl:true}); return {px:x, py:y, poleH:60}; }
/* a ball over the fence: the scoreboard, poles, trees and the warehouse stop it (they are in F65.obs); the net catches it */
/* swenet 2026-12-20 DW: "when you hit a ball into the net at softball world it should make a tennis ball hitting a net soft sound then kind of fall or slightly
   bounce back onto the field. If it hits one of the poles holding up the net it should clang and ricochet back onto the field." Still a home run (decided at the fence).
   Net: soaks up the speed and pushes the ball back at 14-22 ft/s, so hits high in the net drop back over the 9 ft fence onto the track and low ones fall behind it.
   Pole: clang, ~42% back with a sideways kick, so it carries back onto the field. One soft bounce on the ground, then it stops. */
function sweNetBounce(fl,g){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q, S=fl.samples, pole=!!g.ob, A=P(S[Math.max(0,g.i-1)]), B=P(S[g.i]);
  const keep=S.slice(0,g.i).concat([Object.assign({},S[g.i],{x:g.x,y:g.y,h:g.h,t:g.t})]), d=g.dir||[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t], T=Math.max(0.005,d[3]||0.03);
  const vx0=d[0]/T, vy0=d[1]/T, vz0=d[2]/T, sp=Math.max(1,Math.hypot(vx0,vy0)), ux=-vx0/sp, uy=-vy0/sp, side=(Math.random()*2-1)*(pole?0.35:0.08), K=pole?0.42:0.26;
  const vb=pole?sp*K:Math.min(sp*0.5,14+Math.random()*8); let vx=(ux-uy*side)*vb, vy=(uy+ux*side)*vb, vz=pole?Math.max(3,-vz0*0.3+5):5+Math.random()*3, x=g.x, y=g.y, h=g.h, t=g.t, outside=true, hops=0;
  const imp=[{t, kind:pole?'metal':'net', v:40}], WH=(typeof PARK.wallH==='function'?PARK.wallH():9)||9;
  for(let k=0;k<500;k++){ const st=0.03; t+=st; vz-=32.2*st; let nx=x+vx*st, ny=y+vy*st, nh=h+vz*st;
    if(outside){ const a=Math.atan2(nx,ny)*180/Math.PI; if(Math.hypot(nx,ny)<=SWE.R(a)){ if(nh<WH+0.15){ vx*=-0.2; vy*=-0.2; nx=x; ny=y; imp.push({t, kind:'fence', v:12}); } else outside=false; } }
    if(nh<=0){ nh=0; if(hops<1 && vz<-9){ hops++; vz=-vz*0.32; vx*=0.6; vy*=0.6; imp.push({t, kind:'grass', v:Math.abs(vz)}); } else { keep.push({x:nx,y:ny,h:0,t}); break; } }
    x=nx; y=ny; h=nh; keep.push({x,y,h,t}); }
  fl.samples=keep; fl.impacts=(fl.impacts||[]).filter(m=>m.t<=g.t+0.01).concat(imp).sort((a,b)=>a.t-b.t); delete fl.goneT; delete fl.goneIn;
  if(pole) fl.chStop='a net pole'; else fl.netHit=true;
  const L=keep[keep.length-1]; if(fl.landed) fl.landed=Object.assign({},fl.landed,{t:L.t}); fl.hop2=null; }
/* swetree 2026-12-23 (DW: a ball "hit a tree and came back on the field but there is a net in front of all the trees so it should plop down behind the net"):
   the tree tops reach out over the net, so a ball could touch a tree before it got to the net and drop in front of it. Now a tree only counts behind the net:
   a ball lower than the net meets the net first, a ball over the net that hits a tree falls straight down behind the net and never comes back through it. */
function sweBehind(x,y){ return Math.hypot(x,y)>=SWE.R(Math.atan2(x,y)*180/Math.PI)+SWE.net.off+0.6; }
function sweGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q, N=SWE.net;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    if(!noObs && Math.hypot(B.x,B.y)>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if((ob.name!=='a tree' || sweBehind(x,y)) && f65ObHit(ob,x,y,h)) return Object.assign(lerp(f,ob.name),{ob:true,sound:ob.sound,dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]}); } }
    const aA=Math.atan2(A.x,A.y)*180/Math.PI, aB=Math.atan2(B.x,B.y)*180/Math.PI; if(Math.abs(aB)>46) continue;
    const dA=Math.hypot(A.x,A.y)-SWE.R(aA)-N.off, dB=Math.hypot(B.x,B.y)-SWE.R(aB)-N.off;
    if(dA<0 && dB>=0){ const f=-dA/Math.max(1e-6,dB-dA), h=A.h+(B.h-A.h)*f; if(h<=N.h) return lerp(f,'the net'); } }
  return null; }
/* ==== fod 2026-12-21 (DW "Make real 3d hitable stuff out of Field of Dreams just call it Dreams"): the MLB Field of Dreams park in Dyersville, Iowa,
   built in 3D from DW's picture. 335-380-400-380-335 (the real fences), an 8 ft dark green wall, yellow foul poles, and the corn: it starts right behind
   the wall and runs to the horizon. A ball that comes down in the corn disappears into it (a soft rustle). Hittable: the black barn-style batter's eye
   (wood), our video board in left center, the bullpen shelter in left, the old green scoreboard in right center (it works), four light poles, the flag
   pole, the white farmhouse and the red barn past right field, and the trees. Silver bleachers with green seats down both lines (empty, like the picture;
   a foul ball into them is gone). Daytime. ==== */
const FOD={ corn:{off:6, h:11}, board:{a:21, off:11, W:52, H:24, h0:9}, poles:[[-38,22],[-29,32],[28,28],[35,16]] };
FOD.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
FOD.coff=a=>FOD.corn.off+Math.max(0,Math.abs(a)-45.5)*9;   // past the foul poles the corn bends back, behind the bleachers
/* the top of the corn seen from above: dark green leaves, lighter leaf tips, a few yellow tassels, rows */
function fodCornTopTex(){ const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(1989); g.fillStyle='#2c4f1a'; g.fillRect(0,0,512,512);
  for(let y=0;y<512;y+=32){ for(let k=0;k<200;k++){ const x=r()*512, yy=y+8+r()*16, q=r(); g.strokeStyle=q<0.5?'rgba(104,152,58,.85)':q<0.8?'rgba(70,112,40,.9)':q<0.94?'rgba(140,182,80,.8)':'rgba(214,198,120,.85)'; g.lineWidth=1.4+r()*2; const an=-Math.PI/2+(r()-0.5)*2.4, L=6+r()*14;
      g.beginPath(); g.moveTo(x,yy); g.quadraticCurveTo(x+Math.cos(an)*L*0.6,yy+Math.sin(an)*L*0.6-3,x+Math.cos(an)*L,yy+Math.sin(an)*L+2); g.stroke(); }
    g.fillStyle='rgba(12,26,8,.55)'; g.fillRect(0,y,512,5); }   // the rows: leafy tops with dark gaps between
  for(let k=0;k<300;k++){ g.fillStyle=`rgba(220,204,130,${0.35+r()*0.4})`; g.fillRect(r()*512,r()*512,2,2+r()*3); }   // tassels
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
/* the side of the corn: stalks, long arching leaves and tassels on top, see-through between them */
function fodStalkTex(seed,dense){ const c=rCanvas(1024,256), g=c.getContext('2d'), r=mulberry(seed); g.clearRect(0,0,1024,256);
  const n=dense?150:90; for(let k=0;k<n;k++){ const x=r()*1024, top=18+r()*34, sh=0.75+r()*0.35, col=`rgb(${48+r()*40|0},${92+r()*50|0},${30+r()*24|0})`;
    g.strokeStyle=col; g.lineWidth=3+r()*2; g.beginPath(); g.moveTo(x,256); g.lineTo(x+(r()-0.5)*6,top); g.stroke();
    for(let j=0;j<6;j++){ const y=top+30+j*(200-top)/6+r()*10, s=r()<0.5?-1:1, L=(28+r()*34)*sh; g.strokeStyle=`rgb(${56+r()*50|0},${100+r()*60|0},${34+r()*26|0})`; g.lineWidth=2.5+r()*2;
      g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+s*L*0.6,y-L*0.45,x+s*L,y+L*0.15); g.stroke(); }
    g.strokeStyle=`rgb(${190+r()*40|0},${168+r()*40|0},${96+r()*30|0})`; g.lineWidth=1.6; for(let j=0;j<4;j++){ g.beginPath(); g.moveTo(x,top); g.lineTo(x+(r()-0.5)*16,top-10-r()*10); g.stroke(); }   // tassel
    if(r()<0.6){ const y=top+90+r()*60; g.fillStyle='#8aa64a'; g.beginPath(); g.ellipse(x+3,y,3.5,12,0.25,0,Math.PI*2); g.fill(); } }   // an ear
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
function fodCorn(){ const C=FOD.corn, a0=-58, a1=58;
  { const soil=new THREE.MeshLambertMaterial({map:rTex(aubNoiseCanvas(256,256,'#5b4a32',0.25,31))}); aubGround(a0,a1,a=>0.3,a=>1500,0.04,soil,140,30); }   // the dirt under it
  { const grass=new THREE.MeshLambertMaterial({map:rTex(aubNoiseCanvas(256,256,'#5f8a3a',0.18,32))}); aubGround(-46,46,a=>0.3,a=>FOD.coff(a)+0.5,0.06,grass,120,20); }   // a strip of grass between the wall and the corn
  const top=new THREE.MeshLambertMaterial({map:fodCornTopTex()}); aubGround(a0,a1,a=>FOD.coff(a)+2,a=>1400,C.h-0.7,top,160,14);
  { const far=new THREE.MeshLambertMaterial({map:fodStalkTex(77,false),transparent:false,alphaTest:0.4,side:THREE.DoubleSide}); for(let d=20;d<=180;d+=d<60?8:16) fodCurved(a0,a1,d,C.h-1.6,C.h+0.9,far,120); }   // tops of more rows, so it looks like corn from up high
  const mk=(seed,dense)=>new THREE.MeshLambertMaterial({map:fodStalkTex(seed,dense),transparent:false,alphaTest:0.4,side:THREE.DoubleSide});
  /* the edge of the field: rows of stalks, each a little taller and further back, so it looks deep from the plate and ragged from up high */
  [[0,C.h+0.6,1,true],[1.2,C.h+1.0,2,true],[2.6,C.h+1.3,3,false],[4.5,C.h+1.6,4,false],[8,C.h+1.5,5,false],[13,C.h+1.6,6,false]].forEach(([d,h,s,dn])=>{
    const m=mk(40+s,dn); fodCurved(a0,a1,d,0,h,m,170); }); }
/* like ctCurved, but the strip follows the corn's edge (FOD.coff) past the poles too */
function fodCurved(a0,a1,d,h0,h1,mat,N){ const pos=[], uv=[], idx=[]; let s=0, prev=null;
  for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, [x,y]=f65P(a,FOD.R(a)+FOD.coff(a)+d); if(prev) s+=Math.hypot(x-prev[0],y-prev[1]); prev=[x,y]; pos.push(...W(x,y,h0).toArray(), ...W(x,y,h1).toArray()); uv.push(s/22,0, s/22,1); if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  mat.map.repeat.set(1,1); const m=new THREE.Mesh(g,mat); scene.add(m); return m; }
/* the batter's eye is a black barn: the standard eye is its front wall; a deep black building behind it and a gable roof on top */
function fodBarn(){ const blk=new THREE.MeshLambertMaterial({color:0x141517}), roofM=new THREE.MeshLambertMaterial({color:0x1d1e21,side:THREE.DoubleSide}), Wd=EYE_HALF_W*2, D=34, H=EYE_H, RH=20;
  const body=new THREE.Mesh(new THREE.BoxGeometry(Wd,H,D),blk); body.position.copy(W(0,EYE_Y+0.6+D/2,H/2)); scene.add(body);
  const sh=new THREE.Shape(); sh.moveTo(-Wd*0.36,0); sh.lineTo(0,RH); sh.lineTo(Wd*0.36,0); sh.lineTo(-Wd*0.36,0);
  const gg=new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false}); const gm=new THREE.Mesh(gg,roofM); gm.position.copy(W(0,EYE_Y+0.4,H)); gm.rotation.y=Math.PI; scene.add(gm);
  for(let k=0;k<4;k++){ const [x,y]=[(k-1.5)*Wd*0.15,EYE_Y+0.2]; const w=new THREE.Mesh(new THREE.PlaneGeometry(9,4),new THREE.MeshBasicMaterial({color:0x2c3036})); w.position.copy(W(x,y,H*0.62)); w.lookAt(W(x,0,H*0.62)); scene.add(w); }   // the little window strip
  for(let k=0;k<6;k++){ const x=-Wd*0.36+(k+0.5)*Wd*0.72/6, z=H+RH*(1-Math.abs(x)/(Wd*0.36)); f65Ob(x,EYE_Y+D/2,H-1,z+0.5,Wd*0.72/6+1,D,'wood',"the batter's eye"); }   // the gable above the eye
}
/* the bullpen shelter in left: an open wood shed with a dark hip roof */
function fodShelter(a,off){ const [x,y]=f65P(a,FOD.R(a)+off), wood=new THREE.MeshLambertMaterial({color:0x5a4634}), roofM=new THREE.MeshLambertMaterial({color:0x3a3d42}), Wd=34, D=20, H=15;
  const th=Math.atan2(x,y), ux=Math.cos(th), uy=-Math.sin(th), nx=Math.sin(th), ny=Math.cos(th);
  for(const s of [-0.5,-0.17,0.17,0.5]) for(const q of [-0.5,0.5]){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.8,H,0.8),wood); m.position.copy(W(x+ux*s*Wd+nx*q*D,y+uy*s*Wd+ny*q*D,H/2)); scene.add(m); }
  const rf=new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(Wd,D)/2+2,7,4,1),roofM); rf.position.copy(W(x,y,H+3.5)); rf.rotation.y=th+Math.PI/4; rf.scale.set(1,1,D/Wd+0.1); scene.add(rf);
  const bench=new THREE.Mesh(new THREE.BoxGeometry(Wd*0.9,1.6,2),wood); bench.position.copy(W(x+nx*D*0.3,y+ny*D*0.3,1.4)); bench.rotation.y=th; scene.add(bench);
  f65Ob(x,y,0,H+7,Wd,D,'wood','the bullpen'); }
/* the old green scoreboard in right center, on two posts in the corn. It works: ball/strike/out, runs by inning, runs, hits and home runs; the derby shows the hitter */
function fodScoreDraw(d){ if(PARK.pif) return pifScoreDraw(d); const B=FOD.cv; if(!B) return; const g=B.g, Wc=B.c.width, Hc=B.c.height, p=Wc/FOD.board.W;
  { const k=JSON.stringify(d||null); if(k===B.key0) return; B.key0=k; }
  g.fillStyle='#173826'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#e9e6dc'; g.lineWidth=p*0.3; g.strokeRect(p*0.3,p*0.3,Wc-p*0.6,Hc-p*0.6);
  const paint=(t,x,y,sz,col,al)=>{ g.font=`bold ${sz}px Georgia, "Times New Roman", serif`; g.fillStyle=col||'#f1eee4'; g.textAlign=al||'center'; g.textBaseline='middle'; g.fillText(t,x,y); };
  const plate=(x,y,w,h,v)=>{ g.fillStyle='#0b0d0c'; g.fillRect(x-w/2,y-h/2,w,h); if(v!=null && v!==''){ g.font=`bold ${h*0.82}px Arial, sans-serif`; g.fillStyle='#f6f3ea'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(v).slice(-2),x,y+h*0.04); } };
  paint(PARK.cin?'MID AMERICA BALLYARD':'DREAMS',Wc/2,p*2.6,p*(PARK.cin?2.9:3.4),'#f1eee4');
  const dby=d&&d.dby, ls=(d&&d.ls)||[], IX=k=>p*14.5+k*p*2.75, RX=[p*43,p*47,p*50.6], yH=p*6.4, yR=[p*9.6,p*13.4];
  for(let k=0;k<9;k++) paint(String(k+1),IX(k),yH,p*1.6); paint('R',RX[0],yH,p*1.6); paint('H',RX[1],yH,p*1.6); paint('HR',RX[2],yH,p*1.4);
  const rows=dby?[{name:String(dby.n||'HITTER'),inn:[],r:dby.pts|0,h:'',hr:dby.hr|0},{name:dby.lab||'PITCHES LEFT',inn:[],r:'',h:'',hr:dby.over?'':String(dby.tot?dby.left|0:dby.left)}]
    :[0,1].map(i=>{ const t=ls[i]||{}; return {name:t.name||(i?'HOME':'VISITORS'),inn:t.inn||[],r:t.r|0,h:((d&&d.hits)||[])[i]|0,hr:t.hr|0}; });
  rows.forEach((t,i)=>{ const y=yR[i]; ctFit(g,String(t.name).toUpperCase(),p*6.6,y,p*11.4,p*2.1,'bold','#f1eee4');
    for(let k=0;k<9;k++) plate(IX(k),y,p*2.2,p*3,t.inn[k]); [t.r,t.h,t.hr].forEach((v,j)=>plate(RX[j],y,p*3.2,p*3,v)); });
  const yC=p*17.6; [['BALL',d?d.b|0:0,p*12],['STRIKE',d?d.s|0:0,p*24],['OUT',d?d.o|0:0,p*36]].forEach(([tl,v,x])=>{ paint(tl,x-p*2.2,yC,p*1.5,null,'right'); plate(x+p*0.6,yC,p*2.2,p*2.8,dby?'':v); });
  g.fillStyle='#0e2619'; g.fillRect(p*0.8,Hc-p*4.2,Wc-p*1.6,p*3.4); ctFit(g,'SW48 on YouTube  \u2022  DWSlowpitch.com',Wc/2,Hc-p*2.5,Wc*0.9,p*2.2,'bold','#ffd23f');
  B.t.needsUpdate=true; B.n=(B.n|0)+1; }   /* fodovl: the batter screen redraws its copy when this count changes */
function fodScoreboard(){ const S=FOD.board, PX=40, c=rCanvas(S.W*PX,S.H*PX), g=c.getContext('2d'), t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const [cx,cy]=f65P(S.a,FOD.R(S.a)+S.off), hc=S.h0+S.H/2, th=Math.atan2(cx,cy), ux=Math.cos(th), uy=-Math.sin(th), nx=Math.sin(th), ny=Math.cos(th);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(S.W,S.H),new THREE.MeshLambertMaterial({map:t,emissive:0x0a0a0a})); face.position.copy(W(cx,cy,hc)); face.lookAt(W(cx-nx*10,cy-ny*10,hc)); scene.add(face);
  const back=new THREE.Mesh(new THREE.BoxGeometry(S.W+1,S.H+1,2),new THREE.MeshLambertMaterial({color:0x16241b})); back.position.copy(W(cx+nx*1.1,cy+ny*1.1,hc)); back.lookAt(W(cx-nx*10,cy-ny*10,hc)); scene.add(back);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(S.W+3,1.2,4),new THREE.MeshLambertMaterial({color:0x1d2a22})); cap.position.copy(W(cx+nx*0.8,cy+ny*0.8,S.h0+S.H+0.9)); cap.lookAt(W(cx-nx*10,cy-ny*10,S.h0+S.H+0.9)); scene.add(cap);
  const post=new THREE.MeshLambertMaterial(S.postHex?{color:S.postHex,emissive:0x2c3033}:{color:0x2a2f2c}); for(const s of [-0.33,0.33]){ const px=cx+ux*s*S.W+nx*2, py=cy+uy*s*S.W+ny*2, m=new THREE.Mesh(new THREE.BoxGeometry(1.6,S.h0+S.H,1.6),post); m.position.copy(W(px,py,(S.h0+S.H)/2)); scene.add(m); f65Ob(px,py,0,S.h0,2,2,'metal','the scoreboard',{cyl:true}); }
  for(let k=0;k<8;k++){ const s=-0.5+(k+0.5)/8, px=cx+ux*s*S.W+nx, py=cy+uy*s*S.W+ny; f65Ob(px,py,S.h0-0.4,S.h0+S.H+1.6,S.W/8+1.2,3.4,'wood','the scoreboard'); }
  FOD.cv={c,g,t,face}; window.__fodBoard=FOD.cv; fodScoreDraw(window.__LBD||null); }
/* the white farmhouse with its porch, and the red barn, past right field */
function fodFarm(){ aubHouse(42,40,46,34,22,'#f2f0ea',0x55585c,4141);
  { const a=52, [x,y]=f65P(a,FOD.R(a)+FOD.coff(a)+60), red=new THREE.MeshLambertMaterial({color:0x9a2a22}), wh=new THREE.MeshLambertMaterial({color:0xece8de}), rf=new THREE.MeshLambertMaterial({color:0x3e3f42});
    const Wd=56, D=40, H=24; const m=new THREE.Mesh(new THREE.BoxGeometry(Wd,H,D),red); m.position.copy(W(x,y,H/2)); m.lookAt(W(0,0,H/2)); scene.add(m);
    const sh=new THREE.Shape(); sh.moveTo(-Wd/2-1,0); sh.lineTo(-Wd*0.3,H*0.5); sh.lineTo(0,H*0.7); sh.lineTo(Wd*0.3,H*0.5); sh.lineTo(Wd/2+1,0); sh.lineTo(-Wd/2-1,0);
    const g=new THREE.ExtrudeGeometry(sh,{depth:D+2,bevelEnabled:false}); g.translate(0,0,-(D+2)/2); const r=new THREE.Mesh(g,rf); r.position.copy(W(x,y,H)); r.lookAt(W(0,0,H)); scene.add(r);
    const door=new THREE.Mesh(new THREE.PlaneGeometry(16,18),wh); const [fx,fy]=f65P(a,FOD.R(a)+FOD.coff(a)+60-D/2-0.1); door.position.copy(W(fx,fy,9)); door.lookAt(W(0,0,9)); scene.add(door);
    f65Ob(x,y,0,H+H*0.7,Wd,D,'wood','the barn'); } }
/* silver bleachers with green seat backs down both lines, behind the low foul walls (empty, like DW's picture) */
function fodSeatTex(){ const c=rCanvas(512,512), g=c.getContext('2d'); g.fillStyle='#9ea4a8'; g.fillRect(0,0,512,512);
  for(let y=0;y<512;y+=32){ g.fillStyle='#c3c8cb'; g.fillRect(0,y,512,10); g.fillStyle='#6d7377'; g.fillRect(0,y+10,512,4); g.fillStyle='#7f8589'; g.fillRect(0,y+14,512,18);
    for(let x=4;x<512;x+=14){ g.fillStyle='#1f5a3a'; g.fillRect(x,y+15,11,9); g.fillStyle='#2f7a50'; g.fillRect(x,y+15,11,2); } }
  for(const x of [0,256]){ g.fillStyle='#b8bdc0'; g.fillRect(x,0,18,512); }   // aisles
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
FOD.st={dep:70, slope:0.46, h0:5, L:232};
function fodStands(){ const mat=new THREE.MeshLambertMaterial({map:fodSeatTex(),side:THREE.DoubleSide}), S=FOD.st; FOD.fs=[];
  for(const s of [-1,1]){ const P0=s<0?WALLS.left[WALLS.left.length-1]:WALLS.right[0], P1=s<0?WALLS.left[0]:WALLS.right[WALLS.right.length-1], L0=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]);
    const u=[(P1[0]-P0[0])/L0,(P1[1]-P0[1])/L0], n=[s*u[1],-s*u[0]], pos=[], uv=[], idx=[], NA=20, M=6, L=S.L;
    for(let i=0;i<=NA;i++){ const sa=8+L*i/NA; for(let j=0;j<=M;j++){ const d=2+(S.dep-2)*j/M; pos.push(...W(P0[0]+u[0]*sa+n[0]*d,P0[1]+u[1]*sa+n[1]*d,S.h0+S.slope*d).toArray()); uv.push(sa/48,d*1.1/16); } }
    for(let i=0;i<NA;i++) for(let j=0;j<M;j++){ const k=i*(M+1)+j, k2=k+M+1; idx.push(k,k2,k+1, k+1,k2,k2+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,mat));
    const pt=(sa,d,h)=>W(P0[0]+u[0]*sa+n[0]*d,P0[1]+u[1]*sa+n[1]*d,h), quad=(A,B,C,D,m)=>{ const gg=new THREE.BufferGeometry().setFromPoints([A,B,C,A,C,D]); gg.computeVertexNormals(); scene.add(new THREE.Mesh(gg,m)); };
    const grey=new THREE.MeshLambertMaterial({color:0x7b8186,side:THREE.DoubleSide}), green=new THREE.MeshLambertMaterial({color:0x234a33,side:THREE.DoubleSide}), top=S.h0+S.slope*S.dep;
    quad(pt(8,2,0),pt(8+L,2,0),pt(8+L,2,S.h0+1),pt(8,2,S.h0+1),green);                    // the front wall
    quad(pt(8,S.dep,0),pt(8+L,S.dep,0),pt(8+L,S.dep,top+4),pt(8,S.dep,top+4),grey);         // the back
    quad(pt(8+L,2,0),pt(8+L,S.dep,0),pt(8+L,S.dep,top+4),pt(8+L,2,S.h0+1),grey);            // the far end
    { const c=rCanvas(1024,128), gg=c.getContext('2d'); gg.fillStyle='#1d4a31'; gg.fillRect(0,0,1024,128); gg.strokeStyle='#e9e4d6'; gg.lineWidth=4; gg.strokeRect(6,6,1012,116); ctFit(gg,'DREAMS',512,66,900,90,'bold','#f1ecdd');
      const sg=new THREE.Mesh(new THREE.PlaneGeometry(40,5),new THREE.MeshLambertMaterial({map:rTex(c,{rep:false})})); const [qx,qy]=[P0[0]+u[0]*30+n[0]*1.6,P0[1]+u[1]*30+n[1]*1.6]; sg.position.copy(W(qx,qy,S.h0+3.6)); sg.lookAt(W(qx-n[0]*10,qy-n[1]*10,S.h0+3.6)); scene.add(sg); }
    FOD.fs.push({P0,u,n,L:8+L}); } }
function fodFlagO(){ const a=31.5, [x,y]=f65P(a,FOD.R(a)+9); f65Ob(x,y,0,62,1.3,1.3,'metal','a flag pole',{cyl:true}); return {px:x, py:y, poleH:62}; }
async function fodBuild(){ const r=mulberry(1989), glowTex=PARK.day?null:makeGlow(); await treesReady('grif');
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x5a6b3a); }catch(e){}
  fodCorn(); fodBarn(); fodShelter(-33,15); fodScoreboard(); fodStands(); fodFarm();
  for(const [a,off] of FOD.poles) sweLightPole(a,off,96,glowTex);
  // the farm's trees (pines and maples) by the house, a wind break past left, tree lines far off on the hills
  for(let k=0;k<12;k++){ const a=36+k*2.4+r()*1.5, off=95+r()*70, [x,y]=f65P(a,FOD.R(a)+off); aubTree(x,y,1.5+r()*0.6,1300+k); }
  for(let k=0;k<30;k++){ const a=-62+k*4.3+r()*2, off=1100+r()*500, [x,y]=f65P(a,FOD.R(Math.max(-45,Math.min(45,a)))+off); aubTree(x,y,1.6+r()*0.7,1500+k); }
  F65.obs.push(...AUB.obs.splice(0)); }
/* a ball over the wall: the barn, the boards, the poles, the shelter, the house, the barn and the trees stop it (F65.obs); the corn swallows it; a foul into the bleachers is gone */
function fodGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q, C=FOD.corn;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    if(!noObs && Math.hypot(B.x,B.y)>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if(f65ObHit(ob,x,y,h)) return Object.assign(lerp(f,ob.name),{ob:true,sound:ob.sound,dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]}); } }
    const aB=Math.atan2(B.x,B.y)*180/Math.PI;
    if(Math.abs(aB)<=58 && Math.hypot(B.x,B.y)>=FOD.R(aB)+FOD.coff(aB) && B.h<=C.h){ const aA=Math.atan2(A.x,A.y)*180/Math.PI, eA=Math.hypot(A.x,A.y)-FOD.R(aA)-FOD.coff(aA), eB=Math.hypot(B.x,B.y)-FOD.R(aB)-FOD.coff(aB);
      let f=1; if(eA<0) f=Math.max(0,Math.min(1,-eA/Math.max(1e-6,eB-eA))); else if(A.h>C.h) f=Math.max(0,Math.min(1,(A.h-C.h)/Math.max(1e-6,A.h-B.h)));
      return Object.assign(lerp(f,'the corn'),{snd:'leaves'}); }
    for(const fs of (FOD.fs||[])){ const d=(B.x-fs.P0[0])*fs.n[0]+(B.y-fs.P0[1])*fs.n[1], s=(B.x-fs.P0[0])*fs.u[0]+(B.y-fs.P0[1])*fs.u[1];
      if(s>=8 && s<=fs.L && d>=2 && d<=FOD.st.dep && B.h<=FOD.st.h0+FOD.st.slope*d+1) return lerp(1,'the bleachers'); } }
  return null; }
/* ==== mai 2026-12-21 (DW "make real 3d" from his picture of Maimonides Park, the old MCU Park, Coney Island, Brooklyn): built in 3D ====
   Fences 315 left, 412 center, 325 right (the gaps are not published: 368 / 372 used, a round curve like the picture).
   From the picture, left to right: a two-row wall of banners from the left field line to the batter's eye (16 ft), the video board and its
   black line score inside a white roller-coaster arch with the park's name, the orange looping roller coaster behind left and center,
   the rides and trees behind left, the red parachute tower behind center, the dark green batter's eye (8 ft wall in front of it with 412),
   the flag, trees and beach umbrellas in right center, blue bleachers behind the right field wall (8 ft, one row of banners),
   the boardwalk, the beach and the ocean. Four light towers with rings round the lamps. Turf field, red-orange base paths and track,
   tan circles round home and the pitcher. DW 2026-12-21: every banner on the fence is one of OUR banners. Daytime. ==== */
const MAI={ eyA0:-4, eyA1:6, eyH:40, brd:{a0:-34, a1:-17, off:30, h0:21, H:30}, blA0:18, blA1:47, blD0:4, blD1:58 };
MAI.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
MAI.blH=(a,d)=>9+0.22*(d-MAI.blD0);   /* the right field bleachers */
function maiFr(a){ const V=[[-45,315],[-22.5,368],[0,412],[22.5,372],[45,325]], q=Math.max(-45,Math.min(45,a));
  for(let i=1;i<V.length;i++) if(q<=V[i][0]){ const f=(q-V[i-1][0])/(V[i][0]-V[i-1][0]), s=f*f*(3-2*f)*0.3+f*0.7; return V[i-1][1]+(V[i][1]-V[i-1][1])*s; } return V[V.length-1][1]; }
function maiWallH(a){ return a<MAI.eyA0?16:8; }
function maiWall(){ if(R_.maiw) return R_.maiw; const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(97);
  g.fillStyle='#2e7a6a'; g.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=64){ const gr=g.createLinearGradient(x,0,x+64,0); gr.addColorStop(0,'rgba(0,0,0,.22)'); gr.addColorStop(0.5,'rgba(255,255,255,.07)'); gr.addColorStop(1,'rgba(0,0,0,.24)'); g.fillStyle=gr; g.fillRect(x,0,64,512); }
  for(let k=0;k<2000;k++){ const v=r()-0.5; g.fillStyle=`rgba(${v>0?220:0},${v>0?255:0},${v>0?240:0},${Math.abs(v)*0.06})`; g.fillRect(r()*512,r()*512,1+r()*3,1+r()*3); }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide, emissive:0x061410}); m.userData.panelFt=10; return R_.maiw=m; }
/* the wall face: banners in rows (two rows in left, one in right), the distance numbers, and the plain green under the batter's eye */
MAI.wallAds=[];
function maiWallBanner(a,h){ return teamBanAt(MAI.wallAds,a,h); }
function maiWallFace(rows,seed,nums,a0r,a1r){ return (g,Wc,Hc,p,sOf)=>{ const r=mulberry(seed); g.fillStyle='#2e7a6a'; g.fillRect(0,0,Wc,Hc); if(!rows) { for(const [a,txt] of (nums||[])) ctNum(g,String(txt),sOf(a),Hc*0.5,Math.min(Hc*0.55,p*4.4),'#f2f4ec'); return; }
  const rec={a0:a0r,a1:a1r,p,H1:Hc/p,ads:[]}; MAI.wallAds.push(rec);
  const rh=(Hc-p*0.5)/rows; let k=seed;
  /* teamban 2026-12-21 (DW): real team banners (logos, team colours) instead of our words on colours; the two rows are offset so the same team is never stacked */
  for(let j=0;j<rows;j++){ let x=-r()*p*6; k=seed+j*7; while(x<Wc){ const w=p*(14+Math.floor(r()*3)*3), y=p*0.25+j*rh; const nm=teamBan(g,x,y,w-p*0.35,rh-p*0.35,k++,p); rec.ads.push([x,x+w,y,y+rh-p*0.35,nm]); x+=w; } }
  for(const [a,txt] of (nums||[])){ const cx=sOf(a), w=p*8, y0=rows>1?p*0.25+rh:p*0.25; rec.ads=rec.ads.filter(b=>!(b[1]>cx-w/2 && b[0]<cx+w/2 && b[2]<=y0+1 && b[3]>=y0+1)); g.fillStyle='#1d5246'; g.fillRect(cx-w/2,y0,w,rh-p*0.35); g.strokeStyle='#f2f4ec'; g.lineWidth=p*0.3; g.strokeRect(cx-w/2+p*0.3,y0+p*0.3,w-p*0.6,rh-p*0.95); ctNum(g,String(txt),cx,y0+rh*0.48,rh*0.62,'#f2f4ec'); } }; }
/* crowd in the blue bleachers: blue seats, a scattered crowd in summer colours */
function maiCrowdTex(seed,fill){ const c=rCanvas(1024,512), g=c.getContext('2d'), r=mulberry(seed||5), rows=16, rh=512/rows;
  g.fillStyle='#8c939b'; g.fillRect(0,0,1024,512);
  const shirts=[[236,238,242],[236,238,242],[20,60,140],[200,30,40],[230,190,40],[30,30,34],[120,170,220],[240,120,40],[90,150,80],[150,152,158],[240,160,180]];
  for(let j=0;j<rows;j++){ const y0=j*rh; g.fillStyle='#6c737b'; g.fillRect(0,y0+rh*0.82,1024,rh*0.18);
    for(let x=r()*4;x<1024;x+=8+r()*2){ if(r()>(fill||0.4)){ g.fillStyle='#2d5fb0'; g.fillRect(x,y0+rh*0.42,6.5,rh*0.4); g.fillStyle='#244e94'; g.fillRect(x,y0+rh*0.42,6.5,rh*0.08); continue; }
      const sh=shirts[Math.floor(r()*shirts.length)], k=0.82+r()*0.25, bw=7+r()*2.5; g.fillStyle=`rgb(${Math.min(255,sh[0]*k)|0},${Math.min(255,sh[1]*k)|0},${Math.min(255,sh[2]*k)|0})`; g.fillRect(x,y0+rh*0.38,bw,rh*0.46);
      const sk=r(); g.fillStyle=sk<0.15?'#5a3e2e':sk<0.3?'#a87a58':`rgb(${212+r()*28|0},${166+r()*30|0},${132+r()*25|0})`; g.beginPath(); g.arc(x+bw/2,y0+rh*0.3,3.2,0,Math.PI*2); g.fill();
      if(r()<0.3){ g.fillStyle=r()<0.5?'#1d3f8a':'#c8102e'; g.fillRect(x+bw/2-4,y0+rh*0.16,8,3); } } }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
/* a lattice face (see-through): ride towers, the parachute tower, the coaster arch */
function maiLattice(col,w,h,bays,o){ o=o||{}; const c=rCanvas(w,h), g=c.getContext('2d'); g.clearRect(0,0,w,h); g.strokeStyle=col; g.lineCap='square';
  const lw=Math.max(3,w*0.045); g.lineWidth=lw*1.6; g.beginPath(); g.moveTo(lw,0); g.lineTo(lw,h); g.moveTo(w-lw,0); g.lineTo(w-lw,h); g.stroke();
  g.lineWidth=lw; const bh=h/bays; for(let k=0;k<bays;k++){ const y=k*bh; g.beginPath(); g.moveTo(0,y); g.lineTo(w,y); g.moveTo(lw,y); g.lineTo(w-lw,y+bh); g.moveTo(w-lw,y); g.lineTo(lw,y+bh); g.stroke(); }
  const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  return new THREE.MeshLambertMaterial({map:t, transparent:true, alphaTest:0.35, side:THREE.DoubleSide, emissive:new THREE.Color(col).multiplyScalar(o.emi!=null?o.emi:0.25)}); }
/* a square lattice tower (4 see-through faces), wb wide at the bottom, wt at the top */
function maiTower(x,y,H,wb,wt,col,bays,name){ const m=maiLattice(col,128,Math.min(2048,Math.round(128*H/wb)),bays);
  const geo=new THREE.CylinderGeometry(wt/Math.SQRT2,wb/Math.SQRT2,H,4,1,true); geo.rotateY(Math.PI/4); const mesh=new THREE.Mesh(geo,m); mesh.position.copy(W(x,y,H/2)); scene.add(mesh);
  if(name) f65Ob(x,y,0,H,wb,wb,'metal',name); return mesh; }
/* the scoreboard: our video board (the batter's picture card) and a black line score, a red SW48 strip under the line score */
function maiLed(g,txt,x,y,h,col,al){ g.save(); g.font=`bold ${h}px "DS-Digital","Courier New",monospace`; g.textAlign=al||'center'; g.textBaseline='middle'; g.shadowColor=col||'#ffb22e'; g.shadowBlur=h*0.2; g.fillStyle=col||'#ffc04a'; g.fillText(txt,x,y); g.restore(); }
function maiBoardDraw(){ const B=MAI.board; if(!B) return; const g=B.g, Wc=B.c.width, Hc=B.c.height, p=B.p, d=window.__LBD||null;
  let PW=window; try{ if(!PW.__DB && window.parent && window.parent.__DB) PW=window.parent; }catch(e){}
  { const k=JSON.stringify(d)+'|'+(window.__LBcardN|0)+'|'+(document.fonts?document.fonts.status+document.fonts.size:''); if(k===B.key0) return; B.key0=k; }   /* only when what it shows changed (smooth 2026-12-20) */
  g.clearRect(0,0,Wc,Hc); const vW=B.vW*p, gap=p*0.8;
  /* left: the video board */
  g.fillStyle='#0a0c10'; g.fillRect(0,0,vW,Hc); g.strokeStyle='#d9dde2'; g.lineWidth=p*0.35; g.strokeRect(p*0.17,p*0.17,vW-p*0.34,Hc-p*0.34);
  try{ const vc=(typeof VB!=='undefined'&&VB.card)||null; if(vc&&vc.width){ const x0=p*0.6, y0=p*0.6, w=vW-p*1.2, h=Hc-p*1.2, k=Math.min(w/vc.width,h/vc.height); g.drawImage(vc,x0+(w-vc.width*k)/2,y0+(h-vc.height*k)/2,vc.width*k,vc.height*k); } else ctFit(g,'DW\u2019S SLOWPITCH 27',vW/2,Hc/2,vW*0.8,Hc*0.12,'bold','#ffffff'); }catch(e){}
  /* right: the line score, and the SW48 strip under it */
  const x0=vW+gap, w=Wc-x0, sH=p*6, lH=Hc-sH-gap; g.fillStyle='#060606'; g.fillRect(x0,0,w,lH); g.strokeStyle='#3a3d42'; g.lineWidth=p*0.3; g.strokeRect(x0+p*0.15,p*0.15,w-p*0.3,lH-p*0.3);
  const ls=(d&&d.ls)||[], dby=d&&d.dby;
  if(dby){ ctFit(g,'HOME RUN DERBY',x0+w/2,p*2.3,w*0.9,p*2.4,'bold','#f4f0ea'); ctFit(g,String(dby.n||'').toUpperCase(),x0+w/2,p*5.4,w*0.9,p*2.6,'bold','#ffd9a0');
    const col=(lab,v,cx)=>{ ctFit(g,lab,cx,p*9,w*0.3,p*1.6,'bold','#c9ced6'); maiLed(g,String(v),cx,p*13.6,p*5.4); };
    if(dby.L==='PTS'){ col('POINTS',dby.pts|0,x0+w*0.2); col(dby.lab||'PITCHES LEFT',dby.over?'-':(dby.tot?dby.left|0:(dby.left!=null?dby.left:'-')),x0+w*0.55); col('HR',dby.hr|0,x0+w*0.85); } else { col('HOME RUNS',dby.hr|0,x0+w*0.3); col(dby.lab||'PITCHES LEFT',dby.over?'-':(dby.tot?dby.left|0:(dby.left!=null?dby.left:'-')),x0+w*0.7); } }
  else { const n=Math.max(7,...ls.map(t=>((t&&t.inn)||[]).length)), cw=(w-p*13)/(n+2), nx=x0+p*7.5;
    for(let i=0;i<n;i++) ctFit(g,String(i+1),nx+cw*(i+0.5),p*2,cw*0.9,p*1.6,'bold','#c9ced6'); ctFit(g,'R',nx+cw*(n+0.5),p*2,cw,p*1.6,'bold','#ffffff'); ctFit(g,'H',nx+cw*(n+1.5),p*2,cw,p*1.6,'bold','#ffffff');
    for(let t=0;t<2;t++){ const row=ls[t]||{}, y=p*(5.2+t*3.8), inn=row.inn||[]; ctFit(g,String(row.name||(t?'HOME':'VISITORS')).toUpperCase(),x0+p*0.9,y,p*6.4,p*2,'bold','#f4f0ea','left');
      for(let i=0;i<n;i++){ const v=inn[i]; if(v!=null && v!=='') maiLed(g,String(v),nx+cw*(i+0.5),y,p*2.6); }
      maiLed(g,String(row.r|0),nx+cw*(n+0.5),y,p*2.8,'#fff3c8'); maiLed(g,String(((d&&d.hits)||[])[t]|0),nx+cw*(n+1.5),y,p*2.8,'#fff3c8'); }
    const bso=[['BALL',d?d.b|0:0],['STRIKE',d?d.s|0:0],['OUT',d?d.o|0:0]]; bso.forEach(([lab,v],i)=>{ const cx=x0+w*(0.2+i*0.3); ctFit(g,lab,cx,p*13.2,w*0.25,p*1.5,'bold','#c9ced6'); maiLed(g,String(v),cx,p*16.4,p*3.2); }); }
  const sy=lH+gap; MAI.banUV=[x0/Wc,sy/Hc,1,1]; g.fillStyle='#e62117'; g.fillRect(x0,sy,w,sH); g.strokeStyle='#ffffff'; g.lineWidth=p*0.25; g.strokeRect(x0+p*0.2,sy+p*0.2,w-p*0.4,sH-p*0.4);
  { const rh=sH*0.42, rw=rh*1.42, cx=x0+w*0.2, cy=sy+sH/2; g.fillStyle='#ffffff'; g.beginPath(); g.roundRect?g.roundRect(cx-rw/2,cy-rh/2,rw,rh,rh*0.24):g.rect(cx-rw/2,cy-rh/2,rw,rh); g.fill();
    g.fillStyle='#e62117'; g.beginPath(); g.moveTo(cx-rh*0.18,cy-rh*0.26); g.lineTo(cx+rh*0.3,cy); g.lineTo(cx-rh*0.18,cy+rh*0.26); g.closePath(); g.fill();
    ctFit(g,'SW48 on YouTube',x0+w*0.62,cy,w*0.6,sH*0.5,'bold','#ffffff'); }
  B.t.needsUpdate=true; B.n=(B.n|0)+1; }   /* the batter screen redraws its copy when this count changes (like Softball World) */
/* the white roller-coaster arch over the board (solid 3D pieces so it stays white far away): two legs, a double arch with struts and coloured bulbs,
   the park's name on a white panel under it, our game's badge on top (where the picture has the team's) */
function maiArch(cx,cy,nx,ny,AW,base){ const white=new THREE.MeshLambertMaterial({color:0xf6f6f2, emissive:0x3a3a38}), th=Math.atan2(cx,cy), ux=Math.cos(th), uy=-Math.sin(th);
  const grp=new THREE.Group(); grp.position.copy(W(cx+nx*3,cy+ny*3,0)); grp.lookAt(W(cx-nx*10,cy-ny*10,0)); scene.add(grp);   // local x = along the board, y = up, z toward home
  const R=AW/2, ry=R*0.62, tube=0.9, k=ry/R;
  for(const rr of [R, R-3.4]){ const a=new THREE.Mesh(new THREE.TorusGeometry(rr,tube,8,48,Math.PI),white); a.scale.set(1,k,1); a.position.set(0,base,0); grp.add(a); }
  for(let i=0;i<=22;i++){ const an=i/22*Math.PI, p1=new THREE.Vector3(Math.cos(an)*R,base+Math.sin(an)*R*k,0), p2=new THREE.Vector3(Math.cos(an+(i%2?0.07:-0.07))*(R-3.4),base+Math.sin(an)*(R-3.4)*k,0), L=p1.distanceTo(p2);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.45,L,5),white); m.position.copy(p1).add(p2).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p2.clone().sub(p1).normalize()); grp.add(m); }
  const cols=[0xff4040,0xffd23f,0x3fd0ff,0x7cff5a,0xff7ad9], bulb=new THREE.SphereGeometry(0.75,6,4);
  for(let i=0;i<=28;i++){ const an=i/28*Math.PI, m=new THREE.Mesh(bulb,new THREE.MeshBasicMaterial({color:cols[i%cols.length]})); m.position.set(Math.cos(an)*(R+1.3),base+Math.sin(an)*(R+1.3)*k,0.6); grp.add(m); }
  for(const sx of [-1,1]){ for(const dx of [-1.3,1.3]){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.9,base,0.9),white); m.position.set(sx*(R-1.7)+dx,base/2,0); grp.add(m); }
    for(let y=3;y<base-2;y+=5){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.5,4.2,0.5),white); m.position.set(sx*(R-1.7),y+2.5,0); m.rotation.z=((y/5)|0)%2?0.55:-0.55; grp.add(m); } }
  /* the name panel and the badge */
  const nc=rCanvas(2048,180), ng=nc.getContext('2d'); ng.fillStyle='#f6f6f2'; ng.fillRect(0,0,2048,180); ng.strokeStyle='#1d4fa8'; ng.lineWidth=8; ng.strokeRect(6,6,2036,168); ctFit(ng,'MAIMONIDES PARK',1024,94,1900,150,'900','#1d4fa8');
  const nt=rTex(nc,{rep:false}); nt.anisotropy=renderer.capabilities.getMaxAnisotropy(); const NW=AW*0.74, NH=NW*180/2048;
  const name=new THREE.Mesh(new THREE.PlaneGeometry(NW,NH),new THREE.MeshLambertMaterial({map:nt,emissive:0xffffff,emissiveMap:nt,emissiveIntensity:0.3})); name.position.set(0,base+NH/2+0.6,0.8); grp.add(name);
  const bc=rCanvas(512,360), bg=bc.getContext('2d'); bg.clearRect(0,0,512,360); bg.fillStyle='#ffffff'; bg.beginPath(); bg.ellipse(256,180,250,176,0,0,Math.PI*2); bg.fill(); bg.fillStyle='#14306a'; bg.beginPath(); bg.ellipse(256,180,232,160,0,0,Math.PI*2); bg.fill();
  ctFit(bg,'DW\u2019S',256,96,200,60,'bold','#ffd23f'); ctFit(bg,'SLOWPITCH',256,182,420,92,'900','#ffffff'); ctFit(bg,'27',256,264,140,70,'bold','#ffd23f');
  const bt=rTex(bc,{rep:false}); const BW=19, badge=new THREE.Mesh(new THREE.PlaneGeometry(BW,BW*360/512),new THREE.MeshLambertMaterial({map:bt,transparent:true,alphaTest:0.5,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:0.3})); badge.position.set(0,base+ry+1.5,0.9); grp.add(badge);
  return {top:base+ry+BW*0.36}; }
function maiBoard(){ const S=MAI.brd, am=(S.a0+S.a1)/2, Wf=ctArc(S.a0,S.a1,S.off), PX=32, c=rCanvas(Math.round(Wf*PX),Math.round(S.H*PX)), g=c.getContext('2d'), t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const [cx,cy]=f65P(am,MAI.R(am)+S.off), hc=S.h0+S.H/2, th=Math.atan2(cx,cy), ux=Math.cos(th), uy=-Math.sin(th), nx=Math.sin(th), ny=Math.cos(th);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(Wf,S.H),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:0.1})); face.position.copy(W(cx,cy,hc)); face.lookAt(W(cx-nx*10,cy-ny*10,hc)); face.renderOrder=2; scene.add(face);
  const frame=new THREE.MeshLambertMaterial({color:0x1c1f24}); const back=new THREE.Mesh(new THREE.BoxGeometry(Wf+1,S.H+1,2),frame); back.position.copy(W(cx+nx*1.15,cy+ny*1.15,hc)); back.lookAt(W(cx-nx*10,cy-ny*10,hc)); scene.add(back);
  /* the arch behind and above it */
  const AW=Wf+8, AT=maiArch(cx,cy,nx,ny,AW,S.h0+S.H+0.5).top;
  for(let k=0;k<8;k++){ const s=-0.5+(k+0.5)/8, px=cx+ux*s*Wf+nx, py=cy+uy*s*Wf+ny; f65Ob(px,py,S.h0-0.5,S.h0+S.H+0.5,Wf/8+1.2,3.6,'glass','the scoreboard'); }
  for(const s of [-0.5,0.5]){ const px=cx+ux*s*(AW-3)+nx*3, py=cy+uy*s*(AW-3)+ny*3; f65Ob(px,py,0,S.h0+S.H,3.4,3.4,'metal','the scoreboard'); }
  f65Ob(cx+nx*3,cy+ny*3,S.h0+S.H+0.5,S.h0+S.H+7,AW*0.74,3,'metal','the Maimonides Park sign'); f65Ob(cx+nx*3,cy+ny*3,AT-13,AT,19,3,'metal','the Maimonides Park sign');
  MAI.board={c,g,t,p:PX,face,vW:Wf*0.56}; window.__sweBoard=MAI.board;   /* the batter screen draws this board live over its still (sweovl) */
  try{ const vw=Wf*0.56-1.2, vh=S.H-1.2, vc=rCanvas(1600,Math.round(1600*vh/vw)); VB.card=vc; VB.cardTex=null; VB.aspR=vc.width/vc.height; window.__LBcard=vc; drawBoardCard(VB.cardData||null); }catch(e){ console.warn('mai card',e); }
  maiBoardDraw();
  try{ const u=MAI.banUV||[0.57,0.77,1,1]; chZadd('sw48',face,u[0],u[1],u[2],u[3],null,null); chZadd('maiBoard',face,0,0,1,1,null,()=>c); }catch(e){}
  (window.__every||((f,ms)=>setInterval(f,ms)))(()=>{ try{ if(!document.hidden) maiBoardDraw(); }catch(e){} },500); }
/* the orange looping roller coaster behind left and center field, on white steel legs */
function maiCoaster(){ const pts=[], P=(a,off,h)=>{ const [x,y]=f65P(a,MAI.R(a)+off); return W(x,y,h); };
  const loop=(ac,off,R,h0,sh)=>{ const [x,y]=f65P(ac,MAI.R(ac)+off), th=Math.atan2(x,y), ux=Math.cos(th), uy=-Math.sin(th), nx=Math.sin(th), ny=Math.cos(th);
    for(let k=0;k<=24;k++){ const t=k/24*Math.PI*2, s=Math.sin(t)*R, hh=h0+R-Math.cos(t)*R, dn=(k/24-0.5)*sh; pts.push(W(x+ux*s+nx*dn,y+uy*s+ny*dn,hh)); } return [x,y]; };
  pts.push(P(-56,70,6),P(-52,72,30),P(-49,74,62),P(-46.5,78,78),P(-44,84,70),P(-41,92,40),P(-38,98,14));   // the lift hill and the first drop
  const L1=loop(-34,100,30,6,10);
  pts.push(P(-29,104,10),P(-26,112,34),P(-23,124,56),P(-20,132,48),P(-17,138,22),P(-14,142,10));        // behind the board
  const L2=loop(-10,146,34,6,12);
  pts.push(P(-5,150,16),P(-2,156,40),P(0.5,160,58),P(3,166,46),P(6,174,18),P(10,182,8));
  const curve=new THREE.CatmullRomCurve3(pts,false,'centripetal'), N=Math.round(curve.getLength()/2);
  const orange=new THREE.MeshLambertMaterial({color:0xf2741c, emissive:0x3a1404});
  const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,N,1.3,8,false),orange); scene.add(tube);
  /* a second, thinner rail beside it */
  const p2=pts.map(v=>{ const r=Math.hypot(v.x,v.z)||1; return new THREE.Vector3(v.x+v.x/r*2.4,v.y+0.6,v.z+v.z/r*2.4); }); scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p2,false,'centripetal'),N,0.55,6,false),orange));
  /* white legs from the track down to the ground, every ~14 ft (not under the loops' tops) */
  const white=new THREE.MeshLambertMaterial({color:0xf2f2ef, emissive:0x202020}), leg=new THREE.CylinderGeometry(0.45,0.6,1,6), L=curve.getLength(), M=[];
  for(let s=0;s<L;s+=14){ const v=curve.getPointAt(s/L), tg=curve.getTangentAt(s/L); if(v.y<3 || Math.abs(tg.y)>0.75) continue; const lo=0; let ok=true; for(const q of [L1,L2]){ const dx=-v.z, dd=Math.hypot(v.x-q[0],dx-q[1]); if(dd<30 && v.y>12) ok=false; } if(!ok) continue; M.push([v.x,v.y,v.z]); }
  const inst=new THREE.InstancedMesh(leg,white,M.length*2), m4=new THREE.Matrix4(); M.forEach(([x,h,z],i)=>{ m4.makeScale(1,h,1); m4.setPosition(x,h/2,z); inst.setMatrixAt(i*2,m4); m4.makeScale(1,h,1); m4.setPosition(x+3.5,h/2,z+2); inst.setMatrixAt(i*2+1,m4); }); scene.add(inst);
  /* loop legs: an A-frame each side */
  for(const q of [L1,L2]) for(const s of [-1,1]){ const th=Math.atan2(q[0],q[1]), ux=Math.cos(th), uy=-Math.sin(th), px=q[0]+ux*s*26, py=q[1]+uy*s*26; const m=new THREE.Mesh(new THREE.CylinderGeometry(0.7,1.1,40,8),white); m.position.copy(W(px,py,20)); m.rotation.z=s*0.18; scene.add(m); }
  /* hittable: the lift hill, the two loops and the climb behind the board */
  for(const [a,off,h0,h1,w] of [[-47,78,0,80,16],[-34,100,4,68,64],[-10,146,4,76,72],[-23,124,0,58,20]]){ const [x,y]=f65P(a,MAI.R(a)+off); f65Ob(x,y,h0,h1,w,8,'metal','the roller coaster'); } }
/* a light tower: steel pole, a bank of lamps, a ring round it (like the picture) */
function maiLightTower(a,off,H){ const [x,y]=f65P(a,MAI.R(a)+off), steel=new THREE.MeshLambertMaterial({color:0x9aa1a8,emissive:0x15171a});
  const p=new THREE.Mesh(new THREE.CylinderGeometry(1,1.6,H,10),steel); p.position.copy(W(x,y,H/2)); scene.add(p); f65Ob(x,y,0,H,2.6,2.6,'metal','a light tower',{cyl:true});
  const c=rCanvas(256,128), g=c.getContext('2d'); g.fillStyle='#3a3f45'; g.fillRect(0,0,256,128);
  for(let j=0;j<3;j++) for(let i=0;i<6;i++){ const cx=22+i*42, cy=22+j*42, gr=g.createRadialGradient(cx,cy,0,cx,cy,18); gr.addColorStop(0,'#f4f7fa'); gr.addColorStop(0.7,'#bcc4cc'); gr.addColorStop(1,'#4a5056'); g.fillStyle=gr; g.beginPath(); g.arc(cx,cy,17,0,Math.PI*2); g.fill(); }
  const bank=new THREE.Mesh(new THREE.BoxGeometry(12,6,1.6),[steel,steel,steel,steel,new THREE.MeshLambertMaterial({map:rTex(c,{rep:false}),emissive:0x202428}),steel]); bank.position.copy(W(x,y,H+1)); bank.lookAt(W(0,60,H-30)); scene.add(bank);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(11,0.35,6,48),steel); ring.position.copy(W(x,y,H-1)); ring.lookAt(W(0,0,H-1)); scene.add(ring);
  f65Ob(x,y,H-10,H+10,22,3,'metal','a light tower'); lampAdd(x,y,H-2,H+4,12,3,'a light tower'); }   /* the ring round the lamps still rings like metal */
/* beach umbrellas: yellow and blue */
function maiUmbrella(x,y,s,k){ const cols=[0xf5c518,0x2a62c9,0xf5c518,0x3aa0e0]; const top=new THREE.Mesh(new THREE.ConeGeometry(5*s,2.4*s,8),new THREE.MeshLambertMaterial({color:cols[k%4],emissive:0x1a1608})); top.position.copy(W(x,y,7.5*s)); scene.add(top);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.15,7*s,4),new THREE.MeshLambertMaterial({color:0xeeeeee})); pole.position.copy(W(x,y,3.5*s)); scene.add(pole); }
/* a plain building block with a picture on its front */
function maiBlock(a,off,w,d,h,front,roofCol,name,snd){ const [x,y]=f65P(a,MAI.R(a)+off), side=new THREE.MeshLambertMaterial({color:0xd8d2c4}), top=new THREE.MeshLambertMaterial({color:roofCol||0xe8c21e});
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[side,side,top,top,front||side,side]); m.position.copy(W(x,y,h/2)); m.lookAt(W(0,0,h/2)); scene.add(m); if(name) f65Ob(x,y,0,h,w,d,snd||'concrete',name); return m; }
async function maiBuild(){ const r=mulberry(1904); await treesReady('grif'); MAI.wallAds=[]; await teamBansReady();   /* teamban */
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(0x9a958a); }catch(e){}
  const concrete=new THREE.MeshLambertMaterial({color:0xa9a59c, side:THREE.DoubleSide}), dark=new THREE.MeshLambertMaterial({color:0x22302c, side:THREE.DoubleSide});
  /* the wall: two rows of banners in left, plain green with 412 under the batter's eye, one row in right */
  houFace(-45,MAI.eyA0,-0.35,0.6,16-0.35,maiWallFace(2,3,[[-42.5,315]],-45,MAI.eyA0),{po:true,emi:0.28,px:40,maxW:teamBanMaxW()});
  houFace(MAI.eyA0,MAI.eyA1,-0.35,0.6,8-0.35,maiWallFace(0,9,[[0.8,412]]),{po:true,emi:0.28});
  houFace(MAI.eyA1,45,-0.35,0.6,8-0.35,maiWallFace(1,17,[[42.5,325]],MAI.eyA1,45),{po:true,emi:0.28,px:40,maxW:teamBanMaxW()});
  /* the batter's eye: dark green boards, 40 ft */
  ctCurved(MAI.eyA0,MAI.eyA1,2.5,0,MAI.eyH,houFaceMat(()=>{ const c=rCanvas(512,256), g=c.getContext('2d'), q=mulberry(4); g.fillStyle='#24403c'; g.fillRect(0,0,512,256); for(let x=0;x<512;x+=16){ g.fillStyle='rgba(0,0,0,.18)'; g.fillRect(x,0,2,256); } for(let k=0;k<2500;k++){ g.fillStyle=`rgba(255,255,255,${q()*0.03})`; g.fillRect(q()*512,q()*256,2,2); } return c; }),12);
  ctStrip(MAI.eyA0,MAI.eyA1,()=>2.5,()=>MAI.eyH,()=>MAI.eyH+0.6,dark,12);
  for(let a=MAI.eyA0;a<MAI.eyA1-0.01;a+=1){ const b=Math.min(MAI.eyA1,a+1), m=(a+b)/2, [x,y]=f65P(m,MAI.R(m)+2.6); f65Ob(x,y,0,MAI.eyH,(b-a)*Math.PI/180*MAI.R(m)+0.6,2.4,'wood',"the batter's eye"); }
  /* behind the left field wall: a walkway, then the amusement park ground */
  maiBoard(); maiCoaster();
  /* the rides behind left (lattice towers) and the red parachute tower behind center */
  { const T=(a,off,H,wb,wt,col,bays,name)=>{ const [x,y]=f65P(a,MAI.R(a)+off); return maiTower(x,y,H,wb,wt,col,bays,name); };
    T(-39,150,92,9,6,'#2f8a4a',14,'a ride tower'); T(-33.5,190,100,5,3,'#f07a1e',18); T(-50,70,74,8,8,'#f2c218',12); T(-36,220,84,5,4,'#f07a1e',14);
    T(-13,250,150,18,11,'#d8452a',22,'the parachute tower');   /* off to the left of the batter's eye, so nothing busy stands right behind the pitcher */
    { const [x,y]=f65P(-13,MAI.R(-13)+250), red=new THREE.MeshLambertMaterial({color:0xd8452a,emissive:0x2a0c06}); const crown=new THREE.Mesh(new THREE.TorusGeometry(16,0.9,6,24),red); crown.position.copy(W(x,y,146)); crown.rotation.x=Math.PI/2; scene.add(crown);
      for(let k=0;k<12;k++){ const an=k/12*Math.PI*2, arm=new THREE.Mesh(new THREE.BoxGeometry(32,0.8,0.8),red); arm.position.copy(W(x,y,148)); arm.rotation.y=an; scene.add(arm); } } }
  /* light towers with their rings, the flag */
  for(const [a,off] of [[-35,58],[-16,52],[11,46],[31,66]]) maiLightTower(a,off,92);
  /* trees behind left and in right center */
  for(let k=0;k<18;k++){ const a=-54+k*2.9+r()*1.2; if(a>-40 && a<-11) continue; const off=34+r()*40+(k%3)*14, [x,y]=f65P(a,MAI.R(Math.max(-45,a))+off); aubTree(x,y,1.1+r()*0.4,700+k); }
  for(let k=0;k<6;k++){ const a=6.3+k*0.65+r()*0.4, off=22+r()*26, [x,y]=f65P(a,MAI.R(a)+off); aubTree(x,y,1.05+r()*0.35,760+k); }
  for(let k=0;k<20;k++){ const a=-62+k*2.6+r()*2, off=330+r()*200, [x,y]=f65P(a,MAI.R(Math.max(-45,a))+off); aubTree(x,y,1.3+r()*0.5,800+k); }
  F65.obs.push(...AUB.obs.splice(0));
  /* the beach side: sand, the boardwalk, the ocean */
  const sand=new THREE.MeshLambertMaterial({map:rTex(aubNoiseCanvas(256,256,'#d9c79a',0.12,11))}), boards=new THREE.MeshLambertMaterial({map:rTex(aubNoiseCanvas(256,256,'#9c8466',0.18,12,true))});
  const ocean=new THREE.MeshLambertMaterial({color:0x2f6fa8, emissive:0x0a2238});
  houBank(4,70,12,96,()=>0.15,sand,30); houBank(4,70,96,118,()=>0.35,boards,30); houBank(-8,4,170,260,()=>0.15,sand,10); houBank(-8,70,118,300,()=>0.15,sand,40); houBank(-12,85,300,2600,()=>0.2,ocean,50);
  /* the right field bleachers (blue seats) with a rail along the back, the walk behind them */
  const crowd=new THREE.MeshBasicMaterial({map:maiCrowdTex(31,0.45), color:0xeef0f4});
  houBank(MAI.blA0,MAI.blA1,MAI.blD0,MAI.blD1,MAI.blH,crowd,40);
  ctStrip(MAI.blA0,MAI.blA1,()=>0.5,a=>fenceH(a),a=>MAI.blH(a,MAI.blD0),dark,30);
  ctStrip(MAI.blA0,MAI.blA1,()=>MAI.blD1,()=>0,a=>MAI.blH(a,MAI.blD1)+3.5,concrete,30);
  houSide(MAI.blA0,0.5,MAI.blD1,()=>0,(a,d)=>MAI.blH(a,Math.max(MAI.blD0,d))+0.5,concrete);
  /* umbrellas on the sand between the eye and the bleachers, a little red-roofed stand, the yellow pavilions and the mural building behind the bleachers */
  for(let k=0;k<16;k++){ const a=8.5+r()*9, off=34+r()*52, [x,y]=f65P(a,MAI.R(a)+off); maiUmbrella(x,y,1+r()*0.3,k); }
  maiBlock(7.2,18,12,10,10,null,0xb3262a,'the stand');
  const mural=(()=>{ const c=rCanvas(1024,256), g=c.getContext('2d'), q=mulberry(66); g.fillStyle='#f2e6d8'; g.fillRect(0,0,1024,256); const cols=['#e64a7a','#2a6fd6','#f5c518','#7a3fc2','#ff7a1a','#27b0a0'];
    for(let k=0;k<70;k++){ g.fillStyle=cols[k%cols.length]; g.globalAlpha=0.55+q()*0.4; g.beginPath(); g.ellipse(q()*1024,q()*256,20+q()*90,12+q()*50,q()*3,0,Math.PI*2); g.fill(); } g.globalAlpha=1; return new THREE.MeshLambertMaterial({map:rTex(c,{rep:false}),emissive:0x111111}); })();
  maiBlock(26,108,150,40,28,mural,0xe8e2d8,'the mural building');
  for(const [a,off,w] of [[20,82,60],[36,80,90],[44,76,60]]) maiBlock(a,off,w,30,13,null,0xf0c81a,'the pavilion roof');
  { const [x,y]=f65P(18.6,MAI.R(18.6)+64); const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.8,1,46,8),new THREE.MeshLambertMaterial({color:0x777777})); pole.position.copy(W(x,y,23)); scene.add(pole);
    const c=rCanvas(128,512), g=c.getContext('2d'); g.fillStyle='#e8661a'; g.fillRect(0,0,128,512); g.strokeStyle='#ffd23f'; g.lineWidth=8; g.strokeRect(6,6,116,500); g.save(); g.translate(64,256); g.rotate(-Math.PI/2); ctFit(g,'BROOKLYN',0,0,470,80,'900','#ffffff'); g.restore();
    const s=new THREE.Mesh(new THREE.BoxGeometry(5,22,2),new THREE.MeshLambertMaterial({map:rTex(c,{rep:false}),emissive:0x2a1004})); s.position.copy(W(x,y,57)); s.lookAt(W(0,0,57)); scene.add(s); f65Ob(x,y,0,68,6,3,'metal','the Brooklyn sign'); }
  /* the foul-line stands (close to the field, like the picture) */
  const crowdF=new THREE.MeshBasicMaterial({map:maiCrowdTex(57,0.75), color:0xe6e8ee}); CT.aisleM=concrete; MAI.fs=[ctFoulStand(-1,crowdF,concrete), ctFoulStand(1,crowdF,concrete)];
  window.__chCleared=()=>null; }
function maiFlagO(){ const a=7.6, [x,y]=f65P(a,MAI.R(a)+6); f65Ob(x,y,0,52,1.3,1.3,'metal','a flag pole',{cyl:true}); return {px:x, py:y, poleH:52}; }
/* where a ball over the fence stops: the eye, the board, the coaster, a tower, the flag (F65.obs); into the bleachers or the foul-line stands it is gone */
function maiGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), aB=Math.atan2(B.x,B.y)*180/Math.PI, rB=Math.hypot(B.x,B.y);
    const lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what});
    if(!noObs && rB>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if(f65ObHit(ob,x,y,h)) return Object.assign(lerp(f,ob.name),{ob:true,sound:ob.sound,dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]}); } }
    const dB=rB-MAI.R(aB); if(aB>=MAI.blA0 && aB<=MAI.blA1 && dB>=0.5 && dB<=MAI.blD1 && B.h<=MAI.blH(aB,Math.max(MAI.blD0,dB))) return lerp(1,'the bleachers');
    for(const fs of (MAI.fs||[])){ const d=(B.x-fs.P0[0])*fs.n[0]+(B.y-fs.P0[1])*fs.n[1], s=(B.x-fs.P0[0])*fs.u[0]+(B.y-fs.P0[1])*fs.u[1], dA2=(A.x-fs.P0[0])*fs.n[0]+(A.y-fs.P0[1])*fs.n[1], F=CT.foul;
      if(s<0 || s>fs.L) continue;
      if(dA2<0.6 && d>=0.6 && A.h+(B.h-A.h)*Math.max(0,Math.min(1,(0.6-dA2)/Math.max(1e-6,d-dA2)))<4) break;
      if(d>=0.6 && d<=F.dep && B.h<=4+F.slope*d) return lerp(1,'the crowd'); } }
  return null; }
/* ==== lv 2026-12-21 (DW "Make 3d real field of this artificial turf field called Las Vegas. Brighten it up, make a day and night. Fences are Fenway (Men's Main Field)
   274-303-308-297-256. Above the top of the wall is a tall net all the way around that when the ball hits it falls behind the wall."):
   the Fenway-style men's main field in Las Vegas, built in 3D from DW's pictures (broadcast camera, sunny and night game pictures, his picture from the 3rd base side).
   All turf (bright green) with brown dirt only round home, the pitcher's circle and the bases (cut-outs, like his pictures).
   Left: a 25 ft green wall, a mini Green Monster (the Big League Dreams Fenway copies use 25 ft; DW gave no height).
   Center and right: a 9 ft green wall with the yellow line, a green plywood slope rising behind it, and a green back wall (center block highest, with the
   HOME / GUEST scoreboard). A tall black net on poles runs above the top of the walls all the way round: a ball into it drops straight down behind the wall.
   A ball onto the slope or off the back wall bounces like wood and can come back onto the field (it is a home run either way, decided at the 9 ft wall).
   Light poles, palms and desert trees, the brick buildings past right field, the mountains far off past center. Day (lv) and night (lv2). Our own signs only. ==== */
/* lv v757: re-shipped so the CDN gets a fresh hash */
const LV={ mA:-15.5, mH:25, dep:24, net:82, cA:3, rA:20.5, board:{a:11.5, W:44, H:19.5, h0:27.5}, poles:[[-31,58],[-7,66],[15,64],[37,54]] };
LV.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
LV.top=a=>a<LV.cA?31:a<LV.rA?49:27;                    // back wall top: left center, the center block (scoreboard), right
LV.sTop=a=>a<LV.cA?22:a<LV.rA?25.5:19;                 // top of the slope where it meets the back wall (the scoreboard sits above it)
LV.sH=(a,d)=>{ const h0=fenceH(Math.max(-45,Math.min(45,a)))+0.4, f=Math.max(0,Math.min(1,(d-0.8)/(LV.dep-0.8))); return h0+(LV.sTop(a)-h0)*f; };
LV.netOff=a=>a<LV.mA?2.2:LV.dep+0.6;                   // the net stands on the top of the monster / on the back wall
LV.netH0=a=>a<LV.mA?LV.mH:LV.top(a);
/* dirt cut-outs (DW's pictures): a big home circle, the pitcher's circle, a box at each base reaching into fair ground (the foul line runs through 1st and 3rd) */
const LV_ARC=85;
const LV_PITS=[[0,0,13,13,0,2],[0,50,8.5,8.5,0,2],[48.5,57.5,14,9.5,-45,5],[0,104.5,22,10,0,1.15],[-48.5,57.5,14,9.5,45,5]];   // x, y, half-length, half-width, turn (deg), squareness
const LV_PITQ=LV_PITS.map(([x,y,a,b,t,p])=>[x,y,a,b,Math.cos(t*Math.PI/180),Math.sin(t*Math.PI/180),p,a*a+b*b]);
/* lvpit 2026-12-22: this runs for every point of the turf picture (it was half of the field's load time). Same answer, but points outside a cut-out stop right away. */
function lvPit(X,Y){ let m=0; for(let i=0;i<LV_PITQ.length;i++){ const P=LV_PITQ[i], dx=X-P[0], dy=Y-P[1]; if(dx*dx+dy*dy>P[7]) continue; const a=P[2], b=P[3], c=P[4], s=P[5], p=P[6], u=dx*c-dy*s, v=dx*s+dy*c; if(Math.abs(u)>=a || Math.abs(v)>=b) continue;
    const q=Math.pow(Math.pow(Math.abs(u/a),p)+Math.pow(Math.abs(v/b),p),1/p), e=(1-q)*Math.min(a,b)/0.7; if(e>m) m=e; }
  if(!m) return 0;
  if(X>Y+0.5 || -X>Y+0.5){ const d=Math.min(Math.abs(X-Y),Math.abs(X+Y))/Math.SQRT2; if(Math.hypot(X,Y)>15) m=Math.min(m,(4.5-d)/0.7); }   // the base boxes reach a few feet past the foul lines
  return Math.max(0,Math.min(1,m)); }
/* the walls: bright green painted plywood */
function lvWood(){ if(R_.lvw) return R_.lvw; const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(702);
  g.fillStyle='#2f8a4c'; g.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=64){ const v=(r()-0.5)*12; g.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/100})`; g.fillRect(x,0,64,512); g.fillStyle='rgba(10,40,20,.45)'; g.fillRect(x,0,2,512); }
  for(let y=0;y<512;y+=128){ g.fillStyle='rgba(10,40,20,.3)'; g.fillRect(0,y,512,2); }
  for(let k=0;k<4000;k++){ const v=(r()-0.5); g.fillStyle=`rgba(${v>0?220:0},${v>0?240:0},${v>0?225:0},${Math.abs(v)*0.09})`; g.fillRect(r()*512,r()*512,1+r()*2,3+r()*12); }
  for(let k=0;k<22;k++){ const x=r()*512, y=60+r()*440, R=4+r()*8; const gr=g.createRadialGradient(x,y,0,x,y,R); gr.addColorStop(0,'rgba(235,235,215,.2)'); gr.addColorStop(1,'rgba(235,235,215,0)'); g.fillStyle=gr; g.fillRect(x-R,y-R,2*R,2*R); }   // ball marks
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide, emissive:0x0a2414}); m.userData.panelFt=16; return R_.lvw=m; }
/* the slope: lighter green plywood sheets (4 x 8), some patched */
function lvSlopeMat(){ const c=rCanvas(512,512), g=c.getContext('2d'), r=mulberry(703); g.fillStyle='#48a462'; g.fillRect(0,0,512,512);
  for(let y=0;y<512;y+=64) for(let x=(y/64)%2?-64:0;x<512;x+=128){ const v=(r()-0.5)*16; g.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/90})`; g.fillRect(x,y,128,64); g.strokeStyle='rgba(20,60,30,.5)'; g.lineWidth=2; g.strokeRect(x+1,y+1,126,62); }
  for(let k=0;k<2500;k++){ const v=r()-0.5; g.fillStyle=`rgba(${v>0?230:0},${v>0?245:0},${v>0?230:0},${Math.abs(v)*0.07})`; g.fillRect(r()*512,r()*512,2,2); }
  const t=rTex(c); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return new THREE.MeshLambertMaterial({map:t, side:THREE.DoubleSide, emissive:0x0c2a16}); }
/* a sign on the low wall (ours only) */
function lvWallSign(a,w,h,draw){ const PX=48, c=rCanvas(Math.round(w*PX),Math.round(h*PX)), g=c.getContext('2d'); draw(g,c.width,c.height); const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const hd=(w/2)/LV.R(a)*180/Math.PI, bend=Math.max(0,LV.R(a)-LV.R(a-hd),LV.R(a)-LV.R(a+hd)), [x,y]=f65P(a,LV.R(a)-0.35-bend), m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.25,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
  m.position.copy(W(x,y,1.2+h/2)); m.lookAt(W(0,0,1.2+h/2)); scene.add(m); }
/* the scoreboard on the center block: HOME / INNING / GUEST, BALL STRIKE OUT (it works: fed by the game like the other boards) */
function lvBoardDraw(){ const B=LV.brd; if(!B) return; const g=B.g, Wc=B.c.width, Hc=B.c.height, p=Hc/9.4, d=window.__LBD||null;
  { const k=JSON.stringify(d)+'|'+(document.fonts?document.fonts.status+document.fonts.size:''); if(k===B.key0) return; B.key0=k; }
  g.fillStyle='#16361f'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#e9e6da'; g.lineWidth=p*0.22; g.strokeRect(p*0.2,p*0.2,Wc-p*0.4,Hc-p*0.4);
  const lab=(t,x,y,sz,mw)=>ctFit(g,t,x,y,mw||Wc*0.3,sz,'bold','#f4f2ea');
  const dg=(v,cx,cy,w,h)=>{ sweCell(g,cx-w/2,cy-h/2,w,h,p); if(v!=null && v!=='') sweLed(g,String(v),cx,cy+h*0.04,h*0.86); };
  const ls=(d&&d.ls)||[], dby=d&&d.dby, inn=Math.max(1,...ls.map(t=>{ const a=(t&&t.inn)||[]; let n=0; a.forEach((v,i)=>{ if(v!=null && v!=='') n=i+1; }); return n; }));
  if(dby){ lab('HOME RUNS',Wc*0.18,p*1.4,p*1.2); dg(dby.hr|0,Wc*0.18,p*3.6,p*3.6,p*2.6); lab(dby.lab||'PITCHES LEFT',Wc*0.5,p*1.4,p*1.2); dg(dby.over?'':(dby.tot?dby.left|0:dby.left),Wc*0.5,p*3.6,p*3.6,p*2.6);
    lab(dby.L==='PTS'?'POINTS':'DERBY',Wc*0.82,p*1.4,p*1.2); dg(dby.L==='PTS'?(dby.pts|0):'',Wc*0.82,p*3.6,p*3.6,p*2.6); }
  else { lab('HOME',Wc*0.18,p*1.4,p*1.3); dg((ls[1]&&ls[1].r)|0,Wc*0.18,p*3.6,p*3.6,p*2.6); lab('INNING',Wc*0.5,p*1.4,p*1.2); dg(inn,Wc*0.5,p*3.6,p*2.2,p*2.6); lab('GUEST',Wc*0.82,p*1.4,p*1.3); dg((ls[0]&&ls[0].r)|0,Wc*0.82,p*3.6,p*3.6,p*2.6); }
  const row=[['BALL',d&&!dby?d.b|0:''],['STRIKE',d&&!dby?d.s|0:''],['OUT',d&&!dby?d.o|0:''],['H-E','']];
  row.forEach(([t,v],i)=>{ const cx=Wc*(0.14+i*0.24); lab(t,cx-p*1.1,p*7.2,p*1.0,Wc*0.14); if(t!=='H-E') dg(v,cx+p*1.9,p*7.2,p*1.5,p*1.7); else { dg('',cx+p*1.3,p*7.2,p*1.1,p*1.7); dg('',cx+p*2.6,p*7.2,p*1.1,p*1.7); } });
  B.t.needsUpdate=true; B.n=(B.n|0)+1; }
function lvBoard(){ const S=LV.board, PX=48, c=rCanvas(S.W*PX,S.H*PX), g=c.getContext('2d'), t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  /* lie along the wall (the chord between the board's ends), not square to home: the wall slants here, so a square board tucked its right side behind the wall */
  const off=LV.dep-0.5, ha=S.W/2/LV.R(S.a)*180/Math.PI, [x0,y0]=f65P(S.a-ha,LV.R(S.a-ha)+off), [x1,y1]=f65P(S.a+ha,LV.R(S.a+ha)+off), cx=(x0+x1)/2, cy=(y0+y1)/2, hc=S.h0+S.H/2;
  let nx=y1-y0, ny=-(x1-x0); { const l=Math.hypot(nx,ny); nx/=l; ny/=l; if(nx*cx+ny*cy<0){ nx=-nx; ny=-ny; } }   // outward (away from home)
  const face=new THREE.Mesh(new THREE.PlaneGeometry(S.W,S.H),new THREE.MeshBasicMaterial({map:t})); face.position.copy(W(cx,cy,hc)); face.lookAt(W(cx-nx*10,cy-ny*10,hc)); face.renderOrder=2; scene.add(face);
  const back=new THREE.Mesh(new THREE.BoxGeometry(S.W+0.6,S.H+0.6,0.8),new THREE.MeshLambertMaterial({color:0x1c2a22})); back.position.copy(W(cx+nx*0.45,cy+ny*0.45,hc)); back.lookAt(W(cx-nx*10,cy-ny*10,hc)); scene.add(back);
  LV.brd={c,g,t,p:PX,face}; window.__sweBoard=LV.brd; lvBoardDraw();
  try{ chZadd('lvBoard',face,0,0,1,1,null,()=>c); }catch(e){}
  (window.__every||((f,ms)=>setInterval(f,ms)))(()=>{ try{ if(!document.hidden) lvBoardDraw(); }catch(e){} },500); }
/* the net: black mesh on tall poles, from the top of the walls up to 82 ft, pole to pole, with a side panel where the monster meets the slope */
function lvNet(){ const t=sweNetTex(), L=ctArc(-46,46,LV.dep); t.repeat.set(L/8,(LV.net-20)/8);
  const m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:PARK.day?0.5:0.4,depthWrite:false,side:THREE.DoubleSide,fog:false});
  ctStrip(-46,LV.mA,()=>LV.netOff(-46),a=>LV.netH0(a),()=>LV.net,m,40).renderOrder=1;
  ctStrip(LV.mA,46,()=>LV.netOff(46),a=>LV.netH0(a),()=>LV.net,m,90).renderOrder=1;
  { const t2=sweNetTex(); t2.repeat.set(LV.dep/8,(LV.net-LV.mH)/8); const m2=m.clone(); m2.map=t2; houSide(LV.mA,LV.netOff(-46),LV.netOff(46),()=>LV.mH,()=>LV.net,m2); }
  const steel=new THREE.MeshLambertMaterial({color:0x2c3034,emissive:0x0a0b0c}), P=[];
  const pole=(a,off)=>{ const [x,y]=f65P(a,LV.R(a)+off), p=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.7,LV.net+1,8),steel); p.position.copy(W(x,y,(LV.net+1)/2)); scene.add(p); f65Ob(x,y,LV.netH0(a),LV.net+1,1.3,1.3,'metal','a net pole',{cyl:true}); return W(x,y,LV.net); };
  for(let k=0;k<=5;k++){ const a=-46+(LV.mA+46)*k/5; P.push(pole(a,LV.netOff(-46))); }
  P.push(pole(LV.mA+0.01,LV.netOff(46))); for(let k=1;k<=9;k++){ const a=LV.mA+(46-LV.mA)*k/9; P.push(pole(a,LV.netOff(46))); }
  const Q=[]; for(let i=1;i<P.length;i++) Q.push(P[i-1],P[i]); scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(Q),new THREE.LineBasicMaterial({color:0x1a1c1e}))); }
/* a palm tree card */
function lvPalmTex(seed){ const c=rCanvas(256,512), g=c.getContext('2d'), r=mulberry(seed); g.clearRect(0,0,256,512);
  g.strokeStyle='#7a6248'; g.lineWidth=13; g.lineCap='round'; const lean=(r()-0.5)*30; g.beginPath(); g.moveTo(128,512); g.quadraticCurveTo(128+lean*0.3,300,128+lean,120); g.stroke();
  g.strokeStyle='rgba(60,46,32,.6)'; g.lineWidth=2; for(let y=500;y>130;y-=9){ const f=(512-y)/392, x=128+lean*f*f; g.beginPath(); g.moveTo(x-6,y); g.lineTo(x+6,y-3); g.stroke(); }
  const tx=128+lean, ty=120; for(let k=0;k<11;k++){ const an=-Math.PI+k*Math.PI/10+(r()-0.5)*0.25, L=70+r()*40, dr=0.55+r()*0.3; g.strokeStyle=k%2?'#4f7a2e':'#3f6826'; g.lineWidth=5;
    g.beginPath(); g.moveTo(tx,ty); const ex=tx+Math.cos(an)*L, ey=ty+Math.sin(an)*L*0.5+L*dr*0.6; g.quadraticCurveTo(tx+Math.cos(an)*L*0.5,ty+Math.sin(an)*L*0.5-14,ex,ey); g.stroke();
    for(let j=1;j<10;j++){ const u=j/10, px=tx+(ex-tx)*u, py=ty+(ey-ty)*u-14*Math.sin(u*Math.PI); g.lineWidth=2; g.beginPath(); g.moveTo(px,py); g.lineTo(px+Math.cos(an+1.6)*12*(1-u*0.5),py+10); g.stroke(); g.beginPath(); g.moveTo(px,py); g.lineTo(px+Math.cos(an-1.6)*12*(1-u*0.5),py+10); g.stroke(); } }
  const t=rTex(c,{rep:false}); t.generateMipmaps=true; return t; }
function lvPalm(x,y,H,tex){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex, alphaTest:0.4, transparent:false, toneMapped:false, color:PARK.day?0xffffff:0x3a4240})); sp.center.set(0.5,0); sp.scale.set(H/2,H,1); sp.position.copy(W(x,y,0)); scene.add(sp);
  f65Ob(x,y,0,H*0.78,1.6,1.6,'wood','a palm tree',{cyl:true}); f65Ob(x,y,H*0.7,H*0.95,H*0.35,H*0.35,'leaves','a palm tree',{cyl:true}); }
/* the mountains far past center (purple-grey in the haze; just a dark ridge at night) */
function lvMountains(){ const c=rCanvas(2048,256), g=c.getContext('2d'), r=mulberry(1905); g.clearRect(0,0,2048,256);
  const ridge=(col,amp,base,seed,freq)=>{ const q=mulberry(seed); g.fillStyle=col; g.beginPath(); g.moveTo(0,256); let y=base; for(let x=0;x<=2048;x+=8){ const pk=Math.exp(-Math.pow((x-1000)/260,2))*amp+Math.exp(-Math.pow((x-1500)/180,2))*amp*0.6+Math.exp(-Math.pow((x-420)/220,2))*amp*0.45; y=base-pk-Math.sin(x/freq+seed)*9-q()*3; g.lineTo(x,y); } g.lineTo(2048,256); g.closePath(); g.fill(); };
  ridge(PARK.day?'#b4b6c8':'#0d0e16',130,215,3,57); ridge(PARK.day?'#9c9cb2':'#090a10',70,238,7,41);
  const t=rTex(c,{rep:false}); const m=new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:0.05,depthWrite:false,fog:false,side:THREE.DoubleSide});
  const R=1650, pos=[], uv=[], idx=[], N=60, a0=-55, a1=55; for(let i=0;i<=N;i++){ const a=(a0+(a1-a0)*i/N)*Math.PI/180, x=R*Math.sin(a), y=R*Math.cos(a); pos.push(...W(x,y,-10).toArray(), ...W(x,y,150).toArray()); uv.push(i/N,0,i/N,1); if(i<N){ const k=i*2; idx.push(k,k+2,k+1,k+1,k+2,k+3); } }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx);
  const mesh=new THREE.Mesh(geo,m); mesh.renderOrder=-0.5; scene.add(mesh); }
/* the brick and stucco buildings past the right field foul line (the park's own "city" fronts in DW's pictures) */
function lvBrick(seed,lit){ const c=rCanvas(1024,256), g=c.getContext('2d'), r=mulberry(seed); g.fillStyle='#8a4a36'; g.fillRect(0,0,1024,256);
  for(let y=0;y<256;y+=6) for(let x=(y/6)%2?-8:0;x<1024;x+=16){ const v=(r()-0.5)*24; g.fillStyle=`rgb(${138+v|0},${74+v*0.6|0},${54+v*0.5|0})`; g.fillRect(x+1,y+1,14,4); }
  g.fillStyle='#d8c7a6'; for(let x=0;x<1024;x+=128){ g.fillRect(x,0,14,256); } g.fillRect(0,0,1024,16); g.fillRect(0,232,1024,24);
  for(let x=0;x<1024;x+=128){ const cx=x+71; g.fillStyle=lit?'#f3d9a0':'#2c2a2c'; g.beginPath(); g.moveTo(cx-34,200); g.lineTo(cx-34,110); g.arc(cx,110,34,Math.PI,0); g.lineTo(cx+34,200); g.closePath(); g.fill(); g.strokeStyle='#e6d8bc'; g.lineWidth=5; g.stroke();
    if(lit){ const gr=g.createRadialGradient(cx,60,0,cx,60,30); gr.addColorStop(0,'rgba(255,240,200,.95)'); gr.addColorStop(1,'rgba(255,240,200,0)'); g.fillStyle=gr; g.fillRect(cx-30,30,60,60); } }
  const t=rTex(c,{rep:false}); return new THREE.MeshLambertMaterial({map:t,emissive:lit?0xffffff:0x000000,emissiveMap:lit?t:null,emissiveIntensity:lit?0.35:0}); }
async function lvBuild(){ const r=mulberry(2702), glowTex=PARK.day?null:makeGlow(); await treesReady('grif');
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(PARK.day?0xb3a58a:0x14120e); }catch(e){}
  { const dirt=new THREE.MeshLambertMaterial({map:rTex(aubNoiseCanvas(256,256,'#b9a888',0.16,7)),color:PARK.day?0xffffff:0x2a2620}); aubGround(-62,62,()=>0.3,()=>1300,0.05,dirt,124,30); }   // desert gravel beyond the walls
  const wood=lvWood(), slope=lvSlopeMat(), cap=new THREE.MeshLambertMaterial({color:0x226b3a,side:THREE.DoubleSide});
  /* the monster's back and top, so it reads as a thick wall */
  ctStrip(-45.6,LV.mA,()=>2.2,()=>0,()=>LV.mH,wood,40); houBank(-45.6,LV.mA,0,2.2,()=>LV.mH+0.02,cap,40);
  /* the slope, the back wall, its cap, and the side walls where the height steps */
  houBank(LV.mA,45.6,0.8,LV.dep,(a,d)=>LV.sH(a,d),slope,140);
  for(const [a0,a1] of [[LV.mA,LV.cA],[LV.cA,LV.rA],[LV.rA,45.6]]){ ctStrip(a0,a1,()=>LV.dep,a=>LV.sH(a,LV.dep)-0.2,a=>LV.top(a),wood,Math.max(8,Math.round((a1-a0)*2))); ctStrip(a0,a1,()=>LV.dep+0.6,()=>0,a=>LV.top(a),wood,Math.max(8,Math.round((a1-a0)*2))); houBank(a0,a1,LV.dep,LV.dep+0.6,a=>LV.top(a)+0.02,cap,Math.max(8,Math.round((a1-a0)*2))); }
  houSide(LV.mA,0,LV.dep+0.6,(a,d)=>Math.min(LV.mH,LV.sH(a,d)),()=>LV.mH,wood);   // the monster's end, closing off the slope
  for(const a of [LV.cA,LV.rA]){ const L=a-0.01, Rr=a+0.01, lo=Math.min(LV.top(L),LV.top(Rr)), hi=Math.max(LV.top(L),LV.top(Rr));   // the step between two back wall heights
    houSide(a,0.8,LV.dep,(aa,d)=>Math.min(LV.sH(L,d),LV.sH(Rr,d)),(aa,d)=>Math.max(LV.sH(L,d),LV.sH(Rr,d))+0.01,wood); houSide(a,LV.dep,LV.dep+0.6,()=>lo,()=>hi,wood); }
  houSide(45.6,0,LV.dep+0.6,(a,d)=>0,(a,d)=>d<LV.dep?LV.sH(45,d):LV.top(45),wood);   // the end at the right field pole
  /* a yellow line along the bottom of the back wall like the picture, and our signs on the low wall */
  { const yl=new THREE.MeshBasicMaterial({color:0x111111,side:THREE.DoubleSide});   /* DW 2026-12-21: black, not yellow (yellow up there looked like a home run line) */ ctStrip(LV.mA,45.6,()=>LV.dep-0.06,a=>LV.sH(a,LV.dep)+0.2,a=>LV.sH(a,LV.dep)+0.75,yl,80); }
  lvWallSign(-6,16,4.4,(g,w,h)=>{ g.fillStyle='#0b2a5c'; g.fillRect(0,0,w,h); g.strokeStyle='#c8102e'; g.lineWidth=h*0.08; g.strokeRect(h*0.06,h*0.06,w-h*0.12,h-h*0.12); ctFit(g,'DW\u2019S SLOWPITCH 27',w/2,h*0.54,w*0.9,h*0.58,'900','#ffffff'); });
  lvWallSign(13,16,4.4,(g,w,h)=>{ g.fillStyle='#14245c'; g.fillRect(0,0,w,h); g.strokeStyle='#d62128'; g.lineWidth=h*0.08; g.strokeRect(h*0.06,h*0.06,w-h*0.12,h-h*0.12); const rh=h*0.42, rw=rh*1.42, cx=h*0.62; g.fillStyle='#ff0000'; g.fillRect(cx-rw/2,h/2-rh/2,rw,rh); g.fillStyle='#fff'; g.beginPath(); g.moveTo(cx-rh*0.18,h/2-rh*0.26); g.lineTo(cx+rh*0.3,h/2); g.lineTo(cx-rh*0.18,h/2+rh*0.26); g.closePath(); g.fill(); ctFit(g,'SW48 on YouTube',w*0.58,h*0.54,w*0.68,h*0.5,'900','#ffffff'); });
  lvWallSign(-33,18,4.6,(g,w,h)=>{ g.fillStyle='#f4f2ea'; g.fillRect(0,0,w,h); g.strokeStyle='#c8102e'; g.lineWidth=h*0.08; g.strokeRect(h*0.06,h*0.06,w-h*0.12,h-h*0.12); ctFit(g,'LAS VEGAS',w/2,h*0.54,w*0.88,h*0.62,'900','#1a3f8a'); });
  /* things that stop a ball: the slope and back wall are in lvGone; the scoreboard sits on the back wall */
  lvBoard(); lvNet(); lvMountains(); lvArc();
  for(const [a,off] of LV.poles) sweLightPole(a,off,96,glowTex);
  /* palms and desert trees behind the net, a tree line far off */
  const palm=[lvPalmTex(11),lvPalmTex(12),lvPalmTex(13)];
  for(let k=0;k<16;k++){ const a=-58+k*7.5+r()*3, off=LV.dep+30+r()*70, [x,y]=f65P(a,LV.R(Math.max(-45,Math.min(45,a)))+off); lvPalm(x,y,40+r()*20,palm[k%3]); }
  for(let k=0;k<20;k++){ const a=-60+k*6+r()*3, off=LV.dep+60+r()*90, [x,y]=f65P(a,LV.R(Math.max(-45,Math.min(45,a)))+off); aubTree(x,y,0.95+r()*0.4,900+k); }
  for(let k=0;k<26;k++){ const a=-62+k*4.8+r()*2, off=420+r()*300, [x,y]=f65P(a,LV.R(Math.max(-45,Math.min(45,a)))+off); if(r()<0.45) lvPalm(x,y,45+r()*25,palm[k%3]); else aubTree(x,y,1.3+r()*0.5,950+k); }
  F65.obs.push(...AUB.obs.splice(0));
  /* the buildings past right field (foul ground), facing the field */
  { const mat=lvBrick(31,!PARK.day), side=new THREE.MeshLambertMaterial({color:0x8a4a36}), top=new THREE.MeshLambertMaterial({color:0x6d6458});
    for(const [a,off,w,h] of [[52,70,110,30],[62,60,120,34],[73,40,110,28]]){ const [x,y]=f65P(a,LV.R(45)+off), m=new THREE.Mesh(new THREE.BoxGeometry(w,h,24),[side,side,top,top,mat,side]); m.position.copy(W(x,y,h/2)); m.lookAt(W(0,60,h/2)); scene.add(m); f65Ob(x,y,0,h,w,24,'concrete','the building'); }
    const tw=new THREE.Mesh(new THREE.BoxGeometry(18,52,18),[side,side,top,top,mat,side]); const [x,y]=f65P(57,LV.R(45)+66); tw.position.copy(W(x,y,26)); tw.lookAt(W(0,60,26)); scene.add(tw); }
  window.__chCleared=lvCleared; }
/* DW 2026-12-21: the white half arc round the infield, behind the infielders, from the 3rd base line to the 1st base line (85 ft round the pitcher's circle) */
function lvArc(){ const R=LV_ARC, cy=50, LW=0.6; let a1=0; for(let a=0;a<Math.PI;a+=0.0005){ const X=R*Math.sin(a), Y=cy+R*Math.cos(a); if(X>=Y){ a1=a; break; } }
  const pos=[], idx=[], N=220; for(let i=0;i<=N;i++){ const a=-a1+2*a1*i/N; for(const r of [R-LW/2,R+LW/2]) pos.push(...W(r*Math.sin(a),cy+r*Math.cos(a),0.045).toArray()); if(i<N){ const k=i*2; idx.push(k,k+2,k+1,k+1,k+2,k+3); } }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx);
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xe2e2db,transparent:true,opacity:0.92,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})); m.renderOrder=3; scene.add(m); }
function lvFlagO(){ const a=27, [x,y]=f65P(a,LV.R(a)+LV.dep+16); f65Ob(x,y,0,74,1.3,1.3,'metal','the flag pole',{cyl:true}); return {px:x, py:y, poleH:74}; }
/* the live call: "He cleared the Green Monster!" over the left field wall */
function lvCleared(path){ if(!path||path.length<2) return null;
  for(let i=1;i<path.length;i++){ const [x0,y0,z0]=path[i-1], [x1,y1,z1]=path[i], a=Math.atan2(x1,y1)*180/Math.PI, r0=Math.hypot(x0,y0), r1=Math.hypot(x1,y1);
    if(a<LV.mA && a>=-45.5){ const R=LV.R(a)+1; if(r0<R && r1>=R && z0+(z1-z0)*(R-r0)/(r1-r0)>LV.mH) return 'the Green Monster'; } }
  return null; }
/* where a ball over the wall meets something: a light pole, palm or building (F65.obs); the net (drops behind the wall); the slope or the back wall (bounces) */
function lvGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]), aA=Math.atan2(A.x,A.y)*180/Math.PI, aB=Math.atan2(B.x,B.y)*180/Math.PI, rA=Math.hypot(A.x,A.y), rB=Math.hypot(B.x,B.y);
    const lerp=(f,what)=>({i, t:A.t+(B.t-A.t)*f, x:A.x+(B.x-A.x)*f, y:A.y+(B.y-A.y)*f, h:A.h+(B.h-A.h)*f, what, dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]});
    if(!noObs && rB>150) for(const ob of F65.obs){ for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; if(f65ObHit(ob,x,y,h)) return Object.assign(lerp(f,ob.name),{ob:true,sound:ob.sound}); } }
    if(Math.abs(aB)>46.2) continue;
    const dA=rA-LV.R(aA), dB=rB-LV.R(aB), cross=D=>(dA<D && dB>=D)?(D-dA)/Math.max(1e-6,dB-dA):-1, hAt=f=>A.h+(B.h-A.h)*f, aAt=f=>aA+(aB-aA)*f;
    if(aB<LV.mA){ const f=cross(LV.netOff(aB)); if(f>=0 && hAt(f)<=LV.net && hAt(f)>=LV.mH-0.5) return Object.assign(lerp(f,'the net'),{lv:'net'}); continue; }
    if(dB>=0.8 && dB<=LV.dep && B.h<=LV.sH(aB,dB)) return Object.assign(lerp(1,'the slope'),{lv:'slope',h:LV.sH(aB,dB)});
    { const f=cross(LV.dep); if(f>=0){ const h=hAt(f), a=aAt(f); if(h<=LV.top(a)){ const S2=LV.board, inB=Math.abs(a-S2.a)<=S2.W/2/LV.R(a)*180/Math.PI && h>=S2.h0 && h<=S2.h0+S2.H; return Object.assign(lerp(f,inB?'the scoreboard':'the back wall'),{lv:'back'}); } } }
    { const f=cross(LV.dep+0.6); if(f>=0){ const h=hAt(f), a=aAt(f); if(h>LV.top(a)-0.5 && h<=LV.net) return Object.assign(lerp(f,'the net'),{lv:'net'}); } } }
  return null; }
/* the bounce: off the slope or the back wall (wood) the ball springs back and may bounce again on the slope or come back over the low wall onto the field;
   into the net it loses its speed and drops straight down behind the wall (DW) */
function lvBounce(fl,g){ const S=fl.samples, keep=S.slice(0,g.i).concat([Object.assign({},S[g.i],{x:g.x,y:g.y,h:g.h,t:g.t})]), [dx,dy,dh,dt]=g.dir, E=0.42, RUB=0.72, net=g.lv==='net';
  let x=g.x, y=g.y, h=g.h, t=g.t, vx=dx/Math.max(0.005,dt), vy=dy/Math.max(0.005,dt), vz=dh/Math.max(0.005,dt); const imp=[{t, kind:net?'net':g.what==='the scoreboard'?'metal':'lvwood', v:Math.hypot(vx,vy,vz)}];
  const radial=()=>{ const r=Math.hypot(x,y)||1; return [x/r,y/r]; };
  const slopeN=a=>{ const s=(LV.sTop(a)-fenceH(Math.max(-45,Math.min(45,a)))-0.4)/(LV.dep-0.8), nl=Math.hypot(s,1); return [-s/nl,1/nl]; };
  const offSlope=a=>{ const [ux,uy]=radial(), vr=vx*ux+vy*uy, vtg=-vx*uy+vy*ux, [nr,nz]=slopeN(a), vn=vr*nr+vz*nz; if(vn>=0) return; let r2=(vr-vn*nr)*RUB-E*vn*nr, z2=(vz-vn*nz)*RUB-E*vn*nz; const t2=vtg*RUB; vx=r2*ux-t2*uy; vy=r2*uy+t2*ux; vz=z2; };
  const offWall=(k)=>{ const [ux,uy]=radial(), vr=vx*ux+vy*uy; if(vr*k<=0) return; vx-=(1+E)*vr*ux; vy-=(1+E)*vr*uy; vx*=0.85; vy*=0.85; };
  if(net){ const [ux,uy]=radial(); vx=ux*2.5; vy=uy*2.5; vz=Math.min(0,vz*0.1); }
  else if(g.lv==='slope') offSlope(Math.atan2(x,y)*180/Math.PI); else offWall(1);
  let nB=1, rest=false;
  for(let k=0;k<800 && !rest;k++){ const st=0.02; t+=st; vz-=32.2*st; const px=x, py=y; x+=vx*st; y+=vy*st; h+=vz*st;
    const a=Math.atan2(x,y)*180/Math.PI, R=LV.R(a), d=Math.hypot(x,y)-R, dP=Math.hypot(px,py)-R;
    if(Math.abs(a)>46.2){ if(h<=0){ h=0; rest=true; } keep.push({x,y,h,t}); continue; }
    if(net){ if(h<=0){ h=0; rest=true; } else if(a>=LV.mA && d<=LV.dep+0.6 && d>=LV.dep && h<=LV.top(a)){ x=px; y=py; } keep.push({x,y,h,t}); continue; }
    if(dP>=0 && d<0 && h<fenceH(a)){ x=px; y=py; const v0=Math.hypot(vx,vy); offWall(-1); if(v0>5 && nB<6){ imp.push({t,kind:'lvwood',v:v0}); nB++; } else { vx=0; vy=0; } }   // dropped down behind the low wall: off its back
    else if(d<0){ if(h<=0){ h=0; if(Math.abs(vz)>6 && nB<6){ vz=-vz*0.4; vx*=0.62; vy*=0.62; nB++; imp.push({t,kind:'grass',v:Math.abs(vz)}); } else rest=true; } }
    else if(a>=LV.mA && d>=0 && d<=LV.dep && h<=LV.sH(a,d)){ h=LV.sH(a,d); const sp=Math.hypot(vx,vy,vz); if(sp>7 && nB<6){ imp.push({t,kind:'lvwood',v:sp}); offSlope(a); nB++; } else { const s=slopeN(a); vx*=0.9; vy*=0.9; vz=0; const [ux,uy]=radial(); vx-=ux*1.2; vy-=uy*1.2; if(Math.hypot(vx,vy)<1.5 && k>60) rest=true; } }
    else if(a>=LV.mA && dP<LV.dep && d>=LV.dep && h<=LV.top(a)){ x=px; y=py; offWall(1); imp.push({t,kind:'lvwood',v:Math.hypot(vx,vy)}); nB++; }
    else if(a<LV.mA && dP<0.3 && d>=0 && h<LV.mH){ x=px; y=py; offWall(1); }
    else if(h<=0){ h=0; rest=true; }
    keep.push({x,y,h,t}); }
  fl.samples=keep; if(net) fl.netHit=true; else if(g.what==='the scoreboard') fl.chStop='the scoreboard';
  fl.impacts=(fl.impacts||[]).filter(m=>m.t<=g.t-0.01).concat(imp).sort((a,b)=>a.t-b.t); delete fl.goneT; delete fl.goneIn;
  if(fl.landed) fl.landed=Object.assign({},fl.landed,{t}); fl.hop2=null; }
/* ==== cin 2026-12-22 (DW "Make real 3d Cincy field with these beautiful real trees. Match the artificial turf infield and grass outfield exactly.
   Have the banners be our banners. SW48, SoftballCenter, Mid America Ballyard ... logo in center field. Fences are 300-305-320-305-300. Have them bow out.
   Put the Dreams scoreboard behind the right field fence. Make the trees hitable"): built from his behind-the-plate picture.
   The ground is drawn from measurements of that picture (camera solved from the plate, bases and rubber): red turf paths 3.2 ft each side of the line,
   a 9.7 ft red circle at home, the red band 54 to 106 ft from the rubber, a red pitcher's circle, green turf inside and in foul ground, real grass beyond.
   The trees are his own trees, cut out and stood up in 3D behind the fence (each stops a ball); the tree line past left and center and the wooded hill
   are the picture itself. A 7 ft chain link fence like the real one. cin = day, cin2 = night (lights on, trees and hill dark). ==== */
const CIN={ line:130, prof:[61.1, 64.1, 66.8, 57.9, 53.2, 51.7, 56.2, 63.6, 59.7, 56.2, 55.4, 56.5, 53.9, 58.6, 58.4, 57.1, 55.9, 58.6, 59.9, 64.5, 60.6, 55.4, 68.0, 68.7, 58.9, 58.1, 55.2, 63.1, 59.4, 60.4, 58.9, 58.2, 56.2, 58.9, 60.9, 53.7, 48.6, 45.1, 43.4, 40.4, 35.3, 31.3, 33.5, 34.0, 26.8, 24.9, 23.4, 24.1, 26.3, 23.1, 23.1, 23.6, 23.7, 22.9, 25.6, 25.6, 23.4, 23.2, 24.9, 26.6, 28.4, 24.6, 24.7], ban:[], k:1 };
CIN.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
/* 300-305-320-305-300 as one smooth bow, no corners */
function cinFr(a){ const x=Math.min(45,Math.abs(a)), H=22.5, h=(p0,p1,m0,m1,t)=>{ const q=t*t, c=q*t; return (2*c-3*q+1)*p0+(c-2*q+t)*H*m0+(3*q-2*c)*p1+(c-q)*H*m1; };
  return x<=H ? h(320,305,0,-1/3,x/H) : h(305,300,-1/3,0,(x-H)/H); }
/* cinturf 2026-12-22 (DW "Can you use the actual turf in the picture like you did the trees?"): the fibres are cut from his picture (cin_tg green turf, cin_tr red turf,
   seamless 42.7 ft tiles the ground shader lays down), and every worn, faded and scuffed spot of the real field is put back where it is (cin_tw infield, cin_to outfield: his picture
   turned flat, as a ratio to the plain turf colour, 128 = unchanged). The outfield grass is too far off in the picture for blades, so it gets his turf's grain. */
const CIN_PIX={};
async function cinPix(k){ if(CIN_PIX[k]) return CIN_PIX[k]; await cinJs(); const im=new Image(); im.src=window.__MEDIA['cin_'+k]; await im.decode(); const c=rCanvas(im.naturalWidth,im.naturalHeight), g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0); return CIN_PIX[k]={w:c.width,h:c.height,d:g.getImageData(0,0,c.width,c.height).data}; }
async function cinTurfTex(k){ const t=await loadTex(window.__MEDIA['cin_'+k]); t.colorSpace=THREE.NoColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=renderer.capabilities.getMaxAnisotropy(); t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.needsUpdate=true; return t; }
async function cinPaint(t,ext){ const tw=await cinPix('tw'), to=await cinPix('to'); if(!R_.tg){ R_.tg=await cinTurfTex('tg'); R_.tr=await cinTurfTex('tr'); }
  const img=t.image, w=img.width, h=img.height, c=rCanvas(w,h), g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data, kx=(ext[1]-ext[0])/w, ky=(ext[3]-ext[2])/h, S2=Math.SQRT1_2;
  const RED=[193,113,102], TURF=[116,143,105], GRASS=[118,152,102], PW=3.2, RO=106, hs=(i,j)=>{ let q=(Math.imul(i,374761393)+Math.imul(j,668265263))|0; q=Math.imul(q^(q>>>13),1274126177); return ((q^(q>>>16))>>>0)/4294967295; };
  const vn=(x,y)=>{ const i=Math.floor(x), j=Math.floor(y), fx=x-i, fy=y-j, u=fx*fx*(3-2*fx), v=fy*fy*(3-2*fy); return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v; };
  const aa=Math.max(kx,ky)*0.6, cov=s=>s<=-aa?0:s>=aa?1:(s+aa)/(2*aa), wr=[1,1,1];   // s = feet inside the edge
  const wear=(M,x,y)=>{ if(x<0||y<0||x>=M.w-1||y>=M.h-1){ wr[0]=wr[1]=wr[2]=1; return; } const i=x|0, j=y|0, u=x-i, v=y-j, a=(j*M.w+i)*4, b=a+M.w*4, D=M.d; for(let q=0;q<3;q++) wr[q]=((D[a+q]*(1-u)+D[a+4+q]*u)*(1-v)+(D[b+q]*(1-u)+D[b+4+q]*u)*v)/128; };
  for(let y=0,i=0;y<h;y++){ const Y=ext[3]-(y+0.5)*ky; for(let x=0;x<w;x++,i+=4){ const X=ext[0]+(x+0.5)*kx, ax=Math.abs(X), r=Math.hypot(X,Y), rm=Math.hypot(X,Y-50), off=(ax-Y)*S2, along=(ax+Y)*S2;
      const inf=Math.min((127-ax-Y)*S2,115-Y,Math.hypot(ax-66.8,Y-67.9)-13.7);   // the green infield: straight sides past the bases, a flat top behind second, a bite by first and third, as in the picture
      let s=9.7-Math.hypot(X,Y-0.5);                                    // round home
      s=Math.max(s,Math.min(PW-Math.abs(off),along,RO-rm));             // the base paths, out to the end of the band
      s=Math.max(s,Math.min(-inf,RO-rm,PW-off,along));                  // the band behind the bases
      s=Math.max(s,9-Math.hypot(X,Y-57));                               // the pitcher's circle
      const red=cov(s), tf=cov(off>PW-0.01?150-r:RO-rm);                // turf inside the band and in foul ground, grass beyond
      let e=Math.max(0,Math.min(1,(r-12)/28)); e=1+0.095*e*e*(3-2*e);   // his bases are 68.5 ft, ours 75
      if(tf>0.5||red>0.5) wear(tw,(X/e+56)*8-0.5,(110-Y/e)*8-0.5); else wear(to,(X/1.055+230)*2-0.5,(330-Y/1.055)*2-0.5);
      const gm=tf>=1?1:0.93+0.07*vn(X/38+40,Y/38+40)+0.05*vn(X/9+80,Y/9+80)+0.03*vn(X/2.2+300,Y/2.2+300)-(Y>ax&&r>296?Math.max(0,Math.min(1,(r-CIN.R(Math.atan2(X,Y)*57.29578))/3))*(0.04+0.17*vn(X/17+11,Y/17+11)+0.10*vn(X/4+50,Y/4+50)):0), f=0.985+0.03*hs(x,y);
      for(let q=0;q<3;q++){ const G=GRASS[q]*gm, U=G+(TURF[q]-G)*tf; d[i+q]=(U+(RED[q]-U)*red)*wr[q]*f; } d[i+3]=255; } }
  g.putImageData(im,0,0); t.image=c; t.needsUpdate=true; }
/* a painted logo lying on the ground */
function cinDecal(tex,x,y,w,h,op){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:op||0.94,color:PARK.day?0xffffff:0xd8dad8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
  m.rotation.x=-Math.PI/2; m.position.copy(W(x,y,0.03)); m.renderOrder=2; scene.add(m); return m; }
async function cinJs(){ const M=window.__MEDIA||(window.__MEDIA={}); if(!M.cin_near) await new Promise(res=>window.__loadJS('media/cincy.js'+window.__AV('media/cincy.js'),res,res)); return M; }
async function cinMedia(){ const M=await cinJs(), T={}; await Promise.all(Object.keys(M).filter(k=>k.startsWith('cin_')&&!/^cin_t[grwo]$/.test(k)).map(async k=>{ const t=await loadTex(M[k]); t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; T[k.slice(4)]=t; })); return T; }
/* a strip of the picture standing in an arc, u across its angles, bottom on the ground */
function cinTint(m,r,g,b,n){ if(!PARK.day){ n=n||0.33; r*=n*0.94; g*=n; b*=n*1.02; } m.material.color.setRGB(Math.pow(r,2.2),Math.pow(g,2.2),Math.pow(b,2.2)); return m; }   /* gains measured against the picture */
function cinStrip(tex,a0,a1,rf,h0,h1,at,u0,u1){ u0=u0||0; if(u1==null) u1=1; const N=96, pos=[], uv=[], idx=[]; for(let i=0;i<=N;i++){ const a=a0+(a1-a0)*i/N, [x,y]=f65P(a,rf(a)); pos.push(...W(x,y,h0).toArray(), ...W(x,y,h1).toArray()); const u=u0+(u1-u0)*i/N; uv.push(u,0,u,1); if(i<N){ const k=i*2; idx.push(k,k+2,k+1,k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,alphaTest:at||0.45,side:THREE.DoubleSide,toneMapped:false,fog:false})); scene.add(m); return m; }
/* one of his trees: stands upright facing home; its trunk and its leaves stop a ball. tx = where the trunk meets the ground across the picture, can = how far up the leaves start */
const CIN_TREE={t0: {w: 447.0, h: 704.0, tx: 0.403, can: 0.09}, t1: {w: 379.0, h: 1049.0, tx: 0.515, can: 0.0}, t2: {w: 532.0, h: 1105.0, tx: 0.554, can: 0.0}, t3: {w: 352.0, h: 1087.0, tx: 0.451, can: 0.08}, t4: {w: 360.0, h: 977.0, tx: 0.475, can: 0.12}, t5: {w: 395.0, h: 985.0, tx: 0.457, can: 0.08}, big: {w: 1142.5, h: 1360.0, tx: 0.564, can: 0.18}, m0: {w: 423.0, h: 595.0, tx: 0.503, can: 0.26}, m1: {w: 238.0, h: 519.0, tx: 0.142, can: 0.43}, m2: {w: 300.0, h: 488.0, tx: 0.54, can: 0.41}};
function cinTree(T,k,a,off,ft,flip){ const M=CIN_TREE[k], w=M.w*ft, h=M.h*ft, [x,y]=f65P(a,CIN.R(a)+off), th=Math.atan2(x,y), ux=Math.cos(th), uy=-Math.sin(th), tx=(0.5-M.tx)*w*(flip?-1:1);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:T[k],alphaTest:0.45,side:THREE.DoubleSide,toneMapped:false,fog:false})); const cx=x+ux*tx, cy=y+uy*tx;
  m.position.copy(W(cx,cy,h/2-0.4)); m.rotation.y=-th; if(flip) m.scale.x=-1; cinTint(m,...(k==='big'?[0.74,0.87,0.80]:k[0]==='m'?[0.80,0.92,0.88]:[0.84,0.99,0.97])); scene.add(m);
  f65Ob(x,y,0,h*Math.max(0.25,M.can),3.4,3.4,'wood','a tree',{cyl:true}); f65Ob(cx,cy,h*Math.max(0.10,M.can),h*0.97,w*0.8,Math.min(26,w*0.5),'leaves','a tree'); }
/* the banners wired to the chain link (DW 2026-12-22 "put a mid america ballyard banner in left, center and right and just two softball center and two SW48 logos total") */
/* DW 2026-12-22: the center field banner 40 ft over toward right, out from behind the pitcher; the 320 sign took the other side of center */
const CIN_BAN=[[-38,18,'sbc'],[-29.5,21,'mab'],[-13.5,18,'sw48'],[7.2,21,'mab'],[13.5,18,'sbc'],[29.5,21,'mab'],[38,18,'sw48']];
function cinBanAt(a,h){ for(const [b,w,k] of CIN_BAN) if(h>=0.4 && h<=6.7 && Math.abs(a-b)*Math.PI/180*CIN.R(b)<=w/2) return k==='sbc'?'the Softball Center banner':k==='sw48'?'the SW48 banner':'the Mid-America Ballyard banner'; return null; }
function cinSign(a,w,h,z,draw){ const p=48, c=rCanvas(w*p,h*p); draw(c.getContext('2d'),c.width,c.height,p); const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter;
  const [x,y]=f65P(a,CIN.R(a)-0.75), m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,color:PARK.day?0xf2f2f2:0xd6d6d2})); m.position.copy(W(x,y,z)); const e=0.8, [xa,ya]=f65P(a-e,CIN.R(a-e)), [xb,yb]=f65P(a+e,CIN.R(a+e)); m.lookAt(W(x+(yb-ya),y-(xb-xa),z)); scene.add(m); return m; }   // hangs flat along the fence
async function cinSigns(T){ await teamBansReady(); const logo=T.logo&&T.logo.image;
  for(const [a,w,k] of CIN_BAN) cinSign(a,w,5.8,3.55,(g,Wc,Hc,p)=>{ if(k!=='mab'){ teamBan(g,0,0,Wc,Hc,k==='sbc'?0:6,p); return; }
    g.fillStyle='#ffffff'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#12213f'; g.lineWidth=p*0.45; g.strokeRect(p*0.22,p*0.22,Wc-p*0.44,Hc-p*0.44); if(!logo) return; g.imageSmoothingQuality='high';
    const lh=Hc-p*0.9, lw=lh*logo.width/logo.height, tx=p*0.8+lw+p*0.4, tw=Wc-tx-p*0.8; g.drawImage(logo,p*0.8,p*0.45,lw,lh); ctFit(g,'MID-AMERICA',tx+tw/2,Hc*0.33,tw,Hc*0.36,'900','#12213f'); ctFit(g,'BALLYARD',tx+tw/2,Hc*0.69,tw,Hc*0.40,'900','#c8102e'); });
  for(const [a,n] of [[-43.4,300],[-22.5,305],[-5.4,320],[22.5,305],[43.4,300]]) cinSign(a,7,4.6,3.9,(g,Wc,Hc,p)=>{ g.fillStyle='#12213f'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#b5a36a'; g.lineWidth=p*0.2; g.strokeRect(p*0.2,p*0.2,Wc-p*0.4,Hc-p*0.4); ctFit(g,String(n),Wc/2,Hc*0.54,Wc*0.84,Hc*0.78,'bold','#ffffff'); }); }
/* fence posts and a top rail like the picture's dark chain link */
function cinPosts(){ const mat=new THREE.MeshLambertMaterial({color:0x23282a}), H=fenceH(0), g=new THREE.CylinderGeometry(0.14,0.14,H,6), n=58, I=new THREE.InstancedMesh(g,mat,n+1), M=new THREE.Matrix4(); for(let i=0;i<=n;i++){ const a=-45+90*i/n, [x,y]=f65P(a,fenceR(a)+0.15), p=W(x,y,H/2); I.setMatrixAt(i,M.makeTranslation(p.x,p.y,p.z)); } scene.add(I); cinRails(mat); }
/* the fence goes on in foul ground: posts every 10 ft and a rail along the top (cin and pif) */
function cinRails(mat){ const M=new THREE.Matrix4(), H=fenceH(0);
  const run=(L,h)=>{ const P=[]; for(let k=1;k<L.length;k++){ const [x0,y0]=L[k-1], [x1,y1]=L[k], d=Math.hypot(x1-x0,y1-y0), m=Math.max(1,Math.round(d/10)); for(let i=k>1?1:0;i<=m;i++) P.push(W(x0+(x1-x0)*i/m,y0+(y1-y0)*i/m,h/2)); const A=W(x0,y0,h), B=W(x1,y1,h), r=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,d,6),mat); r.position.copy(A).add(B).multiplyScalar(0.5); r.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize()); scene.add(r); }
    const J=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14,0.14,h,6),mat,P.length); P.forEach((p,i)=>J.setMatrixAt(i,M.makeTranslation(p.x,p.y,p.z))); scene.add(J); };
  run([...WALLS.left,...WALLS.back,...WALLS.right],4); for(const side of [WALLS.left[0],WALLS.right[WALLS.right.length-1]]){ const s=Math.sign(side[0]), p=POLE_D(s)/Math.SQRT2; run([[s*p,p],side],H); } }
/* the shade under the trees in right */
function cinShade(){ const c=rCanvas(1024,512), g=c.getContext('2d'), r=mulberry(513); g.clearRect(0,0,1024,512);
  for(let k=0;k<900;k++){ const x=r()*1024, y=60+r()*400, q=8+r()*34; g.fillStyle=`rgba(14,26,12,${0.10+r()*0.22})`; g.beginPath(); g.ellipse(x,y,q*1.6,q*0.7,r()*3,0,Math.PI*2); g.fill(); }
  // the shade starts gradually: patchy at the center field end, soft along the fence and at the back
  g.globalCompositeOperation='destination-out'; for(const [x0,y0,x1,y1] of [[0,0,210,0],[0,512,0,455],[0,0,0,110]]){ const q=g.createLinearGradient(x0,y0,x1,y1); q.addColorStop(0,'rgba(0,0,0,1)'); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.fillRect(0,0,1024,512); }
  for(let k=0;k<70;k++){ const x=r()*260, y=r()*512, q=10+r()*30; g.fillStyle=`rgba(0,0,0,${0.25+r()*0.4})`; g.beginPath(); g.ellipse(x,y,q*1.5,q*0.8,r()*3,0,Math.PI*2); g.fill(); } g.globalCompositeOperation='source-over';
  const t=rTex(c,{rep:false}); const N=40, pos=[], uv=[], idx=[]; for(let i=0;i<=N;i++){ const a=1+(56-1)*i/N; for(const [q,v] of [[4,0],[100,1]]){ const [x,y]=f65P(a,CIN.R(a)+q); pos.push(...W(x,y,0.12).toArray()); uv.push(i/N,v); } if(i<N){ const k=i*2; idx.push(k,k+2,k+1,k+1,k+2,k+3); } }
  const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); G.setIndex(idx); const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})); m.renderOrder=1; scene.add(m); }
/* a light pole like the picture's: a slim steel pole with a crossarm of four round floodlights (off in the daytime, lit at night) */
function cinLight(a,off,H,glow){ const [x,y]=f65P(a,CIN.R(a)+off), steel=new THREE.MeshLambertMaterial({color:0x8b9298,emissive:0x101214}), dark=new THREE.MeshLambertMaterial({color:0x4d545a}), lens=glow?new THREE.MeshBasicMaterial({color:0xfffcf2,fog:false}):new THREE.MeshLambertMaterial({color:0xdfe6ea,emissive:0x30363a}), lit=(s,w,h,o)=>{ const q=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0xf4f7ff,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})); q.position.set(s,H+0.4,2.2); q.scale.set(w,h,1); G.add(q); return q; };
  const G=new THREE.Group(); G.position.copy(W(x,y,0)); G.rotation.y=-Math.atan2(x,y); const add=(g,m,px,py,pz,rx,rz)=>{ const q=new THREE.Mesh(g,m); q.position.set(px,py,pz); if(rx) q.rotation.x=rx; if(rz) q.rotation.z=rz; G.add(q); };
  add(new THREE.CylinderGeometry(0.42,0.85,H,10),steel,0,H/2,0); add(new THREE.BoxGeometry(11,0.4,0.4),steel,0,H-0.5,0);
  for(const s of [-4.8,-1.7,1.7,4.8]){ add(new THREE.CylinderGeometry(1.25,0.7,1.5,14),dark,s,H+0.7,0.5,Math.PI/2+0.45); add(new THREE.CylinderGeometry(1.12,1.12,0.1,14),lens,s,H+0.36,1.22,Math.PI/2+0.45); if(glow) lit(s,11,11,0.9); }
  scene.add(G); lampAdd(x,y,H-1,H+2.2,12.5,2.5,'a light pole'); if(glow) LAMPS[LAMPS.length-1].glow=lit(0,64,46,0.55); f65Ob(x,y,0,H,1.9,1.9,'metal','a light pole',{cyl:true}); f65Ob(x,y,H-1,H+2.2,12.5,2.5,'metal','a light pole'); }
function cinFlagO(){ const a=-9.5, [x,y]=f65P(a,CIN.R(a)+9); f65Ob(x,y,0,56,1.3,1.3,'metal','a flag pole',{cyl:true}); return {px:x, py:y, poleH:56}; }
async function cinBuild(){ const T=await cinMedia();
  try{ const G=window.__outerGround; if(G) G.material.color.setHex(PARK.day?0x93b07b:0x0b100b); }catch(e){}
  { const grass=new THREE.MeshLambertMaterial({map:rTex(aubNoiseCanvas(256,256,'#7f9d63',0.16,7))}); if(PARK.day) grass.color.setRGB(1.75,1.75,2.3); else grass.color.setRGB(0.16,0.19,0.17); aubGround(-66,66,()=>0.3,()=>900,0.05,grass,120,30); aubGround(-180,180,()=>-210,()=>900,-0.18,grass,120,30); }
  cinTint(cinStrip(T.hill,-64,64,()=>700,0,170),0.88,1,1.05,0.11); { const RN=a=>CIN.R(a)+CIN.line, nr=(q,h,...u)=>cinTint(cinStrip(q,u[0],u[1],RN,0,h,0.45,u[2],u[3]),0.9,1,1.05,0.22);
    if(T.nearc){ nr(T.near,86,-64,-22,0,42/128); nr(T.nearc,75.25,-22,13,0,1); nr(T.near,86,13,64,77/128,1); } else nr(T.near,86,-64,64,0,1); }   // cinclear 2026-12-22 (DW "make the trees right in center a little clearer"): center field in twice the detail
  cinShade();
  for(const s of [-1,1]){ cinTint(cinStrip(T.hill,s*64,s*180,()=>700,0,170,0.45,s<0?0:1,s<0?116/128:12/128),0.88,1,1.05,0.11); cinTint(cinStrip(T.near,s*64,s*180,a=>CIN.R(a)+CIN.line,0,86,0.45,s<0?0:1,s<0?116/128:12/128),0.9,1,1.05,0.22); }   // carried on round behind, mirrored, so no view shows an end
  cinTint(cinStrip(T.hedge,7,62,a=>CIN.R(a)+92,-0.5,12.5),1,1,1,PARK.day?0:0.25);
  /* the cottonwoods in right, left to right as they stand in the picture */
  const F=0.128; for(const [k,a,off,f,fl] of [['t0',10.9,44,F],['t1',18.4,56,F],['t2',25,46,F],['t3',30.6,60,F],['t4',34.8,48,F],['t5',40.4,54,F],['t1',14.4,82,F*0.86,1],['t3',21.6,84,F*0.9,1],['t5',28,86,F*0.86,1],['t0',36.6,84,F*0.95,1],['t2',47.5,52,F,1],['t4',53.5,60,F],['t0',59,66,F,1]]) cinTree(T,k,a,off,f,fl);
  /* the big tree by the left field pole, and three single trees out in front of the tree line */
  cinTree(T,'big',-42.4,34,0.080); cinTree(T,'big',-54,58,0.074,1); cinTree(T,'big',-65,96,0.078); cinTree(T,'m0',-15.5,104,0.105); cinTree(T,'m2',4.6,96,0.105); cinTree(T,'m1',-27,100,0.10,1);
  const glow=PARK.day?null:makeGlow(); cinLight(-24.4,8,76,glow); cinLight(24.8,27,78,glow);   // the right one stands behind the scoreboard
  FOD.board=Object.assign({},FOD.board,{a:23.3,off:13,h0:10.5}); fodScoreboard();
  await cinSigns(T); cinPosts(); sspChainMat().opacity=0.6;   // the picture's chain link is easy to see through
  if(T.logo){ const q=T.logo.image.height/T.logo.image.width; cinDecal(T.logo,0,246,92,92*q,0.9); cinDecal(T.logo,0,75.5,13,13*q);   // center field, and the small one behind the pitcher's circle
    for(const s of [-1,1]){ const c=rCanvas(512,512), g=c.getContext('2d'); g.fillStyle='#f1f0ea'; g.beginPath(); g.arc(256,256,252,0,7); g.fill(); g.fillStyle='#1a2238'; g.beginPath(); g.arc(256,256,212,0,7); g.fill(); g.imageSmoothingQuality='high';
      g.drawImage(T.logo.image,256-190,256-190*q,380,380*q); cinDecal(rTex(c,{rep:false}),s*21,1,7.6,7.6); } } }
/* cinhop 2026-12-22 (DW "the ball should bounce when it hits the grass outside the fence at mid america once in awhile have it bounce awkwardly"):
   real hops on the grass behind the fence, each lower than the last, then a roll. About 1 in 5 takes a bad hop: kicks sideways, skids low, pops straight up
   or kicks back toward the field. The home run and its distance are already decided (landed stays where it first came down). */
function cinHop(fl){ if(!fl || fl.canDrop || !(fl.hr||fl.grd) || fl.foul || fl.goneT!=null || !fl.samples || fl.samples.length<6) return; const S=fl.samples, n=S.length, L=S[n-1];
  const ang=(x,y)=>Math.atan2(x,y)*57.29578, out=(x,y)=>Math.hypot(x,y)-CIN.R(ang(x,y)); if(L.h>0.8 || out(L.x,L.y)<0.5) return;
  const A=S[n-4], B=S[n-2], dt0=Math.max(0.005,B.t-A.t), rnd=(a,b)=>a+(b-a)*Math.random(); let vx=(B.x-A.x)/dt0, vy=(B.y-A.y)/dt0, vz=Math.min(-1,(B.h-A.h)/dt0), x=L.x, y=L.y, h=0, t=L.t;
  const keep=S.slice(0,n-1).concat([Object.assign({},L,{h:0})]), imp=[], dt=0.02, bad=Math.random()<0.2?(Math.random()<0.7?0:1):-1; let kind=null, obN=0;
  const move=()=>{ const nx=x+vx*dt, ny=y+vy*dt, d=out(nx,ny); let ob=null; for(const o of F65.obs) if(f65ObHit(o,nx,ny,Math.max(0.3,h)) && !f65ObHit(o,x,y,Math.max(0.3,h))){ ob=o; break; }
    if(ob || (d<0.6 && h<fenceH(Math.max(-45,Math.min(45,ang(nx,ny)))))){ const sp=Math.hypot(vx,vy); if(sp>9 && obN++<2) imp.push({t,kind:ob?ob.sound:'fence',v:sp*0.5}); const e=ob&&ob.sound==='balloon'?-0.05:-0.25; vx*=e; vy*=e; return; }   // a trunk, a pole or the back of the fence
    if(d>CIN.line-2){ vx=0; vy=0; return; } x=nx; y=ny; };   // into the tree line
  for(let b=0;b<8;b++){ imp.push({t,kind:'grass',v:Math.abs(vz)*0.68}); let e=b?rnd(0.30,0.40):rnd(0.30,0.38), f=b?rnd(0.68,0.78):rnd(0.56,0.68), turn=rnd(-0.07,0.07);
    if(b===bad){ const q=Math.random(), s=Math.random()<0.5?-1:1; if(q<0.45){ kind='sideways'; turn=s*rnd(0.6,1.25); e=rnd(0.30,0.42); f=rnd(0.55,0.75); } else if(q<0.65){ kind='skid'; e=rnd(0.10,0.15); f=rnd(0.82,0.9); } else if(q<0.85){ kind='pop up'; e=rnd(0.48,0.56); f=rnd(0.22,0.35); turn=s*rnd(0.1,0.5); } else { kind='back'; e=rnd(0.32,0.42); f=-rnd(0.2,0.35); turn=s*rnd(0,0.5); } }
    vz=-vz*e; { const c=Math.cos(turn), q=Math.sin(turn), ux=(vx*c-vy*q)*f, uy=(vx*q+vy*c)*f; vx=ux; vy=uy; } if(vz<3.2) break;
    for(let k=0;k<200;k++){ t+=dt; vz-=32.2*dt; move(); h+=vz*dt; if(h<=0){ h=0; keep.push({x,y,h,t}); break; } keep.push({x,y,h,t}); } }
  for(let k=0;k<300;k++){ const sp=Math.hypot(vx,vy), q=sp-11*dt; if(q<=0.4) break; vx*=q/sp; vy*=q/sp; h=0; t+=dt; move(); keep.push({x,y,h,t}); }   // grass stops the roll quickly
  fl.samples=keep; fl.cinHop={bad:kind,t0:L.t,t1:t}; fl.impacts=(fl.impacts||[]).concat(imp).sort((a,b)=>a.t-b.t); }
/* a ball over the fence: the board, poles and trees stop it (F65.obs); the tree line of the picture stops it too, wherever it comes in below the treetops */
function cinTop(a){ const q=(Math.max(-62,Math.min(62,a))+62)/2, i=Math.floor(q), P=CIN.prof; return P[i]+(P[Math.min(P.length-1,i+1)]-P[i])*(q-i); }
function cinGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q; if(noObs) return null;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]); if(Math.hypot(B.x,B.y)<=150) continue;
    for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f, hit=(what,sound)=>({i,t:A.t+(B.t-A.t)*f,x,y,h,what,ob:true,sound,dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]});
      for(const ob of F65.obs) if(f65ObHit(ob,x,y,h)) return hit(ob.name,ob.sound);
      const a=Math.atan2(x,y)*180/Math.PI; if(Math.abs(a)<62 && Math.hypot(x,y)>=CIN.R(a)+CIN.line && h<=cinTop(a)) return hit('a tree','leaves'); } }
  return null; }
/* ==== pif 2026-12-22 (DW "Lets do The Pif Field. Night version. Default ball Pro-M for now." "Do it real 3D"): the main field of the Classique Pif in Sherbrooke, Quebec,
   from his six pictures. Fences 327-344-360-344-336 (his note), one smooth bow. From the aerial picture: the all-dirt infield (108 ft round the rubber, dirt to the
   backstop), the four outfield light poles, the two-post scoreboard in left center, the two flags in center, the bleachers. From his two dusk pictures: the hillside
   town (media/pif.js), hung past the meadow at the angles it has there. White sponsor boards pole to pole like the real fence, ours on them. The giant can is ours too;
   the real one stands in foul ground by first, off the screen, so here it is behind the right field corner. pif2 = night (pif is kept for a day version). ==== */
const PIF={ line:330, town:860, ads:[] };
PIF.R=a=>fenceR(Math.max(-45,Math.min(45,a)));
/* a smooth curve through 327 344 360 344 336 (level at center) */
function pifFr(a){ const x=Math.max(-45,Math.min(45,a)), H=22.5, P=[327,344,360,344,336], M=[14/H,16.5/H,0,-12/H,-5/H], i=Math.min(3,Math.floor((x+45)/H)), t=(x+45)/H-i, q=t*t, c=q*t;
  return (2*c-3*q+1)*P[i]+(c-2*q+t)*H*M[i]+(3*q-2*c)*P[i+1]+(c-q)*H*M[i+1]; }
/* the ground: green grass, and one big round of tan dirt with a soft, slightly ragged edge; darker damp and raked patches in it */
function pifPaint(t,ext){ const img=t.image, w=img.width, h=img.height, c=rCanvas(w,h), g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data, kx=(ext[1]-ext[0])/w, ky=(ext[3]-ext[2])/h, GR=[93,138,47], DI=[178,150,116];
  const hs=(i,j)=>{ let q=(Math.imul(i,374761393)+Math.imul(j,668265263))|0; q=Math.imul(q^(q>>>13),1274126177); return ((q^(q>>>16))>>>0)/4294967295; };
  const vn=(x,y)=>{ const i=Math.floor(x), j=Math.floor(y), fx=x-i, fy=y-j, u=fx*fx*(3-2*fx), v=fy*fy*(3-2*fy); return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v; };
  for(let y=0,i=0;y<h;y++){ const Y=ext[3]-(y+0.5)*ky; for(let x=0;x<w;x++,i+=4){ const X=ext[0]+(x+0.5)*kx, rm=Math.hypot(X,Y-50);
      let s=108-rm; if(Math.abs(s)<4) s+=(vn(X/3+70,Y/3+70)-0.5)*1.3+(vn(X/0.8+20,Y/0.8+20)-0.5)*0.7;
      const e=Math.max(0,Math.min(1,s/0.7+0.5)), n1=vn(X/34+40,Y/34+40), n2=vn(X/8+80,Y/8+80), n3=vn(X/1.7+300,Y/1.7+300), f=0.985+0.03*hs(x,y);
      const gm=(0.90+0.09*n1+0.07*n2+0.04*n3)*f, rake=0.5+0.5*Math.sin(rm*2.1+n2*2), dm=(0.90+0.10*n1+0.07*n2+0.04*n3+0.018*rake)*f*(s<9&&s>0?0.95+0.05*s/9:1);
      const yel=(n1-0.5)*8; const G=[GR[0]*gm+yel,GR[1]*gm+yel*0.3,GR[2]*gm]; for(let q=0;q<3;q++) d[i+q]=G[q]+(DI[q]*dm-G[q])*e; d[i+3]=255; } }
  g.putImageData(im,0,0); t.image=c; t.needsUpdate=true; }
/* the sponsor boards, pole to pole: mostly white like the real ones, 13 to 14 ft each, the distances among them. Drawn in four long pictures that follow the fence */
const PIF_WHITE=[['PIF','#c8102e','the Pif banner'],['SW48|on YouTube','#14245c','the SW48 banner'],['DW|Slowpitch.com','#0b2a5c','the Slowpitch 27 banner'],['HR DERBY|9 PM ET','#c8102e','the Home Run Derby banner'],['PLAY|FREE','#1d6fe0','the Play Free banner']];
/* the top Canadian teams (DW 12-22, in place of the Conference teams), logos in media/pif.js: [logo, background, trim, words, word colour, the name Brodie calls] */
const PIF_TEAM=[['softballcanada','#141414','#d8232a','SOFTBALL|CANADA','#ffffff','the Softball Canada banner'],['horizon','#ffffff','#8a1a20','HORIZON|SANT\u00c9','#17326b','the Team Horizon banner'],
  ['cardinals','#ffffff','#d3142e','EVOLUTION|CARDINALS','#0b1f3f','the Cardinals banner'],['busdrivers','#000000','#f7c81e','','','the Busdrivers banner'],['titans','#ffffff','#2243a4','','','the Titans banner'],['canucks','#332f30','#e02f44','','','the Canucks banner']];
function pifTeam(g,x,w,h,k,im){ const [,bg,trim,txt,fg,nm]=PIF_TEAM[k], tb=h*0.075; g.save(); g.beginPath(); g.rect(x,0,w,h); g.clip(); g.imageSmoothingQuality='high'; g.fillStyle=bg; g.fillRect(x,0,w,h); g.fillStyle=trim; g.fillRect(x,0,w,tb); g.fillRect(x,h-tb,w,tb);
  if(!im){ ctFit(g,nm.replace(/^the | banner$/g,'').toUpperCase(),x+w/2,h*0.52,w*0.88,h*0.5,'900',fg||trim); g.restore(); return nm; }
  const ar=im.naturalWidth/im.naturalHeight; let lh=(h-tb*2)*0.96, lw=lh*ar; const m=txt?w*0.5:w*0.92; if(lw>m){ lw=m; lh=lw/ar; }
  if(txt){ const x0=x+w*0.025, tx=x0+lw+w*0.02, tw=x+w*0.975-tx; g.drawImage(im,x0,(h-lh)/2,lw,lh); txt.split('|').forEach((q,j)=>ctFit(g,q,tx+tw/2,h*(j?0.69:0.34),tw,h*0.34,'900',fg)); } else { if(ar>5){ lh*=1.35; g.fillStyle=trim; for(const y of [0.2,0.755]) g.fillRect(x+w*0.12,h*y,w*0.76,h*0.045); } g.drawImage(im,x+(w-lw)/2,(h-lh)/2,lw,lh); }   /* a long word mark: a little taller, between two bars as on the team's own poster */
  g.restore(); return nm; }
async function pifSigns(){ await teamBansReady(); PIF.ads=[]; const tIm=await Promise.all(PIF_TEAM.map(async([k])=>{ const src=(window.__MEDIA||{})['pif_t_'+k]; if(!src) return null; const im=new Image(); im.src=src; try{ await im.decode(); return im; }catch(e){ return null; } })); const r=pifFr, STEP=0.25, n=Math.round(90/STEP), S=[0], pt=a=>f65P(a,r(a)-0.45);
  for(let i=1;i<=n;i++){ const A=pt(-45+(i-1)*STEP), B=pt(-45+i*STEP); S.push(S[i-1]+Math.hypot(B[0]-A[0],B[1]-A[1])); }
  const L=S[n], N=Math.round(L/14.2), bw=L/N, H=5.7, z0=0.25, PX=teamBanMaxW()>4096?42:26, sA=s=>{ let i=1; while(i<n && S[i]<s) i++; return -45+(i-1+(s-S[i-1])/(S[i]-S[i-1]))*STEP; }, aS=a=>{ const q=(a+45)/STEP, i=Math.min(n-1,Math.floor(q)); return S[i]+(S[i+1]-S[i])*(q-i); };
  const num={}; for(const [a,t] of [[-43.6,PARK.LF],[-22.5,PARK.LC],[0,PARK.CF],[22.5,PARK.RC],[43.6,PARK.RF]]) num[Math.min(N-1,Math.floor(aS(a)/bw))]=t;
  const kC=Math.floor(aS(0)/bw), kL=Math.floor(aS(-22.5)/bw), best={[kC+2]:0,[kC+3]:1,[kL+3]:0,[kL+4]:1};   /* DW: Softball Canada and Team Horizon where the batter sees them best: just right of the 360 and in left center, clear of the batter, the pitcher and the fielders */
  const G=4; let wi=0, ti=0;
  for(let q=0;q<G;q++){ const b0=Math.round(N*q/G), b1=Math.round(N*(q+1)/G), Wc=Math.round((b1-b0)*bw*PX), Hc=Math.round(H*PX), c=rCanvas(Wc,Hc), g=c.getContext('2d'); g.fillStyle='#d9dcdc'; g.fillRect(0,0,Wc,Hc);
    for(let k=b0;k<b1;k++){ const x=(k-b0)*bw*PX+PX*0.12, w=bw*PX-PX*0.24, a0=sA(k*bw), a1=sA((k+1)*bw); let nm=null;
      if(num[k]){ g.fillStyle='#ffffff'; g.fillRect(x,0,w,Hc); ctFit(g,String(num[k]),x+w/2,Hc*0.54,w*0.7,Hc*0.86,'900','#111820'); }
      else if(best[k]!=null) nm=pifTeam(g,x,w,Hc,best[k],tIm[best[k]]);
      else if((k*7+3)%5<2 || (best[k-1]!=null&&best[k-2]!=null)){ const q2=ti++; if(q2===5) nm=teamBan(g,x,0,w,Hc,0,PX); else { const m=2+(q2>5?q2-1:q2)%4; nm=pifTeam(g,x,w,Hc,m,tIm[m]); } }
      else { const W0=PIF_WHITE[wi++%PIF_WHITE.length]; g.fillStyle='#fbfbf8'; g.fillRect(x,0,w,Hc); g.strokeStyle=W0[1]; g.lineWidth=PX*0.16; g.strokeRect(x+PX*0.22,PX*0.22,w-PX*0.44,Hc-PX*0.44); { const wd=W0[0].split('|'); wd.forEach((q,j)=>ctFit(g,q,x+w/2,wd.length<2?Hc*0.52:Hc*(j?0.71:0.31),w*0.88,Hc*(wd.length<2?0.72:0.42),'900',W0[1])); } nm=W0[2]; }
      if(nm) PIF.ads.push([a0,a1,nm]); g.fillStyle='rgba(30,34,38,.55)'; g.fillRect(x+w,0,PX*0.24,Hc); }
    const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter;
    const pos=[], uv=[], idx=[], M=60, s0=b0*bw, s1=b1*bw; for(let i=0;i<=M;i++){ const [x,y]=pt(sA(s0+(s1-s0)*i/M)); pos.push(...W(x,y,z0).toArray(),...W(x,y,z0+H).toArray()); uv.push(i/M,0,i/M,1); if(i<M){ const k=i*2; idx.push(k,k+2,k+1,k+1,k+2,k+3); } }
    const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); ge.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); ge.setIndex(idx); scene.add(new THREE.Mesh(ge,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,color:0xdedfda}))); } }
function pifBanAt(a,h){ if(h<0.2||h>6.1) return null; for(const [a0,a1,nm] of PIF.ads) if(a>=a0 && a<a1) return nm; return null; }
/* the meadow behind the fence: lit by the field lights near the boards, darker toward the town, where it takes the picture's own color */
function pifMeadow(){ const NA=200, rings=[0.2,14,34,62,100,160,240,350,PIF.town-352], pos=[], uv=[], col=[], idx=[], near=[74,100,48], far=[33,42,30], lin=v=>Math.pow(v/255,2.2)/Math.pow(0.62,2.2);
  for(let i=0;i<=NA;i++){ const a=-180+360*i/NA, R=PIF.R(a); rings.forEach((o,j)=>{ const rr=j===rings.length-1?PIF.town+4:R+o, [x,y]=f65P(a,rr), k=Math.pow(Math.min(1,o/330),0.55); pos.push(...W(x,y,0.05).toArray()); uv.push(x/46,y/46); for(let q=0;q<3;q++) col.push(lin(near[q]+(far[q]-near[q])*k)); if(i<NA && j<rings.length-1){ const p=i*rings.length+j, n=p+rings.length; idx.push(p,n,p+1,p+1,n,n+1); } }); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx);
  const t=rTex(aubNoiseCanvas(512,512,'#9e9e9e',0.34,19)); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); scene.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,vertexColors:true,side:THREE.DoubleSide}))); }
/* bushes and small trees of the meadow (pif_b0..b4), dim at night. The trees stop a ball; the bushes are too low to matter */
function pifLeaf(T,k,a,off,h,r){ const tex=T[k]; if(!tex) return; const w=h*tex.image.width/tex.image.height, tree=k>2, [x,y]=f65P(a,PIF.R(a)+off), q=Math.max(0.30,0.60-off/560)*(0.9+r()*0.2);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,alphaTest:0.4,side:THREE.DoubleSide,toneMapped:false,fog:false,color:new THREE.Color(Math.pow(q*0.9,2.2),Math.pow(q,2.2),Math.pow(q*0.92,2.2))})), b=tree?-0.3:-h*0.07; m.position.copy(W(x,y,b+h/2)); m.rotation.y=-Math.atan2(x,y); if(r()<0.5) m.scale.x=-1; scene.add(m);
  if(tree) f65Ob(x,y,h*0.22,h*0.95,w*0.7,w*0.7,'leaves','a tree',{cyl:true}); }
/* a field light like the real ones: a tall wooden pole, a short crossarm and a tight cluster of six lamps */
function pifLight(a,off,H,glow,xy){ const [x,y]=xy||f65P(a,PIF.R(a)+off), wood=new THREE.MeshLambertMaterial({color:0x9a8f80,emissive:0x2c2822}), dark=new THREE.MeshLambertMaterial({color:0x4d545a}), lens=new THREE.MeshBasicMaterial({color:0xfffcf0,fog:false}), G=new THREE.Group(); G.position.copy(W(x,y,0)); G.rotation.y=-Math.atan2(x,y);
  const add=(g,m,px,py,pz,rx)=>{ const q=new THREE.Mesh(g,m); q.position.set(px,py,pz); if(rx) q.rotation.x=rx; G.add(q); }, lit=(s,v,w,h,o)=>{ const q=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0xf8f8ff,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})); q.position.set(s,v,2.2); q.scale.set(w,h,1); G.add(q); return q; };
  add(new THREE.CylinderGeometry(0.42,0.8,H,10),wood,0,H/2,0); for(const v of [0,3.1]) add(new THREE.BoxGeometry(7.4,0.35,0.35),dark,0,H-3.4+v,0.3);
  for(const v of [0,3.1]) for(const s of [-2.9,0,2.9]){ add(new THREE.CylinderGeometry(1.2,0.7,1.4,14),dark,s,H-2.7+v,0.7,Math.PI/2+0.4); add(new THREE.CylinderGeometry(1.08,1.08,0.1,14),lens,s,H-3+v,1.42,Math.PI/2+0.4); lit(s,H-3+v,9,9,0.85); }
  scene.add(G); lampAdd(x,y,H-4.4,H+1.8,9,2.5,'a light pole'); LAMPS[LAMPS.length-1].glow=lit(0,H-1.4,58,50,0.6); f65Ob(x,y,0,H,1.9,1.9,'metal','a light pole',{cyl:true}); f65Ob(x,y,H-4.4,H+1.8,9,2.5,'metal','a light pole'); }
/* the giant blow-up can: silver, twice the size since DW 12-22, with the Classique Pif logo (no sponsors), held down by guy wires staked in the grass */
function pifCan(a,off,logo){ const [x,y]=f65P(a,PIF.R(a)+off), R=12.4, H=46, c=rCanvas(2048,1024), g=c.getContext('2d'); g.fillStyle='#c9ced4'; g.fillRect(0,0,2048,1024); const r=mulberry(48);
  for(let k=0;k<420;k++){ g.fillStyle=`rgba(${r()<0.5?'255,255,255':'120,130,142'},${0.05+r()*0.10})`; g.fillRect(r()*2048,0,1+r()*7,1024); } g.fillStyle='#14245c'; g.fillRect(0,34,2048,30); g.fillRect(0,960,2048,30);
  if(logo){ const kx=2048/(2*Math.PI*R), ky=1024/(H*0.8), w=26, h=w*logo.height/logo.width; for(const u of [512,1536]) g.drawImage(logo,u-w*kx/2,512-h*ky/2,w*kx,h*ky); }
  const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); const G=new THREE.Group(), side=new THREE.MeshLambertMaterial({map:t,emissive:0x24262a}), sil=new THREE.MeshLambertMaterial({color:0xb4bac1,emissive:0x1c1e22}), put=(ge,m,h)=>{ const q=new THREE.Mesh(ge,m); q.position.y=h; G.add(q); };
  put(new THREE.CylinderGeometry(R,R,H*0.8,56,1,true),side,H*0.49); put(new THREE.CylinderGeometry(R*0.8,R,H*0.08,56),sil,H*0.93); put(new THREE.CylinderGeometry(R*0.84,R*0.84,H*0.025,56),sil,H*0.98); put(new THREE.CylinderGeometry(R,R*0.86,H*0.09,56),sil,H*0.045);
  G.position.copy(W(x,y,0)); G.rotation.y=-Math.atan2(x,y)+Math.PI/2+Math.PI; scene.add(G); f65Ob(x,y,0,H,R*2,R*2,'balloon','the giant can',{cyl:true}); PIF.can={x,y,R,H};
  const wire=new THREE.MeshLambertMaterial({color:0xd5dade,emissive:0x5a5e62}), peg=new THREE.MeshLambertMaterial({color:0x8b9298,emissive:0x1c1e20}), up=new THREE.Vector3(0,1,0), th=Math.atan2(x,y), hw=H*0.86, D=R+20;   /* six wires, none across the logo, all staked behind the boards */
  for(const q of [-120,-78,-35,35,78,120]){ const b=th+q*Math.PI/180, p0=W(x+R*Math.sin(b),y+R*Math.cos(b),hw), p1=W(x+D*Math.sin(b),y+D*Math.cos(b),0.4), v=p1.clone().sub(p0), m=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,v.length(),6),wire);
    m.position.copy(p0).addScaledVector(v,0.5); m.quaternion.setFromUnitVectors(up,v.normalize()); scene.add(m); const s=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.35,1.6,8),peg); s.position.copy(p1); scene.add(s); const l=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.1,1.1),peg); l.position.copy(p0); scene.add(l); } }
/* DW 12-22: "it is a balloon basically": the ball stops in the soft side with a spongy thump, drops straight down along it and hops out only a foot or two */
function pifCanDrop(fl,g){ const C=PIF.can, S=fl.samples, keep=S.slice(0,g.i).concat([Object.assign({},S[g.i],{x:g.x,y:g.y,h:g.h,t:g.t})]), rnd=(a,b)=>a+(b-a)*Math.random(), out=rnd(1,2), dt=0.02;
  let nx=g.x-C.x, ny=g.y-C.y, d=Math.hypot(nx,ny); if(d<0.5){ nx=-C.x; ny=-C.y; d=Math.hypot(nx,ny); } nx/=d; ny/=d; let o=Math.min(d-C.R,0)*(g.h>C.H-2?1:0), h=g.h, t=g.t, vz=0; const put=()=>keep.push({x:C.x+nx*(C.R+0.16+o),y:C.y+ny*(C.R+0.16+o),h,t}), imp=[{t,kind:'balloon',v:Math.hypot(g.dir[0],g.dir[1],g.dir[2])/Math.max(0.005,g.dir[3])}];
  while(o<0){ t+=dt; o=Math.min(0,o+5*dt); h=C.H+0.16; put(); }                                   // landed on top: rolls off the edge first
  { const s=-0.35; for(let k=1;k<=6;k++){ t+=dt; o=s*Math.sin(Math.PI*k/6); put(); } o=0; }             // pushes into the soft side and is let go
  const go=(v0,o1)=>{ const o0=o, T=(v0+Math.sqrt(v0*v0+64.4*h))/32.2, h0=h, t0=t; for(let q=dt;q<T;q+=dt){ t=t0+q; h=Math.max(0,h0+v0*q-16.1*q*q); o=o0+(o1-o0)*q/T; put(); } t=t0+T; h=0; o=o1; put(); vz=32.2*T-v0; };
  go(0,out*0.2); imp.push({t,kind:'grass',v:vz*0.5}); const v1=Math.min(7,vz*0.2); if(v1>1.5){ go(v1,out*0.65); if(v1>4) go(v1*0.35,out*0.85); }
  { const o0=o, T=0.45; for(let q=dt;q<=T;q+=dt){ const f=q/T; t+=dt; o=o0+(out-o0)*f*(2-f); put(); } }     // the last few inches
  fl.samples=keep; fl.chStop=g.what; fl.canDrop=out; fl.impacts=(fl.impacts||[]).filter(m=>m.t<=g.t-0.001).concat(imp).sort((a,b)=>a.t-b.t); if(fl.landed) fl.landed=Object.assign({},fl.landed,{t}); fl.hop2=null; }
/* the Classique Pif panel on the center field side of the scoreboard, as tall as the board (DW 12-22), on its own post */
function pifPanel(logo){ if(!logo) return; const S=FOD.board, w=25, c=rCanvas(1000,1000), g=c.getContext('2d'); g.fillStyle='#fdfdfb'; g.fillRect(0,0,1000,1000); g.strokeStyle='#14245c'; g.lineWidth=16; g.strokeRect(8,8,984,984); const lh=930, lw=Math.min(950,lh*logo.width/logo.height); g.drawImage(logo,500-lw/2,35,lw,lh);
  const t=rTex(c,{rep:false}); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); const [cx,cy]=f65P(S.a,FOD.R(S.a)+S.off), th=Math.atan2(cx,cy), ux=Math.cos(th), uy=-Math.sin(th), nx=Math.sin(th), ny=Math.cos(th), o=S.W/2+0.5+w/2, px=cx+ux*o, py=cy+uy*o, hc=S.h0+S.H/2;
  const put=(ge,m,d,h)=>{ const q=new THREE.Mesh(ge,m), X=px+nx*d, Y=py+ny*d; q.position.copy(W(X,Y,h)); q.lookAt(W(X-nx*10,Y-ny*10,h)); scene.add(q); };
  put(new THREE.PlaneGeometry(w,S.H),new THREE.MeshLambertMaterial({map:t,emissive:0x141414}),0,hc); put(new THREE.BoxGeometry(w+1,S.H+1,2),new THREE.MeshLambertMaterial({color:0x16241b}),1.1,hc); put(new THREE.BoxGeometry(w+1,1.2,4),new THREE.MeshLambertMaterial({color:0x1d2a22}),0.8,S.h0+S.H+0.9);
  put(new THREE.BoxGeometry(1.6,S.h0+S.H,1.6),new THREE.MeshLambertMaterial({color:S.postHex,emissive:0x2c3033}),2,(S.h0+S.H)/2); f65Ob(px+nx*2,py+ny*2,0,S.h0,2,2,'metal','the scoreboard',{cyl:true});
  for(let k=0;k<5;k++){ const s=((k+0.5)/5-0.5)*w; f65Ob(px+ux*s+nx,py+uy*s+ny,S.h0-0.4,S.h0+S.H+1.6,w/5+1.2,3.4,'wood','the scoreboard'); } }
/* the scoreboard: black, yellow lamps, a blue board under it, two steel posts. Uses the Dreams board's size, stops and live redraw (FOD.board) */
function pifScoreDraw(d){ const B=FOD.cv; if(!B) return; { const k=JSON.stringify(d||null); if(k===B.key0) return; B.key0=k; } const g=B.g, Wc=B.c.width, Hc=B.c.height, S=FOD.board, p=Wc/S.W, dby=d&&d.dby, ls=(d&&d.ls)||[];
  g.fillStyle='#0b0d10'; g.fillRect(0,0,Wc,Hc); g.strokeStyle='#5b636b'; g.lineWidth=p*0.35; g.strokeRect(p*0.18,p*0.18,Wc-p*0.36,Hc-p*0.36);
  const lab=(t,x,y,w,h,al)=>{ ctFit(g,t,x,y,w,h,'bold','#f2f4f5'); }, led=(v,x,y,w,h)=>{ g.fillStyle='#16191d'; g.fillRect(x-w/2,y-h/2,w,h); if(v==null||v==='') return; g.shadowColor='#ffb000'; g.shadowBlur=p*0.5; ctFit(g,String(v),x,y+h*0.05,w*0.9,h*0.94,'900','#ffd766'); g.shadowBlur=0; };
  const nm=[0,1].map(i=>(ls[i]||{}).name||(i?'HOME':'VISITORS')), y1=p*3.1, y2=p*8.0, y3=p*13.6, y4=p*17.6;
  if(dby){ lab(String(dby.n||'HITTER').toUpperCase(),Wc/2,p*2.6,Wc*0.9,p*3.4); lab('POINTS',p*8,p*6.4,p*11,p*2); led(dby.pts|0,p*8,p*11.8,p*12,p*7.6); lab('HOME RUNS',Wc/2,p*6.4,p*11,p*2); led(dby.hr|0,Wc/2,p*11.8,p*12,p*7.6); lab(String(dby.lab||'PITCHES LEFT').toUpperCase(),Wc-p*8,p*6.4,p*12,p*2); led(dby.over?'':(dby.tot?dby.left|0:dby.left),Wc-p*8,p*11.8,p*12,p*7.6); lab('PIF',Wc/2,p*18,Wc*0.6,p*2.2); }
  else { lab(nm[0].toUpperCase(),p*8,p*2.4,p*13,p*2.3); lab('INNING',Wc/2,p*2.4,p*9,p*2); lab(nm[1].toUpperCase(),Wc-p*8,p*2.4,p*13,p*2.3); led((ls[0]||{}).r|0,p*8,y2-p*0.5,p*11,p*6.6);
    const last=L=>{ let n=0; (L||[]).forEach((v,k)=>{ if(v!=null && v!=='') n=k+1; }); return n; }, inn=Math.max(1,last((ls[0]||{}).inn),last((ls[1]||{}).inn)); led(inn,Wc/2,y2-p*0.5,p*8,p*6.6); led((ls[1]||{}).r|0,Wc-p*8,y2-p*0.5,p*11,p*6.6);
    [['BALL',d?d.b|0:0,p*7],['STRIKE',d?d.s|0:0,Wc/2],['OUT',d?d.o|0:0,Wc-p*7]].forEach(([t,v,x])=>{ lab(t,x,y3-p*0.3,p*8,p*1.9); led(v,x,y4,p*5.6,p*5); }); }
  { const y=p*21, h=Hc-y-p*0.5; g.fillStyle='#1257a8'; g.fillRect(p*0.4,y,Wc-p*0.8,h); ctFit(g,'SW48 on YouTube  \u2022  DWSlowpitch.com',Wc/2,y+h*0.53,Wc*0.92,h*0.62,'bold','#ffffff'); }
  B.t.needsUpdate=true; B.n=(B.n|0)+1; }
/* bleachers full of people down both lines, behind the low chain link */
function pifStand(s,crowd){ const P0=s<0?WALLS.left[WALLS.left.length-1]:WALLS.right[0], P1=s<0?WALLS.left[0]:WALLS.right[WALLS.right.length-1], L0=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]), u=[(P1[0]-P0[0])/L0,(P1[1]-P0[1])/L0], n=[s*u[1],-s*u[0]];
  const pos=[], uv=[], idx=[], P=(t,d,h)=>W(P0[0]+u[0]*t+n[0]*d,P0[1]+u[1]*t+n[1]*d,h).toArray(), quad=(a,b,d0,h0,d1,h1,v0,v1,o)=>{ const k=pos.length/3; pos.push(...P(a,d0,h0),...P(b,d0,h0),...P(b,d1,h1),...P(a,d1,h1)); uv.push(o,v0,o+(b-a)/150,v0,o+(b-a)/150,v1,o,v1); idx.push(k,k+1,k+2,k,k+2,k+3); };
  [[0.02,0.33],[0.37,0.62],[0.65,0.97]].forEach(([q0,q1],m)=>{ for(let r=0;r<8;r++){ const d=7+r*2, h=0.7+r*1.6, v=(r+m*3)%16; quad(L0*q0,L0*q1,d,h,d+0.4,h+2.7,v/16+0.010,(v+0.86)/16,m*0.37+r*0.21+(s>0?0.5:0)); quad(L0*q0,L0*q1,d+0.4,h+1.6,d+2,h+1.6,v/16+0.002,v/16+0.008,0); } });   // each row of people sits upright, a step up from the one in front
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g,crowd)); }
/* the Canadian flag is the live one (it shows the wind); Quebec's flies beside it on its own pole, the same cloth */
function pifFlagTex(q){ const w=1024, h=538, c=rCanvas(w,h), g=c.getContext('2d'); if(q){ g.fillStyle='#17479e'; g.fillRect(0,0,w,h); g.fillStyle='#f6f5f0'; g.fillRect(w/2-54,0,108,h); g.fillRect(0,h/2-54,w,108);
      for(const x of [w/4-27,w*3/4+27]) for(const y of [h/4-27,h*3/4+27]){ g.save(); g.translate(x,y); g.scale(0.92,0.92); g.beginPath(); g.moveTo(0,-92); g.bezierCurveTo(34,-52,24,-14,12,12); g.lineTo(-12,12); g.bezierCurveTo(-24,-14,-34,-52,0,-92); g.fill();
        for(const s of [-1,1]){ g.beginPath(); g.moveTo(s*14,12); g.bezierCurveTo(s*22,-34,s*66,-52,s*80,-14); g.bezierCurveTo(s*84,8,s*62,18,s*56,2); g.bezierCurveTo(s*46,-12,s*36,0,s*32,12); g.closePath(); g.fill(); g.beginPath(); g.moveTo(s*6,28); g.quadraticCurveTo(s*18,58,s*42,54); g.quadraticCurveTo(s*26,74,s*4,60); g.closePath(); g.fill(); }
        g.fillRect(-40,14,80,12); g.beginPath(); g.moveTo(-10,28); g.lineTo(10,28); g.lineTo(0,88); g.closePath(); g.fill(); g.restore(); } }
    else { g.fillStyle='#f6f5f0'; g.fillRect(0,0,w,h); g.fillStyle='#d2122e'; g.fillRect(0,0,w/4,h); g.fillRect(w*3/4,0,w/4,h); g.save(); g.translate(w/2,h/2-10); const k=h*0.0052; g.scale(k,k);
      const P=[[0,-80],[13,-56],[27,-63],[20,-27],[38,-46],[43,-35],[63,-39],[56,-18],[64,-12],[33,14],[37,26],[4,21],[5,62],[-5,62],[-4,21],[-37,26],[-33,14],[-64,-12],[-56,-18],[-63,-39],[-43,-35],[-38,-46],[-20,-27],[-27,-63],[-13,-56]]; g.beginPath(); P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); g.fill(); g.restore(); }
  const t=rTex(c,{rep:false}); return t; }
const PIF_FA=-1.6;
function pifFlagO(){ const [x,y]=f65P(PIF_FA,PIF.R(PIF_FA)+24); f65Ob(x,y,0,34,1.1,1.1,'metal','a flag pole',{cyl:true}); return {px:x, py:y, poleH:34, k:0.52}; }
function pifFlags(){ if(!flag) return; const M=flag.mesh, D=11; M.material.map=pifFlagTex(0); M.material.normalMap=null; M.material.needsUpdate=true; const m=new THREE.Mesh(M.geometry,M.material.clone()); m.material.map=pifFlagTex(1); m.position.set(D,0,0); m.frustumCulled=false; m.layers.enable(1); M.add(m);
  const [x,y]=f65P(PIF_FA,PIF.R(PIF_FA)+24); realFlagPole(x+D,y,34); f65Ob(x+D,y,0,34,1.1,1.1,'metal','a flag pole',{cyl:true}); }
async function pifBuild(){ const r=mulberry(1983), M=window.__MEDIA||(window.__MEDIA={}); if(!M.pif_town) await new Promise(res=>window.__loadJS('media/pif.js'+window.__AV('media/pif.js'),res,res));
  try{ const G=window.__outerGround; if(G) G.material.color.setRGB(Math.pow(0.11,2.2),Math.pow(0.15,2.2),Math.pow(0.10,2.2)); }catch(e){}
  { const t=await loadTex(M.pif_town); t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.anisotropy=8; const D=()=>PIF.town, T=(a0,a1,u0,u1)=>{ const m=cinStrip(t,a0,a1,D,0,142,0.45,u0,u1); m.material.color.setRGB(1.12,1.12,1.12); };
    T(-36,72,0,1); let k=0; for(let a=-36;a>-180;a-=6.26,k++) T(a-6.26,a,k%2?0:0.058,k%2?0.058:0); k=0; for(let a=72;a<180;a+=8.64,k++) T(a,a+8.64,k%2?0.92:1,k%2?1:0.92); }   // the forest at each end is carried on round behind, mirrored back and forth
  pifMeadow();
  const T=[]; for(let k=0;k<5;k++) if(M['pif_b'+k]){ const t=await loadTex(M['pif_b'+k]); t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; T[k]=t; }
  for(let a=-58,i=0;a<62;a+=2.1+r()*3.4,i++) pifLeaf(T,Math.floor(r()*3),a,70+r()*230,8+r()*7,r);   // the wild bushes along the creek, thick and thin
  for(let a=-56;a<60;a+=1.6+r()*1.6) pifLeaf(T,Math.floor(r()*3),a,300+r()*110,10+r()*7,r);
  for(const [k,a,off,h] of [[4,-37,128,20],[3,-27.6,170,25],[4,-15.5,150,19],[3,-5.2,165,26],[4,5.5,144,20],[3,14.5,186,27],[4,24.5,160,19],[3,34,150,24],[4,43,146,20]]) pifLeaf(T,k,a,off,h,r);
  const glow=makeGlow(); for(const [a,off] of [[-32.5,8],[-10,10],[9,10],[31,9]]) pifLight(a,off,74,glow);
  const logo=M.pif_logo?(await loadTex(M.pif_logo)).image:null; pifCan(38.4,22,logo); FOD.board=Object.assign({},FOD.board,{a:-21,off:14,W:40,H:25,h0:9.5,postHex:0xa4abb0}); fodScoreboard(); pifPanel(logo);
  { /* pitcher's rubber (DW 12-22): white, 24 x 6 in, front edge 50 ft from the back point of the plate, 2.5 in proud of the dirt so the batter can see it */ const side=new THREE.MeshLambertMaterial({color:0xeae7df,emissive:0x55534e}), top=new THREE.MeshLambertMaterial({color:0xf4f2ec,emissive:0x5c5c5a});
    for(const q of [side,top]){ q.transparent=true; q.polygonOffset=true; q.polygonOffsetFactor=-6; q.polygonOffsetUnits=-6; }
    const r=new THREE.Mesh(new THREE.BoxGeometry(2,0.24,0.5),[side,side,top,side,side,side]); r.renderOrder=6; r.position.copy(W(0,50.25,0.09)); scene.add(r); }
  await pifSigns(); sspChainMat().opacity=0.6; { const post=new THREE.MeshLambertMaterial({color:0x8b9298}), I=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14,0.14,6.2,6),post,61), X=new THREE.Matrix4(); for(let i=0;i<=60;i++){ const a=-45+1.5*i, [x,y]=f65P(a,PIF.R(a)+0.4), p=W(x,y,3.1); I.setMatrixAt(i,X.makeTranslation(p.x,p.y,p.z)); } scene.add(I); }
  cinRails(new THREE.MeshLambertMaterial({color:0x7d858b,emissive:0x16181a}));
  const cm=new THREE.MeshLambertMaterial({map:maiCrowdTex(83,0.86),side:THREE.DoubleSide}); for(const s of [-1,1]) pifStand(s,cm); }
/* a ball over the boards: the poles, scoreboard, can, flags and trees stop it; otherwise it lands in the meadow and hops (cinHop) */
function pifGone(S,noObs){ const P=q=>Array.isArray(q)?{x:q[0],y:q[1],h:q[2],t:q[3]}:q; if(noObs) return null;
  for(let i=1;i<S.length;i++){ const A=P(S[i-1]), B=P(S[i]); if(Math.hypot(B.x,B.y)<=150) continue;
    for(const f of [0.25,0.5,0.75,1]){ const x=A.x+(B.x-A.x)*f, y=A.y+(B.y-A.y)*f, h=A.h+(B.h-A.h)*f; for(const ob of F65.obs) if(f65ObHit(ob,x,y,h)) return {i,t:A.t+(B.t-A.t)*f,x,y,h,what:ob.name,ob:true,sound:ob.sound,dir:[B.x-A.x,B.y-A.y,B.h-A.h,B.t-A.t]}; } }
  return null; }
async function build(){ await loadParkFile();
  const fieldT=await loadTex(TEX.field); turfRecolor(fieldT,[FIELD_X0,FIELD_X1,FIELD_Y0,FIELD_Y1]); baseWarp(fieldT,[FIELD_X0,FIELD_X1,FIELD_Y0,FIELD_Y1]); parkWarp(fieldT,[FIELD_X0,FIELD_X1,FIELD_Y0,FIELD_Y1]); if(PARK.cin) await cinPaint(fieldT,[FIELD_X0,FIELD_X1,FIELD_Y0,FIELD_Y1]); if(PARK.pif) pifPaint(fieldT,[FIELD_X0,FIELD_X1,FIELD_Y0,FIELD_Y1]);

  // outer ground (concourse / lots at night)
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000), new THREE.MeshBasicMaterial({color:0x0c0e0d}));
  ground.rotation.x=-Math.PI/2; ground.position.y=-1.5; scene.add(ground); window.__outerGround=ground;

  // the field
  const fw=FIELD_X1-FIELD_X0, fh=FIELD_Y1-FIELD_Y0;
  const field=new THREE.Mesh(new THREE.PlaneGeometry(fw,fh), realGround(new THREE.MeshBasicMaterial({map:fieldT})));
  field.rotation.x=-Math.PI/2; field.position.copy(W((FIELD_X0+FIELD_X1)/2,(FIELD_Y0+FIELD_Y1)/2,0)); scene.add(field);
  if(/^ssp/.test(PARK_ID)){ try{ sspGroundReal(field.material); sspCourts(); }catch(e){ console.error('ssp ground',e); } }
  if(PARK.sspPhotoGround){ try{ const t=await sspTex(PKD().fieldHi); if(t){ const m=new THREE.Mesh(new THREE.PlaneGeometry(250,190), sspPhotoGrain(realGround(new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))));
    m.rotation.x=-Math.PI/2; m.position.copy(W(0,81,0.01)); m.renderOrder=0; scene.add(m); } }catch(e){ console.error('ssp4 ground',e); } }   /* DW 2026-11-23: his broadcast picture's dirt and grass */   /* DW 2026-11-23 */
  // sharp infield patch (20 px/ft, x -80..80, y -6..150) with feathered edges, so low cameras (the pitching view) stay crisp
  if(!PARK.groundPhoto){ const t=await loadTex(TEX.fieldHi); turfRecolor(t,[-80,80,-6,150]); baseWarp(t,[-80,80,-6,150],true); if(PARK.cin) await cinPaint(t,[-80,80,-6,150]); if(PARK.pif) pifPaint(t,[-80,80,-6,150]); patchTrim(t,[-80,80,-6,150]); t.premultiplyAlpha=true; const m=new THREE.Mesh(new THREE.PlaneGeometry(160,156), realGround(new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),true));   /* aubglow 2026-12-19 (DW: white marks on the Auburn infield): the sharp infield picture fades out at its edges; uploaded straight, some graphics cards turned its see-through edge pixels white and blurred them onto the field. Uploaded premultiplied, the clear pixels stay clear */
    m.rotation.x=-Math.PI/2; m.position.copy(W(0,72,0.01)); m.renderOrder=0; scene.add(m); }

  // night sky (realism pass): stars, thin cloud, light haze over the park
  scene.add(PARK.day?daySky():realSky());
  if(PARK.skyline) scene.add(realSkyline());
  if(PARK.photo) scene.add(await realPhotoBackdrop());
  if(PARK.champ){ try{ await champBuild(); }catch(e){ console.error('champions build',e); } }
  if(PARK.ssp){ try{ await sspBuild(); }catch(e){ console.error('sandy springs build',e); } }
  if(PARK.llp){ try{ await llpBuild(); }catch(e){ console.error('lasorda build',e); } }
  if(PARK.f65){ try{ await f65Build(); }catch(e){ console.error('fenway 1965 build',e); } }
  if(PARK.ct){ try{ await ctBuild(); }catch(e){ console.error('colt stadium build',e); } }
  if(PARK.aub3){ try{ await aubBuild(); }catch(e){ console.error('auburn build',e); } }
  if(PARK.hou3){ try{ await houBuild(); }catch(e){ console.error('houston build',e); } }
  if(PARK.tor3){ try{ await (PARK.tok?tokBuild:torBuild)(); }catch(e){ console.error('toronto/tokyo build',e); } }
  if(PARK.grf){ try{ await grBuild(); }catch(e){ console.error('griffith build',e); } }
  if(PARK.polo3){ try{ await poloBuild(); }catch(e){ console.error('polo grounds build',e); } }
  if(PARK.tgt){ try{ await tgBuild(); }catch(e){ console.error('target smash build',e); } }   /* tsmash 2026-12-19 */
  if(PARK.swe){ try{ await sweBuild(); }catch(e){ console.error('softball world build',e); } }
  if(PARK.fod){ try{ await fodBuild(); }catch(e){ console.error('dreams build',e); } }
  if(PARK.mai){ try{ await maiBuild(); }catch(e){ console.error('maimonides build',e); } }
  if(PARK.cin){ try{ await cinBuild(); }catch(e){ console.error('cincy build',e); } }
  if(PARK.pif){ try{ await pifBuild(); }catch(e){ console.error('pif build',e); } }
  if(PARK.lv){ try{ await lvBuild(); }catch(e){ console.error('las vegas build',e); } }
  try{ if(PARK.cin || [].concat(AUB.obs||[],F65.obs||[]).some(o=>o.name==='a tree')) setTimeout(critSheets,2500); }catch(e){}   /* critreal: the bird and squirrel pictures, only where there are trees */

  // outfield fence: plain black from the yellow line down, pole to pole
  const blackMat=(PARK.ssp||PARK.cin||PARK.pif)?sspChainMat():PARK.f65?f65Wood():PARK.ct?ctWood():PARK.aub3?aubWood():PARK.hou3?houWall():PARK.tor3?(PARK.tok?tokWall():torWall()):(PARK.grf||PARK.polo3)?grWall():PARK.mai?maiWall():PARK.lv?lvWood():realFenceMat(), PANEL=blackMat.userData.panelFt;   // realism pass: padded vinyl panels
  if(!PARK.photo){ const N=180;
    // the wall in runs of equal height (Cleveland: 19 ft in left, steps down to 9 ft)
    const segs=[]; for(let i=0;i<=N;i++){ const a=-45+90*i/N, h=fenceH(a); if(!segs.length||segs.at(-1).h!==h) segs.push({h,a:[]}); segs.at(-1).a.push(a); }
    for(let k=1;k<segs.length;k++) segs[k].a.unshift(segs[k-1].a.at(-1));   // runs share the step angle
    const fp=a=>{ const r=fenceR(a), th=a*Math.PI/180; return [r*Math.sin(th), r*Math.cos(th)]; };
    for(const sg of segs) scene.add(ribbonUV(sg.a.map(fp), 0, sg.h, blackMat, PANEL));
    for(let k=1;k<segs.length;k++){ const h=Math.max(segs[k].h,segs[k-1].h), lo=Math.min(segs[k].h,segs[k-1].h), [x,y]=fp(segs[k].a[0]);   // yellow edge down the step
      const m=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,h-lo,12), new THREE.MeshPhongMaterial({color:PARK.topHex!=null?PARK.topHex:0xf5c518, shininess:70, emissive:0x2a2000})); m.position.copy(W(x,y,(h+lo)/2)); scene.add(m); }   /* pecol: the step edge takes the topper colour too */
    const yel=new THREE.MeshBasicMaterial({color:0xffd23f,side:THREE.DoubleSide});
    // rounded yellow pad on top so the line stays smooth at a distance
    for(const run of segs){ const cp=run.a.map(a=>{ const r=fenceR(a)-0.2, th=a*Math.PI/180; return W(r*Math.sin(th), r*Math.cos(th), run.h); });
    // real toppers: a ~5 in yellow plastic tube in 10 ft sections, a soft sheen from the park lights
    const curve=new THREE.CatmullRomCurve3(cp), len=curve.getLength();
    const sc=document.createElement('canvas'); sc.width=256; sc.height=32; const sg=sc.getContext('2d');
    sg.fillStyle='#ffffff'; sg.fillRect(0,0,256,32); sg.fillStyle='rgba(60,45,0,.75)'; sg.fillRect(0,0,3,32);    // seam where two sections meet
    for(let k=0;k<400;k++){ sg.fillStyle=`rgba(120,100,40,${Math.random()*0.08})`; sg.fillRect(Math.random()*256,Math.random()*32,6+Math.random()*30,1); }   // scuffs
    const st=new THREE.CanvasTexture(sc); st.wrapS=THREE.RepeatWrapping; st.repeat.set(Math.round(len/10),1); st.colorSpace=THREE.SRGBColorSpace; st.anisotropy=renderer.capabilities.getMaxAnisotropy();
    const tubeMat=new THREE.MeshPhongMaterial({color:0xf5c518, map:st, shininess:70, specular:0x8a7f60, emissive:0x2a2000}); if(PARK.topHex!=null){ tubeMat.color.setHex(PARK.topHex); tubeMat.emissive.setHex(PARK.topHex).multiplyScalar(0.14); }
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(8,Math.round(720*run.a.length/N)),0.42,16,false), tubeMat)); }
  }
  // low black walls in foul ground (no stands), and the fence carried from each pole over to them
  { const pts=[...WALLS.left, ...WALLS.back, ...WALLS.right];
    scene.add(ribbonUV(pts, 0, 4, blackMat, PANEL));
    if(!PARK.photo) for(const side of [WALLS.left[0], WALLS.right[WALLS.right.length-1]]){ const s=Math.sign(side[0]), p=POLE_D(s)/Math.SQRT2;
      scene.add(ribbonUV([[s*p,p],side], 0, fenceH(s*45), blackMat, PANEL)); if(PARK.grf){ const A=W(s*p,p,fenceH(s*45)), B=W(side[0],side[1],fenceH(s*45)), m=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,A.distanceTo(B),12),new THREE.MeshPhongMaterial({color:0xf5c518, shininess:70, emissive:0x2a2000})); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize()); scene.add(m); } }   /* grif 2026-12-19: the yellow topper carries on into foul ground */
  }

  // sharp home-plate area: plate, batter's boxes (6 in off the plate, no back lines), no catcher's box
  if(!PARK.cin && !PARK.pif){ const t=await loadTex(TEX.home); if(PARK.dirt||PARK.homeDirt) dirtRecolor(t,PARK.homeDirt||PARK.dirt);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(30,30), realGround(new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})));
    m.rotation.x=-Math.PI/2; m.position.copy(W(0,0,0.02)); m.renderOrder=1; scene.add(m); }

  // chalk: foul lines and batter's boxes as crisp 4 in strips laid on the ground (turf paint on grass, powdery chalk on the dirt)
  { function chalkTex(powder){
      const c=document.createElement('canvas'); c.width=64; c.height=512; const g=c.getContext('2d'), im=g.createImageData(64,512), d=im.data;
      for(let y=0;y<512;y++){ const wob=Math.sin(y*0.07)*1.5+Math.sin(y*0.31)*0.8;
        for(let x=0;x<64;x++){ const i=(y*64+x)*4, e=Math.min(x+1.5-wob*0.6, 62.5+wob*0.6-x);           // soft, slightly wandering edges
          let a=Math.max(0,Math.min(1,e/3)); a*= powder ? 0.62+0.38*Math.random() : 0.82+0.18*Math.random();
          if(powder && Math.random()<0.08) a*=0.35;                                       // chalk dust gaps
          const v=powder?236:228; d[i]=v; d[i+1]=v; d[i+2]=v-6; d[i+3]=a*255; } }
      g.putImageData(im,0,0); const t=new THREE.CanvasTexture(c); t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace;
      t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t; }
    const turfT=chalkTex(false), dirtT=chalkTex(true), LW=0.68;   // DW: double the 4 in chalk
    const mat=(t,len)=>{ const m=new THREE.MeshBasicMaterial({map:t.clone(),transparent:true,depthWrite:false,color:0xe6e6df,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
      m.map.repeat.set(1,Math.max(1,len/6)); m.map.wrapT=THREE.RepeatWrapping; m.map.needsUpdate=true; return m; };
    function strip(x0,y0,x1,y1,tex){
      const len=Math.hypot(x1-x0,y1-y0), m=new THREE.Mesh(new THREE.PlaneGeometry(LW,len),mat(tex,len));
      m.rotation.order='YXZ'; m.rotation.x=-Math.PI/2; m.rotation.y=Math.atan2(x1-x0,y1-y0)*-1;
      m.position.copy(W((x0+x1)/2,(y0+y1)/2,0.04)); m.renderOrder=3; scene.add(m); }
    const pw=8.5/12, gap=0.5, PF=17/12, BF=pw+gap+0.34+1.5, BB=BF-5.5,   // DW: the foul line meets the middle of each box's front line (like the real field); box 5.5 ft long   // origin = back point of the plate (distances are measured from there); plate front at 17 in
      ARC=13/Math.SQRT2, P=FENCE_LINE/Math.SQRT2;
    for(const s of [-1,1]){
      const xi=s*(pw+gap+LW/2), xo=s*(pw+gap+LW/2+3);
      strip(xi,BB,xi,BF,dirtT); strip(xo,BB,xo,BF,dirtT); strip(xi-s*LW/2,BF,xo+s*LW/2,BF,dirtT); strip(xi-s*LW/2,BB,xo+s*LW/2,BB,dirtT);   // batter's box
      strip(s*BF,BF,s*ARC,ARC,dirtT);                    // foul line on the dirt, from the box corner
      { const Ps=POLE_D(s)/Math.SQRT2; strip(s*ARC,ARC,s*(Ps-0.6),Ps-0.6,turfT); }            // and out to the foul pole on turf
    }
    // bases: 2 ft bags sitting on top of the chalk; 1B/3B outer edge even with the outside of the foul line (DW)
    const bagTop=new THREE.MeshLambertMaterial({color:0xf6f6f1, emissive:0x9a9a96}), bagSide=new THREE.MeshLambertMaterial({color:0xb8b8b2, emissive:0x3c3c3a});
    const bagMat=[bagSide,bagSide,bagTop,bagSide,bagSide,bagSide];               // bright top, shaded sides so it reads as a raised bag
    const shTex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), gr=g.createRadialGradient(32,32,8,32,32,32);
      gr.addColorStop(0,'rgba(0,0,0,.55)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })();
    const BASE=BASE_FT, BS=2, BH=0.3, LH=LW/2-0.04, bag=(cx,cy,rot)=>{
      const sh=new THREE.Mesh(new THREE.PlaneGeometry(BS*1.5,BS*1.5),new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}));   // soft contact shadow
      sh.rotation.x=-Math.PI/2; sh.rotation.z=rot; sh.position.copy(W(cx+0.25,cy-0.25,0.05)); sh.renderOrder=4; scene.add(sh);
      const g=new THREE.BoxGeometry(BS,BH,BS); const m=new THREE.Mesh(g,bagMat); m.position.copy(W(cx,cy,BH/2+0.02)); m.rotation.y=rot; scene.add(m); };
    for(const s of [-1,1]){ const u=[s/Math.SQRT2,1/Math.SQRT2], n=[-s/Math.SQRT2,1/Math.SQRT2], along=BASE-BS/2, off=-LH+BS/2;
      bag(u[0]*along+n[0]*off, u[1]*along+n[1]*off, Math.PI/4); }
    bag(0, BASE*Math.SQRT2, Math.PI/4);
    realPlate();
    buildFielders(); buildPeople();
  }

  // fence distance signs: white numbers on the black wall
  /* DW 2026-11-19: the Real parks get our numbers too, with the true distances, painted on a patch of the picture's own wall colour (covers the picture's numbers, which are often wrong) */
  let wallPix=null;
  if(PARK.photo){ try{ const im=await new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=TEX.photo; }); const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d'); g.drawImage(im,0,0); wallPix={g,w:im.width,h:im.height}; }catch(e){} }
  const wallColAt=a=>{ if(!wallPix) return null; const P=CLE_PHOTO_(), LX=P.LX||235, RX=P.RX||1740, x=LX+(a+45)*(RX-LX)/90;
    const ca=(arr)=>{ if(typeof arr==='number') return arr; const i=x/10, i0=Math.max(0,Math.min(arr.length-1,Math.floor(i))), i1=Math.min(arr.length-1,i0+1), f=i-i0; return arr[i0]*(1-f)+arr[i1]*f; };
    const cy=ca(P.cut), wy=P.wt!=null?ca(P.wt):cy-30, sx=wallPix.w/P.W, sy=wallPix.h/P.top;
    const y0=Math.round((wy+(cy-wy)*0.15)*sy), y1=Math.max(y0+1,Math.round((cy-(cy-wy)*0.15)*sy)), hw=Math.max(2,Math.round(0.006*wallPix.w)), x0=Math.max(0,Math.round(x*sx)-hw);
    try{ const d=wallPix.g.getImageData(x0,y0,2*hw,y1-y0).data, R=[],G=[],B=[]; for(let i=0;i<d.length;i+=4){ R.push(d[i]); G.push(d[i+1]); B.push(d[i+2]); }
      const med=v=>v.slice().sort((p,q)=>p-q)[v.length>>1]; const L=R.map((v,i)=>0.3*v+0.59*G[i]+0.11*B[i]), mL=L.reduce((p,q)=>p+q,0)/L.length, sd=Math.sqrt(L.reduce((p,q)=>p+(q-mL)*(q-mL),0)/L.length);
      return [med(R),med(G),med(B)]; }catch(e){ return null; } };
  for(const [a,txt] of (PARK.nums||[[-43,PARK.LF],[-22.5,PARK.LC],[0,PARK.CF],[22.5,PARK.RC],[43,PARK.RF]]).map(([a,d])=>[(PARK.signAt&&PARK.signAt[a]!=null)?PARK.signAt[a]:a,String(d)])){   /* signAt moves a sign off a scoreboard (Fenway) */
    if(PARK.photo||PARK.ssp) continue;
    if(PARK.hou3||PARK.tor3||PARK.mai||PARK.cin||PARK.pif) continue;   /* hou3: the numbers are painted on the wall pictures (mai too) */
    if(PARK.aub3 && Math.abs(a)<40) continue;   /* aub 2026-12-18: the signs cover the wall there (no numbers in his picture) */
    if(PARK.ct && Math.abs(a)<30) continue;   /* colt3d: 395 and 420 are painted on the wall's own picture (DW 2026-12-18: they were cut off) */   // Real parks: numbers are painted on the picture (paintWallNumbers)
    const bg=null;
    const ph=bg?Math.min(10,fenceH(a)):6.5, pw=bg?Math.max(14,Math.min(24,ph*2.4)):13;   /* Real: the patch covers the wall's full height there, wide enough to hide the picture's own number */
    const c=document.createElement('canvas'); c.width=Math.round(256*pw/ph); c.height=256; const x=c.getContext('2d'); const CW=c.width;
    const lumBg=bg?(0.3*bg[0]+0.59*bg[1]+0.11*bg[2])/255:0;
    if(bg){ x.fillStyle=`rgb(${bg[0]},${bg[1]},${bg[2]})`; x.fillRect(0,0,CW,256); for(let k=0;k<2500;k++){ const v=(Math.random()-0.5)*14; x.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/100})`; x.fillRect(Math.random()*CW,Math.random()*256,2,2); } }
    // painted-on look: slightly tall, condensed numerals in off-white, worn by weather
    x.save(); x.translate(CW/2,128); x.scale(bg?0.62:0.8,bg?0.95:1.15); x.fillStyle=PARK.numCol||(lumBg>0.55?'#24262a':'#dcd9cf'); x.font='bold 205px "Arial Narrow", Arial, Helvetica, sans-serif'; x.textAlign='center'; x.textBaseline='alphabetic';
    { const mt=x.measureText(txt), asc=mt.actualBoundingBoxAscent||150, dsc=mt.actualBoundingBoxDescent||0; x.fillText(txt,0,(asc-dsc)/2); } x.restore();   // DW: digits centered exactly
    x.globalCompositeOperation=bg?'source-atop':'destination-out';
    for(let k=0;k<(bg?0:1800);k++){ x.fillStyle=`rgba(0,0,0,${0.15+Math.random()*0.5})`; x.fillRect(Math.random()*512,Math.random()*256,1+Math.random()*3,1+Math.random()*2); }
    x.globalCompositeOperation='source-over';
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=renderer.capabilities.getMaxAnisotropy();
    const hd=(pw/2)/fenceR(a)*180/Math.PI, bend=Math.max(0,fenceR(a)-fenceR(a-hd),fenceR(a)-fenceR(a+hd));   // where the fence turns sharply, bring the patch forward so its ends stay in front of the wall
    const r=fenceR(a)-(bg?0.1+bend:1.0), th=a*Math.PI/180;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph), new THREE.MeshBasicMaterial({map:t,transparent:!bg,opacity:bg?1:0.95,color:(bg||PARK.numCol)?0xffffff:0xe4e3dc,depthWrite:!!bg,fog:!bg,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
    m.position.copy(W(r*Math.sin(th), r*Math.cos(th), PARK.numLow?4.3:bg?Math.min(fenceH(a)/2,9):fenceH(a)/2)); m.lookAt(W(0,0,PARK.numLow?4.3:fenceH(a)/2)); m.renderOrder=2;
    if(/^fen/.test(PARK_ID)){ const P=q=>{ const b=Math.max(-45,Math.min(45,q)), u=b*Math.PI/180, R=fenceR(b); return [R*Math.sin(u),R*Math.cos(u)]; }, A=P(a-hd), B=P(a+hd), L=Math.hypot(B[0]-A[0],B[1]-A[1])||1, nx=-(B[1]-A[1])/L, ny=(B[0]-A[0])/L; m.lookAt(m.position.clone().add(W(-nx*50,-ny*50,0).sub(W(0,0,0)))); (window.__fenceNums=window.__fenceNums||[]).push([a,pw]); }   /* fullbunt 2026-12-22: Fenway's numbers lie flat along the wall (the ends of 380 and 302 were buried in it) */
    scene.add(m); }   // DW: exactly halfway up the fence

  // foul poles: ground to 45 ft, as thick as the fence topper, with a perforated yellow screen on the fair side from the fence top up
  if(!PARK.photo){ const POLE_TOP=PARK.poleTop||45, poleMat=new THREE.MeshLambertMaterial({color:PARK.poleHex!=null?PARK.poleHex:0xffd23f, emissive:PARK.poleHex!=null?0x7a8084:PARK.poleGlow?0x8a6c00:0x5a4300});
    const scr=document.createElement('canvas'); scr.width=64; scr.height=512; const g=scr.getContext('2d');
    g.fillStyle=PARK.poleHex!=null?'#'+PARK.poleHex.toString(16).padStart(6,'0'):'#ffd23f'; g.fillRect(0,0,64,512); g.globalCompositeOperation='destination-out';
    for(let y=6;y<512;y+=7) for(let x=(y/7)%2?5:8.5;x<60;x+=7){ g.beginPath(); g.arc(x,y,2.4,0,Math.PI*2); g.fill(); }
    g.globalCompositeOperation='source-over'; g.fillStyle=PARK.poleHex!=null?'#b9c0c5':'#ff4d5a';
    g.fillRect(0,0,64,5); g.fillRect(0,507,64,5); g.fillRect(59,0,5,512); g.fillRect(0,0,5,512); for(const y of [171,341]) g.fillRect(0,y-3,64,6);   // frame and two cross bars (three panels, like DW's photo)
    const scrT=new THREE.CanvasTexture(scr); scrT.colorSpace=THREE.SRGBColorSpace; scrT.anisotropy=renderer.capabilities.getMaxAnisotropy();
    const scrMat=new THREE.MeshLambertMaterial({map:scrT, emissive:PARK.poleHex!=null?0x6c7074:PARK.poleGlow?0x7a5e00:0x3a2c00, transparent:true, alphaTest:0.3, side:THREE.DoubleSide});
    for(const s of [-1,1]){ const p=POLE_D(s)/Math.SQRT2, x=s*(p-0.6), y=p-0.6;          // just on the field side of the fence
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,POLE_TOP,16), poleMat); pole.position.copy(W(x,y,POLE_TOP/2)); scene.add(pole);
      const FH=fenceH(s*45), GAP=1.5, w=PARK.poleScrW||2.6, h=POLE_TOP-FH-GAP, ux=-s, uy=0;   // DW: screen starts 1.5 ft above the fence topper                                      // screen runs from the pole toward fair ground, along the fence
      const ang=Math.atan2(y,x), tx=-Math.sin(ang)*s, ty=Math.cos(ang)*s;          // tangent to the fence, pointing into fair territory
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), scrMat);
      const cx=x+tx*(w/2+0.5), cy=y+ty*(w/2+0.5);
      m.position.copy(W(cx,cy,FH+GAP+h/2)); m.lookAt(W(cx-Math.cos(ang)*10, cy-Math.sin(ang)*10, FH+GAP+h/2)); if(s>0) m.scale.x=-1; scene.add(m); } }

  // behind the fence, cut out of DW's photos and night-graded
  const [stripR,stripL,towerT]=await Promise.all([loadTex(TEX.stripR),loadTex(TEX.stripL),loadTex(TEX.tower)]);
  const cutMat=t=>new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:0.35,side:THREE.DoubleSide,fog:false});
  // tree line: RF building + RC trees on the right, the same tree line mirrored on the left
  const STRIP_PX=307, DEG_PER_PX=0.068, BASE=FENCE_H-4;
  
  // DW 2026-11-16: trees (and the RF building strip) taken out for now; new things go behind the fence later
  // treeStrip(stripR, 2, 46); treeStrip(stripL, -46, -2);
  // a flat cutout standing on the ground at (x,y), turned to face home plate
  function board(tex,x,y,w,h,base=BASE){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),cutMat(tex)); m.position.copy(W(x,y,base+h/2)); m.lookAt(W(0,0,base+h/2)); scene.add(m); return m; }
  // batter's eye, center field: solid black, twice the old size
  if(!PARK.photo && !PARK.champ && !PARK.ssp && !PARK.llp && !PARK.f65 && !PARK.ct && !PARK.aub3 && !PARK.hou3 && !PARK.tor3 && !PARK.polo3 && !PARK.grf && !PARK.swe && !PARK.mai && !PARK.lv && !PARK.cin && !PARK.pif){ const m=realBattersEye(); m.position.copy(W(0,EYE_Y,0)); m.lookAt(W(0,0,0)); scene.add(m); }
  if(!PARK.photo && !PARK.champ && !PARK.ssp && !PARK.llp && !PARK.f65 && !PARK.ct && !PARK.aub3 && !PARK.hou3 && !PARK.tor3 && !PARK.polo3 && !PARK.grf && !PARK.swe && !PARK.mai && !PARK.lv && !PARK.cin && !PARK.pif && !PARK.tgt) scene.add(buildVideoBoard());
  try{ if(!VB.cardData && ROSTER._lineup){ const L=ROSTER._lineup, b=L[0], c=b.conf||{}, n=k=>Number(c[k])||0, f=v=>v>=1?v.toFixed(3):v.toFixed(3).slice(1), AB=n('AB'), PA=n('PA');   /* standalone page: leadoff man's card until the sandbox sends the live one */
      const obp=PA?(n('H')+n('BB'))/PA:0, slg=AB?(n('1B')+2*n('2B')+3*n('3B')+4*n('HR'))/AB:0;
      drawBoardCard({name:b.name, pos:b.pos, obp:f(obp), hr:n('HR'), rbi:n('RBI'), pa:[], lineup:L.map((p,i)=>({name:p.name, line:'0-0', up:i===0})), innings:[], runs:0, hits:0, outs:0}); } }catch(e){}
  renderer.domElement.addEventListener('click',e=>{ const r=renderer.domElement.getBoundingClientRect(); const it=boardHitTest(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1); if(it) boardZoom(it); });   /* DW: click a screen or ad to see it full size */   /* DW 2026-11-17: video board left of the batter's eye */   // realism pass: windscreen panels on a steel frame   // DW: 10 ft behind the center-field fence
  if(!PARK.photo){ buildFlag(PARK.champ?chFlagO():PARK.f65?f65FlagO():PARK.ct?ctFlagO():PARK.aub3?aubFlagO():PARK.hou3?houFlagO():PARK.grf?grFlagO():PARK.tor3?(PARK.tok?tokFlagO():torFlagO()):PARK.polo3?poloFlagO():PARK.swe?sweFlagO():PARK.fod?fodFlagO():PARK.mai?maiFlagO():PARK.lv?lvFlagO():PARK.cin?cinFlagO():PARK.pif?pifFlagO():undefined); if(PARK.pif) pifFlags(); if(PARK.ct) ctTexasFlag(); } else if(CLE_PHOTO_().flag) buildFlag(photoFlagSpot()); else { scene.add(new THREE.AmbientLight(0xffffff,0.75)); const sun=new THREE.DirectionalLight(0xfff1dc,1.6); sun.position.copy(W(0,-200,140)); scene.add(sun); }   // photo parks have their own flag in the picture (but keep the park lights)
  // light towers, left center and right center: the night photo added as light, plus a glow on the lamps
  const glowTex=makeGlow();
  if(!PARK.photo && !PARK.ssp && !PARK.llp && !PARK.f65 && !PARK.ct && !PARK.aub3 && !PARK.hou3 && !PARK.tor3 && !PARK.grf && !PARK.swe && !PARK.mai && !PARK.lv && !PARK.cin && !PARK.pif && !PARK.tgt && !PARK.fod && !PARK.polo3) for(const s of [-1,1]){ const a=s*24*Math.PI/180, R=fenceR(24)+75; realLightTower(R*Math.sin(a), R*Math.cos(a), glowTex); }   // realism pass: 3D steel towers

  // ball, its shadow and a short trail
  ball=new THREE.Mesh(new THREE.SphereGeometry(0.55,32,24), new THREE.MeshBasicMaterial({map:(()=>{   /* DW 2026-11-19: Dudley Thunder ZN Stadium ball drawn from DW's own video: curved two-piece seam, raised blue stitching, real printing (USSSA side kept for now; DW decides later) */
    const c=document.createElement('canvas'); c.width=1024; c.height=512; const g=c.getContext('2d'); g.fillStyle='#e2f334'; g.fillRect(0,0,1024,512);
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
    const im=new Image(); im.onload=()=>{ g.drawImage(im,0,0,1024,512); t.needsUpdate=true; }; im.src=window.BALL_TEX_URL; return t; })()}));
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:makeGlow(),color:0xfaff9a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
  halo.scale.set(5,5,1); /* DW: no glow on the ball */ ball.visible=false; scene.add(ball);
  // DW: a stronger ball shadow. Under stadium lights a ball throws one shadow per light bank, so: a dark spot under it plus one from each tower.
  { const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(0.45,'rgba(0,0,0,.9)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64);
    const tx=new THREE.CanvasTexture(c); ballShadow=new THREE.Group(); ballShadow.visible=false; scene.add(ballShadow);
    const mk=()=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1), new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8})); m.rotation.x=-Math.PI/2; m.renderOrder=7; ballShadow.add(m); return m; };
    const a=24*Math.PI/180, R=fenceR(24)+75;
    ballShadow.userData={ main:mk(), lights:[[-R*Math.sin(a),R*Math.cos(a),100],[R*Math.sin(a),R*Math.cos(a),100],[-60,-150,95],[60,-150,95]].map(L=>({L,m:mk()})) }; setShadows(SHADOWS_ALL); }
  { const g=new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(90*3),3)); g.setDrawRange(0,0); trail=new THREE.Line(g, new THREE.LineBasicMaterial({color:0xfaff9a,transparent:true,opacity:.55})); trail.frustumCulled=false; trail.visible=TRAIL_ON; }
  scene.add(trail);
}
/* ============ Flag pole + American flag blowing in a random wind ============ */
const WIND={ mph:0, dir:0, tMph:0, tDir:0, next:Infinity };   /* DW 2026-11-17: no wind by default */   // dir = where the wind blows TO (deg, 0 = toward center field, + = toward right)
WIND.tMph=WIND.mph; WIND.tDir=WIND.dir;
const WEATHER={temp:70, hum:40, day:false, change:30};   // see setWeather
let flag=null; const FLAG_SPEED={v:5};   // DW: flag motion speed slider

/* DW 2026-11-19: Real parks: our waving flag goes on the picture's own pole (the picture's still flag is painted out), just in front of the picture */
function photoFlagSpot(){ const P=CLE_PHOTO_(), F=P.flag, LX=P.LX||235, RX=P.RX||1740, a=-45+(F.x-LX)*90/(RX-LX), ac=Math.max(-45,Math.min(45,a));
  const at=(arr)=>{ const i=F.x/10, i0=Math.max(0,Math.min(arr.length-1,Math.floor(i))), i1=Math.min(arr.length-1,i0+1), f=i-i0; return arr[i0]*(1-f)+arr[i1]*f; };
  const wy=at(P.wt), poleH=fenceH(ac)+(wy-F.top)*(P.pxft||0.3), r=(Math.abs(a)<=45?fenceR(a):fenceR(ac)+(Math.abs(a)-45)*3)+0.3, th=a*Math.PI/180;
  return { px:r*Math.sin(th), py:r*Math.cos(th), poleH, noPole:true, k:Math.max(0.45,Math.min(1.1,poleH/70)) }; }
function buildFlag(o){ o=o||{};
  const POLE_H=o.poleH||70;                                             // 2/3 of the 105 ft light towers
  const FA=PARK.flagA!=null?PARK.flagA:PARK.ssp?-9:PARK.boardLC?17:-17,   /* boardlc: flag swaps to right center when the board is in left center */ a=FA*Math.PI/180, R=fenceR(FA)+(PARK.flagR!=null?PARK.flagR:40);   /* DW 2026-11-23: Sandy Springs flag right of the LC light pole */   /* DW: between the left-center light tower (-24 deg) and the batter's eye (edge ~-10 deg) */ const px=o.px!=null?o.px:R*Math.sin(a), py=o.py!=null?o.py:R*Math.cos(a);
  scene.add(new THREE.AmbientLight(0xffffff,PARK.day?1.05:0.75));
  const sun=new THREE.DirectionalLight(PARK.day?0xfff6e8:0xfff1dc,PARK.day?2.1:1.6); sun.position.copy(PARK.day?W(-260,-120,420):W(0,-200,140)); scene.add(sun);   // the park lights, from behind home
  if(!o.noPole) realFlagPole(px,py,POLE_H);   // realism pass: brushed aluminium, gold ball, halyard, concrete base
  // cloth: a grid of particles pinned along the hoist, pulled by gravity and pushed by the wind (Verlet + distance constraints)
  const k=o.k||1, L=24*k, H=12.6*k, NX=30, NY=16, top=POLE_H-0.8*k, P0=W(px,py,0);   // DW: bigger flag (was 15 x 8 ft)
  const geo=new THREE.PlaneGeometry(L,H,NX,NY);
  const n=(NX+1)*(NY+1), pos=new Float32Array(n*3), prev=new Float32Array(n*3);
  for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++){ const k=j*(NX+1)+i;    // start hanging straight down beside the pole
    pos[k*3]=P0.x+0.7; pos[k*3+1]=top-j*H/NY-i*L/NX; pos[k*3+2]=P0.z+0.01*i; }
  prev.set(pos);
  const cons=[]; const rx=L/NX, ry=H/NY, rd=Math.hypot(rx,ry);
  for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++){ const k=j*(NX+1)+i;
    if(i<NX) cons.push(k,k+1,rx); if(j<NY) cons.push(k,k+NX+1,ry);
    if(i<NX&&j<NY){ cons.push(k,k+NX+2,rd); cons.push(k+1,k+NX+1,rd); } }
  const mat=realFlagMaterial();
  const mesh=new THREE.Mesh(geo,mat); mesh.frustumCulled=false; scene.add(mesh);
  flag={mesh,pos,prev,cons,NX,NY,H,top,hx:P0.x+0.7,hz:P0.z,acc:0};
  for(let s=0;s<300;s++) stepFlag(1/60, s/60);                       // settle before the first frame
}
function stepFlag(dt,s){
  const f=flag, p=f.pos, q=f.prev, NX=f.NX, NY=f.NY, n=(NX+1)*(NY+1);
  const _fm=Math.max(0,WIND.mph||0), _fe=_fm<5?_fm*(_fm/5)*(_fm/5):_fm;   /* flagcalm 2026-12-04 */
  const gust=Math.max(0, _fe*(1+0.25*Math.sin(s*0.9)+0.15*Math.sin(s*2.7+1)+0.1*Math.sin(s*5.3+2)));
  const d=WIND.dir*Math.PI/180, W_=gust*1.467, wx=Math.sin(d)*W_, wz=-Math.cos(d)*W_;   // ft/s in three's x and z
  for(let k=0;k<n;k++){ const i=k%(NX+1), j=(k/(NX+1))|0; if(i===0) continue;
    const x=p[k*3],y=p[k*3+1],z=p[k*3+2], vx=(x-q[k*3])/dt, vy=(y-q[k*3+1])/dt, vz=(z-q[k*3+2])/dt;
    // turbulence: little swirls that travel down the flag
    const tb=0.35*Math.sin(i*0.55 - s*7.0 + j*0.3) + 0.2*Math.sin(i*0.9 + j*0.7 - s*11.0);
    const CD=3.2, ax=(wx*(1+tb*0.4)-vx)*CD, ay=-32 + (tb*W_*0.25 - vy)*CD*0.3, az=(wz*(1+tb*0.4)-vz)*CD;
    const sideKick=tb*W_*0.7;                                               // flutter across the wind
    const fx=ax + Math.cos(d)*sideKick*0.6, fz=az + Math.sin(d)*sideKick*0.6;
    q[k*3]=x; q[k*3+1]=y; q[k*3+2]=z;
    p[k*3]=x+(x-q[k*3]+vx*dt)*0.0 + vx*dt*0.985 + fx*dt*dt; p[k*3+1]=y + vy*dt*0.985 + ay*dt*dt; p[k*3+2]=z + vz*dt*0.985 + fz*dt*dt; }
  const C=f.cons;
  for(let it=0;it<8;it++){   // DW 2026-11-19: back to 8 passes (the stutter was the browser not using the graphics card, not the cloth)
    for(let c=0;c<C.length;c+=3){ const a=C[c]*3, b=C[c+1]*3, r=C[c+2];
      const dx=p[b]-p[a], dy=p[b+1]-p[a+1], dz=p[b+2]-p[a+2], L=Math.hypot(dx,dy,dz)||1e-6, e=(L-r)/L*0.5;
      const ia=(C[c]%(NX+1))===0, ib=(C[c+1]%(NX+1))===0;
      if(ia&&!ib){ p[b]-=dx*e*2; p[b+1]-=dy*e*2; p[b+2]-=dz*e*2; }
      else if(ib&&!ia){ p[a]+=dx*e*2; p[a+1]+=dy*e*2; p[a+2]+=dz*e*2; }
      else if(!ia&&!ib){ p[a]+=dx*e; p[a+1]+=dy*e; p[a+2]+=dz*e; p[b]-=dx*e; p[b+1]-=dy*e; p[b+2]-=dz*e; } }
    for(let j=0;j<=NY;j++){ const k=j*(NX+1); p[k*3]=f.hx; p[k*3+1]=f.top-j*f.H/NY; p[k*3+2]=f.hz; }   // hoist stays on the pole
  }
}
function updateFlag(now,dt){
  if(!flag) return;   /* liteflag 2026-12-14: wind runs in Light graphics too */
  const s=now/1000;
  if(s>WIND.next){ WIND.next=s+8+Math.random()*14;                      // every so often the wind may change (DW: chance set by the Wind change slider)
    const hit=Math.random()*100<WEATHER.change;
    if(WIND.mode==='random' && !WIND.base){ WIND.base={mph:(window.__rndWindMph?window.__rndWindMph():Math.round(Math.random()*12)), dir:(Math.random()-0.5)*360}; }   /* lobby games (mp=1): no big shift, every hitter gets the same wind */
    if(WIND.bigDone==null) WIND.bigDone=/[?&]mp=1/.test(location.search);   /* wind13 2026-12-08: one big shift a game at most */
    if(WIND.mode && WIND.mode!=='calm' && WIND.base){ const B=WIND.base, cl=(v,a,b)=>Math.max(a,Math.min(b,v)); if(!WIND.org) WIND.org={mph:B.mph, dir:B.dir};
      if(hit && !WIND.bigDone && Math.random()<0.12){ WIND.bigDone=true; const sg=()=>Math.random()<0.5?-1:1; B.mph=cl(B.mph+sg()*(4+Math.random()*6),0,20); B.dir+=sg()*(45+Math.random()*60); WIND.org={mph:B.mph, dir:B.dir}; WIND.trend=0; }
      else if(hit){ const O=WIND.org; if(!WIND.trend) WIND.trend=Math.random()<0.5?-1:1; B.mph=cl(B.mph+WIND.trend*Math.random()*1.5, Math.max(0,O.mph-6), Math.min(25,O.mph+6)); if(WIND.mode==='city') B.dir=cl(B.dir+(Math.random()-0.5)*16, O.dir-25, O.dir+25); }   /* windtrend 2026-12-08: small changes one way, up to 6 mph from where it started */
      if(hit){ WIND.tMph=cl(B.mph+(Math.random()-0.5)*4,0,25); WIND.tDir=B.dir+(Math.random()-0.5)*24; }
      else { WIND.tMph=B.mph; WIND.tDir=B.dir; } } }
  const k=1-Math.exp(-dt*(WIND.mode&&WIND.mode!=='random'?1.5:0.4)); WIND.mph+=(WIND.tMph-WIND.mph)*k; WIND.dir+=(WIND.tDir-WIND.dir)*k;
  // DW (smoothness): the cloth runs in real time (120 steps a second, at most 3 a frame); the speed slider speeds up the gusts and ripples
  // instead of running the whole cloth 5x over, which was eating most of every frame.
  if(LITE){ if(!flag.liteSet){ flag.liteSet=true; for(let i=0;i<240;i++){ flag.ts=(flag.ts||0)+(1/120)*FLAG_SPEED.v; stepFlag(1/120,flag.ts); } flag.mesh.geometry.attributes.position.array.set(flag.pos); flag.mesh.geometry.attributes.position.needsUpdate=true; flag.mesh.geometry.computeVertexNormals(); } return; }   /* liteflag 2026-12-14: hung once, then still */
  flag.ts=(flag.ts||0)+Math.min(dt,0.05)*FLAG_SPEED.v; flag.acc+=Math.min(dt,0.05); let nst=0; const mx=dt>0.04?1:3; while(flag.acc>=1/120 && nst<mx){ stepFlag(1/120,flag.ts); flag.acc-=1/120; nst++; } if(nst>=mx) flag.acc=Math.min(flag.acc,1/120);   /* DW 2026-11-19: full-quality cloth again, 120 steps a second, up to 3 a frame */   /* 60 Hz cloth, never more than 2 steps a frame (1 after a slow frame) so a slow frame can't snowball */
  flag.mesh.geometry.attributes.position.array.set(flag.pos); flag.mesh.geometry.attributes.position.needsUpdate=true; flag.mesh.geometry.computeVertexNormals();
}
const WIND_DIRS={outL:-35,outLC:-22,outC:0,outRC:22,outR:35,inL:145,inLC:158,inC:180,inRC:-158,inR:-145,lr:90,rl:-90};   /* wind13 2026-12-08 */
function setWind(mode,mph,dir,mean){            // mode: random | calm | outL outC outR | inL inC inR | lr rl ; dir is where the wind blows TO
  if(PARK.dome){ mode='calm'; mph=0; }   /* dome 2026-12-20 (DW): in the domes (Houston, Toronto) the roof is closed: never any wind, in games and the HR Derby */
  WIND.mode=mode;
  if(mode==='random'){ WIND.base=null; WIND.org=null; WIND.trend=0; WIND.next=0; return; }
  const m=mode==='calm'?0:Number(mph);
  WIND.tMph=m; WIND.tDir=dir!=null?Number(dir):(WIND_DIRS[mode]??WIND.dir); WIND.mean=mean;
  while(WIND.tDir-WIND.dir>180) WIND.tDir-=360; while(WIND.tDir-WIND.dir<-180) WIND.tDir+=360;   // swing the short way round
  WIND.mph=WIND.tMph; WIND.dir=WIND.tDir;   /* windsnap 2026-12-08: a picked wind applies at once (the easing only ran while the field was drawn) */
  WIND.base={mph:m, dir:WIND.tDir}; WIND.org=null; WIND.trend=0; WIND.next = (mode!=='calm' && WEATHER.change>0) ? performance.now()/1000+8+Math.random()*10 : Infinity;   // a picked wind can still shift (Wind change %)
}
function windText(){
  const m=Math.round(WIND.mph); if(m<3) return 'wind calm';
  const a=((WIND.dir%360)+540)%360-180, side=x=>x<-15?'left':x>15?'right':'center';
  if(Math.abs(a)<=60) return `wind ${m} mph out to ${side(a)==='center'?'center':side(a)+' field'}`;
  if(Math.abs(a)>=120){ const b=a>0?a-180:a+180; return `wind ${m} mph in from ${side(b)==='center'?'center':side(b)+' field'}`; }
  return `wind ${m} mph ${a>0?'left to right':'right to left'}`;
}

function quad(mat,a,b,c,d){
  const g=new THREE.BufferGeometry(); const P=[a,b,c,d].map(p=>W(p[0],p[1],p[2]));
  g.setFromPoints([P[0],P[1],P[2],P[0],P[2],P[3]]); scene.add(new THREE.Mesh(g,mat));
}
function makeGlow(){
  const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d');
  const g=x.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.25,'rgba(255,255,255,.45)'); g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g; x.fillRect(0,0,128,128); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}

/* ============ Ball flight: 12 in softball with drag and backspin lift ============ */
const BALL = { mass:0.19, area:Math.PI*0.0973*0.0973/4, Cd:0.33, Cl:0.12, rho:1.2 }; window.__BALL=BALL;   // Cd tuned to DW: pros (118 mph) ~500 ft with wind out, still homer with it blowing in

/* ===== DW 2026-11-17: impact sounds (made in the browser, no recordings): padded fence thump, wood knock off the batter's eye, ting off a foul pole, clang off the video board ===== */
let __fAudio=null;
function fAudio(){ try{ if(window.__sbAudio) return window.__sbAudio(); if(!__fAudio) __fAudio=new (window.AudioContext||window.webkitAudioContext)(); if(__fAudio.state==='suspended') __fAudio.resume(); return __fAudio; }catch(e){ return null; } }
addEventListener('pointerdown',()=>{ if(!window.__sbAudio) fAudio(); });
function noiseBuf(a,sec){ const n=Math.max(1,Math.round(a.sampleRate*sec)), b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; return b; }
/* DW: very realistic impact sounds: rendered offline from physical models of the real materials (padded wall, plywood batter's eye, steel pole, LED board), 3 takes each */
const IMPACT_SRC={"fence": [__MEDIA["field3d_33_41"], __MEDIA["field3d_33_42"], __MEDIA["field3d_33_43"]], "wood": [__MEDIA["field3d_33_44"], __MEDIA["field3d_33_45"], __MEDIA["field3d_33_46"]], "pole": [__MEDIA["field3d_33_47"], __MEDIA["field3d_33_48"], __MEDIA["field3d_33_49"]], "board": [__MEDIA["field3d_33_50"], __MEDIA["field3d_33_51"], __MEDIA["field3d_33_52"]]}, IMPACT_BUF={}; window.__impactBuf=IMPACT_BUF;
function impactLoad(a){ for(const k in IMPACT_SRC){ if(IMPACT_BUF[k]) continue; IMPACT_BUF[k]=[]; IMPACT_SRC[k].forEach((u,i)=>{ const bin=Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0)).buffer; a.decodeAudioData(bin).then(b=>{ IMPACT_BUF[k][i]=b; }).catch(()=>{}); }); } }
addEventListener('pointerdown',()=>{ const a=fAudio(); if(a) impactLoad(a); }); addEventListener('keydown',()=>{ try{ const a=fAudio(); if(a) impactLoad(a); }catch(e){} });
window.__impDuck=function(){ try{ const now=performance.now(); for(const el of document.querySelectorAll('audio,video')){ if(el.paused||el.muted) continue; if(el.__duckUntil && el.__duckUntil>now){ el.__duckUntil=now+650; continue; } const v0=el.volume; el.__duckV=v0; el.__duckUntil=now+650; el.volume=v0*0.4; const back=()=>{ if(performance.now()<el.__duckUntil){ setTimeout(back,80); return; } if(Math.abs(el.volume-el.__duckV*0.4)<0.02) el.volume=el.__duckV; el.__duckUntil=0; }; setTimeout(back,650); } }catch(e){} };   /* hitsnd: crowd and music dip under a wall/board/pole hit */
function impactSlap(a,kind,ms){ try{ const t0=a.currentTime+0.005, src=a.createBufferSource(); src.buffer=noiseBuf(a,0.09); const bp=a.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=kind==='fence'?1300:kind==='wood'?1700:2200; bp.Q.value=1.1; const g=a.createGain(); g.gain.setValueAtTime(0.9*ms,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+(kind==='fence'?0.07:0.05)); src.connect(bp).connect(g).connect(a.destination); src.start(t0); }catch(e){} }   /* hitsnd: a mid slap laptop and phone speakers can play */
function impactSound(kind, vel){ if(kind==='lamp'){ try{ window.__impDuck(); }catch(e){} synthImpact('glass',40); lampZap(); lampOhh(); return; } if(kind==='gong'||kind==='splash'||kind==='leaves'||kind==='net'||kind==='balloon'){ try{ chHitSound(kind,1); }catch(e){} return; } if(kind!=='grass' && kind!=='click' && kind!=='mesh') try{ window.__impDuck(); }catch(e){}
  if(kind==='metal'||kind==='concrete'){ const ch=window.__chHitSound||(typeof chHitSound==='function'?chHitSound:null); if(ch){ ch(kind,0.8); return; } }   /* polesnd 2026-12-16 DW: a foul pole (and a hard wall) was silent at every park but Champ Stadium: 'metal'/'concrete' only played after the Champions build set __chHitSound */ const a=fAudio(); if(!a) return; impactLoad(a);
  const bufs=(IMPACT_BUF[kind]||[]).filter(Boolean);
  if(bufs.length){ try{ const src=a.createBufferSource(), g=a.createGain(), ms=Math.min(1,Math.max(0.3,(vel||20)/40));
      src.buffer=bufs[Math.floor(Math.random()*bufs.length)]; src.playbackRate.value=0.96+Math.random()*0.08; g.gain.value=1.9*ms; if(kind==='fence'||kind==='wood') impactSlap(a,kind,ms); if(kind==='fence'){ const lp=a.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1100; lp.Q.value=0.5; const lp2=a.createBiquadFilter(); lp2.type='lowpass'; lp2.frequency.value=1800; g.gain.value=Math.max(1.0,g.gain.value)*1.25;   /* padthump 2026-12-05 */ src.connect(lp).connect(lp2).connect(g).connect(a.destination); } else src.connect(g).connect(a.destination); src.start(a.currentTime+0.005); return; }catch(e){} }
  synthImpact(kind, vel); }
function synthImpact(kind, vel){ const a=fAudio(); if(!a) return; try{
  const t0=a.currentTime+0.005, ms=Math.min(1,Math.max(0.25,(vel||20)/40)), out=a.createGain(); out.gain.value=(kind==='grass'||kind==='click')?0.9:1.6; out.connect(a.destination); if(kind==='fence'||kind==='wood') impactSlap(a,kind,ms);
  const tone=(f,dur,vol,type='sine',f2)=>{ const o=a.createOscillator(), g=a.createGain(); o.type=type; o.frequency.setValueAtTime(f,t0); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t0+dur*0.8);
    g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol,t0+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); o.connect(g).connect(out); o.start(t0); o.stop(t0+dur+0.05); };
  const hiss=(dur,vol,ftype,freq,q)=>{ const src=a.createBufferSource(); src.buffer=noiseBuf(a,dur); const f=a.createBiquadFilter(); f.type=ftype; f.frequency.value=freq; f.Q.value=q||0.7; const g=a.createGain();
    g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); src.connect(f).connect(g).connect(out); src.start(t0); };
  if(kind==='glass'){ const shard=(dt,dur,vol,f)=>{ const s0=t0+dt, o=a.createOscillator(), g=a.createGain(); o.type='sine'; o.frequency.setValueAtTime(f,s0); o.frequency.exponentialRampToValueAtTime(f*0.97,s0+dur);
      g.gain.setValueAtTime(0.0001,s0); g.gain.exponentialRampToValueAtTime(vol,s0+0.002); g.gain.exponentialRampToValueAtTime(0.0001,s0+dur); o.connect(g).connect(out); o.start(s0); o.stop(s0+dur+0.03); };
    const fizz=(dt,dur,vol,freq)=>{ const s0=t0+dt, src=a.createBufferSource(); src.buffer=noiseBuf(a,dur); const fl=a.createBiquadFilter(); fl.type='highpass'; fl.frequency.value=freq; const g=a.createGain();
      g.gain.setValueAtTime(vol,s0); g.gain.exponentialRampToValueAtTime(0.0001,s0+dur); src.connect(fl).connect(g).connect(out); src.start(s0); };
    fizz(0,0.09,0.9*ms,1800); fizz(0,0.35,0.45*ms,4200); tone(150,0.08,0.35*ms,'triangle',80);   /* the crack */
    for(let k=0;k<34;k++){ const dt=0.03+Math.pow(Math.random(),1.6)*0.95, fade=1-dt; shard(dt,0.05+Math.random()*0.12,(0.05+Math.random()*0.12)*ms*fade,2600+Math.random()*5200); if(k%3===0) fizz(dt,0.03+Math.random()*0.05,0.25*ms*fade,5000); }   /* shards falling */
    return; }   /* DW 2026-12-01: glass shattering off a scoreboard or video board */
  if(kind==='click'){ const g=Math.min(1,Math.max(0.2,(vel||10)/30)); tone(2900,0.035,0.10*g,'sine',2700); tone(4700,0.02,0.05*g,'sine'); hiss(0.018,0.12*g,'highpass',3500,0.7); return; }   /* ballclick: two softballs knocking */
  if(kind==='grass'){ const g=Math.min(1,Math.max(0.15,(vel||10)/35)); tone(78,0.13,0.16*g,'sine',46); tone(140,0.05,0.05*g,'triangle',90); hiss(0.07,0.09*g,'lowpass',520,0.5); hiss(0.03,0.025*g,'bandpass',1700,0.8); return; }   /* surfsnd: a very slight, soft thump on the grass */
  if(kind==='mesh'){ hiss(0.32,0.55*ms,'bandpass',2300,0.7); hiss(0.18,0.35*ms,'highpass',5200,0.6); tone(110,0.16,0.28*ms,'sine',60); tone(1900,0.05,0.05*ms,'square',1500); return; }   /* net: a soft swish and rattle */
  if(kind==='fence'){ tone(95,0.28,0.55*ms,'sine',48); tone(160,0.12,0.18*ms,'triangle',90); tone(240,0.14,0.42*ms,'sine',150); tone(380,0.08,0.22*ms,'triangle',240); hiss(0.16,0.5*ms,'lowpass',900,0.6); hiss(0.06,0.18*ms,'bandpass',1400,1.2); }          /* soft, padded thump */
  else if(kind==='lvwood'){   /* lv 2026-12-21 (DW "just make a ball hitting wood sound"): a softball smacking a plywood wall: sharp slap, low hollow panel boom, a little rattle; 5 versions played in turn */
    const V=[[150,2.31,2600,0.22,1],[168,2.18,3100,0.18,0.8],[134,2.47,2300,0.26,1.15],[184,2.05,2900,0.16,0.7],[158,2.6,2450,0.2,0.95]][(window.__lvWoodN=((window.__lvWoodN|0)+1)%5)], [f0,k2,fc,dk,rt]=V; out.gain.value=0.9;   // loud but not clipping
    hiss(0.035,0.9*ms,'bandpass',fc,1.1); hiss(0.012,0.6*ms,'highpass',4500,0.7);                         // the slap of the ball on the boards
    tone(f0,dk,0.75*ms,'sine',f0*0.82); tone(f0*k2,dk*0.55,0.32*ms,'triangle',f0*k2*0.9); tone(f0*3.9,dk*0.3,0.12*ms,'sine');   // the panel's hollow boom
    hiss(dk*0.9,0.35*ms,'bandpass',f0*1.6,1.6); hiss(0.09*rt,0.12*ms*rt,'bandpass',900,3);               // body of the wall, a short rattle of the panel
  }
  else if(kind==='wood'){ tone(210,0.16,0.35*ms,'triangle',180); tone(420,0.09,0.22*ms,'sine'); tone(690,0.06,0.12*ms,'sine'); hiss(0.07,0.45*ms,'bandpass',1100,2.2); }                 /* hollow wooden knock */
  else if(kind==='pole'){ for(const [f,v,d] of [[1870,0.22,1.6],[2930,0.14,1.1],[4410,0.08,0.7],[960,0.06,0.9]]) tone(f,d,v*ms,'sine'); hiss(0.02,0.25*ms,'highpass',3000,0.7); }   /* metal pole: ting */
  else if(kind==='board'){ tone(120,0.22,0.4*ms,'sine',70); tone(620,0.35,0.12*ms,'square',540); tone(1330,0.25,0.06*ms,'sine'); hiss(0.12,0.4*ms,'bandpass',2200,1.4);              /* clang off the board's metal and plastic face, a little rattle */
    for(const dt of [0.06,0.11]){ const src=a.createBufferSource(); src.buffer=noiseBuf(a,0.03); const f=a.createBiquadFilter(); f.type='bandpass'; f.frequency.value=3000; const g=a.createGain(); g.gain.value=0.08*ms; src.connect(f).connect(g).connect(out); src.start(t0+dt); } }
}catch(e){} }
window.__impactSound=impactSound;
let flight=null, camMode='fixed'; const __chase=()=>!!(window.__playLive || ((window.__derbyOn||window.__bpOn) && flight && !flight.__camDone));   /* dbfollow 2026-12-14 */
// DW: the ball flies less in the heat and humidity, and during the day (the ball goes soft), and farther in cool, dry air; neutral = 70 F, 40% humidity, night
function setWeather(o){ Object.assign(WEATHER,o); if(PARK.dome){ WEATHER.temp=72; WEATHER.hum=50; WEATHER.change=0; }   /* dome 2026-12-20 (DW): the weather can't be changed in the domes */ WEATHER.temp=Number(WEATHER.temp); WEATHER.hum=Number(WEATHER.hum); WEATHER.change=Number(WEATHER.change); if(WEATHER.change>0 && WIND.mode && WIND.mode!=='random' && WIND.next===Infinity) WIND.next=0; }
function weatherMul(){ const t=Math.max(50,Math.min(105,WEATHER.temp)), h=Math.max(10,Math.min(100,WEATHER.hum)); return 1 - 0.006*(t-70)/10 - 0.0012*(h-40) - (WEATHER.day?0.01:0); }   /* wxcool 2026-12-15 DW: a softball's core softens in heat and humidity (lower compression = lower exit speed), firms up in cool, dry air. DW picked chart C (humidity-heavy): 110 mph ball loses 0.66 mph per 10 F and 1.3 mph per 10% humidity from 70 F/40%; gain stops at 50 F / 10% */
const WIND_EFFECT=0.45, WIND_CROSS=1.8, WIND_SOFT=1.4, WIND_LOW=0.7, WIND_REF_H=60, SLICE_CHANCE=0.4, CROSS_DRAG=0.8, HEAD_GROW=0.05, TAIL_SOFT=2.0;   // share of the flag-height wind the ball actually feels (tuned to DW: never past 490, ~390 for top hitters into a 10 mph wind)
const GB_OF_R=130*((typeof BASE_FT!=='undefined'?BASE_FT:75)/75);   /* DW 2026-11-24: where the infield ends and the outfield grass starts, for grounders (ft from home) */
function simulate(evMph, laDeg, sprayDeg, noFence=false, windMph=WIND.mph, windDir=WIND.dir, opts={}){
  // opts.spin: extra backspin lift a hitter puts on it (0..1, ~+20 ft at 1); opts.cut: 0..1, how well he cuts it through a wind blowing in
  const spinCl=(opts.spin||0)*0.09, rng=opts.seed!=null?mulberry(opts.seed):Math.random;
  // returns samples in feet: {t,x,y,h} until it comes to rest, plus the outcome
  const k=0.5*BALL.rho*BALL.area/BALL.mass, dt=1/240, s=sprayDeg*Math.PI/180, l=laDeg*Math.PI/180;
  const evE=evMph*(opts.noWeather?1:weatherMul())*(window.ballP?ballP().carry:1)*((/^cs/.test(PARK_ID||'')&&!opts.noPark&&!window.__derbyOn)?(1-0.035*Math.max(0,Math.min(1,(26-Math.abs(sprayDeg))/8))):1);   /* DW 2026-11-22: Champions, 380 to 380 plays big */   /* DW 2026-11-21: the non-baseball-field ball flies about 40 ft less */   // heat, humidity and daylight take some life out of the ball
  let p=[0,1.5*FT,0.9*FT], v=[evE*MPH*Math.cos(l)*Math.sin(s), evE*MPH*Math.sin(l), evE*MPH*Math.cos(l)*Math.cos(s)]; // x right, up, forward (m)
  const wd=windDir*Math.PI/180, sp0=sprayDeg*Math.PI/180, against=Math.cos(wd-sp0)<0;
  // DW: wind should visibly push the ball, more the softer it's hit and the higher it goes.
  // Split the wind into the part along the ball's line (carry, tuned to DW's distance limits) and the part across it (push, stronger).
  const ux=Math.sin(sp0), uz=Math.cos(sp0), W0x=windMph*MPH*Math.sin(wd), W0z=windMph*MPH*Math.cos(wd), al=W0x*ux+W0z*uz;
  const soft=1+WIND_SOFT*Math.max(0,Math.min(1,(100-evMph)/40));           // a 60 mph blooper feels ~1.9x the wind of a 100 mph shot
  // DW: a wind in the hitter's face (or across it) stands the ball up: stronger winds hurt more than in proportion, and a crosswind costs carry too
  const crossMph=Math.hypot(W0x-al*ux, W0z-al*uz)/MPH, tailMph=Math.max(0,al/MPH)*Math.max(0,Math.min(1,(65-Math.abs(((windDir%360)+540)%360-180))/20)), headMph=Math.max(0,-al/MPH)+crossMph*CROSS_DRAG*Math.max(0,1-1.6*tailMph/Math.max(1,windMph));   /* a crosswind only stands it up when it isn't also helping it out */
  const headK=1+HEAD_GROW*Math.max(0,headMph-8), alongMph=tailMph-headMph;
  const softness=Math.max(0,Math.min(1,(108-evMph)/40));
  const kA=WIND_EFFECT*(alongMph<0?(1-0.45*(opts.cut||0))*headK:1+TAIL_SOFT*softness)*soft,   /* DW: a stiff wind out makes a home run hitter out of anyone */ kC=WIND_EFFECT*WIND_CROSS*soft, alE=alongMph*MPH;
  const wAx=alE*ux*kA + (W0x-al*ux)*kC, wAz=alE*uz*kA + (W0z-al*uz)*kC;
  const wLx=alE*ux*kA, wLz=alE*uz*kA, xOn=Math.hypot(wAx-wLx,wAz-wLz)>1e-4;   /* crosswind 2026-12-07: along-the-ball wind only (for the speed check) */
  const wAt=h=>WIND_LOW+(1-WIND_LOW)*Math.min(1.35,h/WIND_REF_H);
  const gT0=opts.gustT0, gF=x=>Math.max(0,1+0.25*Math.sin(x*0.9)+0.15*Math.sin(x*2.7+1)+0.1*Math.sin(x*5.3+2)), g0=gT0!=null?Math.max(0.3,gF(gT0)):1;   /* DW 2026-12-02: the wind keeps gusting while the ball is in the air (same gusts as the flag) */              // wind is lighter near the ground, stronger up high
  // DW: an opposite-field slicer (lefty to left, righty to right) sometimes hooks on toward the line
  const hand=opts.hand||0, oppo=hand && sprayDeg*hand< -8, slice=oppo && evMph>55 && rng()<SLICE_CHANCE ? Math.sign(sprayDeg)*(0.04+0.045*rng())*Math.min(1,(Math.abs(sprayDeg)-8)/15+0.4) : 0;
  /* DW 2026-11-18: a ball hit with no spin knuckles on its way out (more with strong hitters): small random side-to-side and up/down dancing */
  const kn=opts.knuckle||0, knF=[0.9+rng()*0.9, 1.3+rng()*1.1], knP=[rng()*6.283, rng()*6.283];
  const out=[]; let t=0, landed=null, hr=false, foul=false, wall=false, grd=false, bounces=0, rolling=false, hop2=null, hop2At=null, wallAt=null, eyeHit=false, impacts=[], poleHit=false, boardHit=false, roofHit=false; const LYING=[]; try{ for(const o of HRBALLS){ const u=o.userData.hb; if(u) LYING.push({o,x:u[0],y:u[1],h:u[2],hit:false}); } }catch(e){}   /* ballclick 2026-12-04 */   /* DW: impact sounds */
  for(let n=0;n<240*14;n++){
    // air moves with the wind (same wind the flag shows); drag and lift act on the ball's speed through the air
    const airborne=p[1]>0.2 && !rolling, wf=airborne?wAt(p[1]/FT)*(gT0!=null?gF(gT0+t)/g0:1):0, r0=airborne?[v[0]-wAx*wf,v[1],v[2]-wAz*wf]:v;
    const sp=Math.hypot(r0[0],r0[1],r0[2]);
    let ax=-k*BALL.Cd*sp*r0[0], ay=-k*BALL.Cd*sp*r0[1]-9.81, az=-k*BALL.Cd*sp*r0[2];
    if(!rolling){ const Cl=BALL.Cl+spinCl, hz=Math.hypot(r0[0],r0[2])||1; ax+=-k*Cl*sp*(r0[1]*r0[0]/hz); ay+=k*Cl*sp*hz; az+=-k*Cl*sp*(r0[1]*r0[2]/hz);
      if(kn && airborne){ const hz2=Math.hypot(r0[0],r0[2])||1, side=2.6*kn*Math.sin(6.283*knF[0]*t+knP[0]), up=1.3*kn*Math.sin(6.283*knF[1]*t+knP[1]); ax+=side*(r0[2]/hz2); az+=-side*(r0[0]/hz2); ay+=up; }
      if(slice && airborne){ ax+=k*slice*sp*sp*(r0[2]/hz); az+=-k*slice*sp*sp*(r0[0]/hz); } }   /* sidespin: pushes sideways, toward the line it's slicing to */
    let vR=null; if(xOn && airborne && !rolling){ const r1=[v[0]-wLx*wf,v[1],v[2]-wLz*wf], s1=Math.hypot(r1[0],r1[1],r1[2]), h1=Math.hypot(r1[0],r1[2])||1, Cl1=BALL.Cl+spinCl;
      vR=[v[0]+(-k*BALL.Cd*s1*r1[0]-k*Cl1*s1*(r1[1]*r1[0]/h1))*dt, v[1]+(-k*BALL.Cd*s1*r1[1]-9.81+k*Cl1*s1*h1)*dt, v[2]+(-k*BALL.Cd*s1*r1[2]-k*Cl1*s1*(r1[1]*r1[2]/h1))*dt]; }
    v=[v[0]+ax*dt,v[1]+ay*dt,v[2]+az*dt];
    if(vR){ const hN=Math.hypot(v[0],v[2]), hR=Math.hypot(vR[0],vR[2]); if(hN>1e-6 && hN>hR){ v[0]*=hR/hN; v[2]*=hR/hN; } if(v[1]>vR[1]) v[1]=vR[1]; }   /* crosswind 2026-12-07: it turns the ball, never speeds it up or holds it up */
    const q=[p[0]+v[0]*dt,p[1]+v[1]*dt,p[2]+v[2]*dt]; t+=dt;
    const xf=q[0]/FT, yf=q[2]/FT, hf=q[1]/FT, r=Math.hypot(xf,yf), a=Math.atan2(xf,yf)*180/Math.PI;
    if(LYING.length && hf<4){ for(const o of LYING){ if(o.hit) continue; const dx=xf-o.x, dy=yf-o.y, d2=dx*dx+dy*dy; if(d2<0.33*0.33 && Math.abs(hf-o.h-0.159)<0.33){ const dn=Math.sqrt(d2)||1e-3, nx=dx/dn, ny=dy/dn, vn=v[0]*nx+v[2]*ny;
      if(vn<0){ const e=0.8, j=(1+e)/2*vn; v=[v[0]-j*nx, v[1], v[2]-j*ny]; o.hit=true; impacts.push({t,kind:'click',v:Math.abs(vn)/0.447, kick:{o:o.o, vx:j*nx/FT, vy:j*ny/FT}}); q[0]=p[0]; q[2]=p[2]; } } } }   /* ballclick */
    // fence: only between the poles
    if(!noFence && !hr && !grd && !wall && Math.abs(a)<=45 && r>=fenceR(a)){
      if(hf>fenceH(a)){ if(landed) grd=true; else hr=true; }     // over on a bounce = ground-rule double
      else { wall=true; wallAt={dist:fenceR(a), h:hf, t, bounced:bounces>0, a}; impacts.push({t,kind:PARK.lv?'lvwood':(/^fen/.test(PARK_ID)||PARK.ct||PARK.aub3)?'wood':(PARK.hardWall&&PARK.hardWall(a))?'concrete':'fence',v:Math.hypot(v[0],v[1],v[2])}); const nx=xf/r, ny=yf/r, dot=v[0]*nx+v[2]*ny;
        /* DW 2026-11-18: caroms. The harder it hits, the more it kicks back; at the base of the wall it nearly always shoots away, often at an odd angle.
           A hard wall (Fenway's left field wall) gives more bounce than padding. */
        const vn=Math.abs(dot)/FT, low=hf<3, hard=PARK.hardWall&&PARK.hardWall(a), e=Math.min(0.85,(low?0.45:0.22)+0.3*Math.min(1,vn/90)+(hard?0.12:0)+0.08*rng());
        const kick=(low?rng()<0.8:rng()<0.3+0.3*Math.min(1,vn/90)) ? (rng()-0.5)*(low?1.1:0.8) : (rng()-0.5)*0.15;   // ricochet off at an angle
        let rx=(v[0]-2*dot*nx)*e, rz=(v[2]-2*dot*ny)*e; const sp=Math.hypot(rx,rz), tx=-ny, tz=nx; rx+=tx*kick*sp; rz+=tz*kick*sp;
        v=[ rx, v[1]*(low?0.35:0.6), rz ]; wallAt.vn=vn; wallAt.low=low; if(PARK.tok||PARK.mai||PARK.cin||PARK.pif){ try{ wallAt.sign=PARK.pif?pifBanAt(a,hf):PARK.cin?cinBanAt(a,hf):PARK.tok?tokWallBanner(a,hf):maiWallBanner(a,hf); }catch(e){} }   /* tok3 2026-12-21 (DW): which banner it hit */ q[0]=p[0]; q[2]=p[2]; }
    }
    // DW: a home run that hits the batter's eye drops straight down behind the fence
    if(hr && !eyeHit && !PARK.photo && !/^cs/.test(PARK_ID) && !PARK.champ && !PARK.ssp && !PARK.llp && !PARK.f65 && !PARK.ct && !PARK.aub3 && !PARK.hou3 && !PARK.tor3 && !PARK.polo3 && !PARK.grf && !PARK.swe && !PARK.mai && !PARK.lv && !PARK.cin && !PARK.pif && yf>=EYE_Y && Math.abs(xf)<=EYE_HALF_W && hf<=EYE_H && v[2]>0){ eyeHit=true; impacts.push({t,kind:'wood',v:Math.hypot(v[0],v[1],v[2])}); v=[v[0]*0.3, Math.min(v[1],0)*0.3, -v[2]*0.06]; q[2]=EYE_Y*FT-0.05; }
    /* DW: a ball that hits a foul pole (on the fence line, 45 ft tall) rings it and is a home run */
    if(!noFence && !poleHit && !foul && hf>FENCE_H*0.0 && hf<=(PARK.poleTop||45) && r>=150 && r<=440){   /* polesnd 2026-12-16: pole check at every park's line length (was 300-345 ft only, so Lasorda's 205 ft poles never rang) */ for(const sg of [-1,1]){ const PL=sg<0?PARK.LF:PARK.RF, px=sg*PL*Math.SQRT1_2, py=PL*Math.SQRT1_2;
        if(Math.hypot(xf-px,yf-py)<=0.6+0.16){ poleHit=true; if(!landed && hf>fenceH(sg*45)) hr=true; impacts.push({t,kind:'metal',v:Math.hypot(v[0],v[1],v[2])}); const nx=(xf-px), ny=(yf-py), nn=Math.hypot(nx,ny)||1, dot=(v[0]*nx+v[2]*ny)/nn, vh=Math.hypot(v[0],v[2])||1, edge=Math.abs(dot)/vh<0.5;   /* DW 2026-11-24 */
        { const ux=nx/nn, uy=ny/nn, vn=v[0]*ux+v[2]*uy, tx=v[0]-vn*ux, tz=v[2]-vn*uy, e=0.45+0.1*Math.random(), kt=0.8, j=(Math.random()-0.5)*0.15*Math.abs(vn); v=[tx*kt-vn*e*ux - j*uy, v[1]*0.7, tz*kt-vn*e*uy + j*ux]; void edge; }   /* DW 2026-11-30: natural ricochet off the pole */ q[0]=p[0]; q[2]=p[2]; } } }
    /* colt3d 2026-12-18 (DW): the wide foul pole screen is hittable too: a home run that rings off it */
    if(PARK.poleScrW && !noFence && !poleHit && !foul && r>=150 && r<=440) for(const sg of [-1,1]){ const PL=sg<0?PARK.LF:PARK.RF, px=sg*PL*Math.SQRT1_2, py=PL*Math.SQRT1_2, FHs=fenceH(sg*45); if(hf<FHs+1.5 || hf>(PARK.poleTop||45)) continue;
      const ang=Math.atan2(py,px), tx=-Math.sin(ang)*sg, ty=Math.cos(ang)*sg, nx=Math.cos(ang), ny=Math.sin(ang), rx=xf-px, ry=yf-py, al=rx*tx+ry*ty, pe=rx*nx+ry*ny;
      if(al>=0.4 && al<=0.6+PARK.poleScrW && Math.abs(pe)<=0.9){ poleHit=true; if(!landed) hr=true; impacts.push({t,kind:'metal',v:Math.hypot(v[0],v[1],v[2])}); const vn=v[0]*nx+v[2]*ny; v=[(v[0]-vn*nx)*0.6-vn*0.35*nx, v[1]*0.6, (v[2]-vn*ny)*0.6-vn*0.35*ny]; q[0]=p[0]; q[2]=p[2]; break; } }
    /* tok3 2026-12-21: a ball that reaches the Tokyo Dome roof thuds off the fabric and drops (it stays in play, like the real ground rule) */
    if(PARK.tok && !roofHit && v[1]>0 && hf>=TOK.roofAt(xf,yf)-0.3){ roofHit=true; impacts.push({t,kind:'fence',v:Math.hypot(v[0],v[1],v[2])}); v=[v[0]*0.45, -Math.abs(v[1])*0.2, v[2]*0.45]; q[1]=p[1]; }
    /* DW: and one that reaches the video board clangs off its face and drops */
    if(hr && !boardHit && typeof VB!=='undefined' && VB.r && !PARK.photo && !PARK.champ && !PARK.ssp && !PARK.llp && !PARK.f65 && !PARK.ct && !PARK.aub3 && !PARK.hou3 && !PARK.tor3 && !PARK.polo3 && !PARK.grf && !PARK.swe && !PARK.mai && !PARK.lv && !PARK.cin && !PARK.pif && !PARK.tgt){ const th=VB.a*Math.PI/180, along=xf*Math.sin(th)+yf*Math.cos(th), lat=xf*Math.cos(th)-yf*Math.sin(th), lat0=VB.x*Math.cos(th)-VB.y*Math.sin(th);
      if(along>=VB.r-0.3 && Math.abs(lat-lat0)<=VB.W/2+1 && hf>=-1 && hf<=VB.bottom+VB.H+2.8+VB.W*0.115){ boardHit=true; impacts.push({t,kind:hf>=VB.bottom-1?'glass':'metal',v:Math.hypot(v[0],v[1],v[2])}); v=[v[0]*0.15, Math.min(v[1],0)*0.3, v[2]*-0.08]; q[0]=p[0]; q[2]=p[2]; } }
    if(q[1]<=0.12){
      if(!landed){ landed={x:xf,y:yf,t, dist:Math.hypot(xf,yf)}; foul = Math.abs(a)>45 && Math.hypot(xf,yf)*Math.sin((Math.abs(a)-45)*Math.PI/180)>0.34+0.16; if(foul){ let ok=true; try{ ok=foulRoom({x:xf,y:yf}); }catch(e){} landed.fb=ok?(rng()<0.5?1:2):0; } }   /* DW 2026-11-22: a foul bounces once or twice before it's dead */
      if(hr || grd || (foul && (bounces>=(landed.fb||0) || rolling))){ q[1]=0.12; out.push({t,x:q[0]/FT,y:q[2]/FT,h:0.4}); break; }
      // artificial turf: lively, uneven hops; now and then one kicks up high
      if(rolling){ v[1]=0; } else if(v[1]<0){ const vh0=Math.hypot(v[0],v[2]), inf=r<GB_OF_R, GRS=PARK.grass && !(PARK.infTurf && inf), low=-v[1]<vh0*0.6, spd=Math.max(0,Math.min(1,(vh0-15)/20));   /* DW 2026-11-24: spd 0 = a slow roller (34 mph), 1 = a rocket (78+ mph) */
        if(-v[1]>2 && bounces<3) impacts.push({t,kind:'grass',v:-v[1]*2.237, turf:!GRS});   /* surfsnd */
        const e=low ? (0.42-0.22*spd+0.10*rng())*(GRS?0.85:1) : (bounces===0 ? 0.30+0.22*rng()+(rng()<0.12?0.12:0) : 0.30+0.12*rng())*(GRS?0.78:1); v[1]=-v[1]*e;
        const fr=low ? (inf ? 0.975+0.017*rng() : 0.90+0.04*rng())*(GRS?0.985:1) : (0.80+0.06*rng())*(GRS?0.93:1);   /* a grounder skips along the infield and keeps its speed; a ball dropping in from a fly still dies on its first hop */ v[0]*=fr; v[2]*=fr; bounces++;
        // DW: slow grounders bounce, hard ones skip low and flat; smaller each time, then roll
        const vh=Math.hypot(v[0],v[2]); if(vh>5 && bounces<10) v[1]=Math.max(v[1], (low ? Math.min(3.2, vh*(0.105-0.035*spd)*(0.75+0.5*rng())) : Math.min(2.6, vh*(0.035+0.045*rng())))*Math.pow(0.86,bounces-1)); if(bounces>=2 && hop2===null){ hop2=t; hop2At={x:xf,y:yf}; } if(Math.abs(v[1])<0.8){ rolling=true; v[1]=0; if(hop2===null){ hop2=t; hop2At={x:xf,y:yf}; } } }
      q[1]=0.12;
    }
    if(rolling){ const vh=Math.hypot(v[0],v[2]), nv=Math.max(0, r<GB_OF_R ? vh*0.99985 - 0.25*dt : vh*0.9990 - 2.2*dt);   /* DW 2026-11-24: barely slows on the infield, gradual on the outfield grass */ v[0]*=nv/(vh||1); v[2]*=nv/(vh||1); if(nv<0.3){ out.push({t,x:q[0]/FT,y:q[2]/FT,h:q[1]/FT}); break; } }   // turf rolling drag + friction: comes to a real stop
    p=q; out.push({t,x:p[0]/FT,y:p[2]/FT,h:p[1]/FT});
    if((hr||grd) && hf<0.5) break;
  }
  let apex=0; for(const o of out) apex=Math.max(apex,o.h);
  return { samples:out, impacts, poleHit, boardHit, slice, landed, hr, grd, foul, wall, apex, hop2, hop2At, wallAt, eyeHit, ev:evMph, la:laDeg, spray:sprayDeg, wind:[windMph,windDir], opts };
}

/* Flag feed (DW: the flag should wave on the batter screen too). The batter screen's park is a still picture, so this renders just the
   flag's corner of it, live, from the batter-screen camera into a small canvas the batter screen draws over its picture. */
let FEED=null, ACTIVE=false;
function setActive(on){ ACTIVE=!!on; }
function setFlagFeed(o){ try{
  if(!o || !flag){ FEED=null; window.__flagFeed=null; return; }
  const T=THREE, m=new T.Matrix4().makeBasis(new T.Vector3(...o.xa),new T.Vector3(...o.ya),new T.Vector3(...o.za));
  const cam=new T.PerspectiveCamera(o.fov,o.w/o.h,0.5,4000); cam.position.fromArray(o.pos); cam.quaternion.setFromRotationMatrix(m); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const L=25, ya=flag.top-12.6-25, yb=flag.top+2.5; let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const dx of [-L,L]) for(const dz of [-L,L]) for(const y of [ya,yb]){ const v=new T.Vector3(flag.hx+dx,y,flag.hz+dz).project(cam);
    const px=(v.x+1)/2*o.w, py=(1-v.y)/2*o.h; x0=Math.min(x0,px); x1=Math.max(x1,px); y0=Math.min(y0,py); y1=Math.max(y1,py); }
  x0=Math.max(0,Math.floor(x0)); y0=Math.max(0,Math.floor(y0)); x1=Math.min(o.w,Math.ceil(x1)); y1=Math.min(o.h,Math.ceil(y1));
  if(x1-x0<4 || y1-y0<4){ FEED=null; window.__flagFeed=null; return; }
  // only the cloth is drawn (layer 1, transparent): the batter screen's picture already has the pole, sky and towers, rendered without the flag
  cam.layers.set(1); flag.mesh.layers.enable(1); camera.layers.enable(1); scene.traverse(o2=>{ if(o2.isLight) o2.layers.enable(1); });
  const r=(FEED&&FEED.r) || new T.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true}); r.setClearColor(0x000000,0); r.outputColorSpace=renderer.outputColorSpace; r.setPixelRatio(o.fpr||1); r.setSize(x1-x0,y1-y0,false);
  cam.setViewOffset(o.w,o.h,x0,y0,x1-x0,y1-y0);
  FEED={r,cam,n:0}; window.__flagFeed={ver:0, canvas:r.domElement, x:x0, y:y0, w:x1-x0, h:y1-y0, W:o.w, H:o.h};
}catch(e){ FEED=null; window.__flagFeed=null; } }
let TRAIL_ON=false;   /* DW: default off */ function setTrail(on){ TRAIL_ON=!!on; if(trail) trail.visible=TRAIL_ON; }
function trailPush(v){ if(!TRAIL_ON) return; trailPts.push(v.x,v.y,v.z); if(trailPts.length>90*3) trailPts.splice(0,3);
  const a=trail.geometry.attributes.position; a.array.set(trailPts); a.needsUpdate=true; trail.geometry.setDrawRange(0,trailPts.length/3); }
function warmUp(){ // compile every shader (ball, shadow and trail included) before the first hit, so the flight starts without a hitch
  try{ const vis=[ball.visible,ballShadow.visible]; ball.visible=ballShadow.visible=true; renderer.compile(scene,camera); renderer.render(scene,camera); ball.visible=vis[0]; ballShadow.visible=vis[1]; }catch(e){}
  try{ if(VB.left && !VB.trk){ VB.trk=new THREE.WebGLRenderTarget(400,Math.round(VB.ch*400/640),{samples:0}); VB.trkCam=new THREE.PerspectiveCamera(44,VB.asp,2,4000); VB.trkLook=new THREE.Vector3(0,0,-160); }
    if(VB.trk){ const m=VB.left.material, old=m.map; m.map=VB.trk.texture; m.needsUpdate=true; renderer.compile(scene,camera); const o=renderer.getRenderTarget(); renderer.setRenderTarget(VB.trk); renderer.render(scene,camera); renderer.setRenderTarget(o); renderer.render(scene,camera); m.map=old; m.needsUpdate=true; renderer.compile(scene,camera); } }catch(e){} }   // DW 2026-11-19: the board's ball-camera look is built before the first hit too
/* smooth 2026-12-20 (DW jitter): 3D players, gloves and park extras that load after warmUp() had their shaders built in the middle of the first hit's flight
   (2 shader builds ~0.9 s after contact, measured). Anything added to the scene marks it; when no ball is in the air the new shaders are built in the background. */
{ const OP=THREE.Object3D.prototype; if(!OP.__wAdd){ const add0=OP.add; OP.add=function(){ window.__f3dDirty=true; return add0.apply(this,arguments); }; OP.__wAdd=1; } }
(window.__every||((f,ms)=>setInterval(f,ms)))(()=>{ if(!ACTIVE && !flight) try{ lampWarm(); }catch(e){} if(!window.__f3dDirty || ACTIVE || flight) return; window.__f3dDirty=false;
  try{ const p=renderer.compileAsync?renderer.compileAsync(scene,camera):(renderer.compile(scene,camera),null); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }, 1500);
function mulberry(a){ return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
let SHADOWS_ALL=false;   /* DW: one ball shadow by default; option for one per light bank */
function setShadows(all){ SHADOWS_ALL=!!all; if(ballShadow) for(const o of ballShadow.userData.lights) o.m.visible=SHADOWS_ALL; }
function ballVis(d,cam){ let r=0.21; try{ const c=cam||camera, H=Math.max(200,(renderer.domElement.clientHeight||renderer.domElement.height||600)), fv=(c&&c.fov||45)*Math.PI/180, px=2*Math.tan(fv/2)*d/H; r=Math.max(0.21, px*1.25); }catch(e){} return r/0.55; }   /* DW 2026-12-04: true size, never under ~2 px across */   /* DW 2026-12-03: true 12 in ball (3.82 in across) out to 135 ft from the camera (the net is ~128 ft from the home camera) */   /* DW: true 12 in ball up close, never bigger than the old ball (0.55 ft) out in the field */
function placeBallShadow(x,y,h){
  const u=ballShadow.userData, hh=Math.max(0,h-0.55);
  u.main.position.copy(W(x,y,0.08)); let DK=1; try{ DK=Math.max(1, ballVis(camera.position.distanceTo(u.main.position))*0.55/0.21); }catch(e){} const BK=(window.__ballShK??0.6)*DK, s0=4.8/(1+Math.min(hh,60)*0.015)*0.7*BK;   /* shadowbig */   /* fenwood 2026-12-04: grows with camera distance like the ball */   /* dbwindfoul: smaller the higher the ball */   /* DW 2026-11-18: 30% smaller */ u.main.scale.set(s0,s0,1); u.main.material.opacity=Math.max(0.8,1-hh*0.003);   /* fieldfix 2026-12-05: high flies keep a readable shadow */   // the dark spot right under the ball
  for(const o of u.lights){ const [lx,ly,lh]=o.L, k=Math.min(hh,lh*0.7)/(lh-Math.min(hh,lh*0.7));   // project the ball away from each light onto the turf
    const dl=Math.hypot(x-lx,y-ly)||1, off=Math.min(dl*k, 3+hh*0.12);   /* kept close to the ball so it reads as its shadow */
    o.m.position.copy(W(x+(x-lx)/dl*off, y+(y-ly)/dl*off, 0.07)); const s=2.8/(1+Math.min(hh,60)*0.02)*0.7*BK; o.m.scale.set(s,s*1.3,1); o.m.rotation.z=Math.atan2(x-lx,y-ly);
    o.m.material.opacity=Math.max(0.12,0.4-hh*0.0025); } }
/* Defense practice: no batter, no runners. You are the man with the ball: arrows run him at his Range speed, W/A/D/S/X throw at his Arm.
   Whoever catches it is yours next. 1-9 and 0 (or a click on a player) hand the ball to someone else. */
const DEF={on:false, t:0, sel:null, K:{}, last:'', hud:null};
const DEF_POS={Digit1:'P',Digit2:'C',Digit3:'1B',Digit4:'2B',Digit5:'3B',Digit6:'SS',Digit7:'LF',Digit8:'CF',Digit9:'RF',Digit0:'MI',Numpad1:'P',Numpad2:'C',Numpad3:'1B',Numpad4:'2B',Numpad5:'3B',Numpad6:'SS',Numpad7:'LF',Numpad8:'CF',Numpad9:'RF',Numpad0:'MI'};
function defLv(f,kind){ const tier=kind==='Range'?f.r&&f.r.fieldTier:(f.r&&f.r.tiers&&f.r.tiers.Arm), lv=30-RATE_T.indexOf(tier); return (lv>=1&&lv<=30)?lv:0; }
function defCover(P){ const h=P.held&&P.held.f, pick=L=>{ for(const p of L){ const g=FIELDERS.list.find(q=>q.pos===p); if(g && g!==h) return g; } return FIELDERS.list.find(q=>q!==h&&!q.isRun&&q.kind!=='R'&&q.kind!=='BR'); };
  P.cover={D:pick(['1B','2B','P']), W:pick(['SS','MI','2B']), A:pick(['3B','SS']), X:pick(['C','P']), S:pick(['P','C'])}; }
function defGive(f){ const P=FIELDERS.play; if(!P||!P.practice||!f) return; P.ballFly=null; P.pending=null; P.held={f}; DEF.sel=f; defCover(P); }
function setPractice(on){ on=!!on; if(on===DEF.on) return on; if(on && flight) return false; DEF.on=on;
  if(on){ FIELDERS._bases0=FIELDERS.bases; FIELDERS.bases=[null,null,null,null]; resetFielders(); DEF.t=0; DEF.K={}; DEF.last='';
    FIELDERS.play={practice:true, passive:false, events:[], now:0, cover:{}, throws:[], note:'', held:null}; defGive(FIELDERS.list.find(q=>q.pos==='SS')); ball.visible=true; ballShadow.visible=true; window.__practice=true; }
  else { if(FIELDERS.play && FIELDERS.play.practice) FIELDERS.play=null; if(FIELDERS._bases0){ FIELDERS.bases=FIELDERS._bases0; FIELDERS._bases0=null; } resetFielders(); ball.visible=false; ballShadow.visible=false; if(DEF.hud) DEF.hud.style.display='none'; window.__practice=false; }
  return on; }
function defRate(f,kind,d){ if(!f||!f.r) return; if(!f._r0) f._r0=f.r; f.r=Object.assign({},f.r,{tiers:Object.assign({},f.r.tiers||{})});
  const lv=Math.max(1,Math.min(30,(defLv(f,kind)||15)+d)), v=Math.round(99-(30-lv)*(98/29)); if(kind==='Arm'){ f.r.arm=v; f.r.tiers.Arm=RATE_T[30-lv]; } else { f.r.field=v; f.r.fieldTier=RATE_T[30-lv]; } }
function defStep(now,dt){ const P=FIELDERS.play; if(!P||!P.practice){ DEF.on=false; return; }
  DEF.t+=dt; const t=DEF.t; P.now=t; PLAYSTEP++; P.finishAt=null;
  if(P.held) DEF.sel=P.held.f; const c=DEF.sel, K=DEF.K, mx=(K.r?1:0)-(K.l?1:0), my=(K.u?1:0)-(K.d?1:0);
  if(c && P.held && P.held.f===c && (mx||my) && !P.pending){ const n=Math.hypot(mx,my), st=runStep(c,dt); let nx=c.x+mx/n*st, ny=Math.max(-22,c.y+my/n*st);
    const r=Math.hypot(nx,ny), a=Math.max(-45,Math.min(45,Math.atan2(nx,ny)*180/Math.PI)), R=fenceR(a)-3; if(r>R){ nx*=R/r; ny*=R/r; } if(ny<Math.abs(nx)-40) nx=Math.sign(nx)*(ny+40);
    c.x=nx; c.y=ny; const fl=screenDir(c,c.x+mx*10,c.y+my*10)>0; if(c.anim!=='move_right' || (mx && c.flip!==fl)) setAnim(c,'move_right',false,fl); }
  else if(c && c.anim==='move_right' && !(P.ballFly && P.recv===c)) setAnim(c,'ready',false);
  /* everyone else: the man the throw is going to gets to his bag, the rest drift back to their spots */
  for(const f of FIELDERS.list){ if(f.isRun || f.kind==='R' || f.kind==='BR' || (P.held && f===P.held.f) || (P.pending && f===P.pending.f)) continue;
    let tx,ty; const kk=(P.pending&&P.pending.k)||(P.ballFly&&P.recvBase); if(kk && P.cover[kk]===f){ [tx,ty]=bagSpot(kk); if(P.ballFly){ tx=P.ballFly.to[0]; ty=P.ballFly.to[1]; } } else [tx,ty]=alignSpot(f.pos);
    const dx=tx-f.x, dy=ty-f.y, d=Math.hypot(dx,dy); if(d>0.6){ const st=Math.min(d,runStep(f,dt)); f.x+=dx/d*st; f.y+=dy/d*st; if(f.anim!=='move_right') setAnim(f,'move_right',false,screenDir(f,tx,ty)>0); } else if(f.anim==='move_right') setAnim(f,'ready',false); }
  if(P.pending && t>=P.pending.at){ const f=P.pending.f, k=P.pending.k; releaseThrow(P,t); const b=P.ballFly; if(b) DEF.thr={f, k, dist:Math.hypot(b.to[0]-b.from[0],b.to[1]-b.from[1]), dur:b.dur}; }
  if(P.ballFly && t>=P.ballFly.t0+P.ballFly.dur){ P.ballFly=null; const r=P.recv; if(r && r.mats){ P.held={f:r}; DEF.sel=r; if(r.anim==='move_right') setAnim(r,'ready',false); } else defGive(FIELDERS.list.find(q=>q.pos==='P'));
    if(DEF.thr){ const h=DEF.thr; DEF.last=NAME[h.f.pos]+' to '+BASES[h.k][2]+': '+Math.round(h.dist)+' ft in '+h.dur.toFixed(2)+' s ('+Math.round(h.dist/h.dur*0.6818)+' mph average)'; DEF.thr=null; } defCover(P); }
  const pb=playBallPos(t); if(pb){ const [x,y,h]=pb, wp=W(x,y,Math.max(0.55*ball.scale.x,h)); ball.scale.setScalar(ballVis(camera.position.distanceTo(wp))); ball.position.copy(wp); ball.rotateX(-0.2); placeBallShadow(x,y,h); ball.visible=true; ballShadow.visible=true; }
  /* the read-out */
  let el=DEF.hud; if(!el){ el=DEF.hud=document.createElement('div'); el.style.cssText='position:absolute;left:10px;bottom:10px;z-index:8;max-width:min(560px,70%);font:600 13px/1.45 system-ui,sans-serif;color:#fff;background:rgba(10,14,20,.8);border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:8px 12px;pointer-events:none'; renderer.domElement.parentNode.appendChild(el); }
  el.style.display=''; if(c && (DEF.hudN=((DEF.hudN||0)+1)%6)===0){ const rl=defLv(c,'Range'), al=defLv(c,'Arm'), y=v=>'<b style="color:#ff4d5a">'+v+'</b>';
    el.innerHTML='<div style="letter-spacing:.08em;color:#ff4d5a">DEFENSE PRACTICE</div>'+NAME[c.pos]+'<br>Range '+y(rl||'?')+' of 30: top speed '+y(rangeSpeed(c).toFixed(1))+' ft/s, now '+(c.v&&c.vStep>=PLAYSTEP-1&&c.anim==='move_right'?c.v:0).toFixed(1)+'<br>Arm '+y(al||'?')+' of 30: throws '+y(Math.round(armSpeed(c)*0.6818))+' mph'+(c.kind==='OF'?', carries '+Math.round(ofCarry(c))+' ft on the fly':'')+(DEF.last?'<br>Last throw: '+DEF.last:'')+'<div style="font-weight:400;opacity:.85;margin-top:4px">Arrows run. W 2nd, A 3rd, D 1st, S pitcher, X home. 1 to 9 and 0, or a click, pick a player (6 = SS, 0 = MI). &minus; and + change his Arm, [ and ] his Range. R puts everyone back.</div>'; } }
addEventListener('keydown',e=>{ if(!DEF.on) return; if(e.ctrlKey||e.altKey||e.metaKey) return; if(e.target && /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const P=FIELDERS.play; if(!P||!P.practice) return;
  if(e.key==='Escape'||e.key==='v'||e.key==='V'||e.key==='m'||e.key==='M'||/^F\d/.test(e.key)||e.key==='Tab') return;
  e.preventDefault(); e.stopImmediatePropagation(); const a={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key]; if(a){ DEF.K[a]=true; return; } if(e.repeat) return;
  const k={KeyW:'W',KeyA:'A',KeyD:'D',KeyS:'S',KeyX:'X'}[e.code]; if(k){ if(P.held && !P.pending && !P.ballFly){ defCover(P); P.toss=false; startThrow(P,P.held.f,k,DEF.t); } return; }
  if(DEF_POS[e.code]){ if(!P.pending && !P.ballFly) defGive(FIELDERS.list.find(q=>q.pos===DEF_POS[e.code])); return; }
  const c=DEF.sel; if(e.key==='-'||e.key==='_') defRate(c,'Arm',-1); else if(e.key==='='||e.key==='+') defRate(c,'Arm',1); else if(e.key==='[') defRate(c,'Range',-1); else if(e.key===']') defRate(c,'Range',1);
  else if(e.code==='KeyR'){ for(const f of FIELDERS.list) if(f._r0){ f.r=f._r0; f._r0=null; } resetFielders(); defGive(FIELDERS.list.find(q=>q.pos==='SS')); DEF.last=''; } },true);
addEventListener('keyup',e=>{ const a={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key]; if(a) DEF.K[a]=false; },true);
addEventListener('blur',()=>{ DEF.K={}; });
addEventListener('click',e=>{ if(!DEF.on) return; const P=FIELDERS.play; if(!P||!P.practice||P.pending||P.ballFly) return; const cv=renderer.domElement, rc=cv.getBoundingClientRect(); if(e.clientX<rc.left||e.clientX>rc.right||e.clientY<rc.top||e.clientY>rc.bottom) return;
  let best=null, bd=70; for(const f of FIELDERS.list){ if(f.isRun||f.kind==='R'||f.kind==='BR'||!f.mats) continue; const v=W(f.x,f.y,3).project(camera), px=rc.left+(v.x+1)/2*rc.width, py=rc.top+(1-v.y)/2*rc.height, d=Math.hypot(px-e.clientX,py-e.clientY); if(d<bd){ bd=d; best=f; } } if(best) defGive(best); });
function hit(ev,la,spray,opts={}){ if(opts && opts.seed!=null && !opts.__rs && window.__rpMul){ const __mr=Math.random; Math.random=window.__rpMul((opts.seed^0x5bd1e995)|0); try{ return hit(ev,la,spray,Object.assign({},opts,{__rs:1})); } finally{ Math.random=__mr; } }   /* dbreplay 2026-12-11 */ PPL.bGone=false; window.__PPL=PPL; try{ if(opts.gustT0==null && typeof flag!=='undefined' && flag && flag.ts!=null) opts=Object.assign({},opts,{gustT0:flag.ts}); }catch(e){}
  if(DEF.on) setPractice(false);
  if(PARK.dome){ opts.wMph=0; WIND.mph=0; }   /* dome 2026-12-20: no wind under the roof, whatever the lobby sends */
  flight=simulate(ev,la,spray,false,opts.wMph!=null?opts.wMph:WIND.mph,opts.wDir!=null?opts.wDir:WIND.dir,opts); window.__lastFl=flight; flight.bspin=+(opts&&opts.spin)||0;   /* realratio 2026-12-13 */ try{ if(!flight.hr && !flight.foul && (WIND.mph||0)>0){ const g0=simulate(ev,la,spray,false,0,0,opts); if(g0 && g0.hr) flight.windHeld=true; } }catch(e){} flight.start=performance.now(); try{ chStop(flight); }catch(e){ console.error('chStop',e); } try{ if(PARK.f65||PARK.ct||PARK.hou3||PARK.tor3||PARK.grf||PARK.swe||PARK.fod||PARK.mai||PARK.polo3||PARK.lv||PARK.cin||PARK.pif) f65Stop(flight); }catch(e){ console.error('f65Stop',e); } try{ if(PARK.aub3) aubStop(flight); }catch(e){ console.error('aubStop',e); } try{ lampStop(flight); }catch(e){ console.error('lampStop',e); } try{ if(PARK.tgt) tgStop(flight); }catch(e){ console.error('tgStop',e); } try{ lScreen(!!window.__derbyOn); lsStop(flight); }catch(e){ console.error('lscreen',e); } try{ hillBounce(flight); }catch(e){ console.error('hillBounce',e); } try{ if(/^ssp/.test(PARK_ID)) sspCourtBounce(flight); }catch(e){ console.error('courts',e); } try{ if(PARK.pif) CIN.line=PIF.line; if(PARK.cin||PARK.pif) cinHop(flight); }catch(e){ console.error('cinHop',e); }   /* DW 2026-11-22: would it have gone out with no wind? */ trailPts=[];
  try{ const fl=flight; if((window.__derbyOn||window.__bpOn) && fl && fl.hr && !fl.foul && !fl.__cheer && window.__dbCheerFly && fl.samples && fl.samples.length){ fl.__cheer=true; let tc=null; for(const q of fl.samples){ const ag=Math.atan2(q.x,q.y)*180/Math.PI; if(Math.hypot(q.x,q.y)>=fenceR(Math.max(-45,Math.min(45,ag)))){ tc=q.t; break; } } fl.__tc=tc; try{ window.__brHR&&window.__brHR(fl,tc); }catch(e){}   /* brodie 2026-12-07: live HR call */ const L=fl.landed||fl.samples[fl.samples.length-1]; window.__dbCheerFly(Math.hypot(L.x,L.y), window.__dbCheerMs?window.__dbCheerMs(fl.samples,tc,L):Math.max(700,((tc!=null?tc:L.t)-1.2)*1000)); } }catch(e){ console.error('dbCheer',e); }   /* DW 2026-12-03: cheer as it nears the fence */
  window.__errL=[]; resetFielders(); FIELDERS.play=(FIELDERS.on&&!window.__derbyOn)?planPlay(flight):null; if(window.__bpOn||window.__derbyOn) try{ flight.bp=bpCall(flight,FIELDERS.play); }catch(e){ console.error('bp',e); } window.__playLive=!!(FIELDERS.play&&(!FIELDERS.play.passive||FIELDERS.play.hrLive||FIELDERS.play.foulLive));
  ball.visible=true; ballShadow.visible=true; showResult(null);
}
const EMBED = location.hash.includes('embed') || window.__EMBED__===true;
const CAM={ h:50, back:74, fit:true, lens:85, aim:-25, straight:true };   // DW: poles straight by default   // DW: poles straight by default
function setBatter(b){ ROSTER._batter={name:b.name, speed:b.speed}; }   /* the sandbox tells us who is running to 1st */
function reUniform(){ const L=(window.__uniTex||[]).filter(e=>!(e.run && RUN3D.ready)); let i=0; const step=()=>{ const e=L[i++]; if(!e) return; try{ e.t.image=uniRecolor(e.img,e.kind); e.t.needsUpdate=true; }catch(_){} setTimeout(step,0); }; step(); }
/* DW 2026-11-20: the sandbox tells us who is in the field this half inning (names, ratings, shirts) */
function setDefense(o){ try{ o=o||{}; const r=o.roster||{}; for(const p in r){ ROSTER[p]=r[p]; if(p in NAME) NAME[p]=r[p].name+' ('+p+')'; }
  FIELDERS.list.forEach(f=>{ if(!f.isRun && r[f.pos]) f.r=r[f.pos]; }); try{ for(const [f,I] of RUN3D.inst) if(I.glove) RUN3D.gloveTint(I,f); }catch(e){}
  const h=o.half?1:0; for(const q of ['Shirt','Pants','Stripe','Hat','Pipe','Stripe2']){ UNI['bat'+q]=h?UNI0['fld'+q]:UNI0['bat'+q]; UNI['fld'+q]=h?UNI0['bat'+q]:UNI0['fld'+q]; }
  if(window.__uniHalf!==h){ window.__uniHalf=h; reUniform(); }
  if(VB.cardData) drawBoardCard(VB.cardData); }catch(e){ console.error('setDefense',e); } }
const BODYK=new Map();
function bodyK(name){ if(!name) return [1,1]; try{ const L=RUN3D.lookK&&RUN3D.lookK(name); if(L) return L; }catch(e){} let k=BODYK.get(name); if(k) return k; try{ const z=window.__pbSize?window.__pbSize({name}):null; if(z){ const sh=z.h/71, wx=Math.sqrt(z.w/(200*sh*sh*sh)); k=[sh, Math.max(0.88,Math.min(1.3,wx))]; } }catch(e){} k=k||[1,1]; BODYK.set(name,k); return k; }   /* [height scale, extra width] vs the Arlis model (5 ft 11, 200 lb) */
const HRBALLS=[]; window.__hrBalls=HRBALLS;
/* DW 2026-11-23 home run derby L-screen: 7 x 7 ft, 6 ft in front of the rubber, square to home. Its arm-side edge sits just inside his throwing hand
   (a righty, hand 0.7 ft to the 3rd base side), so the pitch goes by it and his body is covered. A batted ball that reaches it drops at its foot. */
const LSCR={y:44, x0:0.0, xu:5.35, x1:7.0, hl:3.5, h:7, g:null};   /* DW 2026-11-23: tall part right beside him, the short part on the pitcher's left; his pitching arm side is open */
function lsIn(x,h){ if(window.__derbyOn && window.__pitLefty) x=-x; const r=0.16; return h>=-0.1 && x>=LSCR.x0-r && x<=LSCR.x1+r && h<=(x<=LSCR.xu+r?LSCR.h:LSCR.hl)+r; }   /* tall part next to him, the short part on his left (1st base side) */
function lScreen(on){ if(on && !LSCR.g && typeof scene!=='undefined' && scene){ const g=new THREE.Group(), L=LSCR;
    const red=new THREE.MeshStandardMaterial({color:0xc41e26, roughness:0.45, metalness:0.35});
    const seg=(xa,ha,xb,hb)=>{ const len=Math.hypot(xb-xa,hb-ha), m=new THREE.Mesh(new THREE.BoxGeometry(xa===xb?0.14:len+0.14, xa===xb?len+0.14:0.14, 0.14),red); m.position.set((xa+xb)/2,(ha+hb)/2,0); g.add(m); };
    seg(L.x0,0.07,L.x1,0.07); seg(L.x0,0,L.x0,L.h); seg(L.x0,L.h,L.xu,L.h); seg(L.xu,L.hl,L.xu,L.h); seg(L.xu,L.hl,L.x1,L.hl); seg(L.x1,0,L.x1,L.hl); seg(L.x0,L.hl,L.xu,L.hl);
    const blk=new THREE.MeshStandardMaterial({color:0x111113, roughness:0.9, metalness:0});
    const tube=(a,b,r)=>{ const d=new THREE.Vector3().subVectors(b,a), m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),10),red); m.position.copy(a).addScaledVector(d,0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.clone().normalize()); g.add(m); return m; };
    const V=(x,y,z)=>new THREE.Vector3(x,y,z);
    for(const sx of [L.x0,L.x1]){ const top=sx===L.x0?L.h:L.hl, bh=Math.min(3.2,top-0.3);   /* DW 2026-12-05: real stand legs, the screen is held up */
      tube(V(sx,0.08,0.9),V(sx,0.08,-2.9),0.075);   /* base runner: a little toward home, mostly back toward the pitcher */
      tube(V(sx,bh,-0.05),V(sx,0.1,-2.6),0.06);    /* back brace from the upright down to the runner */
      for(const z of [0.95,-2.95]){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.12,0.12,12),blk); c.rotation.x=Math.PI/2; c.position.set(sx,0.08,z); g.add(c);
        const p=new THREE.Mesh(new THREE.BoxGeometry(0.32,0.05,0.42),blk); p.position.set(sx,0.025,z>0?0.8:-2.75); g.add(p); }   /* rubber end caps and floor pads */
      const pl=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.04,0.3),red); pl.position.set(sx,0.02,0); g.add(pl); }
    tube(V(L.x0,0.08,-2.4),V(L.x1,0.08,-2.4),0.06);   /* back crossbar ties the two legs together */
    const scv=document.createElement('canvas'); scv.width=scv.height=128; { const q=scv.getContext('2d'), gr=q.createRadialGradient(64,64,8,64,64,64); gr.addColorStop(0,'rgba(0,0,0,.5)'); gr.addColorStop(1,'rgba(0,0,0,0)'); q.fillStyle=gr; q.fillRect(0,0,128,128); }
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(L.x1+2.4,5.4), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(scv), transparent:true, depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.set(L.x1/2,0.012,-1.0); g.add(sh);
    const cv=document.createElement('canvas'); cv.width=cv.height=256; const c=cv.getContext('2d'); c.strokeStyle='rgba(20,20,22,1)'; c.lineWidth=2; for(let i=0;i<=256;i+=8){ c.beginPath(); c.moveTo(i,0); c.lineTo(i,256); c.stroke(); c.beginPath(); c.moveTo(0,i); c.lineTo(256,i); c.stroke(); }
    const panel=(xa,xb,ha,hb)=>{ const tx=new THREE.CanvasTexture(cv); tx.wrapS=tx.wrapT=THREE.RepeatWrapping; tx.repeat.set((xb-xa)/2,(hb-ha)/2);
      const n=new THREE.Mesh(new THREE.PlaneGeometry(xb-xa,hb-ha), new THREE.MeshBasicMaterial({map:tx, transparent:true, opacity:0.75, side:THREE.DoubleSide, depthWrite:false})); n.position.set((xa+xb)/2,(ha+hb)/2,0); g.add(n); };
    panel(L.x0,L.x1,0,L.hl); panel(L.x0,L.xu,L.hl,L.h);
    { const M=window.__MEDIA||{}; if(M.chad_hefty){ const tx=new THREE.TextureLoader().load(M.chad_hefty); tx.colorSpace=THREE.SRGBColorSpace;   /* hefty 2026-12-18: Too Hefty ball on the screen when Josh Miron pitches */
      const hb=new THREE.Mesh(new THREE.PlaneGeometry(3,3), new THREE.MeshBasicMaterial({map:tx, transparent:true, alphaTest:0.4, side:THREE.DoubleSide})); hb.position.set(3.5,1.75,0.06); hb.visible=false; g.add(hb); LSCR.hb=hb; } }
    g.position.copy(W(0,L.y,0)); scene.add(g); LSCR.g=g; }
  if(LSCR.g){ LSCR.g.visible=!!on; LSCR.g.scale.x=window.__pitLefty?-1:1; if(LSCR.hb){ LSCR.hb.visible=!!window.__heftyOn; LSCR.hb.scale.x=window.__pitLefty?-1:1; } } }
function lsStop(fl){ if(!LSCR.g || !LSCR.g.visible || !fl || fl.foul || !fl.samples) return; const S=fl.samples;
  for(let i=1;i<S.length;i++){ const A=S[i-1], B=S[i]; if(!(A.y<LSCR.y && B.y>=LSCR.y)) continue;
    const q=(LSCR.y-A.y)/(B.y-A.y), x=A.x+(B.x-A.x)*q, h=A.h+(B.h-A.h)*q, t=A.t+(B.t-A.t)*q;
    if(!lsIn(x,h)) return;   /* went by or over it */
    const v=Math.hypot(B.x-A.x,B.y-A.y,B.h-A.h)/Math.max(0.01,B.t-A.t);
    const keep=S.slice(0,i).concat([{x, y:LSCR.y-0.25, h:Math.max(0.2,h), t}]); let y=LSCR.y-0.25, hh=Math.max(0.2,h), vz=0, tt=t;
    while(hh>0.2){ tt+=0.03; vz-=32.2*0.03; hh=Math.max(0.2,hh+vz*0.03); y-=0.04; keep.push({x, y, h:hh, t:tt}); } const tl=tt;   /* the net stops it dead; it falls at the screen's foot */
    for(let k=1;k<=10;k++){ tt+=0.06; y-=0.35*(1-k/11); keep.push({x, y, h:0.2, t:tt}); }
    const L=keep[keep.length-1]; fl.samples=keep; fl.screen=true; fl.hr=false; fl.grd=false; fl.wall=false; fl.wallAt=null; fl.eyeHit=false; fl.poleHit=false; fl.boardHit=false; fl.chStop=null;
    fl.landed={x:L.x, y:L.y, dist:Math.hypot(L.x,L.y), t:tl}; fl.hop2=null; fl.hop2At=null; fl.apex=Math.max(...keep.map(p=>p.h));
    fl.impacts=(fl.impacts||[]).filter(m=>m.t<t).concat([{t, kind:'mesh', v}]); return; } }
/* DW 2026-11-23 Batting Practice: the call on each ball (Single, Ground out, Home run 412 ft...) and when to make it: when it first touches the ground,
   when a fielder catches it, or when an infielder's throw would (or would not) beat him to 1st. Doubles and triples are estimated from where the
   outfielder picks it up, his arm, and the batter's speed. */
function bpCall(fl,P){ const L=fl.landed, Wa=fl.wallAt, S=fl.samples, last=S[S.length-1];
  const Lt=L?(L.hillT!=null?Math.min(L.t,L.hillT):L.t):null, first=(L&&Wa)?Math.min(Lt,Wa.t):L?Lt:Wa?Wa.t:last.t;   /* hillcall 2026-12-17 (DW): a home run that rolls up/over the Champions hill is called when it lands on the hill, not when it stops rolling */
  const caught=P&&!P.passive&&P.how==='caught'&&!P.bobble&&P.catch;
  if(fl.foul){ if(P&&P.foulCatch&&caught) return {call:'FOUL OUT', t:P.catch.t, out:1, pos:P.fielder&&P.fielder.pos}; let ft=Math.min(first,0.5); if(window.__derbyOn && fl.la>=10){ ft=first; for(const q of S){ if(q.t>=first) break; if(Math.hypot(q.x,q.y)>60 && Math.abs(Math.atan2(q.x,q.y))*180/Math.PI>45){ ft=q.t; break; } } }   /* dbfoul 2026-12-07: called as it crosses the line */
    return {call:'FOUL BALL', t:(fl.la<10&&fl.hop2!=null)?Math.min(fl.hop2,first+1.2):ft, foul:1}; }
  if(fl.hr) return {call:'HOME RUN', t:(P&&P.hrOutT)||first, dist:Math.round(projectedCarry(fl)), hr:1};
  if(fl.grd) return {call:'DOUBLE', sub:'ground-rule double', t:first, tb:2};
  if(caught){ const c=P.catch, d=Math.hypot(c.x,c.y), k=P.fielder.kind;
    const call=fl.la<12?'LINE OUT':((k==='IF'||k==='P'||d<190)&&fl.apex>=35)?'POP OUT':'FLY OUT';
    return {call, t:c.t, out:1, pos:P.fielder.pos}; }
  const spd=(ROSTER._batter&&ROSTER._batter.speed)||60, v=18+10*spd/99, run=b=>0.6+b*BASE_FT/v+(b-1)*0.35;
  const f=P&&P.fielder, c=P&&P.catch;
  if(!f||!c){ const d=L?L.dist:0; return {call:d>260?'DOUBLE':'SINGLE', t:first, tb:d>260?2:1}; }
  const hold=c.t+(P.bobble||0)+(P.how==='diving stop'?0.9:0.5);
  if(f.kind!=='OF'){ const B=BASEXY[1], d=Math.hypot(c.x-B[0],c.y-B[1]), tB=d<12?hold+d/20:hold+0.15+d/armSpeed(f), tR=run(1), out=tB<tR;
    return out?{call:fl.la<15?'GROUND OUT':'OUT AT 1ST', t:tB, out:1, pos:f.pos}:{call:'SINGLE', sub:'infield hit', t:Math.max(c.t,Math.min(tB,tR)), tb:1, pos:f.pos}; }
  const reach=hold+0.3, arm=armSpeed(f), d2=Math.hypot(c.x-BASEXY[2][0],c.y-BASEXY[2][1]), d3=Math.hypot(c.x-BASEXY[3][0],c.y-BASEXY[3][1]);
  const t2=reach+d2/arm+(d2>230?0.5:0), t3=reach+d3/arm+(d3>210?0.5:0);   /* a long throw goes through the cutoff man */
  let tb=1; if(run(2)+0.6<t2) tb=2; if(tb===2 && run(3)+1.0<t3) tb=3;   /* DW 2026-11-23: more singles; extra bases only when he clearly beats the throw */
  let t=first; if(fl.la<10){ const s=S.find(q=>q.t>=first && Math.hypot(q.x,q.y)>=130); t=s?s.t:Math.max(first,Math.min(c.t,2)); }   /* a grounder: called once it is through the infield */
  return {call:['','SINGLE','DOUBLE','TRIPLE'][tb], t, tb, pos:f.pos}; }
function bpShow(fl){ const b=fl.bp; if(window.__derbyOn){ resEl.className='result'; b.endAt=b.foul?null:b.t+(b.hr?0.9:0.5); if(fl.tg) b.endAt=Math.max(b.endAt, fl.tg.t+2.2);   /* tsmash: watch the target go down */ if(b.hr && fl.cinHop) b.endAt=Math.max(b.endAt, Math.min(fl.cinHop.t1+0.3, fl.cinHop.t0+2.4));   /* cinhop: long enough to see it bounce */ try{ window.__dbLand&&window.__dbLand(fl,b); }catch(e){} return; } clearTimeout(bpShow.t); bpShow.t=setTimeout(()=>{ resEl.className='result'; },1500);   /* DW 2026-11-23: the call never stays up over the next pitch */
  if(b.hr){ resEl.className='result'; b.endAt=b.t+1.8; if(fl.cinHop) b.endAt=Math.max(b.endAt, Math.min(fl.cinHop.t1+0.3, fl.cinHop.t0+2.4)); return; }
  if(b.foul){ resEl.className='result'; b.endAt=null; return; }   /* DW 2026-11-24: the foul keeps flying; the game moves on once it leaves the screen */   /* DW 2026-11-24: BP foul = just say it, next pitch */   /* DW 2026-11-23: a home run is only announced (with the distance), not shown */
  const col=b.hr?'var(--hr)':(b.out||b.foul)?'var(--foul)':'var(--play)';
  resEl.innerHTML=b.call+'<small>'+(b.hr?b.dist+' ft':[b.sub, b.pos?'to '+b.pos:'', fl.ev+' mph', fl.la+'° launch'].filter(Boolean).join(' · '))+'</small>';
  resEl.style.color=col; resEl.className='result show'; b.endAt=b.t+(b.hr?1.8:1.3); }
function chStop(fl){ if(!fl || !fl.hr || fl.foul || typeof window.__chHit!=='function' || !fl.samples || fl.samples.length<3) return;
  const S=fl.samples, hit=window.__chHit(S); if(!hit || hit.i==null) return; const i=Math.max(1,Math.min(S.length-1,hit.i)), A=S[i-1], B=S[i];
  const q=(hit.t!=null && B.t>A.t)?Math.max(0,Math.min(1,(hit.t-A.t)/(B.t-A.t))):1, P={x:A.x+(B.x-A.x)*q, y:A.y+(B.y-A.y)*q, h:A.h+(B.h-A.h)*q, t:A.t+(B.t-A.t)*q};
  const dx=B.x-A.x, dy=B.y-A.y, dl=Math.hypot(dx,dy)||1, back=hit.sound==='concrete'?3:4.5;
  let gh=0; const gnd=(x,y)=>{ try{ const g=window.__chGround?window.__chGround(x,y):0; return isFinite(g)?Math.max(0,g):0; }catch(e){ return 0; } };
  const keep=S.slice(0,i).concat([Object.assign({},A,P)]); const vz0=Math.min(0,(B.h-A.h)/Math.max(0.01,B.t-A.t))*0.2;   /* most of the speed is lost on the hit */
  let x=P.x, y=P.y, h=P.h, vz=vz0, t=P.t; let vx=-dx/dl*back/0.6, vy=-dy/dl*back/0.6;
  if(hit.top){ const sp=Math.hypot(dx,dy)/Math.max(0.01,B.t-A.t); vx=dx/dl*Math.max(6,sp*0.35); vy=dy/dl*Math.max(6,sp*0.35); vz=6+Math.abs((B.h-A.h)/Math.max(0.01,B.t-A.t))*0.25; h=Math.max(h,(CH.helmTop?CH.helmTop(Math.atan2(P.x,P.y)*180/Math.PI):h)+0.2); }   /* DW 2026-11-23: off the top, it pops up and falls behind */
  for(let k=0;k<200;k++){ const dt=0.04; t+=dt; vz-=32.2*dt; const sl=(hit.top||k*dt<0.6)?1:0; x+=vx*dt*sl; y+=vy*dt*sl; h+=vz*dt; gh=gnd(x,y); if(h<=gh){ h=gh; keep.push({x,y,h,t}); break; } keep.push({x,y,h,t}); }
  fl.samples=keep; fl.chStop=hit.name; if(window.__derbyOn){ try{ (fl.impacts=fl.impacts||[]).push({t:P.t, kind:hit.sound||'metal', v:40}); fl.impacts.sort((a,b)=>a.t-b.t); }catch(e){} }   /* DW 2026-12-02: the derby hears it too */ if(fl.landed) fl.landed=Object.assign({},fl.landed,{t:keep[keep.length-1].t}); }   /* DW 2026-11-23 */
function hillBounce(fl){ if(!fl || !fl.hr || fl.foul || typeof window.__chGround!=='function' || !fl.samples || fl.samples.length<3) return;
  const gnd=(x,y)=>{ try{ const g=window.__chGround(x,y); return isFinite(g)?Math.max(0,g):0; }catch(e){ return 0; } };
  const S=fl.samples; let j=-1; for(let i=1;i<S.length;i++){ const s=S[i], r=Math.hypot(s.x,s.y); if(r<200) continue; const g=gnd(s.x,s.y); if(g>0.5 && s.h<=g){ j=i; break; } }
  if(j<0){ const L=S[S.length-1]; if(!fl.chStop || gnd(L.x,L.y)<=0.5) return; j=S.length-1; }   /* dropped off a sign onto the hill: small bounce from there */
  const A=S[j-1], B=S[j], dt0=Math.max(0.005,B.t-A.t); let vx=(B.x-A.x)/dt0, vy=(B.y-A.y)/dt0, vz=(B.h-A.h)/dt0; if(fl.chStop){ vx*=0.3; vy*=0.3; }
  let x=B.x, y=B.y, t=B.t, h=gnd(x,y); const keep=S.slice(0,j).concat([{x,y,h,t}]);
  const dt=0.03; let bounces=0;
  while(bounces<6 && keep.length<S.length+400){ vz=-vz*0.38; vx*=0.62; vy*=0.62; bounces++; if(Math.abs(vz)<5) break;   /* grass on a hill: most of the speed goes on each hit */
    for(let k=0;k<120;k++){ t+=dt; vz-=32.2*dt; x+=vx*dt; y+=vy*dt; h+=vz*dt; const g=gnd(x,y); if(h<=g){ h=g; keep.push({x,y,h,t}); break; } keep.push({x,y,h,t}); } }
  let sp=Math.hypot(vx,vy); const ux=sp?vx/sp:0, uy=sp?vy/sp:0;
  for(let k=0;k<400 && sp>0.4;k++){ const nx=x+ux*sp*dt, ny=y+uy*sp*dt, g0=gnd(x,y), g1=gnd(nx,ny), slope=(g1-g0)/Math.max(0.01,sp*dt);
    sp-= (10 + 32.2*0.7*Math.max(-0.6,Math.min(1.5,slope)))*dt; if(sp<=0) break; x=nx; y=ny; t+=dt; keep.push({x,y,h:g1,t}); }   /* rolls, uphill slows it fast */
  fl.samples=keep; fl.hillRest=true; if(fl.landed) fl.landed=Object.assign({},fl.landed,{t:keep[keep.length-1].t, hillT:B.t}); }   /* DW 2026-11-23 */   /* hillcall 2026-12-17: hillT = when it first hits the hill */
function leaveHrBall(fl){ if(fl && fl.goneT!=null) return; const sm=fl.samples||[]; const L=sm[sm.length-1]; if(!L || !ball) return; let h=Math.max(0,L.h||0);
  try{ if(typeof window.__chGround==='function'){ const gh=window.__chGround(L.x,L.y); if(isFinite(gh)) h=Math.max(gh,0); } }catch(e){}
  const HM=leaveHrBall.M||(leaveHrBall.M={}), gold=!!ball.userData.gold, u=ball.userData; let mat=HM[gold?'g':'y'];
  if(!mat){ mat=ball.material.clone(); mat.map=gold?(u.goldMap||ball.material.map):(u.map0||ball.material.map); if(gold && 'metalness' in mat){ mat.metalness=0.55; mat.roughness=0.28; } mat.needsUpdate=true; HM[gold?'g':'y']=mat; }
  const m=new THREE.Mesh(ball.geometry, mat); m.position.copy(W(L.x,L.y,h+0.16)); m.rotation.set(Math.random()*6,Math.random()*6,0);
  m.userData.hb=[L.x,L.y,h];
  if(!renderer.__hrSize){ renderer.__hrSize=true; const R0=renderer.render.bind(renderer); renderer.render=function(sc,cam){ try{ if(cam && HRBALLS.length) for(const o of HRBALLS){ const u=o.userData.hb; if(!u) continue; o.position.copy(W(u[0],u[1],u[2]+0.159)); const k=ballVis(cam.position.distanceTo(o.position),cam); o.scale.setScalar(k); o.position.copy(W(u[0],u[1],u[2]+0.55*k)); } }catch(e){} return R0(sc,cam); }; }   /* DW 2026-12-03 */
  try{ const k=ballVis(camera.position.distanceTo(m.position)); m.scale.setScalar(k); m.position.copy(W(L.x,L.y,h+0.55*k)); }catch(e){} scene.add(m); HRBALLS.push(m); while(HRBALLS.length>(window.__derbyOn?400:40)){ const o=HRBALLS.shift(); scene.remove(o); } }   /* DW 2026-11-22: the home run ball stays where it lands */
const KICKS=[]; let __kickRaf=0;   /* ballclick: a struck ball rolls off and slows to a stop */
function ballKick(k){ if(!k||!k.o||!k.o.userData.hb) return; KICKS.push({o:k.o, vx:k.vx, vy:k.vy, last:performance.now()}); if(!__kickRaf) __kickRaf=requestAnimationFrame(kickStep); }
function kickStep(now){ __kickRaf=0; for(let i=KICKS.length-1;i>=0;i--){ const K=KICKS[i], dt=Math.min(0.05,(now-K.last)/1000); K.last=now; const sp=Math.hypot(K.vx,K.vy), ns=Math.max(0,sp-7*dt); if(ns<0.15){ KICKS.splice(i,1); continue; } K.vx*=ns/sp; K.vy*=ns/sp; const u=K.o.userData.hb; u[0]+=K.vx*dt; u[1]+=K.vy*dt; K.o.rotation.x+=K.vy*dt/0.159; K.o.rotation.z-=K.vx*dt/0.159; }
  if(KICKS.length) __kickRaf=requestAnimationFrame(kickStep); }
/* critters 2026-12-21 (DW): "once out of every 10 times a ball hits a tree have a random number from 1 to 3 birds flutter out of the tree or once every
   20 times have a squirrel fall out of the tree and twist around on its way to the ground". The roll comes from where the ball hit the tree, so everyone
   watching the same swing (online derby, replays) sees the same thing. Birds and the squirrel are camera-facing pictures, kept at least
   a few pixels big so they can be seen from home plate. The squirrel lands, then scurries off. */
/* critreal 2026-12-23 (DW: "make the birds that fly out of the tree and the squirrel more realistic"): lifelike picture sheets (media/critters.js, cut from
   film of a robin and a gray squirrel; loaded only at parks with trees). The robin has a side, a back and a front view of one full wing beat, all starting
   with the wings up; the squirrel has its tumble (falls, lands on its back) and one bound of its run. ft = how wide one picture is in real feet. */
const CRIT={ list:[], tex:null, busy:null, S:{ side:{c:4,r:4,n:16,ft:1.2,asp:1}, back:{c:4,r:4,n:16,ft:1.55,asp:192/224}, front:{c:4,r:4,n:16,ft:1.4,asp:1}, run:{c:4,r:4,n:16,ft:1.75,asp:160/256}, fall:{c:6,r:4,n:24,ft:1.5,asp:1} } };
function critSheets(){ if(CRIT.busy) return CRIT.busy; return CRIT.busy=(async()=>{ try{ const M=window.__MEDIA||(window.__MEDIA={}); if(!M.crit_side) await new Promise(res=>window.__loadJS('media/critters.js'+window.__AV('media/critters.js'),res,res));
  if(!M.crit_side){ CRIT.busy=null; return; } const T={}; for(const k in CRIT.S){ const t=await loadTex(M['crit_'+k]); t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; try{ renderer.initTexture(t); }catch(e){} T[k]=t; } CRIT.tex=T; }catch(e){ CRIT.busy=null; console.error('critters',e); } })(); }
/* show picture i of a sheet; flip = mirrored (a sprite ignores a negative width, so the picture itself is turned round). Copies share one upload */
function critPic(c,k,i,flip){ const o=c.o, S=CRIT.S[k]; if(!CRIT.tex){ o.visible=false; return S; } c.maps=c.maps||{}; let t=c.maps[k]; if(!t){ t=c.maps[k]=CRIT.tex[k].clone(); t.version=CRIT.tex[k].version; }
  const x=i%S.c, y=Math.floor(i/S.c); t.repeat.set((flip?-1:1)/S.c,1/S.r); t.offset.set((x+(flip?1:0))/S.c,1-(y+1)/S.r); if(!o.material.map) o.material.needsUpdate=true; o.material.map=t; return S; }
function critRoll(p){ const s=Math.sin(p.x*12.9898+p.y*78.233+p.h*37.719)*43758.5453; return s-Math.floor(s); }
function critPx(pos){ try{ const H=Math.max(200,renderer.domElement.clientHeight||600), fv=(camera.fov||45)*Math.PI/180; return 2*Math.tan(fv/2)*camera.position.distanceTo(pos)/H; }catch(e){ return 0.05; } }
/* the smallest size the animals are drawn at, in screen pixels for each real foot: big enough to see from home plate; follows the screen height */
function critMin(px,k){ let H=900; try{ H=Math.max(200,renderer.domElement.clientHeight||600); }catch(e){} return Math.max(1,px*k*Math.min(1.25,Math.sqrt(H/900))); }
function critSprite(lit){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:CRIT.tex?CRIT.tex.side:null, transparent:true, alphaTest:0.03, depthWrite:false, toneMapped:false, fog:false})); sp.material.color.setScalar(lit); sp.visible=false; scene.add(sp); return sp; }
/* critsnd 2026-12-21 (DW): "have them make sqwauk noise like the ball bothered them and this is after the ball makes the hitting tree noise", and the
   squirrel "thump when it hits the ground". Made in the browser like the tree, wall and net sounds: a harsh caw (buzzy pitch that bends down through
   two throat filters) and a soft low thud. */
function critSound(kind,pitch,vol){ try{ const AC=window.__sbAudio?window.__sbAudio():(window.__chAC||(window.__chAC=new (window.AudioContext||window.webkitAudioContext)())); if(AC.state==='suspended') AC.resume();
  const now=AC.currentTime, out=AC.createGain(); out.gain.value=(vol==null?1:vol); out.connect(AC.destination);
  if(kind==='squawk'){ const p=pitch||1, dur=0.2+Math.random()*0.14, o=AC.createOscillator(), o2=AC.createOscillator(), am=AC.createGain(), env=AC.createGain();
    o.type='sawtooth'; o.frequency.setValueAtTime(820*p,now); o.frequency.linearRampToValueAtTime(980*p,now+dur*0.25); o.frequency.exponentialRampToValueAtTime(560*p,now+dur);
    o2.type='square'; o2.frequency.value=52+Math.random()*30; const ag=AC.createGain(); ag.gain.value=0.45; o2.connect(ag); ag.connect(am.gain); am.gain.value=0.6;   // rough, gravelly throat
    const f1=AC.createBiquadFilter(); f1.type='bandpass'; f1.frequency.value=1350*p; f1.Q.value=3; const f2=AC.createBiquadFilter(); f2.type='bandpass'; f2.frequency.value=2700*p; f2.Q.value=4;
    const g1=AC.createGain(); g1.gain.value=1.0; const g2=AC.createGain(); g2.gain.value=0.55;
    env.gain.setValueAtTime(0.0001,now); env.gain.exponentialRampToValueAtTime(0.9,now+0.02); env.gain.setValueAtTime(0.9,now+dur*0.7); env.gain.exponentialRampToValueAtTime(0.0001,now+dur);
    o.connect(am); am.connect(f1); am.connect(f2); f1.connect(g1); f2.connect(g2); g1.connect(env); g2.connect(env); env.connect(out);
    o.start(now); o2.start(now); o.stop(now+dur+0.05); o2.stop(now+dur+0.05); }
  else if(kind==='thump'){ const o=AC.createOscillator(), g=AC.createGain(); o.type='sine'; o.frequency.setValueAtTime(120,now); o.frequency.exponentialRampToValueAtTime(48,now+0.12);
    g.gain.setValueAtTime(0.0001,now); g.gain.exponentialRampToValueAtTime(0.9,now+0.006); g.gain.exponentialRampToValueAtTime(0.0001,now+0.2); o.connect(g); g.connect(out); o.start(now); o.stop(now+0.25);
    const b=AC.createBuffer(1,Math.ceil(AC.sampleRate*0.12),AC.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(AC.sampleRate*0.02));
    const s=AC.createBufferSource(); s.buffer=b; const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=420; const ng=AC.createGain(); ng.gain.value=0.8; s.connect(lp); lp.connect(ng); ng.connect(out); s.start(now); }
}catch(e){} }
function critTreeTop(p){ let best=null, bd=1e9; try{ for(const o of [].concat(AUB.obs||[],F65.obs||[])){ if(o.name!=='a tree') continue; const d=Math.hypot(o.x-p.x,o.y-p.y); if(d<bd){ bd=d; best=o; } } }catch(e){} return best&&bd<60?best.h1:null; }
function treeCritters(p,fl,t){ const F=window.__critForce, u=F==='bird'?0.05:F==='sq'?0.12:critRoll(p);   /* __critForce: for testing */ if(u>=0.15) return; critSheets(); const a0=Math.atan2(p.x,p.y), R=Math.random;
  if(u<0.10){ const n=1+Math.floor(critRoll({x:p.y,y:p.h,h:p.x})*3);   // 1 to 3 birds
    /* critvary 2026-12-21 (DW: "don't have the birds fly out the same way every time"): every bird picks its own way out (any direction), speed, climb,
       curve and flap rate, and leaves at its own moment; each squawks once or twice after the tree sound */
    for(let k=0;k<n;k++){ const a=a0+(R()<0.5?-1:1)*(0.9+R()*2.24), sp=16+R()*18, d0=0.05+R()*0.55, nq=R()<0.55?2:1, sq=[]; let q=0.42+R()*0.25; for(let j=0;j<nq;j++){ sq.push(q); q+=0.28+R()*0.35; }
      CRIT.list.push({kind:'bird', o:critSprite(PARK.day?1.25:1.6), x:p.x+(R()-0.5)*6, y:p.y+(R()-0.5)*6, h:p.h+(R()-0.3)*8, vx:Math.sin(a)*sp, vy:Math.cos(a)*sp, vz:9+R()*12, turn:(R()-0.5)*2.4, dip:R()*2,
        age:-d0, T:0, sq, pitch:0.82+R()*0.4, flap:4.6+R()*1.4, ph:R(), life:3.4}); }
    fl.critUntil=t+2.6; }
  else { const top=p.top||critTreeTop(p), h0=Math.max(p.h+6, (top||p.h+14)-3), r=R(), a=a0+Math.PI+(r-0.5)*1.4;   // critsq 2026-12-21 (DW): "fall from higher up": from near the top of the tree, shaken loose a moment after the hit
    CRIT.list.push({kind:'sq', o:critSprite(PARK.day?1.1:1), x:p.x-Math.sin(a0)*2, y:p.y-Math.cos(a0)*2, h:h0, vx:Math.sin(a)*4, vy:Math.cos(a)*4, vz:2, age:-0.4, life:12, st:'fall', dir:R()<0.5?1:-1, ph:0});
    fl.critUntil=t+0.4+Math.sqrt(2*h0/32.2)+2.2; } }
function critStep(dt){ if(!CRIT.list.length) return; for(let i=CRIT.list.length-1;i>=0;i--){ const c=CRIT.list[i], o=c.o; c.age+=dt;
    if(c.kind==='bird' && c.sq){ c.T+=dt; while(c.sq.length && c.T>=c.sq[0]){ c.sq.shift(); critSound('squawk',c.pitch*(0.95+Math.random()*0.1),1.0); } }
    if(c.age<0){ o.visible=false; continue; } o.visible=true;
    if(c.kind==='bird'){ c.vz=Math.max(2,c.vz-5*dt); c.turn*=Math.exp(-0.5*dt); const cs=Math.cos(c.turn*dt), sn=Math.sin(c.turn*dt), vx=c.vx*cs-c.vy*sn; c.vy=c.vx*sn+c.vy*cs; c.vx=vx;
      c.ph+=c.flap*(1+0.5*Math.exp(-c.age*2))*dt; const u=c.ph%1;   // quicker beats as it takes off; the down stroke lifts the body a little
      c.x+=c.vx*dt; c.y+=c.vy*dt; c.h+=c.vz*dt+Math.sin(c.age*5+c.pitch*9)*c.dip*dt; o.position.copy(W(c.x,c.y,c.h+0.10*Math.sin((u-0.3)*Math.PI*2)));
      /* which way it flies on the screen picks the view: across = side (mirrored to the left), away = back, at us = front */
      const e=camera.matrixWorld.elements, d=W(c.x+c.vx,c.y+c.vy,c.h).sub(W(c.x,c.y,c.h)), L=d.length()||1, ac=(d.x*e[0]+d.y*e[1]+d.z*e[2])/L, to=(d.x*e[8]+d.y*e[9]+d.z*e[10])/L;
      if(Math.abs(ac)>(c.view==='side'?0.42:0.56)) c.view='side'; else if(c.view==='side'||!c.view||Math.abs(to)>0.3) c.view=to>0?'front':'back';
      const S=critPic(c,c.view,Math.floor(u*16)%16,c.view==='side'&&ac<0), px=critPx(o.position), s=S.ft*critMin(px,27); o.scale.set(s,s*S.asp,1);
      const rot=c.view==='side'?Math.sign(ac)*Math.min(0.6,Math.atan2(c.vz,L)*0.8):Math.max(-0.5,Math.min(0.5,c.turn*0.35))*(c.view==='back'?1:-1); c.rot=c.rot==null||c.v0!==c.view?rot:c.rot+(rot-c.rot)*Math.min(1,dt*8); c.v0=c.view; o.material.rotation=c.rot;
      o.material.opacity=c.age>c.life-0.6?Math.max(0,(c.life-c.age)/0.6):1; }
    else { let g=0; try{ g=window.__chGround?Math.max(0,window.__chGround(c.x,c.y)||0):0; }catch(e){}
      const lift=px=>0.33*critMin(px,24);   // half its thickness, so it lies on the grass and not in it
      let S, cy=0.5; o.position.copy(W(c.x,c.y,c.h)); const px=critPx(o.position), low=g+lift(px);
      if(c.st==='fall'||c.st==='bounce'){ if(c.Tf==null) c.Tf=(c.vz+Math.sqrt(c.vz*c.vz+64.4*Math.max(1,c.h-low)))/32.2; c.vz-=32.2*dt; c.x+=c.vx*dt; c.y+=c.vy*dt; c.h+=c.vz*dt;
        if(c.st==='bounce') c.roll=Math.min(1,c.roll+dt/c.Tb);
        if(c.h<=low && c.vz<0){ c.h=low; const v=-c.vz; critSound('thump',1,Math.min(1.3,0.25+v/30));
          if(c.st==='fall'){ c.st='bounce'; c.vz=Math.min(9,v*0.22); c.Tb=Math.max(0.2,2*c.vz/32.2); c.roll=0; }   // lands on its back, bounces, rolls over onto its feet
          else { c.st='run'; c.t0=c.age; const a=Math.atan2(c.x,c.y)+c.dir*1.3; c.vx=Math.sin(a)*16; c.vy=Math.cos(a)*16; } } }
      if(c.st==='run'){ const k=Math.min(1,(c.age-c.t0)/0.35); c.x+=c.vx*k*dt; c.y+=c.vy*k*dt; c.h=g; c.ph+=3.4*(0.4+0.6*k)*dt; S=critPic(c,'run',Math.floor((c.ph%1)*16),c.dir<0); cy=0.205; o.material.rotation=0; if(c.age-c.t0>1.6) c.life=Math.min(c.life,c.age+0.3); }
      else { S=critPic(c,'fall',c.st==='fall'?Math.max(0,Math.min(23,Math.floor(c.age/c.Tf*24))):23,c.dir>0); o.material.rotation=(c.roll||0)*Math.PI*-c.dir; }
      o.center.set(0.5,cy); o.position.copy(W(c.x,c.y,c.h)); const s=S.ft*critMin(px,24); o.scale.set(s,s*S.asp,1); o.material.opacity=c.age>c.life-0.3?Math.max(0,(c.life-c.age)/0.3):1; }
    if(c.age>=c.life){ scene.remove(o); if(c.maps) for(const k in c.maps) c.maps[k].dispose(); o.material.dispose(); CRIT.list.splice(i,1); } } }
window.__critTest=kind=>{ const obs=[].concat(AUB.obs||[],F65.obs||[]).filter(o=>o.name==='a tree').sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y)); const o=obs.find(o=>Math.abs(o.x)<120)||obs[0]; if(!o) return 'no trees'; const d=Math.hypot(o.x,o.y), x=o.x*(d-(o.w||10)/2)/d, y=o.y*(d-(o.w||10)/2)/d, h=(o.h0+o.h1)/2;   /* for testing: the nearest tree in center */
  for(let k=0;k<5000;k++){ const q={x:x+k*0.013,y,h}, u=critRoll(q); if(kind==='sq'?(u>=0.10&&u<0.15):u<0.10){ treeCritters(q,{},0); return q; } } };
/* lampburst 2026-12-22 (DW): a ball into a lamp bank: the glass shatters, the bank blows like a small firework of electrical sparks and its light flickers.
   lampStop: the parks with no stop code of their own (Melbourne, the Transformed parks, Sandy Springs, Lasorda); the others find the lamps in f65Stop. */
function lampStop(fl){ if(!LAMPS.length || F65.obs.length || !fl || !fl.samples || fl.samples.length<3 || !(fl.hr || fl.foul)) return; const S=fl.samples;
  for(let i=1;i<S.length;i++){ const A=S[i-1], B=S[i]; if(Math.max(A.h,B.h)<40 || Math.hypot(B.x,B.y)<150) continue;
    const n=Math.max(4,Math.ceil(Math.hypot(B.x-A.x,B.y-A.y,B.h-A.h)));
    for(let k=1;k<=n;k++){ const f=k/n, p={x:A.x+(B.x-A.x)*f,y:A.y+(B.y-A.y)*f,h:A.h+(B.h-A.h)*f,t:A.t+(B.t-A.t)*f}, o=lampAt(p.x,p.y,p.h); if(!o) continue;
      const keep=S.slice(0,i).concat([Object.assign({},B,p)]); let {x,y,h,t}=p, vz=Math.min(0,(B.h-A.h)/Math.max(0.01,B.t-A.t))*0.2;   // most of the speed is lost, it drops at the foot of the tower
      for(let q=0;q<300 && h>0;q++){ const st=0.04, sl=q*st<0.6?7.5:0; t+=st; vz-=32.2*st; x-=o.ux*sl*st; y-=o.uy*sl*st; h=Math.max(0,h+vz*st); keep.push({x,y,h,t}); }
      fl.samples=keep; fl.chStop=o.name; fl.impacts=(fl.impacts||[]).filter(m=>m.t<=p.t).concat([{t:p.t,kind:'lamp',v:40,lamp:{x:p.x,y:p.y,h:p.h,o}}]);
      if(fl.landed) fl.landed=Object.assign({},fl.landed,{t}); fl.hop2=null; return; } } }
/* the electrical part of the sound: the bulb pops, a 120 Hz arc buzzes in fits, then crackles die away (made here, no recording) */
let __zapBuf=null;
function lampZap(){ const a=fAudio(); if(!a) return; try{ const R=a.sampleRate;
  if(!__zapBuf || __zapBuf.sampleRate!==R){ const n=Math.round(R*2.3), b=a.createBuffer(1,n,R), d=b.getChannelData(0), rnd=mulberry(1222);
    let ph=0; for(let i=0;i<R*0.35;i++){ const t=i/R; ph+=6.283*(42+95*Math.exp(-t/0.04))/R; d[i]+=0.85*Math.sin(ph)*Math.exp(-t/0.085)+0.7*(rnd()*2-1)*Math.exp(-t/0.018); }
    for(const [s,l,v] of [[0.05,0.2,0.3],[0.31,0.13,0.24],[0.5,0.24,0.2],[0.86,0.1,0.14]]){ let lp=0; for(let i=0;i<l*R;i++){ const t=i/R, saw=2*((t*120)%1)-1, x=(saw*saw*saw+0.55*(rnd()*2-1)*Math.abs(saw)); lp+=(x-lp)*0.45; d[Math.floor(s*R)+i]+=v*(x-lp*0.6)*Math.min(1,t/0.004,(l-t)/0.02); } }
    for(let k=0;k<95;k++){ const s=0.04+Math.pow(rnd(),1.7)*2.0, l=0.001+rnd()*0.006, v=(0.12+rnd()*0.5)*(1-s/2.3); let p=0; for(let i=0;i<l*4*R;i++){ const x=rnd()*2-1, j=Math.floor(s*R)+i; if(j<n) d[j]+=v*(x-p)*0.7*Math.exp(-i/(l*R)); p=x; } }
    __zapBuf=b; }
  const s=a.createBufferSource(), g=a.createGain(); s.buffer=__zapBuf; g.gain.value=0.5; s.connect(g).connect(a.destination); s.start(a.currentTime+0.005); }catch(e){} }
const BURSTS=[]; let __lampTex=null;
function lampBurst(p,fl,t0){ const o=p.o, R=Math.random, lite=!!(window.__phone||window.__XLITE), N=lite?0.5:1, day=!!PARK.day, tex=__lampTex||(__lampTex=makeGlow()), sp=[], X=o.uy, Y=-o.ux;   // (X,Y) = along the bank
  const add=(n,at,off,v0,v1,l0,l1,drag,g,cols,tail)=>{ for(let k=0;k<n*N;k++){ const z=R()*2-1, a=R()*6.283, q=Math.sqrt(1-z*z), v=v0+(v1-v0)*Math.sqrt(R()); let vr=q*Math.cos(a)*v; if(vr>0) vr*=-0.6;   // mostly out over the field, the bank is behind
      const s=q*Math.sin(a)*v; sp.push({at:at+R()*0.05, x:p.x+X*off-o.ux*0.8, y:p.y+Y*off-o.uy*0.8, h:p.h, vx:X*s+o.ux*vr, vy:Y*s+o.uy*vr, vz:z*v+v*0.22, life:l0+(l1-l0)*R(), drag, g, c:cols[Math.floor(R()*cols.length)], tail, tw:R()*6}); } };
  const gold=[[1,0.74,0.26],[1,0.52,0.1],[1,0.38,0.05]], blue=[[0.4,0.68,1],[0.25,0.5,1],[0.75,0.9,1]], ember=[[1,0.32,0.05],[1,0.2,0.03]], glass=day?[[0.85,0.95,1],[1,1,1]]:[[0.8,0.95,1],[0.6,0.8,0.9]];
  const lim=v=>Math.max(-o.w/2,Math.min(o.w/2,v+((p.x-o.x)*X+(p.y-o.y)*Y)))-((p.x-o.x)*X+(p.y-o.y)*Y), pops=[[0,0],[0.2,lim(-4)],[0.45,lim(5)],[0.8,lim(1.5)]];
  add(130,0,0,18,85,0.6,1.35,1.7,22,gold,0.13); add(55,0,0,30,95,0.3,0.7,2.2,14,blue,0.1);          // the big one
  for(const [at,off] of pops.slice(1)){ add(26,at,off,14,55,0.35,0.85,2,24,blue,0.06); add(14,at,off,12,40,0.6,1.1,1.6,28,gold,0.07); }   // the lamps next to it short out
  add(36,0.05,0,4,26,1.4,2.5,0.7,17,ember,0.05); add(42,0,0,5,30,1.1,2.3,0.35,32,glass,0);          // embers, falling glass
  const n=sp.length, mk=(k)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3*k),3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*4*k),4)); return g; };
  const base={vertexColors:true,transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:day?THREE.NormalBlending:THREE.AdditiveBlending};
  const pts=new THREE.Points(mk(3),new THREE.PointsMaterial(Object.assign({map:tex,size:lite?6:8,sizeAttenuation:false},base))), lin=new THREE.LineSegments(mk(2),new THREE.LineBasicMaterial(base));
  const spr=(c,op,add)=>{ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:c,transparent:true,depthWrite:false,fog:false,toneMapped:false,opacity:op,blending:add?THREE.AdditiveBlending:THREE.NormalBlending})); s.visible=false; scene.add(s); return s; };
  const fl2=pops.map(([at,off],i)=>({at,s:spr(i?0xbfdcff:0xfff6dc,1,true),k:i?15:46,d:i?0.13:0.3,q:W(p.x+X*off-o.ux*2,p.y+Y*off-o.uy*2,p.h)}));
  const smoke=[0,1,2].map(i=>({at:0.12+i*0.16,s:spr(day?0x777777:0x6b7078,0,false),dx:(i-1)*3}));
  for(const m of [pts,lin]){ m.frustumCulled=false; m.renderOrder=7; scene.add(m); }
  const G=o.glow; if(G && G.userData.op0==null) G.userData.op0=G.material.opacity;
  BURSTS.push({p,o,sp,pts,lin,fl2,smoke,T:0,X,Y}); if(fl) fl.critUntil=Math.max(fl.critUntil||0,t0+2.4); }
function lampStep(dt){ for(let bi=BURSTS.length-1;bi>=0;bi--){ const b=BURSTS[bi]; b.T+=dt; const T=b.T, P=b.pts.geometry.attributes, L=b.lin.geometry.attributes; let i=0;
    for(const s of b.sp){ const a=T-s.at, on=a>=0&&a<s.life; let k=0;
      if(on){ const st=Math.min(dt,a), e=Math.exp(-s.drag*st); s.vx*=e; s.vy*=e; s.vz=s.vz*e-s.g*st; s.x+=s.vx*st; s.y+=s.vy*st; s.h+=s.vz*st; const u=1-a/s.life; k=s.tail?Math.min(1,u*1.7)*(u<0.45?0.55+0.45*Math.sin(T*46+s.tw):1):(0.25+0.75*Math.pow(Math.abs(Math.sin(T*9+s.tw)),6))*Math.min(1,u*3); if(s.h<0.1) k=0; }
      const far=on&&k>0?1:0, w=far?Math.max(0,1-a/0.09):0, c=s.c, kc=PARK.day?1:k, al=PARK.day?k:1, r=(c[0]+(1-c[0])*w)*kc, g=(c[1]+(1-c[1])*w)*kc, bl=(c[2]+(1-c[2])*w)*kc, x=s.x, y=far?s.h:-900, z=-s.y;   // field feet to scene: x, up, -y
      const tl=Math.min(s.tail,Math.max(0,a));
      for(let j=0;j<3;j++){ const q=tl*j*0.33, m=(j&&!s.tail)||(j&&PARK.day)?0:1-j*0.36; P.position.setXYZ(i*3+j,x-s.vx*q,m?y-(far?s.vz*q:0):-900,z+s.vy*q); P.color.setXYZW(i*3+j,r*m,g*m*(1-j*0.15),bl*m*(1-j*0.2),al); }   // the head and a cooling tail
      L.position.setXYZ(i*2,x,y,z); L.position.setXYZ(i*2+1,x-s.vx*tl,far?s.h-s.vz*tl:-900,z+s.vy*tl); L.color.setXYZW(i*2,r,g,bl,al); L.color.setXYZW(i*2+1,PARK.day?r:r*0.12,PARK.day?g:g*0.08,PARK.day?bl:bl*0.08,PARK.day?0:1);   /* by day the sparks fade out see-through, they never turn dark against the sky */ i++; }
    for(const q of [P.position,P.color,L.position,L.color]) q.needsUpdate=true;
    for(const f of b.fl2){ const u=(T-f.at)/f.d; f.s.visible=u>=0&&u<1; if(f.s.visible){ f.s.position.copy(f.q); f.s.scale.setScalar(f.k*(0.55+0.45*Math.sqrt(u))); f.s.material.opacity=(1-u)*(1-u); } }
    for(const m of b.smoke){ const a=T-m.at, u=a/2.6; m.s.visible=u>=0&&u<1; if(m.s.visible){ m.s.position.copy(W(b.p.x+b.X*m.dx-b.o.ux*2,b.p.y+b.Y*m.dx-b.o.uy*2,b.p.h+a*5)); m.s.scale.setScalar(7+a*8); m.s.material.opacity=0.3*Math.min(1,a*4)*(1-u); } }
    const G=b.o.glow; if(G) G.material.opacity=G.userData.op0*(T<1.3?(Math.sin(T*61)+Math.sin(T*37+1)>0.2?0.25:0.9):1);   // the lights flicker, then steady
    if(T>3){ for(const m of [b.pts,b.lin]){ scene.remove(m); m.geometry.dispose(); m.material.dispose(); } for(const q of b.fl2.concat(b.smoke)){ scene.remove(q.s); q.s.material.dispose(); } if(G) G.material.opacity=G.userData.op0; BURSTS.splice(bi,1); } } }
/* smooth 2026-12-22: build the spark shaders and glow texture between pitches. A burst made them mid-flight (2 new shaders + a texture upload right as the ball hits the lights), and disposing each burst threw them away again. These kept materials hold the shaders for every later burst. */
/* DW 2026-12-22: the crowd goes "ohhhh" right after the glass breaks. Fetched and decoded between pitches (lampWarm), so nothing loads as the ball hits. Follows the Crowd switch and the Crowd volume. */
let __ohhBuf=null;
function ohhLoad(){ try{ const O=window.OfflineAudioContext||window.webkitOfflineAudioContext; if(!O) return;
  fetch('sounds/crowd/ohhh_1.mp3').then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(b=>new Promise((ok,no)=>{ const p=new O(1,1,44100).decodeAudioData(b,ok,no); if(p&&p.catch) p.catch(no); })).then(b=>{ __ohhBuf=b; }).catch(()=>{}); }catch(e){} }
function lampOhh(){ try{ if(!__ohhBuf || (window.__crowdOn && !window.__crowdOn())) return; const a=fAudio(); if(!a) return;
  const s=a.createBufferSource(), g=a.createGain(); s.buffer=__ohhBuf; g.gain.value=0.9; g.__sndCat='crowd'; s.connect(g).connect(a.destination); s.start(a.currentTime+0.3); }catch(e){} }
let __lampWarm=false;
function lampWarm(){ if(__lampWarm || !LAMPS.length) return; __lampWarm=true; ohhLoad();
  const tex=__lampTex||(__lampTex=makeGlow()), lite=!!(window.__phone||window.__XLITE), day=!!PARK.day;
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3),3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(4),4));
  const base={vertexColors:true,transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:day?THREE.NormalBlending:THREE.AdditiveBlending};
  const keep=[new THREE.Points(g,new THREE.PointsMaterial(Object.assign({map:tex,size:lite?6:8,sizeAttenuation:false},base))), new THREE.LineSegments(g,new THREE.LineBasicMaterial(base)),
    new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false,toneMapped:false}))];
  const tmp=new THREE.Scene(); for(const m of keep){ m.frustumCulled=false; tmp.add(m); }
  renderer.compile(tmp,camera,scene); renderer.initTexture(tex); window.__lampKeep=keep; }
window.__lamps=LAMPS; window.__ohhReady=()=>!!__ohhBuf; window.__lampTest=(i,dx)=>{ const o=LAMPS[i||0]; if(!o) return 'no lights here'; const p={x:o.x-o.ux*o.d/2+o.uy*(dx||0),y:o.y-o.uy*o.d/2-o.ux*(dx||0),h:(o.h0+o.h1)/2,o}; lampBurst(p,null,0); impactSound('lamp',40); return p; };   /* for testing */
function clearHrBalls(){ KICKS.length=0;  while(HRBALLS.length){ scene.remove(HRBALLS.pop()); } }
let DEFTAG=null;
function defTags(on){ try{ if(on==='flash'){ return; /* DW 2026-11-30: don't pulse Range/Arm */ const D0=DEFTAG; if(D0&&D0.bs&&!D0.fl){ D0.fl=1; let k=0; const iv=setInterval(()=>{ k++; D0.bs.forEach(b=>b.style.visibility=(k%2)?'hidden':''); if(k>=8||DEFTAG!==D0){ clearInterval(iv); D0.bs.forEach(b=>b.style.visibility=''); } },125); } return; } if(DEFTAG){ DEFTAG.els.forEach(e=>e.remove()); DEFTAG=null; } if(!on) return; const c=renderer.domElement, host=c.parentNode; if(!host) return; const els=[], items=[], bs=[], lv=t=>{ const i=RATE_T.indexOf(t); return i<0?'-':String(30-i); };
    for(const f of FIELDERS.list){ if(f.isRun || !f.r || !f.pos || !f.r.name) continue; const el=window.document.createElement('div'), last=String(f.r.name).trim().split(/\s+/).slice(1).join(' ')||f.r.name;
      el.style.cssText='position:absolute;z-index:41;pointer-events:none;transform:translate(-50%,-100%);white-space:nowrap;text-align:center;font:700 12px/1.15 system-ui,sans-serif;color:#fff;background:rgba(12,18,26,.86);border:1.5px solid #c9d1da;border-radius:7px;padding:3px 7px;box-shadow:0 2px 6px rgba(0,0,0,.6)';
      const a=window.document.createElement('div'); a.textContent=(f.r.no?'#'+f.r.no+' ':'')+(f.pos==='BN'?'EH':f.pos)+' '+String(f.r.name).trim().replace(/\s+/g,' ').toUpperCase();   /* DW 2026-11-22: full names */ const b=window.document.createElement('div'); b.style.cssText='font-weight:600;font-size:11px;color:#ff4d5a'; b.textContent='Range '+lv(f.r.fieldTier)+'  Arm '+lv(f.r.tiers&&f.r.tiers.Arm); el.append(a,b); host.appendChild(el); els.push(el); bs.push(b); items.push([f,el]); }
    const me=DEFTAG={els,bs}; const tick=()=>{ if(DEFTAG!==me) return; for(const [f,el] of items){ const v=W(f.x,f.y,f.kind==='C'?5.5:8.5).project(camera); el.style.left=(c.offsetLeft+(v.x*0.5+0.5)*c.clientWidth)+'px'; el.style.top=(c.offsetTop+(-v.y*0.5+0.5)*c.clientHeight)+'px'; el.style.display=(v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05)?'':'none'; } requestAnimationFrame(tick); }; tick(); }catch(e){ console.error('defTags',e); } }
window.__fldR=p=>{ const f=FIELDERS.list.find(g=>g.pos===p && !g.isRun && g.kind!=='R' && g.kind!=='BR'); if(!f) return null; if(!f.r) f.r={}; return f.r; };
window.__alignSpot=p=>{ try{ return alignSpot(p); }catch(e){ return null; } }; window.__dTapply=o=>{ ACCEL=17*(o?o.accel:1); REACH=3.5*(o?o.reach:1); };   /* DW 2026-11-25: infield drill */
window.FIELD3D = { clearHrBalls, defTags, setPractice, practiceOn:()=>DEF.on, setDefense, hit, setBatter, setRunners, setBoardFeed, setBoardCard, simulate, onDone:null, wind:WIND, setWind, setCamHeight, setCam, setCamMode:m=>{ camMode=(m==='follow'||m==='home'||m==='zoom')?m:'fixed'; }, CAM, setFlagSpeed:v=>{ FLAG_SPEED.v=Number(v); }, setFlagFeed, setActive, setTrail, setShadows, setWeather, setFielders, FIELDERS, setAlign, setFielderFeed, WEATHER, _flag:()=>flag, THREE, setLiveBoard:lbSet };   // the pitching module calls FIELD3D.hit(exitVelo, launchAngle, direction); onDone(result) fires when the play is over
/* formats 2026-12-20 (DW, Timed rounds): the same flight as hit() (fences, walls, screens, hills), worked out at once with nothing drawn */
window.FIELD3D.quick=function(ev,la,spray,opts={}){ opts=Object.assign({},opts); if(PARK.dome){ opts.wMph=0; }
  const fl=simulate(ev,la,spray,false,opts.wMph!=null?opts.wMph:WIND.mph,opts.wDir!=null?opts.wDir:WIND.dir,opts); fl.bspin=+(opts&&opts.spin)||0;
  try{ chStop(fl); }catch(e){} try{ if(PARK.f65||PARK.ct||PARK.hou3||PARK.tor3||PARK.grf||PARK.swe||PARK.fod||PARK.mai||PARK.polo3||PARK.lv||PARK.cin||PARK.pif) f65Stop(fl); }catch(e){} try{ if(PARK.aub3) aubStop(fl); }catch(e){} try{ lampStop(fl); }catch(e){}
  try{ lScreen(!!window.__derbyOn); lsStop(fl); }catch(e){} try{ hillBounce(fl); }catch(e){} try{ if(/^ssp/.test(PARK_ID)) sspCourtBounce(fl); }catch(e){}
  window.__lastFl=fl; return Object.assign(summary(fl),{fl}); };
if(EMBED){ document.querySelector('.hud').style.display='none'; document.getElementById('stats').style.display='none'; }

/* ============ Camera ============ */
const HOME_CAM = { pos:W(0,-74,50), look:W(0,190,2-12*0.636-25) };   // default 60 ft (DW); the camera-height slider moves it   // press-box height behind home, above the backstop
let camPos=HOME_CAM.pos.clone(), camLook=HOME_CAM.look.clone();
function updateCamera(dt){
  if(window.__dbgCam){ camera.position.copy(window.__dbgCam.pos); camera.lookAt(window.__dbgCam.look); return; }
  if(window.__fixedCam){ const f=window.__fixedCam; camera.position.fromArray(f.pos); camera.quaternion.fromArray(f.quat); camera.fov=f.fov; camera.aspect=f.aspect; camera.near=f.near||2; if(camera.view) camera.clearViewOffset(); camera.updateProjectionMatrix(); return; }   // a camera solved from DW's video (pitching sandbox night view)
  let tp=HOME_CAM.pos, tl=HOME_CAM.look;
  if(flight && ball.visible && camMode!=='fixed' && __chase()){
    const b=ball.position;
    if(camMode==='follow'){
      // ride behind and above the ball, staying on the home-plate side of it
      // TV-style chase: slide out from the press box along the ball's line, staying well inside the park and above the action
      const dir=new THREE.Vector3(b.x,0,b.z); const d=dir.length()||1; dir.multiplyScalar(1/d);
      const back=Math.min(190, d*0.5), home=new THREE.Vector3(0,0,62);
      tp=new THREE.Vector3(dir.x*back, Math.max(34, b.y*0.7+18), dir.z*back).lerp(home, Math.max(0,1-d/120));
      tl=b.clone();
      if(window.__hkCam){ const c=window.__hkCam(); if(c){ tp=c[0]; tl=c[1]; } }   /* hillkids 2026-12-22: Follow the ball moves in on the kids and the dog on the Champions hill */
    } else { tp=HOME_CAM.pos; tl=b.clone(); }
  }
  const s=1-Math.exp(-dt*3.2); camPos.lerp(tp,s); camLook.lerp(tl,s*1.4>1?1:s*1.4);
  camera.position.copy(camPos);
  { const U=camera.userData, zoomOn=camMode==='zoom' && flight && ball.visible && __chase();   /* DW 2026-11-23: zoom in on the ball from home */
    if(!zoomOn && U.zf==null) U.baseFov=camera.fov;
    else { const base=U.baseFov||camera.fov, d=camPos.distanceTo(ball.position), tgt=zoomOn?Math.max(base*0.16, Math.min(base, base*95/Math.max(1,d))):base; U.zf=(U.zf==null?camera.fov:U.zf)+(tgt-(U.zf==null?camera.fov:U.zf))*Math.min(1,dt*3);
      if(!zoomOn && Math.abs(U.zf-base)<0.15){ U.zf=null; camera.fov=base; } else camera.fov=U.zf; camera.updateProjectionMatrix(); } }
  if(CAM.straight && (camMode==='fixed' || !(flight && ball.visible && __chase()) && camPos.distanceTo(HOME_CAM.pos)<6)){   /* campole2: straight poles in every field view, not only the fixed camera */
    // keep the camera level and slide the picture down instead of tipping it: verticals stay straight (a tilt-shift lens)
    const d=camLook.clone().sub(camPos), th=Math.atan2(-d.y, Math.hypot(d.x,d.z));
    camera.lookAt(levelLook(camPos,camLook));
    const H=renderer.domElement.height||1, Wd=renderer.domElement.width||1, off=Math.tan(th)/Math.tan(camera.fov/2*Math.PI/180)*H/2;
    camera.setViewOffset(Wd,H,0,off,Wd,H);
  } else { camera.lookAt(camLook); if(camera.view) camera.clearViewOffset(); }
}

/* ============ Result banner ============ */
const resEl=document.getElementById('result'), statsEl=document.getElementById('stats');
statsEl.textContent=`${PARK.name}: ${PARK.LF} ft down the left field line, ${PARK.LC} left center, ${PARK.CF} center, ${PARK.RC} right center, ${PARK.RF} down the right field line.`+(PARK_ID==='cle'?' Walls: 19 ft in left, 9 ft in center and right.':PARK_ID.startsWith('fen')?' Walls: 37 ft in left, 17 ft in center, 5 ft in right.':'');
const RESULT_HOLD=2;   /* DW 2026-11-23: seconds the result stays up after the play */
function showResult(f){
  if(!f){ resEl.className='result'; return; }
  const PLc=FIELDERS.play, caught=PLc&&!PLc.passive&&PLc.how==='caught'&&!PLc.bobble;
  if(caught || (f.wall && !wallReal(f))) f=Object.assign({},f,{wall:false,wallAt:null});
  const L=f.landed; const dist=caught&&PLc.catch?Math.round(Math.hypot(PLc.catch.x,PLc.catch.y)):f.wall&&f.wallAt?Math.round(f.wallAt.dist):(L?Math.round(L.dist):0);   // DW: off the wall = the wall's distance, not where the rebound dropped
  let txt, col;
  if(caught){ txt='CAUGHT · OUT'; col='var(--play)'; }
  else if(f.hr && (b=>b && b.lim>0 && ((b.half?b.hrh:b.hrv)|0)>=b.lim)(window.__bugD)){ txt='HOME RUN FOR OUT · over the limit'; col='var(--foul)'; }
  else if(f.hr){ txt=f.eyeHit?'HOME RUN off the batter\'s eye':'HOME RUN'; col='var(--hr)'; }
  else if(f.screen){ txt='OFF THE L-SCREEN'; col='var(--play)'; }
  else if(f.foul){ txt='FOUL BALL'; col='var(--foul)'; }
  else if(f.grd){ txt='GROUND-RULE DOUBLE'; col='var(--play)'; }
  else if(f.wall){ txt=f.wallAt&&f.wallAt.bounced?'OFF THE WALL ON THE BOUNCE':'OFF THE WALL'; col='var(--play)'; }
  else { txt='IN PLAY'; col='var(--play)'; }
  const hrDist = f.hr ? Math.round(projectedCarry(f)) : dist;
  const hop = caught?null:firstHop(f);   // DW: how far the first bounce carried (a caught ball has none)
  resEl.innerHTML=`${txt}<small>${f.hr?hrDist+' ft (projected)':dist+' ft'+(f.wall&&f.wallAt?', '+Math.max(1,Math.round(f.wallAt.h))+' ft up':'')} · ${f.ev} mph · ${f.la}° launch${hop!=null?' · first bounce '+hop+' ft':''} · peak ${Math.round(f.apex)} ft · ${windText()} · ${Math.round(WEATHER.temp)}°F, ${Math.round(WEATHER.hum)}% humidity</small>`;
  if(FIELDERS.play && FIELDERS.play.note) resEl.innerHTML+=`<small style="color:#fff">${FIELDERS.play.note}</small>`;
  resEl.style.color=col; resEl.className='result show';
  statsEl.innerHTML=`Last hit: <b>${txt.toLowerCase()}</b>, ${f.hr?hrDist+' ft projected':dist+' ft'}, hang time <b>${(L?L.t:f.samples.at(-1).t).toFixed(1)} s</b>. Fences ${PARK.LF} / ${PARK.LC} / ${PARK.CF} / ${PARK.RC} / ${PARK.RF}.`;
}
function wallReal(f){ const P=FIELDERS.play; return !!(f.wall && f.wallAt && !(P && !P.passive && P.catch && P.catch.t<f.wallAt.t)); }
function firstHop(f){ const L=f.landed, H=f.hop2At; if(f.hr||f.foul||!L||!H) return null; return Math.round(Math.hypot(H.x-L.x,H.y-L.y)); }
function summary(f){ if(f.wall && !wallReal(f)) f=Object.assign({},f,{wall:false,wallAt:null}); const L=f.landed; return { hop:firstHop(f), eyeHit:!!f.eyeHit, hr:f.hr, grd:f.grd, foul:f.foul, wall:f.wall, wallBounce:!!(f.wallAt&&f.wallAt.bounced), dist: f.hr?Math.round(projectedCarry(f)):(f.wall&&f.wallAt?Math.round(f.wallAt.dist):(L?Math.round(L.dist):0)), x:L?L.x:0, y:L?L.y:0, apex:Math.round(f.apex), hang:L?L.t:0 }; }
function projectedCarry(f){ // where a home run would have landed on flat ground
  const g=simulate(f.ev,f.la,f.spray,true,f.wind[0],f.wind[1],f.opts); return g.landed?g.landed.dist:0; }
/* distchal 2026-12-21 (DW): 10 Pitch Total Distance derby. How far a fair ball went: a home run = its official distance (the call's number);
   anything else = how far out it got before it first came down (landing, the wall, or out of the park), the same rule as the live distance counter. Fouls = 0. */
window.__flDist=function(fl){ try{ if(!fl||fl.foul) return 0; if(fl.hr) return Math.round(projectedCarry(fl)); const S=fl.samples; if(!S||!S.length) return 0;
  let te=S[S.length-1].t; for(const c of [fl.landed&&fl.landed.t, fl.wallAt&&fl.wallAt.t, fl.goneT]) if(c!=null && c<te) te=c;
  let j=0; while(j<S.length-1 && S[j+1].t<te) j++; const A=S[j], B=S[Math.min(j+1,S.length-1)], q=B.t>A.t?Math.min(1,Math.max(0,(te-A.t)/(B.t-A.t))):0;
  let d=Math.hypot(A.x+(B.x-A.x)*q, A.y+(B.y-A.y)*q); for(let k=0;k<=j;k++) d=Math.max(d,Math.hypot(S[k].x,S[k].y));
  return Math.max(0,Math.round(d)); }catch(e){ return 0; } };

/* ============ Loop ============ */
let last=performance.now(), resultShown=false;
/* DW 2026-11-18 (field too jerky): if frames run slow while the park is on screen, draw it at a lower resolution until it's smooth */
const ADAPT={dts:[], low:0, fast:0, quietUntil:0};
window.document.addEventListener('visibilitychange',()=>{ ADAPT.dts.length=0; ADAPT.quietUntil=performance.now()+3000; last=performance.now(); });   // coming back to the game: the first frames are slow while the browser wakes up, don't judge on them
function adaptRes(ms){ if(LITE || window.__XLITE || !(ACTIVE||!EMBED) || ms<=0 || ms>500) return; const A=ADAPT; A.dts.push(ms); if(A.dts.length<40) return;
  const s=A.dts.slice().sort((a,b)=>a-b), med=s[20]; A.dts.length=0; const pr=renderer.getPixelRatio();
  /* DW 2026-11-19 (graphics blurry): never below one picture pixel per screen pixel, and back up to full sharpness once frames are quick again */
  const top=window.__phone?1:Math.min(window.__EMBED__?1.5:2, window.devicePixelRatio||1), floor=Math.min(1,top);   /* phonemem2 2026-12-13 */
  if(performance.now()<A.quietUntil) return;
  if(med>21 && pr>floor){ renderer.setPixelRatio(Math.max(floor, pr-0.25)); resize(); A.low++; A.fast=0; if(A.up) A.lockUp=true; }   // DW 2026-11-19 (jittery after being away): once it has had to step down after stepping up, it stays put (no see-saw)
  else if(med<12 && pr<capPR(top)-0.01 && !A.lockUp){ if(++A.fast>=3){ A.fast=0; A.up=true; renderer.setPixelRatio(Math.min(top, pr+0.25)); resize(); } }
  else A.fast=0;
  window.__fieldFps={med:+med.toFixed(1), pr:+renderer.getPixelRatio().toFixed(2)}; }
function derbyRep(fl,t,now){ try{ if(!window.__derbyOn||!fl||fl.rep||!fl.hr||fl.foul||!fl.bp||fl.bp.endAt==null||t<fl.bp.endAt||!/^cs/.test(PARK_ID||'')||typeof chCleared!=='function') return false;
  if(fl.noRep) return false; const nm=chCleared(fl.samples.map(q=>[q.x,q.y,q.h])); if(!nm||nm==="Helmer's Wall"){ fl.noRep=1; return false; }   /* norep_helmer 2026-12-11 */
  fl.rep=nm; const pm=camMode; camMode='follow'; window.__playLive=true;   /* the chase camera only rides along while a play is live */ fl.start=now; fl.vt=null; fl.lastT=null; fl.ii=0; trailPts=[]; try{ trail.geometry.setDrawRange(0,0); }catch(e){}
  fl.bp.endAt=Math.min(12,fl.samples.at(-1).t+1.2);
  const D=(globalThis.top&&globalThis.top.document)||document, tag=D.createElement('div'); tag.id='dbReplayTag';
  tag.style.cssText='position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:9998;font:800 28px/1.1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.08em;color:#ff4d5a;background:rgba(5,7,12,.78);padding:8px 18px;border-radius:10px;border:2px solid #ff4d5a;pointer-events:none';
  tag.textContent='REPLAY \u00b7 OVER '+nm.toUpperCase(); D.body.appendChild(tag);
  const iv=setInterval(()=>{ if(flight!==fl){ clearInterval(iv); camMode=pm; window.__playLive=false; tag.remove(); } },100);
  return true; }catch(e){ console.error('derbyRep',e); return false; } }   /* DW 2026-12-02 */
function frame(now){ if(window.__pzSkip && window.__pzSkip('f3d')){ requestAnimationFrame(frame); return; } if(window.__XLITE){ if(now-(frame.__xl||0)<29){ requestAnimationFrame(frame); return; } frame.__xl=now; }   /* xlite 2026-12-18: 30 frames a second (ball flight and fielders run on the clock, so nothing changes but smoothness) */ try{ frameBody(now); }catch(e){ console.error('FRAME '+e.message+' | '+String(e.stack).slice(0,400)); requestAnimationFrame(frame); } }   /* a slip in one frame never freezes the park */
function frameBody(now){
  adaptRes(now-last); const dt=Math.min(0.05,(now-last)/1000)*(window.__slowMo||1); last=now;
  if(DEF.on && !flight){ try{ defStep(now,dt); }catch(e){ console.error('practice',e); DEF.on=false; } }
  if(flight){
    let t; if((window.__slowMo||1)!==1){ flight.vt=flight.vt==null?(now-flight.start)/1000:flight.vt+dt; t=flight.vt; } else { t=(now-flight.start)/1000; flight.vt=null; } const S=flight.samples; let i=0; while(i<S.length-1 && S[i+1].t<t) i++;
    if(flight.impacts){ flight.ii=flight.ii||0; while(flight.ii<flight.impacts.length && flight.impacts[flight.ii].t<=t){ const im=flight.impacts[flight.ii++]; if(t-im.t<1.2) impactSound(im.kind, im.v); if(im.tree && t-im.t<1.2) try{ treeCritters(im.tree, flight, im.t); }catch(e){ console.error('critters',e); } if(im.lamp && t-im.t<1.2) try{ lampBurst(im.lamp, flight, im.t); }catch(e){ console.error('lampBurst',e); } if(im.kick) try{ ballKick(im.kick); }catch(e){} } }
    const a=S[i], b=S[Math.min(i+1,S.length-1)], u=b.t>a.t?Math.min(1,(t-a.t)/(b.t-a.t)):0;
    let x=a.x+(b.x-a.x)*u, y=a.y+(b.y-a.y)*u, h=a.h+(b.h-a.h)*u;
    if(t>S.at(-1).t){ const e=S.at(-1); x=e.x; y=e.y; h=e.h; }
    if(window.__ldTick) try{ const fl=flight; if(fl.__ld===undefined){ fl.__ld=null; if(!fl.foul && fl.la>=10){ const PLc=FIELDERS.play; let te=S.at(-1).t; for(const c of [fl.landed&&fl.landed.t, fl.wallAt&&fl.wallAt.t, fl.goneT, (PLc&&!PLc.passive&&PLc.how==='caught'&&PLc.catch)?PLc.catch.t:null]) if(c!=null && c<te) te=c;
        let j=0; while(j<S.length-1 && S[j+1].t<te) j++; const A=S[j], B=S[Math.min(j+1,S.length-1)], q=B.t>A.t?Math.min(1,Math.max(0,(te-A.t)/(B.t-A.t))):0; let de=Math.hypot(A.x+(B.x-A.x)*q, A.y+(B.y-A.y)*q);
        /* livedist2 2026-12-20 (RhiNoTheRep): a homer that hits something behind the fence (CF wall, sign, hill) bounces back toward home before it "lands". Count only out to the farthest point it reached, and stop there */
        let mi=-1, mr=de; for(let k2=0;k2<=j;k2++){ const r=Math.hypot(S[k2].x,S[k2].y); if(r>mr+0.5){ mr=r; mi=k2; } } if(mi>=0){ de=mr; te=Math.min(te,S[mi].t); }
        const fin=fl.hr?Math.round(projectedCarry(fl)):Math.round(de); fl.__ld={te, fin, k:(fl.hr&&de>1)?fin/de:1, shown:0}; } }
      if(fl.__ld){ const L=fl.__ld; if(t>=L.te) window.__ldTick({d:L.fin, done:true, hr:!!fl.hr}); else { L.shown=Math.min(L.fin, Math.max(L.shown, Math.round(Math.hypot(x,y)*L.k))); window.__ldTick({d:L.shown, done:false}); } } else window.__ldTick(null); }catch(e){}   /* livedist 2026-12-19 (DW, idea from Rhino2486): feet climb while the ball is in the air; a home run ends on its official distance */
    if(FIELDERS.play) FIELDERS.play.now=t; { const t0p=flight.lastT!=null?flight.lastT:t, n=Math.max(1,Math.min(60,Math.ceil((t-t0p)/0.05))); for(let k=1;k<=n;k++){ const tk=t0p+(t-t0p)*k/n; if(FIELDERS.play) FIELDERS.play.now=tk; stepPlay(tk, Math.max(0,(t-t0p)/n)); } } flight.lastT=t;   /* DW: fielders never fall behind (or catch up) when a frame is slow: the play is stepped in small slices */ /* play clock: runners and fielders keep real speed even if frames drop */ const pb=playBallPos(t);
    if(pb){ const PLb=FIELDERS.play; if(PLb.ballD==null) PLb.ballD=camera.position.distanceTo(W(x,y,Math.max(0.55,h))); [x,y,h]=pb; }
    { const PLb=FIELDERS.play, d=camera.position.distanceTo(W(x,y,Math.max(0.55,h))); ball.scale.setScalar(pb&&PLb&&PLb.ballD!=null ? ballVis(PLb.ballD)*0.7 : ballVis(d)); }   /* DW 2026-11-18: once fielded the ball keeps one real size (the size it had when he got it, a bit smaller), so a throw in from the outfield grows only because it comes closer, infield throws stay the same, a throw home grows a little */   /* DW: same size rule in the hand and on throws, so it shrinks/grows with distance like a real ball */   // DW: once caught the ball keeps the size it had just before
    if(ball.userData.gold!==!!window.__goldBall){ try{ const gm=!!window.__goldBall; ball.userData.gold=gm; if(!ball.userData.map0) ball.userData.map0=ball.material.map; if(gm && window.__goldOf){ const img=ball.userData.map0.image; if(!ball.userData.goldMap){ const gc=window.__goldOf(img); const tx=new THREE.CanvasTexture(gc); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=8; ball.userData.goldMap=tx; } ball.material.map=ball.userData.goldMap; } else ball.material.map=ball.userData.map0; ball.material.needsUpdate=true; }catch(e){} }
    ball.position.copy(W(x,y,Math.max(0.55*ball.scale.x,h))); { const P=ball.position,u=ball.userData; if(u.px!==undefined){ const mv=Math.hypot(P.x-u.px,P.y-u.py,P.z-u.pz); if(flight.bspin>0 && !pb && h>1 && !(flight.landed && t>=flight.landed.t) && !(flight.wallAt && t>=flight.wallAt.t) && mv>1e-4 && mv<40){ const vx=P.x-u.px, vz=P.z-u.pz, hl=Math.hypot(vx,vz); if(hl>1e-5){ const ax=new THREE.Vector3(-vz/hl,0,vx/hl), now2=performance.now(), dts=Math.min(0.05,Math.max(0,(now2-(u.pt||now2))/1000)); ball.rotateOnWorldAxis(ax,(30+20*flight.bspin)*dts); } }   /* realratio 2026-12-13: backspin = turning back about the axis across the flight (v x up) */ else if(mv<40) ball.rotateX(-Math.min(0.55,mv*0.3)); } else ball.rotation.set(0.4,0.9,0.3); u.px=P.x; u.py=P.y; u.pz=P.z; u.pt=performance.now(); } placeBallShadow(x,y,h);
    if(flight.goneT!=null && t>=flight.goneT){ ball.visible=false; ballShadow.visible=false; }   /* fen65 2026-12-18 (DW): into the crowd = gone */
    trailPush(ball.position);   // DW (smoothness): fixed buffer, no new geometry every frame
    const done = t>=S.at(-1).t;
    const PLn=FIELDERS.play, landedNow = (PLn&&!PLn.passive&&PLn.how==='caught'&&!PLn.bobble) ? t>=PLn.catch.t : ((flight.landed && t>=flight.landed.t) || (flight.wallAt && t>=flight.wallAt.t));
    if(flight.bp){ if(!resultShown && t>=flight.bp.t){ bpShow(flight); resultShown=true; } } else if((landedNow||done) && !resultShown){ showResult(flight); resultShown=true; }
    // DW (home run derby / hitting practice): back to the batter once the ball has taken one bounce (or is gone)
    const PL=FIELDERS.play, live=PL&&(!PL.passive||PL.hrLive);
    const endT = live ? (PL.finishAt!=null ? PL.finishAt : 1e9) : (flight.hop2!=null ? flight.hop2+0.5 : S.at(-1).t+1.0);
    let foulGo=false; if(flight.foul && !(PL&&PL.foulCatch&&!PL.passive&&PL.how==='caught')){ try{
        if(flight.la<10) foulGo = flight.hop2!=null ? t>=flight.hop2+0.15 : (flight.landed && t>=flight.landed.t+0.8);
        else { const v=W(x,y,Math.max(0.55,h)).project(camera); const off=Math.abs(v.x)>1.02 || Math.abs(v.y)>1.02 || v.z>1;
          if(window.__derbyOn){ if(off){ if(flight.__offAt==null) flight.__offAt=t; } else flight.__offAt=null;   /* dbfoul 2026-12-07: watch it hook */
            foulGo = (flight.__offAt!=null && t-flight.__offAt>=1.0) || (flight.landed && t>=flight.landed.t+0.6); }
          else foulGo = t>0.25 && off || (flight.landed && t>=flight.landed.t+0.3); }
        if(foulGo && PL && PL.foulLive && !PL.saidFoul){ PL.saidFoul=true; liveCall('@FOUL:'+(flight.landed&&flight.landed.fb?'field':'stands')); }   /* DW 2026-11-24: straight back to the batter */
      }catch(e){} }
    if(!(flight.critUntil && t<flight.critUntil) && !derbyRep(flight,t,now) && (foulGo || (flight.bp && flight.bp.endAt!=null && t>=flight.bp.endAt) || (t>endT+RESULT_HOLD && (live || done || flight.hop2!=null)) || t>(PL&&(PL.hrLive||(PL.offBase&&t-PL.offBase<1)||(!PL.passive&&PL.runners&&PL.runners.some(r=>!r.out&&!r.scored&&Math.abs(r.s-Math.round(r.s))*75>6)))?32:16))){ window.__playLive=false; if(PL) PL.ended=true; try{ errList(); }catch(e){} try{ if(flight && ((flight.hr && !flight.foul) || window.__derbyOn)) leaveHrBall(flight); }catch(e){} const fin=flight; const fnote=PL&&!PL.passive?(PL.note+(PL.run&&PL.run.res?tagSay(ROSTER._batter.name,PL.run,PL):'')+(PL.runners?PL.runners.filter(r=>!r.batter).map(r=>r.out?tagSay(r.name,r,PL):(r.scored||r.s>=4)?' '+r.name+' scored.':Math.round(r.s)!==r.orig?' '+r.name+' to '+['home','1st','2nd','3rd'][Math.round(r.s)]+'.':'').join(''):'')+(PL.throws&&PL.throws.length?' '+PL.throws.map(k=>k==='cut'?(PL.cutNote||'Cut off'):k.startsWith('step')?'Stepped on '+BASES[k.slice(4)][2]+' himself':PL.tossedTo===k?'Tossed to '+NAME.P+' covering '+BASES[k][2]:'Thrown to '+BASES[k][2]+', '+NAME[(PL.cover[k]||PITCHER_SPOT).pos]+' covering').join(', then ')+'.':' He held the ball.')):''; setTimeout(()=>window.FIELD3D.onDone && window.FIELD3D.onDone(Object.assign(summary(fin),(PL&&!PL.passive&&PL.how==='caught'&&!PL.bobble)?{wall:false,wallBounce:false,hop:null}:{},{bp:(fin&&fin.bp)||null, def:defResult(PL), fielding:fnote, caught:!!(PL&&!PL.passive&&PL.how==='caught'&&!PL.bobble), outAt1st:!!(PL&&PL.run&&PL.run.res==='out at 1st'), runners:runnersResult(PL), safeAt1st:!!(PL&&PL.run&&PL.run.res==='safe at 1st'), caughtBy:PL&&PL.fielder?NAME[PL.fielder.pos]:'', robbed:!!(PL&&PL.robbed), endInn:!!(PL&&!PL.passive&&!PL.practice&&PL.thirdOutT), leap:!!(PL&&PL.leap)}, (PL&&!PL.passive&&PL.foulCatch&&PL.how==='caught'&&!PL.bobble)?{foul:false, foulCatch:true}:{})),0); try{ if(window.__drillOn && PL && !PL.passive){ const B=(PL.runners||[]).find(r=>r.batter); window.__drillInfo={pos:PL.fielder&&PL.fielder.pos, kind:PL.fielder&&PL.fielder.kind, how:PL.how, dove:!!(PL.diver&&PL.diver.f===PL.fielder), diveMiss:PL.diver&&PL.diver.f!==PL.fielder?PL.diver.f.pos:'', bob:PL.bobKind||'', wild:PL.wildKind||'', e:(defResult(PL)||{}).e||[], t1B:PL.t1B, b1T:PL.b1T, res:B?(B.out?'OUT':(B.s>=1?'SAFE':'')):'', throws:(PL.throws||[]).slice(), catchT:PL.catch&&PL.catch.t}; } }catch(e){}   /* DW 2026-11-25 */
    FIELDERS.play=null; setTimeout(()=>{ if(!FIELDERS.play) resetFielders(); }, EMBED?0:1500); flight=null; ball.visible=false; ballShadow.visible=false; trailPts=[]; trailPts=[]; trail.geometry.setDrawRange(0,0); }
  } else { resultShown=false; if(window.__ldTick) try{ window.__ldTick(null); }catch(e){} }
  if(PARK.tgt) try{ tgFrame(now); }catch(e){ console.error('tgFrame',e); }
  updateFlag(now,dt);
  updateFielders(dt); updatePeople(); try{ critStep(dt); }catch(e){ console.error('critStep',e); CRIT.list.length=0; } try{ lampStep(dt); }catch(e){ console.error('lampStep',e); BURSTS.length=0; }
  if(FEED2 && !ACTIVE){ const sig=FIELDERS.list.map(f=>f.grp.visible?(f.anim+f.fi+','+f.x.toFixed(2)+','+f.y.toFixed(2)+','+f.grp.scale.x+','+f.grp.rotation.y.toFixed(3)):'-').join('|');
    if(sig!==FEED2.sig){ FEED2.sig=sig; try{ fielderSprites(); }catch(e){} } }   // DW (smoothness): only rework the fielder list when one of them actually changes
  updateCamera(dt);
  updateVideoBoard(); if(!EMBED || ACTIVE) renderBoardRight();
  if(window.__frTick && (!EMBED || ACTIVE)) try{ window.__frTick(now,dt); }catch(e){}   /* finalround 2026-12-20: flashes, phone lights, gold trail (only in a final round) */
  if(window.__hkTick && (!EMBED || ACTIVE)) try{ window.__hkTick(now); }catch(e){ console.error('hillkids',e); window.__hkTick=null; }   /* hillkids 2026-12-22: kids and a dog chase homers on the Champions hill (js/hill-kids.js) */
  if(!EMBED || ACTIVE) renderer.render(scene,camera);
  try{ slideRec(); }catch(e){}
  if(EMBED && ACTIVE) copyBoardRight();   // DW (smoothness): inside the sandbox the park only draws while a hit is on screen
  if(FEED && !ACTIVE && (FEED.n=(FEED.n+1)%3)===0){ const bg=scene.background; scene.background=null; try{ FEED.r.render(scene,FEED.cam); }catch(e){} scene.background=bg; }   // 30 fps is plenty for a flag
  requestAnimationFrame(frame);
}
// DW's camera controls: height, distance behind home, lens (auto-fit the foul poles or a set width), aim, and "keep poles straight"
function tagSay(name,r,PL){ const res=r.res||''; if(!/^tagged out/.test(res)) return ' '+name+' '+res+'.';
  let n=(window.__outs0|0); try{ if(PL.how==='caught'&&!PL.bobble) n++; const list=[]; if(PL.run&&(PL.run.out||/(^| )out/.test(PL.run.res||''))) list.push(PL.run); for(const q of PL.runners||[]) if(q.out&&!q.batter&&!list.includes(q)) list.push(q); n+=Math.max(0,list.indexOf(r))+1; }catch(e){ n++; }
  const m=/ at (\w+)$/.exec(res), W={'1st':'first','2nd':'second','3rd':'third',home:'home'}; n=Math.max(1,Math.min(3,n));
  return ' '+name+' was tagged out'+(m?' at '+(W[m[1]]||m[1]):'')+' for the '+['1st','2nd','3rd'][n-1]+' out.'; }
function autoAim(h){ return h>=60 ? -12+(h-60)*0.3 : h>=38 ? 2-(h-38)*0.636 : 2+(38-h)*0.12; }
function setCam(o){ Object.assign(CAM,o); for(const k of ['h','back','lens','aim']) CAM[k]=Number(CAM[k]);
  HOME_CAM.pos.copy(W(0,-CAM.back,CAM.h));
  HOME_CAM.look.copy(W(0,190, autoAim(CAM.h)+CAM.aim));
  camPos.copy(HOME_CAM.pos); camLook.copy(HOME_CAM.look); resize(); }
function setCamHeight(h){ setCam({h:Number(h)}); }
function levelLook(pos,look){ return new THREE.Vector3(look.x,pos.y,look.z); }
function resize(){ const w=canvas.clientWidth||window.innerWidth, h=canvas.clientHeight||window.innerHeight; { const p0=renderer.getPixelRatio(), p1=capPR(p0); if(p1<p0-0.01) renderer.setPixelRatio(p1); } renderer.setSize(w,h,false); window.__fieldBuf=renderer.domElement.width+'x'+renderer.domElement.height; camera.aspect=w/h;
  let tanH;
  if(CAM.fit){   // zoom so each foul pole sits 5 ft in from the edge of the screen
    const c=new THREE.PerspectiveCamera(); c.position.copy(HOME_CAM.pos); c.lookAt(CAM.straight?levelLook(HOME_CAM.pos,HOME_CAM.look):HOME_CAM.look); c.updateMatrixWorld();
    const inv=c.matrixWorldInverse, right=new THREE.Vector3(1,0,0).applyQuaternion(c.quaternion); tanH=0;
    for(const s of [-1,1]){ const p=FENCE_LINE/Math.SQRT2; for(const hh of [0,45]){
      const v=W(s*p,p,hh).addScaledVector(right,s*(CAM.margin!=null?CAM.margin:5.6)).applyMatrix4(inv); tanH=Math.max(tanH,Math.abs(v.x)/-v.z); } }
  } else tanH=Math.tan(CAM.lens/2*Math.PI/180);
  camera.fov=2*Math.atan(tanH/(w/h))*180/Math.PI; camera.updateProjectionMatrix(); }
{ let rzT=0; window.addEventListener('resize',()=>{ clearTimeout(rzT); rzT=setTimeout(resize,180); }); }   /* DW: a phone turning sideways fires a burst of resizes; reallocate the 3D buffers once */

/* ============ Controls ============ */
const $=id=>document.getElementById(id);
const ev=$('ev'), la=$('la'), sp=$('sp');
const spTxt=v=>v==0?'center':(v<0?`${-v}° to left`:`${v}° to right`);
function syncLabels(){ $('evV').textContent=ev.value+' mph'; $('laV').textContent=la.value+'°'; $('spV').textContent=spTxt(+sp.value); }
[ev,la,sp].forEach(el=>el.oninput=syncLabels); syncLabels();
$('btnHit').onclick=()=>hit(+ev.value,+la.value,+sp.value);
$('btnRandom').onclick=()=>{
  // a real mix of batted balls: grounders, line drives, fly balls, pop-ups
  const r=Math.random(), l = r<0.32 ? Math.round(-8+Math.random()*17) : r<0.62 ? Math.round(10+Math.random()*12) : r<0.92 ? Math.round(23+Math.random()*17) : Math.round(41+Math.random()*20);
  const e=Math.round(70+Math.random()*48), s=Math.round((Math.random()*2-1)*48);
  ev.value=e; la.value=l; sp.value=s; syncLabels(); hit(e,l,s);
};
const CAM_MODES=['fixed','home','follow'], CAM_LABEL={fixed:'fixed',home:'from home, turning',follow:'follow'};
const wMode=$('wMode'), wMph=$('wMph');
function applyWind(){ $('wV').textContent=(wMode.value==='calm'?0:wMph.value)+' mph'; wMph.disabled=(wMode.value==='random'||wMode.value==='calm'); setWind(wMode.value,wMph.value); }
wMode.onchange=applyWind; wMph.oninput=applyWind; applyWind();   /* DW 2026-11-17: no wind by default */
__every(()=>{ if(wMode.value==='random') $('wV').textContent=Math.round(WIND.mph)+' mph'; },500);
$('flagS').oninput=()=>{ $('flagV').textContent=$('flagS').value+'x'; FLAG_SPEED.v=Number($('flagS').value); };
function camUI(){ const g=id=>$(id);
  g('camV').textContent=g('camH').value+' ft'; g('camBV').textContent=g('camB').value+' ft'; g('camLV').textContent=g('camL').value+'°'; g('camAV').textContent=g('camA').value;
  g('camL').disabled=g('camFit').checked;
  setCam({h:g('camH').value, back:g('camB').value, fit:g('camFit').checked, lens:g('camL').value, aim:g('camA').value, straight:g('camS').checked}); }
for(const id of ['camH','camB','camL','camA']) $(id).oninput=camUI;
for(const id of ['camFit','camS']) $(id).onchange=camUI;
function camPreset(p){ $('camH').value=p.h; $('camB').value=p.back; $('camFit').checked=p.fit; $('camL').value=p.lens; $('camA').value=p.aim; $('camS').checked=p.straight; camUI(); }
const CAM_DEFAULT={h:50,back:74,fit:true,lens:85,aim:-25,straight:true}, CAM_WEAVER={h:65,back:45,fit:false,lens:100,aim:-85,straight:true};
$('camWeaver').onclick=()=>camPreset(CAM_WEAVER); $('camReset').onclick=()=>camPreset(CAM_DEFAULT);
window.FIELD3D.presets={weaver:CAM_WEAVER, def:CAM_DEFAULT};
function hud(show){ document.querySelector('.hud').style.display=show?'':'none'; $('btnShow').style.display=show||EMBED?'none':''; }
try{ new ResizeObserver(()=>resize()).observe(canvas); }catch(e){}
if(!window.__EMBED__) document.querySelectorAll('.uniSel').forEach(uniMenus(()=>location.reload())); else $('uniWrap').style.display='none';
if(!window.__EMBED__){ $('selPark').value=PARK_ID; $('selPark').onchange=e=>{ if((window.__OFF_FIELDS||[]).includes(e.target.value)){ e.target.value=(typeof PARK_ID!=='undefined'?PARK_ID:e.target.defaultValue); return; } try{ localStorage.setItem('sbPark',e.target.value); }catch(_){} const u=new URL(location.href); u.searchParams.set('park',e.target.value); location.href=u.href; }; } else $('selPark').parentNode.style.display='none';   /* the sandbox has its own Field menu */
$('btnFielders').onclick=()=>{ setFielders(!FIELDERS.on); $('btnFielders').textContent='Players: '+(FIELDERS.on?'on':'off'); };
$('btnHide').onclick=()=>hud(false); $('btnShow').onclick=()=>hud(true);
addEventListener('keydown',e=>{ if(e.key==='h'||e.key==='H'){ if(EMBED) return; hud(document.querySelector('.hud').style.display==='none'); } });
$('btnCam').onclick=()=>{ camMode = CAM_MODES[(CAM_MODES.indexOf(camMode)+1)%3]; $('btnCam').textContent='Camera: '+CAM_LABEL[camMode]; };

/* finalround 2026-12-20 (DW): the final round's look is added to this scene once (js/final-round.js) */
window.__F3X={EYE_HALF_W, THREE, scene, get camera(){ return camera; }, renderer, W, PARK, PARK_ID, fenceR, fenceH, get ball(){ return ball; }, get flight(){ return flight; }, get trail(){ return trail; }};
build().then(()=>{ try{ window.__frBuild&&window.__frBuild(); }catch(e){ console.error('frBuild',e); } if(window.__hkBuild) window.__hkBuild();   /* hillkids 2026-12-22 */ setCam({}); setTimeout(()=>setCam({}),300); $('loading').hidden=true; warmUp(); requestAnimationFrame(frame); if(EMBED){ embedHello(); setTimeout(embedHello,1000); setTimeout(embedHello,3000); } }).catch(e=>{ try{ parent.postMessage({f3d:'err', msg:'build: '+(e&&e.message||e)},'*'); }catch(_){} });
function embedHello(){ try{ parent.postMessage({f3d:'ready'},'*'); }catch(e){} }
/* Embedded in the pitching sandbox: talk to it with postMessage, which still works when the page host sandboxes both frames
   (direct window access does not, so the hit view never showed up on the published page). */
if(EMBED){
  addEventListener('message', e=>{ const d=e.data; if(d && d.f3d==='stillReq'){ renderStill(d.o); return; }
    if(!d || d.f3d!=='call' || typeof FIELD3D[d.m]!=='function') return;
    if(d.m==='hit') FIELD3D.onDone = res=>{ try{ parent.postMessage({f3d:'done', res:JSON.parse(JSON.stringify(res))},'*'); }catch(err){} };
    try{ FIELD3D[d.m](...(d.a||[])); }catch(err){} });
  // a still of the park from any camera (the sandbox's plate view when you move it); camera given as basis vectors in park feet
  function renderStill(o){ try{
    const m=new THREE.Matrix4().makeBasis(new THREE.Vector3(...o.xa),new THREE.Vector3(...o.ya),new THREE.Vector3(...o.za));
    window.__fixedCam={pos:o.pos, quat:new THREE.Quaternion().setFromRotationMatrix(m).toArray(), fov:o.fov, aspect:o.w/o.h, near:0.5};
    const fv=flag&&flag.mesh.visible; if(flag && (FEED||o.bg)) flag.mesh.visible=false; const fon=FIELDERS.on; if(FEED2||o.bg) FIELDERS.list.forEach(f=>{ if(f.grp) f.grp.visible=false; if(f.sh) f.sh.visible=false; }); for(const k in PPL) if(PPL[k]&&PPL[k].grp) PPL[k].grp.visible=false;   /* tsmash 2026-12-19: a still asked for after a play no longer trips on a fielder without a shadow */   // the live flag is drawn on top separately
    const pr=renderer.getPixelRatio(); renderer.setPixelRatio(1); renderer.setSize(o.w,o.h,false); updateCamera(0); if(window.__hkStill) try{ window.__hkStill(); }catch(e){} renderer.render(scene,camera);
    const url=renderer.domElement.toDataURL('image/jpeg',0.9);
    let board=null; try{ const L=window.__LB; if(L){ let mesh=null; scene.traverse(q=>{ if(q.material && q.material.map===L.tex) mesh=q; });
      if(mesh){ mesh.updateMatrixWorld(true); const pj=([x,y])=>{ const v=lbWorld(x,y,L.P); mesh.localToWorld(v); v.project(camera); return [(v.x+1)/2*o.w,(1-v.y)/2*o.h]; }; board=L.P.board.map(pj); if(L.P.vb) board.vb=L.P.vb.map(pj); } } }catch(e){ board=null; }
    try{ if(!board && window.__CHB){ const pv=v=>{ const w=v.clone(); w.project(camera); return [(w.x+1)/2*o.w,(1-w.y)/2*o.h]; }; board=window.__CHB.led.map(pv); board.vb=window.__CHB.vb.map(pv); } }catch(e){}
    try{ if(!board && (PARK.swe||PARK.mai||PARK.lv) && (PARK.lv?LV.brd:(PARK.mai?MAI:SWE).board) && (PARK.lv?LV.brd:(PARK.mai?MAI:SWE).board).face){ const m=(PARK.lv?LV.brd:(PARK.mai?MAI:SWE).board).face, P=m.geometry.parameters; m.updateMatrixWorld(true); const pj=(u,v)=>{ const w=m.localToWorld(new THREE.Vector3((u-0.5)*P.width,(0.5-v)*P.height,0)); w.project(camera); return [(w.x+1)/2*o.w,(1-w.y)/2*o.h]; }; board=[pj(0,0),pj(1,0),pj(1,1),pj(0,1)]; } }catch(e){}   /* sweovl 2026-12-20: Softball World's whole board, so the batter screen draws it live over the still */
    let bfl=null; try{ if(PARK.swe && board){ bfl=[]; for(let a=-46;a<=46;a+=1){ const [x,y]=f65P(a,SWE.R(a)), w=W(x,y,fenceH(a)); w.project(camera); if(w.z<1) bfl.push([(w.x+1)/2*o.w,(1-w.y)/2*o.h]); } if(bfl.length<2) bfl=null; } }catch(e){ bfl=null; }   /* swefence 2026-12-21 (DW "the scoreboard looks like it's in front of the home run fence"): the fence top line in the still, so the live board is drawn only above it */
    let fodq=null; try{ if((PARK.fod||PARK.cin||PARK.pif) && FOD.cv && FOD.cv.face){ const m=FOD.cv.face, P=m.geometry.parameters; m.updateMatrixWorld(true); const pj=(u,v)=>{ const w=m.localToWorld(new THREE.Vector3((u-0.5)*P.width,(0.5-v)*P.height,0)); w.project(camera); return [(w.x+1)/2*o.w,(1-w.y)/2*o.h]; }; fodq=[pj(0,0),pj(1,0),pj(1,1),pj(0,1)]; } }catch(e){}   /* fodovl 2026-12-21 (DW "make the scoreboard in right center actually work"): where the Dreams scoreboard sits in the still, so the batter screen draws it live */
    let frP=null; try{ if(window.__frProj) frP=window.__frProj(camera,o.w,o.h); }catch(e){}   /* finalround: where the stands' lights sit in this picture */
    window.__fixedCam=null; renderer.setPixelRatio(pr); camera.near=2; resize(); updateCamera(0);
    if(flag) flag.mesh.visible=fv!==false; FIELDERS.list.forEach(f=>{ if(f.grp) f.grp.visible=fon; if(f.sh) f.sh.visible=fon; });
    let zq=null; try{ if(CH.Z.length) zq={w:o.w,h:o.h,q:chZquads(camera,o.w,o.h)}; }catch(e){}
    parent.postMessage({f3d:'still', id:o.id, url, board, vb:board&&board.vb||null, zq, fr:frP, fodq, bfl},'*'); }catch(err){ window.__fixedCam=null; if(flag) flag.mesh.visible=true; } }
  __every(()=>{ if(ACTIVE) return; try{ parent.postMessage({f3d:'wind', mph:WIND.mph, dir:WIND.dir},'*'); }catch(e){} },500);   // quiet during a flight
}

 })(doc, window); }catch(e){ window.postMessage({f3d:'err', msg:'start: '+(e&&e.message||e)},'*'); }
};

