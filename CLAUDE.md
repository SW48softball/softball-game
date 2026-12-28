# DW's Slowpitch 27: how the game files are laid out

Since v519 (cleanup, 2026-12-14) the game is no longer one 17 MB page. Every part still runs in the same order as before.

- `index.html`: the page itself (HTML, CSS, small start-up scripts). It loads the files below with `<script src="...?h=HASH">` tags in the old order.
- `js/*.js`: the game code, one file per area (batter-screen, field3d, home-screen, derby-tools, salary-cap, ...). Each old inline script is marked `/* ==== v518 script N: ... ==== */` and wrapped in `try{}catch` so one failing patch never stops the next. Scripts that create global names (top-level const/let/function) are not wrapped.
- `lib/`: three.js r160 and GLTFLoader, unchanged.
- `media/*.js`: the pictures and sounds that used to be embedded. They set `window.__MEDIA[key]`; the code uses `__MEDIA["key"]` where the data: text used to be.
- Board photos: edit `players/photos.js` as before; ship.py splits it into `players/photos/<name>.js`, loaded only for hitters who bat (v522). Generic batters live in `media/generic-batters.js` and are not loaded in the derby.
- `players/`, `parks/`, `sounds/`, `balls/`, `logos/`: as before. Player files load with `window.__AV(path)` = content hash, so a new game version re-downloads only pictures that changed. Park files (`parks/`) load the same way since 2026-12-25 (before that a changed field picture stayed old in browsers).
- `lobby/`: the online lobby (its own thread owns it).
- Pure Swing (Hit Now, moderators): rules in `js/pure-swing.js`, the user's own hitter is drawn by `js/pure-hitter.js` from `players/pure/`, the builder screen is `lobby/myhitter.js`. If you change `js/pure-hitter.js` or `players/pure/`, also raise `V` in `lobby/myhitter.js` and its `?v=` in `lobby/index.html`.
- The new swing (live since 2026-12-23): `js/new-swing.js`. On phones and iPads its 7, 8 and 9 buttons are placed, moved, sized and locked by `js/move-keys.js`.
- The phone hitting screen (2026-12-28, new swing only): `js/phone-clean.js`. Held tall the batter screen is 1.5 times bigger with its sides cut and the ms result stands under it; Ball flight, Distance, Move 7 8 9 and the My swings switch show only while paused. A new button in the top bar needs a line there, or it is on screen while hitting.
- Saved spots of movable boxes on phones and iPads (2026-12-28): tall and sideways each keep their own. Read and write a spot through `window.__spotK ? __spotK(key) : key` (`js/phone-ui.js`), never the bare key. There `innerWidth` / `innerHeight` always give the unzoomed size (an iPhone's own numbers shrink while the page is zoomed).
- Names shown for the two Kyle Pearsons: Resmondo's is "Kyle Pearson 23", WestPoint's is "Kyle Pearson OG" (DW 2026-12-25). The saved names stay `Kyle Pearson` and `Kyle Pearson (FL)` (stats, pictures, clips, events). The game changes them as they are drawn (`js/hitter-names.js`); in the lobby use `dn(name)` wherever a hitter's name is shown.
- Every swing with its exact ms ("See every swing" in the MY SWINGS box, and the Your Swings button in the lobby: last Daily Challenge, derby and Hit Now): `js/swing-list.js`, used by the game and the lobby. If you change it, also raise its `?v=` in `lobby/index.html`.
- Hover tips on the batter/pitcher screen (computers, after 1 second): `js/hover-tips.js`. A new button or box there needs a line in its `TIPS` list, or a `title` on the element. Phones and iPads get the same tips as a page in the game's Menu, `js/phone-tips.js` (starts with how to hit): change both.
- A player who loses but still has games (double elimination, drop down, compass, round robin): `cpStill` / `cpLeft` in `lobby/compass.js` pick Brodie's line (`sounds/announcer/lobby/lg_still_*.mp3`, texts in `BR_STILL` in `lobby/lobby.js`) and the gold box on the event page. If you change `compass.js`, raise its `?v=` in `lobby/lobby.js` and `lobby/phoneturn.js`.
- Brodie says the bracket type once to each player before the start (`typeSay`, texts in `BR_TYPE` in `lobby/lobby.js`, clips `sounds/announcer/lobby/lg_type_*.mp3`). A new bracket type needs its own line and clip.
- Database downloads cost DW money ($1 per GB; DW 2026-12-26: never load all events for anyone). NEVER read whole lists (`results`, `events`, `users`, `usernames`, `daily/<day>`, `daily`) in the lobby, game or website: use a limited query, or the ready-made files on our own server: `lobby/leaders-past.json`, `nightly-past.json`, `daily-past.json` (sums in `lobby/leaders.js`, made by `node tools/leaders_past.mjs`) and `site/data/snapshot.json` (`python3 -I site/tools/snapshot.py`). A daily run refreshes them. If you change `lobby/leaders.js`, raise its `?v=` in `lobby/lobby.js`.
- Leaderboards need 10 events (DW 2026-12-28; `EV_MIN` in `lobby/lobby.js`): wins, Win % (Unofficial 20), home runs, rating and the two ratings-leader crowns. Longest home run lists have no minimum; Average distance needs 100 home runs. `site/tools/snapshot.py` uses the same 10 for the website's ratings.
- Event page sections in the lobby (open/close bars, what starts open on phones and computers, remembered in `sbEvSec`): `lobby/sections.js`. A new part of the event page goes in its `SEC` list. If you change it, raise its `?v=` in `lobby/lobby.js`.
- Database downloads cost money (2026-12-27): in the lobby `lobbyPeople` holds only me and the people in the event I'm in. The whole online list is read only while someone has it open (`PR` in `lobby/lobby.js`): use `prKnown(uid)` before treating a missing row as gone, `prAll()` / `prGet(uids)` for one look, `EVHB` for empty events. Never put a `get()` on a repeating timer without remembering the answer (`myIn()`), and never read all of `presence`, `events` or `results` on a timer.
- Daily Challenge (2026-12-28): no clock on any device, and a shot that was cut off or closed can be finished the same day on the same device (`dcOpen` / `dcGo` in `lobby/lobby.js`; the count comes from `sbTurnG`, so leaving never gives a pitch back). Only the last pitch writes `done: true`: the database refuses every write after that.
- Bat company drop-down over the hitter lists (make an event, Hit Now derby): `BAT_CO` in `lobby/bats.js`. Every new hitter, or a hitter who gets another company's bat, goes in that list; then raise `bats.js?v=` (both imports) in `lobby/lobby.js`.
- Update messages (DW 2026-12-27): only on the main lobby page (`updShow` in `lobby/lobby.js`). Never in an event, on a loading screen or in the game: every turn already downloads the newest game.
- `card.html`: the small page behind a hitter's player card in the lobby (`openCard` in `lobby/lobby.js`; 2026-12-26, before that it loaded the whole game). Made by `tools/card_page.py`, which `ship.py` runs: never edit it by hand, and commit it (and `players/card/`) with your change. If the card starts using another `js/` file, add that file to `KEEP` there.
- `lobby/plate/<park>.webp`: the picture behind the hitter in Build / Change My Hitter (home plate at the picked field). A new or changed field needs one: `tools/plate_shots.cjs`.

## Changing the game

1. Edit the right file in `js/` (find code with `grep -n "text" js/*.js index.html`). Old patch scripts that took `index.html` as their path can use `tools/patchlib.py` (`Game('.')`, `rep(old,new)`, `save()`): it finds the anchor in whichever file has it.
2. Run `python3 tools/ship.py NNN` (new version number). It bumps every `v=NNN` marker and refreshes every `?h=` hash and the `window.__ASSET_H` player list. **Never push without it**: a file whose hash isn't refreshed stays cached in players' browsers.
3. `python3 tools/ship.py --check` must say "hashes OK" before you push.
4. If you add a new `js/` file, add its `<script src="js/name.js"></script>` tag to index.html in the right place; ship.py adds the hash.

## Rules

- The version check reads only the first 16 KB of index.html: keep the bootlog script (`'v=NNN'.slice(2)`) near the top.
- Repeating UI timers use `__every(fn, ms)` (one shared 50 ms ticker). Use plain `setInterval` only for timing under 100 ms or a timer you clear later.
- While paused, the batter screen and the 3D park redraw 4 times a second (`window.__pzSkip`).
- The field view camera is locked (v407). Never change it.
- The announcer is Brodie for every word; the computer voice says only usernames (DW 2026-12-23). A new or reworded announcer line, hitter, nickname, team or obstacle needs a clip in `sounds/announcer/brodie/` and its key in `js/brphrases.js` (or `js/announcer-volume.js`). In the game, words with no clip are skipped and listed in `window.__brMiss`; check a line with `__BR.split("text")`.
- Phones, iPads and Extra Light load `phone/media/*.js` INSTEAD of `media/*.js` (2026-12-25, `__med()` in index.html); `tools/phone_assets.py` makes those copies and leaves out pictures they don't need. The flat fielder pictures are in `phone/media/field3d-flat.js`, loaded only when the 3D players can't be.
