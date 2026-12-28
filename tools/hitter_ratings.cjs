/* node tools/hitter_ratings.cjs
   DW 2026-12-28: "next to each hitter ... give each a rating 1 to 10 with 10 being the top", then "change the rating to just be their power not the home run percentage formula".
   Reads every hitter's Power (the 30 levels, Elite+ on down) from the game and writes HR_10 in lobby/bats.js: two levels to a number, so Elite+ and Elite = 10, Elite- and Major+ = 9, and so on down to 6; everyone else is a 5 (DW: "make it 10,9,8,7,6 and then everyone else a 5").
   Run it when a hitter is added or his Power changes, then raise bats.js?v= (twice) in lobby/lobby.js. ship.py lists hitters without a rating. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'); const ROOT = path.join(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/wrap.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end('<iframe style="width:460px;height:300px" src="/index.html?home=0&mp=1&dbn=40&evname=Derby"></iframe>'); }
  const f = path.join(ROOT, u); fs.readFile(f, (e, b) => { if (e || !f.startsWith(ROOT)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
(async () => { setTimeout(() => { console.log('gave up'); process.exit(1); }, 90000).unref(); await new Promise(r => srv.listen(0, '127.0.0.1', r)); const U = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), c = await b.newContext({ viewport: { width: 480, height: 320 } });
  await c.addInitScript(() => { for (const [k, v] of Object.entries({ sbLite: '2', sbLiteChk: 'undo', sbGameType: 'derby', sbDerbyPlayers: '["Kyle Pearson"]', sbPark: 'cs3' })) localStorage.setItem(k, v); });
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); const p = await c.newPage(); await p.goto(U + '/wrap.html'); let f; for (let i = 0; i < 40 && !f; i++) { await p.waitForTimeout(250); f = p.frames().find(x => /index\.html/.test(x.url())); }
  await f.waitForFunction(() => window.__DB && __DB.st && F3D.ready, null, { timeout: 60000 });
  const [L, all] = await f.evaluate(() => { window.requestAnimationFrame = () => 0; window.__paused = true; const o = [], N = [...new Set([...TEAMS.flatMap(t => [...(t.lineup0 || []), ...t.lineup]), ...(window.__GUESTS || [])].map(x => x.name))];
    for (const n of N) { __dbTurn({ names: [n], n: 12 }); const B = curBatter(); if (B.name === n && B.power != null) o.push([n, B.power, TIERS[tierOf(B.power)], Math.max(5, 10 - (tierOf(B.power) >> 1))]); } return [o, N.length]; });
  await b.close(); if (L.length < all) throw new Error('only ' + L.length + ' of ' + all + ' hitters read'); L.sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
  const P = path.join(ROOT, 'lobby/bats.js'), was = fs.readFileSync(P, 'utf8').replace(/\n\/\* hitter ratings[\s\S]*$/, '\n').replace(/\n*$/, '\n');
  fs.writeFileSync(P, was + '/* hitter ratings 2026-12-28 (DW): Power, 10 is the top, 5 is the lowest. Made by tools/hitter_ratings.cjs, never by hand */\nexport const HR_10 = ' + JSON.stringify(Object.fromEntries(L.map(x => [x[0], x[3]]))) + ';\n');
  if (process.env.RAW) fs.writeFileSync(process.env.RAW, JSON.stringify(L)); for (let k = 10; k > 4; k--) { const a = L.filter(x => x[3] === k); console.log(k, '(' + a.length + ')', a.map(x => x[0]).join(', ')); } process.exit(0); })().catch(e => { console.log('FAILED', e.message.slice(0, 300)); process.exit(1); });
