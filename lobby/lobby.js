/* DW's Slowpitch 27 - Home Run Derby lobby (multiplayer).
   Shared state lives in a Firebase Realtime Database (rules: firebase-rules.json).
   Each player hits his own round in the game (../index.html) inside an iframe on his own computer;
   this page reads the derby's own saved state (localStorage sbDerbyState, same origin) and posts the
   score live. The host (whoever created the event) picks hitters, starts rounds and makes the cuts. */
import { initializeApp } from './fb/firebase-app.js';
import { signInAnonymously, onAuthStateChanged, connectAuthEmulator, EmailAuthProvider, linkWithCredential, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from './fb/firebase-auth.js';
import { openAuth } from './signin.js?v=1';
import { getDatabase, ref, set, update, remove, push, get, onValue, off, onDisconnect, serverTimestamp,
         connectDatabaseEmulator, query, orderByChild, limitToLast, onChildAdded, onChildRemoved, increment, runTransaction, startAt, equalTo, endAt, endBefore, limitToFirst, orderByKey } from './fb/firebase-database.js?v=2';
import { FIREBASE_CONFIG, SHEET_URL } from './config.js?v=119';
var macCountFail = {}; var SITE = null; var NOCREATE = {}; var PROMO = null, promoEdit = false;   /* sitestats: siteConfig/stats {hr, done, reg} */
import * as CP from './compass.js?v=13';
import * as FL from './flow.js?v=2';   /* flow 2026-12-28 (DW): in a bracket every game starts as soon as both its hitters are ready. How it works: the top of flow.js */
import { TB_SWINGS, TB_MAX, BIG_SW, tbSw, tbLast, bigDE, farPair, farWin } from './flow.js?v=2';
import { OPTS } from './options.js?v=713';
import { addResult, boxes } from './leaders.js?v=3';
import { ELO0, isNine, NINE_K, eloPairs, eloChanges, eloNow, eloSoFar, winFloor, noDuel } from './elo.js?v=5';
import { clinched, noShow } from './clinch.js?v=2';
import { secInit, secSync, secSpot, secUsers } from './sections.js?v=4';
import { typeTips as etTips } from './evtypes.js?v=1';
import { favInit, favMine, favOf, favPick } from './favs.js?v=2';   /* My Top 10 */
import { frInit, frHas, frToggle, frBtn, paintBtns as frPaint, draw as frDraw } from './friends.js?v=1';   /* Friends: who of them is online */
import { ptsInit, ptsOpen } from './points.js?v=2';   /* How rating points work: the page, and the tip with its link on every rating (data-rt) */
import { rosInit } from './roster.js?v=4';   /* See the Hitters */
import { bpInit, bpStart, bpClose, bpOpen } from './waitbp.js?v=2';   /* batting practice while waiting in an event */
import { BATS, HR_RANK } from './bats.js?v=63';
import * as BATM from './bats.js?v=63';   /* BAT_CO is read through this, so an old cached bats.js only hides the drop-down instead of stopping the lobby */
/* hitternames 2026-12-25 (DW): what players SEE for the two Kyle Pearsons: Resmondo's = "Kyle Pearson 23", WestPoint's = "Kyle Pearson OG". The saved name (events, stats, pictures,
   Brodie's clips, the game) stays "Kyle Pearson" / "Kyle Pearson (FL)", so use dn(name) wherever a hitter's name is shown and never where it is saved, compared or spoken.
   The game page does the same in js/hitter-names.js. The space is a no-break one. */
const SHOW_AS = { 'Kyle Pearson': 'Kyle Pearson\u00a023', 'Kyle Pearson (FL)': 'Kyle Pearson\u00a0OG', 'Shane Carder': 'Shane \u201cShortstop\u201d Carder' /* DW 2026-12-29 */ }, dn = n => SHOW_AS[n] || n;
const dnC = t => String(t || '').replace(/\((Kyle Pearson(?: \(FL\))?|Shane Carder)\)$/, (_, n) => '(' + dn(n) + ')');   /* "user (hitter)" saved by events from before the new names */
/* DW 2026-12-20: R or L after each hitter's name in the hitter lists */
const bh = n => BATS[n] ? ' <span class="bh" title="Bats ' + (BATS[n] === 'L' ? 'left' : 'right') + '">' + BATS[n] + '</span>' : '';
const bhT = n => BATS[n] ? ' (' + BATS[n] + ')' : '';

/* ---------- hitters the game knows (TEAMS lineups, v317) ---------- */
/* DW 2026-12-12: only pitchers on Major teams, never Andrew Vitcak (permission). DW 2026-12-23: Andy Purcell gave permission; Mucciarelli and Purcell added. DW 2026-12-25: 14 more, not only Major teams; Austyn Dawe back in, re-cut with his whole throw */
const PITCH_OK = new Set(['Andy Purcell', 'Austyn Dawe', 'Brad Reckart', 'Brian Therkildsen', 'Corey Miller', 'Daniel Kirkwood', 'David Bare', 'Faron Fry', 'Gavin Lambright', 'Ian Heizer', 'Jacob Zachmann', 'Jeremy Fry', 'Jerry Williams', 'Josh Miron', 'Justin Mucciarelli', 'Kyle Center', 'Kyle Harmon', 'Kyle Johnson', 'Mason Farmer', 'Mateo Pacheco', 'Mitch Carriger', 'Ryan McClanahan', 'Shawn Jones', 'Spenser Washington', 'Travis Clark']);
const PNM = n => n === 'Cory Miller' ? 'Corey Miller' : (n || '');   /* corey 2026-12-26 (DW): the old spelling saved in events and settings before Lobby 571 */
OPTS.pitchers = (OPTS.pitchers || []).filter(n => PITCH_OK.has(n));
const NO_PLAYER = new Set(['Andy Purcell', 'Justin Mucciarelli', 'Andrew Vitcak']);   /* Purcell and Mucciarelli pitch only (DW 2026-12-23) */
OPTS.teams = (OPTS.teams || []).map(([t, ns]) => [t, ns.filter(n => !NO_PLAYER.has(n))]).filter(([, ns]) => ns.length);
const TEAMS = OPTS.teams;
/* DW 2026-12-17: Creator Team hitters only in practice events and Hit Now (greyed out elsewhere); DW 2026-12-26: Others too; DW 2026-12-29: 16 Inch Players too */
const PRAC_TEAMS = ['Creator Team', 'Others', '16 Inch Players'], PRAC_ONLY = new Set((OPTS.teams || []).filter(([t]) => PRAC_TEAMS.includes(t)).flatMap(([, ns]) => ns).filter(n => !(OPTS.teams || []).some(([t, ns]) => !PRAC_TEAMS.includes(t) && ns.includes(n))));
/* DW 2026-12-25: Drew Henderson is on Bay Area AND the Creator Team, so he has two boxes: ticking one ticks the other, and he counts once. On a real team = allowed in every event. */
document.addEventListener('change', e => { const x = e.target; if (!x.matches || !x.matches('.cH, .prH')) return; const c = x.classList.contains('cH') ? '.cH' : '.prH'; document.querySelectorAll(c).forEach(o => { if (o !== x && o.value === x.value) o.checked = x.checked; }); }, true);
const twinSync = bx => bx.forEach(x => x.dispatchEvent(new Event('change')));   /* after "all / none" */
/* DW 2026-12-27: Mark Carucci is Juno's sponsor, not one of its players: a team's "all" leaves him as he is (tick him by hand), "none" clears him too */
const NOT_IN_TEAM_ALL = new Set(['Mark Carucci']);
const teamAllNone = a => { const bx = [...a.closest('.t').querySelectorAll('input')], team = bx.filter(x => !NOT_IN_TEAM_ALL.has(x.value)), on = !team.every(x => x.checked); (on ? team : bx).forEach(x => { if (!x.disabled) x.checked = on; }); twinSync(bx); };
/* formats 2026-12-20 (DW): Class divisions. Each hitter's class from column D of '2026 A+ Players'; a hitter not listed here is Major. Add new AA / A hitters here. */
const CLS_OF = { 'Drew Irvine': 'AA', 'Misael Tavarez': 'AA', 'Cole Campbell': 'AA', 'Cody Anthony': 'AA', 'Sarah Davis': 'AA', 'Drew Henderson': 'AA', 'Chris Seise': 'AA', 'Jason Martel': 'AA', 'Josh Cardwell': 'AA', 'David Chabut': 'AA', 'Jason Magnum': 'AA', 'Josh Fyffe': 'AA', 'Scott Hartling': 'AA', 'Dagmar Pena': 'AA', 'Greg Popatak': 'AA', 'Adrian Ramos': 'AA', 'Jordan Robinson': 'AA', 'Casey Scoggins': 'AA', 'Cody Herring': 'AA', 'Jake Inness': 'AA', 'Justin Ogletree': 'AA', 'Zach Carter': 'A', 'Nick Day': 'A', 'Chris Greinert': 'A', 'Jarod Kashner': 'A', 'Tyler Lindsay': 'A', 'William Marable': 'A', 'Anthony Ottrando': 'A', 'Jacob Zachmann': 'A', 'Tanai Alston': 'A', 'Edmund Cheatham': 'A', 'Kyle Weseloh': 'A', 'Gary Levesque': 'A', 'Mossy Mueller': 'A', 'Adam Kaminski': 'A', 'Chase Churchill': 'A', 'Francis Fisk': 'A', 'Isaiah Worlow': 'A', 'Kyle Slicker': 'A', 'Nathan McGray': 'AA', 'Joe Boland': 'AA', 'Daniel Kirkwood': 'AA', 'Carlin Yoder': 'AA', 'Steven Hendrickson': 'AA', 'Kyle Pearson (FL)': 'AA', 'Ryan Ramirez': 'AA', 'Tyler Cowles': 'AA', 'Joseph Kampfer': 'AA', 'Kyle Miller': 'AA', 'Terry Lambright': 'AA', 'Canaan Baum': 'AA', 'Jake Hathaway': 'A', 'Orlando Castillo': 'AA', 'Zachary Sterry': 'AA', 'Orlando Olivera': 'AA', 'Adam Ussery': 'AA', 'David Yoder': 'AA', 'Nick Thompson': 'B', 'Wilkyns Jimenez': 'B', 'Jaquez Williams': 'A', 'Alix Garcia': 'B', 'Salvador Rivas Jr': 'A', 'Michael Kelbaugh': 'B', 'Chris Benigno': 'B', 'Joe Acevedo': 'B', 'Mike Philp': 'B', 'Ty Smith': 'B', 'Justin Waldher': 'B', 'El Fisher': 'B', 'Luke Jess': 'B', 'Nathan Jess': 'B', 'Matt Miller': 'B', 'Zac Perkins': 'B', 'Raymond Stoltzfus': 'B', 'Jaquavius Cureton': 'A', 'Dalton Allen': 'A', 'Corey Armstrong': 'A', 'Jordan Blanchette': 'A', 'Garrett Brown': 'A', 'Brandon LeBlanc': 'A', 'Emilio Lovato': 'A', 'Chad Pearson': 'A', 'Gavin Tanner': 'A', 'Tyler Zinn': 'A', 'Juan Castaneda': 'B', 'Ryan Dettman': 'B', 'Kolby Force': 'B', 'Daunte Freeman': 'B', 'Michael Gibson': 'B', 'Alexander Ginestra': 'B', 'Kyle Harmon': 'B', 'Dylan Husted': 'B', 'Joe Lewis': 'B', 'Ryan Murphy': 'B', 'Lukas Owens': 'B', 'Martin Soares Jr': 'B', 'Bryan Torres': 'B', 'Angel Ortega': 'A', 'Nick Horsley': 'B', 'Jayden Darnell': 'B', 'Brendan Vasquez': 'B', 'Luke Hendrixson': 'B', 'Caleb Horton': 'B', 'Jimmy Pannell': 'B', 'Ryan Taylor': 'B', 'Garrett Grisham': 'B', 'Rian Cellers': 'B', 'Tim Bowser': 'B', 'Colton Patterson': 'B', 'Blake Madewell': 'B', 'Eric Soto': 'B', 'Spencer Davis': 'A', 'Jordan Jarrell': 'A', 'Wyatte Velasco': 'A', 'Taylor Albrecht': 'A', 'Eric Mattos': 'A', 'Isaiah Mack': 'A', 'Isaac Gonzalez': 'A', 'Mateo Pacheco': 'A', 'Corey Miller': 'A', 'Ben Dunn': 'A', 'Greg Downing': 'A', 'Mike Echeverria': 'A', 'Vincent Granados': 'A', 'Jarvis Riggins': 'A', 'Eric Keller': 'A', 'Aaron Jackson': 'A', 'John-Michael Mathews': 'A', 'Rob Banks': 'A', 'Chris Scott': 'A', 'Will Fisher': 'A', 'Deklen Greene': 'AA', 'OJ McFarland': 'B', 'Shane Carder': 'B', 'Uncle Jimmie': 'B', 'Donnie': 'B', 'Robbie Fow': 'AA', 'Demario Boyd': 'A', 'Wade Beasley': 'A', 'Neil Smith': 'AA', 'Josh Vance': 'AA', 'CJ Shepherd': 'AA', 'Justin Lutheran': 'AA', 'Argen Dodds': 'AA', 'Matt Mosel': 'AA', 'Shane Stratton': 'AA', 'Blake Haag': 'AA', 'Cody Roton': 'AA', 'Billy Wright': 'AA', 'Gavin Lambright': 'AA', 'Daryl Yoder': 'AA', 'Matthew Chromy': 'AA', 'Lonnie Cheatwood': 'A', 'Sage Delaunay': 'A', 'Joe Dowlen': 'A', 'Steven Smith': 'A', 'Mike Snyder': 'A', 'Randal Adams': 'A', 'Dante Broome': 'A', 'Billy Malovrh': 'A', 'Charlie Cano': 'A', 'Zachary Goleniak': 'A', 'Donald Hollingsworth': 'A', 'Steven Paramore': 'A', 'Travis Tucker': 'A', 'Jesse Francis': 'A', 'Josh Moore': 'A', 'Wendell Rieves': 'A', 'Cabot Van Til': 'A', 'Donta Frazier': 'A', 'Detorren Means': 'A', 'Roderick Armour': 'A', 'Ira Brown': 'A', 'Bryan Dunson': 'A', 'Matthew Brady': 'AA', 'Kade Christensen': 'AA', 'Drew Hall': 'AA', 'Jagger Harjo': 'AA', 'Danny Higa': 'AA', 'Kyle Johnson': 'AA', 'Blake Lively': 'AA', 'Daontre Porter': 'AA', 'Richard Rollice': 'AA', 'Joel Sanchez': 'AA', 'Zack Smith': 'AA', 'John Schlabach': 'AA', 'David Schwartz': 'AA', 'Brock Frentzel': 'AA', 'Shawn Jones': 'AA', 'Ryan McClanahan': 'AA', 'Logan Rogers': 'AA', 'Nicholas Follo': 'A', 'Trevor MacDonald': 'A', 'Kevin Miller': 'A', 'Sean Ulmer': 'A', 'Brady Bate': 'A', 'John Franklin': 'A', 'Adam Harrington': 'A', 'Brent McClure': 'A', 'Brandon Newton': 'A', 'Nick Canfield': 'A', 'Ryan Shawn Huseman': 'A', 'Danny Larson': 'A', 'Billy Maggard': 'A', 'Brandon Traylor': 'A', 'Spenser Washington': 'A', 'Mike Williams': 'A', 'David Johnson': 'AA', 'Marcus Yoder': 'AA', 'Nic Perkins': 'AA', 'Mitch Carriger': 'AA', 'Jordan Spaulding': 'AA', 'Jeff Roxby': 'AA', 'Stephen Edwards': 'AA', 'Ian Heizer': 'AA', 'Josh Kirsten': 'AA' };
const clsOf = n => CLS_OF[n] || 'Major';
function clsSync() { const c = ($('cCls') || {}).value || ''; let n = 0; document.querySelectorAll('.cH').forEach(x => { const l = x.closest('label'), bad = !!c && clsOf(x.value) !== c;
    if (bad) { x.checked = false; x.disabled = true; } else if (x.dataset.cls === '1') x.disabled = PRAC_ONLY.has(x.value) && ($('cLg') || {}).value !== 'practice';
    x.dataset.cls = bad ? '1' : ''; if (l && bad) { l.style.opacity = '0.25'; l.title = 'Not a ' + c + ' hitter'; } else if (l && l.title.startsWith('Not a ')) { l.style.opacity = ''; l.title = ''; }
    if (!x.disabled) n++; });
  const el = $('cClsN'); if (el) el.textContent = c ? n + ' ' + c + ' hitter' + (n === 1 ? '' : 's') + ' can be picked' : ''; }
function poSync() { const pr = ($('cLg') || {}).value === 'practice'; document.querySelectorAll('.cH').forEach(x => { if (!PRAC_ONLY.has(x.value)) return; x.disabled = !pr; if (!pr) x.checked = false; const l = x.closest('label'); if (l) { l.style.opacity = pr ? '' : '0.4'; l.title = pr ? '' : 'Practice events and Hit Now only'; } }); try { clsSync(); } catch (e) { } }   /* the game's derby hitter groups, same order and headings */

/* ---------- small helpers ---------- */
const Q = new URLSearchParams(location.search);
const NO_WATCH = !Q.get('allowwatch');   /* DW 2026-12-13: "Lets get rid of all watching. It seems to just cause problems." No live picture, replays or watch buttons (?allowwatch=1 brings them back for tests) */
const SIM = Q.get('sim') === '1';            /* tests: fake rounds instead of loading the game */
const $ = id => document.getElementById(id);
/* DW 2026-12-23: a pop-up opened from another pop-up (Leaders > a name > event history) always goes in front of it */
const show = (id, on = true) => { const m = $(id);
  if (m.classList.contains('modal')) {
    if (!on) m.style.zIndex = '';
    else if (m.classList.contains('hide') || !m.style.zIndex) m.style.zIndex = Math.max(50, ...[...document.querySelectorAll('.modal:not(.hide)')].filter(x => x !== m).map(x => (+x.style.zIndex || 50) + 1));
  }
  const h = m.classList.toggle('hide', !on); if (id === 'vLobby' || id === 'play' || id === 'mWatch') updVis(); return h; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* bgkeep 2026-12-23 (DW: "it randomly goes into an event when I am in the lobby and says sorry you can't join"): his lobby was picked to keep an hourly derby
   moving and opened that event's page over his screen. Now the lobby opens itself a second time in a hidden frame (?bg=<event>) that runs the event: no sound,
   no presence, never joins or hits, and writes nothing to this browser's saved settings. */
const BG = window.top !== window && Q.get('bg') || '';
if (BG) { window.__inAppStop = true; try { HTMLMediaElement.prototype.play = () => Promise.resolve(); } catch (e) { } }
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (BG) return; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
const NAMEKEY = Q.get('nk') || 'sbLobbyName';  /* nk= lets tests run several players in one browser */
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const pwHash = (eid, pw) => sha('dwsp27|' + eid + '|' + pw.trim());
const BACKLB = ' <div style="margin-top:10px"><button class="go" style="font-size:17px;padding:9px 18px" onclick="document.getElementById(\'leave\').click()" title="Leave this event and go back to the lobby">⬅ Back to Lobby</button></div>';   /* DW 2026-12-16 */
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const MAC = 'Mike Macenko', MACU = 'MACENKO';
/* DW 2026-12-07: a player can run more than one hitter. Each hitter is an entry: the player's uid, then "<uid>~2", "<uid>~3"... */
const own = e => String(e || '').split('~')[0];
const myEntries = d => { const a = (d && d.assign) || {}, me0 = me && me.uid; return Object.keys(a).filter(e => own(e) === me0).sort(); };
function expand(d) { if (d.config && d.config.mac && !(d.state || {}).mac) d.config.mac = false;   /* DW 2026-12-25: the Macenko Challenge is off, even for events made with it; one already being played finishes */
  /* oneper 2026-12-27 (DW: "Hitters per player is supposed to be 1 only"): the choice is gone, and an event made with 2 to 4 that has not handed its hitters out yet gives 1 each. One already handed out finishes as it is */
  if (d.config && d.config.per > 1 && !((d.draft || {}).per > 1) && !Object.keys(d.assign || {}).some(e => e.includes('~'))) d.config.per = 1;
  const real = d.players || {}, ps = { ...real }; for (const e of Object.keys(d.assign || {})) if (e.includes('~') && real[own(e)]) ps[e] = { ...real[own(e)] }; d.realPlayers = real; d.players = ps; return FL.flowView(d, me && me.uid); }
/* TB_SWINGS, TB_MAX, tbSw, tbLast, bigDE, farPair, farWin (flow.js): hit-offs (DW 12-19): 3 swings each, then 1 swing; still tied = farhit */
/* farhit 2026-12-24 (DW: "whoever hits it further wherever it lands in the field wins on the final tie breaker"): when the last hit-off is still tied (the 1-swing one;
   round robin's only one; the 5-pitch one of a big double elimination), the farthest fair ball in it wins, homer or not (row.far; a foul or a miss = 0).
   Level to the foot (or neither put one in play) = another 1-swing hit-off. Never the seed. A row from an old page has no far: then both go by longest home run. */
const farTx = (f, w) => f ? ', ' + f[w ? 1 : 0] + ' ft to ' + f[w ? 0 : 1] + ' ft' : '';
const swTxt = lv => tbSw(lv) + (tbSw(lv) === 1 ? ' swing' : ' swings');
/* bigde 2026-12-17 (DW): double elimination with more than 16 players: a tie is ONE 5-pitch hit-off with a moneyball; still tied = the farthest hit wins (farhit) */
const tbN = st => st && st.tb ? (st.tb.big ? BIG_SW : tbSw(st.tb.level)) : 0, tbTxt = st => st && st.tb && st.tb.big ? BIG_SW + ' pitches with a moneyball' : swTxt(st && st.tb ? st.tb.level : 1);
/* DW 2026-12-10 event types. Every head-to-head type runs on the bracket engine (state fmt 'compass' + cp.kind); 'rounds' = Round by Round Knockout */
const isBr = f => !!f && f !== 'rounds';
/* DW 12-20: 10 Outs, Timed, Class divisions and Daily Challenge are in the Event type list too. The first three are Round by Round Knockout
   with that rule (they set the Each turn / Class division boxes); Daily Challenge is its own lobby button (#dcBtn), pulsing until today's shot is taken. */
const FMT_ALIAS = { o10: 'rounds', timed: 'rounds', cls: 'rounds', dist: 'rounds', lball: 'rounds' };
/* distchal 2026-12-21 (DW): 10 Pitch Total Distance = ONE round, 10 pitches each, scored by the feet of his HOME RUNS added up (hd), not points (DW: "Total distance of only home runs").
   The event is a Round by Round event with setup.dist; the board shows HR, Total HR feet and Average HR feet. Ties: home runs, then the longest home run. */
/* longball 2026-12-27 (DW): Longest Ball = ONE round, 4 to 12 swings each (cfg.pitches), scored by each hitter's farthest fair ball (row.far), homer or not: where it lands, or the
   projected distance when it hits something first (a wall, a sign, the seats). Never a bounce or a roll; a foul or a miss = 0. A Round by Round event with setup.lball.
   Ties: home runs, then the longest home runs; a tie for first = a hit-off (3 swings, then 1), also by the farthest ball. */
const LBALL_N = [4, 5, 6, 7, 8, 9, 10, 11, 12], lballN = n => LBALL_N.includes(+n) ? +n : 8;
function isLongEv(d) { d = d || (cur && cur.data); return !!(d && ((d.config || {}).setup || {}).lball); }
/* the events scored in feet instead of points */
const isFtEv = d => isDistEv(d) || isLongEv(d), ftOf = (q, d) => isLongEv(d) ? farOf(q || {}) : hdOf(q);
function isDistEv(d) { d = d || (cur && cur.data); return !!(d && ((d.config || {}).setup || {}).dist); }
const ftTxt = n => (n | 0).toLocaleString('en-US') + ' ft', hdOf = q => Math.round((q && q.hd) || 0), avgFt = q => (q && (q.hr | 0)) ? Math.round(hdOf(q) / q.hr) : 0;
const fmtV = () => { const v = $('cFmt').value; return FMT_ALIAS[v] || v; };
const FMT_NOTE = { o10: 'Round by Round Knockout where each turn lasts 10 outs: any swing that isn\'t a homer is an out.', timed: 'Round by Round Knockout on the clock. Pick the clock (2 or 3 minutes) in the Each turn box.', cls: 'Round by Round Knockout for one class. Pick Major, AA or A in the Class division box above the hitters.', compass: 'Head to head. Winners move on, losers drop to the place brackets, so everyone hits for a place. The first hitters to join fill the bracket; you can start once it is full.',
  single: 'Head to head. Lose once and you are out. Takes however many join by the start (byes when the count is not 4, 8, 16...).',
  double: 'Head to head. Lose twice and you are out: first loss drops you to the losers bracket. The losers-bracket winner has to beat the winners-bracket champ twice.',
  drop: 'Head to head. Everyone starts in the Championship bracket; whoever loses his first game drops to the Consolation bracket.',
  rr: 'Everyone hits head to head against everyone once (up to 16 hitters). Best record wins; ties go to total home runs, then average home run distance.',
  mvy: 'One on one: 2 hitters, one game.',
  dist: 'One round, 10 pitches each. Only home runs count: the distances of all his home runs are added up, and the most total feet wins. The board shows home runs, total distance and average home run distance.',
  lball: 'One round, and you pick 4 to 12 swings for each hitter. The one longest ball wins: his farthest fair ball counts, home run or not. It is measured where it lands, or where it would have landed if it hits something first. Bounces and rolls never count, and a foul or a miss is 0.',
  rounds: 'Everyone hits each round; the top scores make the next round, until one champion is left.' };
const isDraftCfg = cfg => (cfg || {}).hitPick === 'draft' && !isPureCfg(cfg);
const maxUsers = cfg => Math.max(1, Math.floor(capOf(cfg) / Math.max(1, cfg.per | 0 || 1)));   /* players the event takes */
const capOf = cfg => { const c = cfg.fmt === 'mvy' ? 2 : cfg.fmt === 'rr' ? 16 : cfg.fmt === 'compass' && cfg.size ? cfg.size | 0 : 256, a = (cfg.autoN | 0) * Math.max(1, cfg.per | 0 || 1), h = isDraftCfg(cfg) ? (cfg.hitters || []).length || 256 : 256; return Math.min(c, h, a > 0 ? a : 256); };   /* DW 12-22: "A draft tournament auto closes to new people when it gets to its max players able to be drafted" */   /* DW 12-19: auto start at N = the event takes N players */   /* entries (hitters) the event takes */
/* formats 2026-12-20 (DW): how a turn lasts, from the event's setup: 10 Outs (setup.outs) or Timed (setup.timed, seconds); otherwise cfg.pitches */
const TMAX = 180, tCap = t => Math.min(TMAX, t | 0);   /* DW 2026-12-23: a timed event's clock is 3 minutes at most (it was 5); older events and hourly lines saved with 4 or 5 play as 3 */
const turnOf = su => { su = su || {}; return su.timed ? { t: tCap(su.timed) } : su.outs ? { o: su.outs | 0 } : null; };
const turnTxt = su => { const T = turnOf(su); return !T ? '' : T.t ? 'Timed: a ' + Math.round(T.t / 60) + '-minute clock a hitter' : T.o + ' outs a hitter (any swing that isn\'t a homer is an out)'; };
const cfgN = cfg => { cfg = cfg || {}; const T = turnOf(cfg.setup); return !T ? (cfg.pitches || 8) : T.t ? Math.ceil((T.t + 60 + (/^cs/.test((cfg.setup || {}).park || '') ? 90 : 0)) / 18.75) : Math.ceil(T.o * 2.5); };   /* pitch-equivalents, only for turn and round clocks */
/* outsleft 2026-12-22 (DW2: a 10 Outs event said "25 pitches" and counted down): how far along a hitter's turn is. T = turnOf(setup), or null for hit-offs and Macenko; N = pitches. */
const outsMade = (T, x) => Math.min(T.o, Math.max(0, (x.sw | 0) - (x.hr | 0)));
const progTxt = (T, x, N) => !T ? (x.sw | 0) + '/' + N : T.o ? outsMade(T, x) + '/' + T.o + ' outs' : (x.sw | 0) + ' pitches';
const leftTxt = (T, x, N) => { if (T && T.t) return (x.sw | 0) + ' pitch' + ((x.sw | 0) === 1 ? '' : 'es'); const n = T ? T.o - outsMade(T, x) : Math.max(0, N - (x.sw | 0)), w = T ? 'out' : 'swing'; return n + ' ' + w + (n === 1 ? '' : 's') + ' left'; };
const skOf = st => st.tb ? st.round + 't' + st.tb.level : st.round;   /* scores/<key>: a hit-off keeps its own scores */
function roundName(plan, r) { const n = plan.length; return r >= n ? 'Macenko Challenge' : n === 1 ? 'Final round' : r === n - 1 ? 'Final round' : 'Round ' + (r + 1); }
/* same order as the game's own derby: points (home runs when the game has no points), home runs, then longest home run, then average HR distance */
/* DW 12-21 "ties are the longest hr": points, home runs, longest home run, then the next longest, and so on (hl = his home run distances).
   Am0624 and DW tied 9 pts, 8 HR, 437 ft, and average distance picked the champion. Still tied for the title = a hit-off (hostAdvance1). */
const hlOf = q => { const l = String((q && q.hl) || '').split(',').map(Number).filter(x => x > 0); return l.length ? l : ((q && q.long) | 0) ? [q.long | 0] : []; };
function cmpRows(a, b, noAvg) { const avg = q => (q.hr | 0) ? (q.hd || 0) / q.hr : 0, P = isFtEv() ? (q => ftOf(q)) : (q => q.pts != null ? q.pts | 0 : q.hr | 0);
  let c = P(b) - P(a) || (b.hr | 0) - (a.hr | 0) || (b.long | 0) - (a.long | 0); if (c) return c;
  const la = hlOf(a), lb = hlOf(b); for (let i = 1; i < Math.max(la.length, lb.length); i++) { c = (lb[i] | 0) - (la[i] | 0); if (c) return c; }
  return noAvg ? 0 : avg(b) - avg(a); }
const tieTxt = t => '🏁 Tie broken by the ' + (t.i === 1 ? 'longest' : t.i === 2 ? 'next longest' : ORD(t.i) + ' longest') + ' home run: ' + t.a[0] + ' ' + t.a[1] + ' ft vs ' + t.b[0] + ' ' + (t.b[1] ? t.b[1] + ' ft' : 'none');
function rankRows(rows) { return rows.slice().sort((a, b) => cmpRows(a, b)); }

/* ---------- Firebase ---------- */
if (!FIREBASE_CONFIG || !FIREBASE_CONFIG.apiKey) { $('loading').textContent = 'The lobby is not set up yet (Firebase settings missing).'; throw new Error('no config'); }
const app = initializeApp(FIREBASE_CONFIG);
const auth = openAuth(app);   /* signin 2026-12-31: signin.js, never waits long for a phone's storage or Google */
const db = getDatabase(app);
if (Q.get('emu')) { const h = Q.get('emu'); connectAuthEmulator(auth, 'http://' + h + ':9099', { disableWarnings: true }); connectDatabaseEmulator(db, h, 9000); }

let me = null;          /* {uid, name} */
let cur = null;         /* the event I'm in: {eid, ev, data} */
let presRef = null;
let hrPrac = false, pracN = null;   /* Hit Now state (declared early: stopPlay can run before the Hit Now code below) */
const watchers = [];
function watch(r, fn) { watchers.push(onValue(r, fn)); }
function unwatchAll() { while (watchers.length) watchers.pop()(); }   /* evlight: only these watches stop; off(ref) also stopped the ones that must stay on */

let acBusy = false;   /* a sign-up is running: a new guest sign-in made for it must not redraw (and empty) the form */
onAuthStateChanged(auth, u => { if (u && acBusy && u.isAnonymous) { me = { uid: u.uid, name: '' }; return; } if (u && (!me || me.uid !== u.uid)) start(u); });
/* keepin 2026-12-22 (Slickrick10, iPhone: "about to begin a hit off and it kicked me out ... I had to log back in"): an iPhone sometimes can't open its
   saved sign-in when the page changes between the lobby and the game. The lobby then made him a new guest at once (Sign up screen), or stayed on the
   loading line. A browser that has a signed-in player's name now loads the page again (twice at most) before it gives up. */
function keepIn() { if (auth.currentUser || !LS(NAMEKEY)) return false; let n = 9; try { n = +(sessionStorage.getItem('sbAuthTry') || 0); if (n < 2) { sessionStorage.setItem('sbAuthTry', String(n + 1)); if (sessionStorage.getItem('sbAuthTry') !== String(n + 1)) n = 9; } } catch (e) { n = 9; }
  if (n >= 2) return false; $('loading').textContent = 'Signing you back in...'; setTimeout(() => { if (!auth.currentUser) location.reload(); }, 700 + n * 1500); return true; }
const keepT = setTimeout(keepIn, 10000);   /* the sign-in never answered at all */
(auth.authStateReady ? auth.authStateReady() : Promise.resolve()).then(() => { clearTimeout(keepT);
  if (auth.currentUser) { try { sessionStorage.removeItem('sbAuthTry'); } catch (e) { } return; }
  if (keepIn()) return;
  guestIn(0); });
/* 2026-12-25: a bad connection gets four tries, not one */
function guestIn(n) { if (auth.currentUser) return; signInAnonymously(auth).catch(e => { if (n < 3) { setTimeout(() => guestIn(n + 1), 1500 * (n + 1)); return; } $('loading').textContent = 'Could not connect. Check your internet, then reload this page. (' + ((e && e.code) || e) + ')'; }); }

/* DW 2026-12-10: sign up the first time with a username + email (+ password, so the name is yours on any computer).
   A username is yours until you delete it. Names starting with DW, plus Dale Weiser and EW, are reserved (owner passcode).
   Accounts switch on once the new database rules are published (usernames/ readable); until then the old name box works as before. */
const signUpUp = () => !$('vName').classList.contains('hide') || $('loading').offsetHeight > 0, inLobby = () => !signUpUp() && !!(me && me.name);
let ACCT = null;   /* null = not checked yet, true = sign-ups on, false = old rules */
const ukey = n => cleanName(n).toLowerCase().replace(/[^a-z0-9]/g, '');
const RES_KEY = /^(dw.*|ew|daleweiser)$/;   /* DW 2026-12-11: every username starting with DW is his (DW2 = David Weiser) unless the owner passcode is used */
async function acctOn() { if (ACCT != null) return ACCT; try { await dbRetry(() => get(ref(db, 'usernames/zz'))); } catch (e) { } return ACCT = true; }   /* 2026-12-25: one refused read used to bring back the old name-only box (no email, no password) */
let acMode = 'up';
/* point at the box that needs fixing */
function acBad(id) { ['nameIn', 'acReal', 'acEmail', 'acPw'].forEach(i => { $(i).style.borderColor = i === id ? '#ff5a4e' : ''; }); if (id) { $(id).focus({ preventScroll: true }); try { $('nameErr').scrollIntoView({ block: 'center' }); } catch (e) { } } }
const acFail = (id, msg) => Object.assign(new Error(msg), { box: id });
/* never leave him looking at a dead button: say so when the connection gives no answer */
const inTime = (p, ms) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('No answer from the sign-up server. Your internet may be slow or blocking it. Try again, or switch between wifi and cell data.')), ms || 20000); })]).finally(() => clearTimeout(t)); };
function acShow(mode) {   /* up = sign up, in = sign in, pick = choose a username (signed in, no name yet), ren = change name */
  if (BG) { window.__bgDone = 1; return; }
  try { $('a2hs').classList.add('hide'); } catch (e) { }
  acMode = mode; try { show('inAppNote', IN_APP && (mode === 'up' || mode === 'in')); } catch (e) { } ['vLobby', 'vEvent'].forEach(v => show(v, false)); show('vName'); show('loading', false);
  show('acTabs', mode === 'up' || mode === 'in'); $('acTabs').style.display = mode === 'up' || mode === 'in' ? 'flex' : 'none';
  $('acUp').className = mode === 'up' ? 'go' : ''; $('acIn').className = mode === 'in' ? 'go' : '';
  show('nameRow', mode !== 'in'); show('acEmailRow', mode === 'up' || mode === 'in'); show('acPwRow', mode === 'up' || mode === 'in'); show('acRealRow', mode === 'up'); show('acMailRow', mode === 'up'); $('acMailRow').style.display = mode === 'up' ? 'flex' : 'none';
  show('acForgot', mode === 'in'); show('acDel', mode === 'ren'); $('nameErr').textContent = '';
  $('nameH').textContent = mode === 'up' ? 'Sign up to play (first time only)' : mode === 'in' ? 'Sign in' : mode === 'pick' ? 'Pick your username' : 'Change your username';
  $('nameLbl').textContent = 'Username (what everyone sees)';
  $('acPw').autocomplete = mode === 'up' ? 'new-password' : 'current-password';
  $('nameGo').textContent = mode === 'up' ? 'Sign up and enter' : mode === 'in' ? 'Sign in' : mode === 'pick' ? 'Take this name' : 'Save new name';
  $('acNote').textContent = mode === 'up' ? 'Your username is yours until you delete it. Your email is private: only the game\'s owner sees it.' : mode === 'ren' ? 'Your old name is freed for others once you save a new one.' : '';
  $('acEmail').autocomplete = mode === 'in' ? 'username' : 'email'; acBad(null);
  if (mode !== 'in') { const v = me && me.name || ''; if (v || mode !== 'up') $('nameIn').value = v; $('nameIn').focus(); } else $('acEmail').focus();   /* Sign up / Sign in tabs keep what was typed */
}
$('acUp').onclick = () => acShow('up'); $('acIn').onclick = () => acShow('in');
$('acOut').onclick = async () => { LS(NAMEKEY, null); LS('sbLobbyEv', null); try { const r = presRef; presRef = null; if (r) await remove(r); } catch (e) { } me = null; await signOut(auth); signInAnonymously(auth).catch(() => { }); };
$('acForgot').onclick = async e => { e.preventDefault(); const em = $('acEmail').value.trim(); if (!em) { $('nameErr').textContent = 'Type your email in the Email box above first, then click Forgot password? again.'; $('acEmail').focus(); return; }
  $('nameErr').textContent = '';
  const back = /^https?:/.test(location.href) && !/127\.0\.0\.1|localhost/.test(location.host) ? { url: location.origin + location.pathname } : null;   /* the reset page's Continue button brings him back here */
  try { try { await sendPasswordResetEmail(auth, em, back || undefined); } catch (x1) { if (back && /continue-uri|domain/i.test((x1 && x1.code) || '')) await sendPasswordResetEmail(auth, em); else throw x1; }
    $('acNote').innerHTML = '<span style="color:#fff;font-size:14px">📧 If <b>' + esc(em) + '</b> has an account here, a reset link is on its way from <b>noreply@dwslowpitch.com</b>. It can take a few minutes. <b>Check your Spam or Junk folder</b> too. No email after 10 minutes? Click Sign up instead: that email may not have an account yet.</span>'; } catch (x) { $('nameErr').textContent = 'Could not send it: ' + acErr(x); } };
$('acDel').onclick = async e => { e.preventDefault(); if (!me || !me.name || !confirm('Delete the username "' + me.name + '"? Someone else can take it after that.')) return;
  try { await remove(ref(db, 'usernames/' + ukey(me.name))); await remove(ref(db, 'users/' + me.uid + '/name')); } catch (x) { }
  me.name = ''; LS(NAMEKEY, null); acShow('pick'); };
function acErr(x) { const c = (x && x.code) || ''; return c === 'auth/email-already-in-use' ? 'That email already has an account. Click Sign in.' : c === 'auth/invalid-email' ? 'That email does not look right.' :
  c === 'auth/weak-password' ? 'Use 6 or more characters for the password (letters, numbers or symbols).' : /auth\/(wrong-password|invalid-credential|user-not-found|invalid-login-credentials)/.test(c) ? 'That email and password do not match.' :
  c === 'auth/operation-not-allowed' ? 'Sign-ups are not switched on yet. Please tell the game\'s owner.' : c === 'auth/too-many-requests' ? 'Too many tries. Wait a minute and try again.' : c === 'auth/network-request-failed' ? 'Could not reach the sign-in server. Check your internet and try again.' : c === 'auth/user-disabled' ? 'This account is turned off. Please contact the game\'s owner.' : (x && x.message) || String(x); }
/* claim a username (free it from my old one), and save my public profile */
/* DW 2026-12-11: no swear words or inappropriate words in event names (and usernames) */
const BAD_SUB = /(fuck|fuk|fck|shit|sh1t|cunt|nigg|nigga|faggot|bitch|biatch|whore|slut|retard|pussy|asshole|dildo|jizz|porn|penis|vagina|motherf|bastard|wank|twat|kkk|hitler|rapist)/,
  BAD_WORD = /^(ass|asses|dick|dicks|cock|cocks|tit|tits|titty|boob|boobs|piss|damn|hoe|hoes|fag|fags|nazi|sex|sexy|cum|rape|crap|douche|anal|nude|nudes|horny|thot|stfu|wtf|milf)$/;
function badWords(t) { const raw = String(t || '').toLowerCase().replace(/[0@4]/g, m => m === '0' ? 'o' : 'a').replace(/1|!|\|/g, 'i').replace(/3/g, 'e').replace(/[5$]/g, 's').replace(/7/g, 't');
  if (BAD_SUB.test(raw.replace(/[^a-z]/g, ''))) return true;
  return raw.split(/[^a-z]+/).some(w => w && BAD_WORD.test(w)); }
/* DW 2026-12-23 (Stephen Huff thought "taken" was wrong, because his next try worked): name the username that is taken, and say when he isn't signed up yet */
const RUDE = 'Please pick a username without swear words or rude words.', takenTxt = n => 'The username "' + n + '" already belongs to another player. Pick a different one.';
async function claimName(n) {
  const k = ukey(n); if (k.length < 2) throw new Error('Please use at least 2 letters or numbers.');
  if (badWords(n)) throw new Error(RUDE);
  const owner = (await get(ref(db, 'usernames/' + k))).val();
  if (owner && owner !== me.uid) throw new Error(takenTxt(n));
  let invited = false;
  if (RES_KEY.test(k) && !owner && !(await isOwner())) {   /* DW 2026-12-12: DW can let a named person take a reserved name (EW, DW2) by inviting their email */
    try { if (auth.currentUser && auth.currentUser.email) { await auth.currentUser.getIdToken(true); await set(ref(db, 'usernames/' + k), me.uid); invited = true; } } catch (e) { } }
  if (RES_KEY.test(k) && !invited && !(await isOwner())) {
    /* DW 2026-12-12: the owner's own sign-up email makes him owner (the rules hold that email; no passcode needed) */
    let byMail = false; try { if (auth.currentUser && auth.currentUser.email) { await auth.currentUser.getIdToken(true); await set(ref(db, 'owners/' + me.uid), 'email'); byMail = true; } } catch (e) { }
    if (!byMail) throw new Error('That username is reserved. Pick another one.'); }
  if (!owner && !invited) await set(ref(db, 'usernames/' + k), me.uid);
  const old = me.name && ukey(me.name); if (old && old !== k) await remove(ref(db, 'usernames/' + old)).catch(() => { });
  await update(ref(db, 'users/' + me.uid), { name: n, k, at: serverTimestamp() });
}
/* 12-17: a sign-up in Facebook's in-app browser got "Permission denied" on the first read (lost or stale sign-in token). Refresh the sign-in and try once more. */
const IN_APP = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|Line\/|Twitter|Snapchat|TikTok/i.test(navigator.userAgent || '');
/* DW 2026-12-17 step counter: where do new players stop? users/<uid>/timing/steps/<k> = first time (once per browser), dev = phone/pc (+fb in-app).
   su signed up, lb opened the lobby, ho opened Hit Now, hn hit Hit Now's HIT, ev started an event turn, ld game loaded, sw first swing */
function step(k, at) { try { if (!me || !me.uid || LS('sbStep_' + me.uid + '_' + k)) return; LS('sbStep_' + me.uid + '_' + k, '1');
    update(ref(db, 'users/' + me.uid + '/timing/steps'), { [k]: at || Date.now(), dev: (window.__lbMob ? 'phone' : 'pc') + (IN_APP ? '-fb' : '') }).catch(() => { }); } catch (e) { } }
/* countries 2026-12-25 (DW: "count countries"): the two-letter country Cloudflare sees for this visit (/cdn-cgi/trace, loc=), saved as users/<uid>/timing/cc/<US> = first time.
   Only the country is kept, never the address. Looked up once a day per browser, never while someone is hitting. Totals are in the noon report. */
async function ccSave() { try { if (BG || playing || hrPrac || !me || !me.uid) return; const u = me.uid, K = 'sbCC_' + u, day = new Date().toISOString().slice(0, 10); let S = {}; try { S = JSON.parse(LS(K) || '{}') || {}; } catch (e) { }
    if (S.d === day) return; const r = await fetch('/cdn-cgi/trace', { cache: 'no-store' }); if (!r.ok) return; const m = /^loc=([A-Z]{2})$/m.exec(await r.text()), c = m && m[1]; if (!c || c === 'XX') return;
    const had = S.c || []; if (!had.includes(c)) { const p = ref(db, 'users/' + u + '/timing/cc/' + c); if (!(await get(p)).exists()) await set(p, Date.now()); had.push(c); } LS(K, JSON.stringify({ d: day, c: had })); } catch (e) { } }
function stepPend() { try { const P = JSON.parse(LS('sbStepPend') || '{}'); LS('sbStepPend', null); Object.entries(P).forEach(([k, t]) => step(k, t)); } catch (e) { } }
function newHint() { const h = $('newHint'); if (!h) return; h.classList.toggle('hide', !(LS('sbNewPlayer') === '1' && me && me.uid && !LS('sbStep_' + me.uid + '_ho'))); }
setInterval(() => { if (!playing && !hrPrac) return; try { const w = $('game').contentWindow, Db = w && w.__DB; if (Db && Db.on && Db.st && Db.st.list && Db.st.list[0]) { step('ld'); if (Db.st.list.some(q => (q.sw | 0) > 0)) step('sw'); } } catch (e) { } }, 1000);
const isDenied = x => /permission.denied/i.test(((x && x.code) || '') + ' ' + ((x && x.message) || ''));
async function authFresh() { try { if (!auth.currentUser) await signInAnonymously(auth); await auth.currentUser.getIdToken(true); } catch (e) { } await new Promise(r => setTimeout(r, 900)); }
async function dbRetry(fn) { try { if (window.__lbFailOnce) { window.__lbFailOnce = 0; throw new Error('Permission denied'); } return await fn(); } catch (x) { if (!isDenied(x)) throw x; await authFresh(); return await fn(); } }
const DENIED_HELP = IN_APP ? 'Your Facebook/Instagram browser blocked the sign-in. Tap ••• (top right) and pick "Open in browser" (Safari or Chrome), then sign up there.' : 'The connection lost its sign-in. Reload the page (pull down or press F5) and try again.';
function sheetSend(name, email, real, mail) { if (!SHEET_URL) return; try { fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ name, real, email, mail: !!mail, date: new Date().toISOString() }) }).catch(() => { }); } catch (e) { } }
/* a sign-up needs a working guest sign-in first (fresh = throw the saved one away) */
async function acGuest(fresh) { if (fresh && auth.currentUser) await signOut(auth).catch(() => { }); if (!auth.currentUser) await signInAnonymously(auth); if (!me || me.uid !== auth.currentUser.uid) me = { uid: auth.currentUser.uid, name: '' }; }
async function acGo() {
  const n = cleanName($('nameIn').value), em = $('acEmail').value.trim(), pw = $('acPw').value; $('nameErr').textContent = '';
  const bad = acMode !== 'in' && (n.length < 2 ? 'Please type at least 2 letters.' : n.length > 24 ? 'Please keep it to 24 letters or fewer.' : !NAME_OK.test(n) ? 'Use plain letters and numbers only (spaces, . \' _ - are fine).' : '');
  if (bad) { $('nameErr').textContent = bad; acBad('nameIn'); return; }
  const go = $('nameGo'), goTxt = go.textContent, mode0 = acMode; go.disabled = true; go.textContent = mode0 === 'up' ? 'Signing you up...' : mode0 === 'in' ? 'Signing you in...' : 'Saving...'; acBad(null);
  try {
    if (acMode === 'in') { if (!em) throw acFail('acEmail', 'Type your email.'); if (!pw) throw acFail('acPw', 'Type your password.'); await inTime(signInWithEmailAndPassword(auth, em, pw)); return; }   /* onAuthStateChanged takes it from here */
    if (acMode === 'up') {
      const real = $('acReal').value.trim().replace(/\s+/g, ' '), mail = $('acMail').checked; if (real.length < 2 || !/\p{L}/u.test(real)) throw acFail('acReal', 'Please type your real name (first and last). Only the game owner sees it.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) throw acFail('acEmail', 'Please type your whole email, like you@example.com.'); if (pw.length < 6) throw acFail('acPw', 'Use 6 or more characters for the password (letters, numbers or symbols).');
      const NOT_YET = ' You are not signed up yet: change the username, then press Sign up and enter again.';
      if (badWords(n)) throw acFail('nameIn', RUDE + NOT_YET);   /* checked before the account is made, not after */
      const k = ukey(n); if (k.length < 2) throw acFail('nameIn', 'Please use at least 2 letters or numbers.');
      acBusy = true;
      await inTime(acGuest(false));
      const owner = (await inTime(dbRetry(() => get(ref(db, 'usernames/' + k))))).val(); if (owner && owner !== me.uid) throw acFail('nameIn', takenTxt(n) + NOT_YET);
      const cred = EmailAuthProvider.credential(em, pw), link = () => { const u = auth.currentUser; return !u.isAnonymous && (u.email || '').toLowerCase() === em.toLowerCase() ? u : linkWithCredential(u, cred); };   /* same player id as before: his leagues and owner mark stay. Already linked = a slow first try did go through */
      try { await inTime(link()); }
      catch (x1) { const c1 = (x1 && x1.code) || '';
        if (/user-token-expired|invalid-user-token|user-not-found|requires-recent-login/.test(c1)) { await inTime(acGuest(true)); await inTime(link()); }   /* the guest sign-in saved on this device is dead: make a new one */
        else if (/email-already-in-use|credential-already-in-use/.test(c1)) {   /* he has an account: the right password just signs him in */
          acBusy = false; try { await inTime(signInWithEmailAndPassword(auth, em, pw)); return; } catch (x3) { if (!/wrong-password|invalid-credential|invalid-login/.test((x3 && x3.code) || '')) throw x3; }
          acShow('in'); throw acFail('acPw', 'You already have an account with that email, but the password is different. Type your password, or tap Forgot password? below.'); }
        else throw x1; }
      me.uid = auth.currentUser.uid; acBusy = false;
      set(ref(db, 'usersPrivate/' + me.uid), { email: em, real, mail, at: serverTimestamp() }).catch(() => { });
      try { await inTime(dbRetry(() => claimName(n))); } catch (x2) { acShow('pick'); $('nameIn').value = ''; throw new Error('You are signed up, but ' + ((x2 && x2.message) || 'that username did not work') + ' Type another username.'); }
      sheetSend(n, em, real, mail);
    } else await inTime(dbRetry(() => claimName(n)));
    if (acMode === 'up') { LS('sbNewPlayer', '1'); try { LS('sbSeenNote', NOTE_ID); setTimeout(() => { try { if (me && me.uid) set(ref(db, 'users/' + me.uid + '/timing/wnSeen'), Date.now()).catch(() => { }); } catch (e) { } }, 8000); } catch (e) { } }   /* a new player gets the Hit Now pointer, not the what-changed box */
    me.name = n; LS(NAMEKEY, n); show('acOut'); enterLobby(); if (acMode === 'up') step('su');
  } catch (x) { if (x && x.box) acBad(x.box); else if (/invalid-email|email-already/.test((x && x.code) || '')) acBad('acEmail'); else if (/password|credential/.test((x && x.code) || '')) acBad('acPw');
    $('nameErr').textContent = isDenied(x) ? 'Permission denied. ' + DENIED_HELP : x && x.code ? acErr(x) : (x && x.message) || String(x); try { $('nameErr').scrollIntoView({ block: 'center' }); } catch (e) { } }
  finally { acBusy = false; go.disabled = false; if (acMode === mode0) go.textContent = goTxt; }
}

async function start(u) {
  me = { uid: u.uid, name: LS(NAMEKEY) || '' };
  if (await acctOn()) {   /* accounts: the username comes from the account, not this browser */
    show('loading', false);
    if (u.isAnonymous) { const had = me.name; me.name = ''; return acShow(had ? 'in' : 'up'); }   /* keepin: he has an account on this device: open on Sign in, not Sign up */
    const p = (await dbRetry(() => get(ref(db, 'users/' + u.uid))).catch(() => null))?.val() || {};
    const okName = p.name && (await dbRetry(() => get(ref(db, 'usernames/' + ukey(p.name)))).catch(() => null))?.val() === u.uid;
    show('acOut');
    if (!okName) { me.name = ''; return acShow('pick'); }
    me.name = p.name; LS(NAMEKEY, p.name); return enterLobby();
  }
  show('loading', false);
  if (!me.name) return showName();
  if (!NAME_OK.test(me.name) || me.name.length < 2) { me.name = ''; return showName(); }
  if (RESERVED.test(me.name)) { isOwner().then(ok => ok ? enterLobby() : showName()); return; }
  enterLobby();
}

/* ---------- 1. name ---------- */
function showName() {
  ['vLobby', 'vEvent'].forEach(v => show(v, false)); show('vName');
  $('nameIn').value = me.name; $('nameIn').focus();
}
/* names: plain letters, numbers, space . ' _ - (no lookalike letters); "DW" in any form belongs to DW alone (owners/<uid>, set with his passcode; the rules enforce it) */
const NAME_OK = /^[A-Za-z0-9 .'_-]+$/, RESERVED = /^[^A-Za-z0-9]*[Dd][^A-Za-z0-9]*[Ww]/;
/* phones type curly quotes, accents and emoji: turn them into plain letters instead of refusing the name */
const cleanName = n => String(n).replace(/[\u2018\u2019\u02bc\u0060\u00b4]/g, "'").normalize('NFKD').replace(/[\u0300-\u036f\u200b-\u200f\ufe0f]|\p{Extended_Pictographic}|\p{Emoji_Modifier}/gu, '').replace(/[\u2010-\u2015]/g, '-').trim().replace(/\s+/g, ' ');
async function isOwner() { try { return (await get(ref(db, 'owners/' + me.uid))).exists(); } catch (e) { return false; } }
$('nameGo').onclick = async () => {
  if (ACCT) return acGo();
  const n = cleanName($('nameIn').value); $('nameErr').textContent = '';
  if (n.length < 2) { $('nameErr').textContent = 'Please type at least 2 letters.'; return; }
  if (n.length > 24) { $('nameErr').textContent = 'Please keep it to 24 letters or fewer.'; return; }
  if (!NAME_OK.test(n)) { $('nameErr').textContent = 'Use plain letters and numbers only (spaces, . \' _ - are fine).'; return; }
  if (RESERVED.test(n) && !(await isOwner())) {
    $('nameErr').textContent = 'That name is taken. Pick another name.'; return;
  }
  me.name = n; LS(NAMEKEY, me.name); enterLobby();
};
$('nameIn').oninput = () => { $('nameErr').textContent = ''; acBad(null); };   /* an old "taken" message never sits next to a new name */
$('nameIn').onkeydown = e => { if (e.key === 'Enter') $('nameGo').click(); };
$('acEmail').oninput = $('acPw').oninput = $('acReal').oninput = () => { $('nameErr').textContent = ''; acBad(null); };
if ($('acShow')) $('acShow').onclick = () => { const p = $('acPw'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; $('acShow').textContent = on ? 'Hide' : 'Show'; };
$('acReal').onkeydown = $('acEmail').onkeydown = $('acPw').onkeydown = e => { if (e.key === 'Enter') $('nameGo').click(); };
$('rename').onclick = () => ACCT ? acShow('ren') : showName();

/* ---------- presence ---------- */
let presH = '';   /* DW 2026-12-16: what each user is doing: 't' = hitting his turn, 'p' = Hit Now, '' = sitting */
setInterval(() => { if (!presRef || !me) return; const h = playing ? 't' : hrPrac ? 'p' : ''; if (h !== presH) { presH = h; update(presRef, { h: h || null }).catch(() => { }); } }, 1000);
/* DW 12-18 (jodi850 forfeited while chatting in the event): after a network blip Firebase's onDisconnect removes presence/<uid>, and nothing put it back,
   so hosts saw him as gone. Put it back whenever it is missing (also covers a phone tab closing and removing the same node). */
setInterval(() => { try { if (presRef && me && me.uid && prKnown(me.uid) && !lobbyPeople[me.uid] && !window.__phOn) setPresence(presEv).catch(() => { }); } catch (e) { } }, 10000);
/* backnow 2027-01-01 (ItsTonyTone was taken out of the 5 AM hourly while still on its page): in a tab in the background the browser runs the timer above only about once a
   minute, and the start takes out whoever was not seen for 45 s. So my row is put back the moment the database says it is gone. */
let presAt = 0;
function presAgain() { if (!presRef || BG || window.__phOn || Date.now() - presAt < 2000) return; presAt = Date.now(); setPresence(presEv).catch(() => { }); }
function doingTxt(p) { const e = p.ev && lobbyEvents[p.ev], en = e && evSee(p.ev, e) ? (e.name || 'an event') : 'an event';
  return p.h === 'p' ? '⚾ Hit Now' : p.ev ? (p.h === 't' ? '⚾ hitting in ' : 'in ') + en : 'in the lobby'; }
/* my ratings changed: only those are sent, and only when they differ from what the list has (every write goes to every open lobby) */
function presRate() { if (!presRef || BG) return; const k = [myR.derby, myR.off, myR.game, myR.pure].map(x => x && x.r != null ? x.r : null); if (k.join() === presRate.k) return; presRate.k = k.join(); LS('sbPresR', JSON.stringify([me.uid, ...k])); update(presRef, { rd: k[0], ro: k[1], rg: k[2], rp: k[3] }).catch(() => { }); }
function setPresence(ev) {
  if (BG) return Promise.resolve();   /* the visible lobby says where he is */
  presRef = ref(db, 'presence/' + me.uid);
  onDisconnect(presRef).remove();
  let k = [myR.derby, myR.off, myR.game, myR.pure].map(x => x && x.r != null ? x.r : null); if (!myR.tm) try { const o = JSON.parse(LS('sbPresR') || '[]'); if (o[0] === me.uid) k = o.slice(1); } catch (e) { }   /* not loaded yet: the ratings this device last had */
  presRate.k = k.join(); presEv = ev || null; return set(presRef, { name: me.name, t: serverTimestamp(), ev: ev || null, h: presH || null, rd: k[0], ro: k[1], rg: k[2], rp: k[3] ?? null });
}

/* ---------- 2. lobby ---------- */
let lobbyEvents = {}, lobbyPeople = {};
/* onlist 2026-12-27 (DW: "don't show who is online unless they click to see who is online"): every open lobby used to get an update each time anybody came, went or changed
   screen, the biggest steady cost of the database. Now presence is watched only for me and the people in the event I'm in. The whole list is read only while somebody has it
   open (PR.open). So lobbyPeople is NOT everybody: ask prKnown(uid) before treating a missing row as "gone", and prAll() / prGet() for one look. */
const PR = { open: false, off: null, fullOk: false, all: {}, one: {}, subs: {}, known: {}, n: null, nAt: 0, look: null, lookAt: 0, draw: 0 };
const prKnown = u => PR.fullOk || !!PR.known[u];
function prChanged() { lobbyPeople = PR.fullOk ? PR.all : PR.one; seenRate(); seenMark(); if (!me) return;
  if (cur) { drawEvOn(); if (!playing) { clearTimeout(PR.draw); PR.draw = setTimeout(() => { if (cur && !playing) drawEvent(); }, 800); } } else { drawLobby(); try { drawSite(); } catch (e) { } } }
/* me, and in an event everyone who is in it */
function prSync() { if (!me || !me.uid) return; const w = new Set([me.uid]);
  if (cur) { const d = cur.data || {}; [...Object.keys(d.players || {}), ...Object.keys(d.realPlayers || {}), (cur.ev || {}).host, (cur.ev || {}).by].forEach(u => { if (u && u !== MACU && /^[\w-]{6,128}$/.test(u)) w.add(u); }); }
  for (const u of Object.keys(PR.subs)) if (!w.has(u)) { PR.subs[u](); delete PR.subs[u]; delete PR.known[u]; delete PR.one[u]; }
  for (const u of w) if (!PR.subs[u]) { seenAt[u] = seenAt[u] || Date.now(); PR.subs[u] = () => { }; PR.subs[u] = onValue(ref(db, 'presence/' + u), s => { const v = s.val(); PR.known[u] = true; if (v) PR.one[u] = v; else delete PR.one[u]; if (!PR.fullOk) prChanged(); if (!v && u === me?.uid) presAgain(); }, () => { }); } }
/* start or stop the whole list */
function prNeed() { const want = PR.open;
  if (want && !PR.off) PR.off = onValue(ref(db, 'presence'), s => { PR.all = s.val() || {}; PR.fullOk = true; prCountIs(Object.keys(PR.all).length); prChanged(); }, () => { });
  else if (!want && PR.off) { PR.off(); PR.off = null; PR.fullOk = false; PR.all = {}; prChanged(); } }
function prShow(on) { PR.open = !!on; secUsers(PR.open); prNeed(); if (!cur) drawLobby(); else drawEvOn(); }
/* one look at everybody, kept 20 s */
async function prAll() { if (PR.fullOk) return PR.all; if (!PR.look || Date.now() - PR.lookAt > 20e3) { PR.look = (await get(ref(db, 'presence'))).val() || {}; PR.lookAt = Date.now(); } return PR.look; }
async function prGet(us) { const o = {}; await Promise.all(us.map(async u => { const p = prKnown(u) ? lobbyPeople[u] : (await get(ref(db, 'presence/' + u))).val(); if (p) o[u] = p; })); return o; }
/* how many are online: only the number is asked for (a few KB), at most every 10 minutes */
function prCountIs(n) { PR.n = n; PR.nAt = Date.now(); LS('sbOnN', JSON.stringify([n, PR.nAt])); }
async function prCount() { if (!me || !me.uid || BG || cur || playing || hrPrac || document.hidden || PR.fullOk) return;
  if (!PR.nAt) try { const o = JSON.parse(LS('sbOnN') || '[]'); if (o[1]) { PR.n = o[0]; PR.nAt = o[1]; } } catch (e) { }
  if (Date.now() - PR.nAt < 600e3) return; PR.nAt = Date.now() - 540e3;   /* a failed try waits a minute */
  try { const u = new URL(FIREBASE_CONFIG.databaseURL), t = await auth.currentUser.getIdToken(); u.pathname = '/presence.json'; u.searchParams.set('shallow', 'true'); u.searchParams.set('auth', t);
    const r = await fetch(u); if (!r.ok) return; prCountIs(Object.keys(await r.json() || {}).length); drawLobby(); try { drawSite(); } catch (e) { } } catch (e) { } }
setInterval(prCount, 5000);
setInterval(() => { try { if (me && me.name && !cur && !BG && !document.hidden) drawLobby(); } catch (e) { } }, 15000);   /* the list used to be redrawn whenever anyone moved; events still have to come and go by the clock */
/* is anybody still in this event? Asked per event every 2 minutes (a running event's page sends a heartbeat). A waiting event counts as empty when its maker isn't on its
   page and nobody else has joined, or when nothing has been heard from it for 3 minutes */
const EVHB = {};
async function evAlive(eid, e) { const x = EVHB[eid] = EVHB[eid] || {}; x.at = Date.now();
  try { const g = p => get(ref(db, p)).then(s => s.val()), old = evNow() - (Number(await g('eventData/' + eid + '/hb')) || +e.created || 0); let gone;
    if (e.status === 'running') gone = old > (window.__lbEmptyRun || 300e3);
    else { gone = old > (window.__lbEmptyOpen || 180e3);
      if (!gone && !e.official) { const h = await g('presence/' + e.host); if ((h || {}).ev !== eid) gone = !Object.keys(await g('eventData/' + eid + '/players') || {}).some(u => u !== e.host); } }
    if (gone !== !!x.gone) { x.gone = gone; if (!cur) drawLobby(); } } catch (err) { } }
setInterval(() => { try { if (!me || !me.uid || BG || cur || playing || hrPrac || document.hidden) return; const now = evNow();
  for (const [eid, e] of Object.entries(lobbyEvents)) { if (!e || !(e.status === 'open' || e.status === 'running') || now - (e.created || now) > (e.status === 'running' ? 6 : 36) * 3600e3) continue;
    if (e.status === 'open' && (e.hourly || now - (e.created || now) < (window.__lbEmptyOpen || 180e3) || (schedOpen(e) && now < +e.startAt + 900e3))) continue;
    if (!EVHB[eid] || Date.now() - EVHB[eid].at > (window.__lbHbEvery || 120e3)) evAlive(eid, e); } } catch (e) { } }, 1000);
/* evlight 2026-12-23 (DW: "load only recent events like last 20 immediately ... and open events load those"): every lobby visit, and every step in or out of an
   event, downloaded the whole list (3,600 events, 840 KB, 500 more a day). Now the newest 20 come first. A moment later come the ones made in the last
   6 hours (every event under way), plus any older event that somebody is in right now or that I made and is still waiting. Moderators also get the last
   36 hours, so they can still close old empty events. The watches stay on between the lobby and an event, so nothing is downloaded twice. */
/* nodone 2026-12-27 (DW: "users coming into the lobby don't need to see any of the completed tournaments"): only the waiting and running events come now (3 KB, was 47 KB).
   A finished one is loaded only if I was in it in the last 6 hours (evRec: the "you lost on the longest homer" notice) or this browser made or hosted it (EVW.mine: clearing its
   saved pitches). Needs ".indexOn": "status" on events in the database rules, or Firebase sends the whole list. Results of old events: Event history. */
const EVW = { on: false, parts: {}, one: {}, mine: new Set(), t: 0 };
const evNow = () => Date.now() + srvOff;
function evMerge() { const all = Object.assign({}, EVW.one, ...Object.values(EVW.parts)), o = {};
  EVW.mine.forEach(k => { if (!all[k] && !(k in EVW.one) && lobbyEvents[k]) all[k] = lobbyEvents[k]; });   /* one of mine that just finished: keep it until evMore has its last state (the hidden host page still saves for a minute) */
  Object.keys(all).filter(k => all[k]).sort((a, b) => (all[a].created || 0) - (all[b].created || 0)).forEach(k => { o[k] = all[k]; if (me && all[k].host === me.uid) EVW.mine.add(k); }); lobbyEvents = o; }
function evDrawAll() { evMerge(); if (!me) return; evMore(); if (cur) drawEvOn(); else { drawLobby(); if (!BG) eloCatchUpSoon(); } }
function evPart(k) { onValue(query(ref(db, 'events'), orderByChild('status'), equalTo(k), limitToLast(80)), s => { EVW.parts[k] = s.val() || {}; clearTimeout(EVW.t); EVW.t = setTimeout(evDrawAll, 40); }, () => { }); }   /* the short wait: an event that starts leaves one list and joins the other */   /* onValue, not watch(): stays on */
function evWatch() { if (EVW.on) { evDrawAll(); return; } EVW.on = true;
  evPart('open'); evPart('running');
  setInterval(evMore, 5000); setTimeout(evMore, 3000); }
function evMore() { try { if (!me || !me.uid || !EVW.parts.open || !EVW.parts.running) return;
  const want = new Set([...evMine(), ...evRec(), ...EVW.mine]); Object.values(lobbyPeople || {}).forEach(p => { if (p && typeof p.ev === 'string' && /^[\w-]{6,40}$/.test(p.ev)) want.add(p.ev); });
  for (const id of want) if (!(id in EVW.one) && !Object.values(EVW.parts).some(p => p[id])) { EVW.one[id] = lobbyEvents[id] || null;
    onValue(ref(db, 'events/' + id), s => { EVW.one[id] = s.val(); evDrawAll(); }, () => { }); }
} catch (e) { } }
/* the waiting events I made (this browser), so an older one is still found: Edit, Delete, "you already have an event" */
function evMine() { let a = []; try { a = JSON.parse(LS('sbMyEvs') || '[]'); } catch (e) { } return Array.isArray(a) ? a : []; }
function evRec(add) { let a = []; try { a = JSON.parse(LS('sbEvRec') || '[]'); } catch (e) { } a = (Array.isArray(a) ? a : []).filter(x => Array.isArray(x) && x[0] !== add && Date.now() - x[1] < 6 * 3600e3);
  if (add) LS('sbEvRec', JSON.stringify([...a, [add, Date.now()]].slice(-8))); return a.map(x => x[0]); }
function evMineAdd(eid) { LS('sbMyEvs', JSON.stringify([...evMine().filter(x => x !== eid), eid].slice(-5))); }
/* the last 36 hours, read once (league pages look for waiting league events) */
async function evOlder() { try { const s = await get(query(ref(db, 'events'), orderByChild('created'), startAt(evNow() - 36 * 3600e3))); return { ...(s.val() || {}), ...lobbyEvents }; } catch (e) { return lobbyEvents; } }
let amOwner = false;
function enterLobby() {
  if (BG) { if (cur || window.__bgOn) { window.__bgDone = 1; cur = null; unwatchAll(); } else { window.__bgOn = 1; openEvent(BG); } return; }   /* hidden frame: straight to its event, and finished when it leaves it */
  setTimeout(() => { step('lb'); stepPend(); newHint(); }, 500); setTimeout(ccSave, 6000);
  isOwner().then(v => { amOwner = v; try { psbOwner(v); } catch (e) { console.warn('sandbox', e); } drawLobby(); pureLate(); if (v) { try { if (ukey(me.name) === 'dw' && localStorage.getItem('sbLrOn') == null) localStorage.setItem('sbLrOn', '1');   /* liverelay: DW's browsers use DW's server from the next load */ localStorage.setItem('sbOwner', '1'); const g = $('gameHomeLink'); if (g) g.style.display = ''; } catch (e) { } } });   /* DW 2026-12-15: only the owner reaches the full game (index.html derbyonly) */
  hlLeave(); voiceLeave(); unwatchAll(); stayOff(); cur = null; stopPlay(); show('mRes', false); show('mWatch', false); try { rpUnwatch(); } catch (e) { } bpClose(); chW = null; if (wBox($('liveBox'))) tvUnwatch(); $('liveBox').dataset.k = '';
  ['vName', 'vEvent'].forEach(v => show(v, false)); show('vLobby');
  $('meName').textContent = me.name; $('meName').classList.toggle('lng', me.name.length > 7);
  setPresence(null); myStatsLoad(); bdgLoad();
  evWatch();
  const back = LS('sbLobbyEv'); if (back && !Q.get('event')) setTimeout(() => tryJoin(back), 300);   /* a reload puts you back in your event */
  PR.open = false; secUsers(false); prNeed(); prSync(); prCount();
  modWatch();
  lChatWatch(); watchers.push(() => { if (lChatOff) lChatOff(); lChatOff = null; });
  const ev = Q.get('event'); if (ev) { Q.delete('event');   /* DW 2026-12-16: an invite link joins once; Back to Lobby must not put you back in */
    history.replaceState(null, '', location.pathname + location.search.replace(/[?&]event=[^&]*/, '')); setTimeout(() => tryJoin(ev), 600); }
}
/* friends 2026-12-30: my friends stand first in the online lists, with a star */
const frFirst = l => [...l.filter(([u]) => frHas(u)), ...l.filter(([u]) => !frHas(u))], frStar = u => frHas(u) ? '⭐ ' : '';
function drawEvOn() { setTimeout(() => { try { markGone(); } catch (e) { } }, 0); if (!$('evOnList') || (playing && !peeking) || hrPrac) return; const ppl = PR.open ? frFirst(Object.entries(lobbyPeople)) : [];
  try { const inEv = cur && cur.data && cur.data.players || {};   /* DW 2026-12-16: the host could not see who was in the lobby from inside his event */
    $('evOnCount').textContent = PR.n == null ? '' : '(' + PR.n + ')';
    if (PR.open && !PR.fullOk) { rowKeep($('evOnList'), ['<span class="muted" style="background:none">Loading...</span>']); return; }
    rowKeep($('evOnList'), ppl.map(([u, p]) => '<span class="cu" data-u="' + esc(u) + '" data-n="' + esc(p.name) + '"' + (inEv[u] ? ' title="Already in this event"' : '') + '>' + (inEv[u] ? '✓ ' : '') + frStar(u) + bdg(u) + esc(p.name) + (u === me.uid ? ' (you)' : '') + ' <i class="doing">' + esc(doingTxt(p)) + '</i></span>')); } catch (e) { }
}
const evTip = { eid: null, cache: {} };
/* evrules 2026-12-26 (KeithMurrayLA: "make the rules for the derby viewable before having to join"): every event that isn't finished has a Rules button (phones have no hover box).
   It only reads the event: nobody joins until he presses the Join button at the bottom. */
const evCanJoin = e => e.status === 'open' && !e.drafting && !e.picked && !e.full && !e.shut;
const evBtnTxt = e => e.status === 'done' ? 'Results' : e.host === me.uid ? 'Open' : evCanJoin(e) ? 'Join' : 'View';
const rulesBtn = attr => '<button class="evRulesB" ' + attr + ' title="See the rules. This does not join the event.">📋 Rules</button>';
const LOSE = { compass: 'You keep hitting: losers drop to the place brackets', single: 'One loss and you are out', double: 'Two losses and you are out. The first loss drops you to the losers bracket', drop: 'Your first game decides it: win and you stay in the Championship bracket, lose and you drop to the Consolation bracket. Lose after that and you are out', rr: 'You keep hitting: everyone plays everyone once', mvy: 'One game, winner takes it' };
function evGlance(cfg, e, nP) { const su = cfg.setup || {}, br = isBr(cfg.fmt), room = maxUsers(cfg), kind = su.lball ? 'Longest Ball' : su.dist ? '10 Pitch Total Distance' : br ? (CP.KINDS[cfg.fmt] || 'Compass bracket') + (cfg.fmt === 'compass' && cfg.size ? ' of ' + cfg.size : '') : oneRd(cfg) && !e.hourly ? '1 round, winner takes all' : 'Round by Round Knockout';
  const T = turnOf(su), turn = su.lball ? lballN(cfg.pitches) + ' swings' : su.dist ? '10 pitches' : !T ? (cfg.pitches || 12) + ' pitches' : T.t ? Math.round(T.t / 60) + '-minute clock' : T.o + ' outs (any swing that isn\'t a homer is an out)';
  return [['Type', kind], ['Each turn', turn], ['If you lose', su.lball ? 'One round, so there is nothing to lose: the longest ball wins, home run or not. No bounces or rolls' : su.dist ? 'One round, so there is nothing to lose: the most total feet wins' : br ? LOSE[cfg.fmt] || LOSE.compass : oneRd(cfg) && !e.hourly ? 'One round: the top score wins it all. ' + ONE_TIE : 'The top scores move on each round, everyone else is out'],
    nP == null ? null : ['Players', nP + (e.status === 'running' ? ' playing' : ' in so far' + (room < 256 ? ', room for ' + room : ''))],
    ...(isPureCfg(cfg) ? pureRules(su.park).map(([, a, b]) => [b.replace(' a home run', ''), a + ': ' + b.toLowerCase()]) : []),
    ['Your hitter', isPureCfg(cfg) ? 'Your own hitter' : { draft: 'Players take turns picking', any: 'You pick anyone on the list' }[cfg.hitPick] || 'Random, from the list below'], (cfg.per | 0) > 1 ? ['Hitters each', String(cfg.per | 0)] : null].filter(Boolean)
    .map(([a, b]) => '<div class="rgL"><span>' + a + '</span><b>' + esc(b) + '</b></div>').join(''); }
/* one read of the database for the Rules box. On a phone the live connection can be dead for a minute without knowing it (back from another app, weak signal) and get() then waits
   with no end, so after 2 seconds the same thing is also asked over a plain web request; whichever answers first counts. No answer in 12 seconds = an error with a Try again button. */
function evRead(path) { return new Promise((ok, no) => { const ts = [];
  const end = f => v => { ts.forEach(clearTimeout); f(v); }, good = end(ok), bad = end(no), perm = x => /permission/i.test((x && (x.code || x.message)) || '');
  get(ref(db, path)).then(x => good(x.val()), x => { if (perm(x)) bad(x); });
  ts.push(setTimeout(async () => { try { const u = new URL(ref(db, path).toString() + '.json'), base = FIREBASE_CONFIG.databaseURL, ns = /[?&]ns=([^&]+)/.exec(base); if (ns) u.searchParams.set('ns', ns[1]);
    u.searchParams.set('auth', await auth.currentUser.getIdToken()); const q = await fetch(u, { cache: 'no-store' }); if (q.ok) good(await q.json()); else if (q.status === 401 || q.status === 403) bad(new Error('permission')); } catch (x) { } }, 2000));
  ts.push(setTimeout(() => bad(new Error('timeout')), 12000)); }); }
/* pre = { cfg, e, join }: an hourly derby nobody has joined yet, so it isn't in the database; join = null before its sign-ups open */
async function evRulesOpen(eid, pre) {
  evTipHide(); let m = $('mEvRules'); if (!m) { m = document.createElement('div'); m.id = 'mEvRules'; m.className = 'modal hide';
    m.innerHTML = '<div class="card" style="width:min(560px,100%)"><div style="display:flex;align-items:center;gap:10px"><h2 id="evRulesT" style="flex:1;margin:0;min-width:0;overflow-wrap:anywhere"></h2><button id="evRulesX" title="Close">✕ Close</button></div><div id="evRulesB"></div><div id="evRulesF"></div></div>'; document.body.appendChild(m);
    m.addEventListener('click', x => { if (x.target === m) show('mEvRules', false); }); $('evRulesX').onclick = () => show('mEvRules', false); }
  const e = pre ? pre.e : lobbyEvents[eid]; if (!e) return; const tok = evRulesOpen.tok = {};
  $('evRulesT').textContent = (e.hasPw ? '🔒 ' : '') + (e.name || 'Event'); $('evRulesB').innerHTML = '<div class="muted">Loading…</div>'; $('evRulesF').innerHTML = '';
  show('mEvRules'); m.querySelector('.card').scrollTop = 0;
  let cfg = pre && pre.cfg, nP = pre ? 0 : null, no = '', inIt = false, again = false;
  if (!pre) try { const g = p => evRead('eventData/' + eid + '/' + p), [c, ps] = await Promise.all([g('config'), g('players')]); nP = Object.keys(ps || {}).length; inIt = !!(ps || {})[me.uid];
    if (c && c.setup) { if (c.per > 1 && evCanJoin(lobbyEvents[eid] || {})) c.per = 1; /* oneper */ cfg = evTip.cache[eid] = c; } else no = 'The rules are not saved yet. Close this and try again in a moment.';
  } catch (x) { no = /permission/i.test((x && (x.code || x.message)) || '') ? 'This event has a password, so you can see its rules only after you type the password.' : 'The rules could not be loaded. Check your signal and try again.'; again = true; }
  if (evRulesOpen.tok !== tok) return;
  const pk = cfg && (cfg.setup || {}).park; let all = ''; if (!no) try { all = rulesHtml(cfg, e, null); } catch (x) { console.warn('evrules', x); }   /* a setting an old event saved that this lobby can't read: the summary still shows */
  $('evRulesB').innerHTML = no ? '<div style="margin:6px 0">' + esc(no) + '</div>' + (again && !/password/.test(no) ? '<button id="evRulesRe">Try again</button>' : '') : '<div class="rgBox">' + evGlance(cfg, e, nP) + '</div>' + (all ? '<h3 class="cond" style="font-size:19px;margin:14px 0 4px">All the settings</h3><div style="font-size:14px;line-height:1.55">• ' + all.replace(/<br\s*\/?>/g, '<br>• ') + '</div>' : '') +
    (pk && FIELD_PICS.has(pk) ? '<img src="' + fPic(pk) + '" alt="" style="display:block;width:100%;margin-top:10px;border-radius:6px;border:1px solid var(--line)">' : '');
  if ($('evRulesRe')) $('evRulesRe').onclick = () => evRulesOpen(eid);
  const now = lobbyEvents[eid] || e, go = pre ? pre.join : () => tryJoin(eid); if (!go) return;
  $('evRulesF').innerHTML = '<div class="muted">You have not joined. Looking at the rules never puts you in.</div><button id="evRulesGo" class="' + (evCanJoin(now) ? 'go' : '') + '">' + (inIt ? 'Go to this derby' : evBtnTxt(now) === 'Join' ? 'Join this derby' : evBtnTxt(now)) + '</button>';
  if (inIt || now.host === me.uid) $('evRulesF').firstChild.remove();
  $('evRulesGo').onclick = () => { show('mEvRules', false); go(); };
}
{ const c = document.createElement('style'); c.textContent = '.evRulesB{font-size:13px;padding:6px 12px;margin-top:6px}.rgBox{border:2px solid var(--gold);border-radius:10px;padding:4px 12px;margin-top:6px}.rgL{display:flex;gap:12px;padding:7px 0;border-top:1px solid var(--line);font-size:15px;line-height:1.35}.rgL:first-child{border-top:0}.rgL span{flex:0 0 88px;color:var(--dim)}.rgL b{flex:1;min-width:0}' +
  '#evRulesF:not(:empty){position:sticky;bottom:-16px;margin:12px -16px -16px;padding:10px 16px 14px;background:var(--panel);border-top:1px solid var(--line);display:flex;align-items:center;gap:12px}#evRulesF .muted{flex:1;font-size:13px}#evRulesF button{margin-left:auto;font-size:17px;padding:10px 18px}'; document.head.appendChild(c); }
/* rulestip 2026-12-27 (DW: "tell phone and pad users ... remind them once a day when they get to the lobby"): one line at the top of the main lobby on phones and iPads, once a day per device.
   Never over the sign-up form, an event, a turn or another pop-up; OK, the Rules button or going somewhere else closes it. */
let rulesSay = null;   /* rulesvoice 2026-12-27 (DW: "Brodie could also give phone users the reminder to tap rules"): Brodie says it once a day too. Phones block sound until the first tap, so a blocked line is said on the next tap that isn't on a button or an event */
{ const day = () => new Date().toDateString(); let el = null, last = '', said = ''; const off = () => { if (el) { el.remove(); el = null; } };
  const free = () => inLobby() && !playing && !hrPrac && !cur && !document.querySelector('.modal:not(.hide)') && !['nsBan', 'pmBox', 'lgAskBox', 'brCap'].some(i => $(i));
  const isSaid = () => said === day() || LS('sbRulesSay') === day(), setSaid = () => { said = day(); LS('sbRulesSay', said); };
  rulesSay = async () => { if (isSaid() || !free()) return; await brQuiet(); if (isSaid() || !free()) return; BRL.no = ''; await brPlay0('lg_rules'); if (BRL.no !== 'lg_rules') setSaid(); };
  const tap = e => { try { const t = e.target; if (isSaid() || !t || !t.closest) return; if (t.closest('.evRulesB')) return setSaid();   /* he found the button himself */
    if ((last !== day() && LS('sbRulesTip') !== day()) || !free() || (t.closest('button,a,input,select,.ev') && !t.closest('#rulesTipOk'))) return; brSay('lg_rules'); } catch (e) { } };
  if (window.__lbMob && !BG) ['touchend', 'click'].forEach(n => document.addEventListener(n, tap, { capture: true, passive: true }));
  if (window.__lbMob && !BG) setInterval(() => { try { if (el) { if (!free()) off(); return; }
    if (last === day() || LS('sbRulesTip') === day() || !free() || !document.querySelector('#evList .evRulesB')) return; last = day(); LS('sbRulesTip', last);
    el = document.createElement('div'); el.id = 'rulesTip'; el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;left:12px;right:12px;margin:0 auto;max-width:560px;top:calc(env(safe-area-inset-top)*1.35 + 12px);z-index:48;display:flex;align-items:center;gap:12px;background:#0f1722;border:2px solid var(--gold);border-radius:12px;padding:12px 14px;color:#fff;font-size:16px;line-height:1.35;box-shadow:0 8px 30px rgba(0,0,0,.6)';
    el.innerHTML = '<div style="flex:1">Press the <b style="color:var(--gold);white-space:nowrap">📋 Rules</b> button next to each open tournament to see that tournament\'s rules.</div><button class="go" id="rulesTipOk">OK</button>'; document.body.appendChild(el); $('rulesTipOk').onclick = off; if (!isSaid()) brSay('lg_rules');
  } catch (e) { } }, 1000); }
/* camask 2026-12-29 (MSGASports, INNIRTS; DW: "Fix the ball flight on computer and phone"): v1049 saved Ball flight as "off" over what players had picked, and nobody can tell those from the ones who
   turned it off themselves. So every device that has it off is asked once, on the main lobby only (sbCamAsk). Yes = the field camera follows the ball, on computers, phones and iPads. */
{ const free = () => inLobby() && !playing && !hrPrac && !cur && !document.querySelector('.modal:not(.hide)') && !['nsBan', 'pmBox', 'lgAskBox', 'brCap', 'rulesTip'].some(i => $(i));
  let n = 0; const done = v => { LS('sbCamAsk', '1'); if (v) LS('sbFollowCam', '1'); show('mCam', false); };
  const iv = BG ? 0 : setInterval(() => { try { const m = $('mCam'), up = m && !m.classList.contains('hide');
    if (LS('sbCamAsk') || LS('sbFollowCam') === '1' || LS('sbFollowCam') === 'zoom') { if (up) show('mCam', false); if (LS('sbCamAsk')) clearInterval(iv); return; }
    if (up) { if (playing || cur || hrPrac) show('mCam', false); return; }   /* a derby opened: asked again back in the lobby */
    if (LS('sbFollowCam') !== '0' || !free()) { n = 0; return; } if (++n < 3) return; n = 0;
    if (!m) { const d = document.createElement('div'); d.id = 'mCam'; d.className = 'modal hide'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'camT');
      d.innerHTML = '<div class="card" style="width:min(460px,100%);text-align:center"><h2 id="camT" style="margin:0 0 10px">⚾ Follow the ball?</h2><div style="font-size:18px;line-height:1.4">After you hit it, should the camera follow your ball? Right now it stays at home plate.</div>' +
        '<div style="display:flex;gap:12px;margin-top:18px"><button class="go" id="camY" style="flex:1;font-size:20px;padding:12px">Yes, follow it</button><button id="camN" style="flex:1;font-size:20px;padding:12px">No, stay home</button></div><div class="muted" style="font-size:14px;margin-top:12px">' +
        'Change it any time with the Ball flight button at the top of the game.</div></div>'; document.body.appendChild(d); $('camY').onclick = () => done(true); $('camN').onclick = () => done(false); }
    show('mCam'); } catch (e) { } }, 1000); }
/* DW 2026-12-16: the box stuck over the batter screen (the row it belonged to was redrawn or clicked, so mouseleave never came).
   Hide it on any click, and every 300 ms unless the mouse is really over an event row on the visible lobby screen. */
const evTipHide = () => { evTip.eid = null; const t = $('evTip'); if (t) t.style.display = 'none'; };
/* Lobby 236 (iPhone report 12-18 "it just said the rules, couldn't join"): a tap on a phone/iPad fires mouseenter, so the rules box opened right over the Join button
   and stayed (the row keeps :hover after a tap; taps on the box don't close it). The hover box is for a real mouse only; any touch closes it. */
const evTipOk = () => !window.__lbMob && !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
document.addEventListener('touchstart', () => evTipHide(), { capture: true, passive: true });
document.addEventListener('mousedown', e => { if (e.target && e.target.closest && e.target.closest('#evTip')) return; evTipHide(); }, true);   /* DW 2026-12-18: the box can be hovered and scrolled */
setInterval(() => { const t = $('evTip'); if (!t || t.style.display === 'none') return; const v = $('vLobby'), row = document.querySelector('#evList .ev:hover'), onTip = t.matches(':hover') || Date.now() < (evTip.grace || 0);
  let busy = true; try { busy = !!(playing || hrPrac); } catch (e) { }
  if (busy || (!row && !onTip) || !v || v.classList.contains('hide') || v.offsetParent === null || (row && evTip.eid && row.dataset.eid && row.dataset.eid !== evTip.eid)) evTipHide(); }, 300);
/* taphold 2026-12-26 (DW: "rules for the tourny aren't loading"): the events list is drawn again every time anyone comes, goes or changes screen. With 100+ people that often fell
   between finger down and finger up, the pressed button was gone and nothing happened. A redraw now waits until the press is over (1.5 s at most). */
const lbTap = { at: 0, due: false, up: 0 };
const lbTapOff = ms => { clearTimeout(lbTap.up); lbTap.up = setTimeout(() => { lbTap.at = 0; if (lbTap.due) { lbTap.due = false; drawLobby(); } }, ms); };
document.addEventListener('pointerdown', e => { if (e.target && e.target.closest && e.target.closest('#evList')) { lbTap.at = Date.now(); lbTapOff(1500); } }, { capture: true, passive: true });
document.addEventListener('pointerup', () => { if (lbTap.at) lbTapOff(400); }, { capture: true, passive: true });
document.addEventListener('pointercancel', () => { if (lbTap.at) lbTapOff(0); }, { capture: true, passive: true });
/* rowkeep 2026-12-30 (SJonesJr, phone: "it glitches a little while sitting there and names will show double and go away"): the lists of names were thrown away and made new every
   time anything about anybody online changed, every few seconds, even when the list was exactly the same. On a phone the old names could still be on the screen
   for a moment under the new ones. Now a line that has not changed stays as it is; only changed lines are made new. rows = one piece of HTML (one element) per line. */
function rowKeep(el, rows, pre = '') { const had = new Map(); for (const x of [...el.children]) { if (x.classList.contains('hrRow')) continue; const k = x.__rk; if (k == null || had.has(k)) x.remove(); else had.set(k, x); }
  for (const n of [...el.childNodes]) if (n.nodeType !== 1) n.remove();
  let at = el.firstElementChild; const skip = () => { while (at && at.classList.contains('hrRow')) at = at.nextElementSibling; }, seen = {}; skip();
  for (const h of rows) { const n = seen[h] = (seen[h] | 0) + 1, k = pre + n + '|' + h; let x = had.get(k); if (x) had.delete(k); else { const t = document.createElement('template'); t.innerHTML = h; x = t.content.firstElementChild; if (!x) continue; x.__rk = k; }
    if (x === at) { at = at.nextElementSibling; skip(); } else el.insertBefore(x, at); }
  for (const x of had.values()) x.remove(); }
function drawLobby() { if (lbTap.at) { lbTap.due = true; return; }
  if (window.__phOn || hrPrac || (playing && !SIM && !peeking)) return;   /* DW 12-20: no lobby list redraws during a turn (same as Hit Now) */
  { let hc = $('hostCall'); if (!hc) { hc = document.createElement('div'); hc.id = 'hostCall'; const pr = $('playRow'); if (pr) pr.before(hc); }   /* DW 2026-12-16: the host must know his event needs him */
    const mine = Object.entries(lobbyEvents || {}).find(([k, e]) => e && e.host === me.uid && e.status === 'running' && (!e.by || e.by === me.uid) && !e.hourly);   /* DW 12-21: an event your browser only keeps moving (automatic) is not yours to host: no banner */
    hc.innerHTML = mine ? '<button class="go pulseGo" id="hostCallGo" style="width:100%;font-size:18px;padding:12px;margin-bottom:10px">⚠ You are hosting "' + esc(mine[1].name || 'your event') + '". Go back to it so it can move on ▶</button>' : '';
    if (mine) $('hostCallGo').onclick = () => tryJoin(mine[0]); }   /* DW 2026-12-16: nothing to redraw behind Hit Now */
  const ppl = frFirst(Object.entries(lobbyPeople)); frDraw();
  { let b = $('onTg'); if (!b) { b = document.createElement('button'); b.id = 'onTg'; b.type = 'button'; b.style.cssText = 'margin:0 0 8px;font-size:14px;padding:5px 12px'; b.onclick = () => prShow(!PR.open); $('onList').before(b); }
    const t = PR.open ? 'Hide who is online ▴' : 'See who is online ▾'; if (b.textContent !== t) b.textContent = t; b.setAttribute('aria-expanded', PR.open); show('onList', PR.open); }
  $('onCount').textContent = [PR.n == null ? '' : PR.n + ' online', SITE && SITE.reg ? Number(SITE.reg).toLocaleString('en-US') + ' registered' : ''].filter(Boolean).join(' / ').replace(/^(.+)$/, '($1)');   /* DW 12-18: online / registered */
  rowKeep($('onList'), !PR.open ? [] : !PR.fullOk ? ['<span class="muted" style="background:none">Loading...</span>'] : ppl.map(([u, p]) => '<span class="cu" data-u="' + esc(u) + '" data-n="' + esc(p.name) + '">' + frStar(u) + bdg(u) + (MODS[ukey(p.name || '')] ? '🛡 ' : '') + esc(p.name) + (u === me.uid ? ' (you)' : '') + ' <i class="doing">' + esc(doingTxt(p)) + '</i></span>'));
  drawEvOn();
  const now = Date.now();
  /* DW 2026-12-16: waiting events with nobody on them (the host left) clutter the list: hide them after 3 minutes (the host and the owner still see them) */
  const empty = (eid, e) => { if (schedOpen(e) && evNow() < +e.startAt + 900e3) return false; const gone = !!(EVHB[eid] || {}).gone;   /* onlist: evAlive() */
    if (e.status === 'open') return gone && !e.hourly && now - (e.created || now) > (window.__lbEmptyOpen || 180e3);   /* hourly: players wait in the main lobby */
    if (e.status === 'running') return gone;   /* DW 12-17: everyone left a running event: hide it after 5 minutes with nobody on its page */
    return false; };
  if (amMod()) for (const [eid, e] of Object.entries(lobbyEvents)) if (e && (e.status === 'open' || e.status === 'running') && empty(eid, e)) closeEmpty(eid, e);
  let evs = Object.entries(lobbyEvents).filter(([eid, e]) => e && evSee(eid, e) && !(empty(eid, e) && e.host !== me.uid && !amOwner && !amMod()) && (e.status === 'open' || e.status === 'running') && !['bp', 'psb'].includes(e.kind) && (now - (e.created || now)) < (e.status === 'open' ? 36 : 6) * 3600e3)   /* DW 2026-12-14: events left running from last night still showed: an event under way hides after 6 hours. DW 2026-12-27: no finished events here at all */
    .sort((a, b) => { const soon = e => schedOpen(e) && evNow() < +e.startAt ? 1 : 0, mine = e => e.host === me.uid && (e.status === 'open' || e.status === 'running'); return (soon(a[1]) - soon(b[1])) || (soon(a[1]) ? a[1].startAt - b[1].startAt : 0) || (mine(b[1]) - mine(a[1])) ||  (!!(b[1].live && b[1].live.uid) - !!(a[1].live && a[1].live.uid)) || (b[1].created || 0) - (a[1].created || 0); });
  const inEv = eid => ppl.filter(([, p]) => p.ev === eid).length;
  rowKeep($('evList'), (evs.length ? evs.map(([eid, e]) =>
    '<div class="ev' + (e.pure ? ' evPure' : '') + '"' + (e.pure ? ' title="A Perfect Swing event: home runs come only from your swing. The rules show before you are in."' : '') + (e.official ? ' style="border-color:#ffd13a"' : '') + '><div class="nm"><b>' + (e.hourly ? '⏰ ' : e.official ? '🏆 OFFICIAL · ' : e.pracEv ? 'PRACTICE · ' : '') + (e.pure ? '<span class="evPureT">⚡ PERFECT SWING</span> ' : '') + (e.hasPw ? '🔒 ' : '') + esc(e.name) + '</b><div class="sub">' + (e.hourly && e.status === 'open' ? hrSub(e) + ' · ' : keepHost(e) ? 'Host ' + esc(e.byName) + ' · ' : e.hourly || (e.by && e.host !== e.by) ? 'Automatic · ' : 'Host ' + esc(e.hostName) + ' · ') + (schedOpen(e) ? whenHtml(e) + ' · ' : '') + (evHid(e) ? hidHtml(e) + ' · ' : '')   /* DW 12-21: a player never shows as having taken over */ +
    [e.pn ? e.pn + (e.status === 'open' ? ' joined' : e.pn === 1 ? ' player' : ' players') : '', PR.fullOk && PR.open ? inEv(eid) + ' here now' : ''].filter(Boolean).join(' · ') + (empty(eid, e) ? ' · <span style="color:#f5c26b">nobody here, hidden from players</span>' : '') + '</div>' + (e.status === 'done' ? '' : rulesBtn('data-rules="' + esc(eid) + '"')) + '</div>' +
    (e.live && e.live.uid && e.status !== 'done' ? '<button class="go" style="background:#c8102e;border-color:#c8102e;color:#fff" data-live="' + eid + '">🔴 ' + (e.live.step === 'practice' ? 'Watch ' + esc(e.hostName || '') + ' live' : 'Watch the hit-off live') + '</button>' : '') +
    '<span class="evAct"><button class="' + (evCanJoin(e) ? 'go' : '') + '" data-eid="' + eid + '">' + evBtnTxt(e) + '</button><small>' + (e.status === 'open' && e.drafting ? 'Picking hitters' : e.status === 'open' && e.picked ? 'Hitters picked, full' : e.status === 'open' && e.full ? 'Draft full' : e.status === 'open' && e.shut ? 'Closed to new players' : { open: schedOpen(e) && evNow() < +e.startAt ? 'Scheduled' : 'Waiting to start', running: 'Under way', done: 'Finished' }[e.status] || '') + '</small></span>' +   /* DW 12-19: status under the button */
    (e.host === me.uid && e.status === 'open' && !e.hourly && !e.drafting ? '<button data-edit="' + eid + '" title="Change your event before it starts">✏ Edit</button>' : '') +
    ((e.host === me.uid && (e.status || 'open') === 'open' && !e.hourly && !delLocked(e, e.pn)) || amOwner ? '<button class="red" data-del="' + eid + '" title="Delete this event for everyone">Delete</button>' : '') + '</div>')
    : ['<div class="muted" style="padding:12px 0">No events yet. Create one, or wait for the host to make one.</div>']).map(h => h.replace(/ · <\/div>/g, '</div>')));
  try { hrListRow(); } catch (x) { console.warn('hourly row', x); }   /* DW 12-20: the upcoming hourly derby */
  $('evList').querySelectorAll('button[data-eid]').forEach(b => b.onclick = () => tryJoin(b.dataset.eid));
  $('evList').querySelectorAll('button[data-rules]').forEach(b => b.onclick = () => evRulesOpen(b.dataset.rules));
  $('evList').querySelectorAll('button[data-edit]').forEach(b => b.onclick = () => editFrom(b.dataset.edit));
  /* DW 2026-12-16: hover an event to see what it's all about before joining */
  $('evList').querySelectorAll('.ev').forEach(row => { const b = row.querySelector('button[data-eid]'); if (!b) return; const eid = b.dataset.eid;
    row.onmouseenter = async () => { if (!evTipOk()) return; evTip.eid = eid; let cfg = evTip.cache[eid]; if (!cfg) { try { cfg = (await get(ref(db, 'eventData/' + eid + '/config'))).val() || {}; if (cfg.per > 1 && evCanJoin(lobbyEvents[eid] || {})) cfg.per = 1; /* oneper */ if (cfg.setup) evTip.cache[eid] = cfg;   /* DW 12-19: don't keep an empty box when hovered before the event's settings were saved */ } catch (e) { return; } }
      let sos = null; try { const g = p => get(ref(db, 'eventData/' + eid + '/' + p)).then(x => x.val()).catch(() => null); if ((lobbyEvents[eid] || {}).status !== 'open') { const [er, sof] = await Promise.all([g('state/er'), g('state/sof')]); sos = sofFix({ er, sof }, er || sof ? null : await g('elo')); }   /* DW 12-24: the same fixed number as on the event page */
        if (!sos) { const ps = (await get(ref(db, 'eventData/' + eid + '/players')).catch(() => null))?.val() || {}; sos = await sosLoad(Object.keys(ps), sofK(cfg, lobbyEvents[eid])); } } catch (er) { }
      if (evTip.eid !== eid || playing || hrPrac || !row.isConnected || !row.matches(':hover')) return; const t = $('evTip'), r = row.getBoundingClientRect(), e = lobbyEvents[eid] || {};
      t.innerHTML = '<div style="color:var(--gold);font-weight:700;margin-bottom:4px">' + esc(e.name || '') + '</div>' + rulesHtml(cfg, e, sos).replace(/<br\s*\/?>/g, '<br>• ').replace(/^/, '• ');
      { const pk = ((cfg.setup || {}).park); if (pk && FIELD_PICS.has(pk)) t.insertAdjacentHTML('beforeend', '<img src="' + fPic(pk) + '" alt="" style="display:block;width:360px;max-width:100%;margin-top:8px;border-radius:6px;border:1px solid var(--line)">'); }   /* DW 2026-12-18: the field picture right in the hover box (the box can't be hovered itself) */
      t.style.display = 'block'; const w = t.offsetWidth, h = t.offsetHeight; let x = r.right + 10, y = r.top; if (x + w > innerWidth - 8) x = Math.max(8, r.left - w - 10); if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - h - 8); t.style.left = x + 'px'; t.style.top = y + 'px'; const im = t.querySelector('img'); if (im && !im.complete) im.onload = () => { if (t.style.display === 'none') return; const h2 = t.offsetHeight; if (y + h2 > innerHeight - 8) t.style.top = Math.max(8, innerHeight - h2 - 8) + 'px'; }; };
    row.onmouseleave = () => { evTip.grace = Date.now() + 600; const k = evTip.eid; setTimeout(() => { const t = $('evTip'); if (evTip.eid === k && t && !t.matches(':hover') && !document.querySelector('#evList .ev:hover')) evTipHide(); }, 600); }; });   /* DW 2026-12-18: 0.6 s to move the mouse into the box */
  $('evList').querySelectorAll('button[data-live]').forEach(b => b.onclick = () => openWatch(b.dataset.live));
  drawWatch();
  $('evList').querySelectorAll('button[data-del]').forEach(b => b.onclick = () => deleteEvent(b.dataset.del, (lobbyEvents[b.dataset.del] || {}).name));
}

/* ---------- create ---------- */
let editEid = null;
/* DW 2026-12-11: once an event is made, nobody (host included) may change the wind or the rules. Edit keeps name, password, hitters, sound. */
const RULE_IDS = ['cPitches', 'cTurn', 'cCls', 'cFmt', 'cSize', 'cCut2', 'cCutF', 'cRounds', 'cPark', 'cBall', 'cPitcher', 'cWind', 'cDir', 'cMph', 'cChg', 'cDate', 'cSame', 'cStrikes', 'cMoney', 'cExtra', 'cBonus'];
function lockRules(on) { document.querySelectorAll('#cCutsBox .cCut').forEach(x => x.disabled = on); RULE_IDS.forEach(id => { const e = $(id); if (e) { e.disabled = on; e.title = on ? 'Locked: the wind and the rules cannot change now.' : (e.title || '').replace(/^Locked:.*$/, ''); } });
  let n = $('cLockNote'); if (!n) { n = document.createElement('div'); n.id = 'cLockNote'; n.className = 'muted'; n.style.cssText = 'font-size:13px;margin:0 0 8px;color:#f5c26b'; $('cName').parentNode.insertAdjacentElement('afterend', n); }
  n.textContent = on ? 'The hitters are picked, so the wind and the rules are locked now. You can still change the name, password and hitter list.' : ''; n.style.display = on ? '' : 'none'; }
/* DW 2026-12-16: Round by Round = pick how many rounds, then how many move on after each round */
function cutsOf(cfg) { return Array.isArray(cfg.cuts) ? cfg.cuts.map(x => x | 0) : [cfg.cut2 | 0, cfg.cutF | 0]; }
/* DW 2026-12-22: "By percent" = 20% out after round 1, 35% after round 2, then 50% a round until 6 or fewer are left (the final). Set by how many are in at the start: 74 -> 59, 38, 19, 10, 5; 20 -> 16, 10, 5; 10 -> 8, 5. At least one is cut, so 3 to 6 players still get a round 1 */
function pctCuts(n) { const c = []; let k = n; for (let i = 0; k > 2 && (i === 0 || k > 6); i++) { k = Math.min(k - 1, Math.round(k * (i === 0 ? 80 : i === 1 ? 65 : 50) / 100)); c.push(k); } return c; }
/* DW 2026-12-24: named round choices. Each number is the share who make the next round, worked out from how many are in at the start (half rounds up); at least one is out each round and the final never has fewer than 2.
   cfg.cutPct is the key, or true for the older "By percent". 13 players: Marathon 13, 12, 9, 5, 3, 2; Standard 13, 10, 7, 4; Quick 13, 7, 4; Sudden death 13, 4 */
const CUTS = { mar: { n: 'Marathon', p: [90, 75, 60, 50, 50] }, std: { n: 'Standard', p: [80, 65, 50] }, fast: { n: 'Fast Track', p: [75, 50, 50] }, big: { n: 'Big Cut', p: [65, 50, 50] }, quick: { n: 'Quick', p: [50, 50] }, sd: { n: 'Sudden Death', top: 4 } };
const cutKey = v => v === true || v === '1' || v === 'pct' ? 'pct' : CUTS[v] ? v : '';   /* 'pct' = the older By percent */
const cutVal = k => k === 'pct' ? true : CUTS[k] ? k : null;   /* what is saved in cutPct */
/* DW 12-24: every choice is a name and the percent cut each round, nothing longer. 'half' = the hourly half cut (hrHalves) */
const cutShort = k => k === 'pct' ? 'Final Six: 20/35% cut, then 50% down to 6' : k === 'half' ? 'Final Four: 50% cut each round down to 4' : CUTS[k].n + ': ' + (CUTS[k].top ? 'top ' + CUTS[k].top + ' make the final' : CUTS[k].p.map(x => 100 - x).join('/') + '% cut');
/* DW 12-24 (his qualifier of 67 on Standard: 67, 54, 35, 18 = 18 in the final): the number of rounds follows the field. When a choice's cuts are used up and more than FINAL_MAX are still in,
   its last cut (50%) repeats: Standard 67, 54, 35, 18, 9, 5, 3; 40 -> 32, 21, 11, 6, 3; 13 -> 10, 7, 4 as before */
const FINAL_MAX = 4;   /* DW picked 4 or fewer, 12-24 */
function cutsFor(k, n) { const C = CUTS[k]; if (!C) return pctCuts(n); if (C.top) return n > C.top ? [C.top] : n > 2 ? [2] : [];
  const c = []; let x = n; for (let i = 0; x > (i < C.p.length ? 2 : FINAL_MAX); i++) { const q = C.p[Math.min(i, C.p.length - 1)]; x = Math.max(2, Math.min(x - 1, Math.floor((x * q + 50) / 100))); c.push(x); } return c; }
/* oneround 2026-12-30 (DW: "1 round, winner takes all with 3 and 1 pitch hitoffs"): no cuts at all, so round 1 is the final round. Saved as an empty cuts list (an older page plays it the same way); the choice is 'one', because '1' is an old key of By percent.
   A tie for first is the title hit-off hostAdvance1 already has: 3 pitches each, then 1 pitch each until someone wins. Total Distance and Longest Ball are one round too, with their own words. */
const ONE_TIE = 'A tie for first = a hit-off: 3 pitches each, then 1 pitch each until someone wins', oneRd = cfg => !!cfg && !isBr(cfg.fmt) && !cfg.cutPct && !cutsOf(cfg).some(c => c > 0) && !(cfg.setup || {}).dist && !(cfg.setup || {}).lball;
function planFor(cfg, n) { const p = [n]; for (const c of cfg.cutPct ? cutsFor(cutKey(cfg.cutPct), n) : cutsOf(cfg)) if (c > 0 && c < p[p.length - 1]) p.push(c); return p; }
function cutsDraw(vals) { const box = $('cCutsBox'); if (isPct()) { box.innerHTML = '<div class="muted" style="font-size:13px;max-width:460px;align-self:end">' + [10, 20, 40, 70].map(n => n + ' players: ' + [n, ...cutsFor($('cRounds').value, n)].join(' → ')).join('<br>') + '</div>'; return; }
  if ($('cRounds').value === 'one') { box.innerHTML = '<div class="muted" style="font-size:13px;max-width:460px;align-self:end">Everyone hits one round and the top score wins it all. ' + ONE_TIE + '.</div>'; return; }
  const k = parseInt($('cRounds').value) || 3; const old = vals || [...box.querySelectorAll('.cCut')].map(x => parseInt(x.value) || 0);
  let d = []; for (let i = k - 2, v = 2; i >= 0; i--, v *= 2) d[i] = v; if (old.length === k - 1) d = old; else if (old.length) { const t = old.slice(-(k - 1)); d = d.slice(0, k - 1 - t.length).concat(t); }
  box.innerHTML = '<div title="Round 1 is everyone who joins the event"><label>Round 1</label><input type="text" value="Everyone" disabled style="opacity:.75"></div>' + d.map((v, i) => '<div><label>' + (i === k - 2 ? 'Make the finals (top)' : 'Make round ' + (i + 2) + ' (top)') + '</label><input class="cCut" type="number" min="1" max="64" value="' + v + '"></div>').join(''); }
function isPct() { return !!cutKey($('cRounds').value); }
function roundsSet(cs, pct) { $('cRounds').value = cutKey(pct) ? cutKey(pct) : cs.some(c => c > 0) ? String(Math.min(6, Math.max(2, cs.length + 1))) : 'one'; cutsDraw(cs); }
$('cRounds').onchange = () => cutsDraw();
function cutsVal() { return [...document.querySelectorAll('#cCutsBox .cCut')].map(x => Math.max(0, parseInt(x.value) || 0)); }
/* DW 2026-12-16: one open or running event per host (owner exempt) */
function myLiveEvent() { const now = Date.now(); return Object.entries(lobbyEvents || {}).find(([, e]) => e && !(schedOpen(e) && +e.startAt > evNow() + 1800e3) && (e.host === me.uid || (e.by === me.uid && srvRuns(e))) && (e.status === 'open' || e.status === 'running') && !['bp', 'psb'].includes(e.kind) && (now - (e.created || now)) < (e.status === 'open' ? 36 : 6) * 3600e3); }
$('haveX').onclick = () => show('mHave', false);
/* top picks 2026-12-23 (DW): the Quick picks box over a hitter list: best home run hitters in the first row, all / Legends / clear in the second. One pick at a time: a tick picks only those hitters and clears the other boxes.
   Any other change to the list clears the boxes. The top picks count only hitters who can be picked right now, so with a class division it is the best 10 or 20 of that class, and the Legends never count. */
const LEGENDS = () => (TEAMS.find(t => t[0] === 'Legends') || [0, []])[1];
const topOf = (n, side) => can => HR_RANK.filter(h => can.includes(h) && !LEGENDS().includes(h) && (!side || BATS[h] === side)).slice(0, n);
const BAT_CO = BATM.BAT_CO || {}, BAT_COS = Object.keys(BAT_CO);
/* pickall 2026-12-27 (DW): "Pick all" is a drop-down: every hitter, the power hitters (all, or one class) or one team. The Legends never count as power hitters, like in the top picks. */
const powerTo = last => new Set(HR_RANK.slice(0, HR_RANK.indexOf(last) + 1).filter(h => !LEGENDS().includes(h)));
const POWER = powerTo(BATM.POWER_TO), POWER_TOP = powerTo(BATM.POWER_TOP_TO);
/* the two drop-downs: [heading, [[value, text, names => the ones it picks]]] */
const PICK_ALL = [['', [['all', 'Every hitter', can => can]]],
  ['Power hitters', !POWER.size ? [] : [['top', 'Top power hitters', can => can.filter(h => POWER_TOP.has(h))], ['p', 'All power hitters', can => can.filter(h => POWER.has(h))], ...['Major', 'AA', 'A', 'B'].map(c => ['p' + c, c + ' power hitters', can => can.filter(h => POWER.has(h) && clsOf(h) === c)])]],
  ['One team', TEAMS.map(([t, ns]) => ['t' + t, t, can => can.filter(h => ns.includes(h) && !NOT_IN_TEAM_ALL.has(h))])]].filter(g => g[1].length);
const PICK_BAT = [['', BAT_COS.map(c => [c, c, can => can.filter(h => BAT_CO[c].includes(h))])]];
const TOP_PICKS = [
  [['t20', 'Top 20', 'Picks only the 20 best home run hitters', topOf(20)], ['t30', 'Top 30', 'Picks only the 30 best home run hitters', topOf(30)], ['t40', 'Top 40', 'Picks only the 40 best home run hitters', topOf(40)],
    ['l10', 'Top 10 lefties', 'Picks only the 10 best home run lefties', topOf(10, 'L')], ['r10', 'Top 10 righties', 'Picks only the 10 best home run righties', topOf(10, 'R')]],
  [['noleg', 'Pick all but Legends', 'Picks every hitter except the Legends (Tucker, Macenko, Helmer)', can => can.filter(h => !LEGENDS().includes(h))], ['leg', 'Only Legends', 'Picks only the Legends (Tucker, Macenko, Helmer)', can => can.filter(h => LEGENDS().includes(h))]]];
function topPicks(id, cls, before, after) { let d = $(id); if (!d) { d = document.createElement('div'); d.id = id; d.className = 'dOnly topPk'; d.style.cssText = 'margin:6px 0;padding:7px 10px;border:1px solid var(--gold);border-radius:8px;width:fit-content;max-width:100%;box-sizing:border-box';
    const row = r => r.map(([k, t, tip]) => '<label style="display:flex;gap:6px;align-items:center;margin:0;color:var(--ink);cursor:pointer" title="' + tip + '. Clears the other boxes."><input type="checkbox" data-k="' + k + '" style="width:auto;margin:0"> ' + t + '</label>').join('');
    d.innerHTML = TOP_PICKS.map((r, i) => '<div style="display:flex;gap:6px 16px;flex-wrap:wrap;align-items:center' + (i ? ';margin-top:8px' : '') + '">' + (i ? '<select id="' + id + 'All" data-all style="width:auto;max-width:100%" title="Picks every hitter, only the top power hitters (a home run in at least 25 of 100 at-bats on baseball fields), all the power hitters (at least 15 of 100) or those of one class, or one whole team. Clears the other boxes."></select>' : '<b style="color:var(--gold)">Quick picks</b>') + row(r) + (i ? '<button type="button" data-clear style="padding:3px 10px;font-size:13px" title="Untick every hitter">Clear all</button>' : '') + '</div>').join('') +
      /* batco 2026-12-27 (DW): only the hitters who swing one company's bats */
      (BAT_COS.length ? '<div style="display:flex;gap:6px 10px;flex-wrap:wrap;align-items:center;margin-top:8px"><label for="' + id + 'Bat" style="margin:0;color:var(--ink)">Bat company</label><select id="' + id + 'Bat" data-bat style="width:auto;max-width:100%" title="Picks only the hitters who swing this company\'s bats. Clears the other boxes."></select></div>' : '');
    before.parentNode.insertBefore(d, before); }
  const all = () => [...document.querySelectorAll('.' + cls)], bx = [...d.querySelectorAll('input')], can = () => [...new Set(all().filter(x => !x.disabled).map(x => x.value))];
  const sel = [['[data-all]', PICK_ALL, 'Pick all...'], ['[data-bat]', PICK_BAT, 'Any bat']].map(([q, g, none]) => ({ el: d.querySelector(q), g, none })).filter(x => x.el);
  /* each choice says how many hitters it can pick right now (class division, practice only); none = greyed out */
  const fill = () => { const c = can(); sel.forEach(x => { const h = '<option value="">' + x.none + '</option>' + x.g.map(([t, os]) => { const o = os.map(([v, n, f]) => { const k = f(c).length; return '<option value="' + esc(v) + '"' + (k ? '' : ' disabled') + '>' + esc(n) + ' (' + k + ')</option>'; }).join(''); return t ? '<optgroup label="' + esc(t) + '">' + o + '</optgroup>' : o; }).join('');
    if (x.h !== h) { const v = x.el.value; x.el.innerHTML = x.h = h; x.el.value = v; } }); };
  const clear = but => { bx.forEach(b => { if (b !== but) b.checked = false; }); sel.forEach(x => { if (x.el !== but) x.el.value = ''; }); };
  const off = () => { clear(); fill(); setTimeout(fill); }; sel.forEach(x => { x.el.onfocus = fill; }); off();   /* again a moment later: a class change greys hitters out after this runs */
  const put = names => { all().forEach(x => { x.checked = !x.disabled && names.includes(x.value); }); if (after) after(); };
  d.onchange = e => { e.stopPropagation(); const b = e.target, x = sel.find(x => x.el === b); clear(b);
    const f = x ? (x.g.flatMap(g => g[1]).find(o => o[0] === b.value) || [])[2] : b.checked && TOP_PICKS.flat().find(t => t[0] === b.dataset.k)[3]; put(f ? f(can()) : []); };
  d.querySelector('[data-clear]').onclick = e => { e.preventDefault(); off(); put([]); };
  return off; }
/* evwhen 2026-12-24 (player suggestion, DNGRZ): the maker can pick the day and time the event starts. events/<eid>.startAt = that time (ms). `created` is set to the same time (`made` = when it
   was really made) and the event's id is built from it, so everything that goes by an event's age (the Events list, clean-up, the 9 PM winners) counts from the start, and the newest-events
   query always holds the events still to come. There is no server: the maker's lobby, on any screen, starts it. If he isn't here it is closed 10 minutes after the start time (closeHostGone). */
/* a page from before Lobby 519 with this newer lobby.js (both are about while an update goes out, or the page is cached): add its date row, or the whole lobby stops here */
if (!$('cWhenRow')) $('cTurn').closest('.row').insertAdjacentHTML('beforebegin', '<div class="row dOnly" id="cWhenRow"><div><label for="cWhen">When it starts</label><select id="cWhen" title="Start it yourself, or pick the day and time and it starts by itself"><option value="0" selected>When I click Start</option><option value="1">On a date and time I pick</option></select></div><div id="cWDayBox" class="hide"><label for="cWDay">Date</label><input id="cWDay" type="date" style="color-scheme:dark"></div><div id="cWTimeBox" class="hide"><label for="cWTime">Time (your time zone)</label><select id="cWTime"></select></div></div><div class="muted dOnly hide" id="cWhenNote" style="font-size:13px;margin:6px 0 8px;line-height:1.45"></div>');
/* hidelist 2026-12-30 (Joe Conlon - DNGRZ, league events: "can we have them hidden until 5 minutes before launch?"): an event with a start time can stay out of the Events list until HIDE_MS before it
   starts (events/<eid>.hide). Until then only its maker, moderators and players who were already in it see it. It is the standard choice for league events. Only the list hides it: it is not a secret. */
$('cWhenRow').insertAdjacentHTML('beforeend', '<div id="cHideBox" class="hide"><label for="cHide">Show it in the lobby</label><select id="cHide" title="When other players see this event in the Events list"><option value="0" selected>Right away</option><option value="1">5 minutes before it starts</option></select></div>');
const HIDE_MS = 300e3, evHid = e => !!(e && e.hide && schedOpen(e) && evNow() < +e.startAt - HIDE_MS), evSee = (eid, e) => !evHid(e) || e.host === me.uid || e.by === me.uid || amMod() || evRec().includes(eid);
const hidHtml = e => '<span style="color:#f5c26b">🙈 Hidden from other players until ' + esc(whenTxt(+e.startAt - HIDE_MS)) + '</span>';
let hideOwn = false;   /* he picked it himself: the kind of event no longer changes it */
const hideOn = () => $('cWhen').value === '1' && $('cHide').value === '1' && !hideOff(), hideOff = () => !editEid && $('cLg').value === 'official';
function hideDef() { if (!hideOwn) $('cHide').value = ['', 'practice', 'pure', 'official'].includes($('cLg').value) ? '0' : '1'; whenDraw(); }
$('cHide').addEventListener('change', () => { hideOwn = true; whenDraw(); });
const WHEN_DAYS = 30, WHEN_MAX = 5, schedOpen = e => !!(e && !e.hourly && +e.startAt && e.status === 'open'), schedWait = e => schedOpen(e) && evNow() < +e.startAt + 600e3;   /* still to come, or the 10 minutes the maker has to show up */
const whenTxt = t => { try { return new Date(+t).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }); } catch (e) { return ''; } };   /* in the viewer's own time zone */
const whenLeft = t => { const m = Math.ceil((+t - evNow()) / 60000), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return m <= 0 ? 'any moment' : 'in ' + (d ? d + (d === 1 ? ' day' : ' days') + (h ? ' ' + h + ' h' : '') : h ? h + ' h ' + m % 60 + ' min' : m + ' min'); };
const whenHtml = e => 'Starts ' + esc(whenTxt(e.startAt)) + ' (<span data-wht="' + (+e.startAt) + '" style="color:var(--gold)">' + whenLeft(e.startAt) + '</span>)';
const whenId = t => { let x = +t, o = ''; for (let i = 0; i < 8; i++) { o = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz'[x % 64] + o; x = Math.floor(x / 64); } return o + push(ref(db, 'events')).key.slice(8); };
const dayVal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function whenFill(at) { const T = $('cWTime'); if (!T.options.length) for (let i = 0; i < 96; i++) { const h = Math.floor(i / 4); T.add(new Option((h % 12 || 12) + ':' + String(i % 4 * 15).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'), String(i * 15))); }
  const now = new Date(evNow()), max = new Date(now); max.setDate(max.getDate() + WHEN_DAYS); $('cWDay').min = dayVal(now); $('cWDay').max = dayVal(max);
  let d = at ? new Date(+at) : new Date(Math.ceil((+now + 30 * 60e3) / 900e3) * 900e3); const keep = LS('sbLobbyWhenT');
  if (!at && keep && +keep >= 0 && +keep < 1440) { d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, +keep); if (d < +now + 5 * 60e3) d.setDate(d.getDate() + 1); }   /* the time of day picked last time, the next day it comes around */
  $('cWhen').value = at ? '1' : '0'; $('cWDay').value = dayVal(d); T.value = String(d.getHours() * 60 + Math.floor(d.getMinutes() / 15) * 15); whenDraw(); }
function whenVal() { if ($('cWhen').value !== '1') return 0; const m = /^(\d+)-(\d+)-(\d+)$/.exec($('cWDay').value); return m ? +new Date(+m[1], +m[2] - 1, +m[3], 0, +$('cWTime').value) : NaN; }
function whenDraw() { const on = $('cWhen').value === '1', t = whenVal(); show('cWDayBox', on); show('cWTimeBox', on); show('cHideBox', on && !hideOff()); show('cWhenNote', on); $('cWhenNote').innerHTML = on && t ? '<b style="color:var(--gold)">' + esc(whenTxt(t)) + '</b>: it starts by itself once 2 or more players are in. Everyone sees the time in their own time zone. <b>Be in the lobby then</b>: your lobby starts it, and if you aren\'t here, it starts without you 2 minutes later (4 or more players in). With fewer, it closes after 10 minutes.' + (hideOn() ? ' <b style="color:#f5c26b">Other players don\'t see it in the lobby until ' + esc(whenTxt(t - HIDE_MS)) + '</b>, so tell your players when to be here.' : '') : '';
  const a = $('cAuto'); a.options[0].text = on ? 'No limit' : 'Off (I click Start)'; a.closest('div').querySelector('label').textContent = on ? 'Most players' : 'Auto start at'; }   /* with a start time the number only limits how many can join */
['cWhen', 'cWDay', 'cWTime'].forEach(i => $(i).addEventListener('change', whenDraw));
const whenErr = t => Number.isNaN(t) ? 'Pick the day the event starts.' : t && t < evNow() + 60e3 ? 'That start time has passed. Pick a later one.' : t > evNow() + (WHEN_DAYS + 1) * 864e5 ? 'Pick a day in the next ' + WHEN_DAYS + ' days.' : '';
const WHEN = { busy: {}, said: {}, full: 0 };
setInterval(() => { try { document.querySelectorAll('[data-wht]').forEach(el => { const t = whenLeft(+el.dataset.wht); if (el.textContent !== t) el.textContent = t; }); } catch (e) { } }, 5000);
setInterval(async () => { if (BG || !me || !me.uid) return;
  for (const [eid, e] of Object.entries(lobbyEvents || {})) { if (!e || e.hourly || !+e.startAt || e.host !== me.uid || WHEN.busy[eid]) continue; const run = e.status === 'running' || e.status === 'done';
    if (run ? !(+e.created > evNow() + 60e3) : e.status !== 'open') continue; WHEN.busy[eid] = 1;
    try {
      if (run) { await update(ref(db, 'events/' + eid), { created: serverTimestamp() }); continue; }   /* started early by hand: its age counts from now */
      const here = cur && cur.eid === eid && cur.data;
      if (evNow() < +e.startAt) { if (here && Date.now() - WHEN.full > 60e3 && Object.keys(cur.data.players || {}).length >= maxUsers(cur.data.config || {})) { WHEN.full = Date.now(); await dropGone(); } continue; }   /* full early: players who closed the page give their spot back */
      if (!here) { if (DC.play /* dcresume: his Daily Challenge shot is on screen */ || (playing && !playing.practice) || (cur && cur.ev && cur.ev.status === 'running')) continue;   /* busy in another event: this one starts when he is out of it */
        if (playing) { try { stopPlay(); } catch (x) { } playing = null; } await openEvent(eid); continue; }
      const d = cur.data; if (((d.state || {}).round ?? -1) >= 0 || (d.draft && d.draft.order && !d.draft.done)) continue;
      if (await dropGone()) continue;
      const b = ['hDraft', 'hStart'].map(id => $(id)).find(x => x && !x.classList.contains('hide') && x.style.display !== 'none' && !x.disabled), n = Object.keys(d.players || {}).length;
      if (b && n >= 2 && !$('mCreate').classList.contains('hide') && editEid === eid) show('mCreate', false);
      if (b && n >= 2) { if (!WHEN.said[eid]) { WHEN.said[eid] = 1; await push(ref(db, 'eventData/' + eid + '/chat'), { u: me.uid, n: me.name, sys: 1, t: '⏰ It\'s time: ' + n + ' players are in, the event starts now!', at: serverTimestamp() }).catch(() => { }); } b.click(); }
    } catch (x) { console.warn('scheduled start', eid, x && x.message); } finally { setTimeout(() => { delete WHEN.busy[eid]; }, 4000); } } }, 2000);
/* evkeep 2026-12-24 (player suggestion, DNGRZ): Create an event opens with everything from your last event. The keys below are the form exactly as it was filled in (not the event's
   own setup, where a field or a turn type switches off choices such as the Champ bonus points or Moneyball). They are saved when you create an event and when you edit your own, on this
   computer and in users/<uid>/timing/evSet, so another computer or phone has them too. Anyone signed in can read that, so the password is never saved. */
const EVK = ['sbLobbySetup2', 'sbLobbyFmt3', 'sbLobbyPlay', 'sbLobbyHitPick', 'sbLobbyCutPct', 'sbLobbyCuts', 'sbLobbyPitches', 'sbLobbySize', 'sbLobbyAuto', 'sbLobbyWhenT', 'sbLobbyEvName', 'sbLobbyLg', 'sbLobbyHitAll'], EVH = 'sbLobbyHitters';
const evJ = (k, d) => { try { return JSON.parse(LS(k) || 'null') || d; } catch (e) { return d; } };
/* 'all' = every hitter who could be picked was ticked, 'noleg' = all but the Legends: hitters added to the game later are ticked too */
function evHitAll() { const can = [...document.querySelectorAll('.cH')].filter(x => !x.disabled), off = can.filter(x => !x.checked).map(x => x.value), leg = can.filter(x => LEGENDS().includes(x.value)).length; return !can.length ? '' : !off.length ? 'all' : off.length === leg && off.every(n => LEGENDS().includes(n)) ? 'noleg' : ''; }
function evHitters() { const all = LS('sbLobbyHitAll'), l = evJ(EVH, []); document.querySelectorAll('.cH').forEach(x => x.checked = all === 'all' || (all === 'noleg' ? !LEGENDS().includes(x.value) : l.includes(x.value))); }
/* evtypes: what each line in the Kind of event and Event type lists is */
const KIND_NOTE = { practice: 'Just for fun or to warm up. Nothing counts: no ratings and no standings.', '': 'A regular derby anyone can join. It counts for your Unofficial rating.', pure: 'A second mode. Everyone hits with the hitter they built, so the game\'s hitters are turned off. It shows in green in the event list and counts for your Perfect Swing rating.', official: 'The Official Home Run Derby. It counts for your Official HR Derby Rating. Only admins can make one.', new: 'Start your own league: give it a name, and this is its first event. Every event you add to it counts in the league\'s standings, and in your unofficial rating.' };
const typeTips = () => etTips([['cLg', v => KIND_NOTE[v] ?? 'An event in your league. It counts in the league\'s standings, and in your unofficial rating.'], ['cFmt', v => FMT_NOTE[v] || '']]);
const FTF = () => /^(dist|lball)$/.test($('cFmt').value);   /* Total Distance and Longest Ball: one round, no cuts, moneyball or bonus */
/* longball: 4 to 12 swings, one by one; every other type has its own list */
const PIT_STD = [4, 5, 8, 10, 12, 15, 20];
function pitList(lb) { const s = $('cPitches'), want = lb ? LBALL_N : PIT_STD; if ([...s.options].map(o => +o.value).join() !== want.join()) { const v = +s.value || +LS('sbLobbyPitches') || 8; s.innerHTML = want.map(n => '<option>' + n + '</option>').join(''); s.value = String(want.includes(v) ? v : 8); }
  const l = document.querySelector('label[for="cPitches"]'), t = lb ? 'Swings per hitter' : 'Pitches per hitter'; if (l && l.textContent !== t) l.textContent = t; }
function evSave(o) { o = o || {}; const old = wxNew(evJ('sbLobbySetup2', {})), v = id => $(id).value, c = id => $(id).checked, tv = v('cTurn'), mine = v('cHitPick') === 'mine';
  const su = { park: OFFP(v('cPark')) ? 'cs3' : v('cPark'), ball: v('cBall'), pitcher: v('cPitcher'), money: c('cMoney'), strikes: c('cStrikes'), extra: c('cExtra'), bonus: c('cBonus'), same: c('cSame'), ann: 'brodie', music: v('cMusic') === '1', crowd: v('cCrowd') !== '0', wind: o.rand ? 'rand' : v('cWind'), dir: v('cDir'), mph: +v('cMph'), chg: +v('cChg'), date: v('cDate'), temp: +v('cTemp'), hum: +v('cHum'), w60: 1 };
  if (offForm() && !DOME(su.park)) su.temp = old.park === su.park && old.temp != null ? old.temp : PWX(su.park)[0];   /* off72: the next ordinary event doesn't start at 72 */
  if (/^o/.test(tv)) su.outs = +tv.slice(1); if (/^t/.test(tv)) su.timed = tCap(tv.slice(1)); if (v('cCls')) su.cls = v('cCls');
  /* the edit form is filled from the event, where choices that don't fit its field or turn are off: keep the ones from before */
  if (o.edit) { if (old.bonus != null && (!/^cs/.test(su.park) || su.timed || FTF())) su.bonus = old.bonus; if (old.money != null && (su.outs || su.timed || FTF())) { su.money = old.money; su.extra = !!old.extra; } }
  const hs = [...new Set([...document.querySelectorAll('.cH:checked')].map(x => x.value))], nm = v('cName').trim(), put = (k, x) => LS(k, x);
  put('sbLobbySetup2', JSON.stringify(su)); put('sbLobbyFmt3', v('cFmt')); put('sbLobbyPlay', c('cPlay') ? '1' : '0'); if (!mine) put('sbLobbyHitPick', v('cHitPick'));
  put('sbLobbyCutPct', isPct() ? v('cRounds') : '0'); if (!isPct()) put('sbLobbyCuts', JSON.stringify(cutsVal())); put('sbLobbyPitches', v('cPitches')); put('sbLobbySize', v('cSize')); put('sbLobbyAuto', v('cAuto')); if (v('cWhen') === '1') put('sbLobbyWhenT', v('cWTime'));
  put('sbLobbyEvName', nm && nm !== me.name + "'s Derby" ? nm.slice(0, 40) : null); if (o.lg != null) put('sbLobbyLg', o.lg); if (o.lg === 'official') put('sbOff20', '1');
  if (hs.length) { put('sbLobbyHitAll', evHitAll()); put(EVH, JSON.stringify(hs)); }
  const at = evNow(), k = {}; EVK.forEach(x => { const y = LS(x); if (y) k[x] = y; }); if (!k.sbLobbyHitAll) k[EVH] = LS(EVH);
  put('sbLobbySetU', me.uid); put('sbLobbySetAt', String(at)); set(ref(db, 'users/' + me.uid + '/timing/evSet'), JSON.stringify({ at, k })).catch(e => console.warn('event settings save', e)); }
/* before the form opens: the account's settings when they are newer than this computer's, or when someone else used this computer last */
async function evPull() { if (!me || !me.uid) return; try { const u = me.uid, other = LS('sbLobbySetU') && LS('sbLobbySetU') !== u;
  const j = await Promise.race([get(ref(db, 'users/' + u + '/timing/evSet')).then(s => s.val() || ''), new Promise(r => setTimeout(() => r(null), 2000))]);
  let r = null; try { r = JSON.parse(j || 'null'); } catch (e) { }
  if (r && r.k && (other || +r.at > (+LS('sbLobbySetAt') || 0))) { EVK.concat(EVH).forEach(x => LS(x, typeof r.k[x] === 'string' ? r.k[x] : null)); const a = r.k.sbLobbyHitAll; if (a) LS(EVH, JSON.stringify([...new Set(TEAMS.flatMap(t => t[1]))].filter(n => !PRAC_ONLY.has(n) && (a === 'all' || !LEGENDS().includes(n))))); LS('sbLobbySetAt', String(r.at)); LS('sbLobbySetU', u); }
  else if (other) { EVK.concat(EVH, 'sbLobbySetAt').forEach(x => LS(x, null)); LS('sbLobbySetU', u); }
} catch (e) { console.warn('event settings', e); } }
/* the line at the top of the form. The button fills in the standard settings and keeps the hitter list; what was saved stays saved until an event is made */
function evNote(on) { let n = $('cKept'); if (!n) { n = document.createElement('div'); n.id = 'cKept'; n.style.cssText = 'display:flex;gap:6px 12px;align-items:center;flex-wrap:wrap;margin:6px 0 8px;font-size:14px;color:#6dff8a'; n.innerHTML = '<span>✓ Filled in with the settings from your last event.</span><button type="button" id="cStd" style="padding:3px 10px;font-size:13px" title="Put every setting back to the standard one. Your hitter list stays.">Use standard settings</button>'; $('cLgRow').before(n);
    $('cStd').onclick = () => { const b = EVK.filter(x => x !== 'sbLobbyHitAll').map(x => [x, LS(x)]); b.forEach(x => LS(x[0], null)); lgWant = '-'; try { $('newEv').onclick({}); } finally { b.forEach(x => LS(x[0], x[1])); } evNote(false); }; }
  n.style.display = on ? 'flex' : 'none'; }
$('newEv').onclick = async (clk) => {
  if (clk && NOCREATE[me.uid]) { toast('A moderator has turned off event making for your account.'); return; }   /* DW 12-18 safeguard */
  if (clk && !amOwner) { const m = myLiveEvent(); if (m) { const [eid, e] = m;
    $('haveTxt').textContent = '"' + (e.name || 'Your event') + '" is still ' + (e.status === 'running' ? 'running' : 'open') + '. Finish or close it before making another one.';
    $('haveGo').onclick = () => { show('mHave', false); tryJoin(eid); };
    $('haveDel').onclick = async () => { show('mHave', false); await deleteEvent(eid, e.name); await evPull(); if (!lobbyEvents[eid] || !myLiveEvent()) $('newEv').onclick({}); };
    show('haveDel', e.status !== 'running' && !delLocked(e, e.pn)); show('mHave'); return; } }
  if (clk && clk.type) await evPull();   /* only a real click waits: the edit and hourly forms below are filled in right after this call */
  hrSlotUI(false); lockRules(false); editEid = null; $('cTitle').textContent = 'Create an event'; $('cGo').textContent = 'Create'; $('cGoTop').textContent = 'Create';
  lgFill(); $('cLgRow').style.display = '';
  evNote(!!clk && !!LS('sbLobbySetup2'));
  $('cTeams').innerHTML = TEAMS.map(([t, ns], ti) => '<div class="t"><h3>' + esc(t) + ' <a data-t="' + ti + '">all / none</a></h3>' +
    ns.map(n => '<label' + '' + '><input type="checkbox" class="cH" value="' + esc(n) + '"> ' + pl(n) + bh(n) + '</label>').join('') + '</div>').join('');
  $('cTeams').querySelectorAll('a[data-t]').forEach(a => a.onclick = () => teamAllNone(a));
  /* DW 2026-12-09: remember the hitters picked last time */
  evHitters(); poSync();
  { const off = topPicks('cTop', 'cH', $('cTeams'), () => { try { poSync(); } catch (er) { } }); $('cTeams').onchange = off; $('cTeams').onclick = e => { if (e.target.closest('a[data-t]')) off(); }; if ($('cPickAll')) $('cPickAll').parentNode.style.display = 'none';   /* the old row of buttons, now in the box */ ['cCls', 'cLg'].forEach(i => $(i) && $(i).addEventListener('change', off)); }
  $('cName').value = LS('sbLobbyEvName') || me.name + "'s Derby";
  hideOwn = false; hideDef(); whenFill(); ['cWhen', 'cWDay', 'cWTime', 'cHide'].forEach(i => { $(i).disabled = false; });
  fillSetup(); $('cPw').value = ''; $('cPwOn').value = '0'; $('cPwRow').style.display = 'none'; $('cPwOn').onchange = () => { const on = $('cPwOn').value === '1'; $('cPwRow').style.display = on ? '' : 'none'; if (on) $('cPw').focus(); }; $('cErr').textContent = '';
  $('cFmt').value = LS('sbLobbyFmt3') || 'single';   /* DW 2026-12-11: Round by Round Knockout is the default (new key, so everyone starts there once) */
  $('cSize').value = LS('sbLobbySize') || '8'; $('cAuto').value = LS('sbLobbyAuto') || '0'; if (!$('cAuto').value) $('cAuto').value = '0';
  let fmtPrev = 'rounds'; $('cFmt').onchange = () => { const raw = $('cFmt').value; pitList(raw === 'lball');
    if (raw === 'o10' && $('cTurn')) { $('cTurn').value = 'o10'; $('cTurn').onchange && $('cTurn').onchange(); }
    if (raw === 'timed' && $('cTurn') && !/^t/.test($('cTurn').value)) { $('cTurn').value = 't180'; $('cTurn').onchange && $('cTurn').onchange(); }
    if (raw === 'cls' && $('cCls') && !$('cCls').value) { $('cCls').value = 'Major'; $('cCls').onchange && $('cCls').onchange(); }
    if (FTF()) { if (raw === 'dist') $('cPitches').value = '10'; if ($('cTurn') && $('cTurn').value !== 'p') { $('cTurn').value = 'p'; $('cTurn').onchange && $('cTurn').onchange(); } }   /* distchal: always 10 pitches, one round */
    fmtPrev = raw; const f = fmtV(); show('cCutRow', f === 'rounds' && !FTF()); if ($('hrCutNote')) show('hrCutNote', f === 'rounds' && !FTF()); $('cSizeRow').style.display = f === 'compass' ? '' : 'none'; $('cFmtNote').textContent = $('cFmt').title = FMT_NOTE[raw] || FMT_NOTE[f] || ''; };
  typeTips();
  $('cPlay').checked = LS('sbLobbyPlay') !== '0'; $('cHitPick').value = hpVal(LS('sbLobbyHitPick')); pureForm(); { const c2 = LS('sbLobbyCut2'), cf = LS('sbLobbyCutF'); if (c2) $('cCut2').value = c2; if (cf) $('cCutF').value = cf; } { let cs = null; try { cs = JSON.parse(LS('sbLobbyCuts') || 'null'); } catch (e) { } if (!Array.isArray(cs)) { const c2 = parseInt(LS('sbLobbyCut2')) || 4, cf = parseInt(LS('sbLobbyCutF')) || 2; cs = [c2, cf]; } roundsSet(cs, LS('sbLobbyCutPct')); }
  $('cFmt').onchange();
  $('cKind').value = 'derby'; $('cKind').onchange = () => { const k = $('cKind').value; $('mCreate').classList.toggle('kPr', k !== 'derby'); $('cName').value = k === 'derby' ? LS('sbLobbyEvName') || me.name + "'s Derby" : me.name + (k === 'bp' ? "'s Batting Practice" : "'s Pitching Sandbox"); }; $('cKind').onchange();
  show('mCreate');
};
$('cCancel').onclick = () => show('mCreate', false);
$('cGo').onclick = async () => {
  const name = $('cName').value.trim(), pw = $('cPwOn').value === '1' ? $('cPw').value : '', hitters = [...new Set([...document.querySelectorAll('.cH:checked')].map(x => x.value))].filter(n => $('cLg').value === 'practice' || !PRAC_ONLY.has(n));
  const DST = FTF(), LBL = $('cFmt').value === 'lball', pitches = LBL ? lballN($('cPitches').value) : DST ? 10 : parseInt($('cPitches').value) || 8;
  const setup = { park: OFFP($('cPark').value) ? 'cs3' : $('cPark').value, ball: $('cBall').value, pitcher: $('cPitcher').value, money: $('cMoney').checked && !$('cExtra').checked, strikes: $('cStrikes').checked, extra: $('cExtra').checked, bonus: $('cBonus').checked && /^cs/.test($('cPark').value), same: $('cSame').checked, ann: 'brodie', music: $('cMusic').value === '1', crowd: $('cCrowd').value !== '0', wind: $('cWind').value, dir: $('cDir').value, mph: +$('cMph').value, chg: +$('cChg').value, date: $('cDate').value, temp: +$('cTemp').value, hum: +$('cHum').value };
  { const tv = $('cTurn').value; if (/^o/.test(tv)) setup.outs = +tv.slice(1); if (/^t/.test(tv)) setup.timed = tCap(tv.slice(1)); if ($('cCls').value) setup.cls = $('cCls').value; if (setup.outs || setup.timed) { setup.money = false; setup.extra = false; } if (setup.timed) setup.bonus = false; }   /* formats 2026-12-20 */
  if (DST) { setup[LBL ? 'lball' : 'dist'] = 1; delete setup.outs; delete setup.timed; setup.money = false; setup.extra = false; setup.bonus = false; }   /* distchal 2026-12-21 */   /* DW 2026-12-17: temperature + humidity for the event */
  if (DOME(setup.park)) Object.assign(setup, { wind: 'pick', dir: 'calm', mph: 0, chg: 0, temp: 72, hum: 60 });   /* DW 12-20: domes */
  if (offForm()) off72(setup);
  if (hrSlotId != null) return hrSlotSave(name, hitters, pitches, setup);   /* DW 12-20: hourly derby slot, not an event */
  if (nsOn()) Object.assign(setup, { wind: 'pick', dir: 'calm', mph: 0, chg: 0 });   /* newswing: no wind for now */
  windRandom(setup);
  const mine = $('cHitPick').value === 'mine' && pureEvOK();
  if (mine) pureSetup(setup);
  const cuts = DST ? [] : cutsVal(), cut2 = cuts[0] || 0, cutF = cuts.length > 1 ? cuts[cuts.length - 1] : 0;
  if (!name) { $('cErr').textContent = 'Give the event a name.'; return; }
  if (badWords(name)) { $('cErr').textContent = 'Please keep swear words and rude words out of the event name.'; return; }
  const kind = $('cKind').value;
  if (mine && !hitters.length) hitters.push('Ryan Harvey');   /* not used: everyone has his own hitter */
  if (editEid) return saveEdit(name, pw, hitters, pitches, setup, cut2, cutF);
  if ($('cPwOn').value === '1' && !pw.trim()) { $('cErr').textContent = 'Type a password, or pick No password needed.'; return; }
  if (kind === 'derby' && !hitters.length) { $('cErr').textContent = 'Tick at least one hitter.'; return; }
  const when = whenVal(), wErr = whenErr(when); if (wErr) { $('cErr').textContent = wErr; return; }
  if (when && !amOwner && Object.values(lobbyEvents || {}).filter(e => schedOpen(e) && e.host === me.uid && +e.startAt > evNow()).length >= WHEN_MAX) { $('cErr').textContent = 'You already have ' + WHEN_MAX + ' events waiting for their start time.'; return; }
  const lgVal = $('cLg').value === 'pure' ? '' : $('cLg').value, isPrac = lgVal === 'practice', isOff = lgVal === 'official' && amOwner, lgPick = (isPrac || lgVal === 'official') ? '' : lgVal, lgNew = $('cLgName').value.trim();
  if (lgPick === 'new' && lgNew.length < 2) { $('cErr').textContent = 'Name your league (2 letters or more).'; return; }
  $('cGo').disabled = true;
  try {
    let league = null, leagueName = null;   /* DW 2026-12-10: single event or league */
    if (lgPick === 'new') { league = push(ref(db, 'leagues')).key; leagueName = lgNew.slice(0, 40);
      await set(ref(db, 'leagues/' + league), { name: leagueName, owner: me.uid, ownerName: me.name, created: serverTimestamp(), kind: 'derby' });
      await set(ref(db, 'userLeagues/' + me.uid + '/' + league), { name: leagueName, own: true }); }
    else if (lgPick) { league = lgPick; leagueName = (myLeagues[lgPick] || {}).name || ''; }
    evSave({ lg: isPrac ? 'practice' : isOff ? 'official' : (league || '') });
    const eid = when ? whenId(when) : push(ref(db, 'events')).key, hasPw = !!pw.trim();
    await set(ref(db, 'events/' + eid), { name: name.slice(0, 40), host: me.uid, by: me.uid, hostName: me.name, byName: me.name, hasPw, created: when || serverTimestamp(), ...(when ? { startAt: when, made: serverTimestamp(), ...(hideOn() ? { hide: true } : {}) } : {}), status: 'open', kind, ...(mine ? { pure: true } : {}), ...(isOff ? { official: true } : {}), ...(isPrac ? { pracEv: true } : {}) });   /* by = the maker, never changes (takeovers change host) */
    evMineAdd(eid);
    if (hasPw) await set(ref(db, 'eventSecrets/' + eid + '/hash'), await pwHash(eid, pw));
    await set(ref(db, 'eventData/' + eid + '/config'), { kind, hitters, per: 1, pitches, cut2, cutF, cuts, cutPct: !DST && fmtV() === 'rounds' && isPct() ? cutVal($('cRounds').value) : null, fmt: fmtV(), size: fmtV() === 'compass' ? parseInt($('cSize').value) || 8 : null, autoN: parseInt($('cAuto').value) || 0, macBy: 'host', hostPlays: $('cPlay').checked, mac: false, setup, league, leagueName, pracEv: isPrac, hitPick: $('cHitPick').value });
    show('mCreate', false);
    await openEvent(eid, true);
  } catch (e) { $('cErr').textContent = 'Could not create it: ' + e.message; }
  $('cGo').disabled = false;
};

/* ---------- join (password if needed) ---------- */
let pwFor = null;
let modPeek = null;
async function tryJoin(eid) {
  modPeek = null;
  const e = lobbyEvents[eid] || (await get(ref(db, 'events/' + eid))).val();
  if (!e) return;
  if (e.hourly && e.status === 'open' && e.host === me.uid) await update(ref(db, 'eventData/' + eid + '/config'), { hostPlays: true }).catch(() => { });
  if (e.host === me.uid || !e.hasPw) return openEvent(eid);
  const k = await get(ref(db, 'eventKeys/' + eid + '/' + me.uid)).catch(() => null);
  if (k && k.exists()) return openEvent(eid);
  pwFor = eid; $('pwTitle').textContent = e.name; $('pwIn').value = ''; $('pwErr').textContent = ''; pwLook(eid); show('mPw'); $('pwIn').focus();
}
/* modjoin 2026-12-30 (DW: "I click join, but it does not prompt me to put in a password"): moderators used to go straight in to watch (DW 2026-12-16) and could never play. Now they get the
   password box like everyone, with a button to look in without joining. */
function pwLook(eid) { let b = $('pwLook'); if (!amMod()) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'pwLook'; b.type = 'button'; b.textContent = '👁 Just look in (moderator)'; b.title = 'Open this event to watch, without the password and without joining it'; b.style.cssText = 'width:100%;margin-top:12px'; $('mPw').querySelector('.card').appendChild(b); }
  b.onclick = () => { show('mPw', false); modPeek = eid; openEvent(eid); }; }
$('pwCancel').onclick = () => show('mPw', false);
$('pwIn').onkeydown = e => { if (e.key === 'Enter') $('pwGo').click(); };
$('pwGo').onclick = async () => {
  try { await set(ref(db, 'eventKeys/' + pwFor + '/' + me.uid), await pwHash(pwFor, $('pwIn').value)); show('mPw', false); openEvent(pwFor); }
  catch (e) { $('pwErr').textContent = 'That password is not right.'; }
};

/* bigfield 2026-12-29 (DW: "Just say when they pick those tournaments"): before a player gets into an event at Griffith, the Polo Grounds or Colt he is asked, once per event. Not the maker (he picked the field), not somebody who is in already.
   far400 2026-12-31 (DW: "any field that has a part of the fence that is more than 400"): every field with a fence of 400 ft or more, read from the distances in its name (options.js). Not in Perfect Swing, where a right swing is always a homer. Really high walls count too (DW the same day: "any with a really high wall can catch a perfect ms"): only the walls that really caught perfect swings when all 279 hitters were measured ("Only put it for fields you agree with me on"; /mnt/project-files/stats/perfect-far-1231/): BIGWALL. Measure a new field with a high wall before it goes in there. */
const BIGSP = { LF: 'left field', LC: 'left center', CF: 'center field', RC: 'right center', RF: 'right field' }, bigOk = new Set();
const bigSpots = v => { const o = OPTS.parks.find(x => x[0] === v); return [...String(o ? o[1] : '').matchAll(/\b(LF|LC|CF|RC|RF)-(\d+)/g)].filter(m => +m[2] >= 400).map(m => BIGSP[m[1]] + ' ' + m[2] + ' ft'); };
const BIGWALL = { fen: '37 ft in left field', fen65Real: '37 ft in left field', grif: '30 ft in center and right field' };
const BIGF = st => !!st && !st.pure && (bigSpots(st.park).length > 0 || !!BIGWALL[st.park]) && !bigSeen(st.park);
const BIG_DAILY = true, bigDay = () => new Date().toLocaleDateString('en-CA');   /* true = a Yes counts for that field for the rest of the day on this device (sbBigOk); false = asked in every event */
const bigSeen = v => { try { const o = JSON.parse(LS('sbBigOk') || '{}'); return BIG_DAILY && o.d === bigDay() && (o.f || []).includes(v); } catch (e) { return false; } };
const bigMark = v => { try { let o = JSON.parse(LS('sbBigOk') || '{}'); if (o.d !== bigDay()) o = { d: bigDay(), f: [] }; if (!o.f.includes(v)) o.f.push(v); LS('sbBigOk', JSON.stringify(o)); } catch (e) { } };
function bigAsk(eid, setup) { if (bigOk.has(eid) || !BIGF(setup)) return Promise.resolve(true);
  let m = $('mBigF'); if (!m) { m = document.createElement('div'); m.id = 'mBigF'; m.className = 'modal hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'bigFT');
    m.innerHTML = '<div class="card" style="width:min(460px,100%);text-align:center"><h2 id="bigFT" style="margin:0 0 10px"></h2><div id="bigFS" style="font-size:18px;line-height:1.4"></div><div style="font-size:18px;line-height:1.4;font-weight:700;margin-top:12px">Do you still want to enter?</div>' +
      '<div style="display:flex;gap:12px;margin-top:18px"><button class="go" id="bigFY" style="flex:1;font-size:20px;padding:12px">Yes</button><button id="bigFN" style="flex:1;font-size:20px;padding:12px">No</button></div></div>'; document.body.appendChild(m); }
  $('bigFT').textContent = '⚾ ' + parkName(setup); { const far = bigSpots(setup.park), w = BIGWALL[setup.park], y = t => '<div style="color:#ffd21a;font-weight:700;margin:2px 0 12px">' + esc(t) + '</div>';
    $('bigFS').innerHTML = (far.length ? 'A perfect ms won\'t always go out to the parts of this park that are 400 feet or more.' + y('Here: ' + far.join(', ')) : '') + (w ? (far.length ? 'It also has a really high wall that can catch a perfect ms.' : 'This park has a really high wall that can catch a perfect ms.') + y('The wall: ' + w) : '') +
      (far.length ? 'Remember, pulling a ball and getting a wrong swing can be better than trying to hit one 400 plus feet.' : ''); } show('mBigF');
  return new Promise(res => { const end = y => { show('mBigF', false); if (y) { bigOk.add(eid); bigMark(setup.park); } res(y); }; $('bigFY').onclick = () => end(true); $('bigFN').onclick = () => end(false); }); }

/* ---------- 3. event room ---------- */
async function openEvent(eid, isNew) {
  try { $('chat').__stick = true; } catch (e) { }   /* DW 12-21: a newly opened event's chat starts at the newest message */
  const vCarry = V.on && !V.hear ? { muted: V.muted } : null;   /* DW on voice in one event -> on voice in the next one */
  openedAt = Date.now(); voiceLeave(); unwatchAll(); LS('sbLobbyEv', eid); watchEid = null; show('mWatch', false); tvUnwatch(); $('liveBox').dataset.k = '';
  if (cur && cur.eid !== eid) hlLeave();   /* hostwalk */
  cur = { eid, ev: lobbyEvents[eid] || null, data: {} }; PR.open = false; secUsers(false); prNeed(); prSync(); delete MYIN[eid];
  ['vName', 'vLobby'].forEach(v => show(v, false)); show('vEvent');
  setPresence(eid); eloJoined(eid); if (!BG) evRec(eid);
  const ev0 = (await get(ref(db, 'events/' + eid))).val(); if (!ev0) return enterLobby(); if (!cur) return; cur.ev = ev0;
  if (vCarry && cur && cur.eid === eid) voiceJoin().then(() => { if (vCarry.muted) setMute(true); }).catch(() => { });
  const isHost = ev0.host === me.uid;
  const cfg = (await get(ref(db, 'eventData/' + eid + '/config'))).val() || {};
  /* join as a hitter: anyone who opens a waiting event (the host only if he ticked "I'm hitting") */
  /* a locked league's events are for its people only. Moderators can look in, not play */
  if (!BG && !isHost && ev0.status === 'open' && cfg.league && !(await lgMayPlay(cfg)) && !(await get(ref(db, 'eventData/' + eid + '/players/' + me.uid)).catch(() => null))?.exists()) {
    if (!cur || cur.eid !== eid) return; if (!amMod()) { toast('🔒 The league "' + (cfg.leagueName || '') + '" is locked. Only people in it can play. Ask ' + (ev0.hostName || 'its owner') + ' to add you.'); LS('sbLobbyEv', null); return enterLobby(); } modPeek = eid; }
  const pl0 = ev0.status === 'open' ? ((await get(ref(db, 'eventData/' + eid + '/players'))).val() || {}) : {}, maxU = maxUsers(cfg);
  const asg0 = ev0.status === 'open' ? ((await get(ref(db, 'eventData/' + eid + '/assign'))).val() || (await get(ref(db, 'eventData/' + eid + '/draft'))).val()) : null;   /* DW 2026-12-16: also once a draft has started */   /* DW 2026-12-16: once the hitters are picked, nobody new gets in */
  const st0 = ev0.status === 'open' && isAny(cfg) ? (await get(ref(db, 'eventData/' + eid + '/state')).catch(() => null))?.val() : null;   /* picktime: Start was pressed, the last picks are being made */
  const goIn = !BG && modPeek !== eid && ev0.status === 'open' && (!isHost || cfg.hostPlays !== false) && (pl0[me.uid] || (!asg0 && (isHost || !ev0.shut) && !pickBusy(st0) && Object.keys(pl0).length < maxU));
  if (goIn && !pl0[me.uid] && (!isHost || ev0.hourly) && !bigOk.has(eid) && BIGF(cfg.setup)) { const y = await bigAsk(eid, cfg.setup); if (!cur || cur.eid !== eid) return;   /* bigfield */
    if (y) return openEvent(eid, isNew);   /* read everything again: it may have filled up or started while he was thinking */
    if (isHost) await update(ref(db, 'eventData/' + eid + '/config'), { hostPlays: false }).catch(() => { }); LS('sbLobbyEv', null); return enterLobby(); }
  const yes = pureYes === eid; pureYes = '';
  if (goIn && !pl0[me.uid] && !isNew && !yes && isPureCfg(cfg) && pureEvOK()) {
    const ok = await pureAsk(eid, ev0, cfg); if (!cur || cur.eid !== eid) return; if (!ok) { LS('sbLobbyEv', null); return enterLobby(); }
    pureYes = eid; return openEvent(eid); }   /* read again from the top: it may have started or filled up while he read the rules */
  if (goIn && (!isPureCfg(cfg) || await pureJoin(eid, cfg.setup.park)))   /* DW 2026-12-10: the first N who join are in; the rest watch */
    { await set(ref(db, 'eventData/' + eid + '/players/' + me.uid), { name: me.name, at: serverTimestamp(), fl: 1 });   /* fl: this page knows flow brackets */
      /* two people took the last draft spot at the same moment: the later one watches */
      if (!pl0[me.uid] && isDraftCfg(cfg)) { try { const P = (await get(ref(db, 'eventData/' + eid + '/players'))).val() || {}, L = Object.keys(P).sort((a, b) => (P[a].at || 0) - (P[b].at || 0) || (a < b ? -1 : 1));
        if (L.indexOf(me.uid) >= maxU) await remove(ref(db, 'eventData/' + eid + '/players/' + me.uid)); } catch (e) { } }
      /* DW 12-20 (WHAL019): if round 1 had already been set up without me, I watch instead of sitting in the event with no hitter */
      try { const st1 = (await get(ref(db, 'eventData/' + eid + '/state'))).val() || {}, h0 = ((st1.hist || {})[0]) || st1.alive || [];
        if ((st1.round ?? -1) >= 0 && !h0.some(x => own(x) === me.uid)) await remove(ref(db, 'eventData/' + eid + '/players/' + me.uid)); } catch (e) { } }
  watch(ref(db, 'events/' + eid), s => { if (!cur) return; const v = s.val(); if (!v) { alertGone(); return; } if (/^The host deleted/.test($('hostNote').textContent)) $('hostNote').textContent = ''; cur.ev = v; prSync(); evDraw(); });
  prSync();   /* onlist: the people in this event (+ ratings on the board) */
  setTimeout(() => { try { hbTick(); } catch (e) { } }, 2000);   /* host: first heartbeat right away, not 15 s later */
  evWatch();
  /* DW 12-20 (MSGASports: "practice is very smooth but live is very choppy"): in a busy event every hitter's score lands here twice a second, and
     unpacking the whole event each time ran on the same thread as the game. While I'm hitting it is unpacked at most once a second. */
  let evSnap = null, evSnapT = 0; const evApply = s => { if (!cur || cur.eid !== eid) return; cur.data = expand(s.val() || {}); { const c = cur.data.config; if (c && c.setup) c.setup = nsEv(cur.data, cur.ev) ? nsCalm(c.setup) : { ...c.setup, __o: 1 }; } prSync(); evDraw(); maybePlay(); sideNow(); };
  /* sidelive 2026-12-24 (DW, Cody P33's derby: "it quit scoring one round on the right side"): if the database ever drops this watch, start it again,
     and a snapshot held back during a turn never goes in over a newer one */
  const evData = s => { if (!cur || cur.eid !== eid) return; if (playing && !SIM && !peeking && !playing.practice) { evSnap = s; if (!evSnapT) evSnapT = setTimeout(() => { evSnapT = 0; const x = evSnap; evSnap = null; if (x) evApply(x); }, 1000); return; } evSnap = null; evApply(s); };
  const evOn = () => watchers.push(onValue(ref(db, 'eventData/' + eid), evData, e => { console.warn('event watch stopped', e); setTimeout(() => { if (cur && cur.eid === eid) evOn(); }, 3000); }));
  evOn();   /* chat redraws when the event's data changes, not on a 0.5 s timer */
}
/* DW 2026-12-16 (first live event "slow and jittery"): the lobby and the game share one browser thread, and the hidden event page was
   rebuilt every time ANY player's score changed. While I'm hitting (and not peeking with S) redraw it at most every 4 s. */
let bgDraw = 0;
function evDraw() { if (playing && !SIM && !peeking && !window.__lbNoBg) { if (!bgDraw) bgDraw = setTimeout(() => { bgDraw = 0; if (cur) { drawEvent(); drawChat(); } }, 4000); return; }
  clearTimeout(bgDraw); bgDraw = 0; drawEvent(); drawChat(); }
/* DW 2026-12-16: a brief empty read of events/<eid> (reconnect) showed "The host deleted this event." during a live final. Check again before leaving. */
function alertGone() { const eid = cur && cur.eid; if (!eid) return; setTimeout(async () => { if (!cur || cur.eid !== eid) return; let v = null; try { v = (await get(ref(db, 'events/' + eid))).val(); } catch (e) { }
  if (v) return; LS('sbLobbyEv', null); $('hostNote').textContent = 'The host deleted this event.'; setTimeout(enterLobby, 1500); }, 2500); }
/* seatback 2026-12-22 (Buccobeard_bozo, ESPN8 The Ocho's 35-player derby: "It didn't even let me hit bro"): he was in round 1 with a hitter, but his
   players/<uid> row was gone (taken off just as the host pressed Start), so the database refused his score and he was sent out of every turn.
   A player who is in the round gets his row back before his turn opens; a kicked or banned player is still refused by the rules. */
const inRound = st => !!(st && (st.round ?? -1) >= 0 && [...(st.alive || []), ...((st.hist || {})[0] || [])].some(e => own(e) === me.uid));
const seatSet = eid => Promise.race([set(ref(db, 'eventData/' + eid + '/players/' + me.uid), { name: me.name, at: serverTimestamp(), fl: 1 }).then(() => true, () => false), new Promise(r => setTimeout(r, 8000, false))]);
let seatBusy = '', seatTried = '';
function seatBack(k, force) { const eid = cur.eid; if (seatBusy === k) return true; if (seatTried === k) return false;   /* true = wait for the row; one try per turn */
  seatBusy = seatTried = k; seatSet(eid).then(ok => { console.log('seat back', ok); seatBusy = ''; if (cur && cur.eid === eid) maybePlay(force); }); return true; }
$('leave').onclick = async () => {
  const leaveE = cur && cur.eid; let begun = false;   /* the start may not have reached this screen yet: ask the database before giving up the spot */
  if (cur && cur.ev && cur.ev.status === 'open' && cur.data.players && cur.data.players[me.uid])
    begun = inRound(await Promise.race([get(ref(db, 'eventData/' + leaveE + '/state')).then(x => x.val(), () => null), new Promise(r => setTimeout(r, 2500, null))]));
  if (cur && cur.eid !== leaveE) return;
  if (!begun && cur && cur.ev && cur.ev.status === 'open' && cur.data.players && cur.data.players[me.uid])
    await remove(ref(db, 'eventData/' + cur.eid + '/players/' + me.uid)).catch(() => { });
  if (cur && cur.ev && cur.ev.hourly && cur.ev.status === 'open' && cur.ev.host === me.uid) await update(ref(db, 'eventData/' + cur.eid + '/config'), { hostPlays: false }).catch(() => { });   /* hourly host who leaves keeps the event going but is not a hitter */
  LS('sbLobbyEv', null); enterLobby(); if (playing && !playing.practice) playing = null;   /* 12-19: left mid-turn = not playing any more, so the lobby's up-to-bat bar and forfeit warning see him */
};

function stage() { const d = cur.data, st = d.state || {}; return st; }
const LP = window.__lbPerf = { n: 0, ms: 0 };   /* how much drawing the event page costs (checks) */
function drawEvent() { const t0 = performance.now(); try { drawEvent0(); markGone(); markMe(); } finally { LP.n++; LP.ms += performance.now() - t0; } }
/* DW 2026-12-16: a player who left the event shows greyed out (back to normal when he returns) */
/* DW 12-17: greyed players were still scoring (phone turns leave the lobby page, presence lags). Anyone hitting right now or whose score changed in the last 3 minutes is NOT gone. */
const actSeen = {}, actAt = {}; let actEid = '';
function noteActivity() { if (!cur) return; const first = actEid !== cur.eid; actEid = cur.eid; const sc = (cur.data || {}).rawScores || (cur.data || {}).scores || {};
  for (const [rk, rows] of Object.entries(sc)) if (!(rk === 'draft' && isAny((cur.data || {}).config))) for (const [slot, row] of Object.entries(rows || {})) { const k = cur.eid + '|' + rk + '|' + slot, j = JSON.stringify(row);
    if (!first && actSeen[k] !== j) actAt[own(slot)] = Date.now(); actSeen[k] = j; } }
function activeU(o) { if (!cur) return false; if (Date.now() - (actAt[o] || 0) < 180000) return true;
  const d = cur.data || {}, st = d.state || {}; if (st.status === 'done') return false; const rows = (d.scores || {})[skOf(st)] || {};
  return Object.entries(rows).some(([slot, row]) => own(slot) === o && row && !row.done && (row.sw | 0) > 0); }
function goneU(u) { if (!cur || !u || u === MACU) return false; const o = own(u); if (o === me.uid || !prKnown(o)) return false; const p = (lobbyPeople || {})[o]; if (p && p.ev === cur.eid) return false; return !activeU(o); }
/* DW 2026-12-17: "in the event the users name should pulse at all times": my own name pulses on the event page (board, bracket, results, lists) */
function markMe() { try { const v = $('vEvent'); if (!v || !me || !me.uid) return; v.querySelectorAll('[data-gu],[data-u]').forEach(e => { const u = e.dataset.gu || e.dataset.u; e.classList.toggle('meP', !!u && own(u) === me.uid); });
  v.querySelectorAll('#board tr.me td:nth-child(2)').forEach(td => { const s0 = td.querySelector('.cu,[data-gu]') || td; s0.classList.add('meP'); }); } catch (e) { } }
function markGone() { if (!cur) return; noteActivity(); setTimeout(markMe, 0); const pre = (((cur.data || {}).state || {}).round ?? -1) < 0 && (cur.ev || {}).status === 'open';   /* DW 2026-12-16: before the start, players who left aren't listed at all (grey is for leaving after it starts) */
  document.querySelectorAll('#vEvent [data-gu], #vEvent .cu[data-u]:not(#evOnList .cu)').forEach(el => { const g = goneU(el.dataset.gu || el.dataset.u);
    const tr = el.closest('#board tr'); if (tr) tr.style.display = pre && g ? 'none' : ''; const hu = el.dataset.gu || el.dataset.u; const hrA = autoEv(); el.classList.toggle('hostN', !hrA && !!hu && own(hu) === (cur.ev || {}).host); if (!hrA && own(hu) === (cur.ev || {}).host && !g) el.title = 'Made this event'; else if (hrA && el.title === 'Made this event') el.title = '';   /* DW 12-20: hourly derbies are automatic, nobody 'made' them */ el.classList.toggle('gone', g); if (g) el.title = 'Left the event'; else if (el.title === 'Left the event') el.title = ''; }); if (pre) { let k = 0; document.querySelectorAll('#board tr').forEach(tr => { if (tr.style.display === 'none') return; const td = tr.querySelector('td'); if (td && /^\d+$/.test(td.textContent.trim()) && td.textContent !== String(++k)) td.textContent = k; }); } }
/* the event's settings in words (event page, and the hover box on the Events list) */
/* DW 12-21: "Don't show anyone as host unless they made the tournament or a mod takes over" */
const modName = n => !!(MODS[ukey(n || '')] || /^dw$/i.test(n || ''));
/* hostkeep 2026-12-26 (DW: "hosting shouldn't move", picked for his own and moderators' events): while such a maker's page is gone, a player's page still runs the
   rounds, but the maker is shown as the host and gets the event back by itself (hbTick). byName = the maker's name, kept on the event. */
const keepHost = ev => !!(ev && ev.by && !ev.hourly && ev.host !== ev.by && ev.byName);   /* DW 2026-12-29 "I thought we weren't moving hosting ever again": every maker now, not only his and moderators' events */
function hostLbl(ev, cfg) { ev = ev || {}; cfg = cfg || {}; const took = ev.by && ev.host !== ev.by;
  if (keepHost(ev) && !cfg.modTook) return 'Host: ' + esc(ev.byName);
  if (took && cfg.modTook && modName(ev.hostName)) return 'Host: ' + esc(ev.hostName) + ' (took over)';
  if (ev.hourly || cfg.autoHost || took) return 'Host: Automatic';
  return 'Host: ' + esc(ev.host === ev.by && ev.byName || ev.hostName); }
/* DW 12-23: the event description says how hitters are picked, one word in all caps, right under the weather */
const pickLine = cfg => 'Hitter pick: <b>' + (isPureCfg(cfg) ? 'CUSTOM' : { draft: 'DRAFT', any: 'CHOICE' }[(cfg || {}).hitPick] || 'RANDOM') + '</b>' + (batOnly(cfg) ? ' <b style="color:var(--gold)">' + esc(batOnly(cfg)) + ' hitters only</b>' : '') + (unevTxt(cfg) ? ' <b class="hotWx" title="Fewer hitters of the best class than players, so not everyone can get one.">Uneven hitters: ' + unevTxt(cfg) + '</b>' : '');
/* uneven 2026-12-29 (GripNRip6, "only major hitter, giving us A and AA"): a RANDOM or DRAFT event whose list has fewer hitters of its best class than players says so in red.
   Inside the event it counts the players in it; elsewhere it only knows that two are needed. Legends count as Major. */
/* batonly 2026-12-29 (DW: "if its just one bat company then make it flashing big at the top that the event is Mizuno Hitters Only to choose from"): every hitter on the list (2 or more) swings
   that company's bat (BAT_CO in bats.js). Flashes at the top of the event page until round 1 starts; the settings line says it everywhere else. */
function batOnly(cfg) { const hs = [...new Set((cfg || {}).hitters || [])]; if (hs.length < 2 || isPureCfg(cfg)) return ''; return Object.keys(BAT_CO).find(c => hs.every(h => BAT_CO[c].includes(h))) || ''; }
/* flyer 2026-12-31 (DW: "Show this banner when anyone joins a 16 inch tournament at magoos. Show it on the side of the event and make it clickoutable and then clickoffable"):
   the Uncle Jimmy & Cousin Donnie flyer on every event at Papa Magoo's (only the 16 inch ball is played there). A click opens it big, another click (or Esc) closes it; its own X takes it off this event
   on this device (sbFlyX). Computers: at the right side; narrow windows and phones: one line at the top. Gone by itself after the tournament (May 14-15, 2027).
   The big one is under the game (z-index 40) on purpose, so it can never cover a turn. */
const FLY_END = Date.UTC(2027, 4, 16, 6), flyPic = s => new URL('./pics/uncle_jimmy_' + s + '1231.webp', import.meta.url).href;
{ const c = document.createElement('style'); c.textContent = '#jimFly{position:relative;box-sizing:border-box;border:2px solid var(--gold);border-radius:10px;background:var(--panel2);overflow:hidden;min-width:0}#jimFly .jfGo{display:block;width:100%;padding:0;margin:0;border:0;border-radius:0;background:none;color:#fff;cursor:zoom-in;text-align:center}#jimFly img{display:block;width:100%;height:auto;aspect-ratio:2/3}#jimFly .jfT{display:block;padding:7px 6px;font:700 15px/1.25 Barlow,system-ui,sans-serif}#jimFly .jfT i{font-style:normal;color:var(--gold)}' +
  '#jimFly .jfX{position:absolute;top:4px;right:4px;width:34px;height:34px;padding:0;border-radius:50%;background:rgba(0,0,0,.82);border:2px solid #fff;color:#fff;font:700 17px/1 system-ui,sans-serif;cursor:pointer}' +
  '@media (min-width:1280px){#vEvent.hasFly{position:relative;padding-right:262px}#jimFly{position:absolute;top:18px;right:16px;width:230px}}' +
  '@media (max-width:1279px){#jimFly{margin:0 0 12px}#jimFly .jfGo{display:flex;align-items:center;gap:12px;text-align:left;padding-right:52px;box-sizing:border-box}#jimFly img{width:60px;flex:none}#jimFly .jfT{font-size:16px;padding:6px 0}#jimFly .jfX{top:50%;margin-top:-20px;right:8px;width:40px;height:40px}}' +
  '#jimBig{position:fixed;inset:0;z-index:39;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.82);cursor:zoom-out;padding:calc(10px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}#jimBig.hide{display:none}#jimBig img{display:block;max-width:100%;max-height:100%;border-radius:8px}#jimBig button{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;padding:10px 18px;font-size:18px;font-weight:700}'; document.head.appendChild(c); }
const flyBig = on => { let b = $('jimBig'); if (!b) { if (!on) return; b = document.createElement('div'); b.id = 'jimBig'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', 'Uncle Jimmy & Cousin Donnie Softball Tournament');
    b.innerHTML = '<img alt="2nd Annual Uncle Jimmy & Cousin Donnie Softball Tournament, May 14-15. All levels welcome. $500 per team, 4 games guaranteed. Please call Uncle Jimmy to get a team in."><button type="button">✕ Close</button>'; b.onclick = () => flyBig(false); $('vEvent').appendChild(b); }
  if (on) b.querySelector('img').src = flyPic(''); b.classList.toggle('hide', !on); if (on) b.querySelector('button').focus(); };
document.addEventListener('keydown', e => { const b = $('jimBig'); if (e.key === 'Escape' && b && !b.classList.contains('hide') && b.getClientRects().length && !playing) { e.preventDefault(); e.stopImmediatePropagation(); flyBig(false); } }, true);
function flyDraw(cfg) { const on = !BG && ((cfg || {}).setup || {}).park === 'pap' && Date.now() < FLY_END && LS('sbFlyX') !== cur.eid; let f = $('jimFly');
  if (!on || playing) flyBig(false);
  const g = $('vEvent'); g.classList.toggle('hasFly', on); if (!on) { if (f) f.remove(); return; } if (f) return;
  f = document.createElement('div'); f.id = 'jimFly'; f.innerHTML = '<button type="button" class="jfGo" title="Click to see it big"><img alt="" src="' + flyPic('s_') + '"><span class="jfT">Uncle Jimmy &amp; Cousin Donnie Tournament, May 14-15<br><i>' + (touchDev() ? 'Tap' : 'Click') + ' to see it big</i></span></button><button type="button" class="jfX" title="Take this off the screen" aria-label="Take this off the screen">✕</button>';
  f.querySelector('.jfGo').onclick = () => flyBig(true); f.querySelector('.jfX').onclick = () => { LS('sbFlyX', cur && cur.eid); flyBig(false); f.remove(); g.classList.remove('hasFly'); }; g.querySelector('.grid').before(f); }
function batDraw(cfg, ev, r) { const c = r < 0 && ev.status === 'open' ? batOnly(cfg) : ''; let b = $('batOnly'); if (!c) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'batOnly'; b.className = 'dFlash'; $('evRules').before(b); }
  const t = '⚾ ' + c + ' Hitters Only' + (hpVal(cfg.hitPick) === 'random' ? '' : ' to choose from'); if (b.textContent !== t) b.textContent = t; }
const isOff20 = cfg => { const s = [...new Set((cfg || {}).hitters || [])], top = HR_RANK.slice(0, 26); /* also the Top 20 button's list with a hitter swapped (DW's 9 PM, 12-29) */ return s.length >= 20 && s.every(h => OFF20.includes(h) || top.includes(h) || h === 'Tyler Storey' || h === 'Filip Cabell-Washington'); };   /* DW 2026-12-29: "If its the top 20 hitters don't say uneven hitters" */
function unevTxt(cfg) { cfg = cfg || {}; if (isAny(cfg) || isPureCfg(cfg) || isOff20(cfg)) return ''; const d = (cur || {}).data || {}, n = d.config === cfg ? Math.max(2, Object.keys(d.realPlayers || d.players || {}).length) : 2;
  const G = {}; for (const h of new Set(cfg.hitters || [])) { const c = LEGENDS().includes(h) ? 'Major' : clsOf(h); G[c] = (G[c] || 0) + 1; }
  const cs = HC_ORDER.filter(c => G[c]); return cs.length < 2 || G[cs[0]] >= n ? '' : 'only ' + G[cs[0]] + ' ' + cs[0] + ', the other ' + cs.slice(1).reduce((a, c) => a + G[c], 0) + ' are ' + cs.slice(1).join(' or '); }
/* hitcls 2026-12-27 (DW): the hitters in the event description go Major, AA, A, B, each class A to Z by first name (DW's pick). Legends and hitters who are only on the Creator Team come last. Display only: the saved list keeps its order. */
const HC_ORDER = ['Major', 'AA', 'A', 'B', 'C', 'D', 'E', 'Legends', 'Creator Team'];
const hcOf = n => { if (LEGENDS().includes(n)) return 'Legends'; const t = TEAMS.filter(([, ns]) => ns.includes(n)).map(([t]) => t); return t.length && t.every(x => x === 'Creator Team') ? 'Creator Team' : clsOf(n); };
const hitGroups = hs => { const G = {}; for (const n of hs || []) (G[hcOf(n)] = G[hcOf(n)] || []).push(n); return HC_ORDER.filter(c => G[c]).map(c => [c, G[c].sort((a, b) => dn(a).localeCompare(dn(b)))]); };
const hitByCls = hs => hitGroups(hs).map(([c, ns]) => '<span class="hcRow" style="display:block"><b>' + c + ' (' + ns.length + '):</b> ' + ns.map(n => esc(dn(n)) + bh(n)).join(', ') + '</span>').join('');
/* the same order for the hitter buttons in the draft and in "everyone picks" (DW 2026-12-27): a class name on its own line, then its hitters */
const hitBtns = (hs, btn) => hitGroups([...new Set(hs || [])]).map(([c, ns]) => '<div class="hcHead" style="flex:0 0 100%;color:var(--gold);font-weight:700;margin-top:4px">' + c + '</div>' + ns.map(btn).join('')).join('');
function rulesHtml(cfg, ev, sos) {
  const LBL = !!(cfg.setup || {}).lball;
  if (LBL || (cfg.setup || {}).dist) { const L = '<b class="fmtP">' + (LBL ? 'Longest Ball: one round, the longest ball wins' : '10 Pitch Total Distance: one round, most total home run feet wins') + '</b>', T = 'Ties: more home runs, then the longest home run. A tie for first = a hit-off' + (LBL ? ', longest ball again: 3 swings each, then 1 swing each until someone wins' : '');
    return setupText(cfg.setup, L, T, null, pickLine(cfg)) + [LBL ? lballN(cfg.pitches) + ' swings a hitter. Only his longest fair ball counts, home run or not: where it lands, or its projected distance if it hits something first. No bounces or rolls. A foul or a miss = 0 ft' : '10 pitches a hitter. Only home runs count: the distances of all his home runs are added up. The board shows HR, total feet and average home run feet',
      'Start hitting within 1 minute or you forfeit. Head to head, the other hitter then moves on with a home run', 'If you leave during your round you have 1 minute to come back, less if there isn\'t enough time left to catch up, or you forfeit', (cfg.per | 0) > 1 ? 'Hitters per player: ' + cfg.per : null, cfg.league ? '🏆 League event: ' + esc(cfg.leagueName || '') + ' (counts in the league standings)' : null,
      isAny(cfg) ? 'Everyone picks their own hitter: anyone on the list, any time before the start. Two or more players can have the same hitter' : null, schedOpen(ev) ? whenHtml(ev) : null, (cfg.autoN | 0) > 0 ? schedOpen(ev) ? 'Room for ' + (cfg.autoN | 0) + ' players' : 'Starts by itself when ' + (cfg.autoN | 0) + ' players are in' : null, hostLbl(ev, cfg), isPureCfg(cfg) ? '<b style="color:#6dff8a">⚡ Perfect Swing: everyone hits with their own hitter</b>, the right swing for the strike location goes out within 32 ms, a wrong swing only within 10 ms, a bad swing never. Same pitches for everyone, in a different order' : 'Hitters (' + (cfg.hitters || []).length + ')' + (sos ? ' · <b title="Strength of Field: the average rating of the hitters in this event">SOF ' + sos + '</b>' : '') + ': ' + hitByCls(cfg.hitters)].filter(Boolean).join('<br>'); }   /* distchal 2026-12-21 */
  const ONE = oneRd(cfg) && !(ev && ev.hourly), fmtL = '<b class="fmtP">' + (ONE ? '1 round, winner takes all: the top score wins' : isBr(cfg.fmt) ? (CP.KINDS[cfg.fmt] || 'Compass bracket') + (cfg.fmt === 'compass' && cfg.size ? ' of ' + cfg.size : '') + ': head to head' : 'Round by Round Knockout: top scores move on') + '</b>';
  const tiesL = cfg.fmt === 'rr' ? 'Ties: one hit-off, 3 swings each; still tied = the farthest hit wins, homer or not (where it lands, not the roll)' : isBr(cfg.fmt) ? 'Ties: a 3-swing hit-off, then a 1-swing hit-off; still tied = the farthest hit on that swing wins, homer or not (where it lands, not the roll)' : ONE ? ONE_TIE : 'Ties: the longest home run, then the next longest. A tie for the championship = a hit-off: 3 pitches each, then 1 pitch each until someone wins';   /* DW 12-20: the ties line goes right under the Ball line */
  return setupText(cfg.setup, fmtL, tiesL, (turnTxt(cfg.setup) && turnTxt(cfg.setup) + ((turnOf(cfg.setup) || {}).o && cfg.fmt !== 'rr' ? '. Your turn ends early once you\'ve won or moved on for sure' : '')) || ((cfg.pitches || 12) + ' pitches a hitter'), pickLine(cfg)) + [(cfg.setup || {}).cls ? 'Class division: ' + cfg.setup.cls + ' hitters only' : null,
    isBr(cfg.fmt) ? FMT_NOTE[cfg.fmt].replace(/^Head to head\. /, '') : null,
    ev && ev.hourly && ev.status === 'open' && !isBr(cfg.fmt) && !cfg.cutPct ? 'Rounds: ' + cutShort('half') :   /* DW 12-21: hourly cuts are set at the start (hrHalves), not the saved slot cuts */
    !isBr(cfg.fmt) && cfg.cutPct ? 'Rounds: ' + cutShort(cutKey(cfg.cutPct)) + (CUTS[cutKey(cfg.cutPct)] && !CUTS[cutKey(cfg.cutPct)].top ? ', extra rounds until ' + FINAL_MAX + ' or fewer are left' : '') :
    !isBr(cfg.fmt) && cutsOf(cfg).some(c => c > 0) ? (cutsOf(cfg).length + 1) + ' rounds: ' + cutsOf(cfg).map((c, i, A) => 'top ' + c + (i === A.length - 1 ? ' make the finals' : ' make round ' + (i + 2))).join(', ') : null,
    cfg.setup ? null : tiesL,
    'Start hitting within 1 minute or you forfeit. Head to head, the other hitter then moves on with a home run', 'If you leave during your round you have 1 minute to come back, less if there isn\'t enough time left to catch up, or you forfeit',
    (cfg.per | 0) > 1 ? 'Hitters per player: ' + cfg.per : null, cfg.league ? '🏆 League event: ' + esc(cfg.leagueName || '') + ' (counts in the league standings)' : null,
    isAny(cfg) ? 'Everyone picks their own hitter: anyone on the list, any time before the start. Two or more players can have the same hitter' : null, schedOpen(ev) ? whenHtml(ev) : null, (cfg.autoN | 0) > 0 ? schedOpen(ev) ? 'Room for ' + (cfg.autoN | 0) + ' players' : 'Starts by itself when ' + (cfg.autoN | 0) + ' players are in' : null, hostLbl(ev, cfg), isPureCfg(cfg) ? '<b style="color:#6dff8a">⚡ Perfect Swing: everyone hits with their own hitter</b>, the right swing for the strike location goes out within 32 ms, a wrong swing only within 10 ms, a bad swing never. Same pitches for everyone, in a different order' : 'Hitters (' + (cfg.hitters || []).length + ')' + (sos ? ' · <b title="Strength of Field: the average rating of the hitters in this event">SOF ' + sos + '</b>' : '') + ': ' + hitByCls(cfg.hitters)]   /* DW 12-19: list the hitters, not just the count */.filter(Boolean).join('<br>'); 
}
/* evfold: is the first round over for the one looking? His own first turn is done, or (somebody watching) everybody's is. Not "round 2 has started": then the settings stayed open for the whole wait between the rounds (DW 2026-12-28).
   In a flow bracket the round number is the player's own, so the games of the first set are looked at instead. */
const r1Done = (d, st, ev, r, alive) => { if (ev.status === 'done' || ev.status === 'closed') return true; if (r < 0) return false; const all = d.rawScores || d.scores || {};
  if (Object.values(all).some(s => s && Object.keys(s).some(u => own(u) === me.uid && s[u] && s[u].done))) return true;
  if (st.flow) { const g = st.cp.m.filter(m => m.g && !m.bye && (m.wv0 ?? m.wv) === 0); return g.length > 0 && g.every(m => m.w != null); }
  return r > 0 || st.status === 'done' || (alive.length > 0 && alive.every(u => ((all[0] || {})[u] || {}).done || gfIs(st, u))); };
const eid0 = (r, ev) => cur.eid + (r < 0 && ev.status === 'open' ? 'o' : 'r');
function drawEvent0() {
  if (!cur) return; drawEvOn(); try { show('evCsv', (cur.ev || {}).status === 'done'); } catch (e) { }
  try { $('board').closest('table').style.display = ''; } catch (e) { }
  const ev = cur.ev || {}, d = cur.data || {}, cfg = d.config || {}, st = d.state || {}, isHost = ev.host === me.uid;
  const players = d.players || {}, assign = d.assign || {}, plan = st.plan || [];
  { const nP = Object.keys((cur.data || {}).players || {}).length; $('evTitle').textContent = (ev.hasPw ? '🔒 ' : '') + (ev.name || '') + (nP ? ' (' + nP + ')' : ''); $('evTitle').title = nP + ' players in this event'; }   /* DW 2026-12-17: how many are in it */
  try { drawGot(d, ev); } catch (x) { console.warn('drawGot', x); }
  try { drawStill(d, ev); } catch (x) { console.warn('drawStill', x); }
  try { hoTop(d, st, ev); } catch (x) { console.warn('hoTop', x); }
  { let eb = $('ehBox'); const tb = $('board').closest('table'); if (!eb && tb) { eb = document.createElement('div'); eb.id = 'ehBox'; eb.style.cssText = 'margin:8px 0;color:#ffb4a8;font-weight:600'; tb.after(eb); } if (eb) { const h = ehLines(d, st); if (eb.innerHTML !== h) eb.innerHTML = h; } }   /* earlyhit */
  const r = st.round ?? -1;
  const maxU = maxUsers(cfg), nJ = Object.keys(d.realPlayers || players).length;
  $('evStage').textContent = ev.status === 'closed' ? 'Closed' : ev.status === 'done' ? 'Finished' : r < 0 ? (schedOpen(ev) && evNow() < +ev.startAt ? 'Starts ' + whenTxt(ev.startAt) : 'Waiting to start') + ' · ' + nJ + ' joined' + (maxU < 256 ? ' of ' + maxU : '') + (ev.status === 'open' && !(d.realPlayers || players)[me.uid] && ev.host !== me.uid && nJ >= maxU ? ' · full, you are watching' : '') + (shutOn(ev) ? ' · closed to new players' : '') + (evHid(ev) ? ' · hidden from other players until ' + whenTxt(+ev.startAt - HIDE_MS) : '') :
    st.flow ? flTxt(st) : roundName(plan, r) + (st.status === 'hitting' ? ' · hitting now' : ' · done');
  { const rh = '<div class="secH"><b style="color:var(--gold)">Event settings</b><span class="secN secF">' + esc(parkName(cfg.setup)) + '</span>' + (wxHot(cfg.setup) ? '<b class="hotWx hotWxF" title="Hot and humid: the ball won\'t carry">Ball won\'t carry</b>' : '') + (unevTxt(cfg) ? '<b class="hotWx hotWxF" title="Uneven hitters: ' + unevTxt(cfg) + '">Uneven hitters</b>' : '') + '</div>' + rulesHtml(cfg, ev, sofEv(cur.data, ev)).split(/<br\s*\/?>/).filter(x => x.trim()).map(x => '<div>• ' + x + '</div>').join('');   /* DW 12-18: one per line, stacked, not a paragraph */
    if ($('evRules').__h !== rh) { $('evRules').__h = rh; $('evRules').innerHTML = rh; } }   /* DW 2026-12-13: settings up under the event title */
  batDraw(cfg, ev, r);
  try { flyDraw(cfg); } catch (x) { console.warn('flyDraw', x); }
  /* board: this round's scores; before round 1 just the players */
  const sc = (d.scores || {})[skOf(st)] || {}, alive = st.alive || Object.keys(players);
  let rows = Object.keys(players).map(u => ({ u, name: players[u].name, hitter: assign[u] || '', picks: anyOpen(d) ? anyPicks(d, u) : null, ...(sc[u] || {}), alive: alive.includes(u) }));
  if (st.mac) {   /* the champ and Macenko, in hitting order */
    const cu = st.champU || alive[0], mc = st.macStep ? sc[MACU] : (sc[cu] || {}).mac;
    rows = rows.map(x => x.u === cu ? { ...x, alive: true } : { ...x, alive: false });
    rows.push({ u: MACU, name: st.macStep ? ev.hostName + ' (host)' : 'Computer', hitter: MAC, ...(mc || {}), done: st.macStep ? !!(mc || {}).done : !!(sc[cu] || {}).done, alive: true, wait: st.macStep === 'champ' });
    rows = rows.filter(x => x.alive).concat(rows.filter(x => !x.alive));
  } else if (st.fmt === 'compass' && r >= 0 && st.cp) {   /* head to head: this round's games, two rows each */
    const byU = Object.fromEntries(rows.map(x => [x.u, x])), out = [], shown = new Set();
    for (const id of (st.tb ? st.tb.mids : (st.cp.waves || [])[r]) || []) { const m = st.cp.m[id]; if (!m || !m.A || !m.B || m.bye) continue; if (st.flow && m.w != null && !flNew(m)) continue;   /* flow: my own last game stays for a minute */ shown.add(m.A).add(m.B);
      const rowOf = u => st.flow && m.w != null ? { ...(byU[u] || { u }), sw: 0, pts: 0, hr: 0, mb: 0, long: 0, ...(((d.rawScores || {})[m.wv0] || {})[u] || {}), done: true } : { ...(byU[u] || { u }) };
      out.push({ head: 'Game ' + m.g + ' · ' + CP.cpGameName(st.cp, m) + (st.flow && m.w != null ? ' · over' : '') + (st.tb ? ' · TIED ' + (m.sc || [])[0] + '-' + (m.sc || [])[1] + ', HIT-OFF: ' + tbTxt(st) + ' each' + (tbLast(st.cp, st.tb.level, st.tb.big) ? ' (then the farthest hit)' : '') : '') }); { const ab = m.w === 1 ? [m.B, m.A] : [m.A, m.B]; out.push(...ab.map(u => ({ ...rowOf(u), alive: true }))); } }   /* DW 12-21: a decided game lists its winner first (DW2 won the final 9-8 but safetdawgmd was on top) */
    rows = out.concat(rows.filter(x => !(st.flow ? shown.has(x.u) : alive.includes(x.u))).map(x => ({ ...x, alive: false })));
  } else rows = r >= 0 ? ffLast(st, r, rankRows(rows.filter(x => x.alive))).concat(rows.filter(x => !x.alive)) : rows;
  /* outstand 2026-12-24 (DW: "Once greyed out this list should just go into the final standings instead of being here at all"): anyone who is out leaves the scores and is listed
     with his place under them. In a bracket, a hitter who is still in but not in this set of games stays here, not greyed. */
  let outP = null; if (r >= 0 && ev.status !== 'done') { outP = outPlaces(d, st);
    const idle = rows.filter(x => !x.head && !x.alive && st.cp && !st.mac && outP[x.u] == null && inBr(st.cp, x.u));
    rows = rows.filter(x => x.head || x.alive).concat(idle.length ? [{ head: 'Still in, not hitting right now' }] : [], idle.map(x => ({ ...x, idle: true }))); }
  let rank = 0;
  { const sof = sofEv(cur.data, ev), t = r < 0 ? 'Players' : st.flow ? (flOpen(st).length ? 'Games being played now' : st.cp.m.some(m => m.w == null) ? 'The next games start in a few seconds' : 'The last game') : roundName(plan, r) + ' scores';   /* DW 12-19: SOF next to Hitters */
    const nB = r < 0 || ev.status === 'done' ? Object.keys(players).length : alive.length, h = esc(t) + (nB ? ' (' + nB + ')' : '') + (sof ? ' <span title="Strength of Field: the average rating of the hitters in this event" style="font-size:15px;color:var(--gold);cursor:help">SOF ' + sof + '</span>' : ''); if ($('boardTitle').innerHTML !== h) $('boardTitle').innerHTML = h; }
  const cpMode = st.fmt === 'compass' && !st.mac, wOK = canWatch() && st.status === 'hitting' && ev.status === 'running';   /* hostwatch */
  const pitchesNow = st.tb ? tbN(st) : turnOf(cfg.setup) ? (turnOf(cfg.setup).t ? '⏱' : 'outs') : (cfg.pitches || 10);
  const bCut = !cpMode && !st.mac && r >= 0 && ev.status !== 'done' ? (() => { const pl = st.plan || []; return r < pl.length - 1 ? (pl[r + 1] | 0) : 0; })() : 0, bAlive = rows.filter(x => x.alive && !x.head).length;   /* DW 2026-12-16: cut line */
  const DST = isDistEv(d), LBL = isLongEv(d);   /* distchal 2026-12-21: Total ft in the Points column, Avg ft in the $ column. longball: his longest ball in the Points column */
  $('boardT').classList.toggle('noMb', !DST && !((cfg.setup || {}).money || (st.tb && st.tb.big) || rows.some(x => x.mb)));
  { const th = $('boardT').querySelectorAll('thead th'); if (th.length >= 8) { const want = DST ? ['Total ft', 'Avg ft'] : LBL ? ['Longest ball', '$'] : ['Points', '$']; if (th[3].textContent !== want[0]) { th[3].textContent = want[0]; th[5].textContent = want[1]; th[3].title = DST ? 'Total distance: the feet of all his home runs added up' : LBL ? 'His farthest fair ball, home run or not. No bounces or rolls' : ''; th[6].textContent = LBL ? 'Long HR' : 'Long'; th[5].title = DST ? 'Average home run distance' : 'Moneyball home run (worth 2)'; } } }   /* mbcol 2026-12-20 (DW): $ column only in events with a moneyball */
  const eL = eloLive(d, st); $('boardT').classList.toggle('noRt', !(eL && eL.show.size));   /* rating +/- column once somebody is out */
  rowKeep($('board'), (bCut && bAlive > bCut ? ['<tr><td colspan="9" class="cond" style="color:#ffd23f;font-size:16px;font-weight:700;padding:2px 0 6px">' + esc((advTxt() || {}).txt || ('Top ' + bCut + ' move on')) + ' (thick line)</td></tr>'] : []).concat(rows.length ? rows.map((x, i) => x.head ? '<tr><td colspan="9" style="color:#9fb3d9;font-size:12px;padding-top:8px;border-bottom:1px solid #2f4a85">' + esc(x.head) + '</td></tr>' :
    '<tr class="' + (x.alive || x.idle ? '' : 'out ') + (own(x.u) === me.uid ? 'me' : '') + '"' + (bCut && bAlive > bCut && x.alive && !cpMode && rank + 1 === bCut ? ' data-cut="1"' : '') + '><td>' + (x.alive && !cpMode ? ++rank : '') + '</td><td><span class="cu" data-u="' + esc(own(x.u)) + '" data-n="' + esc((players[own(x.u)] || {}).name || x.name || '') + '">' + bdg(own(x.u)) + esc(x.name || (players[x.u] || {}).name || '') + '</span>' + (x.u === MACU ? '' : evTag(own(x.u))) + (wOK && x.alive && !x.done && x.u !== MACU && own(x.u) !== me.uid ? ' <button class="wBtn" data-w="' + esc(x.u) + '" data-n="' + esc((players[own(x.u)] || {}).name || x.name || '') + '" title="Watch this hitter. It never slows him down.">👁 Watch</button>' : '') + (x.u !== MACU && eL ? '<div class="rtP">' + eloCell(eL, x.u) + '</div>' : '') + '</td><td>' + (x.hitter ? pl(x.hitter) + bh(x.hitter) : x.picks && x.picks.some(Boolean) ? x.picks.filter(Boolean).map(h => pl(h) + bh(h)).join(', ') : '·') + '</td>' +   /* DW 2026-12-16: ratings in the Hitters list */
    '<td class="n">' + (r >= 0 && x.alive ? (DST ? hdOf(x).toLocaleString('en-US') : LBL ? '<b>' + ftTxt(farOf(x)) + '</b>' : (x.pts ?? x.hr ?? 0)) : '') + '</td><td class="n">' + (r >= 0 && x.alive ? (x.hr | 0) + ctS(x) : '') + '</td><td class="n mbC">' + (DST ? (r >= 0 && x.alive && avgFt(x) ? avgFt(x) : '') : r >= 0 && x.alive && x.mb ? '<b class="mbD" title="Hit the moneyball out (worth 2)">' + '$'.repeat(Math.min(3, x.mb | 0)) + '</b>' : '') + '</td><td class="n">' + (x.long ? x.long + ' ft' : '') + '</td><td class="n">' + (r >= 0 && x.alive ? (x.wait ? 'next' : x.done ? 'done' : pitchesNow === '⏱' ? (x.sw | 0) + ' pitches' : pitchesNow === 'outs' ? progTxt(turnOf(cfg.setup), x) : (x.sw | 0) + '/' + pitchesNow) : '') + '</td><td class="n rtC">' + (x.u === MACU ? '' : eloCell(eL, x.u)) + '</td></tr>') :
    ['<tr><td colspan="9" class="muted">Nobody has joined yet.</td></tr>']), eid0(r, ev));   /* a line numbered again by markGone before the start is not kept past it */
  /* DW 12-22: a finished event shows the final standings (total points, everybody's place) here, not the last round with everyone else greyed out */
  { let fs = $('finStand'); if (!fs) { fs = document.createElement('div'); fs.id = 'finStand'; $('boardT').before(fs); }
    const h = ev.status === 'done' && r >= 0 && (st.champ || st.status === 'done') ? standHtml(d, st, players, assign, true) : '';
    if (fs.__h !== h) { fs.__h = h; fs.innerHTML = h; } $('boardT').style.display = h ? 'none' : '';
    if (h) { const t = $('boardTitle').firstChild; if (t && t.nodeType === 3) t.nodeValue = 'Final standings (' + Object.keys(players).length + ')' + ($('boardTitle').children.length ? ' ' : ''); } }
  { let k = $('ctKey'); if (!k) { k = document.createElement('div'); k.id = 'ctKey'; k.className = 'muted'; k.style.cssText = 'font-size:13px;margin-top:4px'; $('boardT').after(k); }
    const h = ctKey(ev.status !== 'done' && r >= 0 && rows.some(x => x.alive && bonOf(x))); if (k.__h !== h) { k.__h = h; k.innerHTML = h; }
    let os = $('outStand'); if (!os) { os = document.createElement('div'); os.id = 'outStand'; os.style.marginTop = '16px'; k.after(os); }   /* outstand */
    const n = outP ? Object.keys(outP).length : 0, oh = n ? '<h3 class="cond secH" style="font-size:21px;margin:0 0 6px" title="Everyone who is out, with the place he finished. Points and home runs are his totals from every round.">Final standings (' + n + (st.mac ? ' players' : ' out so far') + ')</h3>' + standHtml(d, st, players, assign, true, outP) : '';
    if (os.__h !== oh) { os.__h = oh; os.innerHTML = oh; } }   /* ctstar */
  drawBracket(d, st, players, assign, cfg);
  secSync({ ev: cur.eid, r1Over: r1Done(d, st, ev, r, alive) /* evfold */, phase: ev.status === 'done' || ev.status === 'closed' ? 2 : r < 0 ? 0 : 1, bracket: !$('bracket').childNodes.length ? '' : isBr(cfg.fmt) || st.fmt === 'compass' ? 'Bracket' : 'Rounds' });   /* evsec */
  /* champion */
  $('champBox').innerHTML = ev.status === 'done' && st.champ ? '<div class="champ">🏆 ' + esc(dnC(st.champ)) + '</div>' + (st.tieBy && !st.cp ? '<div style="text-align:center;color:#ffd23f;font-weight:700">' + esc(tieTxt(st.tieBy)) + '</div>' : '') + '<div class="muted" style="text-align:center;margin-bottom:10px">The Home Run Derby Champion' + (st.macLine ? '<br><b style="color:var(--ink)">' + esc(st.macLine) + '</b>' : '') + '</div>' : '';
  /* host buttons */
  show('hostBar', isHost); $('hostBar').style.display = isHost ? 'flex' : '';
  { let od = $('ownerDel'); if (!od) { od = document.createElement('button'); od.id = 'ownerDel'; od.className = 'red'; od.textContent = 'Delete event (owner)'; od.style.marginTop = '12px'; od.onclick = () => deleteEvent(cur.eid, (cur.ev || {}).name, true); $('myBar').after(od); } const t = amOwner ? 'Delete event (owner)' : 'Delete event (moderator)'; if (od.textContent !== t) od.textContent = t; show('ownerDel', !isHost && (amOwner || modCanDel(ev) && r < 0)); }
  { let ot = $('ownerTake'); if (!ot) { ot = document.createElement('button'); ot.id = 'ownerTake'; ot.textContent = 'Take over hosting (moderator)'; ot.title = 'For a stuck event whose host left: you become the host and your lobby moves the event on. The Macenko Challenge is skipped; the final\'s winner is the champion.'; ot.style.margin = '12px 0 0 8px';
      ot.onclick = () => { if (confirm('Take over hosting "' + ((cur.ev || {}).name || 'this event') + '"?')) takeHost(true); }; $('ownerDel').after(ot); }
    show('ownerTake', amMod() && !isHost && (ev.status === 'running' || ev.status === 'open')); }   /* DW 2026-12-17: moderators too, waiting events too */
  const hitting = st.status === 'hitting', allDone = r >= 0 && hitting && !st.flow && alive.every(u => (sc[u] || {}).done || gfIs(st, u)) && !ehOpen(st), between = r >= 0 && !st.flow && ev.status !== 'done' && (allDone || st.status === 'done');
  let topHost = '';
  if (isHost) {
    if (st.flow) flowTick(); else { ehTick(d, st); gfTick(d, st); }
    const n = Object.keys(players).length;
    const drOn = !!(d.draft && d.draft.order && !d.draft.done);
    const selfPick = cfg.hitPick === 'draft';   /* DW 2026-12-15: the event says how hitters are handed out */
    const anyP = isAny(cfg), nE = anyOpen(d) ? n * Math.max(1, cfg.per | 0) : n;   /* everyone picks: hitters are handed out at the start, so count players x hitters each */
    show('hAssign', r < 0 && !drOn && !isPureCfg(cfg) && !anyP && (!selfPick || Object.keys(assign).length > 0)); { const got = Object.keys(assign).length > 0; $('hAssign').disabled = got || assignBusy || n * Math.max(1, cfg.per | 0) < 2; $('hAssign').textContent = got ? 'Hitters picked ✓' : 'Pick random hitters'; }   /* onepick 2026-12-25 (DW): the owner gets one press, no re-rolls */   /* DW 12-20 (Tikebilly): a host alone picking hitters locked everyone else out */ show('hDraft', r < 0 && !drOn && selfPick && !Object.keys(assign).length); $('hDraft').disabled = !n; show('hEdit', r < 0 && !drOn);
    const last = r >= 0 && r >= plan.length - 1;
    show('hStart', ev.status !== 'done' && (!hitting || allDone));
    const macNext = last && cfg.mac && !st.mac;
    const tiePend = between && tieNext(d, st);   /* DW 12-17: it said Crown the champion with a hit-off still to come */
    $('hStart').textContent = r < 0 ? 'Start round 1' : between && tiePend ? '⚔ Tied: start the hit-off' : between ? (st.mac ? (st.macStep === 'champ' ? 'Macenko hits now (you)' : 'Crown the champion') : macNext ? 'Start the Macenko Challenge' : last ? 'Crown the champion' : st.fmt === 'compass' ? 'Next set of hitters: start ' + roundName(plan, r + 1) : startTxt(plan, r + 1))   /* DW 12-21: "Make the cut" read as if the host made it */ : 'Start';
    const needN = cfg.fmt === 'compass' && cfg.size ? cfg.size | 0 : 2;   /* DW 2026-12-10: a compass of N starts once N hitters are in */
    $('hStart').disabled = r < 0 ? (pickBusy(st) && !!pickHold || nE < needN || (selfPick && !Object.keys(assign).length)) : false;   /* onepick: a late joiner with no hitter gets one at the start (fillMissing) */   /* DW 2026-12-17: random hitters = Start hands them out itself if the host skipped Pick random hitters */   /* DW 2026-12-07: a derby needs 2 or more hitters (alone it jumped to the Macenko Challenge) */
    show('hEnd', hitting && !allDone && amMod());   /* DW 12-18 safeguard: only moderators can end a round by hand */
    $('hostNote').textContent = r < 0 && nE >= 2 && nE < needN ? 'Waiting for ' + (needN - nE) + ' more hitter' + (needN - nE === 1 ? '' : 's') + ' to fill the bracket of ' + needN + '. (Edit event to pick a smaller bracket.)' : r < 0 ? (nE === 1 && !(Object.keys(assign).length > 1) ? 'You need at least 2 hitters to start: wait for someone to join.' : n ? (Object.keys(players).some(u => !assign[u]) ? (drOn ? 'Finish the hitter draft, then start.' : selfPick && !Object.keys(assign).length ? 'Start the hitter draft, then start.' : isPureCfg(cfg) ? 'Ready. Everyone hits with their own hitter. Players can still join until you start.' : anyP ? anyCount(d) + ' Anyone who hasn\'t picked when you start gets a random hitter from the list.' + (ev.shut ? ' New players can\'t join.' : '') : Object.keys(assign).length ? 'Ready. Anyone without a hitter gets a random one when you start.' : 'Pick random hitters, then start.') : 'Ready. Players can still join until you start.') : 'Share the lobby link; players click Join on this event.')
      : st.flow ? 'Each game starts by itself as soon as both its hitters are ready' + (FL.CHAMP_LAST && (st.cp.kind === 'drop' || !st.cp.kind || st.cp.kind === 'double') ? '; the championship is played last, by itself' : '') + (outsRd(0) ? '.' : '. A game that runs out of time counts what both have.')
      : hitting && !allDone ? 'Waiting for every hitter to finish. The round ends by itself when the round clock at the top runs out (about 19 seconds a pitch plus 1 minute); "End round now" ends it sooner. Both count what they have.' : '';
    /* between rounds the next step starts by itself after everyone has had time to see the results */
    const akey = cur.eid + '/' + r + '/' + (st.t || '') + '/' + (st.macStep || '') + '/' + st.status;
    if (between && autoNext.key !== akey) { clearInterval(autoNext.iv); autoNext = { key: akey, at: Date.now() + (tiePend && st.tb ? Math.min(TIE_MS, AUTO_MS) : AUTO_MS), iv: setInterval(() => {
      if (!cur || autoNext.key !== akey) return clearInterval(autoNext.iv);
      const left = Math.ceil((autoNext.at - Date.now()) / 1000);
      if (left <= 0) { clearInterval(autoNext.iv); autoNext.iv = 0; hostAdvance('auto'); return; }
      $('hostNote').textContent = 'Next step starts by itself in ' + left + ' s (or press the button).'; }, 500) }; }
    if (!between && autoNext.iv) { clearInterval(autoNext.iv); autoNext = { key: null }; }
    /* DW 2026-12-16 live: a player who never opens his game (or leaves) never posts "done", because the 5-minute clock runs in his own browser.
       The host's lobby ends the round by itself ROUND_MAX after it started (DW 12-16: 5 minutes), counting what everyone has. */
    roundGuard = hitting && !allDone && st.t && !st.flow ? { key: cur.eid + '/' + r + '/' + st.t, at: st.t + roundMaxOf(st) } : null;   /* DW 2026-12-16: hit-offs 1 minute (+15 s for the game to load) */
    /* DW 2026-12-09: a button between rounds to go on: in the results pop-up and at the top of the event */
    { const go = between && !$('hStart').classList.contains('hide') && $('hStart').style.display !== 'none', txt = $('hStart').textContent;
      show('mResGo', go); $('mResGo').textContent = txt + ' ▶';
      $('hStart').classList.toggle('pulseGo', go); $('mResGo').classList.toggle('pulseGo', go);
      if (go) topHost = '<button class="go pulseGo" id="topNext" style="font-size:18px;padding:10px 18px">' + esc(txt) + ' ▶</button>'; }
    if (st.mac && st.macStep) liveMirror(d, st, sc, ev);
  }
  shutDraw(ev, cfg, isHost, r, st, nJ, maxU);
  /* everyone: the results pop up at the end of each round */
  /* DW 2026-12-16: players who are already out skip the between-rounds pop-up (they stay on the event page); the final results still pop up for everyone,
     and the pop-up closes itself once the next round starts, so nobody is left looking at "Next round starts in a few seconds". */
  const imIn = (st.alive || []).some(u => u === me.uid || u.startsWith(me.uid + '~'));
  /* finpop 2026-12-24 (DW): WW won Flip87's double elimination and the pop-up behind the fireworks said 5th. The event says done up to a second before its results
     arrive (evSnap), and the pop-up was drawn once, from the round before the final was decided. The final pop-up now waits for the saved result, like the fireworks. */
  const finWait = ev.status === 'done' && st.status !== 'done';
  if (finWait) { /* leave the pop-up that is up, if any, until the result is here */ }
  else if (st.flow) flowPop(d, st, players, assign, cfg, ev, imIn);
  else if (between || ev.status === 'done') { const pk = cur.eid + '/' + skOf(st) + '/' + (st.macStep || '') + '/' + ev.status; if (resShown !== pk && r >= 0 && !playing) { resShown = pk; if (imIn || ev.status === 'done') popResults(d, st, players, assign, cfg, ev); } }
  else if (resShown && !resShown.endsWith('/done') && $('mRes') && !$('mRes').classList.contains('hide')) show('mRes', false);
  drawLive(ev); drawChampWatch(d, st, players, assign, sc);
  /* my line */
  const mine = assign[me.uid], myE = myEntries(d);
  /* DW 2026-12-09: "Hit with your next hitter" / "Back to my round" sit at the top of the event, not under the board */
  $('topGo').innerHTML = topHost + (mine ? (''
    + (!rulesErr && st.status === 'hitting' && myE.length > 1 && myE.some(e => alive.includes(e) && (sc[e] || {}).done) && myE.some(e => alive.includes(e) && !(sc[e] || {}).done && !gfOut(st, e)) && !playing ? '<button class="go" id="rejoin">Hit with your next hitter: ' + esc(dn(assign[myE.find(e => alive.includes(e) && !(sc[e] || {}).done && !gfOut(st, e))])) + '</button>' : '') +
    (st.status === 'hitting' && !(myE.length > 1 && myE.some(e => alive.includes(e) && (sc[e] || {}).done)) && (myE.some(e => alive.includes(e) && !(sc[e] || {}).done && !gfOut(st, e)) || (isHost && st.macStep === 'mac' && !(sc[MACU] || {}).done)) ? '<button class="go" id="rejoin">Back to my round</button>' : '')) : '');
  { const tn = $('topNext'); if (tn) tn.onclick = () => { tn.disabled = true; hostAdvance(); }; }
  $('myBar').innerHTML = mine ? eloMine(d, st) + myE.map(e => '<div class="big">' + (myE.length > 1 ? 'Your hitter #' + (e.includes('~') ? e.split('~')[1] : 1) : 'Your hitter') + ': <span style="color:var(--gold)">' + pl(assign[e]) + '</span></div>' + (hitting && alive.includes(e) && !(sc[e] || {}).done && gfOut(st, e) ? '<div style="margin-top:6px;color:#ff6b6b"><b>You forfeited ' + (st.tb ? 'this hit-off' : 'this round') + ':</b> you did not get back in time.' + (titleRd(st, e) ? ' You are still the champion if you are ahead when it ends.' : '') + '</div>' : myStatus(d, st, sc, alive, players, e))).join('') +
    (phNote && st.status === 'hitting' && !playing ? '<div style="margin-top:8px;color:#ffb36b"><b>' + esc(phNote) + '</b> <button class="go" id="phRetry">▶ Try again</button></div>' : '') +
    (rulesErr ? '<div style="margin-top:8px;color:#ff6b6b"><b>Your score could not be saved.</b> The event host must publish the new Firebase rules before players can hit with more than one hitter.</div>' : '') +
    ''
    : players[me.uid] ? '<div class="muted">You are in. ' + (cur.ev && cur.ev.hourly ? 'It starts by itself' + (cur.ev.startAt ? ' at ' + new Date(cur.ev.startAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '') + '.' : isPureCfg(cfg) ? 'Waiting for the host to start. You hit with your own hitter.</div><div style="margin-top:8px"><button id="evMyHit" title="Change your hitter: size, looks, uniform, number and bat">Change My Hitter</button>' : isAny(cfg) ? 'Waiting for the host to start.' : cfg.hitPick === 'draft' && !Object.keys(assign).length ? (d.draft ? 'The hitter draft is on.' : 'Waiting for the host to start the hitter draft. Once it starts, you can pre-pick your hitter while you wait for your turn.</div><div style="margin-top:8px"><button data-fav10="1" title="Pick your 10 favorite hitters in order. If you miss your pick, you get your top favorite still left">⭐ My Top 10</button>') : 'Waiting for the host to pick hitters.') + '</div>' : '<div class="muted">You are watching this event.' + (r < 0 && Object.keys(assign).length ? ' The hitters are already picked, so no one else can join.' : pickBusy(st) ? ' It is about to start, so no one else can join.' : r < 0 && d.draft ? ' The draft has started, so no one else can join.' : r < 0 && isDraftCfg(cfg) && Object.keys(d.realPlayers || players).length >= maxUsers(cfg) ? ' The draft is full: there is a player for every hitter.' : !isHost && shutOn(ev) ? ' The host closed it to new players.' : '') + '</div>' + (shutBack(ev, cfg, r, st, assign, nJ, maxU) ? '<div style="margin-top:8px"><b>The host opened it to new players again.</b> <button class="go" id="shutJoin">Join</button></div>' : '');
  if (ev.status === 'closed') { $('topGo').innerHTML = ''; $('myBar').innerHTML = '<div class="big" style="color:#ffb3b3">This event was closed.</div><div style="margin-top:6px">' + esc(ev.closedWhy || 'The host left before starting it.') + ' Make a new event or join another one.</div>' + BACKLB + (isHost || amOwner ? '<div style="margin-top:10px"><button class="go" id="evReopen">↺ Reopen this event</button></div>' : '');   /* DW 2026-12-16 */
    const rb = $('evReopen'); if (rb) rb.onclick = async () => { rb.disabled = true; try { if (ev.host !== me.uid) throw new Error('only the host can reopen it'); await update(ref(db, 'events/' + cur.eid), { status: 'open', closedWhy: null }); } catch (x) { rb.disabled = false; alert('Could not reopen: ' + ((x && x.message) || x)); } }; }
  if (!mine && isHost && st.macStep === 'mac' && st.status === 'hitting' && !(sc[MACU] || {}).done) { $('myBar').innerHTML = '<div class="big">You hit as <span style="color:var(--gold)">' + pl(MAC) + '</span></div>'; $('topGo').innerHTML = '<button class="go" id="rejoin">Back to my round</button>'; }
  { const sj = $('shutJoin'); if (sj) sj.onclick = () => { sj.disabled = true; openEvent(cur.eid); }; }
  { const mb = $('evMyHit'); if (mb) mb.onclick = () => pureBuild(false, cfg.setup.park); }
  const rj = $('rejoin'); if (rj) rj.onclick = () => { dismissed = null; phNote = ''; LS('sbPhLoop', null); maybePlay(true); };
  const prt = $('phRetry'); if (prt) prt.onclick = () => { dismissed = null; phNote = ''; LS('sbPhLoop', null); maybePlay(true); };
  if (isHost && ev.status === 'done' && cfg.league && !st.lgSaved) lgSave(d, st, cfg);
  /* DW 2026-12-18: "make the winner before the Macenko Challenge the winner and count it as a completed tournament. The Macenko Challenge part is just extra."
     Ratings and results are saved as soon as the bracket ends (Macenko stage starts), not when the challenge ends. Needs the rules clause (state/mac); without it they still save at the end. */
  const macCount = ev.status === 'running' && st.mac && st.champU && !macCountFail[cur.eid];
  if (isHost && ev.status === 'running' && r >= 0 && !st.er && !st.mac && !ev.pracEv && !cfg.pracEv) eloSnap(d, st, cfg);
  if (isHost && ev.status === 'running' && r >= 0 && !st.er && !st.sof && (ev.pracEv || cfg.pracEv)) sofSnap(d, ev);
  if (isHost && (ev.status === 'done' || macCount) && !d.elo && !ev.pracEv && !cfg.pracEv) eloSave(d, st, cfg);
  if (isHost && (ev.status === 'done' || macCount) && !d.resSaved && !ev.pracEv && !cfg.pracEv) resSave(d, st, cfg, ev);
  { let mr = $('macRem'); if (!mr) { mr = document.createElement('div'); mr.id = 'macRem'; $('evRules').after(mr); }   /* DW 12-18: remind the event maker he hits as Macenko */
    const on = isHost && cfg.mac && cfg.macBy !== 'cpu' && ev.status !== 'done' && ev.status !== 'closed' && !(st.macStep === 'mac' && st.status === 'hitting');
    const h = !on ? '' : st.macStep === 'champ' ? '<div class="macR pulseGo">⚾ GET READY: you hit as Mike Macenko as soon as ' + esc(champName(d, st.champU)) + ' finishes. Stay on this page.</div>'
      : '<div class="macR">⚾ Reminder: you made a Macenko Challenge. When the bracket ends, <b>YOU hit as Mike Macenko</b> against the winner. The bracket winner is the champion either way.</div>';
    if (mr.innerHTML !== h) mr.innerHTML = h; }   /* DW 2026-12-12: daily/weekly leaders + official winners */   /* DW 2026-12-12: chess-style ratings */
  if (d.elo) eloApply(cur.eid, d.elo);
  drawDraft(d, isHost, d.realPlayers || players); drawSide(); voiceSync(); stayCheck(); preCpSync(); pickedSync();
}
/* DW 2026-12-09: once the event starts, a player stays on the game screen until his part of the event is over.
   Between his turns the game is unloaded and the event page (bracket, scores, results, the host's buttons, chat) shows in its place. */
let stay = null, stayHome = null, stayLeft = null;
function inMyPart() {
  if (!cur) return false; const ev = cur.ev || {}, d = cur.data || {}, st = d.state || {};
  if (ev.status === 'done' || (st.round ?? -1) < 0) return false;
  /* DW 2026-12-17: a host who is out no longer keeps the (empty, black) game screen beside the event page; the event page runs the event full width */
  const mine = myEntries(d).filter(e => (d.assign || {})[e]); if (!mine.length) return false;
  if (st.fmt === 'compass' && st.cp && st.cp.kind && st.cp.kind !== 'rr') return mine.some(e => !outIn(st.cp, e));   /* elimination brackets: until he is out */
  if (st.fmt === 'compass') return true;   /* compass: everyone hits for a place until the end */
  return mine.some(e => (st.alive || []).includes(e));   /* rounds: until he is knocked out */
}
function stayOn() {
  if (!cur || stay === cur.eid) return; stay = cur.eid; const v = $('vEvent'); stayHome = { p: v.parentNode, n: v.nextSibling };
  $('playWait').appendChild(v); show('play'); stayMode();
}
function stayOff() {
  if (!stay) return; stay = null; if ((pre || held) && !playing) stopPlay(); const v = $('vEvent'); if (stayHome && stayHome.p) stayHome.p.insertBefore(v, stayHome.n); stayHome = null;
  $('play').classList.remove('wait'); if (!playing) show('play', false); $('closeGame').textContent = '✕ Close game';
}
function stayMode() { const w = !!stay && !playing; $('play').classList.toggle('wait', w); $('closeGame').textContent = w ? '✕ Leave the game screen' : '✕ Close game'; }
function stayCheck() {
  if (playing && !playing.practice) { stayOn(); stayMode(); return; }
  if (stay && (!cur || cur.eid !== stay || !inMyPart())) { stayOff(); return; }
  if (!stay && cur && stayLeft !== cur.eid && inMyPart()) stayOn();
  stayMode();
}

let autoNext = { key: null }, resShown = null;
/* DW 2026-12-16 "Just make sure everything keeps moving": the host's lobby moves the bracket, so a host who leaves stopped the event.
   The host's lobby writes eventData/<eid>/hb every 15 s. If a running event's heartbeat is over 2 minutes old, the first player
   (by uid) who is still on the event page takes over as host (database rule allows exactly this). The new host's lobby then runs the rounds. */
const HOST_GONE = 120e3, HOST_GONE_RUN = 45e3, STALL_MS = 7 * 60e3 + 20e3;   /* DW 2026-12-16: a tie sat waiting for a host who was gone: a running event moves on after 45 s without the host */
/* roundstuck 2026-12-29 (the 10 PM hourly sat almost 5 minutes between rounds 1 and 2): everyone was done, the page that moves the event on did nothing, and while it kept sending its
   heartbeat nobody could step in for 7 minutes. Now that page gives up by itself STUCK_MS after a round is over and nothing has moved (the next step normally comes after 8 s): it sets its own heartbeat
   back, which lets the next page in under the database rules as they are. And stepping in is no longer for one page only: every page further down the line gets its turn a little later, so a page
   that sleeps is skipped. eventData/<eid>/ran keeps who ran the rounds. */
const STUCK_MS = () => window.__lbStuck || 25e3, STUCK = { k: '', at: 0, rest: 0 };
function overNow(ev, d) { const st = (d && d.state) || {}; if (!ev || ev.status !== 'running' || (st.round ?? -1) < 0 || st.flow || st.mac) return false; if (st.status === 'done') return true;
  const sc = (d.scores || {})[skOf(st)] || {}, al = st.alive || []; return st.status === 'hitting' && !!al.length && al.every(u => (sc[u] || {}).done || gfIs(st, u)) && !ehOpen(st); }
function ranNote(eid, what) { return update(ref(db, 'eventData/' + eid + '/ran'), { [Math.round(evNow())]: (me.name + ' | ' + (window.__lbMob ? 'phone' : 'computer') + (BG ? ' (background)' : '') + ' | ' + what).slice(0, 120) }).catch(() => { }); }
/* true = this page has given the event up for a minute (no heartbeat meanwhile) */
function stuckCheck(ev, d, eid) { const st = (d && d.state) || {}, now = Date.now(); if (!overNow(ev, d)) { STUCK.k = ''; STUCK.rest = 0; return false; }
  const k = eid + '/' + stKey(st); if (k !== STUCK.k) { STUCK.k = k; STUCK.at = now; STUCK.rest = 0; return false; }
  if (STUCK.rest) { if (now < STUCK.rest) return true; STUCK.rest = 0; STUCK.at = now; advancing = false; clearInterval(autoNext.iv); autoNext = { key: null }; setTimeout(() => { if (cur) evDraw(); }, 0); return false; }   /* nobody else was there: one more try from the start */
  if (now - STUCK.at < STUCK_MS()) return false;
  STUCK.rest = now + 60e3; console.warn('round is over but this page did not move it on: given up'); ranNote(eid, 'gave up after round ' + ((st.round | 0) + 1)); update(ref(db, 'eventData/' + eid), { hb: Math.round(evNow() - 50e3) }).catch(() => { }); return true; }
/* flowstuck 2026-12-30 (DW2 waited almost 5 minutes in Masin1899's Derby): the same for brackets whose games start by themselves (flow.js), which the check above leaves out. flowDue = by the rules
   something has to be saved now (a game to decide or to start). The page that runs the event gives it up when that stays so for STUCK_MS and nothing is saved (state/t stays); the next
   page steps in after HL_FLOW. A page that gave up gets the event back only after it is loaded again (FST.bad): it would only stop again. */
const FST = { k: '', at: 0, rest: 0, bad: '' }, HL_FLOW = 15e3;
function flowDue(d, bad) { const raw = d && d.rawState; if (!raw || !FL.isFlow(raw)) return false; try { return !!rawDo(() => FL.flowStep({ state: raw, scores: d.rawScores }, flowRules())); } catch (e) { return bad; } }
function flowStuck(d, eid) { const now = Date.now(), k = eid + '/' + ((d || {}).rawState || {}).t; if (!flowDue(d, true)) { FST.k = ''; FST.rest = 0; return false; }
  if (k !== FST.k) { FST.k = k; FST.at = now; FST.rest = 0; return false; }
  if (FST.rest) { if (now < FST.rest) return true; FST.rest = 0; FST.at = now; return false; }   /* nobody else was there: it goes on trying */
  if (now - FST.at < STUCK_MS()) return false;
  FST.rest = now + 60e3; FST.bad = eid; FLH.eid = ''; console.warn('the bracket does not move on this page: given up'); ranNote(eid, 'gave up, bracket did not move'); update(ref(db, 'eventData/' + eid), { hb: Math.round(evNow() - 50e3) }).catch(() => { }); return true; }
/* whose turn is it to step in: people sitting on the event page first, then those hitting, each 6 s after the one before (a minute at most) */
function stepWait(ev, eid, pl) { const P = lobbyPeople || {}, hit = u => (u === me.uid ? presH : (P[u] || {}).h) === 't' ? 1 : 0;
  const here = Object.keys(pl).filter(u => u === me.uid || (u !== ev.host && (P[u] || {}).ev === eid)).sort((a, b) => hit(a) - hit(b) || (a < b ? -1 : 1)); return Math.min(60e3, here.indexOf(me.uid) * 6e3); }
/* hostleft 2026-12-29 (the 11 PM hourly, 54 s between rounds 1 and 2: the page running it was closed, and nobody may step in until its heartbeat is 45 s old): with every beat the page leaves the
   database a note for the moment its connection drops, "set the heartbeat 46 s back", so the next page may step in at once. HL_SEEN: how long this page has seen the same heartbeat; between rounds
   5 s are enough, while people are hitting it stays 45 (a host's phone changes from the lobby to the game and back). */
const HL = { k: '', at: 0, arm: '' }, HL_OVER = 5e3;
const hlSeen = (eid, hb) => { const k = eid + '/' + hb; if (HL.k !== k) { HL.k = k; HL.at = Date.now(); } return Date.now() - HL.at; };
function hlArm(eid) { HL.arm = eid; onDisconnect(ref(db, 'eventData/' + eid + '/hb')).set(Math.round(evNow() - 46e3)).catch(() => { }); }
function hlDrop() { if (!HL.arm) return; const e = HL.arm; HL.arm = ''; onDisconnect(ref(db, 'eventData/' + e + '/hb')).cancel().catch(() => { }); }
/* hostwalk 2026-12-30 (5 PM Official: 46 s between rounds 3 and 4): the page running the event went Back to Lobby. It was not closed, so nothing told the others, and they waited the full 45 s.
   Leaving the event page now says so too: between rounds the next page steps in after 5 to 10 s; while people hit it still takes 45. */
function hlLeave() { const c = cur; if (!c || !c.ev || !me || c.ev.host !== me.uid || c.ev.status !== 'running') return; hlDrop(); update(ref(db, 'eventData/' + c.eid), { hb: Math.round(evNow() - 46e3) }).catch(() => { }); }
document.addEventListener('visibilitychange', () => { try { if (document.hidden && window.__lbMob && cur && cur.ev && me && cur.ev.host === me.uid && overNow(cur.ev, cur.data)) update(ref(db, 'eventData/' + cur.eid), { hb: Math.round(evNow() - 46e3) }).catch(() => { }); } catch (e) { } });   /* a phone put away between rounds falls asleep; if it doesn't, its next beat takes this back */
async function hbTick() { if (!me || !me.uid) return;
  /* DW 2026-12-16: the host's lobby keeps every event it hosts alive, even from the main lobby screen (not only while on the event page) */
  for (const [k, e] of Object.entries(lobbyEvents || {})) if (e && e.host === me.uid && e.status === 'open' && (!cur || cur.eid !== k))   /* DW 2026-12-16 live: a running event moves on only from the host's event page, so no beat from the main screen (players take over after 45 s) */
    update(ref(db, 'eventData/' + k), { hb: serverTimestamp() }).catch(() => { });
  if (HL.arm && (!cur || !cur.ev || cur.eid !== HL.arm || cur.ev.host !== me.uid || cur.ev.status !== 'running')) hlDrop();
  if (!cur || !cur.ev) return; const ev = cur.ev, eid = cur.eid, d = cur.data || {};
  if (ev.status === 'done' || ev.status === 'closed') return;
  if (ev.host === me.uid) { if (ev.by === me.uid) { hostAsk(null); if (ev.byName && ev.hostName !== me.name) update(ref(db, 'events/' + eid), { hostName: me.name }).catch(() => { }); } else if (await hostGive(ev, d, eid)) return;
    if (stuckCheck(ev, d, eid) || flowStuck(d, eid)) return;   /* roundstuck, flowstuck */
    update(ref(db, 'eventData/' + eid), { hb: serverTimestamp() }).then(() => { if (cur && cur.eid === eid && (cur.ev || {}).host === me.uid && cur.ev.status === 'running') hlArm(eid); }).catch(() => { });
    const pn = Object.keys(d.players || {}).length; if (pn && (ev.status === 'open' ? pn !== (ev.pn | 0) : pn > (ev.pn | 0)) && Date.now() - (hbTick.pn || 0) > 9e3) { hbTick.pn = Date.now(); update(ref(db, 'events/' + eid), { pn }).catch(() => { }); }   /* onlist: "7 joined" on the Events list. DW 12-28: "12 players" once it is under way (late joiners add to it, leavers stay counted) */
    return; }
  const st0 = d.state || {}, nowS = Date.now() + srvOff, seen = hlSeen(eid, d.hb || 0);
  /* DW 2026-12-16 "If the host leaves then just move it on yourself": a running round that has not moved for 7 minutes (rounds end at 5)
     means the host's lobby is not moving it, whatever its heartbeat says (older lobbies beat from the main screen) */
  const stT = d.rawState ? d.rawState.t : st0.t, stalled = ev.status === 'running' && typeof stT === 'number' && nowS - stT > (st0.tb ? 170e3 : STALL_MS);   /* hit-offs: under 3 minutes */
  if (ev.by === me.uid && !ev.hourly && !(d.config || {}).modTook && !stalled && !(STUCK.rest > Date.now()) && FST.bad !== eid && !document.hidden && !(srvRuns(ev) && typeof d.hb === 'number' && nowS - d.hb < HOST_GONE_RUN)) {   /* hostkeep: my event, and I'm back on its page */
    if (amMod() || (typeof d.hb === 'number' && nowS - d.hb > HOST_GONE_RUN && (d.players || {})[me.uid])) await hostBack(eid);
    else hostAsk(eid);   /* the database lets a regular maker take it only from a page that is gone, so the page running it hands it back */
    return; }
  hostAsk(null);
  { const hs = hsState(); if (hs && hs.ok && (nowS < hs.at + 30e3 || schedWait(ev))) { if (nowS >= hs.at && hsFirst(hs)) await hsTake(hs); return; } }   /* hoststart: counting down (or starting) without the host */
  if (!stalled && (!d.hb || nowS - d.hb < (ev.status === 'running' ? HOST_GONE_RUN : HOST_GONE))) return;
  const hbFresh = d.hb && nowS - d.hb < HOST_GONE_RUN; if (hbFresh && (st0.mac || stillHitting().length)) return;   /* DW 12-17: never take over from a host who is still here while someone is swinging or he is in the Macenko Challenge */   /* no heartbeat = an older host lobby: leave it alone */
  const pl = (ev.status === 'open' ? d.players : d.realPlayers) || {}; if (!pl[me.uid]) return;
  if (STUCK.rest > Date.now() || (FST.bad === eid && !stalled)) return;   /* roundstuck, flowstuck: this page has given it up */
  { const run = ev.status === 'running', need = overNow(ev, d) ? HL_OVER : flowDue(d, false) ? HL_FLOW : HOST_GONE_RUN, late = Math.max(!d.hb ? -1 : run ? seen - need : nowS - d.hb - HOST_GONE, stalled ? nowS - stT - (st0.tb ? 170e3 : STALL_MS) : -1); if (late < stepWait(ev, eid, pl)) return; }
  if (begunOpen(ev, d)) takeHost(false);   /* startsave: it has started, so it goes on */
  else if (ev.status === 'open') { if (!ev.hourly && !schedWait(ev)) closeHostGone(); } else if (ev.status === 'running') takeHost(false);
}
/* hostkeep for every maker: his page puts "hk: <event>" in his own online row while he wants his event back; the page running it sees that and gives it back */
/* srvhost 2026-12-30 (DW: "The game should be running all events at this point"): DW's own server runs events with this same page in hidden frames (lobby/referee.js), signed in as the moderator
   account "Game Server". While it is alive nobody asks for the event back; when its heartbeat stops, everything below works as before (a player's page steps in). */
const srvRuns = ev => !!(ev && ukey(ev.hostName || '') === 'gameserver'), iAmSrv = () => !!(BG && me && ukey(me.name || '') === 'gameserver');
let hkOn = null;
function hostAsk(eid) { if (BG) return; const row = (lobbyPeople || {})[me.uid] || {}; if (eid ? row.hk === eid : !row.hk && !hkOn) return; hkOn = eid; update(ref(db, 'presence/' + me.uid), { hk: eid }).catch(() => { }); }
async function hostGive(ev, d, eid) { if (iAmSrv() || ev.hourly || !ev.by || !ev.byName || (d.config || {}).modTook || advancing || ((lobbyPeople || {})[ev.by] || {}).hk !== eid) return false;
  try { await update(ref(db, 'eventData/' + eid), { hb: serverTimestamp(), 'config/autoHost': null }); await update(ref(db, 'events/' + eid), { host: ev.by }); /* the database lets only the maker write the maker's name: his page does that (hbTick) */ console.log('hosting handed back to its maker'); return true; }
  catch (e) { console.warn('host give', e && e.message); return false; } }
async function hostBack(eid) { try { await update(ref(db, 'events/' + eid), { host: me.uid, hostName: me.name, byName: me.name });
    await update(ref(db, 'eventData/' + eid), { hb: serverTimestamp(), 'config/autoHost': null }); console.log('hosting is back with its maker'); } catch (e) { console.warn('host back', e && e.message); } }
setInterval(hbTick, 5000);   /* fix 12-18 (DW waited on a tie while the host was gone): check every 5 s, so a gone host is replaced 45-50 s after his last beat, not up to 60 s */
/* hoststart 2026-12-25 (DW picked "Start it without the host"; B-Squad: hosts make a derby, leave, and everyone waiting is sent off): the host's lobby has been silent for 45 s
   and 4 or more players are in: everyone on the event page sees a 60 s countdown, then the first player's lobby starts it and runs it in the background (Host: Automatic, no
   host buttons), like the hourlies. The countdown is worked out from the host's last heartbeat, so every screen shows the same time and it goes away by itself when he is back.
   Fewer than 4 (or a compass bracket that isn't full): closed 2 minutes after he left, as before. A scheduled event starts 2 minutes after its time; with too few players it waits 10 minutes, then closes.
   Never the 9 PM Official (events marked official) and not the hourlies, which have their own start. Needs the database rule that lets a joined player take over an open event. */
const HS_GONE = 45e3, HS_WAIT = 60e3, HS_MIN = 4, HS_LATE = 60e3;   /* DW 2026-12-26 picked "2 minutes": the countdown shows 1 minute after a set start time, the start is at 2 (was 10; the database rule allows it from 110 s) */
function hsState() { const ev = cur && cur.ev, d = cur && cur.data; if (!me || !ev || !d || ev.status !== 'open' || ev.hourly || ev.official || ev.host === me.uid || typeof d.hb !== 'number' || ((d.state || {}).round ?? -1) >= 0) return null;
  const now = Date.now() + srvOff, base = Math.max(d.hb + HS_GONE, +ev.startAt ? +ev.startAt + HS_LATE : 0); if (now < base) return null;
  const cfg = d.config || {}, us = Object.keys(d.players || {}).filter(u => u !== ev.host && !leftSite(u)), drafting = !!(d.draft && d.draft.order && !d.draft.done);
  const nE = anyOpen(d) ? us.length * Math.max(1, cfg.per | 0) : us.length, need = Math.max(HS_MIN, cfg.fmt === 'compass' && cfg.size ? cfg.size | 0 : 0);
  return { us, need, drafting, ok: drafting ? us.length >= 2 : us.length >= HS_MIN && nE >= need, at: drafting ? base : base + HS_WAIT, close: +ev.startAt ? 0 : d.hb + HOST_GONE }; }   /* a hitter draft already going: carry on right away */
const hsFirst = hs => iAmSrv() || hs.us.filter(u => u === me.uid || ((lobbyPeople || {})[u] || {}).ev === cur.eid).sort()[0] === me.uid;
const HS = { busy: false, eid: '', at: 0, said: '' };
async function hsTake(hs) { if (HS.busy) return; HS.busy = true; const eid = cur.eid, hn = (cur.ev || {}).hostName || 'The host';
  try { await update(ref(db, 'events/' + eid), { host: me.uid, hostName: me.name, ...makerKeep() });
    HS.eid = eid; HS.at = Date.now(); await update(ref(db, 'eventData/' + eid), { hb: serverTimestamp(), 'config/autoHost': true, 'config/mac': false });
    await push(ref(db, 'eventData/' + eid + '/chat'), { u: me.uid, n: me.name, sys: 1, t: '📣 ' + hn + (hs.drafting ? ' (who made this event) left during the hitter draft. It goes on without the host.' : ' (who made this event) left, so it starts without the host: ' + hs.us.length + ' players are in.'), at: serverTimestamp() }).catch(() => { });
  } catch (e) { console.warn('start without host', e && e.message); } finally { HS.busy = false; } }
setInterval(async () => { if (HS.busy || !me || !cur || !cur.ev || !cur.data) return; const ev = cur.ev, d = cur.data, eid = cur.eid;
  if (ev.status !== 'open' || ev.hourly || ev.host !== me.uid || ev.by === me.uid || !hrAutoHost() || ((d.state || {}).round ?? -1) >= 0) return; if (d.draft && d.draft.order && !d.draft.done) { HS.eid = eid; HS.at = Date.now(); return; }
  HS.busy = true; if (HS.eid !== eid) { HS.eid = eid; HS.at = Date.now(); }
  try { if (await dropGone()) { HS.at = Math.max(HS.at, Date.now() - 30e3); return; }
    const n = Object.keys(d.players || {}).length, b = ['hDraft', 'hStart'].map(id => $(id)).find(x => x && !x.classList.contains('hide') && x.style.display !== 'none' && !x.disabled);
    if (b && n >= 2 && Date.now() - HS.at < 120e3) { if (!+ev.startAt) b.click(); }   /* a scheduled event is started by the timer that starts those */
    else if (Date.now() - HS.at > 60e3) await update(ref(db, 'events/' + eid), { status: 'closed', closedWhy: 'The host left and too few players were still here to start it, so the event was closed.' });
  } catch (e) { console.warn('start without host', e && e.message); } finally { setTimeout(() => { HS.busy = false; }, 3000); } }, 1000);
setInterval(() => { try { const el = $('hsBar'), hs = hsState(), now = Date.now() + srvOff, left = hs ? Math.max(0, Math.ceil(((hs.ok ? hs.at : hs.close) - now) / 1000)) : 0;
  if (!hs || (!hs.ok && !hs.close) || (hs.ok && hs.drafting)) { if (el) el.remove(); return; }
  let b = el; if (!b) { b = document.createElement('div'); b.id = 'hsBar'; b.setAttribute('role', 'status'); b.style.cssText = 'margin:0 0 12px;padding:10px 14px;border:2px solid var(--gold);border-radius:10px;background:rgba(255,209,58,.1);font-size:17px;line-height:1.4'; $('evRules').before(b); }
  const t = left ? 'in <b style="color:var(--gold);font-variant-numeric:tabular-nums">' + left + ' s</b>' : '<b style="color:var(--gold)">now</b>';
  const h = '⏳ <b>The host left.</b> ' + (hs.ok ? 'The event starts by itself ' + t + ' with the ' + hs.us.length + ' players who are in. Stay here.' : 'It starts by itself if ' + hs.need + ' players are in (' + hs.us.length + ' now). If not, it closes ' + t + '.');
  if (b.__h !== h) { b.__h = h; b.innerHTML = h; } } catch (e) { } }, 500);
/* DW 2026-12-16: "If creator disconnects then close the event and tell everyone why. (before it starts; a running event is taken over instead) */
async function closeHostGone() { if (!cur) return; const eid = cur.eid, hn = (cur.ev || {}).hostName || 'The host';
  const why = hn + ((cur.ev || {}).startAt ? ' (who made this event) wasn\'t here at the start time, so the event was closed.' : ' (who made this event) left before starting it, so the event was closed.');
  try { await update(ref(db, 'events/' + eid), { status: 'closed', closedWhy: why });
    await push(ref(db, 'eventData/' + eid + '/chat'), { u: me.uid, n: me.name, sys: 1, t: '📣 ' + why + ' Make a new event or join another one.', at: serverTimestamp() }).catch(() => { });
  } catch (e) { console.warn('close event', e && e.message); } }
/* DW 2026-12-16: become host of the event I'm in (automatic when the host is gone, or an owner's button). DW 2026-12-16: if the host left,
   skip the Macenko Challenge (unless it already started): the final's winner is the champion. */
/* DW 12-17: "close out events that don't have anyone left in them". The owner's or a moderator's open lobby does it: an event nobody is on
   (waiting 3+ min, or under way 5+ min with no round started or ended in the last 7 min) is taken over (allowed for mods) and closed. */
const closeTried = {};
setInterval(() => { try { if (me && me.name && amMod() && !playing && !cur && !$('vLobby').classList.contains('hide')) drawLobby(); } catch (e) { } }, window.__lbModTick || 30000);   /* re-check empty events even when nothing changes */
async function closeEmpty(eid, e) { if (closeTried[eid] && Date.now() - closeTried[eid] < 120e3) return; closeTried[eid] = Date.now();
  try { if (e.official || e.hourly) return;   /* DW 12-20: hourly derbies close themselves at the start if fewer than 4 joined */   /* DW 2026-12-18: his Official event (60 joined) was closed while they waited in the lobby: never auto-close an Official */
    if (e.status === 'open') { const n = Object.keys((await get(ref(db, 'eventData/' + eid + '/players'))).val() || {}).length; if (n >= 2) return; }   /* people joined and are waiting in the lobby: not empty */
    if (e.status === 'running') { const t = (await get(ref(db, 'eventData/' + eid + '/state/t'))).val() || 0; const idle = Date.now() + srvOff - t; if (idle < (window.__lbRunIdle || 420e3)) return;
      /* stillhitting 2027-01-01 (princeofnortho: 10 Outs final on two phones, 13 minutes long, closed under them, so nobody won): only the page that runs the event sends the heartbeat. When that
         player leaves and everybody else is in a game on a phone, nothing is heard for a whole turn. So ask first who of its players is still on it (45 minutes at most). */
      if (idle < 2700e3) { const us = Object.keys((await get(ref(db, 'eventData/' + eid + '/players'))).val() || {});
        if ((await Promise.all(us.map(u => get(ref(db, 'presence/' + u + '/ev')).then(s => s.val())))).includes(eid)) return; } }
    if (e.host !== me.uid) await update(ref(db, 'events/' + eid), { host: me.uid, hostName: me.name });
    await update(ref(db, 'events/' + eid), { status: 'closed', closedWhy: 'Everyone left' });
    console.log('closed empty event', e.name); } catch (x) { console.warn('close empty', e.name, x && x.message); } }
const makerKeep = () => { const e = (cur || {}).ev || {}; return !e.byName && e.by && e.host === e.by && e.hostName ? { byName: e.hostName } : {}; };
async function takeHost(byOwner) { if (!cur) return; const eid = cur.eid;
  try { await update(ref(db, 'events/' + eid), { host: me.uid, hostName: me.name, ...makerKeep() }); console.log('took over as host'); update(ref(db, 'eventData/' + eid), { hb: serverTimestamp() }).catch(() => { }); ranNote(eid, 'took over' + (byOwner ? ' (button)' : ''));
    const cfg = (cur.data || {}).config || {}; if (cfg.mac && !amOwner && !((cur.data || {}).state || {}).mac) await update(ref(db, 'eventData/' + eid + '/config'), { mac: false }).catch(() => { });   /* DW 2026-12-16: host left = no Macenko Challenge; the final's winner is the champion */
    if (!byOwner) await update(ref(db, 'eventData/' + eid + '/config'), { autoHost: true }).catch(() => { });   /* DW 12-21: "Only when a moderator clicks the takeover hosting should hosting be transferred": an automatic takeover (mods' browsers too) is silent and stays Automatic */   /* DW 12-21: "You aren't making people host ... when they lose they are stuck": a player takeover runs it automatically, no host buttons */
    else await push(ref(db, 'eventData/' + eid + '/chat'), { u: me.uid, n: me.name, t: '📣 ' + me.name + ' took over hosting so the event keeps moving.', at: serverTimestamp() }).catch(() => { });
    if (byOwner) await update(ref(db, 'eventData/' + eid + '/config'), { autoHost: null, modTook: true }).catch(() => { });
    { const st = (cur && cur.data || {}).state || {}; if (!byOwner && st.mac && cur && cur.eid === eid) await macAbandon('the host left'); }   /* DW 12-17: a host who leaves during the Macenko Challenge no longer leaves the event stuck */
  } catch (e) { console.warn('host takeover', e && e.message); if (byOwner) alert('Could not take over: ' + (e && e.message || e) + '. The new database rules may not be published yet.'); } }
/* DW 2026-12-17: the Macenko Challenge never holds an event forever. If the host (who hits as Macenko) leaves, the challenge ends unfinished
   and the derby champion stays champion; the event finishes so a new one can be made. */
async function macAbandon(why) { if (!cur || !cur.data) return; const d = cur.data, st = d.state || {}, E = 'eventData/' + cur.eid; if (!st.mac) return;
  const champ = st.derbyChamp || champName(d, st.champU || (st.alive || [])[0]);
  await update(ref(db, E + '/state'), { status: 'done', champ, macLine: 'Macenko Challenge not finished (' + why + '). ' + champ + ' is the champion.' });
  await update(ref(db, 'events/' + cur.eid), { status: 'done', live: null });
  await push(ref(db, E + '/chat'), { u: me.uid, n: me.name, sys: 1, t: '📣 The Macenko Challenge ended unfinished (' + why + '). ' + champ + ' is the champion.', at: serverTimestamp() }).catch(() => { }); }
const ROUND_MAX = 5 * 60e3, TB_ROUND_MAX = 75e3, TB_TURN_MS = 60e3;
/* turnclock 2026-12-17 (DW): "Base the time needed for each round off of how many pitches. So for 8 pitches 2.5 minutes is enough."
   A turn = 18.75 s a pitch (rounded up to 5 s, at least 1 minute); the round ends 45 s after that (time to load the game). */
const turnFor = (n, extra) => Math.max(60e3, Math.ceil((n || 8) * 18750 / 5000) * 5000) + 60e3 + (extra | 0) * 20e3, LOAD_MS = 60e3;   /* DW 12-18: "immediately add one minute to all round timers"; each extra swing from a last-ball homer adds 20 s */
const roundMaxOf = st => window.__lbRoundMax || (turnFor(st && st.tb ? tbN(st) : cfgN((cur && cur.data && cur.data.config) || {})) + LOAD_MS);
/* DW 12-17: players who are done see how long the round has left on the event page */
setInterval(() => { try { const el = $('rndLeft'); if (!el) return; const st = cur && cur.data && cur.data.state || {};
  const on = !!(cur && st.status === 'hitting' && st.t && !st.mac && (cur.ev || {}).status === 'running' && (!st.flow || (st.myGame != null && !(st.eh || {})[st.myGame])) && (st.tb || !outsRd(st.round)));   /* flow: the clock of my own game */
  if (!on) { if (!el.classList.contains('hide')) show('rndLeft', false); const t0 = $('rndTop'); if (t0 && !t0.classList.contains('hide')) show('rndTop', false); return; }
  const left = Math.max(0, st.t + roundMaxOf(st) - (Date.now() + srvOff)), m = Math.floor(left / 60000), sx = Math.floor(left % 60000 / 1000);
  const txt = '⏱ ' + (st.tb ? 'Hit-off' : 'Round') + ' time left: ' + m + ':' + String(sx).padStart(2, '0'); if (el.textContent !== txt) el.textContent = txt; show('rndLeft', false); const tp = $('rndTop'); if (tp) { const t2 = '⏱ ' + m + ':' + String(sx).padStart(2, '0') + (st.tb ? ' hit-off left' : st.flow ? ' left in your game' : ' left in round'); if (tp.textContent !== t2) tp.textContent = t2; show('rndTop', true); } } catch (e) { } }, 1000); let roundGuard = null, roundGuardDone = '', srvOff = 0;
try { onValue(ref(db, '.info/serverTimeOffset'), x => { srvOff = x.val() || 0; }); } catch (e) { }
/* DW 2026-12-17 live: the round was ended while he still had his moneyball left. Nobody (host button, round timer) ends a round while a hitter
   is ACTIVELY hitting (DW 20:20Z): still on this event, and he swung in the last 45 s or his turn started under 60 s ago (loading, warm-ups).
   A player who stopped swinging or left does not hold the round up. */
const ACT = {};
function actScan() { try { if (!cur || !cur.data) return; const st = cur.data.state || {}; if (st.status !== 'hitting') return; const now = Date.now(), all = cur.data.rawScores || cur.data.scores || {}, fk = st.flow ? flKeys(st) : null;
  for (const rk of Object.keys(all).filter(k => fk ? fk.has(k) : k === String(skOf(st)) || k.startsWith(st.round + 'e'))   /* String: skOf is a number in a normal round, so no swing there was ever seen and the round clock cut hitters off mid-swing (WW, 12-23) */) for (const [slot, x] of Object.entries(all[rk] || {})) { if (!x) continue; const k = cur.eid + '/' + rk + '/' + slot, a = ACT[k]; if (!a) ACT[k] = { sw: x.sw | 0, first: now, last: now }; else if ((x.sw | 0) !== a.sw) { a.sw = x.sw | 0; a.last = now; } } } catch (e) { } }
setInterval(actScan, 1000);
/* bonusclock 2026-12-24 (DW: "if you hit the last pitch out it keeps going you have to add plenty of time for them to be able to finish"): WW's round was ended by
   the host's page with 15 homers in 18 swings and still hitting. A hitter on his last pitch or a bonus pitch has BONUS_MS after every swing on his own clock,
   and nobody's page ends the round, or forfeits him for time, while he keeps swinging. The extra 20 s leaves room for his last score to arrive. */
const BONUS_MS = 90e3;
/* outsclock 2026-12-30 (David, DW's brother: "you probably shouldn't run out of time in this format"): a 10 Outs turn has no time limit while he keeps swinging. The old clock (8:50) cut
   off anybody who hit well, at 7 or 8 outs. Now his turn, and the round on the host's page, ends for time only once the clock is over AND he has not swung for 90 s. Hit-offs keep their clock. */
const outsRd = rk => { const T = turnOf(((cur && cur.data && cur.data.config) || {}).setup); return !!(T && T.o) && /^\d+$/.test(String(rk)); };
function onBonus(rk, slot, n) { const O = outsRd(rk); if (!cur || !cur.data || !(O || (((cur.data.config || {}).setup) || {}).extra)) return false; const x = ((cur.data.scores || {})[rk] || {})[slot], a = ACT[cur.eid + '/' + rk + '/' + slot];
  return !!(x && !x.done && a && (O || (x.sw | 0) >= n - 1) && Date.now() - a.last < BONUS_MS + 20e3); }
const rdN = st => st.tb ? tbN(st) : cfgN((cur.data || {}).config);
function stillHitting() { if (!cur || !cur.data) return []; const st = cur.data.state || {}; if (st.status !== 'hitting') return []; if (st.flow) return flStill(st); actScan();   /* a hidden tab's timers run once a minute: look at the newest swings first */ const rk = skOf(st), sc = (cur.data.scores || {})[rk] || {}, now = Date.now(), out = [];
  /* DW 2026-12-18 (Midnight DERB, phone host + phone hitters): End round went through while everyone was still loading or hitting on phones, because
     phones leave the lobby page (no presence) and nobody had a score row yet. Now: anyone who swung in the last 45 s, on any device, is hitting,
     and in the first 2 minutes of a round anyone without a finished row is still loading in. */
  const age = typeof st.t === 'number' ? now + srvOff - st.t : 0;
  for (const slot of st.alive || Object.keys(sc)) { const x = sc[slot]; if ((x && x.done) || gfIs(st, slot)) continue; const a = ACT[cur.eid + '/' + rk + '/' + slot];
    const pr = (lobbyPeople || {})[own(slot)], here = pr && pr.ev === cur.eid, nm = (x && x.name) || ((cur.data.players || {})[own(slot)] || {}).name || '?';
    /* DW 12-23: "Hosts can't end rounds if someone is actively swinging": 60 s since his last swing (was 45) */
    if ((x && a && now - a.last < 60e3) || onBonus(rk, slot, rdN(st)) || age < 120e3 || (here && a && now - a.first < 60e3)) out.push({ slot, n: nm, sw: x ? x.sw | 0 : 0 }); }
  if (!st.tb && st.eh && st.cp) for (const [id, e] of Object.entries(st.eh)) { if (!e || e.w != null) continue; const m = st.cp.m[id], k = st.round + 'e' + id + '_' + e.lv, sk = (cur.data.scores || {})[k] || {};
    if (m) for (const slot of [m.A, m.B]) if (!(sk[slot] || {}).done && !out.some(o => o.slot === slot)) out.push({ slot, n: ((cur.data.players || {})[own(slot)] || {}).name || '?', sw: (sk[slot] || {}).sw | 0 }); }
  return out; }
window.__lbStill = stillHitting;
/* hostnudge 2026-12-17 (DW): "If the bracket is waiting on someone that left or isn't loading in ... and the other batter is done the announcer
   could remind the event owner to move to the next round." Host only: someone is done, the rest have not swung for a while (not hitting now),
   the round is 75 s+ old, and that holds for 30 s -> Brodie reminds him (every 90 s, 3 times a round) and End round now pulses. */
let nudgeK = '', nudgeSince = 0, nudgeN = 0, nudgeAt = 0;
setInterval(() => { try { const hb = $('hEnd'); if (SIM || !cur || !cur.data || (cur.ev || {}).host !== me.uid) { if (hb) hb.classList.remove('pulseGo'); return; }
  const st = cur.data.state || {}, rk = skOf(st), k = cur.eid + '/' + rk + '/' + (st.t || ''); if (st.status !== 'hitting' || st.mac || st.flow) { nudgeSince = 0; if (hb) hb.classList.remove('pulseGo'); return; }
  if (k !== nudgeK) { nudgeK = k; nudgeSince = 0; nudgeN = 0; nudgeAt = 0; }
  const sc = (cur.data.scores || {})[rk] || {}, al = st.alive || [], done = al.filter(x => (sc[x] || {}).done), wait = al.filter(x => !(sc[x] || {}).done), act = stillHitting().map(o => o.slot);
  /* DW 2026-12-18: "It said as host I could move on ... But there was one guy still hitting" (Dingerkid123 at 10/12): anyone who has started the
     round and isn't done counts as hitting unless his last swing was 2+ minutes ago, so only players who never started or stopped long ago trigger it */
  const midRound = x => { const r = sc[x] || {}; if (!(r.sw > 0)) return false; const a = ACT[cur.eid + '/' + rk + '/' + x]; return !(a && Date.now() - a.last > 120e3); };
  const stuck = done.length > 0 && wait.length > 0 && wait.every(x => !act.includes(x) && !midRound(x)) && Date.now() + srvOff - (st.t || 0) > (window.__lbNudgeAge || 75e3);
  if (!stuck) { nudgeSince = 0; if (hb) hb.classList.remove('pulseGo'); return; }
  if (!nudgeSince) nudgeSince = Date.now(); if (Date.now() - nudgeSince < (window.__lbNudgeHold || 30e3)) return;
  if (hb) hb.classList.add('pulseGo');
  if (nudgeN < 3 && Date.now() - nudgeAt > 90e3) { nudgeN++; nudgeAt = Date.now(); window.__lbNudge = (window.__lbNudge | 0) + 1;
    const a = brAudio('../sounds/announcer/brodie/host_moveon.mp3'); brGo(a); }
  } catch (e) { } }, 3000);
setInterval(async () => { const g = roundGuard; if (!g || !cur || roundGuardDone === g.key || Date.now() + srvOff < g.at) return;
  const st = (cur.data || {}).state || {}; if (st.status !== 'hitting' || cur.eid + '/' + st.round + '/' + st.t !== g.key) return;
  const sh = stillHitting(); if (sh.length && (Date.now() + srvOff < g.at + 10 * 60e3 || sh.some(h => onBonus(skOf(st), h.slot, rdN(st))))) return;   /* wait for him (at most 10 more minutes; a homer streak on bonus pitches as long as it lasts) */
  /* roundover: this computer's clock can be wrong or jump, so the time comes from the database (the host's heartbeat) before a round is ended for time */
  { let hb = 0; try { hb = +(await get(ref(db, 'eventData/' + cur.eid + '/hb'))).val() || 0; } catch (e) { return; } if (roundGuard !== g && (!roundGuard || roundGuard.key !== g.key)) return; if (hb < g.at - 20e3) return; }
  roundGuardDone = g.key; try { await endRound(); } catch (e) { roundGuardDone = ''; } }, 5000);
const TIE_MS = 2500;   /* ho2now 2026-12-23 (DW): "if it goes to a second hitoff that should start right away" */
const AUTO_MS = Q.get('auto') ? +Q.get('auto') : 8000;   /* DW 2026-12-16: next round within 10 s at most */
/* ---------- host actions ---------- */
/* DW 2026-12-16: players greyed out (not on the event page) when the hitters are handed out or the event starts are left out */
/* DW 12-20 (Launchem_boiiii, hourly): a joined player is only taken out at the start if he left the SITE: online anywhere in the lobby,
   seen online in the last 45 s (a reload or the update button), or chatting in the event in the last 2 min = still here. */
var seenAt = {}; function seenMark() { const t = Date.now(); for (const o of Object.keys(lobbyPeople || {})) seenAt[o] = t; }
function hereSoft(u) { const o = own(u); if ((lobbyPeople || {})[o]) return true; if (Date.now() - (seenAt[o] || 0) < 45e3) return true;
  for (const m of Object.values((cur && cur.data && cur.data.chat) || {})) if (m && m.u === o && Date.now() + srvOff - Number(m.at) < 120e3) return true;
  return false; }
function leftSite(u) { return goneU(u) && !hereSoft(u); }
async function dropGone() { if (!cur || !cur.data) return 0; const d = cur.data, ev = cur.ev || {}, E = 'eventData/' + cur.eid; let n = 0;
  for (const u of Object.keys(d.players || {})) { if (u === ev.host || !leftSite(u)) continue;
    try { await remove(ref(db, E + '/players/' + u)); n++; for (const e of Object.keys(d.assign || {})) if (own(e) === u) await remove(ref(db, E + '/assign/' + e)).catch(() => { }); } catch (e) { } }
  if (n) { try { await push(ref(db, E + '/chat'), { u: me.uid, n: me.name, sys: 1, t: '(' + n + ' player' + (n === 1 ? '' : 's') + ' who left before the start ' + (n === 1 ? 'was' : 'were') + ' taken out of the event)', at: serverTimestamp() }); } catch (e) { } }
  return n; }
/* onepick 2026-12-25 (DW): "don't let event owner hit random hitters button more than once". The transaction only writes when no hitters are
   picked yet, so a double click or a second tab can't re-roll them. */
let assignBusy = false;
$('hAssign').onclick = async () => {
  if (assignBusy || !cur || Object.keys((cur.data || {}).assign || {}).length) return;
  assignBusy = true; $('hAssign').disabled = true;
  try { await pickRandom(); } catch (e) { console.warn('pick hitters', e); toast('The hitters could not be picked. Please try again.'); } finally { assignBusy = false; if (cur) drawEvent(); }
};
async function pickRandom() {
  const eid = cur.eid; await dropGone(); if (!cur || cur.eid !== eid) return;
  const d = cur.data, per = Math.max(1, ((d.config || {}).per | 0) || 1), us = shuffle(Object.keys(d.realPlayers || d.players || {})), hs = shuffle((d.config || {}).hitters || []);
  const was = (d.config || {}).rnd1 || {}; for (const h of Object.values(was)) { const j = hs.indexOf(h); if (j >= 0) hs.push(hs.splice(j, 1)[0]); }   /* drawonce: hitters handed out before a switch to CHOICE and back stay with their players */
  const a = {}; let i = 0; if (pureEv()) for (const u of us) a[u] = pureNm(((d.realPlayers || d.players || {})[u] || {}).name || 'Hitter'); else for (let k = 1; k <= per; k++) for (const u of us) { const e = k === 1 ? u : u + '~' + k; a[e] = hs.includes(was[e]) ? was[e] : hs[i++ % hs.length]; }   /* round by round, so nobody gets the same hitter twice */
  await runTransaction(ref(db, 'eventData/' + eid + '/assign'), v => v == null ? a : undefined, { applyLocally: false });
}
$('hStart').onclick = () => hostAdvance();
let advancing = false;
/* earlyhit 2026-12-18 (DW): "People that tied and are done should go to hitoff, not wait for the rest of the people to finish the round".
   In a bracket round, once both hitters of a game are done and tied, the host's page starts their hit-off right away: state/eh/<game id>
   = {lv, t, big}; its scores live under scores/<round>e<id>_<lv>. When it is decided, eh/<id>.w holds the winner and the round's move-on uses it. */
const ehOpen = st => !!(st && !st.tb && st.eh && Object.values(st.eh).some(e => e && e.w == null));
function ehTurn(d, st) { try { if (st.status !== 'hitting' || st.tb || st.mac || !st.eh || !st.cp) return null; const mine = myEntries(d);
  for (const [id, e] of Object.entries(st.eh)) { if (!e || e.w != null) continue; const m = st.cp.m[id]; if (!m) continue;
    for (const slot of [m.A, m.B]) { if (!mine.includes(slot)) continue; const k = st.round + 'e' + id + '_' + e.lv;
      if (!(((d.scores || {})[k] || {})[slot] || {}).done) return { slot, k, n: e.big ? BIG_SW : tbSw(e.lv), t: e.t }; } }
} catch (x) { } return null; }
let ehWriting = false;
/* gonefF 2026-12-18 (DW): "If someone leaves the event and took no pitches ... forfeit him with a score of zero" and "when two people that leave are
   facing each other it goes to a hitoff that can't be skipped. The game needs to forfeit people that leave." The host's lobby marks a player who has
   been gone 30 s (hit-offs: 15 s) and can't finish his pitches in the time left as forfeited (state/gf/<slot> = round tag). He counts as done with what
   he has; a tie against a gone player is decided at once (the one still here wins; both gone = higher seed), never a hit-off. */
const goneAt = {};
const gfTag = st => st ? String(st.round) + (st.tb ? 't' + st.tb.level : '') + '~2' : '';   /* ~2 (12-18): the rules only accept forfeits from Lobby 223+, so older lobbies can't forfeit phone hitters */
const gfIs = (st, u) => !!(st && st.gf && st.gf[u] === gfTag(st));
/* gone = not on the event page (phones never are) AND no swing in this round/hit-off lately. A hit-off gets 45 s to load before 0 swings counts. */
function goneFor(st, u, rk, t0) { const o = own(u); if (!cur || u === MACU || o === me.uid) return 0; const p = (lobbyPeople || {})[o];
  if (p && p.ev === cur.eid) { delete goneAt[u]; return 0; }
  { let lc = 0; for (const m of Object.values((cur.data && cur.data.chat) || {})) if (m && m.u === o && Number(m.at) > lc) lc = Number(m.at); goneAt[u] = Math.max(goneAt[u] || Date.now(), lc ? Math.min(Date.now(), lc - srvOff) : 0); }   /* chatting in the event = here: the minute starts again */
  const t1 = (typeof t0 === 'number' ? t0 : st.t) - srvOff, a = ACT[cur.eid + '/' + (rk || skOf(st)) + '/' + u], start = t1;   /* already gone when it started: the minute starts with the round */
  return Date.now() - Math.max(goneAt[u], a ? a.last : 0, a ? 0 : start); }
/* comeback 2026-12-22 (DW): "Players who leave should be able to come back but if their round ends or they don't have enough time to hit their pitches then
   they forfeit." So being gone is not enough by itself any more (it was 1 minute, 90 s once he had swung, 15 s in a hit-off): he forfeits only when the clock
   has less time left than his remaining pitches need, or the round is over. e = an early hit-off (state/eh). A kicked player can't come back: no wait.
   Same evening (DW): "Only wait a minute for someone who leaves or cut it even shorter if he doesn't have enough time to score enough points to win or
   advance." So 1 minute gone (GONE_MAX) always forfeits; 30 s (hit-offs 15 s) is enough when his pitches don't fit any more or he can't catch up. */
const GONE_MAX = () => window.__lbGoneFull || 60e3;
function needMs(st, x, e) { x = x || {}; const cfg = (cur.data || {}).config || {}, T = st.tb || e ? null : turnOf(cfg.setup);
  if (T && T.t) return 1000 * (x.tl != null ? x.tl : T.t);
  const n = e ? (e.big ? BIG_SW : tbSw(e.lv)) : st.tb ? tbN(st) : T ? Math.max(0, T.o - (x.sw | 0) + (x.hr | 0)) : cfgN(cfg);   /* stayhere 12-23: 10 Outs = one pitch per out left, the least he needs. It was 2.5 per out, so a hitter on a homer streak looked out of time and forfeited after 30 s */
  return Math.max(0, T ? n : n - (x.sw | 0)) * 18750; }
function noTime(st, u, rk, e) { const d = cur.data || {}, x = ((d.scores || {})[rk || skOf(st)] || {})[u] || {}; if (x.done) return false; if ((d.kicked || {})[own(u)] || st.status === 'done') return true;
  if (onBonus(rk || skOf(st), u, e ? (e.big ? BIG_SW : tbSw(e.lv)) : rdN(st))) return false;   /* bonusclock */
  const t = e ? e.t : st.t; return typeof t === 'number' && needMs(st, x, e) > t + roundMaxOf(e ? { tb: { level: e.lv, big: e.big } } : st) - (Date.now() + srvOff); }
/* can't win his game (or make the cut) any more, even with a homer on every pitch that still fits on the clock */
function cantWin(st, u, rk, e) { const d = cur.data || {}, cfg = d.config || {}, su = cfg.setup || {}, sc = (d.scores || {})[rk || skOf(st)] || {}, x = sc[u] || {}, t = e ? e.t : st.t; if (x.done || typeof t !== 'number') return false;
  const T = st.tb || e ? null : turnOf(su); if (T ? T.o : su.extra) return false;   /* last-ball homers give extra pitches: no telling. 10 Outs: no time limit, so he can always catch up */
  const left = Math.max(0, t + roundMaxOf(e ? { tb: { level: e.lv, big: e.big } } : st) - (Date.now() + srvOff)), pace = T && T.t ? 8e3 : 18750;
  const fit = Math.floor((T && T.t && x.tl != null ? Math.min(left, x.tl * 1000) : left) / pace), n = T ? fit : Math.min(fit, Math.ceil(needMs(st, x, e) / 18750));
  const max = PTS(x) + n * (isFtEv(d) ? 800 : su.bonus ? 3 : 1) + (n && !isFtEv(d) ? 1 : 0);   /* +1: the moneyball */
  if (st.fmt === 'compass' && st.cp) { const m = gameOf(st, u), o = m && (m.A === u ? m.B : m.A); return !!m && !(gfIs(st, o) && !(sc[o] || {}).done && !champG(st.cp, m)) && PTS(sc[o]) > max; }
  const al = (st.alive || []).filter(v => st.tb || !ffIn(st, st.round, { u: v, ...(sc[v] || {}) }) || titleRd(st, v)), cut = st.tb ? 1 : ((st.plan || [])[st.round + 1] | 0) || 1; return al.filter(v => v !== u && PTS(sc[v]) > max).length >= cut; }
/* gone too long: forfeits. A finished player is never out for leaving. */
/* noshow 2026-12-30 (DW: "If you haven't started hitting in a minute you forfeit and the round is over"). A hitter's own page counts the minute from when his game is ready (nsQuit below, and
   phoneturn.js) and saves a finished 0 with ns: 1. This is the net under it, for a page that is asleep or never opened: nothing saved 2:30 after the start (a minute to load, a minute, and 30 s),
   or no swing 3:30 after it. JJG11KSA never swung and held up his opponent for a whole 10 Outs turn. */
const nsLate = (st, u, rk, e) => { if (e || st.tb || st.mac || own(u) === me.uid || u === MACU || typeof st.t !== 'number' || st.status !== 'hitting') return false; const x = (((cur.data || {}).scores || {})[rk || skOf(st)] || {})[u];
  return !(x && (x.done || x.sw | 0)) && Date.now() + srvOff - st.t > (x ? 210e3 : 150e3); };
const goneOut = (st, u, ms, rk, e) => { if (nsLate(st, u, rk, e)) return true; if ((((cur.data || {}).scores || {})[rk || skOf(st)] || {})[u] && cur.data.scores[rk || skOf(st)][u].done) return false; const g = goneFor(st, u, rk, e && e.t); return g >= GONE_MAX() || (g >= (ms || 30e3) && (noTime(st, u, rk, e) || cantWin(st, u, rk, e))); };
const outU = (st, u, ms, rk, e) => { const x = (((cur.data || {}).scores || {})[rk || skOf(st)] || {})[u]; if (x && x.ns) return true; return !(x && x.done) && (gfIs(st, u) || goneOut(st, u, ms, rk, e)); };
/* ffloss 2026-12-23 (DW): "If they forfeit they get a minute to come back then forfeit unless its the championship then if they are ahead at the end of the
   round they are still champion." A forfeit is a loss whatever the score: in a bracket game the one who stayed wins, in a Round by Round event he does not
   move on. In the championship game or final round the points decide. */
const champG = (cp, m) => cp.kind === 'mvy' || /^Championship/.test(CP.cpGameName(cp, m));
const gameOf = (st, u) => Object.values((st.cp || {}).m || {}).find(m => m && (m.A === u || m.B === u) && (st.tb ? (st.tb.mids || []) : (st.cp.waves || [])[st.round] || []).includes(m.id));
const titleRd = (st, u) => { if (st.cp) { const m = gameOf(st, u); return !!m && champG(st.cp, m); } return (st.round | 0) >= (st.plan || []).length - 1; };
const ffIn = (st, r, x) => !!x.ns || !!(st.gf && st.gf[x.u] === r + '~2' && !x.done);
/* Round by Round: forfeited players rank below everyone who stayed (not in the final round) */
function ffLast(st, r, rows) { return st.cp || st.mac || r >= (st.plan || []).length - 1 ? rows : rows.filter(x => !ffIn(st, r, x)).concat(rows.filter(x => ffIn(st, r, x))); }
/* who moves on: nobody who forfeited, unless fewer than 2 players are left */
function movers(st, r, rows, cut) { const all = ffLast(st, r, rows), ok = all.filter(x => !ffIn(st, r, x)), min = Math.min(2, cut); return ok.length >= min ? ok.slice(0, cut) : all.slice(0, min); }
/* forfeited and not in the middle of hitting (a slow phone that never really left keeps its turn) */
const gfOut = (st, u) => gfIs(st, u) && !(playing && !playing.practice && playing.slot === u && String(playing.key || '').startsWith(cur.eid + '/' + skOf(st) + '/'));
window.__lbGoneMs = null;   /* test hook */
let gfWriting = false;
async function gfTick(d, st) { if (gfWriting || !cur || st.status !== 'hitting' || st.mac || typeof st.t !== 'number') return;
  const rows = (d.scores || {})[skOf(st)] || {}, up = {}, names = [], P = d.players || {}; let kickedN = 0, lateN = 0;
  const lim = window.__lbGoneMs || (st.tb ? 15e3 : 30e3);
  for (const u of st.alive || []) { const x = rows[u] || {}; if (x.done || gfIs(st, u) || u === MACU) continue;
    if (!goneOut(st, u, lim)) continue;   /* comeback 12-22 */
    const kk = (d.kicked || {})[own(u)];   /* DW 12-20 (GeauxTee): a kicked player is no longer in players, so his name showed as "?" */
    up['gf/' + u] = gfTag(st); names.push((P[own(u)] || {}).name || (kk && kk.n) || '?'); if (kk) kickedN++; else if (nsLate(st, u)) lateN++; }
  if (!names.length) return; gfWriting = true;
  { const ks = Object.keys(up); for (let i = 0; i < names.length; i++) if (names[i] === '?') { const o = own(ks[i].slice(3)); names[i] = ((lobbyPeople || {})[o] || {}).name || await get(ref(db, 'users/' + o + '/name')).then(x => x.val(), () => null) || 'A player'; } }   /* seatback 12-22: Bucco's forfeit line said "? left the event" */
  try { await update(ref(db, 'eventData/' + cur.eid + '/state'), up);
    const ck = 'sbGfSaid_' + cur.eid + '_' + gfTag(st) + '_' + Object.keys(up).sort().join(','); if (LS(ck)) return; LS(ck, '1');   /* DW 12-18: the same forfeit line showed 3 times */
    await push(ref(db, 'eventData/' + cur.eid + '/chat'), { u: me.uid, n: me.name, sys: 1, t: '📣 ' + names.join(', ') + (kickedN === names.length ? (names.length > 1 ? ' were removed from the event and forfeit' : ' was removed from the event and forfeits') : lateN === names.length ? (lateN > 1 ? ' did not start hitting in time and forfeit' : ' did not start hitting in time and forfeits') : names.length > 1 ? ' left, did not come back in time and forfeit' : ' left, did not come back in time and forfeits') + (st.tb ? ' the hit-off.' : Object.keys(up).every(k => titleRd(st, k.slice(3))) ? ' (still the champion if ahead when the round ends).' : ' this round.'), at: serverTimestamp() }).catch(() => { });
  } catch (x) { console.warn('goneff', x); } finally { gfWriting = false; } }
/* who wins a tie when someone left: 0 = A, 1 = B, null = nobody left (normal hit-off) */
function goneWin(st, cp, m, ms, rk, e) { const ga = outU(st, m.A, ms, rk, e), gb = outU(st, m.B, ms, rk, e); if (!ga && !gb) return null;
  const sc = ((cur.data || {}).scores || {})[rk || skOf(st)] || {}, pa = PTS(sc[m.A]), pb = PTS(sc[m.B]), ld = pa > pb ? 0 : 1;
  if (pa !== pb && champG(cp, m)) { if ((ld ? gb : ga) && !(ld ? ga : gb) && !(sc[ld ? m.A : m.B] || {}).done && st.status !== 'done') return null;   /* he left while ahead: the other hitter still gets his pitches */
    return { w: ld, ff: (ld ? ga : gb) ? 1 : null }; }
  if (ga !== gb) return { w: ga ? 1 : 0, ff: 1 }; if (cp.kind === 'rr') return { w: 0, ff: 3 }; return { w: pa !== pb ? ld : cp.seeds.indexOf(m.A) < cp.seeds.indexOf(m.B) ? 0 : 1, ff: 2 }; }
async function ehTick(d, st) { if (ehWriting || !cur || st.status !== 'hitting' || st.tb || st.mac || st.fmt !== 'compass' || !st.cp || window.__lbNoEh) return;
  const cp = st.cp, r = st.round, sc = (d.scores || {})[r] || {}, now = Date.now() + srvOff, up = {}, alive = st.alive || [];
  for (const id of (cp.waves || [])[r] || []) { const m = cp.m[id]; if (!m || m.w != null || !m.g || !m.A || !m.B || String(m.A).startsWith('~') || String(m.B).startsWith('~') || !alive.includes(m.A) || !alive.includes(m.B)) continue;
    const e = (st.eh || {})[id], a = sc[m.A] || {}, b = sc[m.B] || {};
    if (!e) { const ga = a.done || outU(st, m.A), gb = b.done || outU(st, m.B); if (ga && gb && PTS(a) === PTS(b)) { const G = goneWin(st, cp, m); up['eh/' + id] = G ? { lv: 1, t: Date.now() + srvOff, tbs: [], w: G.w, ff: G.ff } : { lv: 1, t: serverTimestamp(), big: bigDE(cp) ? 1 : null }; } continue; }
    if (e.w != null || typeof e.t !== 'number') continue;
    const k = r + 'e' + id + '_' + e.lv, sk = (d.scores || {})[k] || {}, x = sk[m.A] || {}, y = sk[m.B] || {};
    const eN = e.big ? BIG_SW : tbSw(e.lv), late = now - e.t > roundMaxOf({ tb: { level: e.lv, big: e.big } }) + 20e3 && !onBonus(k, m.A, eN) && !onBonus(k, m.B, eN);   /* bonusclock */
    const G = (!x.done || !y.done) ? goneWin(st, cp, m, 15e3, k, e) : null;
    if (!(x.done && y.done) && !late && !G) continue;
    const tbs = (e.tbs || []).concat([[PTS(x), PTS(y)]]); let w = null, ff = null, far = null;
    if (G) { w = G.w; ff = G.ff; }
    else if (PTS(x) !== PTS(y)) w = PTS(x) > PTS(y) ? 0 : 1;
    else if (!(x.sw | 0) || !(y.sw | 0)) { w = (x.sw | 0) !== (y.sw | 0) ? ((x.sw | 0) > (y.sw | 0) ? 0 : 1) : (cp.seeds.indexOf(m.A) < cp.seeds.indexOf(m.B) ? 0 : 1); ff = (x.sw | 0) !== (y.sw | 0) ? 1 : 2; }
    else if (tbLast(cp, e.lv, e.big)) { w = farWin(x, y); if (w != null) far = farPair(x, y); }
    up['eh/' + id] = w != null ? { lv: e.lv, t: e.t, big: e.big || null, tbs, w, ff, far } : { lv: e.lv + 1, t: serverTimestamp(), big: null, tbs }; }
  if (!Object.keys(up).length) return; ehWriting = true;
  try { await update(ref(db, 'eventData/' + cur.eid + '/state'), up); } catch (x) { console.warn('earlyhit', x); } finally { ehWriting = false; } }
function ehLines(d, st) { if (st.tb || !st.eh || !st.cp) return ''; const nm = u => esc(hoWho(d, u));
  return Object.entries(st.eh).map(([id, e]) => { const m = st.cp.m[id]; if (!m || !e) return ''; const k = st.round + 'e' + id + '_' + e.lv, sk = (d.scores || {})[k] || {}, x = sk[m.A] || {}, y = sk[m.B] || {};
    if (e.w != null && !(e.tbs || []).length) return '<div>Game ' + m.g + ': <b>' + nm(e.w ? m.B : m.A) + '</b> wins (' + (e.ff === 3 ? 'nobody: both left, a loss for each' : e.ff === 2 ? 'both left, higher seed' : 'the other player left') + ')</div>';
    if (e.w != null) { const t = (e.tbs || [])[(e.tbs || []).length - 1] || [0, 0]; return '<div>⚔ Game ' + m.g + ' hit-off: <b>' + nm(e.w ? m.B : m.A) + '</b> wins ' + t[e.w] + '-' + t[1 - e.w] + (e.ff ? ' (forfeit)' : e.far ? ' (farthest hit' + farTx(e.far, e.w) + ')' : '') + '</div>'; }
    return '<div>⚔ Game ' + m.g + ' tied, hit-off now' + (e.lv > 1 ? ' (#' + e.lv + ')' : '') + ': ' + nm(m.A) + ' ' + PTS(x) + (x.done ? ' ✓' : '') + ', ' + nm(m.B) + ' ' + PTS(y) + (y.done ? ' ✓' : '') + '</div>'; }).join(''); }
/* hotop 2026-12-18 (DW): "when there is a hitoff others in the event don't know that's what is going on. The hitoff has to be at the top so they
   can see it, put in the chat what is going on, and have the announcer say there is one hitoff or two hitoffs." */
function hoList(d, st) { const out = []; if (!st || st.status !== 'hitting' || !st.cp || st.mac) return out; const cp = st.cp;
  if (st.tb) { const sk = (d.scores || {})[skOf(st)] || {}; for (const id of st.tb.mids || []) { const m = cp.m[id]; if (m) out.push({ id: 'tb' + st.round + '_' + st.tb.level + '_' + id, m, x: sk[m.A] || {}, y: sk[m.B] || {}, lv: st.tb.level, big: st.tb.big }); } }
  else for (const [id, e] of Object.entries(st.eh || {})) { if (!e || e.w != null) continue; const m = cp.m[id]; if (!m || (st.flow && m.w != null)) continue; const sk = (d.scores || {})[st.round + 'e' + id + '_' + e.lv] || {}; out.push({ id: 'eh' + (m.wv0 ?? st.round) + '_' + e.lv + '_' + id, m, x: sk[m.A] || {}, y: sk[m.B] || {}, lv: e.lv, big: e.big }); }
  return out; }
let hoSaid = '', hoSayAt = 0;
function hoTop(d, st, ev) { hoResults(d, st, ev); const L = hoList(d, st), P = d.players || {}, A = d.assign || {};
  const nm = u => esc((P[own(u)] || {}).name || '?'), hit = u => esc(dn(A[u]) || '');
  let el = $('hoTop'); if (!el) { el = document.createElement('div'); el.id = 'hoTop'; el.style.cssText = 'margin:0 0 10px;padding:10px 14px;border:2px solid #ff6b6b;border-radius:10px;background:#2a1014;color:#ffe2de;font-weight:700'; }
  { const at = $('bdHead') || $('boardTitle'); if (at && el.nextElementSibling !== at) at.before(el); }   /* DW 12-20: the hit-offs box sits just above the scores */
  const nTxt = L.length === 1 ? 'ONE HIT-OFF GOING ON' : L.length + ' HIT-OFFS GOING ON';
  const h = !L.length ? '' : '<div style="font:800 22px Barlow Condensed,system-ui,sans-serif;color:#ff6b6b;letter-spacing:.5px">⚔ ' + nTxt + '</div>' + L.map(o => {
      const N = o.big ? BIG_SW : tbSw(o.lv), sw = q => (q.done ? 'done, ' + (q.sw | 0) + ' of ' + N + ' pitches' : (q.sw | 0) + ' of ' + N + ' pitches'), pt = q => PTS(q) + ' point' + (PTS(q) === 1 ? '' : 's');   /* DW 12-19: "the 0 should be 0 points and the 2/3 should be pitches" */
      return '<div style="margin-top:4px">Game ' + o.m.g + (o.lv > 1 ? ' (hit-off #' + o.lv + ')' : '') + ': ' + nm(o.m.A) + ' <span class="muted">(' + hit(o.m.A) + ')</span> <b style="color:#f5c84b">' + pt(o.x) + '</b> <span class="muted" style="font-size:12px">(' + sw(o.x) + ')</span>'
        + ' &nbsp;vs&nbsp; ' + nm(o.m.B) + ' <span class="muted">(' + hit(o.m.B) + ')</span> <b style="color:#f5c84b">' + pt(o.y) + '</b> <span class="muted" style="font-size:12px">(' + sw(o.y) + ')</span></div>'; }).join('')
    + '<div class="muted" style="font-size:12px;margin-top:4px;font-weight:400">' + (L[0].big ? BIG_SW + ' pitches each with a moneyball' : ((st.cp || {}).kind === 'rr' ? 'Round robin hit-off: ' : 'A tied game is settled by a hit-off: ') + swTxt(L[0].lv) + ' each') + (tbLast(st.cp, L[0].lv, L[0].big) ? '; still tied = the farthest hit wins, homer or not.' : '.') + (st.flow ? ' The other games go on.' : ' The rest of the event waits for it.') + '</div>';
  if (el.innerHTML !== h) el.innerHTML = h; el.style.display = L.length ? '' : 'none';
  const key = L.map(o => o.id).sort().join(',');
  if (!L.length) { hoSaid = ''; return; }
  /* the announcer, once per new hit-off, for everyone who is not hitting right now */
  if (key !== hoSaid) { const prev = new Set(hoSaid.split(',').filter(Boolean)), fresh = L.filter(o => !prev.has(o.id)); hoSaid = key;
    if (fresh.length && !playing && Date.now() - hoSayAt > 15e3) { hoSayAt = Date.now(); window.__lbHoSaid = (window.__lbHoSaid | 0) + 1;
      if (!SIM) try { const a = brAudio('../sounds/announcer/brodie/ho_' + (L.length <= 4 ? L.length : 'n') + '.mp3'), A1 = u => (P[own(u)] || {}).name || 'A player';   /* honames: then who is in them; namesonce: usernames only */
        brGo(a).then(async () => { for (const o of fresh.slice(0, 4)) { if (playing || !cur) return; if ([o.m.A, o.m.B].some(u => own(u) === me.uid) || !hoList(cur.data, cur.data.state || {}).some(q => q.id === o.id)) continue;   /* not my own, not one that is already over */ lbBrodieSay('In the hit-off, ' + A1(o.m.A) + ' against ' + A1(o.m.B) + '.'); await annBusy; } }); } catch (x) { } }
    /* the host's page writes one chat line per new hit-off */
    if (fresh.length && ev.host === me.uid) { const sk = 'sbHoChat_' + cur.eid; let done = []; try { done = JSON.parse(LS(sk) || '[]'); } catch (x) { }
      const say = fresh.filter(o => !done.includes(o.id)); if (say.length) { LS(sk, JSON.stringify(done.concat(say.map(o => o.id)).slice(-60)));
        for (const o of say) hoChat(d, '⚔ Hit-off' + (o.lv > 1 ? ' #' + o.lv : '') + ' now: Game ' + o.m.g + ', ' + hoWho(d, o.m.A) + ' vs ' + hoWho(d, o.m.B) + ', tied ' + ((o.m.sc || [])[0] ?? PTS((((d.scores || {})[st.round] || {})[o.m.A]) || {})) + '-' + ((o.m.sc || [])[1] ?? PTS((((d.scores || {})[st.round] || {})[o.m.B]) || {})) + '. ' + (o.big ? BIG_SW + ' pitches each with a moneyball.' : swTxt(o.lv) + ' each.')); } } } }
/* honames 2026-12-23 (DW: "the hitoffs don't say the usernames or hitters names"): username (hitter) in every hit-off line, and the host's page writes who won each one. */
const hoWho = (d, u) => (((d.players || {})[own(u)] || {}).name || '?') + ((d.assign || {})[u] ? ' (' + hn(d.assign[u]) + ')' : '');
const hoLvOf = k => { const m = /(?:t|e\d+_)(\d+)$/.exec(String(k)); return m ? +m[1] : 0; };   /* hit-off number from a score key: 0t2, 1e38_2 */
function hoChat(d, t) { t = t.slice(0, 200); const eid = cur.eid;   /* another page of the host may write it too: a short random wait, then whoever is first */
  setTimeout(() => { if (Object.values((cur && cur.eid === eid && cur.data ? cur.data : d).chat || {}).some(m => m && m.t === t)) return;
    push(ref(db, 'eventData/' + eid + '/chat'), { u: me.uid, n: me.name, sys: 1, t, at: serverTimestamp() }).catch(() => { }); }, Math.random() * 1500); }
function hoDone(d, st) { const out = []; if (!st || !st.cp) return out;   /* decided hit-offs: {m, w, a, b, ff} (a = the winner's points) */
  for (const m of Object.values(st.cp.m || {})) { if (!m) continue; const e = !st.tb && (st.eh || {})[m.id], x = m.w != null && m.tb === 'hitoff' ? m : e && e.w != null ? e : null, l = x && (x.tbs || [])[x.tbs.length - 1];
    if (l) out.push({ m, w: x.w, a: l[x.w], b: l[1 - x.w], ff: x.ff, far: x.far || null }); }
  return out; }
function hoResults(d, st, ev) { if (ev.host !== me.uid || ev.status !== 'running') return; const sk = 'sbHoRes_' + cur.eid; let done = []; try { done = JSON.parse(LS(sk) || '[]'); } catch (x) { }
  for (const o of hoDone(d, st)) { if (done.includes(o.m.id)) continue; done.push(o.m.id); LS(sk, JSON.stringify(done.slice(-300)));
    hoChat(d, '⚔ Game ' + o.m.g + ' hit-off: ' + hoWho(d, o.w ? o.m.B : o.m.A) + ' beat ' + hoWho(d, o.w ? o.m.A : o.m.B) + ', ' + o.a + '-' + o.b + (o.ff ? ' (forfeit)' : o.far ? ' (farthest hit' + farTx(o.far, o.w) + ')' : o.a === o.b ? ' (longest home run)' : '') + '.'); } }
/* ---------- flow brackets (flow.js): the lobby's side ---------- */
/* a bracket plays this way when every page in it knows how (players/<uid>/fl, written when he joins); otherwise it is played in sets as before. Not with the Macenko Challenge or 2+ hitters a player */
const flowOk = (d, cfg) => { const P = Object.values(d.realPlayers || d.players || {}); return isBr(cfg.fmt) && !cfg.mac && !Q.get('noflow') && P.length > 1 && P.every(p => p && p.fl) && !Object.keys(d.assign || {}).some(e => e.includes('~')); };
/* the clocks and forfeit rules below read cur.data: here they see what is really saved, not this player's picture of it */
const rawDo = fn => { const k = cur.data; if (!k.rawState) return fn(); cur.data = { ...k, state: k.rawState, scores: k.rawScores }; try { return fn(); } finally { cur.data = k; } };
const flOpen = st => st.cp.m.filter(m => m.op), flNew = m => !!m.en && Date.now() + srvOff - m.en < 60e3;
const flTxt = st => { const G = st.cp.m.filter(m => m.g && !m.bye), n = G.filter(m => m.w != null).length, o = flOpen(st).length; return n + ' of ' + G.length + ' games done' + (o ? ' · ' + o + ' being played now' : ''); };
const flKeys = st => new Set(flOpen(st).flatMap(m => { const e = (cur.data.rawState.eh || {})[m.id], w = String(m.wv0); return e ? [w, w + 'e' + m.id + '_' + e.lv] : [w]; }));
const flGone = (st, u) => { const m = flOpen(st).find(m => m.A === u || m.B === u); return m ? rawDo(() => goneFor(FL.gameView(cur.data.state, { ...m, wv: m.wv0 }), u)) : 0; };
/* who is hitting right now in game m (same tests as stillHitting) */
function flHit(v, m) { const rk = String(v.round), sc = (cur.data.scores || {})[rk] || {}, now = Date.now(), age = typeof v.t === 'number' ? now + srvOff - v.t : 0, out = [];
  for (const slot of v.alive) { const x = sc[slot]; if ((x && x.done) || gfIs(v, slot)) continue; const a = ACT[cur.eid + '/' + rk + '/' + slot], pr = (lobbyPeople || {})[own(slot)], here = pr && pr.ev === cur.eid;
    if ((x && a && now - a.last < 60e3) || onBonus(rk, slot, rdN(v)) || age < 120e3 || (here && a && now - a.first < 60e3)) out.push({ slot, id: m.id, n: ((cur.data.players || {})[own(slot)] || {}).name || '?', sw: x ? x.sw | 0 : 0 }); }
  return out; }
function flStill() { actScan(); return rawDo(() => { const st = cur.data.state, cp = JSON.parse(JSON.stringify(st.cp)); CP.cpResolve(cp);
  return FL.openGames(st, cp).flatMap(m => { const e = (st.eh || {})[m.id]; if (!e) return flHit(FL.gameView(st, m), m); const sk = (cur.data.scores || {})[FL.ehKey(m, e)] || {};
    return [m.A, m.B].filter(u => !(sk[u] || {}).done).map(slot => ({ slot, id: m.id, n: ((cur.data.players || {})[own(slot)] || {}).name || '?', sw: (sk[slot] || {}).sw | 0 })); }); }); }
/* the referee (FL.flowHost): on the host's page, once a second and whenever something changes */
const FLH = { eid: '', run: null, doneAt: 0 };
const flowRules = () => ({ now: Date.now() + srvOff, TS: serverTimestamp(), auto: AUTO_MS, max: (v, e) => roundMaxOf(e ? { tb: { level: e.lv, big: e.big } } : v), bonus: onBonus, win: goneWin, out: (v, u) => goneOut(v, u, window.__lbGoneMs || 30e3),
  hitting: (v, m) => { const L = flHit(v, m); return L.length > 0 && (Date.now() + srvOff < v.t + roundMaxOf(v) + 10 * 60e3 || L.some(h => onBonus(String(v.round), h.slot, rdN(v)))); } });
function flowTick() { if (!cur || !cur.data || !me || (cur.ev || {}).host !== me.uid) return; const st = cur.data.state || {}, eid = cur.eid;
  if (cur.ev.status !== 'running') return;
  if (st.fl && st.status === 'done' && Date.now() - FLH.doneAt > 5000) { FLH.doneAt = Date.now(); update(ref(db, 'events/' + eid), { status: 'done' }).catch(() => { }); return; }   /* the last save only half got through */
  if (!st.flow) return; actScan();
  if (FLH.eid !== eid) { FLH.eid = eid; const raw = () => cur && cur.eid === eid && cur.data && cur.data.rawState ? { state: cur.data.rawState, scores: cur.data.rawScores } : null;
    FLH.run = FL.flowHost({ M: { ref, update, runTransaction }, db, eid, raw, step: d => rawDo(() => FL.flowStep(d, flowRules())), champ: u => champName(cur.data, u),
      /* this computer's clock can be wrong or jump: a game runs out of time only when the database's own clock (the heartbeat) agrees (roundover) */
      sure: async r => { const hb = +(await get(ref(db, 'eventData/' + eid + '/hb'))).val() || 0, d = raw(); return !!d && r.over.every(id => hb >= ((d.state.gs || {})[id] || {}).t + roundMaxOf({}) - 20e3); },
      after: r => { if (r.forfeits.length) flowGone(eid, r.forfeits); } }); }
  FLH.run(); }
setInterval(() => { try { flowTick(); } catch (e) { console.warn('flow', e); } }, 1000);
async function flowGone(eid, us) { const d = cur.data, P = d.players || {}, out = [];
  for (const u of us) { const k = (d.kicked || {})[own(u)], n = (P[own(u)] || {}).name || (k && k.n) || await get(ref(db, 'users/' + own(u) + '/name')).then(x => x.val(), () => null) || 'A player', m = flOpen(d.state).find(m => m.A === u || m.B === u) || d.state.cp.m.filter(m => m.g && !m.bye && (m.A === u || m.B === u)).sort((a, b) => b.g - a.g)[0];   /* the same save may have ended his game already */
    out.push('📣 ' + n + (k ? ' was removed from the event and forfeits' : m && !(((d.scores || {})[String(m.wv0 ?? m.wv)] || {})[u] || {}).sw && rawDo(() => nsLate({ ...FL.gameView(cur.data.state, { ...m, wv: m.wv0 ?? m.wv }), status: 'hitting' }, u)) ? ' did not start hitting in time and forfeits' : ' left, did not come back in time and forfeits') + (m && champG(d.state.cp, m) ? ' (still the champion if ahead when the game ends).' : m ? ' Game ' + m.g + '.' : ' this game.')); }
  for (const t of out) await push(ref(db, 'eventData/' + eid + '/chat'), { u: me.uid, n: me.name, sys: 1, t: t.slice(0, 200), at: serverTimestamp() }).catch(() => { }); }
/* a moderator's End round now: only the games nobody is hitting in */
async function flowEnd(byHand) { const st = cur.data.state, sh = flStill(), G = flOpen(st).filter(m => !(cur.data.rawState.eh || {})[m.id] && !((cur.data.rawState.gs || {})[m.id] || {}).ov && !sh.some(h => h.id === m.id)), up = {};
  if (!G.length) { if (byHand) alert('There is no game to end: ' + (sh.length ? sh.map(h => h.n + ' (' + h.sw + ' swings so far)').join(', ') + (sh.length === 1 ? ' is' : ' are') + ' still hitting. Each game ends by itself when both hitters finish.' : 'the next games start by themselves in a few seconds.')); return; }
  for (const m of G) up['gs/' + m.id + '/ov'] = serverTimestamp();
  try { await update(ref(db, 'eventData/' + cur.eid + '/state'), up); push(ref(db, 'eventData/' + cur.eid + '/chat'), { u: me.uid, n: me.name, t: ('🛑 ' + me.name + ' ended ' + G.map(m => 'Game ' + m.g).join(', ') + ' by hand.').slice(0, 200), at: serverTimestamp() }).catch(() => { }); }
  catch (e) { alert('Could not end the game: ' + (e && e.message || e)); } }
/* what comes next for hitter u, in words ('' = nothing) */
function flNext(d, st, u) { const cp = JSON.parse(JSON.stringify(st.cp)); CP.cpResolve(cp); const L = CP.cpLeft(cp, u), nm = o => ((d.players || {})[own(o)] || {}).name || 'your next opponent'; if (!L) return cp.m.some(x => x.w == null) ? 'The other games go on.' : 'That was the last game: the champion is crowned next.'; const m = L.m;
  if (cp.kind === 'rr') return 'Your next game starts as soon as somebody you have not met yet is free.';
  const o = m.A === u ? m.B : m.A; let src = m.A === u ? m.b : m.a, f = src && src.m != null ? cp.m[src.m] : null;
  while (f && !f.g && f.w == null) { src = CP.cpVal(cp, f.a) == null ? f.a : f.b; f = src.m != null ? cp.m[src.m] : null; }   /* a bye in between: the real game behind it */
  const hold = FL.CHAMP_LAST && FL.isTitle(cp, m) && cp.m.some(x => !FL.isTitle(cp, x) && x.w == null && x.A !== CP.BYE && x.B !== CP.BYE), T = 'Next: ' + (m.g ? 'Game ' + m.g + ' (' + CP.cpGameName(cp, m) + ')' : CP.cpGameName(cp, m));
  if (hold) return T + (o ? ' against ' + nm(o) : f && f.g ? ', against the ' + (src.t === 'W' ? 'winner' : 'loser') + ' of Game ' + f.g : '') + '. It starts when all the other games are done.';
  if (!o) return T + (f && f.g ? ', against the ' + (src.t === 'W' ? 'winner' : 'loser') + ' of Game ' + f.g + '. It starts as soon as that game is over.' : '. It starts as soon as your opponent is known.');
  return T + ' against ' + nm(o) + (cp.m.some(x => x.op && (x.A === o || x.B === o)) ? '. It starts as soon as both of you are ready.' : '. It starts in a few seconds.'); }
/* my line on the event page while I have no game going */
function flMine(d, st, ME, hoMine, hoR) { const cp = st.cp, m = st.myLast != null ? cp.m[st.myLast] : null; let h = '';
  if (m && hoMine && hoR.m.id === m.id) h = hoMine;
  else if (m) { const k = m.A === ME ? 0 : 1, won = m.w === k && m.ff !== 3, opp = k ? m.A : m.B; h = '<div style="margin-top:6px;color:' + (won ? 'var(--green)' : '#ff6b6b') + '"><b>You ' + (won ? 'beat ' : 'lost to ') + esc(((d.players || {})[own(opp)] || {}).name || '?') + ', ' + ((m.sc || [])[k] | 0) + '-' + ((m.sc || [])[1 - k] | 0) + ', in Game ' + m.g + (m.ff ? ' (forfeit)' : '') + '.</b></div>'; }
  const o = cp.kind && cp.kind !== 'rr' ? outIn(cp, ME) : null; if (o) return h + '<div style="margin-top:6px"><b>You are out.</b> Stay and watch, or chat.' + BACKLB + '</div>';
  if (!CP.cpLeft(cp, ME)) return h + '<div class="muted" style="margin-top:6px">You have played all your games. Stay and watch.' + BACKLB + '</div>';
  return h + '<div style="margin-top:6px">' + esc(flNext(d, st, ME)) + '</div>'; }
/* my game is over: its result pops up for a moment (once), and goes away when my next game starts or after 15 seconds */
function flowPop(d, st, players, assign, cfg, ev, imIn) { const up = resShown && resShown.startsWith(cur.eid + '/g') && $('mRes') && !$('mRes').classList.contains('hide');
  if (st.myGame != null) { if (up) show('mRes', false); return; } const m = st.myLast != null ? st.cp.m[st.myLast] : null; if (!m || playing || !flNew(m)) return;
  const pk = cur.eid + '/g' + m.id; if (resShown === pk) return; resShown = pk; popResults(d, st, players, assign, cfg, ev); setTimeout(() => { if (resShown === pk && !$('mRes').classList.contains('hide')) show('mRes', false); }, 15e3); }

/* roundover 2026-12-25 (9 PM Official: round 2 was moved on after 2 minutes with nearly everyone mid-turn, and nobody had pressed anything): the next step never checked that
   the round was over. It ran on whatever this page held, so a "next step" left over from the round before (a second page of the host's, a page asleep in the background) cut off
   the round being played. Now it asks the database first: the same round as this page shows, and ended or everyone finished. state/mv keeps what moved each round on (btn, auto), state/mvNo what was refused. */
let mvWhy = '';
const PAGE_ID = Math.random().toString(36).slice(2, 7);
const stKey = st => [st.round ?? -1, st.tb ? st.tb.level : 0, st.macStep || '', typeof st.t === 'number' ? st.t : 0].join('/');
async function roundOver(why) { const eid = cur.eid, E = 'eventData/' + eid, st = (cur.data || {}).state || {}; if ((st.round ?? -1) < 0) return ((await get(ref(db, E + '/state/round'))).val() ?? -1) < 0;
  const f = (await get(ref(db, E + '/state'))).val() || {}, sc = (await get(ref(db, E + '/scores/' + skOf(f)))).val() || {}; if (!cur || cur.eid !== eid) return false;
  /* get() can answer from this page's own memory, so a page that slept would agree with itself: writing the round's start time back only goes through if the database still has it */
  let live = true; if (typeof st.t === 'number') live = (await runTransaction(ref(db, E + '/state/t'), v => v === null || v === st.t ? v : undefined, { applyLocally: false })).committed && !!cur && cur.eid === eid && stKey(cur.data.state || {}) === stKey(st);
  const left = (f.alive || []).filter(u => !(sc[u] || {}).done && !gfIs(f, u)).length, same = live && stKey(f) === stKey(st);
  if (same && (f.status === 'done' || (f.status === 'hitting' && !left && !ehOpen(f)))) return true;
  console.warn('next round refused', why, 'left', left, 'same', same); update(ref(db, E + '/state'), { mvNo: { k: why || '', p: PAGE_ID, r: f.round ?? -1, left, same, at: serverTimestamp() } }).catch(() => { }); return false; }
async function hostAdvance(why) {
  if (advancing || (cur && (cur.data.state || {}).flow)) return;   /* flow: flowTick starts every game */ advancing = true;
  { let ok = false; try { ok = await roundOver(why || 'btn'); } catch (e) { console.warn('round check', e); } if (!ok) { advancing = false; autoNext = { key: null }; setTimeout(() => { if (cur) evDraw(); }, 3000); return; } }
  try { const d0 = cur && cur.data || {}, cf0 = d0.config || {}, r0 = ((d0.state || {}).round ?? -1); if (r0 < 0 && cf0.hitPick !== 'draft' && !isAny(cf0) && Object.keys(d0.players || {}).some(u => !(d0.assign || {})[u])) { await $('hAssign').onclick(); await new Promise(r => setTimeout(r, 1500)); } } catch (e) { console.warn('auto assign', e); }
  mvWhy = why || 'btn'; const e0 = cur && cur.eid;
  try { if (!(await pickWait())) await hostAdvance1(); }
  catch (e) { console.warn('next step failed, trying again', e); if (e0) ranNote(e0, 'step failed: ' + String((e && (e.code || e.message)) || e).slice(0, 50)); clearInterval(autoNext.iv); autoNext = { key: null }; setTimeout(() => { if (cur && cur.eid === e0) evDraw(); }, 2000); }   /* roundstuck: it was never tried again */
  finally { advancing = false; }
}
/* bonstar 2026-12-23 (DW): "If bonuses at champ field are turned off it should not show an asterisk. If bonus points are turned on an asterisk for every bonus point."
   Replaces the clock tower asterisk. A score is 1 a homer, 1 more for a moneyball homer (mb), and the rest is Champ bonus points, so they need no count of their own.
   Finished events from before Dec 23 can miss phones' moneyballs (mb), so those with a moneyball show none. */
/* noplus30 2026-12-26 (DW): a Timed event has no bonus of any kind (the +30 seconds for the clock tower is gone), so it shows no asterisks */
const bonOf = (q, su) => { const c = cur || {}; su = su || ((c.data || {}).config || {}).setup || {};
  if (!q || !su.bonus || su.timed || su.dist || !/^cs/.test(su.park || '')) return 0;
  if (su.money && (c.ev || {}).status === 'done' && (c.ev.created || 0) < Date.UTC(2026, 11, 23, 5)) return 0;
  return Math.max(0, (q.pts | 0) - (q.hr | 0) - (q.ph | 0) - (q.mb | 0)); };
/* ph = 1 for the moment after a homer lands: the game adds its points at once and the homer itself when the play is over */
const phOf = w => { try { return w.__DB.liveDone && w.__lastFl && w.__lastFl.hr ? 1 : 0; } catch (e) { return 0; } };
const curSu = () => (((cur || {}).data || {}).config || {}).setup || {};
/* starcount 2026-12-25 (DW): more than 5 shows as * (6) */
const ctS = (q, su) => { const n = bonOf(q, su); return n > 0 ? '<b class="ctS" title="' + n + ' Champ Stadium bonus point' + (n === 1 ? '' : 's') + '">' + (n > 5 ? '*&nbsp;(' + n + ')' : '*'.repeat(n)) + '</b>' : ''; };
const ctKey = any => any ? '<b class="ctS">*</b> = Champ Stadium bonus point' : '';
/* one bracket game: hitter u's stars in it (its round's scores; hit-offs keep their own) */
const ctG = (cp, m, u) => { try { const R = (cur.data || {}).rawScores, w = R ? m.wv0 ?? m.wv ?? -1 : (cp.waves || []).findIndex(a => (a || []).includes(m.id)); return w < 0 ? '' : ctS((((R || (cur.data || {}).scores || {})[w]) || {})[u]); } catch (e) { return ''; } };
const PTS = q => q ? (isFtEv() ? ftOf(q) : (q.pts ?? q.hr ?? 0)) : 0;   /* distchal: in a Total Distance event the score is the total feet */
const SCV = q => isFtEv() ? ftTxt(ftOf(q)) : ((q || {}).pts ?? (q || {}).hr ?? 0);   /* the score as shown */
function champName(d, u) { return u === MACU ? MAC : ((d.players || {})[u] || {}).name + ' (' + hn((d.assign || {})[u]) + ')'; }
function makeCp(us, kind) { let cp = null, bad = 1e9;
  for (let t = 0; t < (us.length > 32 ? 30 : 600) && bad; t++) { const c = CP.cpBuild(shuffle(us), kind || 'compass'), n = CP.cpReady(c).filter(m => m.A && m.B && m.A !== CP.BYE && m.B !== CP.BYE && own(m.A) === own(m.B)).length; if (n < bad) { bad = n; cp = c; } }   /* DW 2026-12-07: not his own hitter in the first round if it can be avoided */
  return cp; }
/* DW 2026-12-09 22:12: in a compass event everyone sees the bracket before the host starts round 1.
   Once every hitter is handed out, the host's page draws the bracket and saves it (state/preCp); Start uses that same bracket. */
const entryKey = us => us.slice().sort().join(',');
function preCpOk(d) { const st = d.state || {}, us = Object.keys(d.players || {}), pc = st.preCp; return !!(pc && pc.seeds && (pc.kind || 'compass') === (isBr((d.config || {}).fmt) ? (d.config || {}).fmt : 'compass') && entryKey(pc.seeds.filter(x => x && x !== CP.BYE)) === entryKey(us) && us.every(u => (d.assign || {})[u])); }
/* DW 12-20 (Tikebilly's Derby said Join, then "the hitters are already picked"): once hitters are handed out nobody new can join,
   so the host's page marks events/<eid>/picked and the lobby list shows View + "Hitters picked, full" instead of Join. */
let pickedBusy = false;
/* shutdoor 2026-12-28 (DW: "In choice tournament the event creator needs a button that closes the event so people don't keep joining and it should pulse"):
   when everyone picks their own hitter nothing ever stops new players before the start. The host's button at the top of the event sets events/<eid>/shut:
   the lobby list then says View, and openEvent lets only players who are already in (and the host) take a spot. It can be opened again.
   The button is its own element, not part of topGo: that is rebuilt on every change, which would restart the pulse and lose clicks. It sits right under the settings, so a phone shows it above the long hitter list. */
const shutOn = ev => !!(ev && ev.status === 'open' && ev.shut);
let shutOut = '';   /* the event I was watching because it was closed: a Join button comes up if the host opens it again */
function shutBack(ev, cfg, r, st, assign, nJ, maxU) { if (ev.host === me.uid || !cur || BG) return false; if (shutOn(ev)) { shutOut = cur.eid; return false; }
  return shutOut === cur.eid && r < 0 && ev.status === 'open' && !cur.data.draft && !Object.keys(assign).length && !pickBusy(st) && nJ < maxU; }
function shutDraw(ev, cfg, isHost, r, st, nJ, maxU) { let b = $('shutBox');
  const on = shutOn(ev), need = cfg.fmt === 'compass' && cfg.size ? cfg.size | 0 : 2, w = isHost && !BG && !autoEv() && r < 0 && ev.status === 'open' && !pickBusy(st) && (on || (isAny(cfg) && nJ >= need && nJ < maxU));
  if (!b) { if (!w) return; b = document.createElement('div'); b.id = 'shutBox'; b.style.cssText = 'margin:12px 4px 14px;display:flex;align-items:center;gap:8px 16px;flex-wrap:wrap'; b.innerHTML = '<button id="shutGo" style="font-size:18px;padding:10px 18px"></button><span id="shutTxt" class="muted"></span>'; $('evRules').after(b);
    $('shutGo').onclick = async () => { const g = $('shutGo'), eid = cur && cur.eid; if (!eid || g.disabled) return; g.disabled = true;
      try { await update(ref(db, 'events/' + eid), { shut: shutOn(cur.ev) ? null : true }); } catch (e) { toast('Could not save it. Check your connection and try again.'); } g.disabled = false; }; }
  show('shutBox', w); b.style.display = w ? 'flex' : 'none'; if (!w) return;
  const g = $('shutGo'), t = on ? '🔓 Let new players in again' : '🔒 Close to new players', x = on ? 'Closed: nobody new can join. Start when you are ready.' : nJ + ' are in. Press this when you have enough, so people don\'t keep joining.';
  if (g.textContent !== t) { g.textContent = t; g.title = on ? 'Open the event so more players can join before it starts' : 'Nobody new can join after this. Players already in stay in, and you can open it again'; }
  if ($('shutTxt').textContent !== x) $('shutTxt').textContent = x; g.classList.toggle('go', !on); g.classList.toggle('pulseGo', !on); }
function pickedSync() { if (!cur || pickedBusy) return; const ev = cur.ev || {}, d = cur.data || {};
  if (ev.host !== me.uid || ev.status !== 'open' || ev.hourly) return;
  /* full: a draft with a player for every hitter (DW 12-22), so the list shows View + "Draft full"; it opens again if someone leaves */
  const c = d.config || {}, want = { picked: Object.keys(d.assign || {}).length > 0, full: isDraftCfg(c) && Object.keys(d.realPlayers || d.players || {}).length >= maxUsers(c) }, ch = {};
  for (const k in want) if (!!ev[k] !== want[k]) ch[k] = want[k] || null; if (!Object.keys(ch).length) return;
  pickedBusy = true; update(ref(db, 'events/' + cur.eid), ch).catch(() => { }).finally(() => { pickedBusy = false; }); }
let preCpBusy = false;
function preCpSync() {
  if (!cur || preCpBusy) return; const ev = cur.ev || {}, d = cur.data || {}, cfg = d.config || {}, st = d.state || {};
  if (ev.host !== me.uid || !isBr(cfg.fmt) || (st.round ?? -1) >= 0 || (d.draft && !d.draft.done)) return;
  const us = Object.keys(d.players || {}), ready = us.length >= 2 && us.every(u => (d.assign || {})[u]);
  if (!ready) { if (st.preCp) { preCpBusy = true; remove(ref(db, 'eventData/' + cur.eid + '/state/preCp')).finally(() => { preCpBusy = false; }); } return; }
  if (preCpOk(d)) return;
  preCpBusy = true; set(ref(db, 'eventData/' + cur.eid + '/state/preCp'), clean(makeCp(us, cfg.fmt))).finally(() => { preCpBusy = false; });
}
/* DW 12-20 (WHAL019: "it never named me a hitter ... made me not play and lose"): a player whose join landed just as the host handed out
   hitters (or pressed Start, which hands them out) was put in the bracket with no hitter, so he could never hit and lost by forfeit.
   Right before round 1 the host's page now gives every joined player who has no hitter one (an unused one first). */
async function fillMissing() { const E = 'eventData/' + cur.eid, d = (await get(ref(db, E))).val() || {}, cfg = d.config || {}, A = d.assign || {};
  if (cfg.per > 1 && !Object.keys(A).some(e => e.includes('~'))) cfg.per = 1;   /* oneper */
  if (!Object.keys(A).length && cfg.hitPick === 'draft') return 0;   /* draft not done yet: Start stays greyed */
  if (isPureCfg(cfg)) { const ad = {}; for (const [u, q] of Object.entries(d.players || {})) if (!A[u]) ad[u] = pureNm((q || {}).name || 'Hitter'); const m = Object.keys(ad).length; if (m) { await update(ref(db, E + '/assign'), ad); cur.data = expand((await get(ref(db, E))).val() || {}); } return m; }
  if (isAny(cfg)) { const D = { ...d, config: cfg }, hs = cfg.hitters || [], ad = {}; if (!hs.length) return 0;   /* everyone picks: hand out what they picked; no pick = his top favorite on the list (My Top 10), or a random one */
    const us = Object.keys(d.players || {}), F = {}; await Promise.all(us.filter(u => anyPicks(D, u).some((h, k) => !h && !A[k ? u + '~' + (k + 1) : u])).map(async u => { F[u] = await favOf(u); }));
    for (const u of us) { const P = anyPicks(D, u); P.forEach((h, k) => { const e = k ? u + '~' + (k + 1) : u; if (!A[e]) ad[e] = P[k] = h || favPick((F[u] || []).filter(x => !P.includes(x)), hs).h; }); }
    const m = Object.keys(ad).length; if (m) { await update(ref(db, E + '/assign'), ad); await remove(ref(db, E + '/scores/draft')).catch(() => { }); cur.data = expand((await get(ref(db, E))).val() || {}); } return m; }
  const per = Math.max(1, (cfg.per | 0) || 1), hs = cfg.hitters || [], used = new Set(Object.values(A)), add = {};
  if (!hs.length) return 0; let pool = shuffle(hs.filter(h => !used.has(h)));
  for (const u of Object.keys(d.players || {})) for (let k = 1; k <= per; k++) { const e = k === 1 ? u : u + '~' + k; if (A[e]) continue;
    if (!pool.length) pool = shuffle(hs); add[e] = pool.shift(); }
  const n = Object.keys(add).length; if (n) { await update(ref(db, E + '/assign'), add); cur.data = expand((await get(ref(db, E))).val() || {}); }
  return n; }
/* picktime 2026-12-25 (DW): "when someone joins a pick your own player tournament they should get at least 15 seconds to pick before it starts and brodie
   should remind him to pick." Start (pressed, or by itself) waits until everyone who has not picked has been in for 15 seconds, or has picked. While it waits
   state/pickBy holds the time it starts (every page counts down to it) and nobody new can join, so it can't go on and on. 60 s at most: a reload
   counts as joining again. */
const PICK_MS = 17000, PICK_MAX = 60000;   /* 15 s plus 2 for the page to open */
let pickHold = null;   /* {eid, t0, iv}: this page is the host's and is waiting */
const pickBusy = st => !!(st && (st.round ?? -1) < 0 && +st.pickBy && evNow() < +st.pickBy + 10e3);   /* a host who left while waiting does not lock the event: it opens again after 10 s */
const pickMine = d => !!(d && cur && cur.ev && cur.ev.status === 'open' && anyOpen(d) && (d.realPlayers || d.players || {})[me.uid] && anyPicks(d, me.uid).some(h => !h));   /* I still have to pick */
function pickUntil(d) { if (!anyOpen(d)) return 0; const P = d.realPlayers || d.players || {}; return Math.max(0, ...Object.keys(P).filter(u => anyPicks(d, u).some(h => !h)).map(u => (+(P[u] || {}).at || 0) + PICK_MS)); }
function pickStop() { if (pickHold) { clearInterval(pickHold.iv); pickHold = null; } }
/* true = not yet (it calls hostAdvance again by itself when the time is up) */
async function pickWait() { const eid = cur.eid; if (!anyOpen(cur.data) || (cur.ev || {}).status !== 'open') { pickStop(); return false; }
  const E = 'eventData/' + eid, [P, D] = await Promise.all([get(ref(db, E + '/players')), get(ref(db, E + '/scores/draft'))]); if (!cur || cur.eid !== eid) return true;   /* fresh: someone may have joined just now */
  if (pickHold && pickHold.eid !== eid) pickStop();
  const now = evNow(), t0 = pickHold ? pickHold.t0 : now, till = Math.min(pickUntil({ config: cur.data.config, players: P.val() || {}, scores: { draft: D.val() || {} } }), t0 + PICK_MAX);
  if (till <= now) { pickStop(); return false; }
  if (+(cur.data.state || {}).pickBy !== till) await set(ref(db, E + '/state/pickBy'), till).catch(e => console.warn('pickBy', e));
  if (!pickHold) pickHold = { eid, t0, iv: setInterval(() => { if (!cur || cur.eid !== eid || (cur.ev || {}).host !== me.uid || ((cur.data.state || {}).round ?? -1) >= 0) { pickStop(); return; }
    if (evNow() >= Math.min(pickUntil(cur.data), t0 + PICK_MAX)) hostAdvance().catch(e => console.warn('start after picks', e)); }, 700) };
  drawEvent(); return true; }
/* the countdown on everyone's page; only its own text changes, so a click on a hitter is never lost */
setInterval(() => { try { const st = cur && cur.data && cur.data.state, on = !!(cur && cur.ev && cur.ev.status === 'open' && pickBusy(st)), n = on ? Math.max(0, Math.ceil((+st.pickBy - evNow()) / 1000)) : 0;
  document.querySelectorAll('.anyT').forEach(x => { const t = on ? ' · starts in ' + n + 's' : ''; if (x.textContent !== t) x.textContent = t; });
  /* the list is far down the page (on a phone below the settings): while I still have to pick and it is out of sight, a button at the bottom goes to it */
  let b = $('pickGo'); const bx = $('draftBox'), R = !playing && !hrPrac && bx && bx.offsetParent && cur && pickMine(cur.data) && ![...document.querySelectorAll('.modal')].some(m => m.offsetParent) ? bx.getBoundingClientRect() : null, need = !!R && (R.top > innerHeight - 120 || R.bottom < 80);
  if (need && !b) { b = document.createElement('button'); b.id = 'pickGo'; b.className = 'go pulseGo'; b.title = 'Go to the list of hitters and pick yours'; b.innerHTML = '⚾ Pick your hitter<span class="anyT"></span>';
    b.style.cssText = 'position:fixed;left:0;right:0;margin:0 auto;width:fit-content;bottom:calc(16px + env(safe-area-inset-bottom));z-index:60;font-size:19px;padding:12px 24px'; b.onclick = () => { const x = $('draftBox'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; document.body.appendChild(b); }
  if (b) show('pickGo', need);
  if (on && $('hStart').disabled && cur.ev.host === me.uid) $('hStart').textContent = 'Starts in ' + n + 's: hitters being picked'; } catch (e) { } }, 250);
/* startsave 2026-12-29 (MSGASports, 12 players: "I hit my first round, after I hit, back in lobby and everyone is gone"): round 1 and "running" were two saves, and a host on a phone
   leaves this page for his turn in the same moment as the first one, so the second was often lost. The event was then played while still marked "open": it could be deleted
   ("Close it and make a new one") or was closed for everyone as "left before starting it". Now it is one save. */
/* startwait 2026-12-29 (Horton, MSGASports): a host's phone left for the game before this save was sent, so the event never started. startQ.wait = not saved yet: phoneGo waits for it.
   A finished 0 left over from such a start is cleared with the same save (it kept him out of round 1). */
let startQ = null;
const startSave = (eid, state, pn) => { const q = startQ = { eid, wait: true }, old = (((cur && cur.eid === eid && cur.data.scores) || {})[0] || {})[me.uid], p = update(ref(db), { ['eventData/' + eid + '/state']: state, ['events/' + eid + '/status']: 'running', ['events/' + eid + '/pn']: pn, ...(old ? { ['eventData/' + eid + '/scores/0/' + me.uid]: null } : {}) });
  p.then(() => { q.wait = false; }, () => { q.wait = false; }); return p; };
/* an event still marked "open" with a round already on (started by an old page): the host's page marks it running; with the host gone the first player here takes it over (hbTick) */
const begunOpen = (ev, d) => !!(ev && ev.status === 'open' && d && ((d.state || {}).round ?? -1) >= 0);
let begunAt = 0;
setInterval(() => { try { if (!cur || !me || !begunOpen(cur.ev, cur.data) || cur.ev.host !== me.uid || Date.now() - begunAt < 5000) return; begunAt = Date.now();
  update(ref(db, 'events/' + cur.eid), { status: cur.data.state.status === 'done' && cur.data.state.champ != null ? 'done' : 'running', pn: Object.keys(cur.data.realPlayers || cur.data.players || {}).length }).catch(() => { }); } catch (e) { } }, 1000);
/* latehitter 2026-12-30 (JZ, 1.1 s before the start of "Resmondo 2027 Roster"): he came in between the look at who needs a hitter and the start, so he was in the bracket with no hitter: no turn, and
   out by forfeit. Start looks again until everyone has one, and if somebody in a running event still has none the host's page hands him one (nobody else's hitter if there is one left). */
const noHitter = d => { const A = (d || {}).assign || {}; return Object.keys(A).length || isAny((d || {}).config || {}) ? Object.keys((d || {}).players || {}).filter(u => !A[u]) : []; };
let lateAt = 0;
setInterval(async () => { try { if (!cur || !me || !cur.data || (cur.ev || {}).host !== me.uid || (cur.ev || {}).status !== 'running' || Date.now() - lateAt < 4000) return;
  const d = cur.data, st = d.state || {}, cfg = d.config || {}, eid = cur.eid; if ((st.round ?? -1) < 0 || st.status === 'done' || isPureCfg(cfg)) return;
  const inIt = new Set(st.cp ? (st.cp.seeds || []) : st.alive || []), us = noHitter(d).filter(u => inIt.has(u)), hs = cfg.hitters || []; if (!us.length || !hs.length) return; lateAt = Date.now();
  for (const u of us) { const A = (await get(ref(db, 'eventData/' + eid + '/assign'))).val() || {}; if (A[u]) continue; const used = new Set(Object.values(A)), free = hs.filter(h => !used.has(h)); await update(ref(db, 'eventData/' + eid + '/assign'), { [u]: shuffle(free.length ? free : hs.slice())[0] }); console.warn('no hitter after the start: handed one out', u); } } catch (e) { console.warn('late hitter', e && e.message); } }, 1000);
async function hostAdvance1() {
  if (((cur.data.state || {}).round ?? -1) < 0 && await dropGone()) await new Promise(r => setTimeout(r, 600));
  if (((cur.data.state || {}).round ?? -1) < 0) try { for (let i = 0; i < 4; i++) { await fillMissing(); if (!noHitter(cur.data).length) break; } } catch (e) { console.warn('fillMissing', e); }   /* latehitter: again when somebody came in while it ran */
  const d = cur.data, cfg = d.config || {}, st = d.state || {}, us = Object.keys(d.players || {}), E = 'eventData/' + cur.eid, eid0 = cur.eid;
  if ((st.round ?? -1) < 0) {
    const er = await eloStart(d, cfg); if (!cur || cur.eid !== eid0 || ((cur.data.state || {}).round ?? -1) >= 0) return;   /* left, or started meanwhile */
    if (isBr(cfg.fmt)) {
      let cp = preCpOk(d) ? st.preCp : makeCp(us, cfg.fmt);   /* DW 2026-12-09 22:12: the bracket everyone already saw before the start */
      const R = CP.cpReady(cp), alive = R.flatMap(m => [m.A, m.B]);
      if (flowOk(d, cfg)) return startSave(eid0, clean(FL.flowStart(cp, { nsw: nsOn() ? 1 : 0, er }, serverTimestamp())), us.length);
      await startSave(eid0, clean({ fmt: 'compass', cp, round: 0, plan: cp.waves.map(w => w.length * 2), alive, hist: { 0: alive }, status: 'hitting', nsw: nsOn() ? 1 : 0, er, t: serverTimestamp() }), us.length);
    } else {
      const plan = planFor(cfg, us.length);
      await startSave(eid0, { round: 0, plan, alive: us, hist: { 0: us }, status: 'hitting', nsw: nsOn() ? 1 : 0, ...(er ? { er } : {}), t: serverTimestamp() }, us.length);
    }
    return;
  }
  const r = st.round, sc = (d.scores || {})[skOf(st)] || {};
  if (st.mac) {
    if (st.macStep === 'champ') {   /* the champ is done: now Macenko (the host) hits while everyone watches */
      await update(ref(db, E + '/state'), { macStep: 'mac', alive: [MACU], ['hist/' + r]: [st.champU, MACU], status: 'hitting', t: serverTimestamp() });
      await update(ref(db, 'events/' + cur.eid + '/live'), { uid: me.uid, name: me.name, hitter: MAC, step: 'mac', feed: liveFeed(), t: serverTimestamp() });
      return;
    }
    /* Macenko Challenge over: the derby champion stays champion; the line says who won the challenge */
    const u = st.champU || st.alive[0], me1 = sc[u] || {}, mc = st.macStep ? (sc[MACU] || {}) : (me1.mac || {});
    const lv = st.tb ? st.tb.level : 0, hist = (st.macTb || []).concat(lv ? [[PTS(me1), PTS(mc)]] : []);
    if (PTS(me1) === PTS(mc) && lv < TB_MAX) {   /* tied: hit-off, 3 swings each, the champ first again */
      await update(ref(db, E + '/state'), { tb: { level: lv + 1 }, macTb: hist, macBase: lv ? (st.macBase || null) : [PTS(me1), PTS(mc)], macStep: st.macStep ? 'champ' : null, alive: [u], status: 'hitting', t: serverTimestamp() });
      if (st.macStep) await update(ref(db, 'events/' + cur.eid + '/live'), { uid: u, name: (d.players[u] || {}).name || '', hitter: (d.assign || {})[u] || '', step: 'champ', t: serverTimestamp() });
      return;
    }
    const champWins = PTS(me1) !== PTS(mc) ? PTS(me1) > PTS(mc) : (me1.long | 0) >= (mc.long | 0);
    const base = st.macBase || [PTS(me1), PTS(mc)];
    const line = 'Macenko Challenge: ' + champName(d, u) + ' ' + base[0] + ', Mike Macenko ' + base[1] + (lv ? '. Tied, hit-off' + (hist.length > 1 ? 's' : '') + ' ' + hist.map(x => x[0] + '-' + x[1]).join(', ') : '') + '. ' + (champWins ? champName(d, u).replace(/ \(.*/, '') + ' beats Macenko!' : 'Macenko wins!');
    await update(ref(db, E + '/state'), { status: 'done', champ: st.derbyChamp || champName(d, u), macLine: line });
    await update(ref(db, 'events/' + cur.eid), { status: 'done', live: null });
    return;
  }
  if (st.fmt === 'compass') {
    const cp = st.cp; CP.cpResolve(cp); const tied = [];
    if (st.tb) {   /* a hit-off just ended */
      for (const id of st.tb.mids || []) { const m = cp.m[id], a = sc[m.A] || {}, b = sc[m.B] || {};
        m.tbs = (m.tbs || []).concat([[PTS(a), PTS(b)]]);
        const G = goneWin(st, cp, m, 15e3);
        if (G && !(a.done && b.done && PTS(a) !== PTS(b))) { m.w = G.w; m.ff = G.ff; }
        else if (PTS(a) !== PTS(b)) m.w = PTS(a) > PTS(b) ? 0 : 1;
        else if (!(a.sw | 0) || !(b.sw | 0)) { m.w = (a.sw | 0) !== (b.sw | 0) ? ((a.sw | 0) > (b.sw | 0) ? 0 : 1) : (cp.seeds.indexOf(m.A) < cp.seeds.indexOf(m.B) ? 0 : 1); m.ff = (a.sw | 0) !== (b.sw | 0) ? 1 : 2; }   /* DW 2026-12-16: a hit-off is 1 minute; no swing = forfeit (neither swung: the higher seed) */
        else if (tbLast(cp, st.tb.level, st.tb.big) && farWin(a, b) != null) { m.w = farWin(a, b); m.far = farPair(a, b); }
        else tied.push(id);
        if (m.w != null) m.tb = 'hitoff'; }
    } else for (const id of cp.waves[r] || []) {
      const m = cp.m[id]; if (m.w != null || !m.g) continue;
      const a = sc[m.A] || {}, b = sc[m.B] || {};
      m.sc = [PTS(a), PTS(b)]; m.hr = [a.hr | 0, b.hr | 0]; m.lg = [a.long | 0, b.long | 0]; m.hd = [a.hd || 0, b.hd || 0];
      const G = goneWin(st, cp, m);
      if (G && ((st.eh || {})[id] || {}).w == null) { m.w = G.w; m.ff = G.ff; } else if (m.sc[0] === m.sc[1]) { const e = (st.eh || {})[id]; if (e && e.w != null) { m.w = e.w; m.tbs = e.tbs || []; if (e.ff) m.ff = e.ff; if (e.far) m.far = e.far; if (m.tbs.length) m.tb = 'hitoff'; } else tied.push(id); } else m.w = m.sc[0] > m.sc[1] ? 0 : 1;
    }
    if (tied.length) {   /* DW: ties go to a hit-off, 3 swings each, head to head, until somebody wins */
      const alive = tied.flatMap(id => [cp.m[id].A, cp.m[id].B]);
      await update(ref(db, E + '/state'), clean({ cp, eh: null, tb: { level: st.tb ? st.tb.level + 1 : 1, mids: tied, big: !st.tb && bigDE(cp) ? 1 : null }, alive, status: 'hitting', t: serverTimestamp() })); return; }
    const R = CP.cpReady(cp);
    if (R.length) { const alive = R.flatMap(m => [m.A, m.B]), plan = (st.plan || []).slice();
      /* the wave that is really next (a double-elimination deciding game only exists if needed): keep waves, game numbers and the plan in step */
      let g = Math.max(0, ...cp.m.map(m => m.g || 0)); for (const m of R) if (!m.g) m.g = ++g; R.forEach(m => { m.wv = r + 1; });
      cp.waves = (cp.waves || []).slice(); cp.waves[r + 1] = R.map(m => m.id); plan[r + 1] = R.length * 2;
      await update(ref(db, E + '/state'), clean({ cp, plan, tb: null, eh: null, round: r + 1, alive, ['hist/' + (r + 1)]: alive, status: 'hitting', t: serverTimestamp() })); return; }
    const cu = CP.cpChampion(cp);
    if (cfg.mac && cu && (d.assign || {})[cu] !== MAC) return startMac(d, cfg, r, cu, { cp: clean(cp), tb: null, eh: null });
    await update(ref(db, E + '/state'), clean({ cp, tb: null, eh: null, status: 'done', champ: cu ? champName(d, cu) : '' }));
    await update(ref(db, 'events/' + cur.eid), { status: 'done' });
    return;
  }
  const rows = ffLast(st, r, rankRows(st.alive.map(u => ({ u, ...(sc[u] || {}) }))));
  if (r >= st.plan.length - 1 && cfg.mac && rows[0] && (d.assign || {})[rows[0].u] !== MAC) return startMac(d, cfg, r, rows[0].u, {});   /* the winner takes on Mike Macenko */
  if (r >= st.plan.length - 1) {
    /* DW 12-21: a points tie for the title = a hit-off: 3 swings each, then 1 swing at a time until someone wins (capped at 30 hit-offs, then the longest home run).
       Am0624 and DW tied the hourly final 9-9 (8 HR, 437 ft) and average distance picked the champion. */
    const lv = st.tb ? st.tb.level : 0, tiedTop = rows.filter(x => rows[0] && PTS(x) === PTS(rows[0]) && (!lv || (x.sw | 0)));   /* DW 12-21: "If its for the championship its a hit off 3 pitches. then 1 1 1 1 til someone wins" */
    if (rows.length > 1 && tiedTop.length > 1 && lv < 30 && !cfg.mac) {
      await update(ref(db, E + '/state'), { tb: { level: lv + 1, top: 1 }, alive: tiedTop.map(x => x.u), ['hist/' + r + 't' + (lv + 1)]: tiedTop.map(x => x.u), status: 'hitting', t: serverTimestamp() });
      try { await push(ref(db, E + '/chat'), { u: me.uid, n: me.name, t: ('⚔ Tie for the title: ' + tiedTop.map(x => ((d.players || {})[x.u] || {}).name || '?').join(' vs ') + ' (' + SCV(tiedTop[0]) + ' each). Hit-off: ' + swTxt(lv + 1) + ' each.').slice(0, 200), at: serverTimestamp() }); } catch (e) { }
      return; }
    const top = rows[0]; const champ = top ? champName(d, top.u) : '';
    let tieBy = null; { const a = rows[0], b = rows[1]; if (a && b && PTS(a) === PTS(b) && (a.hr | 0) === (b.hr | 0) && (a.long | 0) === (b.long | 0)) { const la = hlOf(a), lb = hlOf(b); for (let i = 1; i < Math.max(la.length, lb.length); i++) if ((la[i] | 0) !== (lb[i] | 0)) { tieBy = { i: i + 1, a: [((d.players || {})[a.u] || {}).name || '?', la[i] | 0], b: [((d.players || {})[b.u] || {}).name || '?', lb[i] | 0] }; break; } } }   /* DW 12-21: "show and say it went to the next longest" */
    if (tieBy) { try { await push(ref(db, E + '/chat'), { u: me.uid, n: me.name, t: tieTxt(tieBy).slice(0, 200), at: serverTimestamp() }); } catch (e) { } }
    await update(ref(db, E + '/state'), { status: 'done', champ, ...(tieBy ? { tieBy } : {}) });
    await update(ref(db, 'events/' + cur.eid), { status: 'done' });
    return;
  }
  const next = movers(st, r, rows, st.plan[r + 1]).map(x => x.u);
  let cutBy = null; { const n = st.plan[r + 1] | 0, a = rows[n - 1], b = rows[n]; if (a && b && !ffIn(st, r, a) && !ffIn(st, r, b) && PTS(a) === PTS(b) && (a.hr | 0) === (b.hr | 0)) { const la = hlOf(a), lb = hlOf(b); for (let i = 0; i < Math.max(la.length, lb.length); i++) if ((la[i] | 0) !== (lb[i] | 0)) { cutBy = { r, i: i + 1, a: [((d.players || {})[a.u] || {}).name || '?', la[i] | 0], b: [((d.players || {})[b.u] || {}).name || '?', lb[i] | 0] }; break; } } }   /* DW 12-21: "show and say it went to the next longest" (tie at the cut line) */
  if (cutBy) { try { await push(ref(db, E + '/chat'), { u: me.uid, n: me.name, t: tieTxt(cutBy).slice(0, 200), at: serverTimestamp() }); } catch (e) { } }
  await update(ref(db, E + '/state'), { round: r + 1, alive: next, ['hist/' + (r + 1)]: next, status: 'hitting', t: serverTimestamp(), cutBy: cutBy || null, mv: { k: mvWhy, p: PAGE_ID, r, n: me.name } });
}
/* will the next host step be a hit-off? (same tests as hostAdvance) */
function tieNext(d, st) { try { const sc = (d.scores || {})[skOf(st)] || {}, lv = st.tb ? st.tb.level : 0;
  if (st.mac) { if (st.macStep === 'champ') return false; const u = st.champU || (st.alive || [])[0], me1 = sc[u] || {}, mc = st.macStep ? (sc[MACU] || {}) : (me1.mac || {}); return PTS(me1) === PTS(mc) && lv < TB_MAX; }
  if (!st.cp && !isBr(st.fmt) && st.plan && (st.round | 0) >= st.plan.length - 1 && !((d.config || {}).mac)) { const rows = (st.alive || []).map(u => sc[u] || {}); if (rows.length < 2) return false; const top = Math.max(...rows.map(PTS)); return rows.filter(q => PTS(q) === top && (!lv || (q.sw | 0))).length > 1 && lv < 30; }   /* DW 12-21: a tied championship in a rounds event goes to a hit-off, not "Crown the champion" */
  if (st.fmt !== 'compass' || !st.cp) return false; const cp = st.cp;
  if (st.tb) return (st.tb.mids || []).some(id => { const m = cp.m[id], a = sc[m.A] || {}, b = sc[m.B] || {}; return PTS(a) === PTS(b) && (a.sw | 0) && (b.sw | 0) && !(tbLast(cp, lv, st.tb.big) && farWin(a, b) != null); });
  return ((cp.waves || [])[st.round] || []).some(id => { const m = cp.m[id]; if (!m || m.w != null || !m.g || !m.A || !m.B || String(m.A).startsWith('~') || String(m.B).startsWith('~')) return false; if (((st.eh || {})[id] || {}).w != null) return false; return PTS(sc[m.A] || {}) === PTS(sc[m.B] || {}) && !goneWin(st, cp, m); });
} catch (e) { return false; } }
/* the Macenko Challenge: with "the host hits as Macenko" the champ hits first and then the host, one at a time, live for everyone */
async function startMac(d, cfg, r, u, extra) {
  const live = cfg.macBy !== 'cpu';
  await update(ref(db, 'eventData/' + cur.eid + '/state'), { ...extra, round: r + 1, alive: [u], ['hist/' + (r + 1)]: [u], mac: true, macStep: live ? 'champ' : null, champU: u, derbyChamp: champName(d, u), status: 'hitting', t: serverTimestamp() });
  feedPrev = {}; feedLines = [];
  if (live) await update(ref(db, 'events/' + cur.eid + '/live'), { uid: u, name: (d.players[u] || {}).name || '', hitter: (d.assign || {})[u] || '', step: 'champ', feed: [], t: serverTimestamp() });
}
const clean = o => JSON.parse(JSON.stringify(o, (k, v) => (v && v['.sv']) ? v : v === undefined ? null : v));
$('hEnd').onclick = () => endRound(true);
async function endRound(byHand) {
  if (cur && (cur.data.state || {}).flow) return flowEnd(byHand);
  if (byHand && !amMod()) { toast('Only moderators can end a round. It moves on by itself when everyone is done.'); return; }
  if (byHand) { const sh = stillHitting(); if (sh.length) { alert('You can\'t end the round yet: ' + sh.map(h => h.n + ' (' + h.sw + ' swings so far)').join(', ') + (sh.length === 1 ? ' is' : ' are') + ' still hitting. It moves on by itself when they finish.'); return; } }
  const st = cur.data.state || {}, sc = (cur.data.scores || {})[skOf(st)] || {}, u = {};
  /* DW 2026-12-16 live: the database only lets each player write his own score row (anti-cheat), so marking everyone's row done failed
     and the round never ended. Mark only my own rows; ending the round = the state says done, and the results count what everyone has. */
  for (const p of st.alive || []) if (!(sc[p] || {}).done && (p === me.uid || p.startsWith(me.uid + '~'))) u[skOf(st) + '/' + p + '/done'] = true;
  if (Object.keys(u).length) await update(ref(db, 'eventData/' + cur.eid + '/scores'), u).catch(() => { });
  const ov = { status: 'done' }, sd = { ...st, status: 'done' }; if (!st.mac) for (const p of st.alive || []) if (p !== MACU && !(sc[p] || {}).done && !gfIs(st, p) && goneOut(sd, p, 15e3)) ov['gf/' + p] = gfTag(st);   /* ffloss: the round ended while he was away */
  try { await update(ref(db, 'eventData/' + cur.eid + '/state'), ov);
    if (byHand) { const P = cur.data.players || {}, left = (st.alive || []).filter(p => !(sc[p] || {}).done && !gfIs(st, p)).map(p => (P[own(p)] || {}).name || '?');   /* DW 12-18: a chat line every time a round is ended by hand */
      push(ref(db, 'eventData/' + cur.eid + '/chat'), { u: me.uid, n: me.name, t: ('🛑 ' + me.name + ' ended ' + (st.tb ? 'the hit-off' : roundName(st.plan || [], st.round)) + ' by hand.' + (left.length ? ' Not finished: ' + left.join(', ') + '.' : '')).slice(0, 200), at: serverTimestamp() }).catch(() => { }); } }
  catch (e) { if (byHand) alert('Could not end the round: ' + (e && e.message || e)); else throw e; }
}
setInterval(() => { try { const st = cur && cur.ev && cur.ev.status; const lock = !!st && delLocked(cur.ev, evInN()), v = amOwner || !st || (st === 'open' && !lock) || st === 'closed' ? '' : 'none'; if ($('hDelete').style.display !== v) $('hDelete').style.display = v;
  let n = $('delNote'); if (!n) { n = document.createElement('div'); n.id = 'delNote'; n.className = 'muted hide'; n.style.cssText = 'margin-top:8px;font-size:13px'; n.textContent = DEL_LOCK + ' or more players are in, so only a moderator can delete this event. You can still change it with Edit event.'; $('hostBar').after(n); }
  show('delNote', lock && cur.ev.host === me.uid && !cur.ev.hourly); } catch (e) { } }, 500);
$('hDelete').onclick = () => deleteEvent(cur.eid, (cur.ev || {}).name, true);
/* dellock 2026-12-30 (DW: "get rid of the delete event once more than 3 people join"): from 4 players in (the maker counts) the maker can't delete a waiting event
   any more, only DW and the moderators. Moderators have their own button on the event page (not for hourlies and the Official). The database lets only the host or DW
   delete, so a moderator's page becomes the host for a moment first. */
const DEL_LOCK = 4;
const evInN = () => Object.keys(((cur || {}).data || {}).realPlayers || ((cur || {}).data || {}).players || {}).length;
const delLocked = (e, n) => !!e && (e.status || 'open') === 'open' && !amMod() && (n | 0) >= DEL_LOCK;
const modCanDel = e => !!e && amMod() && e.status === 'open' && !e.hourly && !e.official;
/* the event's creator, or DW (owner), can delete it */
async function deleteEvent(eid, name, inside) {
  { const st = (lobbyEvents[eid] || (cur && cur.eid === eid ? cur.ev : null) || {}).status; if (!amOwner && (st === 'running' || st === 'done')) { alert('This event has started, so it cannot be deleted. Only DW can delete a started event.'); return; } }   /* DW 2026-12-17: no deleting once it started */
  if (!amOwner) { const r = await Promise.race([get(ref(db, 'eventData/' + eid + '/state/round')).then(s => s.val(), () => null), new Promise(z => setTimeout(z, 4000, null))]);   /* startsave: marked open, but players are hitting */
    if ((r ?? -1) >= 0) { await update(ref(db, 'events/' + eid), { status: 'running' }).catch(() => { }); alert('This event has started and players are in it, so it cannot be deleted. Open it to go on.'); return; } }
  if (!amMod()) { const n = await Promise.race([get(ref(db, 'eventData/' + eid + '/players')).then(s => Object.keys(s.val() || {}).length, () => 0), new Promise(z => setTimeout(z, 4000, 0))]);   /* dellock */
    if (delLocked({ status: 'open' }, n)) { alert(n + ' players are in this event, so only a moderator can delete it. You can still change it with Edit event.'); return; } }
  if (!confirm('Delete "' + (name || 'this event') + '" for everyone?')) return;
  try { const e = lobbyEvents[eid] || (cur && cur.eid === eid ? cur.ev : null) || {}; if (!amOwner && modCanDel(e) && e.host !== me.uid) await update(ref(db, 'events/' + eid), { host: me.uid, hostName: me.name });
    await remove(ref(db, 'eventData/' + eid)); await remove(ref(db, 'eventSecrets/' + eid)).catch(() => { }); await remove(ref(db, 'rp/' + eid)).catch(() => { }); await remove(ref(db, 'events/' + eid)); }
  catch (e) { alert('Could not delete it: ' + e.message); return; }
  if (LS('sbLobbyEv') === eid) LS('sbLobbyEv', null);
  if (inside) enterLobby();
}

/* chat */
/* DW 2026-12-29: "brodie at dwslowpitch and DW can write really long chat messages and others can write a little bit longer messages": 3000 letters for
   them, 300 for everyone else (was 200). The database holds the lobby chat to the same numbers (rules, lobbyChat): change both. The boxes grow while typing. */
const CHAT_MAX = 300, CHAT_LONG = 3000;
function chatMax() { return amOwner || (me && ukey(me.name) === 'brodiefromdwslowpitch') ? CHAT_LONG : CHAT_MAX; }
function chatText(el) { const t = el.value.trim(); return chatMax() > CHAT_MAX ? t : t.replace(/\s*\n\s*/g, ' '); }   /* pasted lines become one line, so nobody fills the chat with empty ones */
function chatFit(el) { el.maxLength = chatMax(); el.style.height = 'auto'; if (el.scrollHeight && el.tagName === 'TEXTAREA') el.style.height = Math.min(el.scrollHeight + 2, chatMax() > CHAT_MAX ? 220 : 120) + 'px'; }
function chatBox(inId, goId) { const el = $(inId); el.addEventListener('focus', () => chatFit(el)); el.addEventListener('input', () => chatFit(el));
  el.onkeydown = e => { if (e.key !== 'Enter' || e.isComposing || (e.shiftKey && chatMax() > CHAT_MAX)) return; e.preventDefault(); $(goId).click(); }; }   /* Shift + Enter = a new line, for the long ones */
$('chatGo').onclick = () => { const t = chatText($('chatIn')); if (!t || !cur) return; $('chatIn').value = ''; chatFit($('chatIn'));
  if (mutedMsg()) { $('chatIn').value = t; chatFit($('chatIn')); return; }
  push(ref(db, 'eventData/' + cur.eid + '/chat'), { u: me.uid, n: me.name, t: cleanChat(t).slice(0, chatMax()), at: serverTimestamp() }).catch(e => { if (!$('chatIn').value) $('chatIn').value = t; chatFit($('chatIn')); $('chatIn').placeholder = 'Join the event to chat'; toast(isDenied(e) ? 'Not sent. Only players in this event, whoever made it and moderators can post in this chat. The lobby chat is open to everyone.' : 'Not sent. Check your internet and press Send again.'); }); };   /* hostchat 2026-12-25 (DW): hosting had moved on while the page was quiet, and a refused message only stayed in the box with no reason */
chatBox('chatIn', 'chatGo');
let chatSeen = 0;
function drawChat() { if (window.__phOn) return; const cut = chatCut(), c = Object.entries((cur && cur.data.chat) || {}).map(([k, m]) => ({ ...m, _p: 'eventData/' + cur.eid + '/chat/' + k })).filter(m => !m.at || m.at >= cut).sort((a, b) => (a.at || 0) - (b.at || 0)); { let n = 0, i = c.length; while (i > 0 && n < 50) if (!c[--i].sys) n++; c.splice(0, i); }   /* DW 2026-12-27: the last 50 things people wrote; the game's own lines between them stay */
  const ck = c.map(m => (m.at || 0) + (m.u || '') + (m.t || '').length).join(','); if (cur) secSync({ eid: cur.eid, since: openedAt + srvOff, chat: c.map(m => ({ at: m.at, me: m.u === me.uid })) }); if (ck === chatSeen) return; chatSeen = ck;   /* same fix as the lobby chat (count stuck at 80) */ $('chat').innerHTML = c.map(m => chatLine(m)).join(''); chatStick($('chat')); }

/* ---------- 4. playing: the game in an iframe on my computer ---------- */
const TURNKEYS = ['sbPark', 'sbBall', 'sbWind', 'sbWindPick', 'sbWxDate', 'sbLbTemp', 'sbLbHum', 'sbDbPitcher'];   /* turnset 2026-12-29 */
/* noholes 2026-12-29 (DW): everything else a turn is played with. turnSnap(u): called right before a game page opens (u = its address) or an open one gets its next turn; the game (top of index.html) reads only these and puts back the address if somebody changed it */
const TURNALL = [...TURNKEYS, 'sbGameType', 'sbDerbyPlayers', 'sbDerbyCut2', 'sbDerbyCutF', 'sbDbMac', 'sbDbFmt', 'sbDbSame', 'sbDbMoney', 'sbDbStrikes', 'sbDbExtra', 'sbDbBonus', 'sbDbOuts', 'sbDbTimed', 'sbDbSeed', 'sbDbSet', 'sbDbDist', 'sbDbLong', 'sbPureEv', 'sbNewSw', 'sbFbf'];
function turnSnap(u) { try { const T = JSON.parse(sessionStorage.getItem('sbTurnSet') || 'null') || {}; TURNALL.forEach(k => { T[k] = LS(k) ?? null; }); if (u) T.__q = new URL(u, location.href).search; sessionStorage.setItem('sbTurnSet', JSON.stringify(T)); } catch (e) { } return u; }
const GAMEKEYS = ['sbGameType', 'sbDerbyPlayers', 'sbDerbyCut2', 'sbDerbyCutF', 'sbDerbyState', 'sbDerbySave1', 'sbDbMac', 'sbPark', 'sbBall', 'sbWind', 'sbWindPick', 'sbWxDate', 'sbDbPitcher', 'sbDbFmt', 'sbDbN', 'sbDbSame', 'sbDbMoney', 'sbDbExtra', 'sbDbBonus', 'sbDerbyTarget', 'sbDbStrikes', 'sbAnnBrodie', 'sbMusic', 'sbCrowd', 'sbLbTemp', 'sbLbHum', 'sbPsb', 'sbBpBatter', 'sbDbOuts', 'sbDbTimed', 'sbDbSeed', 'sbDbSet', 'sbDbDist', 'sbDbLong', 'sbPureEv', 'sbNewSw', 'sbFbf'];
let openedAt = 0;   /* DW 2026-12-09: coming back to the event (reload, closed tab) picks up with your next hitter right away */
let playing = null, dismissed = null;   /* playing = {eid, round, t0}; dismissed = round key the player closed */
function maybePlay(force) {
  if (BG || !cur || (playing && playing.practice)) return;
  if (playing && playing.ending) return;   /* DW 12-21: my last swing is in and Brodie is still talking: endTurn() closes the turn when he is done, then looks for the next one. (The saved score coming back from the database used to close the game here within a second and cut him off.) */
  if (['bp', 'psb'].includes(((cur.data || {}).config || {}).kind)) return;
  const d = cur.data, st = d.state || {}, r = st.round, macTurn = !!(st.mac && st.macStep === 'mac'), isHost = (cur.ev || {}).host === me.uid;
  const sc0 = (d.scores || {})[skOf(st)] || {}, myE = myEntries(d).find(e => (st.alive || []).includes(e) && !(sc0[e] || {}).done && !gfOut(st, e)) || me.uid;
  const slot = macTurn ? (isHost ? MACU : null) : myE, mine = macTurn ? (isHost ? MAC : null) : (d.assign || {})[myE];
  const key = cur.eid + '/' + skOf(st) + '/' + (st.macStep || '') + '/' + (st.t || '') + '/' + slot;
  const sc = ((d.scores || {})[skOf(st)] || {})[slot] || {};
  const should = st.status === 'hitting' && mine && slot && (st.alive || []).includes(slot) && !sc.done && !gfOut(st, slot);   /* comeback 12-22: a forfeited round can't be opened again */
  if ((should && slot !== MACU || ehTurn(d, st)) && !(playing && playing.key === key) && !(d.realPlayers || d.players || {})[me.uid] && !(d.kicked || {})[me.uid] && seatBack(cur.eid + '/' + skOf(st) + '/' + (st.t || ''), force)) return;
  { const eh = ehTurn(d, st); if (eh && !should) { const k2 = cur.eid + '/' + eh.k + '/eh/' + (eh.t || '') + '/' + eh.slot; if (playing && playing.key === k2) return; if (!force && dismissed === k2) return; if (rulesErr) return; startPlay(k2, (d.assign || {})[eh.slot], eh.n, eh.k, eh.slot); return; } }
  if (!should) { if (playing) finishPlay(!!(playing.slot && (sc0[playing.slot] || {}).done)); return; }   /* my turn is over (done): keep the game for the next turn */
  if (playing && playing.key === key) return;
  /* DW 2026-12-17 "flashes the batter screen then goes back to the load screen": the host's own state write fires twice (the local
     guess of the server time, then the server's real time), so the key changed and the game was loaded a second time. Same turn = keep it. */
  if (playing && !playing.practice && playing.key && key.split('/').length === playing.key.split('/').length) { const a = playing.key.split('/'), b = key.split('/');
    if (a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[4] === b[4] && Math.abs((+a[3] || 0) - (+b[3] || 0)) < 15000) { try { const f = JSON.parse(LS('sbFinal') || 'null'); if (f && f.k === playing.key) LS('sbFinal', JSON.stringify({ ...f, k: key })); } catch (e) { }   /* DW 12-20 (no final-round look in his championship): the final-round mark follows the turn's new key, or the game turned the look off a second after it started */
      if (gate && gate.key === playing.key) gate.key = key;   /* hostgate 2026-12-26 (DW): the start box follows the new key too. It took the rename for another turn and closed itself, so the host's rounds started without his click */
      playing.key = key; LS('sbLobbyRound', key); return; } }
  if (!force && dismissed === key) return;
  /* DW 2026-12-08: a player's next hitter in the same round waits for his click ("Hit with your next hitter") */
  if (!force && !macTurn && Date.now() - openedAt > 20000 && myEntries(d).some(e => e !== slot && (sc0[e] || {}).done && (st.alive || []).includes(e))) return;
  if (rulesErr) return;
  startPlay(key, mine, st.tb ? tbN(st) : cfgN(d.config), skOf(st), slot);
}
/* upcall 2026-12-17 (DW): "Announcer should say 'you are up to bat!'" for a player who looks away while waiting: Brodie says it once per turn
   when the turn starts, and a hidden tab flashes its title until it is looked at. */
/* upswing 2026-12-28 (DW: "get rid of the you are up to bat unless they are losing time and didn't swing"): in the lobby and in the game it now comes only when 20 s of the turn have gone by
   without one swing. A player who has swung and then left gets a quiet "Your turn isn't finished" button in the lobby, no voice. */
const UP_WAIT = 20e3; let upSaid = '', upFlash = 0;
function upCall(key) { try { if (SIM || upSaid === key) return; upSaid = key; window.__lbUp = (window.__lbUp | 0) + 1;
  const a = brAudio('../sounds/announcer/brodie/you_up.mp3'); brGo(a);
  if (document.hidden && !upFlash) { const t0 = document.title; let k = 0; upFlash = setInterval(() => { if (!document.hidden || ++k > 600) { clearInterval(upFlash); upFlash = 0; document.title = t0; return; } document.title = k % 2 ? '⚾ YOU ARE UP TO BAT!' : t0; }, 1000); }
  } catch (e) { } }
/* upcall2 2026-12-17 (DW): "the up to bat is when they are in the lobby asleep at the wheel": a player who joined a running event but sits on the
   main lobby (or another tab) gets a pulsing "You are up to bat" bar + Brodie's call, again every 30 s (6 times), until he goes back. */
let upLob = null, upLobN = 0, upLobAt = 0;
/* inlight 2026-12-27 (DW: cut the database downloads): sitting in the main lobby, the two checks below (up to bat, lost on the longest) asked again every 6 to 8 s about every running and
   finished event, and read the whole state of each one he plays in: up to 60 KB a minute. Whether I'm in an event is now remembered (a "no" is asked again after a minute while it runs;
   leaving an event page forgets it), and the state is read again only when something moved. */
const MYIN = {};
async function myIn(eid, e) { const x = MYIN[eid]; if (x && (x.v || x.st === 'done' || (e.status !== 'done' && Date.now() - x.at < 60e3))) return x.v;
  let v; try { v = !!(await get(ref(db, 'eventData/' + eid + '/players/' + me.uid))).val(); } catch (er) { return false; } MYIN[eid] = { v, at: Date.now(), st: e.status }; return v; }
/* upother 2026-12-28 (DW, trying a derby on his computer and phone: "It said 'you are up to bat' even though I was hitting"): the lobby left open in another tab or on another
   device only knew that his turn wasn't finished, not that he was batting it somewhere else. Every turn writes each pitch to rp/<event>/<slot>, so a page that didn't start the turn
   looks there first: a pitch in the last 45 s, or a turn opened in the last 75 s (the start box waits up to a minute), means he is hitting. The page he left the turn from still calls him at once,
   unless he has hit a pitch somewhere else since (DW later that day, "it keeps saying you are up to bat even after i hit 3 balls": both his pages had opened the turn). upLeftAt = when this page last let go of a turn, or was loaded. */
const upMine = (k, set) => { try { if (set) sessionStorage.setItem('sbTurnTab', k); else return (sessionStorage.getItem('sbTurnTab') || '').startsWith(k); } catch (e) { return false; } };
let upLeftAt = 0; const upLeft = () => { upLeftAt = evNow() + 1500; }; setTimeout(upLeft, 0);
async function upElsewhere(eid, st, slots, sk = skOf(st)) { const mineT = upMine(eid + '/' + sk + '/') ? upLeftAt : 0;
  if (evNow() - (+st.t || 0) < UP_WAIT) return true;   /* upswing: the round just started, nobody is losing time yet */
  for (const u of slots) { const r = (await get(query(ref(db, RPK(eid, u)), orderByKey(), limitToLast(2)))).val() || {};
    if (Object.entries(r).some(([k, v]) => v && String(v.k || '').startsWith(eid + '/' + sk + '/') && (+v.at || 0) > mineT && evNow() - (+v.at || 0) < (k === '~on' ? 75e3 : 45e3))) return true; }
  return false; }
async function upLobbyCheck() { try { if ((SIM && !Q.get('swfftest')) || !me || !me.uid || cur || playing || hrPrac || window.__phOn) { upLobShow(null); return; }
  const runs = Object.entries(lobbyEvents || {}).filter(([, e]) => e && e.status === 'running').slice(-40); let hit = null;
  for (const [eid, e] of runs) { if (!(await myIn(eid, e))) continue; const x = MYIN[eid], g = k => get(ref(db, 'eventData/' + eid + '/state/' + k)).then(s => s.val());
    const stt = await g('status'); if (stt === 'flow') { const w = await g('now/' + me.uid); if (!w || !w.k) continue; const q = (await get(ref(db, 'eventData/' + eid + '/scores/' + w.k + '/' + me.uid))).val() || {}; if (q.done || await upElsewhere(eid, w, [me.uid], w.k)) continue; hit = { eid, name: e.name || 'your event', k: eid + '/' + w.k + '/' + (w.t || ''), sw: q.sw | 0 }; swffNote(hit.k, q.sw | 0); break; }   /* flow: only my own small record is read */
    if (stt !== 'hitting') continue; const tk = await g('t'); if (x && x.free === tk && Date.now() - x.freeAt < 40e3) continue;   /* nothing for me to hit in this round, and it hasn't moved */
    const st = (await get(ref(db, 'eventData/' + eid + '/state'))).val() || {}; if (st.status !== 'hitting' || st.mac) continue;
    const asg = (await get(ref(db, 'eventData/' + eid + '/assign'))).val() || {}, sc = (await get(ref(db, 'eventData/' + eid + '/scores/' + skOf(st)))).val() || {};
    const mine = Object.keys(asg).filter(k => own(k) === me.uid && (st.alive || []).includes(k) && !(sc[k] || {}).done && !gfIs(st, k));
    if (mine.length && await upElsewhere(eid, st, mine)) continue;
    if (mine.length) { const sw = mine.reduce((a, k) => a + ((sc[k] || {}).sw | 0), 0); hit = { eid, name: e.name || 'your event', k: eid + '/' + skOf(st) + '/' + (st.t || ''), sw }; swffNote(hit.k, sw); break; } else if (x) { x.free = tk; x.freeAt = Date.now(); } }
  upLobShow(hit); } catch (e) { } }
function upLobShow(hit) { let bar = $('upCallBar');
  if (!hit) { if (bar) bar.remove(); upLob = null; return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'upCallBar'; const pr = $('playRow'); if (pr) pr.before(bar); else document.body.prepend(bar); }
  bar.innerHTML = '<button class="go' + (hit.sw ? '' : ' pulseGo') + '" id="upCallGo" style="width:100%;font-size:20px;padding:14px;margin-bottom:10px">⚾ ' + (hit.sw ? 'Your turn isn\'t finished in "' + esc(hit.name) + '". Go back ▶' : 'You are up to bat in "' + esc(hit.name) + '"! Go hit now ▶') + '<div style="font-size:14px;font-weight:600">You have 1 minute at most to get back, or you forfeit</div></button>';
  $('upCallGo').onclick = () => { upLobShow(null); tryJoin(hit.eid); };
  if (!upLob || upLob.k !== hit.k) { upLob = hit; upLobN = 0; upLobAt = 0; }
  if (!hit.sw && upLobN < 6 && Date.now() - upLobAt > 30000) { upLobN++; upLobAt = Date.now(); window.__lbUpLob = (window.__lbUpLob | 0) + 1; upSaid = ''; upCall('lob/' + hit.k + '/' + upLobN); } }
setInterval(upLobbyCheck, 8000);
/* startgate 2026-12-17 (DW): "each round after [the first] put up a box on the screen that says press here to start round" (computers, phones, iPads).
   The pitcher waits (the game's derby hold) and the turn clock does not run until it is pressed; after 60 s it starts by itself so a round never stalls. */
let gate = null;
const gateSecs = rk => hoLvOf(rk) > 1 ? 5 : 60;   /* ho2now: a second (third, ...) hit-off starts by itself in 5 s, not 60 */
function gateOn(key) { gateOff(); const GS = gateSecs(key.split('/')[1]); const b = document.createElement('button'); b.id = 'startGate'; b.className = 'go';
  const GN = GS >= 60 && !hoLvOf(key.split('/')[1]) && !!playing && !playing.mac && !((playing.base || {}).sw | 0);   /* hitoffstart 2026-12-30 (Joe Conlon - DNGRZ was forfeited in a semifinal hit-off): a hit-off always starts by itself, never a forfeit */   /* noshow: his first pitch of the round is still to come: a minute without a click is a forfeit */
  b.innerHTML = '▶ ' + (GS < 60 ? 'Another hit-off! Click here or press Enter to start' : 'Click here or press Enter to start your round') + '<small>' + (GN ? 'Start within' : 'Starts by itself in') + ' <b id="sgS">' + GS + '</b> s' + (GN ? ' or you forfeit' : '') + '</small>';   /* DW 12-20: Space didn't always work, so only Click and Enter are offered */ const pl0 = $('play'); (pl0 || document.body).appendChild(b);
  /* DW 12-18: "the press here to start round long before the round had loaded in": the box stays hidden (pitcher still held) until the game is up and drawing smoothly (25 s at most) */
  b.style.display = 'none'; const tL = Date.now(); let t0 = 0; window.__lbGateShownAt = 0;
  const go = () => { if (!t0) return; if (playing) playing.actK = 1; gateOff(); try { const w = gameWin(), D = w && w.__DB; if (D) D.wait = w.performance.now() + 1500; } catch (e) { } focusGame(); };
  /* DW 12-18: "needs a keystroke listed also, can't just be mouse": Enter or Space, in the lobby or inside the game; the key never reaches the game (no swing) */
  const kd = e => { if (e.key !== 'Enter' && e.key !== ' ' && e.code !== 'Space' && e.code !== 'NumpadEnter') return; e.preventDefault(); e.stopImmediatePropagation(); go(); };
  /* gatekey 2026-12-28 (DW: "Enter key not working here"): a round that loads a new game over the old one keeps the same window object, so the box thought the new game was already
     listening and Enter did nothing there. The mark sits on the page itself and goes away with it, so a newly loaded game always gets its key. */
  const hear = w => { try { if (w && w.__sgKd !== kd) { w.__sgKd = kd; w.addEventListener('keydown', kd, true); } } catch (e) { } };
  hear(window); hear(gameWin());
  const here = () => { b.__here = 1; }; for (const k of ['keydown', 'pointerdown']) window.addEventListener(k, here, true);
  b.__kd = () => { for (const k of ['keydown', 'pointerdown']) window.removeEventListener(k, here, true); for (const w of [window, gameWin()]) try { if (w) { w.removeEventListener('keydown', kd, true); w.__sgKd = null; } } catch (e) { } };
  b.addEventListener('click', go); b.addEventListener('touchend', e => { e.preventDefault(); go(); }, { passive: false });
  gate = { key, iv: setInterval(() => { try { if (!playing || !gate || playing.key !== gate.key) return gateOff();
      if (!t0) { gateHold(); const w0 = gameWin(); let rdy = false; try { rdy = !!(w0 && w0.__gameReady && w0.__gameReady()); } catch (e) { } if (!rdy && Date.now() - tL < 25000) return; t0 = Date.now(); b.style.display = ''; window.__lbGateShownAt = t0; }
      const left = GS - Math.floor((Date.now() - t0) / 1000); const sg = $('sgS'); if (sg) sg.textContent = Math.max(0, left); if (left <= 0) { if (GN && !peeking && !playing.actK && !b.__here) return nsQuit(); peek(false); return go(); }   /* hitoffstart: a key or tap anywhere, or the event page open over the game (S), means he is here: the round starts instead */
      playing.t0 = 0; playing.seen = 0; gateHold(); const w = gameWin(), D = w && w.__DB; hear(gameWin()); if (D) D.wait = Math.max(D.wait || 0, w.performance.now() + 1500); } catch (e) { } }, 100) }; window.__lbGate = (window.__lbGate | 0) + 1; }
/* noshow 2026-12-30 (DW): my own page gives up my turn: a finished score of 0 that says so (ns: 1) */
const NS_MS = () => window.__lbNsMs || 60e3, NS_ROW = { pts: 0, hr: 0, sw: 0, long: 0, hd: 0, done: true, ns: 1 };
function nsSay(eid, champ) { toast('You did not start hitting within a minute, so this round is a forfeit.'); try { brSay('lg_forfeit'); } catch (e) { }
  push(ref(db, 'eventData/' + eid + '/chat'), { u: me.uid, n: me.name, sys: 1, t: '📣 ' + me.name + ' did not start hitting within a minute and forfeits this ' + (champ ? 'hit-off.' : 'round.'), at: serverTimestamp() }).catch(() => { }); }
function nsQuit() { const p = playing; if (!p || p.ns || p.ending || p.practice || p.mac || SIM || !cur || ((p.base || {}).sw | 0) || ((p.best || {}).sw | 0)) return; p.ns = 1; gateOff(); gateHold(); peek(false); const b = p.best || {};
  postScore({ ...NS_ROW, sw: b.sw | 0, pts: b.pts | 0, hr: b.hr | 0, long: b.long | 0, hd: b.hd | 0 }); nsSay(cur.eid, /[te]/.test(String(p.round))); }
/* the game is up and nothing is held back: 60 s without a swing, a key or a tap. What Brodie says doesn't count */
setInterval(() => { const p = playing; if (!p || p.practice || p.mac || p.ns || p.isDone || p.ending || SIM || ((p.base || {}).sw | 0)) return; if (gate || !p.pbAt) { p.nsT = 0; return; }
  if ((p.best || {}).sw | 0) p.actK = 1; if (p.actK) return; try { const q = gameWin().__DB.st.list[0]; if (q.sws | 0) { p.actK = 1; return; } } catch (e) { }
  if (!p.nsT) p.nsT = Date.now(); try { if (gameTalk() || (window.__lbTalking && window.__lbTalking())) p.nsT += 1000; } catch (e) { } if (Date.now() - p.nsT >= NS_MS()) nsQuit(); }, 1000);
/* he closed the game before his first swing and sits on the event page */
let nsD = null;
setInterval(() => { try { if (playing || BG || SIM || !cur || !cur.data || !me || rulesErr || hrPrac || !dismissed || !dismissed.startsWith(cur.eid + '/')) { nsD = null; return; } const d = cur.data, st = d.state || {}; if (st.status !== 'hitting' || st.mac || st.tb) { nsD = null; return; }
  const sc = (d.scores || {})[skOf(st)] || {}, u = myEntries(d).find(e => (st.alive || []).includes(e) && (d.assign || {})[e] && !(sc[e] || {}).done && !gfIs(st, e)); if (!u || ((sc[u] || {}).sw | 0) || String(dismissed).split('/')[1] !== String(skOf(st))) { nsD = null; return; }
  if (!nsD || nsD.k !== dismissed) { nsD = { k: dismissed, at: Date.now() }; return; } if (nsD.sent || Date.now() - nsD.at < NS_MS()) return; nsD.sent = 1; const eid = cur.eid;
  set(ref(db, 'eventData/' + eid + '/scores/' + skOf(st) + '/' + u), { ...NS_ROW, name: me.name }).then(() => nsSay(eid), () => { }); } catch (e) { } }, 1000);
/* DW 12-18: one round pitched with no start box: a game kept open from the last turn started pitching before the first 250 ms hold. Hold it at once. */
const heldOver = w => { try { const s = w && w.__DB && w.__DB.st; return !s || !!s.over; } catch (e) { return false; } };
function gateHold() { try { const w = $('game').contentWindow, D = w && w.__DB; if (w) w.__lbHold = true; if (D) D.wait = Math.max(D.wait || 0, w.performance.now() + 1500); } catch (e) { } }
function gateOff() { try { const w = $('game').contentWindow; if (w) w.__lbHold = false; } catch (e) { } if (gate) { clearInterval(gate.iv); gate = null; } const b = $('startGate'); if (b) { if (b.__kd) b.__kd(); b.remove(); } }
function startPlay(key, hitter, pitches, round, slot) {
  step('ev'); const inBP = bpOpen(); bpClose();   /* waitbp: his turn is up: batting practice is over at once, before his game opens */
  /* DW 12-19 (DW2, Sandy Springs): he was watching another hitter when his own hit-off started; the watch box covers the whole screen, so his
     game started behind it, never got a swing and the clock ran out at 0. A turn starting now closes the watch box and calls him up to bat. */
  let wasWatching = false; try { const wm = $('hwWatch'); if (RW || (wm && wm.style.display !== 'none')) { wasWatching = true; rpUnwatch(); } } catch (e) { } if (inBP) wasWatching = true;
  if (!playing && !LS('sbLobbyKeep')) { const keep = {}; GAMEKEYS.forEach(k => keep[k] = LS(k)); LS('sbLobbyKeep', JSON.stringify(keep)); }
  /* a reload or closed tab mid-round: keep what the board already has and hit only the pitches that are left */
  let st0 = cur.data.state || {}; { const em = /e(\d+)_(\d+)$/.exec(String(round)); if (em) st0 = { ...st0, tb: { level: +em[2], big: ((st0.eh || {})[em[1]] || {}).big || null, mids: [+em[1]] } }; }   /* earlyhit: an early hit-off plays like a hit-off */
  const isMac = !!(st0.mac && !st0.macStep), onAir = !!(st0.mac && st0.macStep);   /* isMac: the computer hits as Macenko in this game */
  const was = (((cur.data.scores || {})[round] || {})[slot]) || null; let base = !isMac && was && (was.sw | 0) > 0 ? { pts: was.pts | 0, hr: was.hr | 0, sw: was.sw | 0, long: was.long | 0, hd: was.hd | 0, mb: was.mb | 0, ...(was.ct ? { ct: was.ct | 0 } : {}), ...(was.far ? { far: was.far | 0 } : {}), ...(was.tl != null ? { tl: was.tl | 0 } : {}), ...(was.hl ? { hl: String(was.hl) } : {}) } : null;
  /* formats 2026-12-20: 10 Outs / Timed turns (never hit-offs or Macenko): the game ends the turn itself; a rejoined turn gets only the outs or time that are left */
  const xtra = !!(((cur.data.config || {}).setup) || {}).extra, tg = isMac || SIM ? null : tgPrev(key, hitter), usedTk = tg ? Math.min(2, tg.tk) : 0;
  if (tg && tg.tot.sw > 0 && tg.tot.sw >= ((base && base.sw) | 0)) { const l = hlOf(base).slice(0, tg.tot.hr); if (tg.ft && l.length < tg.tot.hr) l.push(tg.ft);
    if (tg.tot.sw > ((base && base.sw) | 0)) { base = { ...tg.tot, ...(base && base.tl != null ? { tl: base.tl } : {}), ...(l.length ? { hl: l.join(',') } : {}) };
      base.pts = Math.max(base.pts, (was && was.pts) | 0); base.hr = Math.max(base.hr, (was && was.hr) | 0);   /* the board never goes down (its rules refuse a lower count) */
      const T0 = st0.tb || onAir ? null : turnOf(((cur.data || {}).config || {}).setup);
      if (T0 && T0.o ? base.sw - base.hr >= T0.o : tg.over) {   /* the pitch in the air was his last one: the turn is over, nothing left to hit */
        const row = fitRow({ ...base, done: true }); if (!row.mb) delete row.mb; if (!row.ct) delete row.ct; dismissed = key;
        set(ref(db, 'eventData/' + cur.eid + '/scores/' + round + '/' + slot), { ...row, name: me.name }).then(() => { LS('sbTurnG', null); LS('sbTurnB', null); }).catch(() => { dismissed = null; });
        toast('Your last pitch counted before the page closed. Your round is finished.'); return; } } }
  const tc = isMac || SIM || st0.tb || onAir ? null : tgClock(key, hitter);   /* clockhold: the exact clock he left with (same device); the board only knows it in tens */
  if (tc != null && tc <= 0 && base && (turnOf(((cur.data || {}).config || {}).setup) || {}).t) { const row = fitRow({ ...base, tl: 0, done: true }); if (!row.mb) delete row.mb; if (!row.ct) delete row.ct; dismissed = key;
    set(ref(db, 'eventData/' + cur.eid + '/scores/' + round + '/' + slot), { ...row, name: me.name }).then(() => { LS('sbTurnG', null); LS('sbTurnB', null); LS('sbTurnL', null); }).catch(() => { dismissed = null; });
    toast('Your clock ran out before the page closed. Your round is finished.'); return; }
  const TR = (() => { const T = st0.tb || isMac || onAir ? null : turnOf(((cur.data || {}).config || {}).setup); if (!T) return null;
    return T.o ? { outs: Math.max(1, T.o - (base ? Math.max(0, (base.sw | 0) - (base.hr | 0)) : 0)) } : { timed: base && tc != null ? Math.max(1, Math.ceil(Math.min(tc, base.tl != null ? base.tl : T.t))) : Math.max(5, base && base.tl != null ? base.tl : T.t) }; })();
  const turnLS = () => { LS('sbDbOuts', TR && TR.outs ? String(TR.outs) : null); LS('sbDbTimed', TR && TR.timed ? String(TR.timed) : null); };
  const left = TR ? 999 : Math.max(1, pitches - (base ? base.sw : 0));
  if (!isMac) upMine(key, 1);
  playing = { key, began: Date.now(), round, pitches, left, base, hitter, slot, mac: isMac, last: '', maxSw: 0, best: null, extra: !!(((cur.data.config || {}).setup) || {}).extra, outs: !!(TR && TR.outs), tb: !!st0.tb };
  dcHold(); LS('sbTurnG', null); LS('sbTurnC', tg && (tg.tk || tg.wu) ? JSON.stringify({ k: key, tk: tg.tk, wu: tg.wu }) : null);
  LS('sbTurnB', isMac || SIM ? null : JSON.stringify({ k: key, b: base, n: left, ...(TR ? { l: 1 } : {}), ...(xtra ? { x: 1 } : {}) }));
  /* DW 2026-12-17: warm-ups only in a player's first round, or when his hitter changed from his previous round (hit-offs never) */
  { const k = 'sbWuPrev_' + cur.eid + '_' + slot; let pv = null; try { pv = JSON.parse(LS(k) || 'null'); } catch (e) { } playing.noWU = playing.tb || !!base || !!(pv && pv.h === hitter && String(pv.r) !== String(round)); if (!isMac) LS(k, JSON.stringify({ h: hitter, r: round })); }
  if (!isMac && !window.__lbMob && (document.hidden || wasWatching)) playing.upW = true;   /* upswing: called 20 s in, only if he hasn't swung (the timer below) */
  if (!window.__lbMob) sideNow();   /* sidelive */
  const gateIt = !SIM && !isMac && !onAir && ((st0.round | 0) >= 1 || !!st0.tb);   /* startgate: every round after the first, hit-offs too */
  const turn = playing; if (gateIt && !window.__lbMob) setTimeout(() => { if (playing === turn && !(gate && gate.key === turn.key)) gateOn(turn.key); }, 0);
  const gateNow = () => { if (gateIt && !window.__lbMob) { if (!(gate && gate.key === key)) gateOn(key); gateHold(); } };   /* DW 12-17: not for players already looking at the game screen */
  if (!SIM && tipEv !== cur.eid) { tipEv = cur.eid; setTimeout(tipOn, 0); }
  LS('sbLobbyRound', key);
  /* finalround 2026-12-20 (DW): the final round (last round of the plan, or the bracket's championship game, hit-offs included) gets the gold look, Brodie's welcome and the bunting (js/final-round.js) */
  LS('sbFinal', !isMac && !onAir && isFinalSt(st0, slot) ? JSON.stringify({ k: key, e: cur.eid + '/' + slot, ...(st0.cp ? { m: 1 } : {}) }) : null);   /* m: a bracket's championship matchup (kids and dog on the Champions hill, js/hill-kids.js) */
  /* DW 2026-12-10: the game is still open from my last turn: start this turn in it, no reload */
  const bigTb = !!(st0.tb && st0.tb.big);
  /* DW 12-19 (DW2's hit-off at Sandy Springs saved 0 pitches, done, 1.5 s after it started): he was the last of his game to finish, so the hit-off
     began while his game was still wrapping up his round. The new turn went into that game, its round-end step then ran on the new turn and ended it
     at 0. A kept-open game is reused only once its last turn is really over; otherwise a fresh game loads. */
  const hw0 = held && held.eid === cur.eid && !SIM && !isMac && !onAir && !base && !tg && !bigTb && held.ws === windPart(st0.round) ? gameWin() : null, hw = hw0 && heldOver(hw0) ? hw0 : null;
  if (hw) { heldDrop(); preDrop();
    LS('sbDerbyTarget', null); applySetup((cur.data.config || {}).setup, round); turnLS(); pitchSet(round, slot, pitches, 0);
    rpSendStart(slot, key, hw);
    try { hw.__wuOff = !!playing.noWU; } catch (e) { }   /* a held game: warm-ups again after a hit-off */
    let ok = false; try { ok = hw.__dbTurn({ names: [hitter], n: left }); } catch (e) { } if (ok) { turnSnap('../index.html?home=0&mp=1&dbn=' + left + '&evname=' + encodeURIComponent((cur.ev || {}).name || '')); gateNow(); }
    if (ok) { show('mRes', false); show('play'); stayOn(); stayMode(); tvBroadcast(cur.eid); $('sideTitle').textContent = st0.tb ? 'Hit-off: ' + tbTxt(st0) : roundName(st0.plan || [], st0.round);
      $('sideMe').innerHTML = 'You are hitting as <b style="color:var(--gold)">' + pl(hitter) + '</b>'; preHold(false); setTimeout(() => preHold(false), 300); focusGame(); return; } }
  heldDrop();
  pitchSet(round, slot, pitches, 0);   /* the preloaded game is only good if it loaded this turn's pitches */
  const usePre = !!(pre && pre.ps === LS('sbDbSet') && !SIM && !isMac && !onAir && !base && !tg && !bigTb && pre.eid === cur.eid && pre.sig === preSig(hitter, left, st0.round)); preDrop();
  if (usePre) { turnLS(); turnSnap(); rpSendStart(slot, key, null); show('mRes', false); show('play'); stayOn(); stayMode(); if (!SIM || isChampGame(st0, slot) || Q.get('simtv')) tvBroadcast(cur.eid); $('sideTitle').textContent = st0.tb ? 'Hit-off: ' + tbTxt(st0) : roundName(st0.plan || [], st0.round);
    $('sideMe').innerHTML = 'You are hitting as <b style="color:var(--gold)">' + pl(hitter) + '</b>'; gateNow(); preHold(false); setTimeout(() => preHold(false), 300); focusGame(); return; }
  LS('sbGameType', 'derby'); LS('sbDerbyPlayers', JSON.stringify(isMac ? [hitter, MAC] : [hitter])); LS('sbDerbyCut2', '0'); LS('sbDerbyCutF', '0'); LS('sbDbMac', null);
  LS('sbDerbyState', null); LS('sbDerbySave1', null);
  /* Brodie's "takes the lead" call: Macenko (hitting second) has the champ's score to beat */
  { const cs = slot === MACU && st0.champU ? (((cur.data.scores || {})[round] || {})[st0.champU] || null) : null; LS('sbDerbyTarget', cs && cs.done ? String(cs.pts != null ? cs.pts : (cs.hr | 0)) : null); }
  applySetup((cur.data.config || {}).setup, round); turnLS(); pitchSet(round, slot, pitches, (base ? base.sw : 0) + usedTk); if (bigTb) LS('sbDbMoney', '1');   /* bigde: the 5-pitch hit-off has a moneyball */
  show('mRes', false); show('play'); stayOn(); stayMode(); if (onAir || !SIM || isChampGame(st0, slot) || Q.get('simtv')) tvBroadcast(cur.eid);   /* DW 2026-12-10: anyone who is done can watch anyone still hitting */ $('sideTitle').textContent = st0.tb ? 'Hit-off: ' + tbTxt(st0) + (st0.tb.top ? '' : st0.mac ? (st0.tb.level >= TB_MAX ? ' (then the longest home run)' : '') : tbLast(st0.cp, st0.tb.level, st0.tb.big) ? ' (then the farthest hit)' : '') : roundName(st0.plan || [], st0.round);
  $('sideMe').innerHTML = 'You are hitting as <b style="color:var(--gold)">' + pl(hitter) + '</b>';
  rpSendStart(slot, key, 'skip');
  if (SIM) { $('game').srcdoc = '<body style="background:#123;color:#fff;font:20px sans-serif;display:flex;align-items:center;justify-content:center">Test round (sim) for ' + esc(dn(hitter)) + '</body>'; simRound(); }
  else if (window.__lbMob) phoneGo({ eid: cur.eid, key, round, slot, hitter, left, pitches, base, mac: isMac, extra: playing.extra, tb: playing.tb, noWU: playing.noWU, rpls: RS.path ? RS.ls : null, swl: swOn(playing) ? 1 : 0, outs: playing.outs ? 1 : 0, gate: gateIt ? 1 : 0, gateS: gateSecs(round), name: slot === MACU ? MAC : me.name, opp: isMac || onAir ? null : oppFor(st0, slot, round), intro: introTxt(slot, hitter), adv: advTxt(/^\d+$/.test(String(round)) ? +round : undefined), ...((cur.data.state || {}).flow && (cur.ev || {}).host === me.uid ? { fh: { auto: AUTO_MS, o: outsRd(0) ? 1 : 0, r: roundMaxOf({}), h: [1, 2].map(level => roundMaxOf({ tb: { level } })), big: roundMaxOf({ tb: { level: 1, big: 1 } }) } } : {}) }, left, (cur && cur.ev && cur.ev.name) || '');   /* phones: the game takes the whole tab (lobby/phoneturn.js posts the score) */
  else { try { const ow = $('game').contentWindow; if (ow) ow.__lbStaleTurn = 1; } catch (e) { }   /* DW 12-18 (jodi850 "advanced without hitting"): until the new game loads, the old window still shows last turn's finished count; never post it as this turn */
    gameSwap(); $('game').src = turnSnap('../index.html?home=0&mp=1&dbn=' + left + '&evname=' + encodeURIComponent((cur && cur.ev && cur.ev.name) || '') + '&v=' + Date.now().toString(36)); }   /* DW 2026-12-11: the game's top-left title shows the event name */
}
/* opplive 2026-12-28 (Dboothe22; DW): who he hits against, for the one-line score on phones (phoneturn.js, js/phone-ui.js). A bracket game, or the last two of any other event; nobody else = null.
   T = how a turn lasts (10 Outs / Timed), ft = events scored in feet */
function oppFor(st, slot, round) { try { const d = cur.data, em = /e(\d+)_\d+$/.exec(String(round)); let o = null;
    if (st.cp && !st.mac) { const cp = st.cp, ids = em ? [+em[1]] : st.tb && st.tb.mids ? st.tb.mids : ((cp.waves || [])[st.round] || []), m = ids.map(i => cp.m[i]).find(x => x && !x.bye && (x.A === slot || x.B === slot)); o = m && (m.A === slot ? m.B : m.A); }
    else if (!st.mac && (st.alive || []).length === 2) o = st.alive.find(u => u !== slot);
    if (!o || String(o).startsWith('~')) return null;
    return { u: o, n: ((d.players || {})[own(o)] || {}).name || '?', T: st.tb ? null : turnOf((d.config || {}).setup), ft: isLongEv(d) ? 'far' : isDistEv(d) ? 'hd' : null }; } catch (e) { return null; } }
/* read the derby's own saved state and post it */
setInterval(() => {
  if (!playing || SIM || playing.practice) return;
  /* DW 2026-12-09: the game's own derby end card and "The Home Run Derby Champion is ..." call never show in the lobby (his part of the event isn't the whole derby) */
  try { const w = $('game').contentWindow, gd = w && w.document;
    if (gd && gd.head && !gd.getElementById('lbNoChamp')) { const st = gd.createElement('style'); st.id = 'lbNoChamp'; st.textContent = '#teamPick.home:has(.dbChamp){display:none!important}'; gd.head.appendChild(st); }
    const ss = w && w.speechSynthesis; if (ss && ss.speak !== ss.__lbFn) { const sp = ss.speak.bind(ss); ss.__lbFn = u => { if (/Home Run Derby Champion|wins the team Home Run Derby/i.test(String((u && u.text) || ''))) return; return sp(u); }; ss.speak = ss.__lbFn; } } catch (e) { }   /* stays the outermost wrapper, so Brodie's clip for it never plays either */
  /* DW 2026-12-09 22:03: scores update the moment the ball lands (bonus included): read the game's live derby state, not its save */
  /* lastball 2026-12-30 (David): a pitch thrown before the clock ran out counts. The turn waits until that ball is down and counted (its feet come 0.3 s later), 30 s at most */
  let tUp = !!playing.t0 && turnLeft() <= 0; try { const w = $('game').contentWindow; if (w && !w.__lbStaleTurn) { if (w.__pitchLive && w.__pitchLive()) playing.airAt = Date.now(); w.__lbTimeUp = tUp || !!playing.ns; } } catch (e) { }
  if (!tUp) playing.upAt = 0; else { playing.upAt = playing.upAt || Date.now(); if (playing.airAt && Date.now() - playing.airAt < 1200 && Date.now() - playing.upAt < 30e3) tUp = false; }
  if (tUp && playing.best && !playing.mac) { postScore({ ...playing.best, done: true }); peek(false); return; }
  try { const w = $('game').contentWindow; if (w && w.__wuLive && w.__wuLive()) return; } catch (e) { }   /* DW 2026-12-13: a warm-up ball is live; its home run sits in the hitter's count until the next pitch */
  try { if ($('game').contentWindow.__lbStaleTurn) return; } catch (e) { }
  let s = null; try { const D = $('game').contentWindow.__DB; if (D && D.on && D.st && D.st.list && D.st.list[0]) s = D.st; } catch (e) { }
  if (!s || !s.list || !s.list[0]) return;
  const p = s.list.find(q => q.name === playing.hitter) || s.list[0]; if (p.name && p.name !== playing.hitter) return;
  /* DW 12-20 (WW, Cookaustin22's Derby: "took his score from the round instead of sending him to a hitoff"): the old game, still wrapping up his round,
     saved its finished round after the lobby cleared it, and the new hit-off game loaded that save (12 swings, done) and posted it as the hit-off.
     A turn's first look at the game must be a fresh, unfinished turn; a finished one from before is thrown away and the game loads again clean. */
  if (!playing.fresh) { const b0 = (playing.base && playing.base.sw) | 0;
    if (!s.over && (p.sw | 0) <= b0) playing.fresh = true;
    else { if (!playing.reAt || Date.now() - playing.reAt > 10000) { playing.reAt = Date.now(); playing.reN = (playing.reN | 0) + 1; LS('sbDerbyState', null); LS('sbDerbySave1', null);
        try { const f = $('game'); f.contentWindow.__lbStaleTurn = 1; f.src = String(f.src).replace(/&v=[^&]*/, '') + '&v=' + Date.now().toString(36); } catch (e) { } }
      return; } }
  if (s.over && !(p.sw | 0) && !playing.mac && turnLeft() > 0) return;   /* DW 12-19 (DW2): a turn never ends at 0 pitches before its clock runs out (a done row can't be changed later) */
  /* firstpitch 2026-12-29 (Big uncle): the turn clock starts with his first pitch, not while the game is still loading (45 s at most, so a stuck game never stalls a round) */
  if (!playing.t0) { if (!playing.seen) { playing.seen = Date.now(); tipSoon(); } let pa; try { pa = $('game').contentWindow.__pitchAt; } catch (e) { }
    if (pa === undefined || pa > playing.began || Date.now() - playing.seen > 45000) playing.t0 = Date.now(); }
  const mq = playing.mac ? s.list.find(q => q.name === MAC) : null;
  let row = { pts: p.pts != null ? p.pts | 0 : p.hr | 0, hr: p.hr | 0, sw: p.sw | 0, long: p.long | 0, hd: Math.round(p.hd || 0), done: !!s.over || !!playing.closeEnd || (!playing.extra && (p.sw | 0) >= playing.left) };
  if (/[te]/.test(String(playing.round)) || curSu().lball) row.far = Math.max(p.far | 0, p.long | 0);   /* farhit: hit-offs keep the farthest fair ball, homer or not */
  if (p.mb) row.mb = p.mb | 0; if (p.ct) row.ct = p.ct | 0; if (phOf($('game').contentWindow)) row.ph = 1;
  { let tl = p.tEnd ? (p.tEnd - Date.now()) / 1000 : null; try { const w = $('game').contentWindow; const l = w.__tmTl && w.__tmTl(); if (l != null) tl = l; } catch (e) { } if (tl != null) row.tl = Math.max(0, Math.ceil(tl / 10) * 10); }   /* formats 2026-12-20: Timed clock left, for a rejoin; clockhold 2026-12-29: also before his next pitch */
  if (playing.mac) { row.done = !!s.over || (!playing.extra && (p.sw | 0) >= playing.left && !!mq && (mq.sw | 0) >= playing.left); if (mq) row.mac = { pts: mq.pts != null ? mq.pts | 0 : mq.hr | 0, hr: mq.hr | 0, sw: mq.sw | 0, long: mq.long | 0, hd: Math.round(mq.hd || 0), mb: mq.mb | 0, ...(mq.ct ? { ct: mq.ct | 0 } : {}) }; }
  if (row.sw < playing.maxSw && playing.best && !playing.mac) row = { ...playing.best, done: true };   /* the game started over by itself: the round is finished */
  else if (row.sw >= playing.maxSw) { if (row.sw > playing.maxSw || !playing.swAt) playing.swAt = Date.now(); playing.maxSw = row.sw; playing.best = row; }
  { const act = (p.sw | 0) + (p.tkAll | 0); if (act > (playing.actN | 0)) { playing.actN = act; playing.swAt = Date.now(); } }   /* DW 12-20: a take is activity too (no 'swing or forfeit' while he takes pitches) */
  playing.isDone = !!row.done;
  /* DW 12-17: Longest HR leaders show the wind at the moment of the hitter's longest home run */
  if (row.long > ((playing.lw && playing.lw.ft) || 0)) { try { const w = $('game').contentWindow, W = w.FIELD3D && w.FIELD3D.wind; if (W) { const m = Math.round(W.mph || 0); playing.lw = { ft: row.long, w: m < 3 ? 'no wind' : m + ' mph ' + (w.windWords ? w.windWords(W.dir || 0) : '') }; } } catch (e) { } }
  if (playing.lw && row.long > 0 && playing.lw.ft === row.long) row = { ...row, lw: playing.lw.w };
  if (!row.done && tUp) { row = { ...row, done: true }; peek(false); }   /* DW 2026-12-14: 5 minutes a turn, then he keeps whatever he has */
  postScore(row);
}, 500);   /* DW 2026-12-11 (launch scaling): 0.5 s, was 0.15 s */
/* DW 2026-12-09 22:03: the championship plays by itself at the end and everyone else can watch it */
function champGame(st) { if (!st || !st.cp || st.mac || st.status !== 'hitting') return null; const cp = st.cp, ids = st.tb && st.tb.mids ? st.tb.mids : ((cp.waves || [])[st.round] || []);
  return ids.map(id => cp.m[id]).find(m => m && (cp.kind ? m.ch : m.br === 'E' && m.rd === CP.cpLastRd(cp, 'E')) && m.A && m.B && !m.bye && cp.kind !== 'mvy') || null; }
let chW = null;   /* the hitter I am watching: {u} */
/* DW 2026-12-10: once you are done you can watch anyone still hitting; when the one you watch finishes, you go back to the bracket/results */
function liveGroups(d, st) {   /* [{title, us:[entry...], m}] of the hitters in this round */
  if (st.cp && !st.mac) { const cp = st.cp, ids = st.tb && st.tb.mids ? st.tb.mids : ((cp.waves || [])[st.round] || []), ch = champGame(st);
    return ids.map(id => cp.m[id]).filter(m => m && m.A && m.B && !m.bye && m.A !== CP.BYE && m.B !== CP.BYE).map(m => ({ m, us: [m.A, m.B], title: (ch && ch.id === m.id ? '🏆 ' : '') + 'Game ' + m.g + ' · ' + CP.cpGameName(cp, m) })); }
  if (st.mac) return [];
  return [{ us: (st.alive || []).slice(), title: roundName(st.plan || [], st.round) }];
}
function oneLine(d, st, u) { const sc = (d.scores || {})[skOf(st)] || {}, T = st.tb || st.mac ? null : turnOf((d.config || {}).setup), N = st.tb ? tbN(st) : ((d.config || {}).pitches || 12), x = sc[u] || {};
  return ((d.players || {})[own(u)] || {}).name + ' (' + (hn((d.assign || {})[u]) || '') + ') ' + (isFtEv(d) ? ftTxt(ftOf(x, d)) : PTS(x) + ' pts') + (x.done ? ', done' : ' · ' + progTxt(T, x, N)); }
function champLine(d, st, m) { return oneLine(d, st, m.A) + '  vs  ' + oneLine(d, st, m.B); }
function drawChampWatch() { }   /* watching removed 2026-12-13 */
/* finalround 2026-12-20 (DW idea 7): when the champion is crowned, a short burst of fireworks over center field. Shown on the lobby (nobody is
   batting by then), on the event's own field picture, about 8 s; a click closes it. The fireworks run only while it shows. */
function champFireworks(d, st) { if (window.__phOn || $('frFw') || hrPrac) return;   /* the event is over, so nobody is batting: show it even over the game screen */
  let nm = '', hit = ''; try { const pl = finalPlaces(d, st), e = Object.keys(pl).find(k => pl[k] === 1); if (e) { nm = ((d.players || {})[own(e)] || {}).name || ''; hit = hn((d.assign || {})[e]) || ''; } } catch (e) { }
  const pk = (((d.config || {}).setup) || {}).park, bg = pk && FIELD_PICS.has(pk) ? "url('" + fPic(pk) + "')" : 'linear-gradient(#0b1630,#1d3a2a)';
  const box = document.createElement('div'); box.id = 'frFw'; box.title = 'Click to close';
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);cursor:pointer';
  box.innerHTML = '<div style="position:relative;width:min(860px,94vw);aspect-ratio:16/9;border:3px solid #f2c230;border-radius:12px;overflow:hidden;box-shadow:0 0 40px rgba(242,194,48,.45);background:' + bg + ' center/cover">'
    + '<div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,20,.55),rgba(0,0,20,.1) 55%,rgba(0,0,0,.55))"></div><canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas>'
    + '<div style="position:absolute;left:0;right:0;bottom:6%;text-align:center;font:800 clamp(22px,4.2vw,40px)/1.1 Oswald,\'Barlow Condensed\',system-ui,sans-serif;letter-spacing:.05em;color:#ffd23f;text-shadow:0 2px 10px #000">🏆 CHAMPION 🏆<div style="font-size:.72em;color:#fff;margin-top:6px">' + esc(nm) + (hit ? ' <span style="color:#ffd23f">· ' + esc(hit) + '</span>' : '') + '</div></div></div>';
  document.body.appendChild(box); const cvs = box.querySelector('canvas'), g = cvs.getContext('2d'); let W = 0, H = 0, P = [], R = [], t0 = performance.now(), nextAt = 0, raf = 0, ac = null;
  const size = () => { const r = cvs.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = cvs.width = Math.round(r.width * k); H = cvs.height = Math.round(r.height * k); }; size();
  const COL = ['#ffd23f', '#ff4d5a', '#ffffff', '#5aa9ff', '#ffe9a0', '#ff8a3d'];
  const pop = (big) => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const n = Math.floor(ac.sampleRate * 0.5), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, big ? 5 : 8); const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = big ? 900 : 1600; const gn = ac.createGain(); gn.gain.value = 0.3; s.connect(f).connect(gn).connect(ac.destination); s.start(); } catch (e) { } };
  const rocket = () => R.push({ x: W * (0.32 + Math.random() * 0.36), y: H, vy: -H * (0.95 + Math.random() * 0.25), ty: H * (0.05 + Math.random() * 0.15), c: COL[Math.floor(Math.random() * COL.length)] });
  const burst = (x, y, c) => { const n = 70 + Math.floor(Math.random() * 40), sp = H * (0.28 + Math.random() * 0.12); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = sp * (0.35 + Math.random() * 0.65); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: Math.random() < 0.2 ? '#fff' : c, life: 1.3 + Math.random() * 0.6, age: 0 }); } pop(n > 95); };
  let last = performance.now();
  const step = now => { const dt = Math.min(0.05, (now - last) / 1000), el = now - t0; last = now; if (!box.isConnected) return;
    const k = dt * 60;   /* DW 2026-12-22: slow down by time, not per frame: on a 120-240 Hz screen the rockets stopped halfway up and never burst (WW) */
    if (el < 6000 && now >= nextAt) { rocket(); if (Math.random() < 0.35) rocket(); nextAt = now + 380 + Math.random() * 420; }
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    R = R.filter(r => { r.y += r.vy * dt; r.vy *= Math.pow(0.985, k); g.fillStyle = '#ffe9b0'; g.fillRect(r.x - 2, r.y - 6, 3, 10); if (r.y <= r.ty || r.vy > -H * 0.12) { burst(r.x, r.y, r.c); return false; } return true; });
    P = P.filter(p => { p.age += dt; if (p.age > p.life) return false; const q = Math.pow(0.975, k); p.vx *= q; p.vy = p.vy * q + H * 0.22 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.max(0, 1 - p.age / p.life); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, Math.max(1.6, H * 0.0055), 0, 7); g.fill(); return true; }); g.globalAlpha = 1;
    if (el > 8500 && !P.length && !R.length) { close(); return; } raf = requestAnimationFrame(step); };
  const close = () => { cancelAnimationFrame(raf); box.remove(); try { if (ac) ac.close(); } catch (e) { } };
  box.addEventListener('click', close); raf = requestAnimationFrame(step); }
function isFinalSt(st, slot) { try { if (!st || st.mac) return false; if (st.cp) return isChampGame(st, slot); const n = (st.plan || []).length; return n >= 2 && (st.round | 0) >= n - 1; } catch (e) { return false; } }
function isChampGame(st, slot) { const m = champGame(st); return !!(m && (m.A === slot || m.B === slot)); }
/* the live points of the hitter I face right now (compass head to head, or Macenko facing the champ) */
function myMatch(d, st, ME) { if (!st.cp || st.mac) return null; const cp = st.cp, ids = st.tb && st.tb.mids ? st.tb.mids : ((cp.waves || [])[st.round] || []);
  return ids.map(id => cp.m[id]).find(x => x && (x.A === ME || x.B === ME)) || null; }
function oppScore() {
  if (!playing || !cur) return null; const d = cur.data || {}, st = d.state || {}, sc = (d.scores || {})[skOf(st)] || {};
  if (playing.slot === MACU && st.champU) { const c = sc[st.champU]; return c ? { pts: PTS(c) } : null; }
  const m = myMatch(d, st, playing.slot); if (!m) return null; const o = m.A === playing.slot ? m.B : m.A; if (!o || String(o).startsWith('~')) return null;
  return { pts: PTS(sc[o] || {}) };
}
let rulesErr = false;
/* DW 2026-12-22: a 531 ft homer was saved as 520. 800 is only a sanity limit; it must match the database rules (scores + daily) or the score is refused. */
const fitRow = r => { r.hr = Math.min(r.hr | 0, r.sw | 0); r.pts = Math.min(r.pts | 0, (r.sw | 0) * 10); r.long = r.hr ? Math.min(r.long | 0, 800) : 0; r.hd = Math.min(r.hd | 0, r.hr * 800); if (r.mb != null) r.mb = Math.min(r.mb | 0, r.hr); if (r.ct != null) r.ct = Math.min(r.ct | 0, r.hr); if (r.far != null) r.far = Math.min(r.far | 0, 800); return r; };   /* DW 2026-12-13: a warm-up home run (hr 1 with sw 0) made Firebase refuse the score and kick the hitter */
/* swinglog 2026-12-21 (DW): the nightly 9 PM Official keeps every swing (button, ms off, inside/middle/outside, result). The game holds them in memory;
   they go up once, as scores/<round>/<slot>/sl, with the finished row. sbSwL keeps this turn's swings on the device so a reload mid-turn loses nothing. */
const swOn = p => !!(p && !p.practice && !p.mac && !SIM && cur && cur.ev && cur.ev.official && !cur.ev.hourly);
function swList(p) { if (!swOn(p)) return ''; const k = cur.eid + '/' + p.round + '/' + p.slot; let now = '';
  p.swId = p.swId || Math.random();   /* never read this turn's own list back as the earlier part */
  let more = false;   /* the page reloaded mid-turn and the game picked its turn back up: more swings counted than listed */
  if (p.fresh) try { const w = $('game').contentWindow; now = (w && w.__swStr && w.__swStr()) || ''; more = (w.__DB.st.list[0].sw | 0) > (now ? now.split(';').length : 0); } catch (e) { }
  if (!p.swPre && ((p.base && (p.base.sw | 0)) || more)) { p.swPre = ''; try { const o = JSON.parse(LS('sbSwL') || 'null'); if (o && o.k === k && o.id !== p.swId) p.swPre = p.base && (p.base.sw | 0) ? String(o.s || '').split(';').slice(0, p.base.sw).join(';') : o.s || ''; } catch (e) { } }
  const s = [p.swPre, now].filter(Boolean).join(';'); if (now && s !== p.swLast) { p.swLast = s; LS('sbSwL', JSON.stringify({ k, s, id: p.swId })); }
  return s; }
/* DW 2026-12-22: each home run's distance, for ties. The game counts the homer first and adds its feet 0.3 s later, so feet are matched when they arrive
   (before, one homer was saved as 0 and the next as two added together: 987). n = homers with feet matched. Same code in phoneturn.js. */
const hlAdd = (H, row) => { const hr = row.hr | 0, hd = row.hd | 0, k = hr - H.n, d = hd - H.hd;
  if (k > 0 && d > 0) { for (let i = 0; i < k; i++) H.l.push(Math.round(d / k)); H.n = hr; H.hd = hd; }
  if (H.l.length) row.hl = H.l.slice().sort((x, y) => y - x).slice(0, 40).join(','); };
function postScore(row) {
  if (playing.ending && playing.last) return;   /* the finished row is saved and locked: nothing more to post while Brodie finishes */
  row = fitRow({ ...row }); if (row.mac) row.mac = fitRow({ ...row.mac });
  const B = playing.base; if (B && !SIM) { const lw = (row.long || 0) >= (B.long || 0) ? row.lw : B.lw; const tl = row.tl, ph = row.ph, far = row.far, mb = (B.mb | 0) + (row.mb | 0), ct = (B.ct | 0) + (row.ct | 0); row = { pts: B.pts + row.pts, hr: B.hr + row.hr, sw: B.sw + row.sw, long: Math.max(B.long, row.long), hd: B.hd + row.hd, done: row.done }; if (mb) row.mb = mb; if (ct) row.ct = ct; if (ph) row.ph = ph; if (lw) row.lw = lw; if (tl != null) row.tl = tl; if (far != null) row.far = Math.max(B.far | 0, far); }
  hlAdd(playing.hlP || (playing.hlP = { n: B ? B.hr | 0 : 0, hd: B ? B.hd | 0 : 0, l: B ? hlOf(B).slice(0, B.hr | 0) : [] }), row);
  try { const sl = swList(playing); if (sl && row.done) row.sl = sl; } catch (e) { }
  const j = JSON.stringify(row); if (j === playing.last) return; playing.last = j;
  if (!cur || !cur.data) return; if (row.done && !SIM) endTurn(playing);   /* before the save: the database calls back at once */
  const r = playing.round, was = (((cur.data.scores || {})[r] || {})[playing.slot]) || {}; playing.row = row; if (playing.extra && playing.xSw !== row.sw) { playing.xSw = row.sw; if (row.sw >= playing.pitches - 1) playing.xAt = Date.now(); }   /* bonusclock */
  if (!row.done && (was.sw | 0) > row.sw) return;   /* never post a lower count than the board has */
  try { if ((!SIM || Q.get('hrtest')) && !playing.practice) hrCount(cur.eid, r, playing.slot, row.hr | 0, { h: playing.hitter || '', ev: (cur.ev && cur.ev.name) || '' }); } catch (e) { }   /* DW 12-19: the 100,000th home run */
  const sEid = cur.eid, sP = playing, sSlot = playing.slot, save = () => set(ref(db, 'eventData/' + sEid + '/scores/' + r + '/' + sSlot), (sSlot === MACU ? { ...row } : { ...row, name: me.name })   /* DW 12-21 (JPatt2305): the rules check a row's name against the writer's username, so Macenko's row has no name (the board names him) */);
  save().catch(e => { if (!/permission/i.test(String(e && (e.code || e.message))) || sSlot === MACU || sP.practice) throw e;   /* seatback 12-22: refused because my spot in the event was gone: take it back once and save again */
    return (sP.seatP || (sP.seatP = seatSet(sEid))).then(ok => { if (!ok) throw e; return save(); }); }).catch(e => { if (playing) playing.last = '';
    if (/permission/i.test(String(e && (e.code || e.message)))) { rulesErr = true; finishPlay(false); drawEvent(); } });   /* the database refused the score: don't let him hit for nothing */
  if (row.done && SIM) { const me0 = playing; setTimeout(() => { if (playing === me0) finishPlay(true); }, 3500); }
}
function simRound() {   /* tests only: a fake hitter, one pitch every 400 ms */
  const p = playing, row = p.base ? { ...p.base, done: false } : { pts: 0, hr: 0, sw: 0, long: 0, hd: 0, done: false };   /* tests: a rejoined turn carries on from what he had */
  const tie = Q.get('simtie') && (!/[te]/.test(String(p.round)) || (Q.get('simtieall') && (!Q.get('simtielv') || +((/t(\d+)$/.exec(String(p.round)) || [])[1] || 0) < +Q.get('simtielv')))), slow = Q.get('simslow') && Q.get('simslow').split(',').includes(me.name) ? 1600 : 400;   /* tests: every hitter ties, so hit-offs happen */
  if (Q.get('simwu')) postScore({ pts: 2, hr: 1, sw: 0, long: 430, hd: 430, done: false });   /* tests: a warm-up home run still in the count */
  const tick = () => { if (playing !== p) return; if (Q.get('simnotb') && /t/.test(String(p.round)) && (Q.get('simnotb') === 'all' || p.slot !== Q.get('simnotb'))) return setTimeout(tick, 400);   /* tests: no swings in a hit-off */ if (Q.get('simstall') === me.name && row.sw >= 2) return;   /* tests: stops after 2 swings (Blake) */ row.sw++; p.swAt = Date.now(); if (Q.get('simfar') && curSu().lball) row.far = Math.max(row.far | 0, +Q.get('simfar').split(',')[/t/.test(String(p.round)) ? 1 : 0] || 0);   /* tests: a longest ball that is not a homer (in the round, in a hit-off) */
    else if (tie ? (row.sw % 2 === 0 || p.pitches === 1) : Math.random() < .45) { const ft = tie ? (Q.get('simhl') && row.hr ? 340 + me.name.charCodeAt(0) % 11 : 350) + (/[te]/.test(String(p.round)) ? me.name.length : 0) : 300 + Math.floor(Math.random() * 120); row.hr++; row.pts += ft > 400 ? 2 : 1; row.hd += ft; row.long = Math.max(row.long, ft); row.far = Math.max(row.far | 0, ft); if (Q.get('simct') && ft > 350) { if (curSu().timed) row.ct = (row.ct | 0) + 1; else row.pts += 2; } }
    row.done = row.sw >= p.pitches; if (p.mac) row.mac = { pts: row.sw >> 1, hr: row.sw >> 1, sw: row.sw, long: 380, hd: 380 * (row.sw >> 1) }; postScore({ ...row }); if (!row.done) setTimeout(tick, slow); };
  setTimeout(tick, 400);
}
/* lastclose 2026-12-30: closing the game as the last ball comes down left the turn "not finished" and the others waited until it was forfeited. The close waits for that pitch (9 s at most) and the turn is
   saved as finished. Same as lastOut in phoneturn.js. */
const lastP = p => { try { const w = gameWin(); if (!w || p.practice || p.mac || SIM || (w.__wuLive && w.__wuLive())) return ''; const D = w.__DB, s = D && D.on && D.st; if (!s || !s.list || !s.list[0]) return ''; if (s.over) return 'end';
  const q = s.list.find(x => x.name === p.hitter) || s.list[0], L = w.__dbLim(s, q), air = !!w.__pitchLive(); return (q.sw | 0) >= L ? (air ? 'air' : 'end') : air && (q.sw | 0) >= L - 1 ? 'air' : ''; } catch (e) { return ''; } };
function closeTurn() { const p = playing, k = p.key, bye = () => { if (playing === p) finishPlay(false); dismissed = k; }; if (p.closing) return; if (p.ending || !lastP(p)) return bye();
  p.closing = Date.now(); let end = 0; toast('Saving your last pitch...'); const iv = setInterval(() => { if (playing !== p) return clearInterval(iv); const s = p.ending ? 'saved' : lastP(p);
    if (s === 'end') { end = end || Date.now(); if (Date.now() - end > 500) p.closeEnd = true; } if (s === 'saved' || !s || Date.now() - p.closing > 9000) { clearInterval(iv); if (s) bye(); else setTimeout(bye, 1100);   /* a bonus pitch: the board gets this one first */ } }, 100); }
$('closeGame').onclick = () => { if (!playing) { if (stay) stayLeft = stay; stayOff(); stopPlay(); return; } closeTurn(); };   /* DW 2026-12-07: a way out of the game */
addEventListener('message', e => { try { if (e.source === $('game').contentWindow && e.data && e.data.sbCloseGame) $('closeGame').click(); } catch (_) { } });   /* the game's own Close button (v448), backup path */
/* DW 12-21: "don't go back to the event page until Brodie has finished talking". The turn stays on the game screen at least 8.5 s after the last
   swing ("N HOME RUNS", DW 12-18's 5 more seconds), and until the game's announcer (Brodie, the computer voice for usernames, "X beat Y") has been
   quiet for 1.2 s in a row, so a short gap between two lines doesn't count as finished. After 40 s it goes back anyway (a stuck sound can't hold a round). */
function gameTalking() { try { const w = $('game').contentWindow; if (!w) return false; return !!((w.__BR && w.__BR.busy && w.__BR.busy()) || (w.__annForce | 0) > 0 || (w.speechSynthesis && (w.speechSynthesis.speaking || w.speechSynthesis.pending))); } catch (e) { return false; } }
/* ho2now: my hit-off ended tied and the next one is already on: don't sit through the rest of the wait */
function nextHo(p) { try { const lv = hoLvOf(p.round), d = cur.data, st = d.state || {}; if (!lv || st.status !== 'hitting') return false; const e = ehTurn(d, st);
  if (e) return e.slot === p.slot && hoLvOf(e.k) > lv; return !!st.tb && st.tb.level > lv && (st.alive || []).includes(p.slot); } catch (x) { return false; } }
function endTurn(p) { if (p.ending) return; p.ending = Date.now(); let quietAt = 0;
  const iv = setInterval(() => { if (playing !== p) return clearInterval(iv);
    const n = Date.now(); if (gameTalking()) quietAt = 0; else if (!quietAt) quietAt = n;
    const soon = nextHo(p) && heldOver(gameWin());   /* the game's own turn must really be over before the next one goes into it */
    if (n - p.ending < 40000 && (n - p.ending < (soon ? 3500 : 8500) || !quietAt || n - quietAt < (soon ? 500 : 1200))) return;
    clearInterval(iv); finishPlay(true); setTimeout(() => { try { maybePlay(); } catch (e) { console.warn('endTurn', e); } }, 60); }, 200); }
function finishPlay(done) { gateOff();
  if (!playing) return; try { peek(false); tipOff(); } catch (e) { }
  if (playing.practice) { const eid = cur && cur.eid; playing = null; stopPlay(); if (eid) remove(ref(db, 'events/' + eid + '/live')).catch(() => { }); setTimeout(drawEvent, 50); return; }
  try { if (playing.row && !playing.row.done) { const sl = swList(playing); if (sl) update(ref(db, 'eventData/' + cur.eid + '/scores/' + playing.round + '/' + playing.slot), { sl }).catch(() => { }); } } catch (e) { }   /* swinglog: the host ended the round, or he closed the game, before his last pitch */
  if (done) dismissed = playing.key;
  rpSendStop();
  playing = null; LS('sbLobbyRound', null);
  if (done && stay && !SIM) { try { tvStop(); } catch (e) { } if (holdGame()) { stayMode(); setTimeout(drawEvent, 50); return; } if (preload()) { stayMode(); setTimeout(drawEvent, 50); return; } }
  stopPlay(); stayMode(); setTimeout(drawEvent, 50);
}
function stopPlay() { gateOff(); try { upLeft(); } catch (e) { } setTimeout(() => { try { if (!cur && !playing) drawLobby(); } catch (e) { } }, 0);
  tmFlush();   /* DW 2026-12-12: save the last swings' timing before the game unloads */
  hrPracEnd();
  preDrop(); heldDrop(); try { rpSendStop(); } catch (e) { }   /* (also runs before the replay code below has loaded) */
  try { tvStop(); } catch (e) { } if (!stay) show('play', false); try { const w = $('game').contentWindow; if (w) { w.document.querySelectorAll('audio,video').forEach(m => { try { m.pause(); } catch (e) { } }); if (w.speechSynthesis) w.speechSynthesis.cancel(); } } catch (e) { } $('game').removeAttribute('srcdoc'); $('game').src = 'about:blank';   /* DW 2026-12-07: unload the game, so its music never keeps playing on the event screen */
  let keep = null; try { keep = JSON.parse(LS('sbLobbyKeep') || 'null'); } catch (e) { }
  if (keep) { GAMEKEYS.forEach(k => LS(k, keep[k] === undefined ? null : keep[k])); LS('sbLobbyKeep', null); }  /* the player's own derby/game come back */
}
/* DW 2026-12-09: no loading screen between turns. When a turn ends and the player stays on the game screen, his next turn's game
   loads right away behind the bracket and waits paused and silent; when the turn starts it is just un-paused. */
let pre = null, preIv = 0;
function preSig(hitter, left, round) { const su = ((cur && cur.data && cur.data.config) || {}).setup || {}; return hitter + '|' + left + '|' + (su.shift && su.wind !== 'city' && (parseInt(round) || 0) >= su.shift.round ? 's' : 'b'); }
function preHold(on) { try { const w = $('game').contentWindow; if (!w || !w.document || w.location.href === 'about:blank') return;
    const au = w.__sbAudio; if (au && au.state) { if (on && au.state === 'running') au.suspend().catch(() => { }); if (!on && au.state === 'suspended') au.resume().catch(() => { }); }
    w.document.querySelectorAll('audio,video').forEach(m => { if (on) { if (!m.__lbMute) { m.__lbMute = 1; m.muted = true; } } else if (m.__lbMute) { m.__lbMute = 0; m.muted = false; } });
    if (on) { if (w.speechSynthesis) w.speechSynthesis.cancel(); if (w.__setPaused) { w.__qpAt = Date.now(); if (!w.__paused) w.__setPaused(true, true); } }
    else if (w.__setPaused && w.__paused) w.__setPaused(false, true); } catch (e) { } }
function preNext() {   /* which of my hitters most likely hits next, and in which round */
  const d = cur && cur.data, st = (d && d.state) || {}, cfg = (d && d.config) || {}; if (!d || st.mac || st.tb || (cur.ev || {}).status === 'done') return null;
  const mine = myEntries(d).filter(e => (d.assign || {})[e]), sc = (d.scores || {})[skOf(st)] || {}, r = st.round | 0;
  let e = mine.find(x => (st.alive || []).includes(x) && !(sc[x] || {}).done), round = r;
  if (!e && st.flow) { const cp = JSON.parse(JSON.stringify(st.cp)); CP.cpResolve(cp); for (const x of mine) { const L = CP.cpLeft(cp, x); if (L) { e = x; round = L.m.wv != null ? L.m.wv : r + 1; break; } } if (!e) return null; }   /* flow: my next game, whichever set it is from */
  if (!e) { round = r + 1; const fin = st.cp ? CP.cpFinal(st.cp) : {}; e = mine.find(x => st.cp ? !fin[x] : (st.alive || []).includes(x)); }
  if (!e) return null; const pitches = cfg.pitches || 10; return { e, hitter: d.assign[e], pitches, round, sig: preSig(d.assign[e], pitches, round) }; }
function preload() {
  if (window.__lbMob) return false;   /* phones: no game kept open behind the bracket */
  if (SIM || playing || !cur || !stay) return false; const nx = preNext(); if (!nx) return false;
  if (!LS('sbLobbyKeep')) { const keep = {}; GAMEKEYS.forEach(k => keep[k] = LS(k)); LS('sbLobbyKeep', JSON.stringify(keep)); }
  LS('sbGameType', 'derby'); LS('sbDerbyPlayers', JSON.stringify([nx.hitter])); LS('sbDerbyCut2', '0'); LS('sbDerbyCutF', '0'); LS('sbDbMac', null);
  LS('sbDerbyState', null); LS('sbDerbySave1', null); LS('sbDerbyTarget', null);
  applySetup((cur.data.config || {}).setup, nx.round); pitchSet(nx.round, nx.e, nx.pitches, 0);
  pre = { ps: LS('sbDbSet'), sig: nx.sig, eid: cur.eid, t: Date.now() };
  $('game').src = turnSnap('../index.html?home=0&mp=1&dbn=' + nx.pitches + '&v=' + Date.now().toString(36));
  clearInterval(preIv); preIv = setInterval(() => { if (!pre || playing) { clearInterval(preIv); preIv = 0; return; } preHold(true); }, 200);
  return true; }
function preDrop() { pre = null; clearInterval(preIv); preIv = 0; }
/* DW 2026-12-17: the game kept behind the bracket (held or preloaded) flashed on screen for a moment when the next turn needed a
   fresh game, and then the load screen came back. Hide the game frame until the new page has replaced the old one. */
function gameSwap() { const f = $('game'); let old = null; try { old = f.contentDocument; } catch (e) { }
  f.style.visibility = 'hidden'; const t0 = Date.now();
  const iv = setInterval(() => { let d = null; try { d = f.contentDocument; } catch (e) { }
    if ((d && d !== old && d.body) || Date.now() - t0 > 8000) { clearInterval(iv); f.style.visibility = ''; } }, 40); }
/* DW 2026-12-10: one game for the whole event. When a turn ends the game stays open (paused, silent) behind the bracket and results;
   the next turn starts in it at once through the game's window.__dbTurn (game patch dbturn, v479+). No reload between turns. */
let held = null, heldIv = 0;
const gameWin = () => { try { const w = $('game').contentWindow; return w && w.location.href !== 'about:blank' && w.__dbTurn ? w : null; } catch (e) { return null; } };
const windPart = round => preSig('', 0, round).split('|')[2];
function holdGame() {
  if (window.__lbMob) return false;   /* phones: no game kept open behind the bracket */
  if (SIM || !cur || !stay || !gameWin()) return false;
  held = { eid: cur.eid, ws: windPart((cur.data.state || {}).round | 0) }; $('play').classList.add('held');
  clearInterval(heldIv); heldIv = setInterval(() => { if (!held || playing) { clearInterval(heldIv); heldIv = 0; return; } preHold(true); }, 200); preHold(true);
  return true; }
function heldDrop() { held = null; clearInterval(heldIv); heldIv = 0; $('play').classList.remove('held'); }
/* DW 12-22: "put the longest homer in the score tree in the batter/pitcher screen if that is the tiebreaker that round".
   Same tests as hostAdvance1 / ehTick: every cut round of a rounds event, and the hit-off after which the longest home run decides. A title hit-off is not one. */
function longTb(d, st, ehKey) {
  if (isFtEv(d)) return false;
  if (ehKey) { const lv = +ehKey.split('_')[1] || 1; return tbLast(st.cp, lv, lv === 1 && bigDE(st.cp)); }
  if (st.mac) return !!st.tb && st.tb.level >= TB_MAX;
  if (st.cp) return !!st.tb && tbLast(st.cp, st.tb.level, st.tb.big);
  return (st.round | 0) < (st.plan || []).length - 1 || !!(d.config || {}).mac; }
/* gold while that hitter is tied (points and home runs) with someone on the list: the longest home run is what separates them right now */
const longTied = (x, all) => (x.hr | 0) > 0 && all.filter(y => PTS(y) === PTS(x) && (y.hr | 0) === (x.hr | 0)).length > 1;
const longTx = (x, all) => '<div class="lgHr' + (longTied(x, all) ? ' tie' : '') + '" title="Longest home run this round: it breaks a tie">' + ((x.hr | 0) && (x.long | 0) ? (x.long | 0) + ' ft' : '–') + '</div>';
const farOf = x => Math.max(x.far | 0, x.long | 0), farHt = (x, y) => '<div class="lgHr' + (farOf(x) && (y.sw | 0) && PTS(x) === PTS(y) ? ' tie' : '') + '" title="Farthest hit, homer or not: it breaks a tie">' + (farOf(x) ? farOf(x) + ' ft' : '–') + '</div>';   /* farhit */
/* DW 12-23: each name here also shows the rating he brought into the event (Official or Unofficial, whichever it counts toward), never the +/- */
/* sidelive: the score list beside the game draws itself with every new score (at most once a second) and when a turn starts. It used to wait for the whole hidden
   event page to be redrawn (every 4 s, and never if anything on that page failed), and a new round opened on the last round's scores. */
function sideNow() { if (!playing || playing.practice) return; try { drawSide(); } catch (e) { console.warn('side', e); } }
const sideSet = (id, h) => { const e = $(id); if (e.__h !== h) { e.__h = h; e.innerHTML = h; } };
/* sideaway 2026-12-24 (DW: "right side of batter/pitcher screen isn't updating much in his tournaments"): in Cody P33's derby 4 of the 14 hitters in one round had
   left the event. Their rows sat at 0 with nothing saying why, so the list looked stuck. Now the row says so: forfeit, or away (not in the event and no pitch for 45 s). */
const outTx = (st, u, x, S, sc) => x.ns ? 'forfeit' : x.done || S !== sc ? '' : gfIs(st, u) ? 'forfeit' : (st.flow ? flGone(st, u) : goneFor(st, u)) >= 45e3 ? 'away' : '';
const outHt = t => '<b style="color:#ff9d8a" title="' + (t === 'forfeit' ? 'Did not start hitting in time, or left and did not come back: this game is a forfeit' : 'Not in the event right now. A minute away is a forfeit') + '">' + t + '</b>';
function drawSide() {
  if (!cur || !playing) return;
  const d = cur.data, st = d.state || {}, sc = (d.scores || {})[skOf(st)] || {}, players = d.players || {}, assign = d.assign || {};
  const myRow = String(playing.round) === String(skOf(st)) || /e/.test(String(playing.round)) ? playing.row : null;   /* sidelive: last round's score never shows as this round's */
  const rows = rankRows((st.alive || []).map(u => ({ u, ...(sc[u] || {}) })));
  /* fix 12-18 (DW: "the 3 pitch hitoff ... my opponent showed 7 points instead of zero. It kept his score from the first round"): during an early hit-off, that game's rows read the hit-off's own scores */
  const ehK = /e/.test(String(playing.round)) ? String(playing.round) : null, ehId = ehK ? +ehK.split('e')[1].split('_')[0] : null, scE = ehK ? ((d.scores || {})[ehK] || {}) : null, ehS = {}, ehI = new Map(), scOf = id => { if (id === ehId && scE) return scE; const e = !st.tb && (st.eh || {})[id]; if (!e || e.w != null) return sc; const k = st.round + 'e' + id + '_' + e.lv; if (!ehS[k]) { ehS[k] = (d.scores || {})[k] || {}; ehI.set(ehS[k], { n: e.big ? BIG_SW : tbSw(e.lv), lg: longTb(d, st, k) }); } return ehS[k]; };   /* sideaway: another game's hit-off counts live here too */
  const TT = st.tb || st.mac ? null : turnOf((d.config || {}).setup), TOf = S => S !== sc ? null : TT;   /* outsleft */
  const lgSt = longTb(d, st, null), lgEh = !!ehK && longTb(d, st, ehK), lgOf = S => S === scE ? lgEh : ehI.has(S) ? ehI.get(S).lg : lgSt, nOf = S => ehI.has(S) ? ehI.get(S).n : S === sc && scE ? cfgN(d.config || {}) : playing.pitches | 0;
  /* DW 2026-12-09: the current matchup, swings left, home runs and points so far */
  try { const ME = playing.slot; let my = { ...(sc[ME] || {}), ...(myRow || {}) }; const N = playing.pitches | 0, line = (nm, hit, x, T, lg, u) => '<div style="display:flex;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:6px;background:#0d1a28;margin-top:4px"><div><b>' + esc(nm) + '</b>' + clTag(own(u)) + '<div class="muted" style="font-size:11px">' + pl(hit) + '</div></div><div style="text-align:right;white-space:nowrap"><b style="font-size:18px;color:var(--gold)">' + SCV(x) + '</b>' + (isFtEv() ? '' : ' pts') + '<div class="muted" style="font-size:11px">' + (x.hr | 0) + ' HR' + ctS(x) + ' · ' + (x.done ? 'done' : offTx(u, x) ? outHt(offTx(u, x)) : T && T.o ? '<b style="font-size:14px;color:#fff">' + leftTxt(T, x, N) + '</b>' : leftTxt(T, x, N)) + '</div>' + (lg ? '<div class="muted" style="font-size:11px">' + (st.cp && !st.mac ? 'Farthest hit: ' + (farOf(x) ? '<b style="color:#fff">' + farOf(x) + ' ft</b>' : '–') : 'Longest: ' + ((x.hr | 0) && (x.long | 0) ? '<b style="color:#fff">' + (x.long | 0) + ' ft</b>' : '–')) + '</div>' : '') + '</div></div>';
    let opp = null, head = '', scM = sc; const offTx = (u, x) => u === ME ? '' : outTx(st, u, x, scM, sc);
    if (st.cp && !st.mac) { const cp = st.cp, ids = st.tb && st.tb.mids ? st.tb.mids : ((cp.waves || [])[st.round] || []), m = ids.map(id => cp.m[id]).find(x => x && (x.A === ME || x.B === ME));
      if (m) { opp = m.A === ME ? m.B : m.A; scM = scOf(m.id); head = 'Game ' + m.g + ' · ' + esc(CP.cpGameName(cp, m)) + (st.tb || scM !== sc ? ' · hit-off' : ''); } }
    if (scM !== sc) my = { ...(scM[ME] || {}), ...(myRow || {}) };
    sideSet('sideMatch', (head ? '<div class="cond" style="font-size:16px;color:#9fc3e8">' + head + '</div>' : '') + line(ME === MACU ? MAC : me.name, playing.hitter, my, TOf(scM), lgOf(scM), ME) + (opp ? '<div class="muted" style="text-align:center;font-size:12px;margin-top:2px">vs</div>' + (String(opp).startsWith('~') ? '<div class="muted" style="padding:5px 8px">Bye</div>' : line(((players[opp] || {}).name) || '?', assign[opp], scM[opp] || {}, TOf(scM), lgOf(scM), opp)) : ''));
  } catch (e) { }
  if (st.cp && !st.mac) {   /* DW 2026-12-09 22:03: the side board lists every matchup of this round, like mine */
    const cp = st.cp, ids = st.tb && st.tb.mids ? st.tb.mids : ((cp.waves || [])[st.round] || []), rowOf = (u, S) => ({ ...(S[u] || {}), ...(u === playing.slot && (S === scE || !scE) ? myRow || {} : {}) }), one = (u, S = sc, o = null) => { const x = rowOf(u, S);
      return '<tr class="' + (own(u) === me.uid ? 'me' : '') + '"><td>' + esc((players[own(u)] || {}).name || '?') + clTag(own(u)) + '<div class="muted" style="font-size:11px">' + pl(assign[u]) + '</div></td><td class="n"><b>' + PTS(x) + '</b>' + ctS(x) + '</td><td class="n muted">' + (x.done ? '✓' : outTx(st, u, x, S, sc) ? outHt(outTx(st, u, x, S, sc)) : progTxt(TOf(S), x, nOf(S))) + (lgOf(S) ? farHt(x, rowOf(o, S)) : '') + '</td></tr>'; };
    sideSet('sideBoard', ids.map(id => cp.m[id]).filter(m => m && m.A && m.B && !m.bye && m.A !== CP.BYE && m.B !== CP.BYE).map(m => {
      const S = scOf(m.id);
      return '<tr><td colspan="3" class="cond" style="padding-top:8px;color:#9fc3e8;font-size:14px">Game ' + m.g + ' · ' + esc(CP.cpGameName(cp, m)) + (S !== sc ? ' · hit-off' : '') + '</td></tr>' + one(m.A, S, m.B) + one(m.B, S, m.A); }).join(''));
    return; }
  /* DW 2026-12-16: a thick line under the last hitter who moves on if the round ended now, and how many move on */
  const cutN = st.mac ? 0 : (() => { const pl = st.plan || [], r = st.round | 0; return r < pl.length - 1 ? (pl[r + 1] | 0) : 0; })(), cutA = advTxt();
  sideSet('sideBoard', (cutN && cutA ? '<tr><td colspan="4" class="cond" style="padding:4px 2px 6px;color:#ffd23f;font-size:16px;font-weight:700">' + esc(cutA.txt) + '</td></tr>' : '') + (lgSt && rows.length > 1 ? '<tr><td colspan="4" class="muted" style="padding:0 2px 5px;font-size:12px">Ties: longest home run (ft)</td></tr>' : '') + rows.map((x, i) => '<tr class="' + (own(x.u) === me.uid ? 'me' : '') + '"' + (cutN && i === cutN - 1 && rows.length > cutN ? ' data-cut="1"' : '') + '><td>' + (i + 1) + '</td><td>' + esc((players[x.u] || {}).name) + clTag(own(x.u)) + '<div class="muted" style="font-size:11px">' + pl(assign[x.u]) + '</div></td><td class="n"><b>' + SCV(x) + '</b>' + ctS(x) + '</td><td class="n muted">' + (x.done ? '✓' : outTx(st, x.u, x, sc, sc) ? outHt(outTx(st, x.u, x, sc, sc)) : progTxt(TT, x, playing.pitches)) + (lgSt ? longTx(x, rows) : '') + '</td></tr>').join(''));
}
/* keys go to the game: focus it when it loads and whenever the mouse comes back to it; any key pressed
   while the lobby page itself has focus (not a text box) is passed into the game */
function focusGame() { if (pre && !playing) return; try { const g = $('game'); g.focus(); g.contentWindow && g.contentWindow.focus(); } catch (e) { } }
$('game').addEventListener('load', () => { focusGame(); setTimeout(focusGame, 1500); });
$('game').addEventListener('mouseenter', () => { if (!/INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) focusGame(); });
for (const type of ['keydown', 'keyup']) window.addEventListener(type, e => {
  if (!playing || SIM || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
  try { const w = $('game').contentWindow, d = w.document, ev = new w.KeyboardEvent(type, { key: e.key, code: e.code, keyCode: e.keyCode, which: e.which, location: e.location, repeat: e.repeat, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, bubbles: true, cancelable: true });
    try { w.__pressTs = e.timeStamp + performance.timeOrigin - w.performance.timeOrigin; (d.activeElement || d.body || d).dispatchEvent(ev); } finally { w.__pressTs = 0; }   /* exacttime2 2026-12-21: the passed-on key keeps the moment it was really pressed */
    if (ev.defaultPrevented) e.preventDefault(); } catch (err) { }
  if (type === 'keydown') focusGame();
});
$('sideBtn').onclick = () => { const s = $('side'); s.classList.toggle('mini'); $('sideBtn').textContent = s.classList.contains('mini') ? '‹' : '›'; };
/* closing or reloading mid-round keeps the round (sbLobbyRound) so the player picks it up again; otherwise put his own settings back */
setTimeout(() => { try { if (LS('sbLobbyKeep') && !LS('sbLobbyRound')) stopPlay(); } catch (e) { console.warn('restore', e); } }, 0);   /* 2026-12-13: after the whole module has loaded (it ran too early and blanked the lobby after a Hit Now tab was closed) */
window.__lobby = { get me() { return me; }, get cur() { return cur; }, get playing() { return playing; }, get voice() { return V; }, get chW() { return chW; },
  rpt: { send(eid, slot, key) { const c = cur; cur = { eid }; try { rpSendStart(slot, key, 'skip'); } finally { cur = c; } }, stop: () => rpSendStop(), watch: (eid, slot, name) => rpWatch(eid, slot, name), unwatch: () => rpUnwatch(), html: liveHtml, get RW() { return RW; } } };   /* tests */

/* ---------- lobby chat ---------- */
let invAt = 0;
$('evInvite').onclick = () => { if (!cur || 1) return;   /* DW 12-19: no more join messages in the lobby chat (button hidden) */ const b = $('evInvite');
  if (Date.now() - invAt < 30000) { b.textContent = '📣 Sent. Wait a few seconds to send again'; return; }
  if (mutedMsg()) return;
  const nm = (cur.ev && cur.ev.name) || 'my event', pw = cur.ev && cur.ev.hasPw;
  invAt = Date.now();
  push(ref(db, 'lobbyChat'), { u: me.uid, n: me.name, t: cleanChat('📣 Come join my event "' + nm + '"! Find it under Events in the lobby and click Join.' + (pw ? ' (It needs a password: ask me.)' : '')).slice(0, 200), at: serverTimestamp() })
    .then(() => { b.textContent = '📣 Invite sent to the lobby chat'; setTimeout(() => { b.textContent = '📣 Invite the lobby to this event'; }, 4000); }).catch(() => { invAt = 0; }); };
$('lChatGo').onclick = () => { const t = chatText($('lChatIn')); if (!t) return; $('lChatIn').value = ''; chatFit($('lChatIn'));
  if (mutedMsg()) { $('lChatIn').value = t; chatFit($('lChatIn')); return; }
  push(ref(db, 'lobbyChat'), { u: me.uid, n: me.name, t: cleanChat(t).slice(0, chatMax()), at: serverTimestamp() }).catch(() => { if (!$('lChatIn').value) $('lChatIn').value = t; chatFit($('lChatIn')); toast('Not sent. Check your internet and press Send again.'); }); };
chatBox('lChatIn', 'lChatGo');

/* ---------- voice (inside an event only, and only DW talks; DW 2026-12-28: "remove event voice except for me"). Players see the box only while DW is on:
   autohear 2026-12-29 (DW: "make it so they can hear me if I talk automatically"): they are connected by themselves as soon as DW is on (voiceAuto). Stop listening holds for that event (V.no).
   Listening = no microphone, V.hear, and a connection to DW alone. DW's computer talks straight to each listener's (WebRTC);
   Firebase only carries the hand-shake messages under rtc/<event>/<to>/<from>. ---------- */
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] };
const V = { on: false, hear: false, no: null, wait: 0, eid: null, stream: null, muted: false, peers: {}, audio: {}, level: {}, subs: {}, inbox: null, ac: null, an: {} };
async function listMics() {
  try { const ds = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); const sel = $('vMic'), keep = sel.value || LS('sbLobbyMic') || '';
    sel.innerHTML = '<option value="">Default microphone</option>' + ds.filter(d => d.deviceId && d.deviceId !== 'default').map((d, i) => '<option value="' + esc(d.deviceId) + '">' + esc(d.label || 'Microphone ' + (i + 1)) + '</option>').join('');
    sel.value = [...sel.options].some(o => o.value === keep) ? keep : ''; } catch (e) { }
}
listMics(); try { navigator.mediaDevices.addEventListener('devicechange', listMics); } catch (e) { }
async function getMic() {
  const id = $('vMic').value;
  return navigator.mediaDevices.getUserMedia({ audio: { deviceId: id ? { exact: id } : undefined, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
}
$('vMic').onchange = async () => {
  LS('sbLobbyMic', $('vMic').value);
  if (!V.on) return;
  try { const s = await getMic(), t = s.getAudioTracks()[0]; t.enabled = !V.muted;
    for (const P of Object.values(V.peers)) for (const sd of P.pc.getSenders()) if (sd.track && sd.track.kind === 'audio') await sd.replaceTrack(t);
    V.stream.getTracks().forEach(x => x.stop()); V.stream = s; meter(me.uid, s); } catch (e) { $('vErr').textContent = 'Could not switch microphone: ' + e.message; }
};
$('vJoin').onclick = () => { V.no = null; voiceJoin(); };
const memRef = u => ref(db, 'eventData/' + V.eid + '/voice/' + u);
const VMAX = 25;   /* most listeners at once: DW's computer sends its sound to each one */
/* DW's row on voice. The database rules let nobody but DW's account save the name DW there. */
const vDW = n => ukey(n || '') === 'dw';
const vTalker = () => amOwner && !!me && vDW(me.name);
const dwOn = mem => Object.keys(mem).find(u => mem[u] && vDW(mem[u].name));
const voiceMem = () => (cur && cur.data && cur.data.voice) || {};
$('vLeave').onclick = () => { if (V.hear) V.no = V.eid; voiceLeave(); };
$('vMute').onclick = $('sMute').onclick = () => setMute(!V.muted);
const vRow = () => ({ name: me.name, muted: V.hear || V.muted, ...(V.hear ? { hear: true } : {}), t: serverTimestamp() });
/* DW is on: listen without a click. Up to 3 s of spread, so a full event doesn't all count the free places at the same moment. Not in a hidden tab, not while a phone is hitting,
   and not when this account is already listening on another page (two pages would take each other's hand-shake). */
const vCan = () => !!cur && !V.on && !!me && !vTalker() && V.no !== cur.eid && !document.hidden && !phPlay() && !!window.RTCPeerConnection && !!dwOn(voiceMem()) && !voiceMem()[me.uid] && Object.keys(voiceMem()).length <= VMAX;
function voiceAuto() { if (V.wait || !vCan()) return; V.wait = setTimeout(() => { V.wait = 0; if (vCan()) voiceJoin().catch(() => { }); }, 200 + Math.random() * 2800); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) voiceAuto(); });
/* a browser that blocks sound until the first tap or key: DW is heard from that tap on */
function vWake() { if (!V.on || !V.hear) return; try { if (V.ac && V.ac.state === 'suspended') V.ac.resume().catch(() => { }); } catch (e) { } for (const a of Object.values(V.audio)) if (a.paused && a.srcObject) a.play().catch(() => { }); }
['pointerdown', 'touchend', 'keydown'].forEach(t => addEventListener(t, vWake, true));
async function voiceJoin() {
  if (!cur || V.on) return; const ER = $('vErr'); ER.textContent = '';
  if (!window.RTCPeerConnection || (vTalker() && !navigator.mediaDevices)) { ER.textContent = 'This browser cannot do voice. Try Chrome or Edge.'; return; }
  const hear = !vTalker(); if (hear) { if (!dwOn(voiceMem())) return; } else
  try { V.stream = await getMic(); } catch (e) { ER.textContent = 'Could not use the microphone (' + e.name + '). Allow the microphone in the address bar and try again.'; return; }
  if (!cur || V.on) { if (!V.on && V.stream) { V.stream.getTracks().forEach(t => t.stop()); V.stream = null; } return; }   /* he left the event while the browser asked for the microphone */
  if (hear && Object.keys(voiceMem()).filter(u => u !== me.uid).length > VMAX) { ER.textContent = 'Already ' + VMAX + ' people listening, the most there can be. Text chat still works.'; return; }
  if (!hear) listMics();
  V.on = true; V.hear = hear; V.gone = 0; V.eid = cur.eid; V.muted = false;
  try { V.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { }
  if (!hear) meter(me.uid, V.stream);
  const inbox = ref(db, 'rtc/' + V.eid + '/' + me.uid); await remove(inbox).catch(() => { });
  V.inbox = inbox;
  onChildAdded(inbox, s => subFrom(s.key));
  onChildRemoved(inbox, s => { const r = V.subs[s.key]; if (r) { off(r); delete V.subs[s.key]; } });
  const mine = memRef(me.uid);
  onDisconnect(mine).remove(); onDisconnect(inbox).remove();
  await set(mine, vRow());
  voiceSync();
  drawVoice();
}
function subFrom(from) {
  if (V.subs[from]) return;
  const r = ref(db, 'rtc/' + V.eid + '/' + me.uid + '/' + from); V.subs[from] = r;
  onChildAdded(r, s => { const m = s.val(); remove(s.ref).catch(() => { }); onSig(from, m).catch(e => console.warn('voice', e)); });
}
function voiceLeave() {
  if (!V.on) return;
  const eid = V.eid; V.on = false; V.hear = false;
  for (const u of Object.keys(V.peers)) dropPeer(u);
  Object.values(V.subs).forEach(r => off(r)); V.subs = {}; if (V.inbox) { off(V.inbox); remove(V.inbox).catch(() => { }); V.inbox = null; }
  if (V.stream) V.stream.getTracks().forEach(t => t.stop()); V.stream = null;
  remove(ref(db, 'eventData/' + eid + '/voice/' + me.uid)).catch(() => { });
  try { V.ac && V.ac.close(); } catch (e) { } V.ac = null; V.an = {}; V.level = {};
  drawVoice();
}
function setMute(m) {
  if (!V.on) return; V.muted = m; if (V.hear) { Object.values(V.audio).forEach(a => a.muted = m); return drawVoice(); } V.stream.getAudioTracks().forEach(t => t.enabled = !m);
  update(memRef(me.uid), { muted: m }).catch(() => { }); drawVoice();
}
function send(to, m) { push(ref(db, 'rtc/' + V.eid + '/' + to + '/' + me.uid), m).catch(() => { }); }
function mkPeer(u, init) {
  const pc = new RTCPeerConnection(ICE), P = { pc, init, queue: [] }; V.peers[u] = P;
  if (V.hear) pc.addTransceiver('audio', { direction: 'recvonly' }); else V.stream.getTracks().forEach(t => pc.addTrack(t, V.stream));
  pc.onicecandidate = e => { if (e.candidate) send(u, { c: JSON.stringify(e.candidate) }); };
  pc.ontrack = e => { if (!V.hear) return;   /* nobody is heard but DW */
    let a = V.audio[u]; if (!a) { a = document.createElement('audio'); a.autoplay = true; document.body.appendChild(a); V.audio[u] = a; }
    a.muted = V.muted; a.srcObject = e.streams[0]; a.play().catch(() => { }); meter(u, e.streams[0]); };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && P.init) offer(u, true); drawVoice(); };
  if (init) offer(u);
  return P;
}
async function offer(u, restart) {
  const P = V.peers[u]; if (!P) return;
  const o = await P.pc.createOffer(restart ? { iceRestart: true } : undefined); await P.pc.setLocalDescription(o);
  send(u, { sdp: JSON.stringify(P.pc.localDescription) });
}
function dropPeer(u) {
  const P = V.peers[u]; if (P) { try { P.pc.close(); } catch (e) { } delete V.peers[u]; }
  const a = V.audio[u]; if (a) { a.srcObject = null; a.remove(); delete V.audio[u]; }
  delete V.an[u]; delete V.level[u];
}
async function onSig(from, m) {
  if (!V.on || !m || (V.hear && !vDW((voiceMem()[from] || {}).name))) return;
  let P = V.peers[from]; if (!P) P = mkPeer(from, false);
  if (m.sdp) {
    const d = JSON.parse(m.sdp);
    if (d.type === 'offer' && P.init && P.pc.signalingState !== 'stable') return;   /* both offered: the lower id wins */
    await P.pc.setRemoteDescription(d);
    if (d.type === 'offer') { const a = await P.pc.createAnswer(); await P.pc.setLocalDescription(a); send(from, { sdp: JSON.stringify(P.pc.localDescription) }); }
    for (const c of P.queue.splice(0)) await P.pc.addIceCandidate(c).catch(() => { });
  } else if (m.c) {
    const c = JSON.parse(m.c);
    if (P.pc.remoteDescription) await P.pc.addIceCandidate(c).catch(() => { }); else P.queue.push(c);
  }
}
/* who is in voice: connect to newcomers (the lower id calls), drop leavers */
function voiceSync() {
  const room = V.on ? V.eid : null, mem = voiceMem();
  if (V.on && cur && room === cur.eid) {
    if (V.hear) { if (dwOn(mem)) V.gone = 0; else if (!V.gone) { V.gone = Date.now(); setTimeout(voiceSync, 21000); } else if (Date.now() - V.gone > 20000) return voiceLeave(); }   /* DW left voice (20 s for a short drop) */
    if (!mem[me.uid]) { /* our entry vanished (reconnect): put it back */
      set(memRef(me.uid), vRow()).catch(() => { }); }
    for (const u of Object.keys(mem)) if (u !== me.uid && !V.peers[u] && me.uid < u && (!V.hear || vDW(mem[u].name))) mkPeer(u, true);
    for (const u of Object.keys(V.peers)) if (!mem[u]) dropPeer(u);
  }
  voiceAuto(); drawVoice();
}
function meter(u, stream) {
  if (!V.ac) return;
  try { const src = V.ac.createMediaStreamSource(stream), an = V.ac.createAnalyser(); an.fftSize = 512; src.connect(an); V.an[u] = { an, buf: new Uint8Array(512) }; } catch (e) { }
}
setInterval(() => {
  if (!V.on || (playing && !peeking) || hrPrac) return; let ch = false;   /* DW 2026-12-16: no talk meters while the game is on screen */
  for (const [u, m] of Object.entries(V.an)) { m.an.getByteTimeDomainData(m.buf); let s = 0; for (const v of m.buf) { const x = (v - 128) / 128; s += x * x; }
    const talk = Math.sqrt(s / m.buf.length) > 0.04 && !(u === me.uid && V.muted); if (V.level[u] !== talk) { V.level[u] = talk; ch = true; } }
  if (ch) drawVoice();
}, 150);
function drawVoice() {
  const mem = voiceMem(), inV = V.on && cur && V.eid === cur.eid;
  const talker = vTalker(), box = talker || inV || !!dwOn(mem), who = V.hear ? ' DW' : ''; show('voiceH', box); show('voiceBox', box); if ($('vMicRow')) show('vMicRow', talker);
  show('vJoin', !inV); show('vMute', inV); show('vLeave', inV); $('vJoin').textContent = talker ? '🎤 Talk to this event' : '🔊 Listen to DW'; $('vLeave').textContent = talker ? 'Stop talking' : 'Stop listening';
  $('vMute').textContent = $('sMute').textContent = (V.muted ? 'Unmute' : 'Mute') + who;
  const html = Object.entries(mem).map(([u, m]) => { const P = V.peers[u], st = u === me.uid || !inV || (V.hear && !vDW(m.name)) ? '' : !P ? ' (waiting)' : P.pc.connectionState === 'connected' ? '' : P.pc.connectionState === 'failed' ? ' (no connection)' : ' (connecting)';
    return '<span class="' + (V.level[u] ? 'talk ' : '') + (m.muted && vDW(m.name) ? 'mute' : '') + '">' + (vDW(m.name) ? (m.muted ? '🔇 ' : '🎤 ') : '🔊 ') + cuN(u, m.name) + (u === me.uid ? ' (you)' : '') + st + '</span>'; }).join('');
  secSync({ voice: Object.keys(mem).length, voiceOn: !!inV });
  $('vList').innerHTML = html || '<span class="muted" style="background:none">Nobody is on voice yet.</span>';
  show('sideVoice', inV); $('sVList').innerHTML = html;
}
window.addEventListener('beforeunload', () => voiceLeave());

/* ---------- event setup: field, ball, pitcher, wind (the same for every hitter in the event) ---------- */
/* DW 2026-12-15: only the fields he ticked for the derby (null = every ready field until his list is in) */
const DERBY_FIELDS = ['pap', 'ber', 'ber2', 'cin', 'cin2', 'ana', 'arl', 'aubReal', 'lv', 'lv2', 'cs3', 'cle', 'coltReal', 'colt', 'fod', 'deaReal', 'dea2Real', 'dea', 'fen65Real', 'fen', 'gvl', 'grif', 'hou', 'houReal', 'jack', 'night', 'mai', 'melDay', 'met', 'tig', 'tig2', 'osc', 'pif', 'pif2', 'polo', 'sspReal', 'ssp2Real', 'swe', 'swe2', 'cleReal', 'tok', 'tor', 'wvcReal', 'wvc'];
/* sspgone 2026-12-29 (DW: "we can remove this field from the list to pick from since we made the day and night ones 3d real"): Sandy Springs #3 (Built) is in no list any more. It still loads for old events
   (its name and picture stay in options.js / FIELD_PICS). A remembered pick or an hourly row that still has it uses the night one: same fences, same ball. */
const PGONE = { ssp: 'sspReal', ssp4: 'sspReal' }, pNow = v => PGONE[v] || v;
/* DW 2026-12-15: the top 16 derby hitters (plus the Legends) in bold white on the hitter list */
const TOP_HIT = new Set(['Travis Clark', 'Kyle Pearson', 'Tyler Ervine', 'John Radich', 'Daniel Cayton', 'Joseph Capparelli', 'Mason Farmer', 'Bradley Jones', 'Joe Bennett', 'Everett Williams', 'Johnathon Williams', 'Phil Matte', 'Steele Lewis', 'Ryan Honeycutt', 'Austyn Dawe', 'Buddy Wolf']);   /* DW 2026-12-16: top 16 by in-game derby HR chance (game engine, Champ Stadium, no wind, on-time Pure Power swings) */
$('cGoTop').onclick = () => $('cGo').click(); $('cCancelTop').onclick = () => $('cCancel').click();   /* DW 12-17: Cancel at the top too */
const OFFP = v => (OPTS.off || []).includes(v);   /* greyed-out fields in the game: never load them */
const o = (v, t) => '<option value="' + esc(v) + '">' + esc(t) + '</option>';
/* DW 12-20 (wxfloor, game v680): each field starts at its city's March-October average temperature and humidity, and can't go under its floors
   (temp = average - 15, humidity = driest month). Same table and park->city map as the game (js/batter-screen.js WXC / PARK_CITY). Houston's roof = 72 F / 50%. */
const WXC = { columbus: [63, 67, 48, 60], lasvegas: [81, 27, 66, 20], sherbrooke: [52, 73, 37, 65], viera: [77, 75, 62, 70], orlando: [78, 74, 63, 68], houston: [77, 74, 62, 73], arlington: [77, 63, 62, 58], euless: [77, 63, 62, 58], dyersville: [59, 70, 44, 63], mauston: [58, 71, 43, 64], brooklyn: [64, 69, 49, 63], newyork: [63, 66, 48, 62], anaheim: [70, 65, 55, 62], sandiego: [67, 72, 52, 69], saratoga: [65, 62, 50, 60], atlanta: [70, 69, 55, 62],
  maryville: [68, 70, 53, 62], evansville: [68, 70, 53, 64], washington: [68, 63, 53, 56], philadelphia: [66, 66, 51, 60], cincinnati: [65, 69, 50, 62], chicago: [62, 67, 48, 64], yaphank: [61, 71, 46, 66],
  cleveland: [61, 70, 46, 67], detroit: [61, 69, 46, 65], boston: [61, 67, 46, 63] };
const HUM_DROP = 10, HUM_FLOOR_DROP = 10; for (const k in WXC) { WXC[k][1] -= HUM_DROP; WXC[k][3] -= HUM_FLOOR_DROP; WXC[k][0] = Math.max(60, WXC[k][0]); WXC[k][2] = Math.max(60, WXC[k][2]); }   /* temp60 2026-12-27 DW: never under 60 F at any field */   /* DW 12-20: every field's default humidity 10 lower (same as game v708) */
/* def7260 2026-12-30 (DW: "the defaults for all fields should be 72 degrees and 60 percent humidity"): every field starts at WX_DEF, the domes too. The table now only gives the lowest temperature and humidity a field allows. Same in js/batter-screen.js (wxRoll).
   WXO = the old defaults: wxNew turns a remembered setup that only held the field's old default into the new one; a value the maker picked himself stays. w60 = saved since. */
const WX_DEF = [72, 60], WXO = {}; for (const k in WXC) { const c = WXC[k]; WXO[k] = c.slice(); c[0] = WX_DEF[0]; c[1] = WX_DEF[1]; c[3] = Math.min(WX_DEF[1], c[3]); }
const wxCityOf = pk => { const k = PCITY[String(pk || '').replace(/Real$/, '').replace(/\d+$/, '')]; return WXC[k] ? k : 'viera'; };
const wxNew = s => { if (!s || s.w60 || s.temp == null) return s; const o = WXO[wxCityOf(s.park)]; return { ...s, temp: +s.temp === o[0] ? WX_DEF[0] : s.temp, hum: s.hum == null || [50, o[1], o[3]].includes(+s.hum) ? WX_DEF[1] : s.hum }; };
const domeHum = h => h != null && +h === 50 ? 50 : WX_DEF[1];   /* an event saved in a dome before Dec 30 plays out at 50% */
const PCITY = { ber: 'columbus', ber2: 'columbus', cin: 'cincinnati', cin2: 'cincinnati', lv: 'lasvegas', lv2: 'lasvegas', pif: 'sherbrooke', fod: 'dyersville', wds: 'mauston', mai: 'brooklyn', jack: 'sandiego', polo: 'newyork', swe: 'euless', swe2: 'euless', night: 'viera', cle: 'cleveland', cleReal: 'cleveland', fen: 'boston', atl: 'atlanta', dea: 'evansville', ana: 'anaheim', arl: 'arlington', aub: 'chicago', bak: 'philadelphia', ben: 'detroit', tig: 'detroit', tig2: 'detroit', cen: 'philadelphia', colt: 'houston', com: 'chicago', cms: 'philadelphia', cro: 'cincinnati', wvc: 'saratoga', cs: 'orlando', ssp: 'maryville', llp: 'yaphank', osc: 'orlando', grif: 'washington' };
const DOME = pk => /^(hou|tor|tok|met|pap)/.test(String(pk || ''));   /* DW 12-20: domes = no wind, always 72°F / 60% (Houston, Toronto) */
const PWX = pk => { pk = String(pk || ''); if (DOME(pk)) return [...WX_DEF, ...WX_DEF, true]; return WXC[wxCityOf(pk)]; };
const wxHeavy = w => 0.0006 * (w[0] - 70) + 0.0012 * (w[1] - 40) >= 0.06;   /* hotwx 2026-12-29 (DW: "Keep it, but warn everyone"): the same sum as weatherMul in js/field3d.js; 0.06 = about 20 ft off a homer */
const wxHot = st => !!st && st.wind !== 'city' && st.temp != null && wxHeavy(wxShow(st));
const wxShow = st => { const c = PWX(st.park); if (c[4]) return [72, domeHum(st.hum)]; return [Math.max(st.temp == null ? c[0] : st.temp | 0, c[2]), Math.max(st.hum == null ? c[1] : st.hum | 0, c[3])]; };   /* what the game will play */
/* off72 2026-12-28 (DW: "Lets make all the officials 72 degrees"): every OFFICIAL event, the hourlies and the 9 PM, plays at 72 F at every field. */
const OFF_TEMP = 72, off72 = su => Object.assign(su, { temp: OFF_TEMP });
const offForm = () => hrSlotId != null || (editEid ? !!(cur && cur.eid === editEid && (cur.ev || {}).official) : $('cLg').value === 'official');   /* the form is for an OFFICIAL event */
function wxOff(on) { const T = $('cTemp'); let n = $('cOffNote'); if (!n) { n = document.createElement('div'); n.id = 'cOffNote'; n.style.cssText = 'grid-column:1/-1;color:#ffd13a;font-weight:700;margin:2px 0 4px'; n.textContent = '🏆 OFFICIAL events are always 72°F'; $('cWxRow').before(n); }
  n.style.display = on ? '' : 'none'; if (on) { T.dataset.was = T.value; T.value = String(OFF_TEMP); T.disabled = true; $('cTempV').textContent = T.value; } else if (T.dataset.was) { T.value = T.dataset.was; delete T.dataset.was; } }   /* was: his own pick, back when he picks another kind of event */
function wxPark(useAvg) { const c = PWX($('cPark').value), T = $('cTemp'), H = $('cHum'); if (!T || !H) return; const dm = DOME($('cPark').value), of = offForm(); wxOff(false);
  ['cWind', 'cDir', 'cMph', 'cChg', 'cTemp', 'cHum'].forEach(id => { const x = $(id); if (x) x.disabled = dm; });
  let dn = $('cDomeNote'); if (!dn) { dn = document.createElement('div'); dn.id = 'cDomeNote'; dn.style.cssText = 'grid-column:1/-1;color:#ffd13a;font-weight:700;margin:2px 0 4px'; dn.textContent = '🏟 Dome: no wind, always 72°F and 60% humidity'; const w = $('cWind'); (w.closest('div') || w).before(dn); }
  dn.style.display = dm ? '' : 'none';
  if (dm) { $('cWind').value = 'pick'; $('cDir').value = 'calm'; $('cMph').value = '0'; $('cChg').value = '0'; try { $('cWind').onchange(); $('cMph').oninput(); $('cChg').oninput(); } catch (e) { } T.min = '60'; H.min = '10'; T.value = '72'; H.value = '60'; $('cTempV').textContent = '72'; $('cHumV').textContent = '60'; wxWarn(); return; } T.min = String(c[4] ? 60 : c[2]); H.min = String(c[4] ? 10 : c[3]);
  if (useAvg) { T.value = String(c[0]); H.value = String(c[1]); } else { if (+T.value < c[2]) T.value = String(c[2]); if (+H.value < c[3]) H.value = String(c[3]); }
  $('cTempV').textContent = T.value; $('cHumV').textContent = H.value; if (of) wxOff(true); wxWarn(); }
function wxWarn() { try { $('cWxHot').style.display = wxHeavy([+$('cTemp').value, +$('cHum').value]) ? '' : 'none'; } catch (e) { } }   /* hotwx */
const BDEF = pk => /^(tgt|pif|ber)/.test(pk || '') ? 'prom' : /^ssp/.test(pk || '') ? 'hardcore' : /^(dea|swe|cin|lv|llp)/.test(pk || '') ? 'weak' : /^pap/.test(pk || '') ? 'b16' : /^wds/.test(pk || '') ? 'usa' : 'stadium';   /* DW 12-20: Softball World = Classic-M, Toronto = Stadium; 12-23: Las Vegas = Classic-M */   /* same as the game's ballDefault */
const BALL_CARRY = { evil: 3, b650: 3, stadium: 2, hardcore: 2, prom: 1, weak: 0, usa: 0, b16: -1 };   /* carry order only (never shown) */
/* softballs 2026-12-24 (DW): softball fields allow only the Classic-M and Pro-M; Sandy Springs and PIF also allow the Hard Core. Same rule as the game's ballOK (index.html). ballOf = the ball an event really uses. */
/* ballsoon 2026-12-24 (DW): the 11 inch ball shows greyed out in every ball list until it is live (the 16 inch went live 2026-12-29, Papa Magoos only). To put one live, move it from ballsSoon to balls in options.js. */
/* wdsat 2026-12-29 (DW: "save woodside for wednesday at 11 am"): Woodside, the USA ball and their lobby card show from Wed Dec 30 11 AM ET, by the clock; a page left open turns them on by itself. The hourly derbies take Woodside from the next day on, so Wednesday's hours keep their fields */
const WDS_AT = Date.UTC(2026, 11, 30, 16), WDS_HR = Date.UTC(2026, 11, 31, 6); let WDSON = false;
const BSOON = OPTS.ballsSoon || { first: [], last: [] }, SOON = v => (v === 'usa' && !WDSON) || BSOON.first.concat(BSOON.last).some(x => x[0] === v), BALLS_ALL = BSOON.first.concat(OPTS.balls, BSOON.last);
/* papa 2026-12-29 (DW: "Make the 16 inch ball live. Default this field to 16 inch ball and don't allow any other ball"): Papa Magoos Dome and its ball are open to everybody. Not in the hourly derbies until DW says so (hrPlaces, hrPage) */
const USA_I = BALLS_ALL.findIndex(x => x[0] === 'usa'), USA_B = USA_I < 0 ? null : BALLS_ALL.splice(USA_I, 1)[0];
function wdsOn() { if (WDSON) return; WDSON = true; DERBY_FIELDS.push('wds'); if (USA_B) BALLS_ALL.splice(USA_I, 0, USA_B); const f = OPTS.parks.find(x => x[0] === 'wds');
  const put = (id, v, t, after) => { const s = $(id); if (!s || !s.options.length || [...s.options].some(o => o.value === v)) return; const n = [...s.options].find(o => o.value === after), o = new Option(v === 'usa' ? BSHORT(t) : t, v); if (n) n.after(o); else s.add(o); };
  for (const id of ['cPark', 'prPark']) if (f) put(id, 'wds', f[1], 'wvc'); for (const id of ['cBall', 'prBall']) if (USA_B) put(id, 'usa', USA_B[1], (BALLS_ALL[USA_I - 1] || [])[0]); }
if (Date.now() >= WDS_AT) wdsOn(); else { const wt = setInterval(() => { if (Date.now() >= WDS_AT) { clearInterval(wt); wdsOn(); } }, 20000); }
const ballPic = id => { try { const s = typeof id === 'string' ? $(id) : id; window.__ballPick && window.__ballPick(s); } catch (e) { } };
const B16 = (b, pk) => b === 'b16' || /^pap/.test(pk || '');   /* ball16 2026-12-28 (DW): Papa Magoos Dome plays only the 16 inch ball, and no other field has it (same in the game's ballOK) */
const BALLOK = (b, pk) => B16(b, pk) ? b === 'b16' && /^pap/.test(pk || '') : !SOON(b) && (!(SOFTF(pk || '') || /^(llp|tgt|ber)/.test(pk || '')) || b === 'weak' || b === 'usa' || b === 'prom' || (b === 'hardcore' && /^(ssp|pif|ber)/.test(pk || '')));   /* DW 12-25: Columbus (ber) is a baseball field with these three balls, Pro-M to start */
const HNBALL = (b, pk) => BALLOK(b, pk) || (!B16(b, pk) && !SOON(b) && !/^tgt/.test(pk || ''));   /* DW 2026-12-24: Hit Now allows every live ball on every field but Target Smash (same in the game's ballOK) */
const ballOf = st => st.ball && (st.hn ? HNBALL : BALLOK)(st.ball, st.park) ? st.ball : BDEF(st.park);
function ballOpts(ballId, parkId) { const pk = $(parkId).value, s = $(ballId); [...s.options].forEach(o => { o.disabled = !BALLOK(o.value, pk); o.hidden = o.disabled && !SOON(o.value); }); if (!BALLOK(s.value, pk)) s.value = BDEF(pk); ballPic(s); }
const hotBall = st => { const n = b => BALL_CARRY[b] ?? 2; return n(ballOf(st)) > n(BDEF(st.park)); };   /* the picked ball is hotter than this field's own ball */
const coldBall = st => { const n = b => BALL_CARRY[b] ?? 2; return n(ballOf(st)) < n(BDEF(st.park)); };   /* DW 12-24: a lesser ball than this field's own pulses too (ice blue) */
const BSHORT = t => /COR/.test(String(t || '')) ? String(t) : String(t || '').replace(/\s*\(.*$/, '');   /* DW 12-20: COR / compression stay on every ball name */
function fillSetup() {
  let sv = null; try { sv = wxNew(JSON.parse(LS('sbLobbySetup2') || 'null')); } catch (e) { }
  if (!sv) sv = { wind: 'pick', dir: 'calm', mph: 0, chg: 0, same: true, strikes: true, money: true, bonus: true, ann: 'brodie', music: false, crowd: true };   /* DW 2026-12-15 defaults; the user's own picks are kept after that */
  if (!$('cPark').options.length) {
    $('cPark').innerHTML = OPTS.parks.filter(([v]) => !DERBY_FIELDS || DERBY_FIELDS.includes(v) || v === 'cs3').map(([v, t]) => OFFP(v) ? '<option value="' + esc(v) + '" disabled style="color:#777">' + esc(t) + ' (not ready)</option>' : o(v, t)).join('');
    $('cBall').innerHTML = BALLS_ALL.map(([v, t]) => o(v, BSHORT(t))).join('');   /* ballname 2026-12-18 (DW): list the balls by name; the field's own ball is picked for you */
    $('cPark').addEventListener('change', () => { $('cBall').value = BDEF($('cPark').value); ballOpts('cBall', 'cPark'); });
    $('cPitcher').innerHTML = o('', 'Game pitcher (default)') + OPTS.pitchers.map(n => o(n, n)).join('');
    $('cDir').innerHTML = OPTS.wind.filter(([v]) => !/city|random/.test(v)).map(([v, t]) => o(v, t)).join('');
    $('cWind').onchange = () => { show('cPickRow', $('cWind').value === 'pick'); show('cCityRow', $('cWind').value === 'city'); show('cWxRow', $('cWind').value !== 'city'); };
    $('cTemp').oninput = () => { $('cTempV').textContent = $('cTemp').value; wxWarn(); }; $('cHum').oninput = () => { $('cHumV').textContent = $('cHum').value; wxWarn(); };
    $('cMph').oninput = () => $('cMphV').textContent = $('cMph').value;
    $('cChg').oninput = () => $('cChgV').textContent = $('cChg').value;
  }
  const put = (id, v) => { if (v != null && [...$(id).options].some(x => x.value === String(v))) $(id).value = String(v); };
  $('cMoney').checked = !!sv.money; $('cStrikes').checked = !!sv.strikes; $('cExtra').checked = !!sv.extra; $('cBonus').checked = !!sv.bonus; put('cPitches', LS('sbLobbyPitches') || '8');   /* DW 2026-12-10: 8 by default, his own pick remembered */
  put('cTurn', sv.timed ? 't' + tCap(sv.timed) : sv.outs ? 'o' + sv.outs : 'p'); put('cCls', sv.cls || ''); $('cTurn').onchange = () => { const p = $('cTurn').value === 'p'; $('cPitchesBox').style.opacity = p ? '' : '0.35'; }; $('cTurn').onchange(); $('cCls').onchange = () => clsSync(); clsSync();   /* formats 2026-12-20 */
  $('cSame').checked = sv.same !== false; put('cMusic', sv.music ? '1' : '0'); put('cCrowd', sv.crowd === false ? '0' : '1');
  $('cPark').onchange = e => { show('cBonusRow', /^cs/.test($('cPark').value)); show('cBonusNote', /^cs/.test($('cPark').value)); try { if (e) wxPark(true); } catch (er) { } }; $('cExtra').onchange = () => { if ($('cExtra').checked) $('cMoney').checked = false; }; $('cMoney').onchange = () => { if ($('cMoney').checked) $('cExtra').checked = false; };
  put('cPark', 'cs3'); put('cPark', (sv.park && !OFFP(sv.park)) ? pNow(sv.park) : 'cs3'); put('cBall', sv.ball || BDEF($('cPark').value)); ballOpts('cBall', 'cPark'); put('cPitcher', PNM(sv.pitcher)); put('cWind', sv.wind || 'pick'); put('cDir', sv.dir || 'calm');
  if (sv.mph != null) $('cMph').value = sv.mph; if (sv.chg != null) $('cChg').value = sv.chg; if (sv.date) $('cDate').value = sv.date;
  delete $('cTemp').dataset.was; $('cTemp').min = '60'; $('cHum').min = '10';   /* the limits of the field shown before; wxPark below sets this field's */
  if (sv.temp != null) $('cTemp').value = sv.temp; if (sv.hum != null) $('cHum').value = sv.hum;
  $('cMph').oninput(); $('cChg').oninput(); $('cTemp').oninput(); $('cHum').oninput(); $('cWind').onchange(); $('cPark').onchange(); try { fieldStrip('cPark'); } catch (e) { } try { wxPark(sv.temp == null); } catch (e) { }
}
const pkNow = s => String(s || '').replace(/^Deaconess/, 'Evansville');   /* DW 2026-12-27: renamed; finished events keep the old name in the database */
function parkName(st) { try { return ((OPTS.parks.find(x => x[0] === (st || {}).park) || [])[1] || (st || {}).park || '').replace(/\s*\(LF.*$/, ''); } catch (e) { return ''; } }
function windShort(st) { st = st || {}; if (!st.__o && nsOn()) return 'no wind'; if (st.wind === 'city') return 'real weather'; if (st.dir === 'calm' || !st.mph) return 'no wind'; return st.mph + ' mph ' + String((OPTS.wind.find(x => x[0] === st.dir) || [])[1] || st.dir).toLowerCase(); }
function setupText(st, fmtL, tiesL, turnL, pickL) {
  if (!st) return fmtL ? fmtL + '<br>' : ''; if (!st.__o && nsOn()) st = nsCalm(st);
  const nm = (list, v) => ((list.find(x => x[0] === v) || [])[1] || v), park = nm(OPTS.parks, st.park).replace(/\s*\(LF.*$/, '');
  const ball = BSHORT(nm(OPTS.balls, ballOf(st)));
  const wind = (st.rand ? 'Random, ' : '') + (st.wind === 'city' ? 'real weather for ' + st.date : (st.dir === 'calm' || !st.mph ? (st.rand ? 'no wind' : 'No wind') : (st.rand ? nm(OPTS.wind, st.dir).toLowerCase() : nm(OPTS.wind, st.dir)) + ' at ' + st.mph + ' mph')) + (st.wind !== 'city' && st.chg ? ' (it can change once during the event)' : '');
  /* DW 12-22: a ball hotter than the field's own ball pulses */
  const pFull = nm(OPTS.parks, st.park), pD = fDims(pFull);   /* DW 2026-12-17: dimensions on the Field line; hover the name = field picture */
  const L = ['Field: ' + (FIELD_PICS.has(st.park) ? '<span class="fLink" data-fv="' + esc(st.park) + '" data-ft="' + esc(pFull) + '" title="Hover to see the field">' + esc(park) + '</span>' : esc(park)) + (pD ? ' (' + esc(pD) + ')' : ''), 'Ball: ' + (hotBall(st) ? '<b class="hotB" title="A hotter ball than this field normally uses">' + esc(ball) + '</b>' : coldBall(st) ? '<b class="coldB" title="A lesser ball than this field normally uses">' + esc(ball) + '</b>' : esc(ball)), 'Wind: ' + esc(wind), 'Pitcher: ' + esc(PNM(st.pitcher) || 'game pitcher')]; if (fmtL) L.splice(1, 0, fmtL); if (tiesL) L.splice(L.findIndex(x => x.startsWith('Wind: ')) + 1, 0, esc(tiesL));
  /* DW 12-21: "move the number of pitches under the ball then the weather under the number of pitches" */
  const wxL = st.wind !== 'city' && st.temp != null ? (() => { const w = wxShow(st); return 'Weather: ' + w[0] + '°F, ' + w[1] + '% humidity' + (wxHeavy(w) ? ' <b class="hotWx" title="Hot, humid air takes distance off every fly ball. Same for everybody.">Hot and humid: the ball won\'t carry</b>' : ''); })() : null;
  { const bi = L.findIndex(x => x.startsWith('Ball: ')) + 1, add = [turnL ? esc(turnL) : null, wxL].filter(Boolean); L.splice(bi, 0, ...add); if (pickL) { const k = L.findIndex(x => x.startsWith(wxL ? 'Weather: ' : 'Wind: ')); L.splice(k + 1, 0, pickL); } }   /* DW 12-21: Wind right under Ball */   /* DW 12-19: type of tournament 2nd, pulsing */
   /* DW 12-20: as the game plays it (raised to the field's floors) */   /* DW 2026-12-09: one piece of information per line */
  if (st.strikes) L.push('Strikes only'); if (st.money) L.push('Moneyball'); if (st.extra) L.push('Last-ball homer keeps him hitting'); if (st.bonus) L.push('Champ Stadium bonus points');
  return L.join('<br>') + '<br>';
}
/* DW 2026-12-08: Random wind = one of 12 directions, speed weighted toward light wind (0-5 mph 40%, 6-10 30%, 11-15 20%, 16-20 10%),
   picked once when the event is made so every hitter gets the same wind. A lobby derby is like one game: at most ONE big wind change,
   and it starts at a round (so everyone in that round hits in the same wind). The game itself makes no big shift in lobby play (mp=1). */
const WDIRS = { inL: 145, inLC: 158, inC: 180, inRC: -158, inR: -145, rl: -90, lr: 90, outL: -35, outLC: -22, outC: 0, outRC: 22, outR: 35 };
const rndMph = () => { const r = Math.random(), b = r < 0.4 ? 0 : r < 0.7 ? 1 : r < 0.9 ? 2 : 3; return b === 0 ? Math.floor(Math.random() * 6) : 5 * b + 1 + Math.floor(Math.random() * 5); };
function windRandom(st) {
  const keys = Object.keys(WDIRS), pick = a => a[Math.floor(Math.random() * a.length)];
  if (st.wind === 'rand') { st.wind = 'pick'; st.rand = true; st.dir = pick(keys); st.mph = rndMph(); st.chg = 20; }
  if (st.wind === 'pick' && st.dir !== 'calm' && st.chg > 0 && Math.random() < 0.5) {
    const a0 = WDIRS[st.dir], far = keys.filter(k => { const d = Math.abs(((WDIRS[k] - a0) % 360 + 540) % 360 - 180); return d >= 45; });
    st.shift = { round: 2 + Math.floor(Math.random() * 2), dir: pick(far), mph: Math.max(0, Math.min(20, st.mph + (Math.random() < 0.5 ? -1 : 1) * (4 + Math.floor(Math.random() * 7)))) };
  }
}
/* samepitch 2026-12-21 (DW: "Same pitches for everyone" was checked, but every player's game rolled its own): the round's shared pitches, the same for
   every player in the event. The counted ones come in each player's own order, so nobody can copy an earlier hitter; the ones after that (free takes,
   earned extra pitches) come in the same order for all. A rejoined turn starts after the pitches it already used. */
/* turnguard 2026-12-22 (DW: "someone could exploit it as a cheat"): leaving or reloading mid-turn never gives a pitch back. The game keeps the turn and the pitch in
   the air in sbTurnG (js/home-screen.js, same tgRes); here a reopened turn starts from that count when it is ahead of the board. sbTurnB = {k key, b score before this launch, n pitches given}. */
const tgRes = (p, e) => { if(e.w){ p.wu=Math.max(p.wu|0,(e.wu|0)+1); return p; } p.pn=e.pn; p.pts=(p.pts|0)+(e.pts|0);
    if(e.sg){ p.sw=(p.sw|0)+1; p.sws=(p.sws|0)+1; if(e.hr){ p.hr=(p.hr|0)+1; p.hd=(p.hd|0)+(e.ft|0); p.long=Math.max(p.long|0,e.ft|0); if(e.m) p.mb=(p.mb|0)+1; if(e.ct) p.ct=(p.ct|0)+1; } if(e.fd) p.far=Math.max(p.far|0,e.fd|0); }
    else { p.tkAll=(p.tkAll|0)+1; if(p.ext){} else if((p.tk|0)>=2) p.sw=(p.sw|0)+1; else p.tk=(p.tk|0)+1; }
    return p; };
const tgSame = (x, y) => { const a = String(x || '').split('/'), b = String(y || '').split('/'); return x === y || (a.length === b.length && a.length > 3 && a.every((v, i) => i === 3 ? Math.abs((+v || 0) - (+b[3] || 0)) < 15000 : v === b[i])); };
function tgPrev(key, hitter, G, B0) { try { const g = JSON.parse(G || LS('sbTurnG') || 'null'), t = JSON.parse(B0 || LS('sbTurnB') || 'null'); if (!g || !t || !g.p || g.k !== t.k || !tgSame(t.k, key) || g.h !== hitter) return null;
  const p = g.p, e = g.e, n0 = t.n | 0; if (e) { tgRes(p, e); if (t.x && e.hr && (p.sw | 0) >= n0 + (p.ext | 0)) p.ext = (p.ext | 0) + 1; }
  const B = t.b || { pts: 0, hr: 0, sw: 0, long: 0, hd: 0, mb: 0 }, tot = { pts: B.pts + (p.pts | 0), hr: B.hr + (p.hr | 0), sw: B.sw + (p.sw | 0), long: Math.max(B.long, p.long | 0), hd: B.hd + Math.round(p.hd || 0), mb: (B.mb | 0) + (p.mb | 0), ct: (B.ct | 0) + (p.ct | 0), far: Math.max(B.far | 0, p.far | 0) };
  return { p, tot, ft: (e && e.hr && e.ft) | 0, tk: p.tk | 0, wu: tot.sw > 0 ? 2 : p.wu | 0, over: !t.l && (p.sw | 0) >= n0 + (p.ext | 0) }; } catch (e) { return null; } }
/* clockhold 2026-12-29 (Dustincruise23, a Timed final): seconds left on the clock of a turn cut off on this device, from sbTurnL (js/home-screen.js, same sum there). The pitch he had in the air costs its 5 seconds. */
function tgClock(key, hitter) { try { const l = JSON.parse(LS('sbTurnL') || 'null'); return l && l.h === hitter && tgSame(l.k, key) ? Math.min(l.l, l.p - 5000) / 1000 : null; } catch (e) { return null; } }
function pitchSet(round, slot, pitches, done) {
  const st = ((cur && cur.data && cur.data.config) || {}).setup || {}; if (!cur || st.same === false || st.seed) { LS('sbDbSet', null); return; }
  const long = /^\d+$/.test(String(round)) && turnOf(st), B = long ? 10 : Math.max(1, pitches | 0), n = long ? 60 : B + 12, k = cur.eid + '|' + round + '|';
  const all = Array.from({ length: n }, (_, i) => 1 + dcHash(k + 'p' + i) % 2000000000), out = [];
  for (let b = 0; b < n; b += B) { const a = all.slice(b, b + B); if (long || !b) { const R = dcRng(dcHash(k + slot + '|' + b)); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } } out.push(...a); }
  LS('sbDbSet', JSON.stringify(out.slice(done | 0))); }
/* newswing 2026-12-23 (DW): from NS_T on, derbies use the new swing (js/new-swing.js) with no wind. An event that started before then finishes with "The Original Swing" (state.nsw = 0), and so does that day's Daily Challenge. */
const NS_T = Date.UTC(2026, 11, 23, 21, 30), nsOn = () => hrNow() >= NS_T;
const nsCalm = st => { const o = Object.assign({}, st, { wind: 'pick', dir: 'calm', mph: 0, chg: 0 }); delete o.shift; delete o.rand; return o; };
function nsEv(d, ev) { const s = (d && d.state) || {}; if (s.nsw != null) return !!s.nsw; if ((s.round ?? -1) < 0) return nsOn(); return Math.max(+((ev || {}).created) || 0, +((ev || {}).startAt) || 0) >= NS_T; }
function applySetup(st, round, ns) { LS('sbSwU', me && me.uid || null);
  if (!st) return;
  if (ns == null) ns = !!(cur && nsEv(cur.data, cur.ev)); if (ns && !st.hnWind) st = nsCalm(st); LS('sbNewSw', ns && !st.pure ? '1' : '0'); LS('sbFbf', st.hn && st.fbf && ns && !st.pure && amMod() ? '1' : null);   /* finalbase 2027-01-01: see fbRow */
  if (st.shift && st.wind !== 'city' && (parseInt(round) || 0) >= st.shift.round) st = Object.assign({}, st, { dir: st.shift.dir, mph: st.shift.mph });
  LS('sbPark', (st.park && !OFFP(st.park)) ? st.park : 'cs3');
  LS('sbBall', st.ball ? ballOf(st) : null);
  if (st.wind === 'city') { LS('sbWind', 'city'); LS('sbWxDate', st.date || null); }
  else { LS('sbWind', st.dir || 'calm'); LS('sbWindPick', st.dir || 'calm'); try { sessionStorage.setItem('sbHomeWind', JSON.stringify({ mph: st.mph | 0, chg: st.chg | 0 })); } catch (e) { } }
  LS('sbLbTemp', st.wind !== 'city' && st.temp != null ? String(st.temp) : null); LS('sbLbHum', st.wind !== 'city' && st.hum != null ? String(st.hum) : null);   /* DW 2026-12-17 */
  LS('sbDbPitcher', PNM(st.pitcher) || null); LS('sbDbFmt', 'rounds'); LS('sbDbSame', '1');
  try { const T = {}; TURNKEYS.forEach(k => { T[k] = LS(k) ?? null; }); T.__hw = st.wind === 'city' ? null : JSON.stringify({ mph: st.mph | 0, chg: st.chg | 0 }); sessionStorage.setItem('sbTurnSet', JSON.stringify(T)); } catch (e) { }   /* turnset 2026-12-29 (DW): this turn's own field, ball, weather, wind and pitcher; the game reads these (top of index.html), so another tab can't change them */
  LS('sbDbMoney', st.money ? '1' : '0'); LS('sbDbStrikes', st.strikes ? '1' : null); LS('sbDbExtra', st.extra ? '1' : '0'); LS('sbDbBonus', st.bonus ? '1' : '0');
  if (st.same === false) LS('sbDbSame', '0');
  LS('sbAnnBrodie', '1');   /* everyword 2026-12-23 (DW): always Brodie, also in events made with the old 'Browser voice' choice */ LS('sbMusic', st.music ? '1' : '0'); LS('sbCrowd', st.crowd === false ? '0' : '1');   /* DW 2026-12-08 */
  LS('sbDbOuts', st.outs ? String(st.outs | 0) : null); LS('sbDbTimed', st.timed ? String(tCap(st.timed)) : null); LS('sbDbSeed', st.seed ? String(st.seed | 0) : null); LS('sbDbSet', null);   /* formats 2026-12-20 */
  LS('sbPureEv', st.pure && me ? JSON.stringify({ build: { ...(myHitter() || {}), uid: me.uid } }) : null);   /* pureev 2026-12-22: a Perfect Swing event: the game uses the player's own hitter and the Perfect Swing rules (js/pure-swing.js); goes along to anyone watching */
  LS('sbDbDist', st.dist ? '1' : null);   /* distchal 2026-12-21: the game's box shows total and average feet */
  LS('sbDbLong', st.lball ? '1' : null);   /* longball 2026-12-27: the game measures every fair ball by its projected distance and the box shows the longest */
}

/* ---------- rounds: the bracket line, every finished round's results, and where I stand ---------- */
/* ---------- leagues (DW 2026-12-10): the creator names a league; each finished league event adds to its standings ---------- */
let myLeagues = {}, lgWant = null;   /* lgWant: the league picked by "New event in this league" */
async function lgFill() {
  const sel = $('cLg'); let L = {}; try { L = (await get(ref(db, 'userLeagues/' + me.uid))).val() || {}; } catch (e) { }
  myLeagues = L; const own = Object.entries(L).filter(([, v]) => v && v.own);
  sel.innerHTML = '<option value="practice">Practice Event (no ratings)</option><option value="">HR Derby (counts for your unofficial rating)</option>' + (pureEvOK() ? '<option value="pure" style="color:#6dff8a;font-weight:700">Perfect Swing, Video Game Mode (counts for your Perfect Swing rating)</option>' : '') +
    '<option value="official"' + (amOwner ? '' : ' disabled style="color:#777"') + '>DW\'s Official Home Run Derby (counts for your Official HR Derby Rating)' + (amOwner ? '' : ' (admins only)') + '</option>' + own.map(([k, v]) => '<option value="' + esc(k) + '">League: ' + esc(v.name || '') + '</option>').join('') + '<option value="new">＋ New league…</option>';
  const last = lgWant || LS('sbLobbyLg'); lgWant = null; sel.value = last === 'practice' ? 'practice' : (last === 'official' && amOwner) ? 'official' : last && L[last] && L[last].own ? last : '';
  sel.onchange = ev => { pureKind(); hideDef(); try { poSync(); off20Tick(!!ev); } catch (e) { } $('cLgNameRow').style.display = sel.value === 'new' ? '' : 'none'; if (sel.value === 'new') $('cLgName').focus(); if (!editEid && hrSlotId == null) try { wxPark(); } catch (e) { } /* off72 */ }; sel.onchange();
  if (sel.value === 'practice' && !editEid && hrSlotId == null) { const all = LS('sbLobbyHitAll'), l = evJ(EVH, []); document.querySelectorAll('.cH').forEach(x => { if (PRAC_ONLY.has(x.value) && !x.disabled && (all || l.includes(x.value))) x.checked = true; }); }   /* evkeep: hitters only practice events may use were cleared before the kind of event was known */
}
/* final places for any event type: bracket places, else by the last round each hitter reached */
/* DW 2026-12-16: Export results after an event (CSV for a spreadsheet) */
function exportCsv() { if (!cur) return; const ev = cur.ev || {}, d = cur.data || {}, st = d.state || {}, players = d.players || {}, assign = d.assign || {}, plan = st.plan || [];
  let place = {}; try { place = finalPlaces(d, st); } catch (e) { }
  const q = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const nm = (u, x) => u === MACU ? MAC : ((x && x.name) || (players[u] || {}).name || (players[own(u)] || {}).name || u);
  const rows = [['Event', 'Date', 'Round', 'Final place', 'Player', 'Hitter', 'Points', 'Home runs', 'Longest HR (ft)', 'Total HR feet', 'Swings']];
  const date = new Date(ev.created || Date.now()).toLocaleString();
  const keys = Object.keys(d.scores || {}).filter(k => k !== 'draft').sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0) || a.localeCompare(b));
  for (const k of keys) { const sc = d.scores[k] || {}; const mm = /^(\d+)(?:t(\d+))?$/.exec(k); const rn = !mm ? k : (st.cp ? 'Game wave ' + (+mm[1] + 1) : roundName(plan, +mm[1])) + (mm[2] ? ' hit-off ' + mm[2] : '');
    Object.entries(sc).sort((a, b) => PTS(b[1]) - PTS(a[1])).forEach(([u, x]) => rows.push([ev.name || '', date, rn, place[u] ?? place[own(u)] ?? '', nm(u, x), u === MACU ? MAC : (dn(assign[u]) || ''), PTS(x), x.hr | 0, x.long || '', x.hd || '', x.sw | 0])); }
  const blob = new Blob(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (ev.name || 'derby').replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/ +/g, '_') + '_results.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
$('evCsv').onclick = exportCsv;
function finalPlaces(d, st) {
  const out = {};
  if (st.cp) { try { const cp = JSON.parse(JSON.stringify(st.cp)); CP.cpResolve(cp); Object.assign(out, CP.cpFinal(cp));
      /* DW 2026-12-13 (32-player test): brackets only name the top places, so everyone else got no place, no rating and no Leaders row.
         The rest are placed by how late they went out (the later their last game, the better); players out in the same wave share a place. */
      const last = {}; (cp.m || []).forEach((m, i) => { if (m.bye || m.w == null) return; const wv = m.wv != null ? m.wv : i; [m.A, m.B].forEach(u => { if (u && u !== CP.BYE && !String(u).startsWith('~')) last[u] = Math.max(last[u] ?? -1, wv); }); });
      /* finpop: two finalists still to play used to land right behind the places already decided (3rd and 4th known = both shown 5th). No place until their game is over. */
      const still = st.status === 'done' ? [] : (cp.m || []).filter(m => m.w == null && !m.bye).flatMap(m => [m.A, m.B]);
      const rest = Object.keys(last).filter(u => out[u] == null && !still.includes(u)).sort((a, b) => last[b] - last[a]);
      let p = Math.max(1, ...Object.values(out)) + 1, i = 0;   /* DW 12-22: 1st is only ever the bracket's champion. With the final not decided yet, the finalist who played last (WW) was put 1st */
      while (i < rest.length) { let j = i; while (j < rest.length && last[rest[j]] === last[rest[i]]) j++; for (let k = i; k < j; k++) out[rest[k]] = p; p += j - i; i = j; }
    } catch (e) { } }
  else { let p = 1; const plan = st.plan || [];
    for (let r = Math.min(st.round ?? 0, plan.length - 1); r >= 0; r--) { let rows = roundRows(d, st, r);
      /* DW 12-21 (9 PM Official): Kkinney won the title hit-off 4-3, but places came from the final round alone, so Boygina11 (longer HR) was 1st
         and got the fireworks. The championship hit-off now orders the tied players (each hit-off level in turn). */
      if (r === plan.length - 1 && st.tb && st.tb.top) for (let L = 1; L <= st.tb.level; L++) { const g = ((st.hist || {})[r + 't' + L]) || []; if (!g.length) continue;
        const sc = (d.scores || {})[r + 't' + L] || {}, top = rankRows(g.map(u => ({ u, ...(sc[u] || {}) }))).map(x => x.u); rows = top.map(u => rows.find(x => x.u === u) || { u }).concat(rows.filter(x => !g.includes(x.u))); }
      for (const x of rows) if (x.u !== MACU && out[x.u] == null) out[x.u] = p++; } }
  return out;
}
/* outstand 2026-12-24: {entry: place} for everyone whose event is over while it still runs. Rounds: not in this round (or not in the title hit-off). Macenko Challenge: the whole field.
   Brackets: lost and the loser goes nowhere, or his place is decided; players out in the same set of games share a place, the same places finalPlaces gives at the end. */
const inBr = (cp, u) => Object.values(cp.seeds || {}).includes(u);
function outPlaces(d, st) { const out = {}; try {
  if (!st.cp || st.mac) { const fin = finalPlaces(d, st), al = st.mac ? [] : st.alive || []; for (const u in fin) if (u !== CP.BYE && !al.includes(u)) out[u] = fin[u]; return out; }
  if (st.flow) return FL.flowPlaces(st.cp);   /* flow: later games may be over before earlier ones, so a place comes from the bracket itself, not from who is out so far */
  const cp = JSON.parse(JSON.stringify(st.cp)); CP.cpResolve(cp); const named = CP.cpFinal(cp), last = {}, us = Object.values(cp.seeds || {}).filter(u => u && u !== CP.BYE);
  cp.m.forEach((m, i) => { if (m.bye || m.w == null) return; for (const u of [m.A, m.B]) if (u) last[u] = Math.max(last[u] ?? -1, m.wv != null ? m.wv : i); });
  const now = new Set(); for (const id of (st.tb ? st.tb.mids : (cp.waves || [])[st.round]) || []) { const m = cp.m[id]; if (m && !m.bye) { now.add(m.A); now.add(m.B); } }   /* this set's games are still on the board */
  const isOut = u => named[u] != null || cp.kind !== 'rr' && !!outIn(cp, u), gone = us.filter(isOut);
  for (const u of gone) if (!now.has(u)) out[u] = named[u] ?? 1 + us.length - gone.filter(v => named[v] == null && last[v] <= last[u]).length;
  } catch (e) { console.warn('out places', e); } return out; }
async function lgSave(d, st, cfg) {
  if (lgSave.busy === cur.eid) return; lgSave.busy = cur.eid;
  try {
    const places = finalPlaces(d, st), rows = {}, add = (e, k, v) => { const u = own(e); const r = rows[u] = rows[u] || { n: ((d.realPlayers || d.players || {})[u] || {}).name || '?', w: 0, l: 0, pts: 0, hr: 0, long: 0, hd: 0 }; if (k === 'long') r.long = Math.max(r.long, v | 0); else r[k] += v; };
    for (const [k, R] of Object.entries(d.scores || {})) { if (k === 'draft') continue; for (const [e, x] of Object.entries(R || {})) { if (e === MACU || !x) continue; add(e, 'pts', x.pts ?? x.hr ?? 0); add(e, 'hr', x.hr | 0); add(e, 'long', x.long | 0); add(e, 'hd', x.hd || 0); } }
    if (st.cp) for (const m of st.cp.m || []) { if (m.w == null || m.bye || !m.A || !m.B || m.A === CP.BYE || m.B === CP.BYE) continue; const W = m.w === 0 ? m.A : m.B, L = m.w === 0 ? m.B : m.A; add(W, 'w', 1); add(L, 'l', 1); }
    for (const [e, p] of Object.entries(places)) { if (e === CP.BYE) continue; const u = own(e); if (rows[u] && (rows[u].place == null || p < rows[u].place)) rows[u].place = p; }
    const champU = Object.keys(places).find(e => places[e] === 1);
    const res = { name: (cur.ev || {}).name || '', at: serverTimestamp(), fmt: cfg.fmt || 'rounds', kind: 'derby', n: Object.keys(rows).length, champ: st.champ || '', champU: champU ? own(champU) : null, rows };
    await set(ref(db, 'leagueResults/' + cfg.league + '/' + cur.eid), clean(res));
    for (const u of Object.keys(rows)) if (u !== me.uid) await set(ref(db, 'userLeagues/' + u + '/' + cfg.league), { name: cfg.leagueName || '' }).catch(() => { });
    await update(ref(db, 'eventData/' + cur.eid + '/state'), { lgSaved: true });
  } catch (e) { console.warn('league save', e); lgSave.busy = null; }
}
const FMTN = f => f === 'rounds' ? 'Round by Round Knockout' : CP.KINDS[f] || 'Compass bracket';
/* 2026-12-22 (DNGRZ): the league's creator can rename it and edit its waiting event from My leagues */
async function lgMine(lid, status = 'open') { const out = []; await Promise.all(Object.entries(await evOlder()).filter(([, e]) => e && e.host === me.uid && e.status === status && !e.hourly).map(async ([eid, e]) => {
  const c = (await get(ref(db, 'eventData/' + eid + '/config')).catch(() => null))?.val() || {}; if (c.league === lid) out.push([eid, e]); })); return out; }
async function lgRename(lid, name, R) {
  await update(ref(db, 'leagues/' + lid), { name }); await update(ref(db, 'userLeagues/' + me.uid + '/' + lid), { name });
  const us = new Set(); Object.values(R).forEach(e => Object.keys((e || {}).rows || {}).forEach(u => us.add(u))); Object.keys(await lgMem(lid)).forEach(u => us.add(u)); us.delete(me.uid);
  await Promise.all([...us].map(u => update(ref(db, 'userLeagues/' + u + '/' + lid), { name }).catch(() => { })));
  for (const [eid] of await lgMine(lid)) await update(ref(db, 'eventData/' + eid + '/config'), { leagueName: name }).catch(() => { }); }
/* 2026-12-23 (DNGRZ): the creator can delete a league. The league itself goes last: the database only lets its owner clear the other rows while it exists */
async function lgDelete(lid, R) {
  if ((await lgMine(lid, 'running')).length) throw new Error('an event in this league is being played right now. Try again when it is over.');
  for (const [eid] of await lgMine(lid)) await update(ref(db, 'eventData/' + eid + '/config'), { league: null, leagueName: null });   /* a waiting event stays, as a normal derby */
  const us = new Set(); Object.values(R).forEach(e => Object.keys((e || {}).rows || {}).forEach(u => us.add(u))); const M = await lgMem(lid); Object.keys(M).forEach(u => us.add(u)); us.delete(me.uid);
  if (Object.keys(M).length) await remove(ref(db, 'leagueMembers/' + lid));
  await Promise.all([...us].map(u => remove(ref(db, 'userLeagues/' + u + '/' + lid))));
  await Promise.all(Object.keys(R).map(eid => remove(ref(db, 'leagueResults/' + lid + '/' + eid))));
  await remove(ref(db, 'leagues/' + lid)); await remove(ref(db, 'userLeagues/' + me.uid + '/' + lid)); delete lgCnt[lid];
  if (LS('sbLobbyLg') === lid) LS('sbLobbyLg', null); }
/* DW 2026-12-25: every league with how many people are in it; the owner is asked in a private message, yes or no, if it is open for sign-ups, and his answer opens or locks it.
   leagues/<id>/open = true (open) / false (locked) / missing (not answered yet = locked). leagueMembers/<id>/<player> = { n, at }: who signed up.
   Locked (DW 12-25: members only) = nobody new signs up AND only people in leagueMembers, or the owner, can join its events (the database rules check it too).
   When an owner locks it, everyone who already played in it is put on the list first. He can add and remove people himself. Not answered yet = no sign-ups, events as before. */
let lgCnt = {};   /* people and events per league, kept 5 minutes so opening the list again does not read every result again */
const lgMem = lid => get(ref(db, 'leagueMembers/' + lid)).then(s => s.val() || {}, () => ({}));
const lgPeopleN = (lg, R, M) => { const us = new Set(Object.keys(M)); if (lg.owner) us.add(lg.owner); if (lg.open !== false) Object.values(R).forEach(e => Object.keys((e || {}).rows || {}).forEach(u => us.add(u))); return us.size; };
const lgPeople = (lg, R, M) => { const n = lgPeopleN(lg, R, M); return n + (n === 1 ? ' person' : ' people'); };
const lgStat = lg => lg.open === true ? '<b style="color:#7dffa8">Open</b>' : lg.open === false ? '<b style="color:#ffb3b3">🔒 Locked</b>' : '<span class="muted">Not open yet</span>';
const lgJoinBtn = (lid, lg, mine) => mine ? '<button data-lgout="' + esc(lid) + '" title="You are signed up. Click to leave this league">✓ Signed up (leave)</button>' : lg.open === true ? '<button class="go" data-lgin="' + esc(lid) + '" title="Sign up for this league">Sign up</button>' : '<span class="muted">🔒 Closed to new players</span>';
const lgErrT = e => /permission/i.test(String((e && e.message) || e)) ? 'this league is locked' : String((e && e.message) || e).slice(0, 80);
const lgPut = async (lid, u, n) => { await set(ref(db, 'leagueMembers/' + lid + '/' + u), { n, at: serverTimestamp() }); };
async function lgSetOpen(lid, on) {
  if (!on) { const [R, M] = await Promise.all([get(ref(db, 'leagueResults/' + lid)).then(s => s.val() || {}), lgMem(lid)]), us = new Set(); Object.values(R).forEach(e => Object.keys((e || {}).rows || {}).forEach(u => us.add(u))); us.delete(me.uid);
    await Promise.all([...us].filter(u => !M[u]).map(async u => { const n = (await get(ref(db, 'users/' + u + '/name')).catch(() => null))?.val(); if (n) await lgPut(lid, u, n).catch(e => console.warn('league member', n, e)); })); }
  delete lgCnt[lid]; await update(ref(db, 'leagues/' + lid), { open: !!on }); if (lgAsk[lid]) lgAsk[lid].open = !!on; }
/* may I play in this event? Only a league its owner locked says no */
async function lgMayPlay(cfg) { if (!cfg || !cfg.league) return true; const lg = (await get(ref(db, 'leagues/' + cfg.league)).catch(() => null))?.val(); if (!lg || lg.open !== false || lg.owner === me.uid) return true;
  return !!(await get(ref(db, 'leagueMembers/' + cfg.league + '/' + me.uid)).catch(() => null))?.exists(); }
async function lgAddName(lid, name, typed) { const k = ukey(typed); if (k.length < 2) throw new Error('Type a username first.'); const u = (await get(ref(db, 'usernames/' + k))).val(); if (!u) throw new Error('No player has that username.');
  if (u === me.uid) throw new Error('This is your league, you are always in it.'); const n = (await get(ref(db, 'users/' + u + '/name'))).val() || typed; await lgPut(lid, u, n); await set(ref(db, 'userLeagues/' + u + '/' + lid), { name }); delete lgCnt[lid]; return n; }
function lgJoinWire(box, all, redraw) {
  const run = (b, f, msg) => { b.disabled = true; f().then(() => { toast(msg); redraw(); }, e => { b.disabled = false; toast('That did not work: ' + lgErrT(e) + '.'); }); };
  box.querySelectorAll('[data-lgin]').forEach(b => b.onclick = () => { const k = b.dataset.lgin, lg = all[k] || {};
    run(b, async () => { await set(ref(db, 'leagueMembers/' + k + '/' + me.uid), { n: me.name, at: serverTimestamp() }); await set(ref(db, 'userLeagues/' + me.uid + '/' + k), { name: lg.name || '' }); delete lgCnt[k]; }, 'You are signed up for ' + (lg.name || 'the league') + '.'); });
  box.querySelectorAll('[data-lgout]').forEach(b => b.onclick = () => { const k = b.dataset.lgout, lg = all[k] || {}; if (!confirm('Leave the league "' + (lg.name || '') + '"?' + (lg.open === true ? '' : ' It is locked, so only its owner can put you back in.'))) return;
    run(b, async () => { await remove(ref(db, 'leagueMembers/' + k + '/' + me.uid)); const R = (await get(ref(db, 'leagueResults/' + k))).val() || {}; if (!Object.values(R).some(e => ((e || {}).rows || {})[me.uid])) await remove(ref(db, 'userLeagues/' + me.uid + '/' + k)); delete lgCnt[k]; }, 'You left ' + (lg.name || 'the league') + '.'); }); }
async function lgAllDraw() {
  const el = $('lgAll'); let A = {}; try { A = (await get(ref(db, 'leagues'))).val() || {}; } catch (e) { el.innerHTML = '<div class="muted">Could not load the leagues. Close this and try again.</div>'; return; }
  try {
    const now = Date.now(), L = await Promise.all(Object.entries(A).filter(([, v]) => v && v.name).map(async ([k, lg]) => { let c = lgCnt[k];
      if (!c || now - c.t > 300e3) { const [R, M, nm] = await Promise.all([get(ref(db, 'leagueResults/' + k)).then(s => s.val() || {}), lgMem(k), get(ref(db, 'users/' + lg.owner + '/name')).then(s => s.val(), () => null)]); c = lgCnt[k] = { t: now, n: lgPeopleN(lg, R, M), ev: Object.keys(R).length, mine: !!M[me.uid], by: nm || lg.ownerName || '?' }; }
      return { k, lg, ...c }; }));
    if ($('lgAll') !== el) return;
    L.sort((a, b) => (b.lg.open === true) - (a.lg.open === true) || b.n - a.n || String(a.lg.name).localeCompare(b.lg.name));
    el.innerHTML = L.length ? '<div style="overflow-x:auto"><table><thead><tr><th>League</th><th class="n" title="Everyone who signed up or played in it, and the owner">People</th><th>Sign-ups</th></tr></thead><tbody>' + L.map(x => '<tr><td><button class="lgPick" data-l="' + esc(x.k) + '" title="Open this league\'s standings">' + esc(x.lg.name) + '</button><div class="muted" style="font-size:13px;margin-top:3px">run by ' + cuN(x.lg.owner, x.by) + ' · ' + x.ev + ' event' + (x.ev === 1 ? '' : 's') + '</div></td><td class="n">' + x.n + '</td><td>' + lgStat(x.lg) + (amMod() && typeof x.lg.open !== 'boolean' ? '<div class="muted" style="font-size:12px" title="Moderators only see this">owner has not answered</div>' : '') +
      (x.lg.owner === me.uid ? ' <span class="muted">(yours)</span>' : x.mine || x.lg.open === true ? '<div style="margin-top:4px">' + lgJoinBtn(x.k, x.lg, x.mine) + '</div>' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="muted">No leagues yet.</div>';
    el.querySelectorAll('.lgPick').forEach(b => b.onclick = () => lgOpen(b.dataset.l)); lgJoinWire(el, A, () => { if ($('lgAll')) lgOpen(null); });
  } catch (e) { console.warn('league list', e); el.innerHTML = '<div class="muted">Could not load the leagues. Close this and try again.</div>'; } }
/* the question to the owner, in the same place and look as a private message (pmTick): main lobby page only, one league at a time, stays until Yes or No. New leagues are asked too */
let lgAsk = {}, lgAskFor = '';
function lgAskTick() { if (BG || SIM || !me || !me.uid || !me.name) return;
  if (lgAskFor !== me.uid) { const u = lgAskFor = me.uid; lgAsk = {};
    onValue(ref(db, 'userLeagues/' + u), async s => { const O = Object.entries(s.val() || {}).filter(([, v]) => v && v.own).map(([k]) => k), out = {};
      await Promise.all(O.map(async k => { const lg = (await get(ref(db, 'leagues/' + k)).catch(() => null))?.val(); if (lg && lg.owner === u) out[k] = lg; })); if (u === me.uid) lgAsk = out; }, () => { }); }
  const box = $('lgAskBox'), can = !playing && !cur && !hrPrac && !$('vLobby').classList.contains('hide') && !$('pmBox'), L = Object.entries(lgAsk).filter(([, l]) => typeof l.open !== 'boolean');
  if (!can || !L.length) { if (box) box.remove(); return; }
  if (box && L.some(([k]) => k === box.dataset.id)) return;
  if (box) box.remove(); const [id, lg] = L[0], b = document.createElement('div'); b.id = 'lgAskBox'; b.dataset.id = id; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Private message');
  b.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:16px';
  b.innerHTML = '<div style="background:#0f1722;border:2px solid #ffd13a;border-radius:14px;color:#fff;padding:18px 20px;width:min(500px,100%);max-height:88vh;overflow:auto;font:16px Barlow,system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.7)">' +
    '<div style="font-size:21px;font-weight:800;color:#ffd13a">✉ Private message from DW</div><div class="muted" style="font-size:13px;margin:2px 0 10px">Only you can see this</div>' +
    '<div style="line-height:1.4;overflow-wrap:anywhere">Do you want your league <b>' + esc(lg.name || '') + '</b> open for registration?<br><br><b>Yes</b>: anyone can sign up for it from the Leagues list.<br><b>No</b>: it is locked. Nobody new can sign up, and only people already in it can play in its events. You can add people yourself.<br><br><span class="muted">You can change this any time: Leagues, then your league.</span></div>' +
    '<div style="display:flex;align-items:center;gap:12px;margin-top:14px"><button class="go" data-a="1" style="padding:9px 34px;font-weight:800">Yes</button><button data-a="0" style="padding:9px 34px;font-weight:800">No</button><span class="muted lgAskE" style="font-size:13px"></span></div></div>';
  b.querySelectorAll('[data-a]').forEach(x => x.onclick = async () => { const on = x.dataset.a === '1', bs = b.querySelectorAll('button'); bs.forEach(y => y.disabled = true);
    try { await lgSetOpen(id, on); b.remove(); toast((lg.name || 'Your league') + (on ? ' is open for sign-ups.' : ' is locked.')); if (!$('mLg').classList.contains('hide')) lgOpen($('mLgB').dataset.l || null); setTimeout(lgAskTick, 50); }
    catch (e) { bs.forEach(y => y.disabled = false); b.querySelector('.lgAskE').textContent = 'Not saved: ' + String((e && e.message) || e).slice(0, 80); } });
  document.body.appendChild(b); }
setInterval(() => { try { lgAskTick(); } catch (e) { } }, 1000);
async function lgTools(lid, lg, R) {
  if (lg.owner !== me.uid) return; const evs = await lgMine(lid), box = document.createElement('div'); if ($('mLgB').dataset.l !== lid) return;
  box.id = 'lgTools'; box.style.cssText = 'border:1px solid var(--line);border-radius:8px;padding:10px;margin-bottom:10px';
  box.innerHTML = '<label for="lgNm">League name</label><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="lgNm" maxlength="40" autocomplete="off" style="flex:1;min-width:180px" value="' + esc(lg.name || '') + '"><button id="lgNmGo">Save name</button></div><div class="err" id="lgErr"></div>' +
    '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px"><span style="flex:1;min-width:200px">Sign-ups: ' + lgStat(lg) + ' <span class="muted">' + (lg.open === true ? 'Anyone can sign up.' : lg.open === false ? 'Only people in the league can play in its events.' : 'Nobody can sign up until you open it.') + '</span></span><button id="lgOpenGo"' + (lg.open === true ? '' : ' class="go"') + '>' + (lg.open === true ? '🔒 Lock sign-ups' : '✅ Open sign-ups') + '</button>' + (typeof lg.open === 'boolean' ? '' : '<button id="lgLockGo">🔒 Lock it</button>') + '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><input id="lgAddN" autocomplete="off" maxlength="24" style="flex:1;min-width:160px" placeholder="Username to add" title="Put a player in this league, open or locked"><button id="lgAddGo">Add player</button></div>' +
    (evs.length ? evs.map(([eid, e]) => '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px"><span style="flex:1;min-width:160px"><b>' + esc(e.name || '') + '</b> <span class="muted">waiting to start</span></span><button data-lo="' + eid + '">Open</button><button class="go" data-le="' + eid + '">✏ Edit event</button></div>').join('')
      : '<div class="muted" style="margin-top:8px">No event is waiting to start in this league.</div>') +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="go" id="lgNewEv" title="Create an event that counts in this league\'s standings">➕ New event in this league</button><button id="lgDel" style="color:#ffb3b3" title="Delete this league and its standings">🗑 Delete league</button></div>';
  $('mLgB').prepend(box);
  box.querySelectorAll('[data-lo]').forEach(b => b.onclick = () => { show('mLg', false); tryJoin(b.dataset.lo); });
  box.querySelectorAll('[data-le]').forEach(b => b.onclick = () => { show('mLg', false); editFrom(b.dataset.le); });
  if ($('lgLockGo')) $('lgLockGo').onclick = async () => { $('lgLockGo').disabled = true; try { await lgSetOpen(lid, false); toast('The league is locked.'); lgOpen(lid); } catch (e) { $('lgErr').textContent = 'Could not save it: ' + e.message; $('lgLockGo').disabled = false; } };
  $('lgAddGo').onclick = async () => { $('lgAddGo').disabled = true; $('lgErr').textContent = ''; try { const n = await lgAddName(lid, lg.name || '', $('lgAddN').value.trim()); toast(n + ' is in the league.'); lgOpen(lid); } catch (e) { $('lgErr').textContent = e.message; $('lgAddGo').disabled = false; } };
  $('lgAddN').onkeydown = e => { if (e.key === 'Enter') $('lgAddGo').click(); };
  $('mLgB').querySelectorAll('[data-lgrm]').forEach(b => b.onclick = async () => { if (!confirm('Take ' + b.dataset.n + ' out of the league?')) return; b.disabled = true; try { await remove(ref(db, 'leagueMembers/' + lid + '/' + b.dataset.lgrm)); delete lgCnt[lid]; lgOpen(lid); } catch (e) { $('lgErr').textContent = 'Could not save it: ' + e.message; b.disabled = false; } });
  $('lgOpenGo').onclick = async () => { $('lgOpenGo').disabled = true; try { await lgSetOpen(lid, lg.open !== true); toast(lg.open === true ? 'Sign-ups are locked.' : 'Sign-ups are open.'); lgOpen(lid); } catch (e) { $('lgErr').textContent = 'Could not save it: ' + e.message; $('lgOpenGo').disabled = false; } };
  $('lgNewEv').onclick = async () => { show('mLg', false); await evPull(); lgWant = lid; $('newEv').onclick({}); if ($('mCreate').classList.contains('hide')) lgWant = null; };
  $('lgDel').onclick = async () => { const n = Object.keys(R).length;
    if (!confirm('Delete the league "' + (lg.name || '') + '"? ' + (n ? 'Its standings from ' + n + ' finished event' + (n === 1 ? '' : 's') + ' are erased for everyone. ' : '') + 'This cannot be undone. Player ratings do not change.')) return;
    $('lgDel').disabled = true; try { await lgDelete(lid, R); toast('League deleted.'); if ($('mLgB').dataset.l === lid && !$('mLg').classList.contains('hide')) lgOpen(null); } catch (e) { $('lgErr').textContent = 'Could not delete it: ' + e.message; $('lgDel').disabled = false; } };
  $('lgNmGo').onclick = async () => { const n = $('lgNm').value.trim();
    if (n.length < 2) { $('lgErr').textContent = 'Name your league (2 letters or more).'; return; }
    if (badWords(n)) { $('lgErr').textContent = 'Please keep swear words and rude words out of the league name.'; return; }
    $('lgNmGo').disabled = true; try { await lgRename(lid, n, R); toast('League name saved.'); lgOpen(lid); } catch (e) { $('lgErr').textContent = 'Could not save it: ' + e.message; $('lgNmGo').disabled = false; } }; }
async function lgOpen(lid) { $('mLgB').dataset.l = lid || '';
  $('mLgB').innerHTML = '<div class="muted">Loading…</div>'; show('mLg');
  if (!lid) { show('mLgBack', false); $('mLgT').textContent = 'Leagues';
    let L = {}; try { L = (await get(ref(db, 'userLeagues/' + me.uid))).val() || {}; } catch (e) { }
    const ks = Object.keys(L);
    if ($('mLgB').dataset.l) return;
    $('mLgB').innerHTML = '<h3 class="cond" style="font-size:20px;margin:0 0 6px">My leagues</h3>' + (ks.length ? ks.map(k => '<button class="lgPick" data-l="' + esc(k) + '" style="display:block;margin:6px 0;font-size:17px" title="Open this league\'s standings">' + esc(L[k].name || '?') + (L[k].own ? ' <span class="muted" style="font-size:12px">(yours)</span>' : '') + '</button>').join('')
      : '<div class="muted">No leagues yet. To start one, click Create event and pick "＋ New league…" at the top. Leagues you sign up for or play in show here too.</div>') +
      '<h3 class="cond" style="font-size:20px;margin:16px 0 6px">All leagues</h3><div id="lgAll"><div class="muted">Loading…</div></div>';
    $('mLgB').querySelectorAll('.lgPick').forEach(b => b.onclick = () => lgOpen(b.dataset.l)); return lgAllDraw(); }
  show('mLgBack'); const lg = (await get(ref(db, 'leagues/' + lid)).catch(() => null))?.val() || {}, R = (await get(ref(db, 'leagueResults/' + lid)).catch(() => null))?.val() || {};
  const M = await lgMem(lid); $('mLgT').textContent = '🏆 ' + (lg.name || 'League');
  const evs = Object.values(R).filter(x => x && x.kind !== 'game').sort((a, b) => (b.at || 0) - (a.at || 0)), T = {};
  for (const e of evs) for (const [u, r] of Object.entries(e.rows || {})) { const t = T[u] = T[u] || { u, n: r.n, ev: 0, ti: 0, w: 0, l: 0, pts: 0, hr: 0, long: 0, hd: 0, pl: 0, pc: 0 }; t.n = r.n || t.n; t.ev++; if (r.place === 1) t.ti++; t.w += r.w | 0; t.l += r.l | 0; t.pts += r.pts | 0; t.hr += r.hr | 0; t.long = Math.max(t.long, r.long | 0); t.hd += r.hd || 0; if (r.place) { t.pl += r.place; t.pc++; } }
  const rows = Object.values(T).sort((a, b) => b.ti - a.ti || (b.w - b.l) - (a.w - a.l) || b.w - a.w || b.pts - a.pts || b.hr - a.hr);
  const pct = t => t.w + t.l ? (t.w / (t.w + t.l)).toFixed(3).replace(/^0/, '') : '';
  $('mLgB').innerHTML = '<div class="muted" style="margin-bottom:8px">' + evs.length + ' event' + (evs.length === 1 ? '' : 's') + ' · ' + lgPeople(lg, R, M) + ' in it · run by ' + esc(lg.ownerName || '') + '</div>' +
    (lg.owner && lg.owner !== me.uid ? '<div style="margin-bottom:10px">' + lgJoinBtn(lid, lg, M[me.uid]) + '</div>' : '') +
    '<div style="display:flex;gap:6px;margin-bottom:8px"><button class="go" disabled title="Home Run Derby league stats">Home Run Derby</button><button disabled title="The Game is not in the lobby yet. Game league stats show here once it is.">Game (coming soon)</button></div>' +
    (rows.length ? '<table><thead><tr><th></th><th>Player</th><th class="n" title="Events played">Events</th><th class="n" title="Events won">Titles</th><th class="n" title="Head-to-head games won">W</th><th class="n" title="Head-to-head games lost">L</th><th class="n" title="Win percentage">Pct</th><th class="n" title="Total points">Points</th><th class="n" title="Total home runs">HR</th><th class="n" title="Average home run distance">Avg HR</th><th class="n" title="Longest home run">Longest</th><th class="n" title="Average finish">Avg place</th></tr></thead><tbody>' +
      rows.map((t, i) => '<tr' + (t.u === me.uid ? ' class="me"' : '') + '><td>' + (i + 1) + '</td><td>' + esc(t.n || '?') + '</td><td class="n">' + t.ev + '</td><td class="n">' + t.ti + '</td><td class="n">' + t.w + '</td><td class="n">' + t.l + '</td><td class="n">' + pct(t) + '</td><td class="n">' + t.pts + '</td><td class="n">' + t.hr + '</td><td class="n">' + (t.hr ? Math.round(t.hd / t.hr) + ' ft' : '') + '</td><td class="n">' + (t.long ? t.long + ' ft' : '') + '</td><td class="n">' + (t.pc ? (t.pl / t.pc).toFixed(1) : '') + '</td></tr>').join('') + '</tbody></table>' : '<div class="muted">No finished events in this league yet.</div>') +
    (evs.length ? '<h3 class="cond" style="font-size:20px;margin:14px 0 6px">Events</h3><table><tbody>' + evs.map(e => '<tr><td>' + (e.at ? new Date(e.at).toLocaleDateString() : '') + '</td><td>' + esc(e.name || '') + '</td><td class="muted">' + esc(FMTN(e.fmt)) + ', ' + (e.n | 0) + ' players</td><td>🏆 ' + esc(dnC(e.champ)) + '</td></tr>').join('') + '</tbody></table>' : '') +
    (Object.keys(M).length ? '<h3 class="cond" style="font-size:20px;margin:14px 0 6px">' + (lg.open === false ? 'In this league' : 'Signed up') + ' (' + Object.keys(M).length + ')</h3><div style="line-height:1.9">' + Object.entries(M).sort((a, b) => (a[1].at || 0) - (b[1].at || 0)).map(([u, m]) => cuN(u, m.n) + (lg.owner === me.uid ? ' <button data-lgrm="' + esc(u) + '" data-n="' + esc(m.n) + '" style="padding:0 7px;font-size:12px" title="Take this player out of the league">✕</button>' : '')).join(', &nbsp;') + '</div>' : '');
  lgJoinWire($('mLgB'), { [lid]: lg }, () => lgOpen(lid));
  if ($('mLgB').dataset.l === lid) await lgTools(lid, lg, R);
}
$('myLg').onclick = () => lgOpen(null); $('mLgBack').onclick = () => lgOpen(null); $('mLgX').onclick = () => show('mLg', false);
function roundRows(d, st, r) {
  const sc = (d.scores || {})[r] || {}, who = ((st.hist || {})[r]) || (r === st.round ? st.alive : null) || Object.keys(sc);
  const rows = who.map(u => ({ u, ...(sc[u] || {}) }));
  if (st.mac && r >= (st.plan || []).length && who[0] && !who.includes(MACU)) rows.push({ u: MACU, ...(((sc[who[0]] || {}).mac) || {}) });
  return ffLast(st, r, rankRows(rows));
}
/* this round's part of the rating change, for a round's results table */
const eloRd = (d, st, i, e) => { const L = eloLive(d, st), b = L && L.by[i], u = own(e); return !b || e === MACU ? '' : '<td class="n rtC" title="Rating change from this round">' + (b[u] != null && L.show.has(u) ? eloPM(b[u]) : '') + '</td>'; };
secInit(() => { bkLines(); chatStick($('chat')); }, on => prShow(on));   /* evsec: the bracket's lines can only be measured while it is showing */
/* DW 2026-12-25 (WW: "he pulls the slider for the tournament bracket to the right and it auto pulls the slider back to the left"): every live score
   rebuilt the whole bracket, so its slider started over at the left (and a drag was cut off). Now only the parts that changed are changed; the sliders stay put. */
function bkKeep(box, html) {
  const eid = (cur && cur.eid) || ''; if (box.dataset.eid !== eid || !box.querySelector('.bk')) { box.dataset.eid = eid; box.innerHTML = html; return; }   /* another event, or the first bracket: start fresh */
  box.querySelectorAll('svg.bkSvg').forEach(x => x.remove());   /* the lines are drawn again right after (bkLines) */
  const t = document.createElement('template'); t.innerHTML = html;
  const sync = (a, b) => { const A = [...a.childNodes], B = [...b.childNodes];
    B.forEach((n, i) => { const o = A[i]; if (!o) { a.appendChild(n); return; } if (o.isEqualNode(n)) return;
      if (o.nodeType !== 1 || o.nodeName !== n.nodeName) { o.replaceWith(n); return; }
      for (const x of [...o.attributes]) if (!n.hasAttribute(x.name)) o.removeAttribute(x.name);
      for (const x of n.attributes) if (o.getAttribute(x.name) !== x.value) o.setAttribute(x.name, x.value);
      sync(o, n); });
    A.slice(B.length).forEach(o => o.remove()); };
  sync(box, t.content);
}
function drawBracket(d, st, players, assign, cfg) {
  let box = $('bracket'); if (!box) { box = document.createElement('div'); box.id = 'bracket'; ($('outStand') || $('board').closest('table')).after(box); if ($('brkH')) box.before($('brkH')); }
  const plan = st.plan || [], r = st.round ?? -1;
  if (isBr(cfg.fmt) || st.fmt === 'compass') { bkKeep(box, compassHtml(d, st, players, assign, cfg)); requestAnimationFrame(bkLines); return; }
  if (r < 0) { const n = Object.keys(players).length; const p = (cur && cur.ev && cur.ev.hourly && cfg.fmt === 'rounds' && !cfg.cutPct) ? [n, ...hrHalves(n)].filter((k, i, a) => i === 0 || k < a[i - 1]) : planFor(cfg, n);   /* DW 12-20: hourly rounds halve to a final 4 at the start, not the saved cuts */
    box.innerHTML = n ? '<div class="muted" style="font-size:14px">Bracket if it started now: ' + p.map((k, i) => '<b>' + roundName(p, i) + '</b> ' + k + ' hitter' + (k === 1 ? '' : 's')).join(' → ') + '</div>' : ''; return; }
  box.innerHTML = roundsHtml(d, st, players, assign, cfg);
}
/* Round by Round events: the steps and every finished round (event page, and the results opened from the event history) */
function roundsHtml(d, st, players, assign, cfg) { const plan = st.plan || [], r = st.round ?? -1;
  const steps = (cfg.mac ? plan.concat([2]) : plan).map((k, i) => '<span style="padding:3px 9px;border-radius:6px;margin-right:4px;' + (i === r && st.status !== 'done' ? 'background:var(--gold);color:#111' : i < r || st.status === 'done' && i === r ? 'background:var(--panel2)' : 'border:1px solid var(--line)') + '">' + roundName(plan, i) + ' · ' + k + '</span>').join('→ ');
  let html = '<div style="font-size:14px;margin-bottom:10px">' + steps + '</div>';
  const nm = u => u === MACU ? pl(MAC) + ' <span class="muted">(1990 Steele\'s)</span>' : esc((players[u] || {}).name || '?') + ' <span class="muted">(' + pl(assign[u] || '') + ')</span>';
  for (let i = st.status === 'done' ? r : r - 1; i >= 0; i--) { /* finished rounds, newest first */
    const rows = roundRows(d, st, i), adv = i < r ? (((st.hist || {})[i + 1]) || []) : [];
    html += '<h3 class="cond" style="font-size:19px;margin:10px 0 4px">' + roundName(plan, i) + ' results</h3><table><tbody>' +
      rows.map((x, k) => '<tr' + (own(x.u) === me.uid ? ' class="me"' : '') + '><td>' + (k + 1) + '</td><td>' + nm(x.u) + '</td><td class="n">' + (isLongEv(d) ? '<b>' + ftTxt(farOf(x)) + '</b>' : isDistEv(d) ? '<b>' + ftTxt(hdOf(x)) + '</b> total' : (x.pts ?? x.hr ?? 0) + ' pts') + '</td><td class="n">' + (x.hr | 0) + ' HR' + ctS(x) + '</td><td class="n">' + (isDistEv(d) ? (avgFt(x) ? avgFt(x) + ' ft avg' : '') : x.long ? x.long + ' ft' + (isLongEv(d) ? ' longest HR' : '') : '') + '</td><td>' + (adv.includes(x.u) ? '<b style="color:var(--green)">moved on</b>' : i < r ? '<span class="muted">out</span>' : '') + '</td>' + eloRd(d, st, i, x.u) + '</tr>').join('') + '</tbody></table>';
  }
  return html;
}
function myStatus(d, st, sc, alive, players, ME = me.uid) {
  const r = st.round ?? -1, plan = st.plan || []; if (r < 0 || !players[ME]) return '';
  if (st.fmt === 'compass' && st.cp) return compassMine(d, st, sc, ME);
  const mineSc = sc[ME] || {}, rn = roundName(plan, r);
  if (!alive.includes(ME)) {   /* knocked out earlier: find his last round */
    let last = -1; for (let i = r - 1; i >= 0; i--) if ((((st.hist || {})[i]) || []).includes(ME)) { last = i; break; }
    if (last < 0) return '<div class="muted">You are watching this round.</div>';
    const rows = roundRows(d, st, last), k = rows.findIndex(x => x.u === ME);
    return '<div style="margin-top:6px">Knocked out in ' + roundName(plan, last) + ' (finished #' + (k + 1) + ' of ' + rows.length + '). Stay and watch, or chat.' + BACKLB + '</div>';
  }
  const rows = roundRows(d, st, r), k = rows.findIndex(x => x.u === ME), left = rows.filter(x => !x.done).length;
  if (st.status === 'done' || (d.state || {}).champ) return '';
  if (st.status === 'hitting' && mineSc.done) return '<div style="margin-top:6px"><b>' + rn + ' done:</b> ' + (isLongEv(d) ? 'longest ball ' + ftTxt(farOf(mineSc)) : isDistEv(d) ? ftTxt(hdOf(mineSc)) + ' total (' + (mineSc.hr | 0) + ' HR, ' + avgFt(mineSc) + ' ft average)' : (mineSc.pts ?? mineSc.hr ?? 0) + ' points') + ', #' + (k + 1) + ' of ' + rows.length + ' right now.' + (left ? ' Waiting for ' + left + ' more hitter' + (left === 1 ? '' : 's') + '.' : r < plan.length - 1 ? ' Everyone is done; the host makes the cut next.' : tieNext(d, st) ? ' Tied for first: a hit-off is next.' : ' Everyone is done; the champion is crowned next.') + ((plan[r + 1] | 0) ? ' Top ' + (plan[r + 1] | 0) + ' make ' + roundName(plan, r + 1) + '.' : '') + '</div>';
  if (r > 0 && st.status === 'hitting') return '<div style="margin-top:6px;color:var(--green)"><b>You made ' + rn + '!</b></div>';
  return '';
}

/* ---------- player cards: every hitter name opens his rating card (the cards live in the game) ---------- */
/* pureev 2026-12-22 (DW): Perfect Swing events: everybody hits with his own hitter, so the "hitter" is the player himself (shown as My Hitter) */
const isPureCfg = c => !!((c || {}).setup || {}).pure;
const pureEv = () => !!cur && isPureCfg((cur.data || {}).config);
const pureNm = n => TEAMS.some(([, ns]) => ns.some(x => ukey(x) === ukey(n))) ? n + '\u00a0' : n;   /* a user named like a real player still gets his own hitter */
const hnS = n => n && n !== MAC && pureEv() ? 'My Hitter' : n, hn = n => dn(hnS(n));   /* hnS = for Brodie's lines, hn = for the screen */
function pl(n) { return n && n !== MAC && pureEv() ? '<span title="His own hitter, from Build My Hitter">My Hitter</span>' : n ? '<a class="pcard" data-name="' + esc(n) + '" title="Player card">' + esc(dn(n)) + '</a>' : ''; }
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a.pcard'); if (!a) return;
  e.preventDefault(); e.stopPropagation(); openCard(a.dataset.name);
}, true);
function openCard(name) {
  /* while hitting, the game is already on screen: open the card there */
  if (playing && !SIM) { try { const w = $('game').contentWindow; if (w.__openPlayerCard) { w.__openPlayerCard(name); focusGame(); return; } } catch (e) { } }
  const m = cardFrame(); show('mCard'); const f = $('mCardF'), t0 = Date.now();
  clearInterval(openCard.iv); clearTimeout(openCard.to); $('mCardMsg').textContent = 'Loading the player card…'; f.style.visibility = 'hidden';
  const go = () => { let w = null; try { w = f.contentWindow; } catch (e) { }
    if (m.classList.contains('hide')) return;   /* closed before it came up */
    let up = false; try { up = !!(w && w.__cardReady && w.__openPlayerCard); } catch (e) { }
    if (up) { try { w.__cardList = (TEAMS.find(([, ns]) => ns.includes(name)) || [0, []])[1]; w.__openPlayerCard(name); } catch (e) { } f.style.visibility = ''; $('mCardMsg').textContent = '';
      /* DW 2026-12-16: when the card's own Close is pressed, close this window too */
      let seen = false; openCard.iv = setInterval(() => { try { const pw = w.document.getElementById('pcardWrap'), vis = pw && !pw.hidden;
        if (vis) seen = true; else if (seen) { clearInterval(openCard.iv); show('mCard', false); } if (m.classList.contains('hide')) clearInterval(openCard.iv); } catch (e) { clearInterval(openCard.iv); } }, 150); return; }
    if (Date.now() - t0 < 60000) openCard.to = setTimeout(go, 50); else { $('mCardMsg').textContent = 'The player card did not load. Try again.'; f.removeAttribute('src'); } };
  go();
}
/* cardpage 2026-12-26 (DW: "it takes awhile to load a player page on the computer"): the card used to load the whole game behind it (about 28 MB, then
   the game's own warm-up). card.html has only the card (tools/card_page.py makes it). It starts loading when the mouse rests on a hitter's name. */
function cardFrame() { let m = $('mCard');
  if (!m) { m = document.createElement('div'); m.id = 'mCard'; m.className = 'modal hide';
    m.innerHTML = '<div style="position:relative;width:min(1100px,96vw);height:min(820px,92vh);background:#0b1320;border:1px solid var(--line);border-radius:12px;overflow:hidden"><button id="mCardX" style="position:absolute;right:8px;top:8px;z-index:2">Close</button><div id="mCardMsg" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--dim)">Loading the player card…</div><iframe id="mCardF" title="Player card" style="width:100%;height:100%;border:0;position:relative;visibility:hidden"></iframe></div>';
    document.body.appendChild(m);
    $('mCardX').onclick = () => show('mCard', false);
    m.addEventListener('click', e => { if (e.target === m) show('mCard', false); });
  }
  const f = $('mCardF'); if (!f.getAttribute('src')) f.src = '../card.html?d=' + Math.floor(Date.now() / 36e5); return m; }
document.addEventListener('pointerover', e => { if (playing || e.pointerType !== 'mouse' || $('mCard') || !(e.target.closest && e.target.closest('a.pcard'))) return; clearTimeout(cardFrame.to); cardFrame.to = setTimeout(() => { if (!playing) cardFrame(); }, 150); });


/* ---------- compass bracket view (red, white and blue like the game's) ---------- */
const who = (players, assign, u) => u === MACU ? MAC : u ? '<span class="cu" data-gu="' + esc(u) + '" data-u="' + esc(own(u)) + '" data-n="' + esc((players[u] || {}).name || '') + '">' + esc((players[u] || {}).name || '?') + '</span>' + ' <span class="muted" style="font-size:11px">' + esc(hn(assign[u]) || '') + '</span>' : '';
function tieNote(m) { if (m.ff && !(m.tbs && m.tbs.length)) return m.ff === 3 ? ' (both left: a loss for each)' : m.ff === 2 ? ' (both left)' : ' (won by forfeit: the other hitter left or did not start hitting)';
  if (m.tbs && m.tbs.length) { const k = m.w === 0 ? 0 : 1, sc = m.tbs.map(x => x[k] + '-' + x[1 - k]);   /* DW 12-17: say a forfeit plainly */
  if (m.ff === 3) return ' (both left: double forfeit, a loss for each)';
  if (m.ff) { sc.pop(); const why = m.ff === 2 ? 'neither hitter swung in the 1-minute hit-off, so the higher seed moved on' : 'won by forfeit: the other hitter left or did not swing in the hit-off'; return ' (tied' + (sc.length ? ', hit-off ' + sc.join(', then ') : '') + '; ' + why + ')'; }
  return ' (tied, won the hit-off ' + sc.join(', then ') + (m.far ? ' on the farthest hit' + farTx(m.far, m.w) : '') + ')'; }
  return m.tb === 'hr' ? ' (tie on points, more home runs)' : m.tb === 'long' ? ' (tie, longest home run ' + Math.max(...(m.lg || [0])) + ' ft)' : m.tb === 'avg' ? ' (tie, longer average home run)' : m.tb === 'coin' ? ' (dead even, higher seed)' : ''; }
function gameLine(cp, m, players, assign) {
  const W = m.w === 0 ? m.A : m.B, L = m.w === 0 ? m.B : m.A, ws = (m.sc || [])[m.w], ls = (m.sc || [])[1 - m.w];
  const nm = u => '<span data-gu="' + esc(u) + '">' + esc((players[u] || {}).name || '?') + '</span> (' + esc(hn(assign[u]) || '') + ')';
  return '<div><span class="muted">Game ' + m.g + ' · ' + esc(CP.cpGameName(cp, m)) + ':</span> <span class="w">' + nm(W) + ' ' + (ws ?? 0) + ctG(cp, m, W) + '</span>, ' + nm(L) + ' ' + (ls ?? 0) + ctG(cp, m, L) + tieNote(m) +
    '. <b>' + esc(((players[W] || {}).name || '')) + '</b> ' + CP.cpWinnerGoes(cp, m) + '; ' + esc(((players[L] || {}).name || '')) + ' ' + CP.cpLoserGoes(cp, m) + '.</div>';
}
/* DW 2026-12-24 (player idea): each player's score at the end of his row in the bracket "not end of round but end of them hitting":
   the saved score once the round is over, else his live score as soon as his own turn is done */
function brSc(cp, m, k, curWave, hitting) { const u = k === 0 ? m.A : m.B; if (!u || u === CP.BYE || !m.g) return '';
  const show = v => (isFtEv() ? ftTxt(v) : v) + ctG(cp, m, u);
  if (m.sc && m.sc[k] != null) return show(m.sc[k]);
  const d = (cur && cur.data) || {}, st = d.state || {}; if (!hitting || m.wv !== curWave || st.tb || st.mac) return '';
  const x = ((d.scores || {})[skOf(st)] || {})[u]; return x && x.done ? show(PTS(x)) : ''; }
function rrView(cp, players, assign, curWave, hitting) {
  const nameOf = u => who(players, assign, u), T = CP.cpStandings(cp), avg = t => t.hr ? Math.round(t.hd / t.hr) + ' ft' : '';
  let html = '<table style="margin-bottom:10px"><thead><tr><th></th><th>Player</th><th class="n">W</th><th class="n">L</th><th class="n">HR</th><th class="n">Avg HR</th><th class="n">Points</th></tr></thead><tbody>' +
    T.map((t, i) => '<tr' + (i === 0 && !cp.m.some(m => m.w == null) ? ' style="color:var(--gold);font-weight:700"' : '') + '><td>' + (i + 1) + '</td><td>' + nameOf(t.u) + '</td><td class="n">' + t.w + '</td><td class="n">' + t.l + '</td><td class="n">' + t.hr + '</td><td class="n">' + avg(t) + '</td><td class="n">' + t.pts + '</td></tr>').join('') + '</tbody></table><div class="bk"><div class="sec"><div class="cols">';
  const last = CP.cpLastRd(cp, 'R');
  for (let rd = 1; rd <= last; rd++) { html += '<div class="col"><div class="rh">Round ' + rd + '</div>';
    for (const m of cp.m.filter(m => m.rd === rd)) { if (!m.g) continue; const now = hitting && m.wv === curWave && m.w == null, done = m.w != null;
      const row = k => { const u = k === 0 ? m.A : m.B; return '<div class="gr ' + (done ? (m.w === k && m.ff !== 3 ? 'w' : 'l') : '') + '"><span>' + (u ? nameOf(u) : '') + '</span><span class="s">' + brSc(cp, m, k, curWave, hitting) + '</span></div>'; };
      html += '<div class="gm' + (now ? ' now' : '') + '"><div class="gh">Game ' + m.g + (now ? ' · hitting now' : '') + '</div>' + row(0) + row(1) + '</div>'; }
    html += '</div>'; }
  return html + '</div></div></div>';
}
/* DW 2026-12-17: "Put lines in the bracket that show who is playing who": an elbow line from each game to the game its winner goes to (same section) */
function bkLines() { try { document.querySelectorAll('.bk .cols').forEach(cols => { cols.querySelectorAll(':scope > svg.bkSvg').forEach(x => x.remove());
    const C = cols.getBoundingClientRect(); if (!C.width) return; const sx = cols.scrollLeft, sy = cols.scrollTop, W = cols.scrollWidth, H = cols.scrollHeight; let p = '';
    cols.querySelectorAll('.gm[data-from]').forEach(t => { const T = t.getBoundingClientRect(), tx = T.left - C.left + sx, ty = T.top + T.height / 2 - C.top + sy;
      t.dataset.from.split(',').forEach(g => { const f = cols.querySelector('.gm[data-g="' + g + '"]'); if (!f) return; const F = f.getBoundingClientRect(), fx = F.right - C.left + sx, fy = F.top + F.height / 2 - C.top + sy;
        if (fx >= tx) return; const mx = (fx + tx) / 2; p += '<path d="M' + fx + ' ' + fy + ' H' + mx + ' V' + ty + ' H' + tx + '"/>'; }); });
    if (p) cols.insertAdjacentHTML('afterbegin', '<svg class="bkSvg" width="' + W + '" height="' + H + '">' + p + '</svg>'); }); } catch (e) { } }
addEventListener('resize', () => requestAnimationFrame(bkLines));
function bracketView(cp, players, assign, curWave, hitting) {
  cp = JSON.parse(JSON.stringify(cp)); try { provWins(cp, curWave, hitting); } catch (e) { } CP.cpResolve(cp);   /* DW 2026-12-11: semifinal winners/losers show by name in the next games as soon as they are decided */
  if (cp.kind === 'rr') { return rrView(cp, players, assign, curWave, hitting); }
  const rOf = u => { if (!u || u === MACU || u === CP.BYE) return ''; const x = evR(own(u)); return x != null ? ' <span class="bkR" title="" data-rt="' + evRTip(own(u)) + '">(' + Math.round(x) + ')</span>' : ''; };
  const nameOf = u => who(players, assign, u).replace(/<\/span> <span class="muted"/, '</span>' + rOf(u) + ' <span class="muted"'), fin = CP.cpFinal(cp), K = cp.kind;   /* DW 2026-12-17: rating in ( ) */
  let html = '<div class="bk">';
  for (const br of K === 'double' ? ['E', 'L', 'G'] : K ? ['E', 'C'] : CP.CP_PLACE) {
    const ms = cp.m.filter(m => m.br === br); if (!ms.length) continue;
    const [a, b] = CP.cpRange(cp, br), last = CP.cpLastRd(cp, br);
    html += '<div class="sec"><h4>' + (K ? (br === 'E' && K !== 'double' ? 'Championship bracket' : CP.cpBracketName(cp, br)) : br === 'E' ? 'Championship bracket' : CP.ordinal(a) + '–' + CP.ordinal(b) + ' place bracket') + '</h4><div class="cols">';
    for (let rd = 1; rd <= last; rd++) {
      const col = ms.filter(m => m.rd === rd), left = last - rd;
      if (!col.some(m => m.g || (m.reset && !m.g))) continue;   /* a round of only byes */
      html += '<div class="col"><div class="rh">' + (br === 'G' ? (rd === 1 ? 'Championship' : 'If needed') : br === 'L' ? (left === 0 ? 'Losers final' : 'Round ' + rd) : left === 0 ? (br === 'E' ? (K === 'double' ? 'Winners final' : 'Championship') : br === 'C' ? 'Consolation final' : CP.ordinal(cp.places[br]) + ' place game') : left === 1 ? 'Semifinals' : left === 2 ? 'Quarterfinals' : 'Round ' + rd) + '</div>';
      /* DW 2026-12-16: a play-in game sits beside the game it feeds. When this round has byes and every game of the next round is shown,
         draw one slot per next-round game (the real games of each pair, or an empty space), so the columns line up like bracket lines. */
      const nxt = ms.filter(m => m.rd === rd + 1), pairUp = col.some(m => !m.g && !m.reset) && nxt.length && col.length === 2 * nxt.length && nxt.every(m => m.g);
      const GHOST = '<div class="gm" style="visibility:hidden"><div class="gh">Game</div><div class="gr"><span>&nbsp;</span></div><div class="gr"><span>&nbsp;</span></div></div>';
      const sorted = col.slice().sort((x, y) => x.id - y.id);
      for (let ci = 0; ci < sorted.length; ci++) {
        const m = sorted[ci];
        if (pairUp && ci % 2 === 0) { if (!m.g && !(sorted[ci + 1] || {}).g) { html += '<div style="flex:1"></div>'; ci++; continue; } html += '<div style="flex:1;display:flex;flex-direction:column;gap:6px;justify-content:center">'; }
        const close = () => { if (pairUp && ci % 2 === 1) html += '</div>'; };
        if (m.reset && !m.g) { html += '<div class="gm"><div class="gh">' + (m.w != null ? 'Not needed' : 'Only if the losers-bracket winner wins') + '</div></div>'; close(); continue; }
        if (!m.g) { const bu = [m.A, m.B].find(x => x && x !== CP.BYE);   /* DW 2026-12-16: in a paired round the bye shows as a small line above or below the game it meets (like a printed bracket) */
          if (pairUp && bu) html += '<div class="gm bye"><div class="gr"><span>' + nameOf(bu) + '</span><span class="s muted">bye</span></div></div>';
          close(); continue; }   /* DW 2026-12-13: otherwise a bye is not shown; that hitter appears in his next game, waiting for the winner */
        const now = hitting && m.wv === curWave && m.w == null, row = (k, src) => { const u = k === 0 ? m.A : m.B, done = m.w != null;
          return '<div class="gr ' + (done ? (m.w === k ? 'w' : 'l') : '') + '"><span>' + (u ? nameOf(u) : '<span class="muted">' + esc(String(CP.cpSlot(cp, src, x => x)).replace(/^W(\d+)$/, 'Winner of Game $1').replace(/^L(\d+)$/, 'Loser of Game $1')) + '</span>') + '</span><span class="s">' + brSc(cp, m, k, curWave, hitting) + '</span></div>'; };
        const fromG = [m.a, m.b].map(x => x && x.m != null && x.t === 'W' && cp.m[x.m] && cp.m[x.m].g ? cp.m[x.m].g : null).filter(Boolean);   /* bracket lines: the games whose winners meet here */
        html += '<div class="gm' + (now ? ' now' : '') + '" data-g="' + m.g + '"' + (fromG.length ? ' data-from="' + fromG.join(',') + '"' : '') + '><div class="gh">Game ' + m.g + (now ? ' · hitting now' : '') + '</div>' + row(0, m.a) + row(1, m.b) + '</div>'; close();
      }
      html += '</div>';
    }
    const fm = ms.find(m => m.rd === last), p = cp.places[br];
    if (K && p) { const P = q => Object.keys(fin).find(u => fin[u] === q);
      html += '<div class="col pl"><div class="rh">Finishing Places</div><div><b>' + CP.ordinal(p) + '</b> ' + (P(p) ? nameOf(P(p)) : '<span class="muted">—</span>') + '</div><div><b>' + CP.ordinal(p + 1) + '</b> ' + (P(p + 1) ? nameOf(P(p + 1)) : '<span class="muted">—</span>') + '</div></div>'; }
    else if (fm && !K) { const W = fm.w == null ? null : (fm.w === 0 ? fm.A : fm.B), L = fm.w == null ? null : (fm.w === 0 ? fm.B : fm.A);
      html += '<div class="col pl"><div class="rh">Finishing Places</div><div><b>' + CP.ordinal(p) + '</b> ' + (W ? nameOf(W) : '<span class="muted">W' + fm.g + '</span>') + '</div>' +
        (fin[L] === p + 1 || fm.w == null ? '<div><b>' + CP.ordinal(p + 1) + '</b> ' + (L ? nameOf(L) : '<span class="muted">L' + fm.g + '</span>') + '</div>' : '') + '</div>'; }
    html += '</div></div>';
  }
  return html + '</div>';
}
/* DW 2026-12-17: "in the final standings list everyone and what position they finished" (places from finalPlaces: everyone, shared places for the same round out) */
function standHtml(d, st, players, assign, noHead, only) { try { const fin = only || finalPlaces(d, st), tot = {}, L = eloLive(d, st);
      for (const [k, R] of Object.entries(d.rawScores || d.scores || {})) { if (!/^\d+$/.test(k)) continue; for (const [u, x] of Object.entries(R || {})) { const t = tot[u] = tot[u] || { pts: 0, hr: 0, long: 0, mb: 0, ct: 0 }; t.ct += x.ct | 0; t.pts += PTS(x); t.hr += x.hr | 0; t.mb += x.mb | 0; t.long = Math.max(t.long, x.long | 0); } }
      const us = Object.keys(fin).filter(u => u !== CP.BYE && u !== MACU && fin[u]).sort((a, b) => fin[a] - fin[b] || (tot[b] || {}).pts - (tot[a] || {}).pts);
      const cnt = {}; us.forEach(u => cnt[fin[u]] = (cnt[fin[u]] || 0) + 1);
      if (!us.length) return ''; const anyMb = us.some(u => (tot[u] || {}).mb);
      const DST = isDistEv(d), LBL = isLongEv(d); return (noHead ? '' : '<h3 class="cond" style="font-size:21px;margin:0 0 6px">Final standings (' + us.length + ' players)</h3>') + '<table class="stdT" style="margin-bottom:14px"><thead><tr><th>Place</th><th>Player</th><th>Hitter</th><th class="n" title="' + (LBL ? 'His farthest fair ball, home run or not' : DST ? 'Total distance from every round' : 'Total points from every round') + '">' + (LBL ? 'Longest ball' : DST ? 'Total ft' : '<span class="dkW">Total points</span><span class="phW">Pts</span>') + '</th><th class="n">HR</th>' + (anyMb ? '<th class="n" title="Moneyball home runs (worth 2)">$</th>' : '') + '<th class="n"><span class="dkW">Longest' + (LBL ? ' HR' : '') + '</span><span class="phW">Long' + (LBL ? ' HR' : '') + '</span></th>' + (L ? '<th class="n rtC" title="Rating change in this event, and the new rating">Rating</th>' : '') + '</tr></thead><tbody>' +
        us.map(u => { const t = tot[u] || {}; return '<tr' + (own(u) === me.uid ? ' class="me"' : '') + (fin[u] === 1 ? ' style="color:var(--gold);font-weight:700"' : '') + '><td>' + (cnt[fin[u]] > 1 ? 'T-' : '') + CP.ordinal(fin[u]) + '</td><td><span class="cu" data-gu="' + esc(u) + '" data-u="' + esc(own(u)) + '" data-n="' + esc((players[u] || {}).name || '') + '">' + bdg(own(u)) + esc((players[u] || {}).name || '?') + '</span>' + (L ? '<div class="rtP">' + eloCell(L, u) + '</div>' : '') + '</td><td>' + pl(assign[u]) + '</td><td class="n">' + (LBL ? ftTxt(t.pts) : DST ? Math.round(t.pts || 0).toLocaleString('en-US') : t.pts | 0) + '</td><td class="n">' + (t.hr | 0) + ctS(t) + '</td>' + (anyMb ? '<td class="n">' + (t.mb ? '<b class="mbD">' + '$'.repeat(Math.min(3, t.mb)) + '</b>' : '') + '</td>' : '') + '<td class="n">' + (t.long ? t.long + ' ft' : '') + '</td>' + (L ? '<td class="n rtC">' + eloCell(L, u) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table>' + (us.some(u => bonOf(tot[u])) ? '<div class="muted" style="font-size:13px;margin:-8px 0 14px">' + ctKey(true) + '</div>' : ''); } catch (e) { return ''; } }
function compassHtml(d, st, players, assign, cfg) {
  const r = st.round ?? -1;
  if (r < 0 && st.preCp && preCpOk(d)) return '<div class="muted" style="font-size:14px;margin-bottom:6px">This is the bracket. Round 1 starts when the host clicks Start.' + (cfg.mac ? ' The champion then hits off against Mike Macenko.' : '') + '</div>' + bracketView(CP.cpReady(st.preCp) && st.preCp, players, assign, 0, false);
  if (r < 0 || !st.cp) { const n = Object.keys(players).length; if (n < 2) return '';
    const k = isBr(cfg.fmt) ? cfg.fmt : 'compass', cp = CP.cpBuild(Object.keys(players), k), games = cp.m.filter(m => m.g).length;
    return '<div class="muted" style="font-size:14px">' + (CP.KINDS[k] || 'Bracket') + ' if it started now: ' + n + ' hitters, ' + cp.waves.length + ' rounds, ' + games + ' head-to-head games' + (k === 'double' ? ' (one more if the championship needs a deciding game)' : '') + '.' + (k === 'compass' ? ' Every hitter plays until his place is decided.' : '') + (cfg.mac ? ' Then the champion hits off against Mike Macenko.' : '') + '</div>'; }
  const cp = st.cp, plan = st.plan || [];   /* the final standings are above, in #finStand */
  const steps = (cfg.mac ? plan.concat([2]) : plan).map((k, i) => '<span style="display:inline-block;margin:2px 4px 2px 0;padding:3px 9px;border-radius:6px;' + (i === r && st.status !== 'done' ? 'background:#c8102e;color:#fff' : i < r || st.status === 'done' && i === r ? 'background:#1f3d8a' : 'border:1px solid #2f4a85') + '">' + roundName(plan, i) + '</span>').join('→ ');
  let html = st.flow ? '<div style="font-size:15px;margin-bottom:10px;color:var(--gold);font-weight:700">' + esc(flTxt(st)) + '</div>' : '<div style="font-size:14px;margin-bottom:10px">' + steps + '</div>';
  const lastDone = st.mac ? (cp.waves || []).length - 1 : (st.status === 'done' ? r : r - 1);
  html += bracketView(cp, players, assign, st.mac ? -1 : r, st.status === 'hitting');   /* DW 2026-12-17: live scores, then the bracket, then the earlier rounds */
  let past = '';
  if (st.flow) { const ms = cp.m.filter(m => m.w != null && !m.bye && m.g).sort((x, y) => (y.en || 0) - (x.en || 0) || y.g - x.g); return html + (ms.length ? '<h3 class="cond" style="font-size:19px;margin:18px 0 4px">Finished games, newest first</h3><div class="res">' + ms.map(m => gameLine(cp, m, players, assign)).join('') + '</div>' : ''); }
  for (let i = lastDone; i >= 0; i--) {
    const ms = ((cp.waves || [])[i] || []).map(id => cp.m[id]).filter(m => m && m.w != null && m.g);
    if (ms.length) past += '<h4 class="cond" style="font-size:17px;margin:8px 0 4px">' + roundName(plan, i) + ' results</h4><div class="res">' + ms.map(m => gameLine(cp, m, players, assign)).join('') + '</div>';
  }
  return html + (past ? '<h3 class="cond" style="font-size:19px;margin:18px 0 4px">Earlier rounds</h3>' + past : '');
}
/* the game that knocked hitter u out (lost, and the loser goes nowhere), or null */
function outIn(cp, u) { const ms = cp.m.filter(m => m.w != null && (m.A === u || m.B === u)).sort((x, y) => (x.g || 0) - (y.g || 0) || x.id - y.id), m = ms[ms.length - 1];
  if (!m || (m.w === 0 ? m.A : m.B) === u) return null; if (cp.m.some(x => (x.a.m === m.id && x.a.t === 'L') || (x.b.m === m.id && x.b.t === 'L'))) return null; return m.g ? m : (ms.filter(x => x.g).pop() || m); }
function compassMine(d, st, sc, ME = me.uid) {
  const cp = st.cp, r = st.round, m = ((cp.waves || [])[r] || []).map(id => cp.m[id]).find(x => x && (x.A === ME || x.B === ME));
  const fin = CP.cpFinal(cp)[ME];
  if (st.tb && st.tb.mids && !st.mac) { const t = st.tb.mids.map(id => cp.m[id]).find(x => x.A === ME || x.B === ME);
    if (t) { const opp = t.A === ME ? t.B : t.A; return '<div style="margin-top:6px;color:#ff6b6b"><b>Tied in Game ' + t.g + '! Hit-off' + (st.tb.level > 1 ? ' #' + st.tb.level : '') + ' against ' + esc(hoWho(d, opp)) + ': ' + tbTxt(st) + ' each' + (tbLast(st.cp, st.tb.level, st.tb.big) ? '; still tied = the farthest hit wins, homer or not (where it lands, not the roll)' : '') + '.</b>' + ((sc[ME] || {}).done ? ' You are done; waiting.' : '') + '</div>'; }
    if (!fin) return '<div class="muted" style="margin-top:6px">Waiting for a hit-off to break a tie.</div>'; }
  const hoR = hoDone(d, st).filter(o => o.m.A === ME || o.m.B === ME).sort((x, y) => (x.m.en || 0) - (y.m.en || 0)).pop(), hoMine = !hoR ? '' : (() => { const won = (o => (o.w ? o.m.B : o.m.A) === ME)(hoR), opp = hoR.m.A === ME ? hoR.m.B : hoR.m.A;   /* honames: DW lost his hit-off 3-1 and nothing told him, so he waited for a second one */
    return '<div style="margin-top:6px;color:' + (won ? 'var(--green)' : '#ff6b6b') + '"><b>You ' + (won ? 'won' : 'lost') + ' the Game ' + hoR.m.g + ' hit-off, ' + (won ? hoR.a + '-' + hoR.b : hoR.b + '-' + hoR.a) + ', against ' + esc(hoWho(d, opp)) + (hoR.ff ? ' (forfeit)' : hoR.far ? ' (farthest hit' + farTx(hoR.far, hoR.w) + ')' : hoR.a === hoR.b ? ' (longest home run)' : '') + '.</b></div>'; })();
  if (fin) return hoMine + '<div style="margin-top:6px"><b>You finished ' + CP.ordinal(fin) + '.</b>' + (st.mac && st.champU === ME && (d.state || {}).status !== 'done' && !((d.state || {}).macLine) ? ' Now the Macenko Challenge.' : ' Stay and watch, or chat.') + BACKLB + '</div>';
  if (st.mac) return '';
  if (st.flow && st.myGame == null) return flMine(d, st, ME, hoMine, hoR);
  if (m) { const opp = m.A === ME ? m.B : m.A, P = (d.players || {})[opp] || {}, e = !st.tb && (st.eh || {})[m.id];
    if (hoMine && hoR.m.id === m.id) return hoMine;
    if (e && e.w == null) return '<div style="margin-top:6px;color:#ff6b6b"><b>Tied in Game ' + m.g + '! Hit-off' + (e.lv > 1 ? ' #' + e.lv : '') + ' against ' + esc(hoWho(d, opp)) + ': ' + (e.big ? BIG_SW + ' pitches with a moneyball' : swTxt(e.lv)) + ' each.</b>' + ((((d.scores || {})[st.round + 'e' + m.id + '_' + e.lv] || {})[ME] || {}).done ? ' You are done; waiting for the other hitter.' : '') + '</div>';
    return '<div style="margin-top:6px">' + (st.flow ? '' : roundName(st.plan || [], r) + ', ') + 'Game ' + m.g + ' (' + esc(CP.cpGameName(cp, m)) + '): you against <b>' + cuN(own(opp), P.name || '?') + '</b> (' + pl((d.assign || {})[opp]) + ').' + ((sc[ME] || {}).done && st.status === 'hitting' ? (st.flow ? ' You are done; waiting for ' + esc(P.name || 'the other hitter') + ' to finish.' : ' You are done; waiting for the other hitters.') : '') + '</div>'; }
  if (cp.kind && cp.kind !== 'rr') { const o = outIn(cp, ME); if (o) return '<div style="margin-top:6px"><b>You are out</b> (lost Game ' + o.g + '). Stay and watch, or chat.' + BACKLB + '</div>'; }
  if (cp.kind === 'rr' && !cp.m.some(x => x.w == null && (x.A === ME || x.B === ME))) return '<div class="muted" style="margin-top:6px">You have played all your games. Stay and watch the standings.' + BACKLB + '</div>';
  return '<div class="muted" style="margin-top:6px">You sit out this round; your next game comes up next round.</div>';
}

/* ---------- results pop-up for everyone at the end of each round ---------- */
function popResults(d, st, players, assign, cfg, ev) {
  const r = st.round, plan = st.plan || [];
  let title = roundName(plan, r) + ' results', body = '', stand0 = '';
  if (st.mac) { const cu = st.champU, sc = (d.scores || {})[skOf(st)] || {}, c = sc[cu] || {}, mc = st.macStep ? (sc[MACU] || {}) : (c.mac || {});
    title = ev.status === 'done' ? 'Macenko Challenge: final' : 'Macenko Challenge: ' + esc((players[cu] || {}).name || '') + ' is done';
    body = '<div class="res" style="font-size:18px"><div>' + who(players, assign, cu) + ': <b>' + PTS(c) + '</b> points, ' + (c.hr | 0) + ' HR' + ctS(c) + (c.long ? ', longest ' + c.long + ' ft' : '') + '</div>' +
      (ev.status === 'done' || st.macStep === 'mac' ? '<div>' + pl(MAC) + ': <b>' + PTS(mc) + '</b> points, ' + (mc.hr | 0) + ' HR' + ctS(mc) + (mc.long ? ', longest ' + mc.long + ' ft' : '') + '</div>' : '<div class="muted">Mike Macenko hits next (live).</div>') +
      (ev.status !== 'done' && st.macStep !== 'champ' && PTS(c) === PTS(mc) && (st.macStep === 'mac' ? mc.done : c.done) ? '<div style="margin-top:10px;font-size:22px;color:#ff6b6b"><b>Tied! Hit-off: ' + swTxt((st.tb ? st.tb.level : 0) + 1) + ' each, the champ first.</b></div>' : '') +
      (st.macLine ? '<div style="margin-top:10px;font-size:22px"><b>' + esc(st.macLine) + '</b></div>' : '') + (st.champ ? '<div class="champ">🏆 ' + esc(dnC(st.champ)) + '</div>' : '') + '</div>' + (ev.status === 'done' ? standHtml(d, st, players, assign) : '');
  } else if (st.fmt === 'compass' && st.cp) {
    const cp = JSON.parse(JSON.stringify(st.cp)), sc = (d.scores || {})[r] || {};
    const ms = (st.flow ? [st.myLast] : (cp.waves || [])[r] || []).map(id => cp.m[id]).filter(m => m && m.g);
    /* the host has not stored the winners yet: show the scores as they stand */
    const nm = u => '<span data-gu="' + esc(u) + '">' + esc((players[u] || {}).name || '?') + '</span> (' + esc(hn(assign[u]) || '') + ')';
    const tsc = (d.scores || {})[skOf(st)] || {}, inTb = st.tb ? st.tb.mids || [] : [];
    const lines = ms.map(m => { if (m.w != null) return gameLine(cp, m, players, assign);
      if (inTb.includes(m.id)) { const a = tsc[m.A] || {}, b = tsc[m.B] || {}, prev = (m.tbs || []).concat([[PTS(a), PTS(b)]]);
        if (PTS(a) !== PTS(b)) { m.w = PTS(a) > PTS(b) ? 0 : 1; m.tbs = prev; return gameLine(cp, m, players, assign); }
        if (tbLast(cp, st.tb.level, st.tb.big) && (a.sw | 0) && (b.sw | 0) && farWin(a, b) != null) { m.w = farWin(a, b); m.tbs = prev; m.far = farPair(a, b); return gameLine(cp, m, players, assign); }
        return '<div><span class="muted">Game ' + m.g + ':</span> hit-off ' + nm(m.A) + ' ' + PTS(a) + ', ' + nm(m.B) + ' ' + PTS(b) + '. <b style="color:#ff6b6b">Still tied: another hit-off, ' + swTxt(st.tb.level + 1) + ' each.</b></div>'; }
      const a = sc[m.A] || {}, b = sc[m.B] || {};
      { const e = (st.eh || {})[m.id]; if (!st.tb && PTS(a) === PTS(b) && e && e.w != null) { m.w = e.w; m.sc = [PTS(a), PTS(b)]; m.tbs = e.tbs || []; if (e.ff) m.ff = e.ff; if (e.far) m.far = e.far; if (m.tbs.length) m.tb = 'hitoff'; return gameLine(cp, m, players, assign); } }
      { const G = st.tb ? null : goneWin(st, cp, m); if (G) { m.w = G.w; m.ff = G.ff; m.sc = [PTS(a), PTS(b)]; return gameLine(cp, m, players, assign); } }
      if (!st.tb && PTS(a) === PTS(b)) return '<div><span class="muted">Game ' + m.g + ' · ' + esc(CP.cpGameName(cp, m)) + ':</span> ' + nm(m.A) + ' ' + PTS(a) + ', ' + nm(m.B) + ' ' + PTS(b) + '. <b style="color:#ff6b6b">Tied: hit-off next, ' + (bigDE(cp) ? BIG_SW + ' pitches with a moneyball each; still tied = the farthest hit wins, homer or not (where it lands, not the roll)' : swTxt(1) + ' each') + '.</b></div>';
      if (st.tb) return '<div class="muted">Game ' + m.g + ': waiting for the hit-offs.</div>';
      m.w = PTS(a) > PTS(b) ? 0 : 1; m.sc = [PTS(a), PTS(b)]; return gameLine(cp, m, players, assign); });
    if (st.tb) title = 'Hit-off results'; if (st.flow && ms[0]) title = 'Game ' + ms[0].g + ' result';
    if (ev.status === 'done' && st.champ) title = 'Final results';
    /* DW 2026-12-09: final 1-8 standings at the top of the final results */
    let stand = '';
    if (ev.status === 'done') stand = standHtml(d, st, players, assign);
    body = stand + '<div class="res">' + lines.join('') + '</div>' + (st.champ ? '<div class="champ">🏆 ' + esc(dnC(st.champ)) + '</div>' : '') + '<h3 class="cond" style="font-size:19px;margin:14px 0 6px">Bracket</h3>' + bracketView(cp, players, assign, -1, false);
  } else if (r >= plan.length - 1 && (ev.status === 'done' || !cfg.mac && !tieNext(d, st)) && (stand0 = standHtml(d, st, players, assign))) {   /* DW 12-22: crowning the champion shows the total points earned, not the final round's */
    title = 'Final results'; body = (st.champ ? '<div class="champ">🏆 ' + esc(dnC(st.champ)) + '</div>' : '') + stand0;
  } else {
    const rows = roundRows(d, st, r), nCut = r < plan.length - 1 ? (plan[r + 1] | 0) : 0;   /* DW 2026-12-16: how many made it, and the line */
    body = (nCut && rows.length > nCut ? '<div style="color:#ffd23f;font-weight:700;font-size:18px;margin-bottom:6px">Top ' + nCut + ' made ' + roundName(plan, r + 1) + '</div>' : '') + '<table><tbody>' + rows.map((x, k) => '<tr' + (nCut && k === nCut - 1 && rows.length > nCut ? ' data-cut="1"' : '') + '><td>' + (k + 1) + '</td><td>' + who(players, assign, x.u) + '</td><td class="n">' + (isFtEv(d) ? ftTxt(ftOf(x, d)) : PTS(x) + ' pts') + '</td><td class="n">' + (x.hr | 0) + ' HR' + ctS(x) + '</td><td class="n">' + (isDistEv(d) ? (avgFt(x) ? avgFt(x) + ' ft avg' : '') : x.long ? x.long + ' ft' + (isLongEv(d) ? ' longest HR' : '') : '') + '</td>' + eloRd(d, st, r, x.u) + '</tr>').join('') + '</tbody></table>' + (st.champ ? '<div class="champ">🏆 ' + esc(dnC(st.champ)) + '</div>' : '');
  }
  if (st.cutBy && !st.cp && st.cutBy.r === r) body += '<div style="color:#ffd23f;font-weight:700;font-size:18px;margin-top:8px">' + esc(tieTxt(st.cutBy)) + '</div>';
  if (st.tieBy && ev.status === 'done' && !st.cp) body += '<div style="color:#ffd23f;font-weight:700;font-size:18px;margin-top:8px">' + esc(tieTxt(st.tieBy)) + '</div>';
  const macNext = !st.mac && cfg.mac && r >= plan.length - 1 && ev.status !== 'done';
  $('mResT').innerHTML = title; $('mResB').innerHTML = (st.mac && ev.status !== 'done' ? '' : eloMine(d, st)) + body;
  $('mResN').textContent = ev.status === 'done' ? '' : st.flow ? flNext(d, st, me.uid) : macNext ? 'Next: the champion hits off against Mike Macenko' + (cfg.macBy !== 'cpu' ? ', live' : '') : st.macStep === 'champ' ? 'Macenko hits next, live' : !st.cp && !st.mac && r >= plan.length - 1 ? (tieNext(d, st) ? 'Tied for first: the hit-off starts in a few seconds' : 'The champion is crowned next') : (r >= plan.length - 1 && !st.tb) ? 'That was the last game: the champion is crowned next' : 'Next round starts in a few seconds';   /* DW 12-19: it said next round with the Crown button up */
  show('mRes');
}
$('mResX').onclick = () => show('mRes', false);
$('mResGo').onclick = () => { show('mRes', false); show('mResGo', false); hostAdvance(); };
$('mRes').addEventListener('click', e => { if (e.target === $('mRes')) show('mRes', false); });


/* DW 2026-12-13: all watching removed ("Lets get rid of all watching. It seems to just cause problems."): no live picture, replays,
   split screen or watch buttons. These empty stand-ins keep the callers simple. */
let feedPrev = {}, feedLines = [], watchEid = null; const RV = [];
const liveFeed = () => [];
function liveMirror() { } function drawLive() { } function liveHtml() { return ''; } function fillLive() { }
function tvBroadcast() { } function tvStop() { } function tvWatch() { } function tvUnwatch() { }
function watchAny() { }
/* hostwatch 2026-12-18 (DW): "give moderators and the host a small watch button for any tournament that is going on and see how it goes".
   Replay watching (built Dec 11, game patch dbreplay): the hitter's game writes each finished pitch as one small record (window.__RPLOG: seed,
   count, wind, swing, batted ball); his lobby page pushes it to rp/<event>/<slot>. The watcher's own game (?mp=1&watch=1) replays the same pitch
   at full quality. The hitter's game does no extra drawing or video, so his game runs exactly as before. No video fallback (DW 12-13). */
const RPK = (eid, slot) => 'rp/' + eid + '/' + slot;
const RS = { path: null, k: '', log: null, i: 0, skip: null, iv: 0, ls: null, on: false };
function rpSendStart(slot, key, hw) {
  rpSendStop(); if ((SIM && !Q.get('simrp')) || !cur || !slot || window.__lbNoRp) return;
  RS.path = RPK(cur.eid, slot); RS.k = key; RS.on = false; RS.log = null; RS.i = 0; RS.skip = null;
  try { const w = $('game').contentWindow; if (hw === 'skip') RS.skip = (w && w.__RPLOG) || null; else if (hw && hw.__RPLOG) { RS.log = hw.__RPLOG; RS.i = hw.__RPLOG.length; } } catch (e) { }
  const ls = {}; let tS = {}; try { tS = JSON.parse(sessionStorage.getItem('sbTurnSet') || '{}') || {}; } catch (e) { } GAMEKEYS.forEach(k => { const v = TURNKEYS.includes(k) && k in tS ? tS[k] : LS(k); if (v != null) ls[k] = v; }); try { const hw2 = sessionStorage.getItem('sbHomeWind'); if (hw2) ls.__ss = { sbHomeWind: hw2 }; } catch (e) { } RS.ls = JSON.stringify(ls);
  remove(ref(db, RS.path)).catch(() => { });
  RS.iv = setInterval(rpSendTick, 500);
}
function rpSendTick() {
  if (!RS.path) return; let L = null; try { L = $('game').contentWindow.__RPLOG; } catch (e) { }
  if (!L || L === RS.skip) return;
  if (L !== RS.log) { RS.log = L; RS.i = 0; }
  const path = RS.path;
  if (!RS.on) { RS.on = true; set(ref(db, path + '/~on'), { k: RS.k, at: serverTimestamp() }).catch(() => { }); }
  while (RS.i < L.length) { const r = L[RS.i++]; push(ref(db, path), { j: JSON.stringify(r), k: RS.k, ls: RS.ls, at: serverTimestamp() }).catch(() => { }); }
}
function rpSendStop() { if (!RS.path) return; try { rpSendTick(); } catch (e) { } clearInterval(RS.iv); RS.iv = 0; RS.path = null; RS.log = null; }
/* watchall 2026-12-29 (DW: "Can we give everyone the view other hitters buttons"): everyone in the event on a computer. Phones and iPads only for the host and moderators, as before (the lobby and a game together are
   too big for one page there). Nobody can watch while his own turn is still to be hit: every hitter in a round gets the same pitches. */
const oweTurn = () => { const d = cur.data || {}, st = d.state || {}, sc = (d.scores || {})[skOf(st)] || {}; return st.status === 'hitting' && (st.alive || []).some(u => own(u) === me.uid && !(sc[u] || {}).done); };
const canWatch = () => !!cur && !playing && (((cur.ev || {}).host === me.uid && !hrAutoHost()) || amMod() || (!window.__lbMob && !BG && !oweTurn()));   /* DW 12-21 (Dboothe22): a player whose browser only keeps the event moving is not a host, so no Watch */
let RW = null;
function rpWatch(eid, slot, name) { rpUnwatch(); let m = $('hwWatch');
  if (!m) { m = document.createElement('div'); m.id = 'hwWatch';
    m.innerHTML = '<div class="wBox"><div class="wBar"><b id="wTitle"></b><span id="wMsg" class="muted"></span><span style="flex:1"></span><button id="wSnd">🔇 Sound off</button><button id="wX" class="go">✕ Close</button></div><div class="wWrap"><iframe id="wIfr" title="Watching (replay)" allow="autoplay" tabindex="-1"></iframe><div id="wWait"></div></div><div class="muted" style="font-size:12px;margin-top:4px">Replay of each pitch right after it is thrown. Watching never slows the hitter down.</div></div>';
    document.body.appendChild(m); $('wX').onclick = () => rpUnwatch();
    m.addEventListener('click', e => { if (e.target === m) rpUnwatch(); }); window.addEventListener('keydown', e => { if (e.key === 'Escape' && RW) { e.preventDefault(); e.stopImmediatePropagation(); rpUnwatch(); } }, true);
    $('wIfr').addEventListener('load', () => { try { $('wIfr').contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape' && RW) rpUnwatch(); }, true); } catch (e) { } });   /* DW 12-21: Esc or a click outside closes it too */
    $('wSnd').onclick = () => { if (!RW) return; RW.snd = !RW.snd; LS('sbWatchSnd', RW.snd ? '1' : '0'); rpMute(); }; }
  m.style.display = 'flex'; $('wTitle').textContent = '👁 Watching ' + name; $('wMsg').textContent = '';
  const w = RW = { eid, slot, k: null, q: [], ready: false, snd: LS('sbWatchSnd') === '1', name, iv: 0, unsub: null, ifr: $('wIfr') };
  const fit = () => { const wr = m.querySelector('.wWrap'); if (wr && wr.clientWidth) w.ifr.style.transform = 'scale(' + (wr.clientWidth / 1680) + ')'; }; fit(); w.fit = fit; addEventListener('resize', fit);
  w.unsub = onChildAdded(ref(db, RPK(eid, slot)), s => { if (RW !== w) return; const v = s.val(); if (!v || !v.j || s.key === '~on') return; let r = null; try { r = JSON.parse(v.j); } catch (e) { return; }
    /* DW 12-21 (Dboothe22 "flashing graphics"): records from an older turn (or a second tab) made the box reload the game back and forth; only switch to a newer turn */
    const at = +v.at || 0; if (w.k !== v.k) { if (w.k && at && w.kAt && at < w.kAt) return; w.kAt = at; rpGame(w, r, v); } w.q.push(r); });
  rpWait(w); w.iv = setInterval(() => { if (RW !== w) return; rpWait(w); let gw = null; try { gw = w.ifr.contentWindow; } catch (e) { } if (!gw || typeof gw.__rpFeed !== 'function') return;
    if (!w.ready) { w.ready = true; $('wMsg').textContent = ''; rpMute(); } try { const x = gw.document.getElementById('exitBtn'); if (x && x.style.display !== 'none') x.style.display = 'none'; } catch (e) { }   /* the watcher closes with the box's own Close */
    [gw, (() => { try { return $('game').contentWindow; } catch (e) { return null; } })()].forEach(x => { try { if (x && !x.__escW) { x.__escW = 1; x.addEventListener('keydown', e => { if (e.key === 'Escape' && RW) rpUnwatch(); }, true); } } catch (e) { } });   /* Esc works wherever the keys are going */
    while (w.q.length) gw.__rpFeed(w.q.shift()); }, 150);
  rpMute(); }
/* phwatch 2026-12-26 (Judd2021: "just pops up black"): until the first pitch comes in, the picture area says what it is waiting for instead of staying black */
function rpWait(w) { const b = $('wWait'); if (!b) return; let t = '';
  if (!w.k) { let x = null; try { const d = (cur && cur.eid === w.eid && cur.data) || {}; x = ((d.scores || {})[skOf(d.state || {})] || {})[w.slot]; } catch (e) { }
    t = x && x.done ? w.name + ' is done hitting this round.' : 'Waiting for ' + w.name + '\'s next pitch. Each pitch shows here right after it is over.'; }
  if (b.textContent !== t) b.textContent = t; b.style.display = t ? 'flex' : 'none'; }
function rpGame(w, r, v) { w.k = v.k; w.q = []; w.ready = false;
  let ls = {}; try { ls = JSON.parse(v.ls || '{}') || {}; } catch (e) { }
  let names = ((r.st && r.st.list) || []).map(q => q.name).filter(Boolean); const n = (r.st && r.st.N) || 10;
  /* DW 12-19 (Keithmurrayla): a record without the derby list made the watch box start the regular Dan Smith vs Resmondo game. Use the slot's hitter; with none, wait for the next pitch */
  if (!names.length) { const h = (((cur && cur.data) || {}).assign || {})[w.slot] || (((cur && cur.data) || {}).assign || {})[own(w.slot)]; if (h) names = [h]; }
  if (!names.length) { w.k = null; $('wMsg').textContent = ''; return; }
  Object.assign(ls, { sbGameType: 'derby', sbDerbyPlayers: JSON.stringify(names), sbDerbyCut2: '0', sbDerbyCutF: '0', sbDerbyState: null, sbDerbySave1: null, sbDbN: String(n), sbDerbyTarget: null });
  $('wMsg').textContent = ' · loading the game…';
  let frW = false; try { frW = !!(cur && cur.eid === w.eid && isFinalSt((cur.data || {}).state, w.slot)); } catch (e) { }   /* finalround: watching the final shows its look too */
  w.ifr.src = '../index.html?home=0&mp=1&watch=1' + (frW ? '&final=1' + (cur.data.state.cp ? '&kids=1' : '') : '') + '&dbn=' + n + '&evname=' + encodeURIComponent((lobbyEvents[w.eid] || (cur && cur.ev) || {}).name || '') + '&rpls=' + encodeURIComponent(JSON.stringify(ls)) + '&v=' + Date.now().toString(36); }
function rpUnwatch() { const w = RW; RW = null; const m = $('hwWatch'); if (m) m.style.display = 'none'; if (!w) return;
  clearInterval(w.iv); try { w.unsub && w.unsub(); } catch (e) { } try { removeEventListener('resize', w.fit); } catch (e) { }
  try { w.ifr.contentWindow.__rpMute && w.ifr.contentWindow.__rpMute(true); } catch (e) { } w.ifr.src = 'about:blank'; }
function rpMute() { const w = RW; if (!w) return; const b = $('wSnd'); if (b) b.textContent = w.snd ? '🔊 Sound on' : '🔇 Sound off'; try { const gw = w.ifr.contentWindow; if (gw && gw.__rpMute) gw.__rpMute(!w.snd); } catch (e) { } }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.wBtn'); if (!b || !cur) return; e.preventDefault(); e.stopPropagation(); if (!canWatch()) return; rpWatch(cur.eid, b.dataset.w, b.dataset.n || 'hitter'); }, true);
function openWatch() { } function drawWatch() { } function wBox() { return false; }
/* DW 2026-12-09: the chats clear every day at 2 AM Eastern (older lines are no longer shown) */
function chatCut() { return Math.floor(Date.now() / 60000) * 60000 - 864e5;   /* DW 12-20: "keep a day of chats scrollable" = the last 24 hours (was: cleared at 2 AM Eastern) */ }
function chatCut2AM() { const now = Date.now(), P = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(now)).forEach(x => P[x.type] = +x.value);
  const off = Date.UTC(P.year, P.month - 1, P.day, P.hour, P.minute, P.second) - Math.floor(now / 1000) * 1000; let c = Date.UTC(P.year, P.month - 1, P.day, 2) - off; if (P.hour < 2) c -= 864e5; return c; }
let lChatAll = [], lChatKey = '', lChatN = 50, lChatOff = null;
/* DW 2026-12-27: "only keep the last 50 non game messages in the chat": the last 50 things people wrote. The game's own lines (reminders, notices) don't count */
function lChatWatch() { const old = lChatOff; lChatOff = onValue(query(ref(db, 'lobbyChat'), orderByChild('at'), limitToLast(lChatN)), s => { const c = []; s.forEach(x => { const v = x.val(); if (v) c.push({ ...v, _p: 'lobbyChat/' + x.key }); }); lChatAll = c; drawLChat(); }); if (old) old(); }
function drawLChat() { if (window.__phOn || hrPrac) return;   /* 12-22: a new chat line no longer rebuilds the hidden chat mid-swing; hrPracEnd draws it */
  const cut = chatCut(), c = lChatAll.filter(m => (!m.at || m.at >= cut) && !/^📣 Come join my event/.test(m.t || '')), k = cut + '|' + c.map(m => (m.at || 0) + (m.u || '') + (m.t || '').length).join(',');   /* DW 2026-12-16: with 60 messages loaded a new one kept the count at 60, so it never showed */ const slot = Math.floor(Date.now() / 1800e3); const hkK = (typeof HR100K !== 'undefined' && HR100K && HR100K.at) || 0; const hrF = c.length >= lChatN ? c[0].at || 0 : 0, hrN = hrNotices(cut).concat(shareTimes(cut)).filter(x => x.at >= hrF).sort((a, b) => a.at - b.at); if (k + '|' + slot + '|' + hkK + '|' + hrN.map(x => x.at + x.name).join() === lChatKey) return; lChatKey = k + '|' + slot + '|' + hkK + '|' + hrN.map(x => x.at + x.name).join();
  /* DW 2026-12-18: "Periodically put in the chat the reminder about the 9 PM eastern OFFICIAL DW Derby every day": a reminder line after every 15 messages or 30 minutes of chat, and at the bottom when the last one is 30+ minutes old */
  const hk = hr100kLine(), hkAt = hk ? Number(HR100K.at) : 0; let hkSlot = -1; const hkHtml = () => '<div class="offRem">' + esc(hk) + '</div>';   /* DW 12-19: the 100,000th home run, once every half hour for the rest of the day */
  let html = '', n = 0, lastAt = 0, remSlot = -1; for (const m of c) { const at = m.at || Date.now(); while (hrN.length && hrN[0].at <= at) html += hrN.shift().html; if (hk && at >= hkAt && Math.floor(at / 1800e3) > hkSlot) { html += hkHtml(); hkSlot = Math.floor(at / 1800e3); } if (Math.floor(at / 7200e3) > remSlot) { html += offRemLine(); remSlot = Math.floor(at / 7200e3); } html += chatLine(m); n++; }   /* DW 12-19: the 9 PM Official reminder once every 2 hours */
  if (Math.floor(Date.now() / 7200e3) > remSlot) html += offRemLine();
  while (hrN.length) html += hrN.shift().html;
  if (hk && Math.floor(Date.now() / 1800e3) > hkSlot) html += hkHtml();
  const lc = $('lChat'), atEnd = !lc.dataset.drawn || lc.scrollHeight - lc.scrollTop - lc.clientHeight < 80; lc.innerHTML = html; lc.dataset.drawn = '1'; if (atEnd && lc.__stick !== false) lc.__stick = true; chatStick(lc); }   /* a day of chat: someone scrolled up reading older lines is not pulled back down */
/* DW 12-20: "Make a post at 10 til that the hourly is an OFFICIAL. Not a qualifier but an OFFICIAL for official rating." A line in the lobby chat
   10 minutes before each hourly derby (worked out in every lobby, like the 9 PM reminder; nothing is written to the database). */
function hrNotices(cut) { const out = []; try { const now = hrNow(); for (let T = Math.ceil((Math.max(cut, now - 3 * 3600e3) + 600e3) / 3600e3) * 3600e3; T - 600e3 <= now; T += 3600e3) { const p = hrPlanFor(T); if (!p) continue;
    const off = hrCfg().off, so = (hrCfg().open | 0) || 5, tt = hrClock(T), st = hrClock(T - so * 60e3).replace(' Eastern', '');
    out.push({ at: T - 600e3, name: p.name, html: '<div class="offRem">⏰ <b>' + esc(p.name) + '</b> starts at <b>' + tt + '</b> (sign-ups open at ' + st + ' under Events). ' + (off ? 'It is an <b>OFFICIAL</b> derby: it counts for your <b>Official rating</b>. It is <b>not</b> a Championship qualifier (only the 9 PM nightly Official qualifies).' : 'It counts for your unofficial rating.') + '</div>' }); } } catch (e) { } return out; }
/* DW 12-21: "make this into a chat you post once every 4 hours" (his share message). Shown in everyone's chat as a DW line; the user count is live.
   DW 12-24: "twice a day. At 11 am and 8 pm" (Eastern), was every 4 hours. */
function shareTimes(cut) { const out = [], now = Date.now(); for (let T = (Math.floor(cut / 3600e3) + 1) * 3600e3; T <= now; T += 3600e3) { const h = hrET(T).h; if (h === 11 || h === 20) out.push({ at: T, name: 'share', html: shareLine() }); } return out; }
function shareLine() { const n = SITE && SITE.reg ? Number(SITE.reg).toLocaleString('en-US') : '6,500+';
  return chatLine({ n: 'DW', t: '📣 We are at ' + n + ' registered users. Please share with your teams, friends, family, and social media. First time you register always type the url into the browser (Edge browser). Edge browser works best. If on iPhone or smartphone type the url into the browser and save to home screen to see full screen.' }).replace('<div>', '<div class="shareRem">'); }
function offRemLine() { const { ms } = nextOfficial(), h = Math.floor(ms / 3600e3), mm = Math.floor(ms / 60000) % 60, live = Object.values(lobbyEvents || {}).some(e => e && e.official && !e.hourly && e.status !== 'done' && !(+e.startAt > evNow() + 1800e3) && Date.now() - (e.created || 0) < 6 * 3600e3);
  return '<div class="offRem">🏆 <b>OFFICIAL DW Derby</b> every night at <b>9 PM Eastern</b>. It\'s a <b>QUALIFIER</b> for the <b>February 10 Championship!</b> ' + (live ? 'Tonight\'s is on now: find it under Events!' : h < 24 ? 'Next one starts in ' + (h ? h + 'h ' : '') + mm + 'm.' : '') + '</div>'; }
setInterval(() => { drawLChat(); chatSeen = -1; if (cur) drawChat(); }, 60000);
/* DW 2026-12-09: an Exit button: leave voice and the lobby, back to the game's home screen */
/* DW 2026-12-09: an Exit button on every screen; it leaves to a plain "You left" page (links to the game and the lobby) */
function exitAll() { try { if (playing) { playing = null; LS('sbLobbyRound', null); } stopPlay(); } catch (e) { } try { voiceLeave(); } catch (e) { } const go = () => { try { $('game').src = 'about:blank'; } catch (e) { } try { window.close(); } catch (e) { } setTimeout(() => { location.href = 'left.html'; }, 250); };   /* DW 2026-12-13: Exit closes the game and the tab (browsers only allow it when the tab was opened by a link from the game; otherwise the goodbye page) */ presRef = null; try { remove(ref(db, 'presence/' + me.uid)).then(go, go); setTimeout(go, 1500); } catch (e) { go(); } }
$('lobbyExit').onclick = exitAll; $('evExit').onclick = exitAll; $('playExit').onclick = exitAll;
/* ---------- DW 2026-12-09: Edit event (host, before any hitters are handed out) ---------- */
/* 2026-12-22 (DNGRZ, twice): the maker can change everything, wind and rules too, until the hitters are picked. In a busy lobby players join within
   seconds, so locking at the first join left nothing to edit. Every change is posted in the event chat so nobody is surprised. */
let editFree = false;
const canEditAll = d => !(d || {}).assign && !(d || {}).draft;
/* the settings lines that are different now, for the event chat */
function editDiff(a, b, ev) { const L = c => { const x = document.createElement('div'); return rulesHtml(c, ev).split(/<br\s*\/?>/).map(h => { x.innerHTML = h; return x.textContent.replace(/^[•\s]+/, '').trim(); }).filter(t => t && !/^(Hitters \(|Host)/.test(t)); };
  const A = L(a), B = L(b), k = t => t.split(':')[0], out = B.filter(t => !A.includes(t)); A.filter(t => !B.includes(t) && !out.some(o => k(o) === k(t))).forEach(t => { if (t.length < 60 && !/:/.test(t) && !/pitches a hitter|outs a hitter|clock/.test(t)) out.push('no more ' + t); });
  if ((a.hitters || []).slice().sort().join() !== (b.hitters || []).slice().sort().join()) out.push('Hitter list'); return out.map(t => t.length > 90 ? t.slice(0, 88) + '…' : t); }
/* Edit buttons outside the event page (events list, My leagues): open the event, then its edit form */
async function editFrom(eid) { await tryJoin(eid);
  for (let i = 0; i < 60 && !(cur && cur.eid === eid && (cur.data || {}).config); i++) { if (cur && cur.eid !== eid) return; await new Promise(r => setTimeout(r, 100)); }
  const st = cur && cur.eid === eid && cur.ev && (cur.data || {}).config ? cur.data.state || {} : null; if (!st) return;
  if (cur.ev.host !== me.uid || cur.ev.status !== 'open' || (st.round ?? -1) >= 0 || (cur.data.draft && !cur.data.draft.done)) { toast('This event can no longer be changed.'); return; }
  openEdit(); }
function openEdit() {
  const d = cur.data || {}, cfg = d.config || {}, ev = cur.ev || {};
  $('newEv').onclick(); $('cLgRow').style.display = 'none'; editEid = cur.eid; $('cTitle').textContent = 'Edit the event'; $('cGo').textContent = 'Save changes'; $('cGoTop').textContent = 'Save changes';
  $('cName').value = ev.name || ''; hideOwn = true; $('cHide').value = ev.hide || (cfg.league && !+ev.startAt) ? '1' : '0'; whenFill(+ev.startAt || 0); if (ev.official) ['cWhen', 'cWDay', 'cWTime', 'cHide'].forEach(i => { $(i).disabled = true; });   /* the 9 PM winners go by the event's id, which is made from the start time */
  document.querySelectorAll('.cH').forEach(x => x.checked = (cfg.hitters || []).includes(x.value));
  const put = (id, v) => { if (v != null && [...$(id).options].some(x => x.value === String(v))) $(id).value = String(v); };
  put('cFmt', (cfg.setup || {}).lball ? 'lball' : (cfg.setup || {}).dist ? 'dist' : cfg.fmt); put('cSize', cfg.size || 8); put('cAuto', String(cfg.autoN | 0)); $('cFmt').onchange(); put('cPitches', cfg.pitches);
  if ($('cCut2').tagName === 'SELECT') put('cCut2', cfg.cut2); else $('cCut2').value = cfg.cut2 || 0;
  if ($('cCutF').tagName === 'SELECT') put('cCutF', cfg.cutF); else $('cCutF').value = cfg.cutF || 0; { const cs = cutsOf(cfg); roundsSet(cs, cfg.cutPct); }
  $('cPlay').checked = !!cfg.hostPlays; $('cHitPick').value = isPureCfg(cfg) ? 'mine' : hpVal(cfg.hitPick); pureForm(!!(d.assign || d.draft)); $('cFmt').onchange();
  const keep = LS('sbLobbySetup2'); LS('sbLobbySetup2', JSON.stringify(cfg.setup || {})); fillSetup(); LS('sbLobbySetup2', keep); put('cPitches', cfg.pitches);   /* 12-22: it filled in the last event made on this computer, not this event */
  { const su = cfg.setup || {}; if (su.temp != null) $('cTemp').value = su.temp; if (su.hum != null) $('cHum').value = su.hum; $('cTemp').oninput(); $('cHum').oninput(); if (ev.official) wxPark(); }   /* again: the first try is held to the last field's lowest temperature and humidity */
  editFree = canEditAll(d); lockRules(!editFree);
  if (editFree) { const n = $('cLockNote'); n.textContent = 'You can change everything until ' + (isAny(cfg) ? 'the event starts' : 'the hitters are picked') + '. Players already in the event see what you changed in the event chat.'; n.style.display = ''; }
  /* DW 2026-12-17: before the start the maker can still change the format, rounds and cut-offs (not enough people showed up) */
  ['cFmt', 'cSize', 'cRounds', 'cCut2', 'cCutF'].forEach(id => { const e = $(id); if (e) { e.disabled = false; e.title = ''; } }); document.querySelectorAll('#cCutsBox .cCut').forEach(x => x.disabled = false);
  $('cPwOn').value = ev.hasPw ? '1' : '0'; $('cPwRow').style.display = ev.hasPw ? '' : 'none'; $('cPw').value = ''; $('cPw').placeholder = ev.hasPw ? 'Leave empty to keep the same password' : 'Players type this to join';
}
async function saveEdit(name, pw, hitters, pitches, setup, cut2, cutF) {
  const eid = editEid, ev = cur && cur.eid === eid ? cur.ev || {} : {}, d = cur.data || {}, wantPw = $('cPwOn').value === '1';
  if (!name) { $('cErr').textContent = 'Give the event a name.'; return; }
  if (badWords(name)) { $('cErr').textContent = 'Please keep swear words and rude words out of the event name.'; return; }
  if (!hitters.length) { $('cErr').textContent = 'Tick at least one hitter.'; return; }
  if (wantPw && !pw.trim() && !ev.hasPw) { $('cErr').textContent = 'Type a password, or pick No password needed.'; return; }
  if (((d.state || {}).round ?? -1) >= 0 || (ev.status && ev.status !== 'open')) { $('cErr').textContent = 'The event has started, so it can no longer be changed.'; return; }
  const when = ev.official ? +ev.startAt || 0 : whenVal(), moved = when !== (+ev.startAt || 0), wErr = moved ? whenErr(when) : ''; if (wErr) { $('cErr').textContent = wErr; return; }
  $('cGo').disabled = true;
  try {
    if (editFree) { const [a, dr] = await Promise.all(['assign', 'draft'].map(k => get(ref(db, 'eventData/' + eid + '/' + k)).then(s => s.val())));
      if (!canEditAll({ assign: a, draft: dr })) { cur.data = { ...cur.data, assign: a, draft: dr }; openEdit(); $('cErr').textContent = 'The hitters were just picked, so the wind and the rules are locked now. Nothing was saved. Check the form and save again.'; $('cGo').disabled = false; return; } }
    if (wantPw && pw.trim()) await set(ref(db, 'eventSecrets/' + eid + '/hash'), await pwHash(eid, pw));
    if (!wantPw && ev.hasPw) await remove(ref(db, 'eventSecrets/' + eid)).catch(() => { });
    await update(ref(db, 'events/' + eid), { name: name.slice(0, 40), hasPw: wantPw, hide: when && hideOn() ? true : null, ...(moved ? { startAt: when || null, created: when || serverTimestamp(), ...(ev.made ? {} : { made: ev.created || null }) } : {}) });
    const old = d.config || {}, os = old.setup || {}, ns = setup || {}, DST = FTF(), LBL = $('cFmt').value === 'lball';   /* distchal: switching to or from Total Distance before the start */
    const dx = DST ? { dist: LBL ? null : 1, lball: LBL ? 1 : null, outs: null, timed: null, money: false, extra: false, bonus: false } : { dist: null, lball: null };
    let su = { ...os, ann: ns.ann, music: ns.music, crowd: ns.crowd, ...dx };
    if (editFree) { su = { ...ns, ...(DST ? dx : {}) };
      if (os.wind === 'pick' && ns.wind === 'pick' && !ns.rand && os.dir === ns.dir && (os.mph | 0) === (ns.mph | 0) && (os.chg | 0) === (ns.chg | 0)) { delete su.shift; if (os.rand) su.rand = true; if (os.shift) su.shift = os.shift; } }   /* wind left alone = the same wind as before */
    const nc = clean({ ...old, ...(editFree ? { pitches, per: 1 } : {}), ...(LBL ? { pitches } : DST ? { pitches: 10 } : {}), hitters: d.assign ? (old.hitters || hitters) : hitters, fmt: fmtV(), size: fmtV() === 'compass' ? parseInt($('cSize').value) || 8 : null, autoN: parseInt($('cAuto').value) || 0, cuts: DST ? [] : cutsVal(), cut2: DST ? 0 : cut2, cutF: DST ? 0 : cutF, cutPct: !DST && fmtV() === 'rounds' && isPct() ? cutVal($('cRounds').value) : null, mac: false, setup: su, hostPlays: $('cPlay').checked, hitPick: su.pure ? 'mine' : $('cHitPick').value === 'mine' ? old.hitPick || 'random' : $('cHitPick').value });
    if (isAny(nc) && !isAny(old) && d.assign && old.hitPick !== 'draft') nc.rnd1 = { ...(old.rnd1 || {}), ...d.assign };   /* drawonce */
    await set(ref(db, 'eventData/' + eid + '/config'), nc);
    if (isAny(nc) && !isAny(old)) for (const k of ['assign', 'draft', 'scores/draft']) await remove(ref(db, 'eventData/' + eid + '/' + k));   /* changed to everyone picks: hitters already handed out are taken back so players can pick (and join) */
    if (!!su.pure !== !!ev.pure) await update(ref(db, 'events/' + eid), { pure: su.pure ? true : null }).catch(() => { });
    if (Object.keys(d.realPlayers || d.players || {}).some(u => u !== me.uid)) { let df = []; try { df = editDiff(old, nc, ev); } catch (e) { console.warn('edit diff', e); } if (moved) df.unshift(when ? 'It starts at the time picked by the host (see Event settings)' : 'No start time now: the host starts it');
      if (df.length) await push(ref(db, 'eventData/' + eid + '/chat'), { u: me.uid, n: me.name, sys: 1, t: 'The host changed the event. ' + df.join(' · '), at: serverTimestamp() }).catch(() => { }); }
    if (!su.pure && (ev.by || ev.host) === me.uid && !ev.hourly) evSave({ edit: 1, rand: !!su.rand });   /* evkeep: your own event only, not one you took over */
    show('mCreate', false); editEid = null;
  } catch (e) { $('cErr').textContent = 'Could not save it: ' + e.message; }
  $('cGo').disabled = false;
}
$('hEdit').onclick = () => openEdit();
/* tsmash 2026-12-19 (DW): Target Smash: big targets behind a short fence, points by how deep the target stands. Plays as Hit Now on one of these fields. */
$('hrPrac').addEventListener('click', () => { try { if (!playing && $('psPlay')) LS('sbPracPure', '0'); $('mPrac').querySelector('h2').textContent = '⚾ Hit Now'; tgMode(false); } catch (e) { } });   /* a real Hit Now click puts the title back after Target Smash */
const TG_PARKS = [['tgtk', '🎯 Target Smash (Kids) (LF-300, LC-305, CF-310, RC-305, RF-300)']];
const isTg = v => /^tgt/.test(v || '');
function tgLock() { const tg = isTg($('prPark').value); if (tg) { $('prType').value = 'prac'; $('prType').onchange && $('prType').onchange(); $('prBall').value = 'prom'; } $('prType').disabled = tg; $('prBall').disabled = tg; }   /* DW 12-20: Target Smash (Kids) is always a one-hitter practice with the Pro-M ball */
function tgMode(on) { const M = $('mPrac'); if (!M) return; const rowOf = id => { let e = $(id); while (e && e.parentElement && !e.parentElement.classList.contains('card')) e = e.parentElement; return e; };
  ['prType', 'prPark', 'prParkPics', 'prBall', 'prWind'].forEach(id => { const r = rowOf(id); if (r) r.style.display = on ? 'none' : ''; });
  if (on) { $('prPure').checked = false; pureDraw(); show('prPureRow', false); }
  const intro = M.querySelector('.card > .muted'); if (intro) { if (intro.__t == null) intro.__t = intro.innerHTML; intro.innerHTML = on ? 'Pick a hitter and a pitcher and knock down the giant targets behind the fence on the Target Smash (Kids) field. <b>Practice mode only:</b> the points never count in any derby, stats or ratings. Click <b>✕ Close game</b> (or Exit) when you are done.' : intro.__t; }
  if (on) { $('prWind').value = 'calm'; try { $('prWind').onchange && $('prWind').onchange(); } catch (e) { } } }   /* DW 12-20: the Target Smash button picks only a hitter and a pitcher; the field is always Target Smash (Kids) */
$('tgPlay').onclick = () => { if (playing) return; $('hrPrac').onclick(); if (!$('mPrac') || $('mPrac').classList.contains('hide')) return; tgMode(true);
  try { $('mPrac').querySelector('h2').textContent = '🎯 Target Smash (Kids)'; } catch (e) { } $('prPark').value = 'tgtk'; $('prType').value = 'prac'; $('prType').onchange(); $('prPark').dispatchEvent(new Event('change', { bubbles: true })); };
/* DW 2026-12-11: Home run practice for anyone in the lobby: any hitter, endless derby pitches, nothing posted */
$('hrPrac').onclick = () => { if (playing) return; step('ho'); newHint();
  const sel = $('prHit'); if (!sel.options.length) { sel.innerHTML = TEAMS.map(([t, ns]) => '<optgroup label="' + esc(t) + '">' + ns.map(n => '<option value="' + esc(n) + '">' + esc(dn(n)) + bhT(n) + '</option>').join('') + '</optgroup>').join('');
    $('prPark').innerHTML = OPTS.parks.filter(([v]) => !OFFP(v) && (!DERBY_FIELDS || DERBY_FIELDS.includes(v) || v === 'cs3')).map(([v, t]) => '<option value="' + esc(v) + '">' + esc(t) + '</option>').join('');
    $('prPark').innerHTML += TG_PARKS.map(([v, t]) => '<option value="' + v + '">' + esc(t) + '</option>').join('');   /* tsmash 2026-12-19: Target Smash fields, Hit Now only (no events, no ratings) */
    $('prBall').innerHTML = BALLS_ALL.map(([v, t]) => '<option value="' + esc(v) + '">' + esc(BSHORT(t)) + '</option>').join('');
    $('prPit').innerHTML = '<option value="">Game pitcher (default)</option>' + OPTS.pitchers.map(n => '<option value="' + esc(n) + '">' + esc(n) + '</option>').join('');
    $('prWind').innerHTML = '<option value="calm">No wind</option><option value="random">Random wind</option>' + OPTS.wind.filter(([v]) => !/city|random|calm/.test(v)).map(([v, t]) => '<option value="' + esc(v) + '">' + esc(t) + '</option>').join('');
    $('prMph').innerHTML = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map(n => '<option value="' + n + '">' + n + ' mph</option>').join('');
    $('prTeams').innerHTML = TEAMS.map(([t, ns], ti) => '<div class="t"><h3>' + esc(t) + ' <a data-t="' + ti + '">all / none</a></h3>' + ns.map(n => '<label' + '' + '><input type="checkbox" class="prH" value="' + esc(n) + '"> ' + esc(dn(n)) + bh(n) + '</label>').join('') + '</div>').join('');
    $('prTeams').querySelectorAll('a[data-t]').forEach(a => a.onclick = () => teamAllNone(a));
    $('prType').onchange = () => { const one = $('prType').value === 'prac'; show('prOneRow', one); show('prMultiRow', !one); show('prRealRow', one); };   /* realpitch 2026-12-19: Pitching + fakes for one-hitter practice */
    $('prWind').onchange = () => { $('prMphRow').style.visibility = /calm|random/.test($('prWind').value) ? 'hidden' : ''; }; }
  /* DW 2026-12-12 Hit Now: Ryan Harvey, Champ Stadium and the Stadium ball to start; then whatever he picked last */
  const pick = (id, v) => { if (v != null && [...$(id).options].some(o => o.value === String(v))) $(id).value = String(v); };
  pick('prBall', LS('sbPracBall') || 'stadium'); pick('prHit', LS('sbPracHitter') || 'Ryan Harvey'); $('prPark').value = 'cs3'; pick('prPark', pNow(LS('sbPracPark')) || 'cs3'); try { fieldStrip('prPark'); } catch (e) { } if (!$('prPark').__bd) { $('prPark').__bd = 1; $('prPark').addEventListener('change', () => { $('prBall').value = BDEF($('prPark').value); try { pureBalls(); } catch (e) { } tgLock(); }); } tgLock();
  pick('prWind', LS('sbPracWind') || 'calm'); pick('prMph', LS('sbPracMph') || '10'); pick('prPit', PNM(LS('sbPracPit'))); pick('prType', LS('sbPracType') || 'prac'); pick('prN', LS('sbPracN') || '8'); pick('prPitch', LS('sbPracReal') === '1' ? 'real' : 'derby'); $('prFakes').checked = LS('sbPracFakes') === '1';
  let ph = null; try { ph = JSON.parse(LS('sbPracHitters') || 'null'); } catch (e) { } if (!ph) ph = [...TOP_HIT];
  document.querySelectorAll('.prH').forEach(x => x.checked = ph.includes(x.value));
  { const off = topPicks('prTop', 'prH', $('prTeams')); $('prTop').classList.remove('dOnly'); $('prTeams').onchange = off; $('prTeams').onclick = e => { if (e.target.closest('a[data-t]')) off(); }; if ($('prClear')) $('prClear').style.display = 'none'; }
  $('prType').onchange(); $('prWind').onchange();
  pureRow();
  $('prErr').textContent = ''; show('mPrac'); };
/* pure 2026-12-22 (DW): Perfect Swing in Hit Now, moderators only while it is tested. Ticked = his own hitter, no wind, practice pitches; the rules are in js/pure-swing.js.
   Build My Hitter opens by itself only the first time; after that the button changes him. The hitter is kept with the user (users/<uid>/timing/myhit) and in this browser. */
if (!$('prPure')) { const d = document.createElement('div'); d.className = 'hide'; d.innerHTML = '<div id="prPureRow"><input type="checkbox" id="prPure"><button id="prPureB"></button><div id="prPureNote"></div></div>'; document.body.appendChild(d); }   /* a browser holding the page from before Perfect Swing */
const onDws = () => { try { return parent !== window && /dws-swing/.test(parent.location.pathname); } catch (e) { return false; } };   /* DW's Swing test page: it has its own swing rules */
/* who has Perfect Swing (everyone, Hit Now and events, since DW 12-30). PURE_ALL = Hit Now and Build My Hitter for everyone; PURE_EV = making and entering its events, its rating, leader boards and crown for everyone */
const PURE_ALL = true, PURE_EV = true;
const pureOK = () => { if (onDws()) return false; return !!((PURE_ALL || PURE_EV || amMod()) && window.MyHitter); };
const pureEvOK = () => pureOK() && (PURE_EV || amMod());
function myHitter() { let h = null; try { h = JSON.parse((myR.tm || {}).myhit || 'null'); } catch (e) { } if (!h) try { const l = JSON.parse(LS('sbMyHitter') || 'null'); if (l && me && l.uid === me.uid) h = l; } catch (e) { } return h; }
/* pureDraw does nothing until Hit Now has been opened once; its window draws itself then */
let pureWas = 0;
const pureFlip = () => { const on = pureOK() ? pureEvOK() ? 2 : 1 : 0; if (on === pureWas) return; pureWas = on; myStatsDraw(); bdgArt(); if (on === 2) pureLead().then(u => { if (u !== BDG.pure) { BDG.pure = u; if (!playing && !hrPrac) drawLobby(); } }).catch(() => { }); };   /* the third rating and the green crown show as soon as the moderator list is in */
setTimeout(() => setInterval(() => { try { if (me && me.uid && !playing && !hrPrac) pureFlip(); } catch (e) { } }, 5000), 1500);
const pureLate = () => { try { if ($('mPrac') && !$('mPrac').classList.contains('hide')) fbRow(); } catch (e) { } try { if (me && me.uid && myR.tm) pureFlip(); } catch (e) { } try { if ($('mPrac') && !$('mPrac').classList.contains('hide') && !isTg($('prPark').value) && ($('prPureRow').classList.contains('hide') && !$('prPureDws'))) pureRow(); } catch (e) { } };   /* Hit Now opened before the moderator list came in */
/* DW 2026-12-29: no Perfect Swing at Colt, Griffith or the Polo Grounds (too deep) */
const PNO = v => ['colt', 'coltReal', 'grif', 'polo', 'tig', 'tig2'].includes(v);   /* tig 2026-12-29: 440 to center, deeper than Colt (Claude's pick) */
function purePark(id, on) { const s = $(id); if (!s) return; let ch = false; [...s.options].forEach(o => { if (!PNO(o.value)) return; if (on && !o.disabled) { o.disabled = true; o.__pno = 1; ch = true; } else if (!on && o.__pno) { o.disabled = false; o.__pno = 0; ch = true; } });
  if (on && PNO(s.value)) { s.value = 'cs3'; s.dispatchEvent(new Event('change', { bubbles: true })); toast('Perfect Swing is not played at Colt, Griffith, Old Tiger Stadium or the Polo Grounds, so the field is now Champions.'); } if (ch) try { fieldStrip(id); } catch (e) { } }
const pureOn = () => pureOK() && $('prPure').checked;
function pureRow() { const ok = pureOK(); show('prPureRow', ok);
  { let n = $('prPureDws'); if (!n && onDws() && amMod()) { n = document.createElement('div'); n.id = 'prPureDws'; n.style.cssText = 'margin-top:8px;border:2px solid #6dff8a;border-radius:9px;padding:8px 12px'; n.innerHTML = '<b style="color:#6dff8a">Perfect Swing is not on this page.</b> This is the swing test page, which has its own swing rules. <a href="/lobby/" target="_top" style="color:#ffd13a" title="Opens the regular lobby, where Hit Now has the Perfect Swing box">Open the regular lobby</a>'; $('prPureRow').after(n); } }   /* DW 2026-12-22 looked for it here twice */ $('prPure').checked = ok && LS('sbPracPure') === '1'; pureDraw(); }
const BCARRY = { b16: -1, weak: 0, usa: 0, prom: 1, stadium: 2, hardcore: 2, b650: 3, evil: 3 };   /* how lively each ball is */
/* DW 12-22: Perfect Swing never offers a ball worse than the field's own */
function pureBalls() { const on = pureOn(), d = BDEF($('prPark').value), lo = BCARRY[d] ?? 0; [...$('prBall').options].forEach(o => { const bad = (on && (BCARRY[o.value] ?? 9) < lo) || !HNBALL(o.value, $('prPark').value); o.disabled = bad; o.hidden = bad && !SOON(o.value); }); const c = $('prBall').selectedOptions[0]; if (!c || c.disabled) $('prBall').value = d; ballPic('prBall'); }
$('prPark').addEventListener('change', () => setTimeout(pureBalls, 0));
/* wdsball 2026-12-30 (DW: "For the woodside park have brodie say it defaults to the USA 52/300 so change the ball to another ball if you want to"): said each time Woodside is picked, for an event or in Hit Now */
for (const [f, b] of [['cPark', 'cBall'], ['prPark', 'prBall']]) $(f).addEventListener('change', () => setTimeout(() => { if ($(f).value === 'wds' && $(b).value === 'usa') brSay('lg_woodside'); }, 50));
/* finalbase 2027-01-01 (DW: "in hit now give the moderators a button for new baseball field spray", "this is just for moderators in hit now"): turns on FINAL BASEBALL FIELD FIX % (js/new-swing.js, "finalbase") for this moderator's own Hit Now.
   Baseball fields only, never with Perfect Swing. Remembered on the device (sbPracFb) */
const fbField = () => { const v = $('prPark').value; return !SOFTF(v) && !/^(tgt|pap|llp)/.test(v); }, fbOn = () => amMod() && !pureOn() && LS('sbPracFb') === '1' && fbField();
function fbRow() { const ok = amMod() && !onDws() && !pureOn(), b = $('prFb'); if (!b) return; show('prFbRow', ok); if (!ok) return; const on = LS('sbPracFb') === '1', f = fbField();
  b.textContent = 'Baseball Field Spray sandbox: ' + (!f ? 'baseball fields only' : on ? 'ON' : 'OFF'); b.disabled = !f; b.setAttribute('aria-pressed', f && on ? 'true' : 'false'); b.classList.toggle('on', f && on);
  $('prFbT').textContent = !f ? 'This field keeps the current swing. Pick a baseball field to use the new one.' : on ? 'You will hit with the new swing and see its spray chart, home run chance and dice roll on every hit. Click to go back to the current swing.' : 'You will hit with the current swing. Click to try the new one, with its spray chart, home run chance and dice roll on every hit.'; }
if ($('prFb')) $('prFb').onclick = () => { LS('sbPracFb', LS('sbPracFb') === '1' ? '0' : '1'); fbRow(); };
$('prPark').addEventListener('change', () => setTimeout(fbRow, 0));
function pureDraw() { setTimeout(fbRow, 0); if (!$('prType').onchange) return; const on = pureOn(); pureBalls(); $('prPureB').textContent = myHitter() ? 'Change My Hitter' : 'Build My Hitter'; purePark('prPark', on); if (!pureOK()) return void show('prPureNote', false);
  if (on) { $('prType').value = 'prac'; $('prType').onchange(); if (isTg($('prPark').value)) { $('prPark').value = 'cs3'; $('prPark').dispatchEvent(new Event('change', { bubbles: true })); } $('prWind').value = 'calm'; $('prWind').onchange(); show('prOneRow', false); show('prRealRow', false); } else $('prType').onchange();
  $('prType').disabled = on || isTg($('prPark').value); $('prWind').disabled = on; [...$('prPark').options].forEach(o => { if (isTg(o.value)) o.disabled = on; }); show('prPureNote', on); }
/* pureev 2026-12-22 (DW): "How players get hitters" also offers My Hitter = a Perfect Swing event (moderators only while it is tested): everyone's own hitter,
   no wind, the same pitches for everyone in a mixed order, never a ball worse than the field's own, its own rating (elo/pure). off = the choice can't be made here. */
/* DW 2026-12-30: Perfect Swing is a green choice in "Kind of event" (value 'pure') and turns off the game's hitters. What gets saved is cHitPick 'mine'. */
function pureForm() { const o = $('cHitPick').querySelector('option[value="mine"]'); if (o) o.hidden = o.disabled = $('cHitPick').value !== 'mine'; $('cHitPick').onchange = pureFormDraw; pureFormDraw(); }
function pureKind() { if (editEid || hrSlotId != null) return; const h = $('cHitPick'), on = $('cLg').value === 'pure'; if (on !== (h.value === 'mine')) { h.value = on ? 'mine' : hpVal(LS('sbLobbyHitPick')); pureForm(); } }
function pureFormDraw() { const on = $('cHitPick').value === 'mine'; show('cPureNote', on); $('mCreate').classList.toggle('cPure', on); $('cLg').style.color = on ? '#6dff8a' : ''; purePark('cPark', on); }
function pureSetup(st) { if (PNO(st.park)) { st.park = 'cs3'; st.ball = BDEF('cs3'); } Object.assign(st, { pure: 1, same: true, bonus: false, wind: 'pick', dir: 'calm', mph: 0, chg: 0 }); delete st.rand; delete st.shift; delete st.cls; const d = BDEF(st.park); if ((BCARRY[st.ball] ?? 9) < (BCARRY[d] ?? 0)) st.ball = d; }
/* pureask 2026-12-29 (DW): Perfect Swing events are green in the list, and before you are in, a screen shows how homers work and asks "Yes, enter me" or "Back to the lobby". Brodie says the first line. */
const pureRules = () => { const ms = 32; return [['✅', 'Right swing for the pitch, within ' + ms + ' ms', 'Always a home run'], ['⚠️', 'Wrong swing for the pitch, within 10 ms', 'Always a home run'], ['❌', 'Bad swing, like an inside swing at an outside pitch', 'Never a home run']]; };
let pureYes = '';
function pureAsk(eid, ev, cfg) { return new Promise(res => { document.getElementById('mPureAsk')?.remove(); const m = document.createElement('div'); m.id = 'mPureAsk'; m.className = 'modal';
  m.innerHTML = '<div class="card" role="dialog" aria-labelledby="pureAskT"><h2 id="pureAskT">⚡ Perfect Swing event</h2><div class="paN">' + esc(ev.name || 'Event') + '</div><p>Your chance of hitting a home run is based solely on your swing. Your hitter\'s power, the wind and luck don\'t matter.</p>' +
    pureRules((cfg.setup || {}).park).map(([i, a, b]) => '<div class="paR"><span>' + i + '</span><div>' + a + '<b>' + b + '</b></div></div>').join('') +
    '<p class="muted">Pull an inside pitch, hit a middle pitch up the middle, and push an outside pitch. Closer to 0 ms goes farther.</p><p><b>Do you want to enter?</b></p><div class="paB"><button class="go" id="pureAskY" title="Puts you in this event">Yes, enter me</button><button id="pureAskN" title="You are not entered. Goes back to the events list">Back to the lobby</button></div></div>';
  const end = v => { clearInterval(tm); document.removeEventListener('keydown', key, true); m.remove(); if (!v) { BRL.q = BRL.q.filter(k => k !== 'lg_perfect_ev'); } res(v); }, key = e => { if (e.key === 'Escape') { e.preventDefault(); end(false); } };
  const tm = setInterval(() => { if (!cur || cur.eid !== eid) end(false); }, 500);   /* he went somewhere else */
  document.body.appendChild(m); document.addEventListener('keydown', key, true); $('pureAskY').onclick = () => end(true); $('pureAskN').onclick = () => end(false); $('pureAskY').focus(); brSay('lg_perfect_ev'); }); }
{ const c = document.createElement('style'); c.textContent = '.ev.evPure{border-color:#6dff8a;box-shadow:inset 5px 0 0 #6dff8a;background:rgba(109,255,138,.07)}.ev.evPure .nm b{color:#6dff8a}.evPureT{display:inline-block;background:#6dff8a;color:#06210d;border-radius:6px;padding:0 8px;font-size:.8em;margin-right:4px}' +
  '#mPureAsk .card{width:min(520px,100%);border:2px solid #6dff8a;max-height:calc(100dvh - 32px);overflow:auto}#mPureAsk h2{margin:0;color:#6dff8a}#mPureAsk .paN{font-weight:700;font-size:18px;overflow-wrap:anywhere}#mPureAsk p{margin:10px 0;font-size:16px;line-height:1.4}#mPureAsk .paR{display:flex;gap:12px;align-items:center;padding:9px 0;border-top:1px solid var(--line);font-size:16px;line-height:1.3}#mPureAsk .paR span{font-size:22px}#mPureAsk .paR b{display:block;color:#6dff8a}#mPureAsk .paB{display:flex;gap:10px;flex-wrap:wrap}#mPureAsk .paB button{flex:1 1 180px;font-size:18px;padding:12px}'; document.head.appendChild(c); }
/* joining a Perfect Swing event: the first time ever, Build My Hitter opens first */
async function pureJoin(eid, park) { if (!pureEvOK()) { toast(pureOK() ? 'Perfect Swing events are for moderators only for now. You can watch this one, and practice Perfect Swing in Hit Now.' : 'Perfect Swing events are for moderators only while we test them. You can watch this one.'); return false; }
  let mh = myHitter(); if (!mh) { const v = (await get(ref(db, 'users/' + me.uid + '/timing/myhit')).catch(() => null))?.val(); if (v) { (myR.tm = myR.tm || {}).myhit = v; mh = 1; } }
  if (!mh) await pureBuild(false, park);   /* closed without saving = the plain 6'0" 200 lb hitter; he can still change him before the start */
  return !!(cur && cur.eid === eid); }
async function pureBuild(go, park) { const had = myHitter(); let b = null; try { b = await MyHitter.open({ user: me.name, build: had, first: !had, go, park: park || $('prPark').value || LS('sbPracPark') || 'cs3' }); } catch (e) { console.warn('my hitter', e); $('prErr').textContent = 'Build My Hitter did not load. Check your internet and try again.'; return false; }
  if (!b) return false; b.uid = me.uid; const j = JSON.stringify(b); LS('sbMyHitter', j); (myR.tm = myR.tm || {}).myhit = j; update(ref(db, 'users/' + me.uid + '/timing'), { myhit: j }).catch(e => console.warn('my hitter save', e)); pureDraw(); return true; }
$('prPure').onchange = () => { LS('sbPracPure', $('prPure').checked ? '1' : '0'); pureDraw(); if ($('prPure').checked) { brSay('lg_perfect'); if (LS('sbPureHow') !== '1') pureHow(); } };
/* psbtn 2026-12-30 (DW: "make a Perfect Swing Practice button here to go to Hit Now perfect swing"): opens Hit Now with Perfect Swing already ticked (and its how-to card the first time). The Hit Now button itself always opens the regular game now that each has its own button; the box is still there. */
if ($('psPlay')) { show('psPlay', pureOK()); $('psPlay').onclick = () => { if (playing) return; LS('sbPracPure', '0'); $('hrPrac').onclick(); if ($('mPrac').classList.contains('hide')) return; $('mPrac').querySelector('h2').textContent = '\u26be Hit Now'; tgMode(false); if (!pureOK()) return; $('prPure').checked = true; $('prPure').onchange(); }; }
/* purehow 2026-12-30 (DW): "The first time they click perfect swing in Hit Now, have a card that shows all the details and what to do." The How it works button beside Build My Hitter opens it again.
   PURE_VID = the how-to video, '' = no button */
const PURE_VID = 'howto/perfect_swing_how_to.mp4?v=1';   /* DW put it on YouTube 12-30: youtu.be/RSlIQQ3L1Vc */
function pureHow() { LS('sbPureHow', '1'); $('mPureHow')?.remove(); const m = document.createElement('div'); m.id = 'mPureHow'; m.className = 'modal'; const h = myHitter(), lf = !!h && h.hand === 'L', K = [['Inside', lf ? 9 : 7, 'Pull it'], ['Middle', 8, 'Hit it up the middle'], ['Outside', lf ? 7 : 9, 'Push it']]; if (lf) K.reverse();
  const row = (a, b, c) => '<div class="phL' + (c ? ' ' + c : '') + '"><span>' + a + '</span><b>' + b + '</b></div>';
  m.innerHTML = '<div class="card" role="dialog" aria-labelledby="pureHowT"><div class="phH"><h2 id="pureHowT">How Perfect Swing works</h2><button id="pureHowX" title="Close this card">✕ Close</button></div><p class="phB"><b>This is a new second mode. The regular derby is still here.</b> In Perfect Swing you build your own hitter, and only your swing decides a home run. His size and strength, the wind and luck don\'t matter.</p>' +
    '<h3>What to do</h3><ol><li>Press <b>Build My Hitter</b>. Pick his body, uniform and bat. It\'s all looks, so nobody gets an edge.</li><li>Pick a field, a ball and a pitcher, then start.</li><li>See where the pitch is going, and press the swing that fits it as the ball gets to the plate.</li></ol>' +
    '<h3>Pick the right swing' + (lf ? ' (your hitter is a lefty)' : '') + '</h3><div class="phK">' + K.map(([a, k, t]) => '<div><span>' + a + ' pitch</span><kbd>' + k + '</kbd><small>' + t + '</small></div>').join('') + '</div><p class="muted">' + (lf ? 'Righties press 7 inside and 9 outside.' : 'Lefties press 9 inside and 7 outside.') + ' On a phone, tap the same numbers.</p>' +
    '<h3>What is a home run</h3>' + pureRules().map(([i, a, b]) => row(i + ' ' + a, b, 'hr')).join('') +
    '<h3>Your timing</h3><p>0 ms is perfect. Lower is better, and closer to 0 goes farther.</p><div class="phT">' + [['0 to 5 ms', 'Perfect'], ['6 to 10 ms', 'Great'], ['11 to 32 ms', 'Good'], ['33 to 45 ms', 'Average'], ['46 to 90 ms', 'Ok'], ['91 ms and up', 'Missed']].map(([a, b]) => row(a, b)).join('') + '</div>' +
    '<h3>When you just miss</h3>' + row('Right swing, 33 to 50 ms', '1 foot short for every ms over 32') + row('Any swing, 51 to 70 ms', 'Line drive') + row('Any swing, 71 ms and up', 'Popup or grounder') +
    '<p class="muted" style="margin-top:12px">There is no wind. The ball only changes how far it goes. You can\'t play it at Colt, Griffith or the Polo Grounds. Hit Now is practice and never changes a rating. Your Perfect Swing numbers are saved: click your ratings at the top of the lobby to see them.</p>' +
    '<div class="phF"><button class="go" id="pureHowB" title="Pick his size, uniform and bat">' + (h ? 'Change My Hitter' : 'Build My Hitter') + '</button>' + (PURE_VID ? '<button id="pureHowV" title="Watch how to play Perfect Swing">▶ Watch the video</button>' : '') + '<button id="pureHowG" title="Close this card and go back to Hit Now">Got it</button></div></div>';
  const end = () => { document.removeEventListener('keydown', key, true); m.remove(); }, key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); } };
  document.body.appendChild(m); document.addEventListener('keydown', key, true); m.onclick = e => { if (e.target === m) end(); }; $('pureHowX').onclick = $('pureHowG').onclick = end; $('pureHowB').onclick = () => { end(); $('prPureB').click(); }; $('pureHowG').focus({ preventScroll: true });
  if (PURE_VID) $('pureHowV').onclick = () => { const v = document.createElement('video'); v.controls = v.autoplay = v.playsInline = true; v.src = PURE_VID; v.style.cssText = 'width:100%;border-radius:8px;background:#000;margin-bottom:10px'; $('pureHowV').remove(); m.querySelector('.phH').after(v); m.firstChild.scrollTop = 0; }; }
{ const c = document.createElement('style'); c.textContent = '#mPureHow .card{width:min(620px,100%);border:2px solid #6dff8a;max-height:calc(100dvh - 32px);overflow:auto;font-size:16px;line-height:1.4}#mPureHow .phH{display:flex;gap:10px;align-items:center;justify-content:space-between}#mPureHow h2{margin:0;color:#6dff8a}#mPureHow h3{margin:16px 0 6px;font-size:19px;color:#6dff8a}#mPureHow p{margin:8px 0}#mPureHow .phB{font-size:17px}#mPureHow ol{margin:0;padding-left:24px}#mPureHow li{margin:5px 0}' +
  '#mPureHow .phK{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center}#mPureHow .phK>div{border:1px solid #6dff8a;border-radius:10px;padding:9px 4px}#mPureHow .phK span,#mPureHow .phK small{display:block;font-size:14px}#mPureHow kbd{display:inline-block;min-width:46px;margin:6px 0;padding:3px 0;border-radius:8px;background:#f1f4f8;color:#111;font:700 30px/1.2 inherit;font-size:30px;font-weight:700;box-shadow:0 4px 0 #8d97a6}' +
  '#mPureHow .phL{display:flex;gap:12px;justify-content:space-between;padding:7px 0;border-top:1px solid var(--line)}#mPureHow .phL b{text-align:right;flex:none;max-width:52%}#mPureHow .hr b{color:#6dff8a}#mPureHow .hr:has(+p,+h3) b{color:#ff8a7a}#mPureHow .phT{display:grid;grid-template-columns:1fr 1fr;gap:0 22px}@media (max-width:480px){#mPureHow .phT{grid-template-columns:1fr}}#mPureHow .phF{display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;position:sticky;bottom:0;background:inherit;padding:10px 0}#mPureHow .card{padding-bottom:0}#mPureHow .phF button{flex:1 1 150px;font-size:17px;padding:11px}'; document.head.appendChild(c); }
{ const b = document.createElement('button'); b.id = 'prPureHowB'; b.textContent = 'How it works'; b.title = 'See the Perfect Swing rules and what to do'; b.onclick = pureHow; $('prPureB').after(b); }
$('prPureB').onclick = e => { e.preventDefault(); pureBuild(false); };
$('prPark').addEventListener('change', () => setTimeout(() => { if (pureOn()) pureDraw(); }, 0));
$('prCancel').onclick = () => show('mPrac', false);
/* DW 2026-12-26: the HIT button in a couple of places in the Hit Now setup: top, under the hitter, bottom */
document.querySelectorAll('.prGo2').forEach(b => b.onclick = async () => { await $('prGo').onclick(); if ($('prErr').textContent) $('prErr').scrollIntoView({ block: 'center' }); });
$('prGo').onclick = async () => { if (playing) return; const pure = pureOn(); if (pure && !myHitter() && !(await pureBuild(true))) return; if (playing) return; step('hn'); const ty = $('prType').value, solo = ty === 'prac', h = $('prHit').value, many = [...new Set([...document.querySelectorAll('.prH:checked')].map(x => x.value))];
  if (solo && !h) { $('prErr').textContent = 'Pick a hitter.'; return; }
  if (!solo && many.length < 2) { $('prErr').textContent = 'Tick at least 2 hitters for a derby.'; return; }
  const wd = $('prWind').value, mph = +$('prMph').value || 10;
  LS('sbPracHitter', h); LS('sbPracPark', $('prPark').value); LS('sbPracWind', wd); LS('sbPracMph', String(mph)); LS('sbPracBall', $('prBall').value); LS('sbPracPit', $('prPit').value); LS('sbPracType', ty); LS('sbPracN', $('prN').value); LS('sbPracReal', solo && !pure && $('prPitch').value === 'real' ? '1' : '0'); LS('sbPracFakes', solo && !pure && $('prFakes').checked ? '1' : '0'); LS('sbPracPure', pure ? '1' : '0'); if (pure) LS('sbMyHitter', JSON.stringify({ ...myHitter(), uid: me.uid })); if (!solo) LS('sbPracHitters', JSON.stringify(many));
  if (!LS('sbLobbyKeep')) { const keep = {}; GAMEKEYS.forEach(k => keep[k] = LS(k)); LS('sbLobbyKeep', JSON.stringify(keep)); }
  const rnd = wd === 'random', keys = Object.keys(WDIRS);
  applySetup({ park: $('prPark').value, ball: $('prBall').value, pitcher: $('prPit').value, wind: 'pick', dir: rnd ? keys[Math.floor(Math.random() * keys.length)] : wd, mph: DOME($('prPark').value) || wd === 'calm' ? 0 : rnd ? rndMph() : mph, chg: 0, ann: 'brodie', music: false, crowd: true, same: true, hnWind: 1, hn: 1, fbf: fbOn() ? 1 : 0 }, null, nsOn() && !pure);   /* hnWind 2026-12-23 (DW): the new swing has wind in Hit Now, not in derbies */
  const pureN = pure && pureNm(me.name);
  const list = pure ? [pureN] : solo ? [h] : many.slice().sort(() => Math.random() - 0.5), N = solo ? 999 : (parseInt($('prN').value) || 8);
  if (!solo) LS('sbDbFmt', ty);
  LS('sbGameType', 'derby'); LS('sbDerbyPlayers', JSON.stringify(list)); LS('sbDerbyCut2', !solo && ty === 'rounds' && list.length > 4 ? String(Math.max(2, Math.ceil(list.length / 2))) : '0'); LS('sbDerbyCutF', !solo && ty === 'rounds' && list.length > 2 ? '2' : '0'); LS('sbDbMac', null); LS('sbDerbyState', null); LS('sbDerbySave1', null); LS('sbDerbyTarget', null);
  show('mPrac', false); hrPrac = true; $('play').classList.add('hrprac'); show('play');
  if (window.__lbMob) return phoneGo({ hitnow: 1 }, N, 'Hit Now');
  tipOn();
  $('game').src = turnSnap('../index.html?home=0&mp=1&dbn=' + N + '&evname=' + encodeURIComponent(solo ? 'Hit Now' : 'Hit Now derby') + '&hn=1&v=' + Date.now().toString(36));
  setTimeout(() => { try { focusGame(); } catch (e) { } }, 1500); };
   /* {hr, sw, long} of this Hit Now session */
function pracRead() { if (!hrPrac) return; let p = null; try { const D = $('game').contentWindow.__DB; if (D && D.st && D.st.list) p = D.st.list[0]; } catch (e) { }
  if (p && pracN && pracN.sw) tipSoon();
  if (p && LS('sbPracType') === 'prac' || p && !LS('sbPracType')) pracN = { hr: p.hr | 0, sw: p.sw | 0, long: Math.max(p.long | 0, (pracN && pracN.long) | 0), pts: p.pts | 0, tg: isTg(LS('sbPracPark')) };
  /* DW 2026-12-13/14: no lobby count on screen any more (the game's own Home Run Derby box shows it; this one covered the update banner) */ }
setInterval(pracRead, 400);
function hrPracEnd() { if (!hrPrac) return; pracRead(); hrPrac = false; $('play').classList.remove('hrprac'); show('pracCount', false); setTimeout(() => { try { if (!cur) { drawLobby(); drawLChat(); } } catch (e) { } }, 0);
  const n = pracN; pracN = null; if (n && n.sw && !(typeof DC !== 'undefined' && DC.play)) { const t = document.createElement('div'); t.className = 'muted'; t.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:60;background:#0f1722;border:1px solid #ffd13a;color:#fff;border-radius:10px;padding:10px 18px;font-size:16px';
    if (n.tg) { const bk = 'sbTgBest_' + LS('sbPracPark'), best = +LS(bk) || 0; if (n.pts > best) LS(bk, String(n.pts)); t.textContent = '🎯 Target Smash: ' + n.pts + ' point' + (n.pts === 1 ? '' : 's') + ' in ' + n.sw + ' pitches' + (n.pts > best && best ? ' (new best!)' : best ? ' (your best: ' + best + ')' : '') + '.'; } else t.textContent = 'Hit Now: ' + n.hr + ' home run' + (n.hr === 1 ? '' : 's') + ' in ' + n.sw + ' pitches' + (n.long ? ', longest ' + n.long + ' ft' : '') + '.'; document.body.appendChild(t); setTimeout(() => t.remove(), 7000); } }

/* DW 2026-12-11: the game needs about 1680 px across; on a narrower window draw it at 1680 and shrink it to fit, so nothing on the right is cut off */
const GAME_MINW = 1680;
function fitGame() { const box = $('gameBox'), f = $('game'); if (!box || !f) return; const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
  if (W >= GAME_MINW) { f.style.width = '100%'; f.style.height = '100%'; f.style.transform = ''; return; }
  const k = W / GAME_MINW; f.style.width = GAME_MINW + 'px'; f.style.height = (H / k) + 'px'; f.style.transform = 'scale(' + k + ')'; }
try { new ResizeObserver(fitGame).observe($('gameBox')); } catch (e) { } addEventListener('resize', fitGame);   /* the 1 s re-check is gone: the size watcher covers it */

/* DW 2026-12-11: How to video, button beside Create event */
const HOWTO = 'howto/hr_derby_how_to.mp4?v=4';
$('howTo').onclick = () => { const v = $('howVid'); show('mHow'); howCards(); $('howMsg').textContent = '';
  v.onerror = () => { $('howMsg').textContent = 'The how-to video is not ready yet. Check back soon.'; };
  if (!v.src) v.src = HOWTO; v.play().catch(() => { }); };
/* DW 12-24: "Put all the how to cards under the how to tab": every lobby card ticked "How to" (siteConfig/cards/<id>/how) shows under the video, oldest first, whether or not it is still on in the rotation.
   A YouTube card (or a picture that links to YouTube) plays in the video pop-up; any other picture opens big. Click the big picture to close it. */
const picV = u => String(u || '').replace(/\/lobby\/pics\/(how_to_play|controller_map_1221|iphone_smooth_tips_1222)\.webp$/, '$&?v=2');   /* 2026-12-30: these three were drawn again for the new swing; the saved cards keep the old address */
const HOWHIT = { t: 'How to Hit', src: 'https://play.dwslowpitch.com/lobby/pics/how_to_hit.webp', link: 'https://www.youtube.com/watch?v=hC8s7PR6oCg', type: 'img', how: true };
function howCards() { const box = $('howCards'); if (!box) return; const C = Object.values(LC || {}).filter(c => c && c.how === true && (c.type === 'yt' ? ytId(c.src) : c.type === 'img' && httpsOk(c.src))).sort((a, b) => (a.at || 0) - (b.at || 0));
  if (!C.some(c => ytId(c.link || c.src) === HOWHIT.link.slice(-11))) C.splice(C.findIndex(c => ytId(c.link || c.src) === 'efPaA05RUKU') + 1, 0, HOWHIT);   /* howyt 2026-12-30 (DW): How to Hit stands right after How to Play */
  $('howGuides').classList.toggle('hide', !C.length);
  box.innerHTML = C.map(c => { const lk = String(c.link || '').trim(), yt = c.type === 'yt' ? ytId(c.src) : /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(lk) ? ytId(lk) : '', src = c.type === 'yt' ? 'https://i.ytimg.com/vi/' + yt + '/hqdefault.jpg' : picV(c.src);
    return '<button class="howC" ' + (yt ? 'data-yt="' + esc(yt) + '" title="Play the video"' : 'data-howbig="' + esc(src) + '" title="See it big"') + '><img src="' + esc(src) + '" alt=""><span>' + (yt ? '▶ ' : '🔍 ') + esc(c.t || 'How to') + '</span></button>'; }).join(''); }
$('howCards').onclick = e => { const b = e.target.closest('.howC'); if (!b) return; try { $('howVid').pause(); } catch (er) { } if (b.dataset.howbig) { $('howBigImg').src = b.dataset.howbig; $('howBigImg').alt = b.textContent; show('mHowBig', true); } };
$('mHowBig').onclick = () => show('mHowBig', false);
const howClose = () => { const v = $('howVid'); try { v.pause(); } catch (e) { } show('mHow', false); };
$('howClose').onclick = howClose; $('mHow').onclick = e => { if (e.target === $('mHow')) howClose(); };

/* ---------- DW 2026-12-09: Draft: a random draft order, then each player picks his hitter(s) from the event's list.
   Snake order when a player has 2+ hitters (1-2-3, 3-2-1, ...). A pick is saved by the player under scores/draft/<entry>
   (the only place a player may write); every computer works out the same draft from those picks, and the host's
   computer hands the hitters out when the last pick is in. ---------- */
function draftSeq(dr) { const o = dr.order || [], per = Math.max(1, dr.per | 0), q = []; for (let k = 1; k <= per; k++) { const row = k % 2 ? o : o.slice().reverse(); for (const u of row) q.push(k === 1 ? u : u + '~' + k); } return q; }
function draftState(d) {
  const dr = d.draft, hs = ((d.config || {}).hitters || []); if (!dr || !dr.order) return null;
  const picks = (d.scores || {}).draft || {}, seq = draftSeq(dr), got = {}, taken = new Set(); let turn = null, n = 0;
  for (const e of seq) { const p = (picks[e] || {}).pick; if (p && hs.includes(p) && !taken.has(p)) { got[e] = p; taken.add(p); n++; } else { turn = e; break; } }
  return { dr, seq, got, taken, turn, done: !turn, left: hs.filter(h => !taken.has(h)) };
}
/* drawonce 2026-12-29: the draft order is drawn once per event (config/drOrd). Cancel the draft and start it again = the same order, so a host can't draw until he picks first;
   anyone new goes after those already drawn, and a player who left and came back keeps his spot. */
$('hDraft').onclick = async () => {
  await dropGone();
  const d = cur.data, per = Math.max(1, ((d.config || {}).per | 0) || 1), in0 = Object.keys(d.realPlayers || d.players || {}), hs = (d.config || {}).hitters || [];
  const old = String((d.config || {}).drOrd || '').split(',').filter(Boolean), all = old.concat(shuffle(in0.filter(u => !old.includes(u)))), us = all.filter(u => in0.includes(u));   /* drawonce */
  if (us.length * per > hs.length) { $('hostNote').textContent = 'Not enough hitters in the list for a draft: ' + us.length + ' players x ' + per + ' = ' + us.length * per + ' picks, but only ' + hs.length + ' hitters. Edit the event and tick more.'; return; }
  await remove(ref(db, 'eventData/' + cur.eid + '/scores/draft')).catch(() => { });
  await set(ref(db, 'eventData/' + cur.eid + '/config/drOrd'), all.join(','));
  await set(ref(db, 'eventData/' + cur.eid + '/draft'), { order: us, per, ms: draftMsFor(hs), t: serverTimestamp() });
  update(ref(db, 'events/' + cur.eid), { drafting: true }).catch(() => { });   /* DW 12-19: lobby list shows View while hitters are picked */
};
async function draftCancel() { remove(ref(db, 'events/' + cur.eid + '/drafting')).catch(() => { }); await remove(ref(db, 'eventData/' + cur.eid + '/draft')); await remove(ref(db, 'eventData/' + cur.eid + '/scores/draft')).catch(() => { }); }
let draftFin = '';
/* bigdraft 2026-12-30 (DW): "In the draft events allow another 10 seconds if there is more than 20 to choose from": the event's list has more than 20 hitters = 25 s for every pick.
   The host saves it with the draft (draft/ms), so every page counts the same clock; a draft without it (started on an older page) stays at 15 s. */
const DRAFT_BIG = 20, draftMsFor = hs => DRAFT_MS + (new Set(hs || []).size > DRAFT_BIG ? 10000 : 0), draftMs = dr => +(dr || {}).ms || DRAFT_MS;
const DRAFT_MS = 15000, DRAFT_WARN = 5000; let dClock = null, dClockIv = 0, dWarned = '', dAutoed = '';
function dTick() {
  const c = dClock, el = $('dClock'); if (!c || !cur || !c.key.startsWith(cur.eid + '|')) { if (dClockIv && !c) { clearInterval(dClockIv); dClockIv = 0; } return; }
  const gone = Date.now() + srvOff - c.t0, left = Math.max(0, Math.ceil((c.ms - gone) / 1000));
  if (el) { el.textContent = '⏱ ' + left + ' s'; el.style.color = left <= 5 ? '#ff6b6b' : ''; }
  if (c.mine && gone >= DRAFT_WARN && dWarned !== c.key) { dWarned = c.key;
    try { if (!SIM) { const a = brAudio('../sounds/announcer/brodie/pick_now.mp3'); brGo(a, null); } } catch (e) { } }
  if (dAutoed !== c.key && ((c.mine && gone >= c.ms) || (c.host && gone >= c.ms + 3000)) && c.left.length) { dAutoed = c.key;
    draftAuto(c.turn, c.left).catch(() => { if (dAutoed === c.key) dAutoed = ''; }); }
}
/* nobody picked in time: his highest favorite still left (My Top 10, favs.js), or a random hitter. The host's page has to look the list up, so it checks that the pick is still open. */
async function draftAuto(turn, left) { const eid = cur.eid, l = await favOf(own(turn)); if (!cur || cur.eid !== eid) return;
  const S = draftState(cur.data); if (!S || S.turn !== turn || cur.data.assign) return;
  await set(ref(db, 'eventData/' + eid + '/scores/draft/' + turn), { pick: favPick(l, S.left.length ? S.left : left).h, at: serverTimestamp(), auto: true }); }
/* the line under the draft and the "everyone picks" list: who he gets if he never picks */
function favLine(left, late) { const l = favMine(), h = l.find(x => left.includes(x));
  return '<div class="favMsg" style="margin:6px 0;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center"><span>' + late + (h ? ' you get <b style="color:var(--gold)">' + esc(dn(h)) + '</b>, your top favorite still left.' : ' you get a random hitter' + (l.length ? ', because none of your Top 10 is left.' : '. Set your Top 10 and you get your favorites first.')) + '</span><button data-fav10="1" title="Pick your 10 favorite hitters in order">⭐ My Top 10</button></div>'; }
/* DW 2026-12-22: "Pre-picking your hitter while waiting in line ... don't show their pick until its their turn and if someone before them picks the same
   person then they would have to repick." The pre-pick stays on the player's own device (nothing is sent, so nobody can see it) and goes in by itself when
   his turn comes. A player with 2+ picks left can line up one for each, in order. */
let preSent = '', preLost = null;
function preKey(d) { return 'sbPrePick_' + cur.eid + '_' + ((d.draft || {}).t || 0); }
function preGet(d) { try { const a = JSON.parse(localStorage.getItem(preKey(d)) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function preSet(d, a) { try { const k = preKey(d); for (const x of Object.keys(localStorage)) if (x.startsWith('sbPrePick_') && x !== k) localStorage.removeItem(x); if (a.length) localStorage.setItem(k, JSON.stringify(a)); else localStorage.removeItem(k); } catch (e) { } }
/* the pre-picks still good; one that somebody else took is dropped and remembered so the player is told to pick again */
function preCheck(d, S) {
  const a = preGet(d); if (!a.length) return a;
  const by = h => Object.keys(S.got).find(e => S.got[e] === h), n = S.seq.filter(e => own(e) === me.uid && !S.got[e]).length;
  const lost = a.find(h => by(h) && own(by(h)) !== me.uid), ok = a.filter(h => S.left.includes(h)).slice(0, n);
  if (lost) { preLost = { key: preKey(d), h: lost, by: by(lost) }; brSay('lg_pretaken'); }
  if (ok.length !== a.length) preSet(d, ok);
  return ok;
}
function drawDraft(d, isHost, players) {
  let box = $('draftBox'); if (!box) { box = document.createElement('div'); box.id = 'draftBox'; box.style.marginTop = '12px'; $('myBar').before(box); }
  if (isAny(d.config)) return drawAny(d, box);
  const S = draftState(d);
  if (!S || d.assign) { box.innerHTML = box.__h = ''; return; }
  const nm = e => esc(((players[own(e)] || {}).name) || '?') + (e.includes('~') ? ' #' + e.split('~')[1] : '');
  const myTurn = S.turn && own(S.turn) === me.uid;
  const pre = preCheck(d, S), wait = S.seq.filter(e => own(e) === me.uid && !S.got[e]).length, canPre = !S.done && !myTurn && wait > 0;
  const lost = preLost && preLost.key === preKey(d) && !S.done && wait > 0 ? preLost : null;
  const auto = myTurn && pre.length ? pre[0] : '', aKey = preKey(d) + '|' + S.turn;
  if (auto && preSent !== aKey) { preSent = aKey; const ref0 = ref(db, 'eventData/' + cur.eid + '/scores/draft/' + S.turn);
    setTimeout(() => set(ref0, { pick: auto, at: serverTimestamp() }).catch(() => { preSent = ''; }), 0); }
  const html = '<div class="big">Hitter draft</div><div class="muted" title="The draft order was drawn at random when the host started the draft">Draft order (random):</div>'
    + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">' + S.seq.map((e, i) => '<span style="padding:3px 8px;border-radius:6px;border:1px solid var(--line);' + (e === S.turn ? 'background:var(--gold);color:#111;font-weight:700' : S.got[e] ? 'opacity:.85' : 'opacity:.6') + '">' + (i + 1) + '. ' + nm(e) + (S.got[e] ? ': ' + esc(dn(S.got[e])) : '') + '</span>').join('') + '</div>'
    + (S.done ? '<div class="muted">The draft is done. ' + (isHost ? 'Handing out the hitters...' : 'Waiting for the host to start.') + '</div>'
      /* DW 2026-12-16: flash whose pick it is (on the event page, never over the batter screen) */
      : (myTurn ? '<div class="dFlash me">YOUR PICK' + (S.turn.includes('~') ? ' (hitter #' + S.turn.split('~')[1] + ')' : '') + ': ' + (auto ? 'putting in ' + esc(dn(auto)) + '...' : 'click a hitter below') + '</div>'
        : '<div class="dFlash">NOW PICKING: ' + nm(S.turn) + '</div>')
      + (lost ? '<div class="dLost" style="margin:6px 0;color:#ff8a8a;font-weight:700">' + esc(dn(lost.h)) + ' was just taken by ' + nm(lost.by) + '. Pick another hitter.</div>' : '')
      + (wait > 0 ? favLine(S.left, 'If you miss your pick,') : '')
      + (canPre ? '<div class="dPreMsg" style="margin:6px 0">' + (pre.length
          ? 'Your pre-pick' + (pre.length > 1 ? 's' : '') + ': <b style="color:var(--gold)">' + pre.map((h, i) => (wait > 1 ? (i + 1) + '. ' : '') + esc(dn(h))).join(', ') + '</b> <span class="muted">Only you can see this. ' + (pre.length > 1 ? 'They go' : 'It goes') + ' in automatically when your turn comes, so keep this page open. Click another hitter to change it, or click the same one to clear it. If someone takes him first, you will have to pick again.</span>'
          : '<b style="color:var(--gold)">You can pre-pick while you wait!</b> Click the hitter you want' + (wait > 1 ? ' (up to ' + wait + ', in order)' : '') + '. Nobody else sees your pick until your turn. If someone takes him before you, you will have to pick again.') + '</div>' : '')
      /* DW 2026-12-16: everyone sees every hitter; a picked hitter stays on the list greyed out, with who took him */
      + '<div style="display:flex;flex-wrap:wrap;gap:6px">' + hitBtns((d.config || {}).hitters, h => { const by = Object.keys(S.got).find(e => S.got[e] === h);
          return by ? '<button disabled title="' + esc(dn(h)) + ' is taken by ' + nm(by) + '" style="opacity:.35;text-decoration:line-through;cursor:not-allowed">' + esc(dn(h)) + bh(h) + '</button>'
            : '<button class="dPick" data-h="' + esc(h) + '"' + (myTurn ? (auto ? ' disabled' : '') + ' title="Pick ' + esc(dn(h)) + '"' : canPre ? ' title="' + (pre.includes(h) ? 'Clear your pre-pick' : 'Pre-pick ' + esc(dn(h)) + ' for your turn. Only you can see it.') + '"' + (pre.includes(h) ? ' style="outline:2px solid var(--gold);outline-offset:1px"' : '') : ' disabled title="Wait for your turn to pick" style="cursor:default"') + '>' + (canPre && pre.includes(h) ? '✓ ' : '') + esc(dn(h)) + bh(h) + '</button>'; }) + '</div>')
    + (isHost && !S.done ? '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">' + (S.turn ? '<button id="dAuto" title="Gives them their top favorite still left, or a random hitter">Pick for ' + nm(S.turn) + '</button>' : '') + '<button id="dCancel" class="red">Cancel the draft</button></div>' : '');
  if (box.__h !== html) { box.__h = html; box.innerHTML = html;   /* only when it changed, so a click is never lost to a redraw */
  box.querySelectorAll('.dPick').forEach(b => b.onclick = () => {
    if (!myTurn) { const a = preGet(cur.data), h = b.dataset.h, i = a.indexOf(h); if (i >= 0) a.splice(i, 1); else { if (a.length >= wait) a.pop(); a.push(h); preLost = null; } preSet(cur.data, a); drawDraft(cur.data, isHost, players); return; }
    preLost = null; box.querySelectorAll('.dPick').forEach(x => x.disabled = true); set(ref(db, 'eventData/' + cur.eid + '/scores/draft/' + S.turn), { pick: b.dataset.h, at: serverTimestamp() }).catch(e => { box.querySelectorAll('.dPick').forEach(x => x.disabled = false); box.insertAdjacentHTML('beforeend', '<div class="err">Could not save your pick: ' + esc(e.message) + '</div>'); }); });
  const da = $('dAuto'); if (da) da.onclick = () => { da.disabled = true; draftAuto(S.turn, S.left).catch(() => { da.disabled = false; }); };
  const dc = $('dCancel'); if (dc) dc.onclick = () => draftCancel(); }
  /* DW 2026-12-17: 15-second pick clock. After 5 s with no pick Brodie tells the picker to pick; at 15 s (25 s with more than 20 hitters) his top favorite still left (or a random
     hitter) is picked for him (his own computer first, the host's 3 s later as a backup if he is gone). */
  if (!S.done && S.turn) { const i = S.seq.indexOf(S.turn), prev = i > 0 ? (((d.scores || {}).draft || {})[S.seq[i - 1]] || {}).at : 0;
    dClock = { key: cur.eid + '|' + S.turn, t0: prev || S.dr.t || (Date.now() + srvOff), turn: S.turn, ms: draftMs(S.dr), left: S.left, mine: myTurn, host: isHost };
    const f = box.querySelector('.dFlash'); if (f && !$('dClock')) f.insertAdjacentHTML('beforeend', ' <span id="dClock" title="Each pick has ' + draftMs(S.dr) / 1000 + ' seconds. When time runs out you get your top favorite still left, or a random hitter."></span>');
    dTick(); if (!dClockIv) dClockIv = setInterval(dTick, 250); }
  else dClock = null;
  if (isHost && S.done && draftFin !== cur.eid + '|' + S.seq.join(',')) { draftFin = cur.eid + '|' + S.seq.join(',');
    (async () => { await set(ref(db, 'eventData/' + cur.eid + '/assign'), S.got); await update(ref(db, 'eventData/' + cur.eid + '/draft'), { done: true }); await remove(ref(db, 'eventData/' + cur.eid + '/scores/draft')).catch(() => { }); })().catch(() => { draftFin = ''; }); }
}

/* ---------- DW 2026-12-22: "everyone picks their own hitter means anyone can have anyone in the list even if its a duplicate and they pick anytime
   after they enter the event." hitPick 'any': no order, no clock. A pick is saved under scores/draft/<entry> (where a player may already write) and can be
   changed until the start; then the host's page hands the picks out (fillMissing), with a random hitter for anyone who never picked. ---------- */
function hpVal(v) { return v === 'draft' || v === 'any' ? v : 'random'; }
function isAny(cfg) { return (cfg || {}).hitPick === 'any' && !isPureCfg(cfg); }
function anyOpen(d) { return isAny(d.config) && !d.assign && ((d.state || {}).round ?? -1) < 0; }   /* picks can still be made */
/* this player's picks, one per hitter he gets ('' = not picked, or no longer on the list) */
function anyPicks(d, u) { const c = d.config || {}, P = (d.scores || {}).draft || {}, hs = c.hitters || [];
  return Array.from({ length: Math.max(1, c.per | 0) }, (_, k) => { const p = (P[k ? u + '~' + (k + 1) : u] || {}).pick; return p && hs.includes(p) ? p : ''; }); }
function anyCount(d) { const us = Object.keys(d.realPlayers || d.players || {}), n = us.filter(u => anyPicks(d, u).every(Boolean)).length;
  return n === us.length ? 'Ready. Everyone has picked.' : n + ' of ' + us.length + ' players have picked.'; }
let anySlot = null;   /* {eid, k}: which of his hitters he is picking, when he gets more than one */
function drawAny(d, box) {
  const put = h => { if (box.__h === h) return false; box.__h = h; box.innerHTML = h; return true; };   /* only when it changed, so a click is never lost to a redraw */
  if (!anyOpen(d) || (cur.ev || {}).status !== 'open' || !(d.realPlayers || d.players || {})[me.uid]) { put(''); return; }
  const mine = anyPicks(d, me.uid), many = mine.length > 1, left = mine.indexOf('');
  const k = anySlot && anySlot.eid === cur.eid && anySlot.k < mine.length ? anySlot.k : Math.max(0, left), now = mine[k];
  const y = (box.querySelector('.anyL') || {}).scrollTop || 0;
  if (!put('<div class="' + (left >= 0 ? 'dFlash me' : 'big') + '">' + (left >= 0 ? 'PICK YOUR HITTER' + (many ? 'S' : '') : 'Your hitter' + (many ? 's' : ': <span style="color:var(--gold)">' + esc(now) + '</span>' + bh(now))) + '<span class="anyT"></span></div>'
    + (many ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">' + mine.map((h, i) => '<button class="anyS' + (i === k ? ' go' : '') + '" data-k="' + i + '" title="Pick or change hitter #' + (i + 1) + '">#' + (i + 1) + ': ' + (h ? esc(dn(h)) : 'not picked') + '</button>').join('') + '</div>' : '')
    + '<div class="muted" style="margin:4px 0 6px">Click anyone on the list, even a hitter someone else has. You can change your pick until the event starts.' + '</div>' + (left >= 0 ? favLine((d.config || {}).hitters || [], 'If you never pick,').replace(' still left.', ' on this list.').replace('Top 10 is left.', 'Top 10 is on this list.') : '')
    + '<div class="anyL" style="display:flex;flex-wrap:wrap;gap:6px;max-height:320px;overflow:auto">' + hitBtns((d.config || {}).hitters, h => '<button class="anyP' + (h === now ? ' go' : '') + '" data-h="' + esc(h) + '" title="Pick ' + esc(dn(h)) + '">' + (h === now ? '✓ ' : '') + esc(dn(h)) + bh(h) + '</button>') + '</div><div class="err"></div>')) return;
  box.querySelector('.anyL').scrollTop = y;
  box.querySelectorAll('.anyS').forEach(b => b.onclick = () => { anySlot = { eid: cur.eid, k: +b.dataset.k }; drawAny(cur.data, box); });
  box.querySelectorAll('.anyP').forEach(b => b.onclick = () => { anySlot = null;
    set(ref(db, 'eventData/' + cur.eid + '/scores/draft/' + (k ? me.uid + '~' + (k + 1) : me.uid)), { pick: b.dataset.h, at: serverTimestamp() }).catch(e => { const x = box.querySelector('.err'); if (x) x.textContent = 'Could not save your pick: ' + e.message; }); });
}

/* DW 2026-12-09: hovering a hitter in Create event shows him in his stance (same pictures as the game's derby picker); 12-26: and in Hit Now's list (#prTeams) */
import { SK } from './stance_keys.js?v=66';
{ let tip = null, loading = false, curH = null;
  const st = document.createElement('style'); st.textContent = '#lbStance{position:fixed;z-index:99999;pointer-events:none;background:rgba(12,16,28,.94);border:2px solid #3f82ff;border-radius:10px;padding:6px 8px 4px;box-shadow:0 6px 24px rgba(0,0,0,.5);text-align:center;display:none}#lbStance img{display:block;height:260px;width:auto;margin:0 auto}#lbStance div{color:#fff;font:700 13px system-ui,sans-serif;margin-top:3px;white-space:nowrap}'; document.head.appendChild(st);
  const hide = () => { curH = null; if (tip) tip.style.display = 'none'; };
  const showS = (n, x, y) => { const k = SK[n]; if (!k) { hide(); return; }
    if (!window.__STANCE) { if (!loading) { loading = true; const sc = document.createElement('script'); sc.src = '../players/stance_thumbs.js?h=2dfc549398'; sc.onload = () => { if (curH) showS(curH.n, curH.x, curH.y); }; document.head.appendChild(sc); } return; }
    const src = window.__STANCE[k[0]]; if (!src) { hide(); return; }
    if (!tip) { tip = document.createElement('div'); tip.id = 'lbStance'; tip.innerHTML = '<img alt=""><div></div>'; document.body.appendChild(tip); }
    const im = tip.querySelector('img'); if (im.getAttribute('src') !== src) im.src = src; im.style.transform = k[1] ? 'scaleX(-1)' : ''; tip.querySelector('div').textContent = dn(n); tip.style.display = 'block';
    const w = tip.offsetWidth || 200, h = tip.offsetHeight || 300; const R = curH && curH.r; let L = R ? R.right + 16 : x + 24, T = y - h / 2; if (L + w > innerWidth - 8) L = (R ? R.left - 16 : x - 24) - w; if (L < 8) L = Math.min(innerWidth - w - 8, (R ? R.right : x) + 16); T = Math.max(8, Math.min(innerHeight - h - 8, T)); tip.style.left = L + 'px'; tip.style.top = T + 'px'; };
  document.addEventListener('mouseover', e => { const lab = e.target.closest && e.target.closest('#cTeams label, #prTeams label'); const inp = lab && lab.querySelector('input.cH, input.prH'), pk = e.target.closest && e.target.closest('.anyP, .favP, .roP'); if (pk && pk.classList.contains('roP') && !matchMedia('(hover: hover)').matches) return;   /* roster: no hover on phones, so don't load the pictures */ if (pk) { curH = { n: pk.dataset.h, x: e.clientX, y: e.clientY, r: (pk.closest('#mFav .card, #mRos .t') || pk).getBoundingClientRect() }; showS(curH.n, e.clientX, e.clientY); } else if (inp) { const col = lab.parentElement; curH = { n: inp.value, x: e.clientX, y: e.clientY, r: (col || lab).getBoundingClientRect() }; showS(inp.value, e.clientX, e.clientY); } else if (curH) hide(); }, true);
  document.addEventListener('mousemove', e => { if (curH && tip && tip.style.display === 'block') { /* DW 12-17: picture sits beside the list, never over the names */ curH.x = e.clientX; curH.y = e.clientY; showS(curH.n, e.clientX, e.clientY); } }, true);
  document.addEventListener('click', hide, true); }

/* ---------- DW 2026-12-12: each player's swing timing and chess-style (Elo) ratings ----------
   users/<uid>/timing/<derby|prac|game> = counts: O right on time (within 15 ms of what that pitch needed), e/l a hair early/late (16-45 ms, still good timing),
     E/L early/late (more than 45 ms), x missed for location, m misses, n swings. The game queues every swing in window.__tmQ (v494 pulltime patch).
   users/<uid>/elo/<derby|game> = {r rating, n rated events, hi best, seen:{eid:1}}. Start 1500.
   Rating change for one event: see elo.js (DW 2026-12-22: each round = moved on or went out, places count only in the final).
   The host's browser works out everyone's change when the event finishes (eventData/<eid>/elo); each player's own browser adds his change to his rating once. */
let myR = {}, presEv = null;
/* rate3 2026-12-29 (DW: "a perfect swing gets its own rating. So now we have 3 ratings Official/Unofficial/Perfect Swing and need tool tips"): the green third number.
   Players see it once Perfect Swing is open to them (pureOK); next to a name only when he has played a Perfect Swing event. Its events never touch the other two. */
/* rateclass 2026-12-30 (DW: "Anywhere the ratings show up I would like to rate the players by what they are used to Elite+ down to Rec-"): the lowest rating of each class.
   The ranges are DW's, column B of the "Rating Classes" tab in his player sheet: change them there and here. No rated events of that kind = no class ("no rated events should not show anything").
   Badge and event page: class, a space, number. Score list beside the batter/pitcher screen: only the class. Who is online and Friends: no ratings. Every tip lists all the classes (clsTip). */
const RCLS = [['Elite+', 2000], ['Elite', 1965], ['Elite-', 1930], ['Major+', 1895], ['Major', 1860], ['Major-', 1825], ['Watch List+', 1790], ['Watch List', 1755], ['Watch List-', 1720], ['AA+', 1685], ['AA', 1650], ['AA-', 1615], ['A+', 1580], ['A', 1545], ['A-', 1510], ['B+', 1475], ['B', 1440], ['B-', 1405], ['C+', 1370], ['C', 1335], ['C-', 1300], ['D+', 1265], ['D', 1230], ['D-', 1195], ['E+', 1160], ['E', 1125], ['E-', 1090], ['Rec+', 1055], ['Rec', 1020], ['Rec-', 0]];
const rcOf = r => r == null ? '' : (RCLS.find(c => Math.round(r) >= c[1]) || RCLS[RCLS.length - 1])[0];
const rcB = r => r == null ? '' : '<b class="rCls" style="color:#fff">' + rcOf(r) + '</b>\u00a0';   /* the class in front of a number */
const rcTx = (r, tail) => r == null ? '1,500, no class yet (no rated events)' : rcOf(r) + ' ' + Math.round(r).toLocaleString('en-US') + (tail || '');
const clsLow = i => i === RCLS.length - 1 ? 'under ' + RCLS[i - 1][1].toLocaleString('en-US') : RCLS[i][1].toLocaleString('en-US') + (i ? '' : ' or higher');
const clsTip = () => 'Rating classes and the lowest rating for each:\n' + RCLS.reduce((a, c, i) => a + c[0] + ' ' + clsLow(i) + (i % 3 === 2 ? '\n' : ' · '), '').trim();
/* the same list as a table in the ratings window (phones have no tips) */
const clsTable = () => { const rg = i => i === RCLS.length - 1 ? clsLow(i) : RCLS[i][1].toLocaleString('en-US') + (i ? ' to ' + (RCLS[i - 1][1] - 1).toLocaleString('en-US') : ' or higher'), mine = [myR.off, myR.derby, pureEvOK() ? myR.pure : null].map(x => x && x.r != null ? rcOf(x.r) : '');
  return '<h3 class="cond" style="margin:14px 0 4px">Rating classes</h3><div id="rcTab" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:2px 16px;white-space:nowrap;max-width:760px">' + RCLS.map((c, i) => '<div style="display:flex;justify-content:space-between;gap:8px;padding:2px 6px;border-radius:5px' + (mine.includes(c[0]) ? ';background:#2a2208;outline:1px solid var(--gold)' : '') + '"><b>' + c[0] + '</b><span style="color:var(--gold)">' + rg(i) + '</span></div>').join('') + '</div><div class="muted" style="font-size:12px;margin-top:4px">Your own classes are outlined in gold. A rating gets a class after your first rated event of that kind.</div>'; };
const RTIP = () => 'Your ratings\nOfficial (DW\'s Official derbies): ' + rcTx((myR.off || {}).r) + '\nUnofficial (derbies anyone makes): ' + rcTx((myR.derby || {}).r) + (pureEvOK() ? '\nPerfect Swing (green): ' + rcTx((myR.pure || {}).r) : '') + '\n\n' + clsTip() + '\n\nEveryone starts at 1,500. Practice events don\'t count.';
const PG = '#6dff8a';
/* DW 2026-12-16: players who left the lobby have no presence row, so read their ratings once from users/<uid>/elo (1500 / 1500 when they have none) */
const boardRC = {}, seenR = {};
/* startrate 2026-12-27: a phone hitter's row (phoneturn.js) has no ratings. Use the ones his row had before; never seen = {} (no number shown), not a made-up 1,500 */
const phRow = p => !!p && p.h === 't' && p.rd == null && p.ro == null;
function seenRate() { for (const [u, p] of Object.entries(lobbyPeople || {})) if (p && (p.rd != null || p.ro != null)) seenR[u] = { rd: p.rd, ro: p.ro, rp: p.rp }; }
function boardR(u) { const p = (lobbyPeople || {})[u]; if (phRow(p)) return seenR[u] || boardRC[u] || { none: 1 }; if (p) return p; if (!u || u === MACU) return null;
  if (!(u in boardRC)) { boardRC[u] = {}; get(ref(db, 'users/' + u + '/elo')).then(s => { const e = s.val() || {}; boardRC[u] = { ro: e.off && e.off.r != null ? e.off.r : null, rd: e.derby && e.derby.r != null ? e.derby.r : null, rp: e.pure && e.pure.r != null ? e.pure.r : null }; if (cur && !playing) try { drawEvent(); } catch (er) { } }).catch(() => { }); }
  return boardRC[u]; }
/* DW 12-19: SOS = average rating of the players in an event (official rating for official events, else unofficial) */
const rFld = K => K === 'pure' ? 'rp' : K && K !== 'derby' ? 'ro' : 'rd', sofK = (cfg, ev) => isPureCfg(cfg) ? 'pure' : !!(ev || {}).official;   /* rate3: Strength of Field uses the rating the event counts toward */
function sosOf(uids, off) { const us = [...new Set((uids || []).map(own).filter(u => u && u !== MACU && u !== CP.BYE))]; if (!us.length) return null;
  let t = 0, n = 0; us.forEach(u => { const p = boardR(u) || {}, r = p[rFld(off)]; if (p.none) return; n++; t += r != null ? +r : ELO0; }); return n ? Math.round(t / n) : null; }
/* DW 12-24: "SOF should not change during the game". Once the event has started it is the average of the starting ratings the host saved (state/er, the same ones the rating changes use),
   so nobody leaving or finishing another event moves it. Practice events have no saved ratings, so the host saves only the number (state/sof). */
function sofFix(st, elo) { st = st || {}; const v = st.er ? Object.values(st.er).map(x => +x[0]) : st.sof ? [+st.sof] : Object.values((elo || {}).rows || {}).map(x => +(x || {}).b).filter(x => x > 0);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; }
function sofEv(d, ev) { d = d || {}; return sofFix(d.state, d.elo) || sosOf(Object.keys(d.realPlayers || d.players || {}), sofK(d.config, ev)); }
async function sofSnap(d, ev) { const eid = cur.eid; if (sofSnap.busy === eid) return; sofSnap.busy = eid;
  try { const sof = await sosLoad(Object.keys(d.realPlayers || d.players || {}), sofK(d.config, ev)); if (sof && cur && cur.eid === eid) await update(ref(db, 'eventData/' + eid + '/state'), { sof }); }
  catch (e) { console.warn('sof start', e); setTimeout(() => { if (sofSnap.busy === eid) sofSnap.busy = null; }, 15e3); } }
async function sosLoad(uids, off) { const us = [...new Set((uids || []).map(own).filter(u => u && u !== MACU && u !== CP.BYE))].slice(0, 200); if (!us.length) return null;
  const rs = await Promise.all(us.map(u => { const p0 = (lobbyPeople || {})[u], p = phRow(p0) ? seenR[u] : p0 || boardRC[u]; const r = p ? p[rFld(off)] : undefined; if (r != null) return +r;
    return get(ref(db, 'users/' + u + '/elo/' + (off === 'pure' ? 'pure' : off ? 'off' : 'derby') + '/r')).then(x => x.val() != null ? +x.val() : ELO0).catch(() => ELO0); }));
  return Math.round(rs.reduce((a, b) => a + b, 0) / rs.length); }
/* DW 12-23: inside an event only ONE rating a player, the one he came in with (Official, Unofficial or Perfect Swing, whichever this event counts toward).
   Once the event has started that is the starting rating the host saved (state/er), so it never moves during the event. */
const pureRC = {}, pureNo = {};   /* pureNo: no Perfect Swing events yet */
function evR(u) { const d = (cur && cur.data) || {}, er = (d.state || {}).er, w = ((d.elo || {}).rows || {})[u]; if (!u || u === MACU) return null;
  if (er && er[u]) return +er[u][0]; if (w && w.b != null) return +w.b;
  const kind = eloKind(d.config || {}); if (kind === 'game') return null;
  if (kind === 'pure') { if (!(u in pureRC)) { pureRC[u] = null; get(ref(db, 'users/' + u + '/elo/pure/r')).then(s => { pureRC[u] = s.val() != null ? +s.val() : ELO0; if (s.val() == null) pureNo[u] = 1; if (cur && !playing) try { drawEvent(); } catch (e) { } }).catch(() => { }); } return pureRC[u]; }
  const p = boardR(u); if (!p || p.none) return null; const x = kind === 'off' ? p.ro : p.rd; return x != null ? +x : ELO0; }
/* has this player a rated event of the kind this event counts toward? (then his rating has a class) */
function evHas(u) { const d = (cur && cur.data) || {}, er = (d.state || {}).er, w = ((d.elo || {}).rows || {})[u]; if (er && er[u]) return (er[u][1] | 0) > 0; if (w && w.b != null) return +w.b !== ELO0;
  const kind = eloKind(d.config || {}); if (kind === 'pure') return !pureNo[u]; const p = boardR(u) || {}; return (kind === 'off' ? p.ro : p.rd) != null; }
const evRTip = u => { const k = eloKind(((cur && cur.data) || {}).config || {}); return (k === 'off' ? 'Official' : k === 'pure' ? 'Perfect Swing' : 'Unofficial') + ' rating coming into this event: ' + rcTx(evHas(u) ? evR(u) : null) + '\n\n' + clsTip(); };
const evTag = u => { const x = evR(u); return x != null ? ' <b class="rTag" title="" data-rt="' + evRTip(u) + '" style="color:var(--gold);font-size:12px;white-space:nowrap">' + (evHas(u) ? rcB(x) : '') + Math.round(x).toLocaleString('en-US') + '</b>' : ''; };
const clTag = u => { const x = evR(u); return x != null && evHas(u) ? ' <b class="rTag" title="" data-rt="' + evRTip(u) + '" style="color:var(--gold);font-size:13px;white-space:nowrap">' + rcOf(x) + '</b>' : ''; };   /* beside the batter/pitcher screen (DW: "just the words of the rating and not the number") */
function tmKind() { return hrPrac || (playing && playing.practice) || (cur && cur.ev && cur.ev.pracEv) ? 'prac' : (cur && cur.ev && cur.ev.official) ? 'off' : 'derby'; }   /* DW 2026-12-13: official derbies kept apart from open events */
async function tmFlush() {
  if (!me || !me.uid) return; let w = null; try { w = $('game').contentWindow; } catch (e) { }
  try { const B = w && w.__tmB; if (B && B.length) { const tk = B.splice(0, B.length), u2 = {}, K = 'ms_' + tmKind() + '/';   /* DW 2026-12-17: HR % by ms, 5 ms steps (e = early, l = late, c0 = perfect, x = missed location) */
    for (const r of tk) { const b = Math.max(-200, Math.min(200, Math.round((r.d | 0) / 5) * 5)), key = r.x ? 'x' : (b < 0 ? 'e' + (-b) : b > 0 ? 'l' + b : 'c0'); u2[K + key + '/n'] = (u2[K + key + '/n'] || 0) + 1; if (r.h) u2[K + key + '/h'] = (u2[K + key + '/h'] || 0) + 1; }
    for (const k in u2) u2[k] = increment(u2[k]); update(ref(db, 'users/' + me.uid + '/timing'), u2).catch(e => { console.warn('ms save', e); try { B.unshift(...tk); } catch (_) { } }); } } catch (e) { }
  let q = null; try { q = w && w.__tmQ; } catch (e) { } if (!q || !q.length) return;
  const take = q.splice(0, q.length), u = { n: increment(take.length) }, c = {};
  for (const r of take) { c[r.k] = (c[r.k] || 0) + 1; if (r.m) c.m = (c.m || 0) + 1; }
  for (const k in c) u[k] = increment(c[k]);
  const kind = tmKind();
  try { await update(ref(db, 'users/' + me.uid + '/timing/' + kind), u); const T = myR.tm = myR.tm || {}; const t = T[kind] = T[kind] || {}; for (const k in c) t[k] = (t[k] | 0) + c[k]; t.n = (t.n | 0) + take.length; myStatsDraw(); }
  catch (e) { console.warn('timing save', e); try { q.unshift(...take); } catch (_) { } }
}
setInterval(tmFlush, 4000);
/* pure 2026-12-22: Perfect Swing swings counted by the game (localStorage sbPureQ3, so a phone's game page can leave them too) go to users/<uid>/timing/pure3 (12-30: DW had everyone start at zero when its events opened to all; timing/pure and timing/pure2 = the old counts, kept, not shown) */
let pureBusy = false; async function pureFlush() { if (BG || pureBusy || !me || !me.uid || !myR.tm) return; const raw = LS('sbPureQ3'); if (!raw) return; let q = null; LS('sbPureQ3', null); try { q = JSON.parse(raw); } catch (e) { } if (!q || !q.n) return;
  pureBusy = true; const T = myR.tm.pure3 = myR.tm.pure3 || {}, u = {}; for (const k in q) { const max = k === 'best' || k === 'long'; if (max) { if (q[k] > (T[k] || 0)) u[k] = q[k]; } else u[k] = increment(q[k]); }
  try { await update(ref(db, 'users/' + me.uid + '/timing/pure3'), u); for (const k in q) { const p = k.split('/'), o = p[1] ? (T[p[0]] = T[p[0]] || {}) : T, f = p[1] || p[0]; o[f] = k === 'best' || k === 'long' ? Math.max(o[f] || 0, q[k]) : (o[f] || 0) + q[k]; } }
  catch (e) { console.warn('pure save', e); try { const n = JSON.parse(LS('sbPureQ3') || '{}'); for (const k in q) n[k] = k === 'best' || k === 'long' ? Math.max(n[k] || 0, q[k]) : (n[k] || 0) + q[k]; LS('sbPureQ3', JSON.stringify(n)); } catch (_) { } }
  pureBusy = false; }
setInterval(pureFlush, 4000);
/* sw2day 2026-12-29 (DW: "can we collect all data and keep it for two days?", then "Record all and delete 4 day old files"): every swing of every event, Daily Challenge and Hit Now goes to users/<uid>/timing/swl/<UTC day number>/<event> = JSON {at, m: p Perfect Swing / d derby, f field,
   h hitter, n event, s swings as in js/swing-list.js}. The game leaves them in sbSwQ. Sent 20 s after the last swing, so never while a pitch is up, and never into the live scores (everyone watching would download them). Days that are 4 days old are removed here. */
let swBusy = false; async function swUp() { if (BG || SIM || swBusy || !me || !me.uid || !myR.tm) return; const T = myR.tm.swl = myR.tm.swl || {}, day = Math.floor(Date.now() / 864e5), u = {}, sent = {}; let q = {}; try { q = JSON.parse(LS('sbSwQ') || '{}') || {}; } catch (e) { }
  for (const d in T) if (+d <= day - 4) u[d] = null;
  for (const k in q) { const o = q[k]; if (!o || !o.s || (o.u && o.u !== me.uid) || Date.now() - o.at > 4 * 864e5) { sent[k] = o && o.at; continue; } if (Date.now() - o.at < 20e3) continue; const { u: _, ...v } = o, D0 = Math.floor(o.at / 864e5); for (const d in T) if (+d !== D0 && T[d] && T[d][k]) u[d + '/' + k] = null;   /* an event over midnight: one copy */ u[D0 + '/' + k] = JSON.stringify(v); sent[k] = o.at; }
  if (!Object.keys(u).length && !Object.keys(sent).length) return; swBusy = true;
  try { if (Object.keys(u).length) await update(ref(db, 'users/' + me.uid + '/timing/swl'), u); for (const p in u) { const [d, k] = p.split('/'); if (!k) delete T[d]; else if (u[p]) (T[d] = T[d] || {})[k] = 1; else if (T[d]) delete T[d][k]; }
    const n = JSON.parse(LS('sbSwQ') || '{}') || {}; for (const k in sent) if (!n[k] || n[k].at === sent[k]) delete n[k]; LS('sbSwQ', Object.keys(n).length ? JSON.stringify(n) : null); }
  catch (e) { console.warn('swing save', e); } swBusy = false; }
setInterval(swUp, 15e3);
/* lagcheck 2026-12-30 (DW: "when someone says its laggy can you tell if its wifi, a slow device, or our server?"): js/lag-check.js leaves one short line a turn in sbLagQ (6 at most). Sent as ONE small text to
   users/<uid>/timing/lag, 30 s after the last change, so never while a pitch is up. w = ok / dev (slow device) / net (his internet) / srv (our server), f = frames a second, x = longest stop in ms,
   n = [ms to Cloudflare, ms to our server, lost, megabits], p / b = pitches / choppy ones, g = graphics level, d = device. */
let lagBusy = false, lagSent = LS('sbLagSent') || ''; const lagMine = () => { let a = []; try { a = JSON.parse(LS('sbLagQ') || '[]'); } catch (e) { } return Array.isArray(a) ? a.filter(x => x && (!x.u || (me && x.u === me.uid))) : []; };
async function lagUp() { if (BG || SIM || lagBusy || !me || !me.uid) return; const a = lagMine(), z = a[a.length - 1]; if (!z || Date.now() - z.t < 30e3) return; const k = me.uid + z.i + z.t; if (k === lagSent) return; lagBusy = true;
  try { await update(ref(db, 'users/' + me.uid + '/timing'), { lag: JSON.stringify(a.map(({ u, i, ...v }) => v)).slice(0, 1500) }); lagSent = k; LS('sbLagSent', k); } catch (e) { console.warn('lag save', e); } lagBusy = false; }
setInterval(lagUp, 15e3);
/* pagelog 2026-12-30 (KC13): how phone pages ended (lobby/pagelog.js), saved like the lag lines, at most once a minute and only when there is something new. noconn = this page lost its line to the scores */
/* gamewarm 2026-12-30: which field to fetch ahead for (lobby/gamewarm.js): only somebody who is in this event and has no game open */
window.__warmFor = () => { if (SIM || BG || playing || !me || !cur || !cur.ev || !cur.data || cur.ev.status === 'done' || !(cur.data.realPlayers || cur.data.players || {})[me.uid]) return null; return ((cur.data.config || {}).setup || {}).park || 'cs3'; };
window.__pgEv = () => (cur && cur.eid) || ''; let pgAt = 0, pgSent = LS('sbPgSent') || '', pgOff = 0;
async function pgUp() { if (BG || SIM || !me || !me.uid || Date.now() - pgAt < 60e3) return; let a = []; try { a = JSON.parse(LS('sbPgQ') || '[]'); } catch (e) { } const z = Array.isArray(a) && a[a.length - 1]; if (!z || me.uid + z.t === pgSent) return; pgAt = Date.now();
  try { await update(ref(db, 'users/' + me.uid + '/timing'), { pg: JSON.stringify(a.slice(-10)).slice(0, 1500) }); pgSent = me.uid + z.t; LS('sbPgSent', pgSent); } catch (e) { console.warn('page log', e); } }
setInterval(pgUp, 15e3);
/* adcount 2027-01-01 (DW: "count clicks on ads"): js/ad-count.js leaves clicks and views of sponsors' ads in sbAdQ; added up here in users/<uid>/timing/ads (ev_c, ev_v, ...). A click goes up within 15 s, views alone
   every 3 minutes, never while hitting. DW's own are thrown away. Totals are in the noon report (stats/daily_report.py). */
let adAt = Date.now(), adBusy = false;
async function adUp() { if (BG || SIM || adBusy || !me || !me.uid || playing || hrPrac) return; let q = {}; try { q = JSON.parse(LS('sbAdQ') || '{}') || {}; } catch (e) { } const ks = Object.keys(q).filter(k => /^[a-z0-9_]{1,42}$/.test(k) && q[k] > 0).slice(0, 30);
  if (!ks.length || (Date.now() - adAt < 180e3 && !ks.some(k => /_c$/.test(k)))) return; adBusy = true; adAt = Date.now(); LS('sbAdQ', null);
  if (!amOwner) try { await update(ref(db, 'users/' + me.uid + '/timing/ads'), Object.fromEntries(ks.map(k => [k, increment(Math.min(500, q[k] | 0))]))); }
    catch (e) { console.warn('ad count', e); try { const n = JSON.parse(LS('sbAdQ') || '{}') || {}; ks.forEach(k => n[k] = (n[k] || 0) + q[k]); LS('sbAdQ', JSON.stringify(n)); } catch (_) { } } adBusy = false; }
setInterval(adUp, 15e3);
if (window.__pgLog && !BG && !SIM) { let was = false; onValue(ref(db, '.info/connected'), s => { const on = !!s.val(); if (!on && was && !document.hidden) pgOff = Date.now(); if (on) { if (pgOff && Date.now() - pgOff > 8e3) window.__pgLog('noconn', (Date.now() - pgOff) / 1e3); pgOff = 0; was = true; } });
  document.addEventListener('visibilitychange', () => { pgOff = 0; }); }
/* the newest line in words, for a problem report */
const pgTxt = () => { try { const a = JSON.parse(LS('sbPgQ') || '[]').filter(x => Date.now() - x.t < 36e5).slice(-3); return a.length ? ' | Pages: ' + a.map(x => x.k + ' (' + x.w + ', ' + x.s + ' s) ' + Math.round((Date.now() - x.t) / 6e4) + ' min ago').join('; ') : ''; } catch (e) { return ''; } };
const lagTxt = () => { const a = lagMine(), z = a[a.length - 1]; if (!z) return ''; const n = z.n || []; return ' | Lag check ' + Math.round((Date.now() - z.t) / 6e4) + ' min ago: ' + ({ ok: 'all fine', dev: 'SLOW DEVICE', net: 'WEAK INTERNET', srv: 'OUR SERVER SLOW' }[z.w] || '?') + ', ' + z.f + ' frames/s, ' + z.b + ' of ' + z.p + ' pitches choppy, internet ' + n[0] + ' ms, server ' + n[1] + ' ms, graphics ' + z.g; };
/* leaders: only the moderators have it for now, so their own records are read (no list of every user) */
/* while only moderators play it, they are the players: their ids, looked up once */
let modIds = null; const modUids = () => PURE_EV ? Promise.resolve([]) : (modIds = modIds || Promise.all(Object.keys(MODS).slice(0, 40).map(k => get(ref(db, 'usernames/' + k)).then(x => { const v = x.val(); return typeof v === 'string' ? v : v && v.uid; }).catch(() => null))).then(L => L.filter(Boolean)));
/* everyone on the Perfect Swing lists: moderators (until it is open), players with Perfect Swing events, and you. Kept for 10 minutes */
async function pureFolk(S) { const c = pureFolk; if (c.L && Date.now() - c.at < 600e3) return c.L; const mods = await modUids();
  const us = [...new Set([me.uid, ...mods, ...Object.entries(((S || {}).T || {}).pure || {}).sort((a, b) => b[1][1] - a[1][1]).slice(0, 150).map(([i]) => S.U[i])])];
  c.L = (await Promise.all(us.map(async u => { const g = k => get(ref(db, 'users/' + u + '/' + k)).then(x => x.val()).catch(() => null), [n, tm, e] = await Promise.all([g('name'), g('timing/pure3'), g('elo/pure')]), T = tm || {}, E = e || {};
    return (T.n | 0) >= 10 || E.n ? { u, n: n || '?', t: { ...T, n: T.n | 0, ms: T.ms || 0, v0: T.v0 || 0, best: T.best | 0, rt: E.n ? Math.round(E.r) : 0 } } : null; }))).filter(Boolean); c.at = Date.now(); return c.L; }
async function pureRank() { const el = $('pureRank'); if (!el) return; try { let S = null; if (PURE_EV) try { S = await leadState(); } catch (e) { } const L = await pureFolk(S);
    /* DW 2026-12-29 10:04 PM: "rankings for Rating, Avg MS, Right Swing %, Most Home Runs, Longest HR" */
    const col = (h, tip, f, tx, none) => { const Q = L.filter(r => f(r.t) != null).sort((a, b) => f(b.t) - f(a.t)).slice(0, 10); return '<div title="' + tip + '" style="flex:1 1 150px;min-width:150px"><b>' + h + '</b>' + (Q.length ? Q.map((r, i) => '<div>' + (i + 1) + '. ' + cuN(r.u, r.n) + ' <b style="color:var(--gold)">' + tx(r.t) + '</b></div>').join('') : '<div class="muted">' + none + '</div>') + '</div>'; }, ten = f => t => (t.n | 0) >= 10 ? f(t) : null;
    const el2 = $('pureRank'); if (!el2) return; el2.innerHTML = L.length ? '<div style="display:flex;gap:14px 18px;flex-wrap:wrap">' + col('Rating', 'Perfect Swing rating. It starts at 1500 and moves only in Perfect Swing events.', t => t.rt || null, t => rcB(t.rt) + t.rt, 'No Perfect Swing events yet') + col('Avg ms', 'Average ms off perfect timing, lowest first', ten(t => -(t.ms || 0) / t.n), t => Math.round((t.ms || 0) / t.n) + ' ms', '-') + col('Right swing %', 'How often the swing fit the pitch', ten(t => (t.v0 || 0) / t.n), t => Math.round(100 * (t.v0 || 0) / t.n) + '%', '-') + col('Most home runs', 'All Perfect Swing home runs, Hit Now and events', ten(t => t.h | 0), t => String(t.h | 0), '-') + col('Longest home run', 'Longest Perfect Swing home run', ten(t => t.long || null), t => t.long + ' ft', '-') + '</div>' : 'Nobody has 10 swings yet. Everyone started at zero on December 30.'; } catch (e) { console.warn('pure leaders', e); el.textContent = 'The leaders did not load. Try again.'; } }
const PSW_MIN = 50;   /* swings needed for the timing boards */
async function pureTop(S) { const el = $('pureTop'); if (!el) return; try {
    const L = (await pureFolk(S)).filter(r => r.t.n >= PSW_MIN);
    const el2 = $('pureTop'); if (!el2) return;
    const col = (k, h, f, tx) => '<div><h3 class="cond ldT0" data-k="' + k + '" style="margin:10px 0 4px">' + h + '</h3><table><tbody>' + L.slice().sort((a, b) => f(b.t) - f(a.t)).slice(0, 10).map((r, i) => '<tr class="' + (r.u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td style="overflow-wrap:anywhere">' + cuN(r.u, r.n) + '</td><td class="n" style="white-space:nowrap"><b>' + tx(r.t) + '</b></td><td class="n muted" style="white-space:nowrap">' + r.t.n + ' swings</td></tr>').join('') + '</tbody></table></div>';
    el2.innerHTML = L.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px">' + col('ms', 'Closest average timing', t => -t.ms / t.n, t => Math.round(t.ms / t.n) + ' ms') + col('v0', 'Picks the right swing', t => t.v0 / t.n, t => Math.round(100 * t.v0 / t.n) + '%') + col('best', 'Most home runs in a row', t => t.best, t => String(t.best)) + '</div><div class="muted" style="font-size:11px;margin-top:3px">' + PSW_MIN + ' or more swings, Hit Now and events together.</div>' : 'Nobody has ' + PSW_MIN + ' swings yet.'; } catch (e) { console.warn('pure leaders', e); el.textContent = 'This part did not load. Try again.'; } }
async function myStatsLoad() {
  if (!me || !me.uid) return;
  try { const p = (await get(ref(db, 'users/' + me.uid)).catch(() => null))?.val() || {}; myR = { ...(p.elo || {}), tm: p.timing || {} }; } catch (e) { }
  myStatsDraw(); presRate();
  eloCatchUp();
}
const pct = (a, n) => n ? Math.round(100 * a / n) + '%' : '-';
function tmLine(t) { t = t || {}; const n = (t.O | 0) + (t.e | 0) + (t.l | 0) + (t.E | 0) + (t.L | 0);
  return n ? 'On time ' + pct((t.O | 0) + (t.e | 0) + (t.l | 0), n) + ' (right on ' + pct(t.O | 0, n) + ', a hair early ' + pct(t.e | 0, n) + ', a hair late ' + pct(t.l | 0, n) + ') · early ' + pct(t.E | 0, n) + ' · late ' + pct(t.L | 0, n) + ' · ' + n + ' timed swings' : 'No swings yet'; }
function myStatsDraw() {
  let el = $('myStats'); if (!el) { const pill = $('meName'); if (!pill) return; el = document.createElement('button'); el.id = 'myStats'; pill.after(el); el.onclick = ratingsOpen; }
  const one = x => '<span style="white-space:nowrap">' + (x && x.r != null ? rcB(x.r) + Math.round(x.r) : ELO0), sl = '/</span><wbr>';
  el.innerHTML = one(myR.off) + sl + one(myR.derby) + (pureEvOK() ? sl + '<span style="color:' + PG + '">' + one(myR.pure) + '</span></span>' : '</span>'); el.classList.toggle('lng', el.textContent.length > 26); el.title = ''; el.dataset.rt = RTIP() + ' Click for your full ratings, swing timing and the top players.'; el.setAttribute('aria-label', 'Your ratings: ' + el.textContent + '. Click for more');
}
/* careerwins 2026-12-31 (DW: "by the top put career wins then break down. Then the next 3 lines should just be the scores next to the names Official, Unofficial, and perfect swing"): the wins are the
   ones the Leaders count (leadState). The best rating so far is in the tip on each score. */
const rRow = (t, x, c) => '<div class="rRow"' + (c ? ' style="color:' + c + '"' : '') + '>' + t + ': <b title="" data-rt="' + esc((x && x.hi ? 'Best so far: ' + Math.round(x.hi).toLocaleString('en-US') + '\n' : '') + (x && x.r != null ? (x.n < 5 ? 'New: ' + (x.n | 0) + ' of 5 events played\n' : '') : 'No events yet\n') + '\n' + clsTip()) + '" style="color:' + (c || 'var(--gold)') + '">' + (x && x.r != null ? rcB(x.r) + Math.round(x.r) : ELO0) + '</b></div>';
async function careerWins() { const f = n => n.toLocaleString('en-US'); let h;
  try { const S = await leadState(), i = S.U.indexOf(me.uid), w = k => (((S.T[k] || {})[i] || [])[3]) | 0, o = w('off'), d = w('derby'), p = w('pure');
    h = 'Career wins: <b style="color:var(--gold)">' + f(o + d + p) + '</b> <span style="white-space:nowrap">(Official <b>' + f(o) + '</b></span> · <span style="white-space:nowrap">Unofficial <b>' + f(d) + '</b></span>' + (pureEvOK() || p ? ' · <span style="white-space:nowrap;color:' + PG + '">Perfect Swing <b>' + f(p) + '</b></span>' : '') + ')'; }
  catch (e) { console.warn('career wins', e); h = 'Career wins: <span class="muted">did not load. Close this and open it again.</span>'; }
  if ($('mRateW')) $('mRateW').innerHTML = h; }
async function ratingsOpen() {
  let m = $('mRate'); if (!m) { m = document.createElement('div'); m.id = 'mRate'; m.className = 'modal'; m.innerHTML = '<div class="card" style="max-width:820px"><div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><h2 class="cond" style="font-size:26px;flex:1">Ratings and timing</h2><button id="mRateX" title="Close">Close</button></div><div id="mRateB"></div></div>'; document.body.appendChild(m); $('mRateX').onclick = () => show('mRate', false); m.onclick = e => { if (e.target === m) show('mRate', false); }; }
  show('mRate'); const B = $('mRateB'); tmFlush(); pureFlush();
  const T = myR.tm || {};
  B.innerHTML = '<div style="font-size:17px;margin-bottom:4px"><b>' + esc(me.name) + '</b></div>' + '<button id="mRatePt" title="How points are won and lost, with examples" style="margin:2px 0 8px;background:#2a2208;border-color:var(--gold);color:var(--gold)">How rating points work ›</button>' +
    '<div id="mRateW" style="font-size:16px;margin-bottom:6px" title="First places in finished events with 4 or more players. Practice events don\'t count.">Career wins: <span class="muted">Loading…</span></div>' +
    rRow('Official', myR.off) + rRow('Unofficial', myR.derby) + (pureEvOK() ? rRow('Perfect Swing', myR.pure, PG) : '') +
    '<div style="margin-top:8px"><b>Swing timing</b> <span class="muted">(against what each pitch needed; warm-ups not counted)</span></div>' +
    '<div>Open derby events: ' + tmLine(T.derby) + '</div><div>Official derbies: ' + tmLine(T.off) + '</div><div>Practice: ' + tmLine(T.prac) + '</div>' +
    '<div class="muted" style="font-size:12px;margin-top:4px">Right on time = within 0.015 s. A hair early/late = 0.016 to 0.045 s, still good timing: a hair early pulls it, a hair late goes the other way.</div>' +
    (pureOK() ? '<h3 class="cond" style="margin:14px 0 4px;color:#6dff8a">Perfect Swing</h3>' + MyHitter.stats((myR.tm || {}).pure3) + (pureEvOK() ? '<div style="margin-top:8px"><b>Perfect Swing rankings</b> <span class="muted">(10 swings or more)</span></div><div id="pureRank" class="muted">Loading…</div><button id="pureLd" class="rtTab on" style="margin-top:8px" title="The Perfect Swing leader boards: wins, home runs, rating, timing and more">🏅 Perfect Swing leaders</button>' : '') : '') +
    clsTable() +
    '<h3 class="cond" style="margin:14px 0 6px;display:flex;gap:8px;align-items:center">Top ratings <button id="rtOpen" class="rtTab on" title="Unofficial rating: HR Derby events anyone makes">Unofficial</button><button id="rtOff" class="rtTab" title="Official rating: DW\'s Official Home Run Derby events only">Official</button>' + (pureEvOK() ? '<button id="rtPure" class="rtTab" title="Perfect Swing rating: Perfect Swing events only">⚡ Perfect Swing</button>' : '') + '</h3><div id="rtWrap"><div id="mRateTop" class="muted">Loading…</div></div>' +
    '<div class="muted" style="font-size:12px;margin-top:8px">Chess-style rating: everyone starts at 1,500, and beating higher-rated players counts more. Press How rating points work at the top for the whole story with examples.</div>';
  $('mRatePt').onclick = ptsOpen;
  const tabs = k => { $('rtOpen').classList.toggle('on', k === 'derby'); $('rtOff').classList.toggle('on', k === 'off'); if ($('rtPure')) $('rtPure').classList.toggle('on', k === 'pure'); $('rtWrap').innerHTML = '<div id="mRateTop" class="muted">Loading…</div>'; rateTop(k); };
  $('rtOpen').onclick = () => tabs('derby'); $('rtOff').onclick = () => tabs('off'); if ($('rtPure')) $('rtPure').onclick = () => tabs('pure');
  if ($('pureLd')) $('pureLd').onclick = () => { show('mRate', false); leadersOpen('pure'); };
  careerWins(); rateTop('derby'); if (pureEvOK()) pureRank();
}
/* min10 2026-12-28 (DW: "Make the leaderboards a minimum 10 events to qualify unless its hr distance"): wins, Win %, home runs and rating need 10 events, and so do the
   two ratings-leader crowns. The longest home run lists are open to everyone; Average distance keeps its 100 home runs. */
const EV_MIN = 10;
/* the players with the best rating and 10+ rated events, best first. A player's record is 4 KB, so it never reads further down than it must:
   Unofficial = from the top down in small steps (nearly everyone up there has 10). Official = few have 10 yet, so only the rating of each player who has (from the Leaders sums)
   is read, a few bytes each. */
async function ratedTop(K, N, more = Math.ceil(N * .3) + 4) { const out = []; let cur0 = null, n = N === 1 ? 1 : N + 4;
  for (let page = 0; page < 8 && out.length < N; page++) { const got = [];
    const s = await get(cur0 ? query(ref(db, 'users'), orderByChild('elo/' + K + '/r'), endBefore(cur0[0], cur0[1]), limitToLast(n)) : query(ref(db, 'users'), orderByChild('elo/' + K + '/r'), limitToLast(n)));
    s.forEach(x => { const v = x.val() || {}, e = v.elo && v.elo[K]; got.push([e && e.r != null ? e.r : null, x.key, v.name, e ? e.n | 0 : 0]); });
    const low = got[0]; for (const [r, u, nm, e] of got.reverse()) if (r != null && nm && e >= EV_MIN) out.push({ u, n: nm, r, e });
    if (got.length < n || low[0] == null) break; cur0 = low; n = more; }
  return out.slice(0, N); }
/* the top list is kept for 10 minutes on this device */
async function topRated(K, N) { const k = 'sbTop10_' + K; let c = null; try { c = JSON.parse(LS(k) || 'null'); } catch (e) { } if (c && c.N >= N && Date.now() - c.at < 600e3) return c.rows.slice(0, N);
  let us = null; if (K === 'off') try { const S = await leadState(); us = Object.entries(S.T.off).filter(([, t]) => t[1] >= EV_MIN - 2).map(([i]) => S.U[i]); } catch (e) { }
  if (K === 'pure') { us = []; try { const S = await leadState(); us = Object.entries((S.T || {}).pure || {}).sort((a, b) => b[1][1] - a[1][1]).slice(0, 300).map(([i]) => S.U[i]); } catch (e) { } for (const u of [...await modUids(), ...(myR.pure ? [me.uid] : [])]) if (!us.includes(u)) us.push(u); }   /* elo/pure has no index in the database rules, so a query would download every user: only the players with Perfect Swing events are read */
  let rows; if (us && us.length <= 400) { const er = await eloRead(us, K); rows = us.filter(u => er[u][1] >= EV_MIN).map(u => ({ u, r: er[u][0], e: er[u][1] })).sort((a, b) => b.r - a.r).slice(0, N);
    await Promise.all(rows.map(async x => { x.n = (await get(ref(db, 'users/' + x.u + '/name'))).val() || '?'; })); }   /* today's username */
  else rows = await ratedTop(K, N);
  try { LS(k, JSON.stringify({ at: Date.now(), N, rows })); } catch (e) { } return rows; }
async function rateTop(K) {
  try { const rows = await topRated(K, 50);
    if (!rows.length && K === 'pure') { const el = $('mRateTop'); if (el) el.outerHTML = '<div id="mRateTop" class="muted">Nobody has ' + EV_MIN + ' Perfect Swing events yet.</div>'; return; }
    if (!rows.length && K === 'off') { const el = $('mRateTop'); if (el) el.outerHTML = '<div id="mRateTop" class="muted">Nobody has ' + EV_MIN + ' official events yet. The next one is tonight at 9 PM Eastern.</div>'; return; }
    $('mRateTop').outerHTML = rows.length ? '<div class="muted" style="font-size:12px;margin-bottom:4px">' + EV_MIN + ' or more events to be on this list.</div><table><thead><tr><th>#</th><th>Player</th><th class="n">Rating</th><th class="n">Events</th></tr></thead><tbody>' + rows.map((x, i) => { return '<tr class="' + (x.u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td><span class="cu" data-u="' + esc(x.u) + '" data-n="' + esc(x.n || '') + '">' + bdg(x.u) + esc(x.n) + '</span></td><td class="n" style="white-space:nowrap" title="" data-rt="' + clsTip() + '"><b>' + rcB(x.r) + Math.round(x.r) + '</b></td><td class="n">' + x.e + '</td></tr>'; }).join('') + '</tbody></table>' : '<div class="muted">Nobody has ' + EV_MIN + ' rated events yet.</div>';
  } catch (e) {   /* the full list needs the 2026-12-12 rules (users readable + indexed); until then, the players in the lobby now */
    if (K === 'pure') { const el = $('mRateTop'); if (el) el.textContent = 'The list did not load. Try again.'; return; }
    if (K === 'off') { const el = $('mRateTop'); if (el) el.outerHTML = '<div id="mRateTop" class="muted">The official list starts once the new database rules are published.</div>'; return; }
    const rows = Object.entries(lobbyPeople || {}).filter(([, p]) => p && p.rd != null).sort((a, b) => b[1].rd - a[1].rd);
    const el = $('mRateTop'); if (el) el.outerHTML = '<div class="muted" style="margin-bottom:4px">Players in the lobby right now:</div>' + (rows.length ? '<table><tbody>' + rows.map(([u, p], i) => '<tr class="' + (u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td>' + cuN(u, p.name) + '</td><td class="n"><b>' + Math.round(p.rd) + '</b></td></tr>').join('') + '</tbody></table>' : '<div class="muted">No rated players here yet.</div>'); }
}
/* eloLive 2026-12-22 (DW): "Can each hitter get their rating as soon as they are eliminated and +/- on the event chart as soon as their round is complete".
   The host's lobby writes everyone's rating and event count once, right after the start (state/er = {uid: [rating, events]}). Every browser then works out the same +/- from the
   rounds and games already decided. The rating itself is saved to each profile when the event finishes (the database rules only allow it then). */
const eloKind = cfg => cfg.kind === 'game' ? 'game' : isPureCfg(cfg) ? 'pure' : (cur.ev && cur.ev.official) ? 'off' : 'derby';
const eloKf = kind => kind === 'off' && isNine(cur.ev) ? NINE_K : 1;
function eloBest(d, st) { const best = {}; for (const [e, p] of Object.entries(finalPlaces(d, st))) { if (e === MACU || e === CP.BYE || p == null) continue; const u = own(e); if (best[u] == null || p < best[u]) best[u] = p; } return best; }
/* startrate 2026-12-27 (DW: everyone hitting showed 1,500): the host's page saved state/er only after the start, and a host on a phone had already gone to the game page,
   so until his turn was over the list fell back on the lobby rows, and a phone hitter's row has no ratings. Now they are read just before the start and go out in the same
   write. Only the rating and the number of events are read, not the list of every event he played. Not there in 4 seconds: start anyway, eloSnap does it as before. */
async function eloRead(us, kind) { const er = {}; await Promise.all(us.map(async u => { const [r, n] = await Promise.all(['r', 'n'].map(k => get(ref(db, 'users/' + u + '/elo/' + kind + '/' + k)))); er[u] = [r.val() != null ? +r.val() : ELO0, n.val() | 0]; })); return er; }
async function eloStart(d, cfg) { try { const us = [...new Set(Object.keys(d.players || {}).map(own))].filter(u => u && u !== MACU && u !== CP.BYE && (d.realPlayers || d.players)[u]);
    if (us.length < 2 || cfg.pracEv || (cur.ev || {}).pracEv) return null;
    return await Promise.race([eloRead(us, eloKind(cfg)), new Promise(r => setTimeout(() => r(null), 4000))]); } catch (e) { console.warn('rating before start', e); return null; } }
async function eloSnap(d, st, cfg) {
  const eid = cur.eid; if (eloSnap.busy === eid) return; eloSnap.busy = eid;
  try { const real = d.realPlayers || d.players || {}, us = [...new Set(Object.values(st.cp ? st.cp.seeds || {} : (st.hist || {})[0] || {}).map(own))].filter(u => real[u]); if (us.length < 2) return;
    const er = await eloRead(us, eloKind(cfg));
    if (cur && cur.eid === eid) await update(ref(db, 'eventData/' + eid + '/state'), { er }); }
  catch (e) { console.warn('rating start', e); setTimeout(() => { if (eloSnap.busy === eid) eloSnap.busy = null; }, 15e3); }
}
const cpHas = (cp, m, e) => !m.A && CP.cpVal(cp, m.a) === e || !m.B && CP.cpVal(cp, m.b) === e;   /* a round robin game further on, not filled in yet */
const eloChamp = st => { try { const c = st.cp && CP.cpChampion(st.cp); return c ? { [own(c)]: 1 } : {}; } catch (e) { return {}; } };   /* the champion's +5 shows with his result, not a few seconds later */
let eloLiveC = { k: '' };
function eloLive(d, st) { try {
  const er = st.er; if (!er || (st.round ?? -1) < 0 || !cur) return null;
  const sc = (d.scores || {})[skOf(st)] || {}, done = st.status === 'done' || (cur.ev || {}).status === 'done' || !!st.mac;
  const k = [cur.eid, skOf(st), st.t, st.status, done, Object.keys(er).length, Object.values(st.gf || {}).length, Object.values(st.eh || {}).filter(e => e && e.w != null).length, Object.values(sc).filter(x => x && x.done).length, st.flow ? st.cp.m.filter(m => m.w != null).length : '', done && d.elo && d.elo.rows ? 'saved' : ''].join('/');
  if (eloLiveC.k !== k) { const s2 = done ? st : eloNow(st, sc, rs => movers(st, st.round | 0, rankRows(rs), (st.plan || [])[(st.round | 0) + 1] | 0), PTS, u => gfIs(st, u)), v = eloSoFar(s2, er, own, done ? eloBest(d, st) : eloChamp(s2), eloKf(eloKind(d.config || {})));
    if (done && d.elo && d.elo.rows) { const lr = Object.keys(v.by).pop(); for (const u in v.d) { const x = d.elo.rows[u]; if (!x || x.d == null || +x.d === v.d[u]) continue; if (lr != null && v.by[lr][u] != null) v.by[lr][u] += +x.d - v.d[u]; v.d[u] = +x.d; } }   /* what was really saved wins: events from before the winner's +5 (2026-12-29) keep their numbers */
    const all = Object.values(st.cp ? st.cp.seeds || {} : (st.hist || {})[0] || {}), inNow = st.cp ? [] : Object.values((s2.hist || {})[s2.round] || {});
    const eOut = e => st.cp ? (st.cp.kind === 'rr' ? !st.cp.m.some(m => m.w == null && (m.A === e || m.B === e || cpHas(st.cp, m, e))) : CP.cpFinal(st.cp)[e] || (st.cp.kind && outIn(st.cp, e))) : !inNow.includes(e);
    v.show = new Set([...v.had].filter(u => done || all.filter(e => own(e) === u).every(eOut)));   /* DW 12-22: only once he is out, or the event is decided */
    eloLiveC = { k, v }; }
  return eloLiveC.v; } catch (e) { console.warn('rating live', e); return null; } }
const eloPM = n => '<b style="color:' + (n > 0 ? '#5fd38a' : n < 0 ? '#ff6b6b' : '#ccc') + '">' + (n > 0 ? '+' : '') + n + '</b>';
const eloCell = (L, e) => { const u = own(e); return L && L.show.has(u) ? '<span style="white-space:nowrap" title="" data-rt="Rating change in this event, and the new rating\n\n' + clsTip() + '">' + eloPM(L.d[u]) + ' <small class="muted">' + rcB(L.R[u].r + L.d[u]) + Math.round(L.R[u].r + L.d[u]).toLocaleString('en-US') + '</small></span>' : ''; };
/* my own line: his new rating the moment he is out */
function eloMine(d, st) { const L = eloLive(d, st), u = me.uid; if (!L || !L.show.has(u)) return '';
  const kind = eloKind(d.config || {}), nm = kind === 'off' ? 'Official rating' : kind === 'pure' ? 'Perfect Swing rating' : 'Unofficial rating', fin = (cur.ev || {}).status === 'done' || !!st.mac, es = myEntries(d);
  return '<div style="margin-top:6px;font-size:17px">' + 'Your new ' + nm + ': <b style="color:var(--gold)">' + Math.round(L.R[u].r + L.d[u]).toLocaleString('en-US') + '</b> (' + eloPM(L.d[u]) + ')' + (!fin ? ' <span class="muted" style="font-size:13px">It is saved to your profile when the event finishes.</span>' : '') + '</div>'; }
/* host: work out everyone's rating change once the event is over */
async function eloSave(d, st, cfg) {
  if (eloSave.busy === cur.eid) return; eloSave.busy = cur.eid; const eid = cur.eid, kind = eloKind(cfg);
  try {
    const real = d.realPlayers || d.players || {}, all = eloBest(d, st), er = st.er, best = {};
    for (const u in all) if (real[u]) best[u] = all[u];
    const us = Object.keys(best), N = er ? Math.max(us.length, Object.keys(er).length) : us.length;
    if (us.length < 2) { await update(ref(db, 'eventData/' + eid), { elo: { kind, none: true, at: serverTimestamp() } }); return; }
    const R = {}, rows = {}, pl = real; let ch;
    if (er) { const L = eloSoFar(st, er, own, all, eloKf(kind)); ch = L.d; for (const u of us) R[u] = L.R[u] || { r: ELO0, n: 0 }; for (const u of us) if (ch[u] == null) ch[u] = 0; }   /* the same numbers everyone saw during the event */
    else { await Promise.all(us.map(async u => { const x = (await get(ref(db, 'users/' + u + '/elo/' + kind)).catch(() => null))?.val() || {}; R[u] = { r: x.r != null ? +x.r : ELO0, n: x.n | 0 }; }));
      const P = eloPairs(st, own, u => best[u] != null, best); ch = winFloor(eloChanges(us, R, P, eloKf(kind)), P, best); }
    for (const a of us) rows[a] = { b: Math.round(R[a].r), d: ch[a], p: best[a], n: (pl[a] || {}).name || '' };
    await update(ref(db, 'eventData/' + eid), { elo: { kind, at: serverTimestamp(), N, rows } });
    await update(ref(db, 'events/' + eid), { elo: true }).catch(() => { });
  } catch (e) { console.warn('rating save', e); eloSave.busy = null; if (cur && cur.ev && cur.ev.status !== 'done') macCountFail[eid] = 1; }
}
/* every player: add my change once (seen/<eid> keeps it from counting twice) */
async function eloApply(eid, E) {
  if (!me || !E || !E.rows || !E.rows[me.uid]) return; const kind = ['game', 'off', 'pure'].includes(E.kind) ? E.kind : 'derby', key = 'sbElo_' + eid;
  if (LS(key) || eloApply.busy === eid) return; eloApply.busy = eid; const dlt = +E.rows[me.uid].d || 0;
  if (dlt && E.N === 2 && noDuel(me.uid, Object.keys(E.rows))) { LS(key, '0'); eloApply.busy = null; return; }   /* the host still had an older page: these points are not taken */
  /* anti-cheat (rules 2026-12-12): the new rating must equal old + the host's change for this event, and eloGot/<eid>/<uid> (never removable) is set in the same write */
  try { if ((await get(ref(db, 'eloGot/' + eid + '/' + me.uid)).catch(() => null))?.val()) { LS(key, '1'); return; }
    const x = (await get(ref(db, 'users/' + me.uid + '/elo/' + kind)).catch(() => null))?.val() || {}; const seen = x.seen || {}; if (seen[eid]) { LS(key, '1'); return; }
    const r = (x.r != null ? +x.r : ELO0) + dlt, nx = { ...x, r, n: (x.n | 0) + 1, hi: Math.max(x.hi != null ? +x.hi : ELO0, r), seen: { ...seen, [eid]: 1 }, last: eid };
    await update(ref(db), { ['users/' + me.uid + '/elo/' + kind]: nx, ['eloGot/' + eid + '/' + me.uid]: true });
    LS(key, '1'); myR[kind] = nx; myStatsDraw(); presRate();
  } catch (e) { console.warn('rating apply', e); } finally { eloApply.busy = null; }
}
/* left before an event finished? pick up its rating change next time. evlight: the browser keeps a list of the events I opened and looks only at those,
   however old, instead of at every event on the list. Once, it also looks through the 3 days before this change. */
function eloOpen() { let a = []; try { a = JSON.parse(LS('sbEloOpen') || '[]'); } catch (e) { } return Array.isArray(a) ? a : []; }
function eloJoined(eid) { if (BG || LS('sbElo_' + eid)) return; LS('sbEloOpen', JSON.stringify([...eloOpen().filter(x => x[0] !== eid), [eid, Date.now()]].slice(-60))); }
async function eloOldOnce() { try { if (BG || LS('sbEloOld') || !me || !me.uid || !me.name || cur || playing || hrPrac) return; const cut = Date.UTC(2026, 11, 25);
  if (evNow() > cut + 14 * 864e5) { LS('sbEloOld', '1'); return; }
  const at = (await get(ref(db, 'users/' + me.uid + '/at'))).val(); if (!at || evNow() - at < 3600e3) { LS('sbEloOld', '1'); return; }   /* a brand-new player has nothing to look up */
  const s = await get(query(ref(db, 'events'), orderByChild('created'), startAt(cut - 4 * 864e5), endAt(cut))); LS('sbEloOld', '1');
  const ids = []; s.forEach(x => { const e = x.val(); if (e && e.elo && !LS('sbElo_' + x.key)) ids.push(x.key); });
  for (const id of ids) { const mine = (await get(ref(db, 'eventData/' + id + '/elo/rows/' + me.uid)).catch(() => null))?.val(); if (mine) eloJoined(id); else LS('sbElo_' + id, '0'); }
  if (ids.length) eloCatchUp(); } catch (e) { } }
setTimeout(eloOldOnce, 40000);
let eloCU = 0; function eloCatchUpSoon() { if (!me || Date.now() - eloCU < 30000) return; eloCU = Date.now(); setTimeout(eloCatchUp, 1500); }
async function eloCatchUp() { if (BG || !me || !me.uid) return;
  for (const [eid, at] of eloOpen()) { let drop = !!LS('sbElo_' + eid);
    if (!drop) try { const e = lobbyEvents[eid]; if (e && !e.elo) continue;
      const r = (await get(ref(db, 'eventData/' + eid + '/elo')))?.val(); if (r) { if (r.rows && r.rows[me.uid]) await eloApply(eid, r); else LS('sbElo_' + eid, '0'); }
      drop = !!LS('sbElo_' + eid) || Date.now() - at > 7 * 864e5; } catch (e) { drop = Date.now() - at > 7 * 864e5; }
    if (drop) LS('sbEloOpen', JSON.stringify(eloOpen().filter(x => x[0] !== eid))); }
}

/* ---------- DW 2026-12-12: chat filter, mute for hosts and moderators, kick for moderators only (DW 12-20), ban for moderators ----------
   mods/<username key> = true (DW sets them; DW the owner always counts), bans/<uid> = {n, by, at}, mutes/<uid> = {until, by} (lobby and every event),
   eventData/<eid>/mutes/<uid> = {until} (host or moderator), eventData/<eid>/kicked/<uid> = {n, by} (moderators only since 12-20; he cannot join again).
   nameInvite/<key> = email: DW lets that email take a reserved name (EW, DW2). The rules check all of it. */
let MODS = {}, BANS = {}, MUTES = {}, modOn = false;
function modWatch() { if (modOn) return; modOn = true;   /* onValue, not watch(): these stay on when the lobby re-enters (unwatchAll) */
  const watch = (r, fn) => onValue(r, fn, () => { });
  watch(ref(db, 'mods'), s => { MODS = s.val() || {}; drawLobby(); pureLate(); });
  watch(ref(db, 'bans'), s => { BANS = s.val() || {}; if (BANS[me.uid]) bannedScreen(); });
  watch(ref(db, 'mutes'), s => { MUTES = s.val() || {}; });
  watch(ref(db, 'siteConfig/stats'), s => { SITE0 = s.val() || null; sitePick(); });
  watch(ref(db, 'siteConfig/pub'), s => { SITEP = s.val() || null; sitePick(); });   /* DW 12-20: leaders keep updating with no moderator on */
  watch(ref(db, 'noCreate'), s => { NOCREATE = s.val() || {}; try { $('newEv').style.display = NOCREATE[me.uid] ? 'none' : ''; } catch (e) { } });
  watch(ref(db, 'siteConfig/promo'), s => { PROMO = s.val() || null; promoDraw(); });
  /* bcnew 2026-12-28 (DW: cut the database downloads): this asked for the last two of DW's voice clips, however old: about 240 KB on every lobby load, for clips from Dec 18. Now only
     clips from the last few minutes are asked for. The 5 s wait lets the server's clock arrive first; the 10-minute steps let everybody ask for the same thing. */
  setTimeout(() => watch(query(ref(db, 'bcast'), orderByKey(), startAt(keyAt(Math.floor((evNow() - 60e3) / 600e3) * 600e3)), limitToLast(2)), bcSnap), 5000);   /* DW talks to everyone */
  setTimeout(statsRefresh, 20e3); setInterval(statsRefresh, 600e3); }
/* sitestats 2026-12-18 (DW): "at the top of lobby have a home run counter [and] a tournaments completed counter. Where it says how many people are in the
   lobby put / then how many are registered." An owner's or moderator's lobby adds them up every 10 minutes (results = finished events with 2+ players,
   usernames = registered) and saves siteConfig/stats; everyone else just reads that one small record. Needs the rules clause siteConfig/stats. */
/* DW 12-20: "Always make usernames clickable": a name with its uid opens the same history/mod menu as everywhere else (.cu) */
const cuN = (u, n) => u ? '<span class="cu" data-u="' + esc(u) + '" data-n="' + esc(n || '') + '">' + bdg(u) + esc(n || '?') + '</span>' : esc(n || '?');
let lbLdK = 'week';   /* DW 12-19: default this week */
function lbLdDraw() { const box = $('lbLdRows'); if (!box) return; const L = (SITE && SITE.ld) || null, rows = (L && L[lbLdK]) || [];
  const h = !L ? 'Loading…' : !rows.length ? (lbLdK === 'today' ? 'No home runs yet today.' : 'Nothing yet this week.') : rows.map((r, i) => '<div class="lr"><i>' + (i + 1) + '</i><span>' + cuN(r[2], r[0]) + '</span><b>' + (r[1] | 0) + (lbLdK === 'wins' ? (r[1] === 1 ? ' win' : ' wins') : ' HR') + '</b></div>').join('');
  if (box.innerHTML !== h) box.innerHTML = h; box.classList.toggle('muted', !rows.length);
  document.querySelectorAll('#lbLdTabs button').forEach(b => b.classList.toggle('on', b.dataset.k === lbLdK)); }
document.querySelectorAll('#lbLdTabs button').forEach(b => b.onclick = () => { lbLdK = b.dataset.k; lbLdDraw(); });
{ const a = $('lbLdAll'); if (a) a.onclick = e => { e.preventDefault(); leadersOpen(); }; }
function drawSite() { lbLdDraw(); let b = $('siteStats'); if (!b) { b = document.createElement('div'); b.id = 'siteStats'; const sc = $('lbStatC'); if (sc) sc.appendChild(b); else { const pr = $('playRow'); if (!pr) return; (($('newHint') || pr)).before(b); } }
  const f = n => Number(n || 0).toLocaleString('en-US');
  b.style.display = SITE ? '' : 'none'; if (!SITE) return;
  const h = $('lbStatC') ? '<span title="Home runs hit in every finished event">⚾ Home runs hit <b>' + f(SITE.hr) + '</b></span><span title="Events finished with 2 or more players">🏆 Tournaments played <b>' + f(SITE.done) + '</b></span>' + (PR.n == null ? '' : '<span title="People in the lobby (counted every 10 minutes)">👥 In the lobby now <b>' + f(PR.n) + '</b></span>') + (SITE.reg ? '<span title="Everyone who has made an account">📝 Registered <b>' + f(SITE.reg) + '</b></span>' : '') : '<span title="Home runs hit in every finished event">⚾ <b>' + f(SITE.hr) + '</b> home runs</span><span title="Events finished with 2 or more players">🏆 <b>' + f(SITE.done) + '</b> tournaments completed</span>';
  if (b.innerHTML !== h) b.innerHTML = h; }
/* leadlight 2026-12-26 (DW: "don't ever load all 4500 events for anyone ever"): everything up to the last daily run comes added up from leaders-past.json on our own
   server; only events finished since then are read, and this browser keeps the sum, so it never reads the same event twice. NEVER read all of results/ again. */
let LDS = null, ldBusy = null, ldAt = 0;
const ldKeep = async S => { try { const c = await caches.open('sbLead'); await c.put('/sbLead', new Response(JSON.stringify(S))); } catch (e) { } };
const ldKept = async () => { try { const r = await (await caches.open('sbLead')).match('/sbLead'); const S = r && await r.json(); return S && S.v === 1 && S.cut > 0 ? S : null; } catch (e) { return null; } };
function leadState() { if (ldBusy) return ldBusy; if (LDS && Date.now() - ldAt < 60e3) return Promise.resolve(LDS);
  ldBusy = (async () => { let S = LDS || await ldKept(), ldNew = 0;
    /* leadfile 2026-12-29: the file on our own server is used whenever it is newer than what this browser kept (its cut is in the tiny nightly-past.json). Before, a browser back within 36 hours read everything it had missed from the database (up to 0.9 MB) */
    const hr = Math.floor(Date.now() / 3600e3); let want = !S;
    if (S && S.cut < evNow() - 3 * 3600e3) try { const r = await fetch('nightly-past.json?d=' + hr); want = r.ok && +(await r.json()).cut > S.cut; } catch (e) { }
    if (want) { const r = await fetch('leaders-past.json?d=' + hr), P = r.ok ? await r.json() : null; if (P && (!S || P.cut > S.cut)) S = P; }
    if (!S) throw new Error('the leaders file did not load');
    let N; do { N = []; const q = await get(query(ref(db, 'results'), orderByChild('at'), startAt(S.cut + 1), limitToFirst(500))); q.forEach(x => { N.push([x.key, x.val()]); });
      for (const [id, r] of N) addResult(S, id, r, isNightly); ldNew += N.length; } while (N.length >= 500);   /* more than 500 since the file was made: go on, or the newest wins are missing */
    S.wk = S.wk.filter(x => x[0] > evNow() - 8 * 864e5);
    LDS = S; ldAt = Date.now(); if (ldNew) ldKeep(S); return S; })().finally(() => { ldBusy = null; });
  return ldBusy; }
function siteCalc(S) { const n = ET(evNow()), day0 = evNow() - n.getHours() * 3600e3 - n.getMinutes() * 60e3 - n.getSeconds() * 1e3; return { hr: S.hr, done: S.done, ld: boxes(S, evNow(), day0) }; }
/* DW 12-20 ("yes update"): with no moderator's lobby open the counts and the small Leaders box froze. Any open lobby now works them out when both saved copies
   are over 10 minutes old and saves them to siteConfig/pub (the rules let only one lobby do it every 9 minutes). The newer copy is shown. */
let SITE0 = null, SITEP = null;
function sitePick() { const a = SITE0, b = SITEP; SITE = !b ? a : !a ? { ...b, reg: 0 } : (+b.at > +a.at ? { ...a, hr: b.hr, done: b.done, ld: b.ld || a.ld, at: b.at } : a); drawSite(); drawLobby(); }
async function pubRefresh() { try { if (BG || !me || !me.uid || window.__lbNoStats || playing || hrPrac || document.visibilityState !== 'visible') return;
  const old = x => !x || !(+x.at > Date.now() + srvOff - 600e3); if (!old(SITE0) || !old(SITEP)) return;
  if (!LDS && Math.max(+(SITEP || {}).at || 0, +(SITE0 || {}).at || 0) > Date.now() + srvOff - 1500e3 && !(await ldKept())) return;   /* a lobby that already keeps the sum does it for almost nothing: give those 15 minutes first */
  const c = siteCalc(await leadState());
  await set(ref(db, 'siteConfig/pub'), { at: Date.now() + srvOff, by: me.uid, hr: c.hr, done: c.done, ld: c.ld }); } catch (e) { } }
setTimeout(() => { pubRefresh(); setInterval(pubRefresh, 60e3 + Math.random() * 30e3); }, 30e3 + Math.random() * 60e3);
/* statslight 2026-12-22: never during a turn or Hit Now (tries again a minute later), and not when another moderator's lobby just did it. */
async function statsRefresh() { try { if (BG || !amMod() || window.__lbNoStats) return;
  if (playing || hrPrac) { clearTimeout(statsRefresh.t); statsRefresh.t = setTimeout(statsRefresh, 60e3); return; }
  if (SITE0 && SITE0.reg && +SITE0.at > Date.now() + srvOff - 540e3) return;
  const { hr, done, ld } = siteCalc(await leadState());
  let reg = (SITE0 && SITE0.reg) | 0; if (!reg || Date.now() - (+LS('sbRegAt') || 0) > 6 * 3600e3) { reg = Object.keys((await get(ref(db, 'usernames'))).val() || {}).length; LS('sbRegAt', String(Date.now())); }   /* the list of names is 0.4 MB: every 6 hours is enough */
  if (SITE && SITE.hr === hr && SITE.done === done && SITE.reg === reg && JSON.stringify(SITE.ld || null) === JSON.stringify(ld)) return;
  await set(ref(db, 'siteConfig/stats'), { hr, done, reg, ld, at: serverTimestamp() }); } catch (e) { console.warn('stats', e && e.code); } }
const amMod = () => amOwner || !!(me && me.name && MODS[ukey(me.name)]);
/* DW 2026-12-17: Batting Practice for moderators only. The lobby marks a moderator's browser (sbMod) so the game page lets ?bp=1 through. */
setInterval(() => { try { const m = !!(me && me.uid && amMod()); show('modBp', m); if (m) LS('sbMod', '1'); else if (LS('sbMod')) LS('sbMod', null); } catch (e) { } }, 1500);
$('modBp').onclick = () => { if (!amMod()) return; const sel = $('bpHit');
  if (!sel.options.length) sel.innerHTML = TEAMS.map(([t, ns]) => '<optgroup label="' + esc(t) + '">' + ns.map(n => '<option value="' + esc(n) + '">' + esc(dn(n)) + bhT(n) + '</option>').join('') + '</optgroup>').join('');
  if (LS('sbBpBatter') && [...sel.options].some(o => o.value === LS('sbBpBatter'))) sel.value = LS('sbBpBatter'); $('bpPitch').value = LS('sbBpPitch') === 'real' ? 'real' : 'bp'; show('mBp'); };
$('bpX').onclick = () => show('mBp', false);
$('bpGo').onclick = () => { if (!amMod()) return; LS('sbMod', '1'); LS('sbGameType', 'bp'); LS('sbBpBatter', $('bpHit').value); LS('sbBpPitch', $('bpPitch').value); LS('sbBpCur', null); LS('sbBpSave1', null);
  show('mBp', false); const u = '../index.html?home=0&bp=1&v=' + Date.now().toString(36);
  if (window.__lbMob) { try { voiceLeave(); } catch (e) { } location.href = u; } else window.open(u, '_blank'); };   /* phbp 2026-12-28: a phone plays it in this tab (a new one was sent back here) and its Close button comes back to the lobby */
/* psblobby 2026-12-28 (DW: "make the pitching sandbox available to me only in the lobby"): the button and its box are made here, and only when the owner's account is signed in. The game page lets ?psb=1
   through only with sbPsbOk, which any other account signing in on the same browser takes away. Computers get a new tab, phones the same one (as Batting Practice). */
function psbOwner(on) { LS('sbPsbOk', on ? '1' : null); const old = $('ownPsb'); if (!on) { ['ownPsb', 'ownDef', 'ownFull', 'mPsb', 'mDef'].forEach(i => { if ($(i)) $(i).remove(); }); return; } if (old) return;
  const b = document.createElement('button'); b.id = 'ownPsb'; b.textContent = '🥎 Pitching Sandbox'; b.title = 'Only you see this: pick any pitcher and throw pitch after pitch to a hitter who takes them all'; $('modBp').after(b); b.onclick = psbOpen;
  const d = document.createElement('button'); d.id = 'ownDef'; d.textContent = '🧤 Defense Sandbox'; d.title = 'Only you see this: rapid grounders at one infielder, or move any fielder around and throw'; b.after(d); d.onclick = defOpen;
  const f = document.createElement('button'); f.id = 'ownFull'; f.textContent = '🏟 Full Game'; f.title = 'Only you see this: the whole game, starting on its opening screen'; d.after(f); f.onclick = () => ownGo(); }
/* fullgame 2026-12-29 (DW: "put a link to the full game in my lobby like you did with batting practice. Just for me. and the pitching sandbox and defensive sandbox"): only while the owner's account is signed in.
   The game page lets it through with sbOwner (enterLobby sets it; ?owner=sw48 does too). go = 'drill' or 'defpr' skips the opening screen, the same way the opening screen itself starts them. */
function ownGo(go) { if (!amOwner) return; LS('sbOwner', '1'); LS('sbPsb', null); LS('sbGameType', 'game'); const S = sessionStorage;
  if (go) { S.setItem('sbHomeGo', '1'); S.setItem('sbDrillGo', go); } else { S.removeItem('sbHomeGo'); S.removeItem('sbDrillGo'); }
  const u = '../index.html?full=1&v=' + Date.now().toString(36); if (window.__lbMob) { try { voiceLeave(); } catch (e) { } location.href = u; return; }
  window.open(u, '_blank'); S.removeItem('sbHomeGo'); S.removeItem('sbDrillGo'); }   /* the new tab starts with its own copy of these */
function defOpen() { if (!amOwner) return; let m = $('mDef');
  if (!m) { m = document.createElement('div'); m.id = 'mDef'; m.className = 'modal hide'; const o = (v, t) => '<option value="' + esc(v) + '">' + esc(t) + '</option>';
    m.innerHTML = '<div class="card" style="max-width:460px"><h2 style="margin-top:0">🧤 Defense Sandbox <span class="muted" style="font-size:14px">(only you)</span></h2>' +
      '<div class="row"><div style="flex:1"><label for="dfKind">What to practice</label><select id="dfKind">' + o('drill', 'Infield drill: rapid grounders at one infielder') + o('defpr', 'Defense practice: move a fielder and throw') + '</select></div></div>' +
      '<div class="row"><div style="flex:1"><label for="dfPark">Field</label><select id="dfPark">' + OPTS.parks.filter(([v]) => !OFFP(v) && DERBY_FIELDS.includes(v)).map(([v, t]) => o(v, t)).join('') + '</select></div></div>' +
      '<div class="muted" style="font-size:13px;margin:6px 0 10px">Defense practice: arrow keys run the fielder, W A D S X throw.' + (window.__lbMob ? '' : ' Opens in a new tab. Close that tab when you\'re done.') + '</div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button id="dfX">Cancel</button><button id="dfGo" class="go">Start</button></div></div>'; document.body.appendChild(m);
    const pick = (id, v) => { if (v && [...$(id).options].some(x => x.value === v)) $(id).value = v; }; pick('dfPark', 'cs3'); pick('dfPark', LS('sbDefPark')); pick('dfKind', LS('sbDefKind'));
    $('dfX').onclick = () => show('mDef', false);
    $('dfGo').onclick = () => { const pk = $('dfPark').value; LS('sbDefPark', pk); LS('sbDefKind', $('dfKind').value); LS('sbPark', pk); LS('sbBall', null); LS('sbWind', 'calm'); LS('sbWindPick', 'calm'); show('mDef', false); ownGo($('dfKind').value); }; }
  show('mDef'); }
function psbOpen() { if (!amOwner) return; let m = $('mPsb');
  if (!m) { m = document.createElement('div'); m.id = 'mPsb'; m.className = 'modal hide'; const o = (v, t) => '<option value="' + esc(v) + '">' + esc(t) + '</option>', row = (id, t, h) => '<div class="row"><div style="flex:1"><label for="' + id + '">' + t + '</label><select id="' + id + '">' + h + '</select></div></div>';
    m.innerHTML = '<div class="card" style="max-width:460px"><h2 style="margin-top:0">🥎 Pitching Sandbox <span class="muted" style="font-size:14px">(only you)</span></h2>' +
      row('psPit', 'Pitcher', OPTS.pitchers.map(n => o(n, n)).join('')) +
      row('psHit', 'Hitter (takes every pitch)', TEAMS.map(([t, ns]) => '<optgroup label="' + esc(t) + '">' + ns.map(n => o(n, dn(n) + bhT(n))).join('') + '</optgroup>').join('')) +
      row('psPark', 'Field', OPTS.parks.filter(([v]) => !OFFP(v) && DERBY_FIELDS.includes(v)).map(([v, t]) => o(v, t)).join('')) +
      '<div class="row"><div style="flex:2"><label for="psWind">Wind</label><select id="psWind">' + o('calm', 'No wind') + OPTS.wind.filter(([v]) => !/city|random|calm/.test(v)).map(([v, t]) => o(v, t)).join('') + '</select></div><div style="flex:1" id="psMphRow"><label for="psMph">Speed</label><select id="psMph">' + [2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map(n => o(String(n), n + ' mph')).join('') + '</select></div></div>' +
      '<div class="muted" style="font-size:13px;margin:6px 0 10px">' + (window.__lbMob ? 'Quit sandbox brings you back here.' : 'Opens in a new tab. Close that tab when you\'re done.') + ' You can change the pitcher, his control and the wind while you pitch.</div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button id="psX">Cancel</button><button id="psGo" class="go">Start</button></div></div>'; document.body.appendChild(m);
    const W = () => { $('psMphRow').style.visibility = $('psWind').value === 'calm' || DOME($('psPark').value) ? 'hidden' : ''; $('psWind').disabled = DOME($('psPark').value); }; $('psWind').onchange = $('psPark').onchange = W;
    const pick = (id, v) => { if (v && [...$(id).options].some(x => x.value === v)) $(id).value = v; };
    pick('psPit', 'Josh Miron'); pick('psHit', 'Ryan Harvey'); pick('psPark', 'cs3'); $('psMph').value = '10';
    pick('psPit', PNM(LS('sbPsbPitcher'))); pick('psHit', LS('sbPsbBatter')); pick('psPark', LS('sbPsbPark')); pick('psWind', LS('sbPsbWind')); pick('psMph', LS('sbPsbMph')); W();
    $('psX').onclick = () => show('mPsb', false);
    $('psGo').onclick = () => { if (!amOwner) return; const pk = $('psPark').value, wd = DOME(pk) ? 'calm' : $('psWind').value, mph = wd === 'calm' ? 0 : +$('psMph').value;
      LS('sbPsbOk', '1'); LS('sbPsb', '1'); LS('sbGameType', 'game'); LS('sbPsbPitcher', $('psPit').value); LS('sbPsbBatter', $('psHit').value); LS('sbPsbPark', pk); LS('sbPsbWind', $('psWind').value); LS('sbPsbMph', $('psMph').value);
      LS('sbPark', pk); LS('sbBall', null); LS('sbWind', wd); LS('sbWindPick', wd); LS('sbLbTemp', null); LS('sbLbHum', null); try { sessionStorage.setItem('sbHomeWind', JSON.stringify({ mph, chg: 0 })); } catch (e) { }
      show('mPsb', false); const u = '../index.html?home=0&psb=1&v=' + Date.now().toString(36);
      if (window.__lbMob) { try { voiceLeave(); } catch (e) { } location.href = u; } else window.open(u, '_blank'); }; }
  show('mPsb'); }
const isHostNow = () => !!(cur && cur.ev && cur.ev.host === me.uid) && !hrAutoHost();   /* DW 12-20: a player hosting an hourly derby has no host powers */
function cleanChat(t) { return String(t || '').split(/(\s+)/).map(w => /\s/.test(w) || !w ? w : badWords(w) ? '★'.repeat(Math.min(6, w.length)) : w).join(''); }
function chatLine(m) { const t = badWords(m.t) ? cleanChat(m.t) : m.t; return '<div' + (m._p ? ' data-cp="' + esc(m._p) + '"' : '') + (/^📣 Come join my event/.test(m.t || '') ? ' class="inv" style="color:#6cb6ff"' : '') + '>' +   /* DW 2026-12-17: invites in blue, real comments stay white */ (m.sys ? '<b style="color:#9fb3d9">📣 Lobby:</b> ' + esc(String(t || '').replace(/^📣\s*/, '')) + '</div>' : (m.u ? '<b class="cu" data-u="' + esc(m.u) + '" data-n="' + esc(m.n) + '">' : '<b>') + bdg(m.u) + (MODS[ukey(m.n || '')] ? '🛡 ' : '') + esc(m.n) + ':</b> ' + (/\n/.test(t || '') ? '<span style="white-space:pre-wrap">' + esc(t) + '</span>' : esc(t)) + '</div>'); }   /* DW 12-21: automatic lines (start, left before start, closed...) show as Lobby, not under the player whose browser sent them */
function mutedMsg() { const now = Date.now(), a = (MUTES[me.uid] || {}).until || 0, b = ((((cur && cur.data) || {}).mutes || {})[me.uid] || {}).until || 0, u = Math.max(a, b);
  if (u > now) { toast('You are muted for ' + Math.ceil((u - now) / 60000) + ' more minute(s).'); return true; } return false; }
function toast(t) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:80;background:#0f1722;border:1px solid #ffd13a;color:#fff;border-radius:10px;padding:10px 18px;font-size:15px;max-width:90vw'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 6000); }
function bannedScreen() { try { voiceLeave(); } catch (e) { } presRef = null; try { remove(ref(db, 'presence/' + me.uid)); } catch (e) { }
  document.body.innerHTML = '<div style="max-width:560px;margin:80px auto;padding:24px;background:#0f1722;border:1px solid #b3202b;border-radius:14px;color:#fff;font:16px Barlow,sans-serif"><h2 style="color:#ff6b6b">You have been removed from the lobby</h2><p>A moderator removed this account from the online lobby. If you think this is a mistake, contact DW' + (contactMail ? ' at ' + esc(contactMail) : '') + '.</p><p><a href="../index.html" style="color:#ffd13a">Play the game on your own</a></p></div>'; }
/* the menu when a host or moderator clicks a name in a chat or the online list */
document.addEventListener('click', e => {
  const old = $('modMenu'); if (old && !old.contains(e.target)) old.remove();
  const el = e.target.closest && e.target.closest('.cu'); if (!el) return; const u = el.dataset.u, n = el.dataset.n; if (!u) return;
  const inEv = !!(cur && el.closest('#vEvent')), host = inEv && isHostNow(), mod = amMod(); if (u === me.uid || (!host && !mod)) { if (!playing) histOpen(u, n); return; }   /* DW 2026-12-17: click a name = his event history */
  const B = (k, t, tip) => '<button data-a="' + k + '" title="' + esc(tip) + '">' + t + '</button>', isMod = !!MODS[ukey(n)];
  const m = document.createElement('div'); m.id = 'modMenu'; m.style.cssText = 'position:fixed;z-index:90;background:#0f1722;border:1px solid #ffd13a;border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:5px;min-width:190px;box-shadow:0 8px 30px rgba(0,0,0,.6)';
  m.innerHTML = '<div style="font-weight:700;color:#ffd13a">' + esc(n) + '</div>' + B('hist', '📜 Event history', 'Every event he played: place, home runs, rating gained or lost') + B('fr', frHas(u) ? '⭐ Take off my friends' : '☆ Add friend', 'Your own list in the lobby of who is online. He is not told.') +
    (inEv ? B('em10', '🔇 Mute in this event (10 min)', 'He cannot type in this event\'s chat for 10 minutes') + B('emoff', 'Unmute in this event', 'Let him type again') + (mod ? B('kick', '🚪 Kick from this event', 'Removes him from this event; he cannot join it again') : '') : '')   /* DW 12-20: "Hosts should not be able to kick anyone out." Moderators only. */ +
    (mod ? B('pm', '✉ Private message', 'Only this player sees it, in a box the next time he is in the lobby') : '') +
    (mod ? B('m10', '🔇 Mute everywhere (10 min)', 'He cannot type in any chat for 10 minutes') + B('m60', '🔇 Mute everywhere (1 hour)', 'He cannot type in any chat for an hour') + B('moff', 'Unmute everywhere', 'Let him type again') +
      (NOCREATE[u] ? B('crOn', '➕ Give back the Create button', 'He can make events again') : B('crOff', '🚫 Take away the Create button', 'He can still join and play, but cannot make events')) +
      (BANS[u] ? B('unban', 'Unban', 'Let him back into the lobby') : B('ban', '⛔ Ban from the lobby', 'He can no longer chat, join or make events')) : '') +
    (amOwner ? B(isMod ? 'unmod' : 'mod', isMod ? 'Remove moderator' : '🛡 Make moderator', 'Moderators can mute, kick and ban') : '');
  document.body.appendChild(m); const r = el.getBoundingClientRect(); m.style.left = Math.min(r.left, innerWidth - 220) + 'px'; m.style.top = Math.min(r.bottom + 4, innerHeight - m.offsetHeight - 8) + 'px';
  m.onclick = async ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; m.remove(); const now = Date.now(), E = cur && cur.eid; if (a === 'hist') return histOpen(u, n); if (a === 'pm') return pmCompose(u, n); if (a === 'fr') return frToggle(u, n);
    try {
      if (a === 'em10') await set(ref(db, 'eventData/' + E + '/mutes/' + u), { until: now + 600000, by: me.name });
      if (a === 'emoff') await remove(ref(db, 'eventData/' + E + '/mutes/' + u));
      if (a === 'kick') { if (!confirmBox('Kick ' + n + ' from this event? He cannot join it again.')) return; await set(ref(db, 'eventData/' + E + '/kicked/' + u), { n, by: me.name, at: now }); await remove(ref(db, 'eventData/' + E + '/players/' + u)).catch(() => { }); }
      if (a === 'm10' || a === 'm60') await set(ref(db, 'mutes/' + u), { until: now + (a === 'm10' ? 600000 : 3600000), by: me.name });
      if (a === 'moff') await remove(ref(db, 'mutes/' + u));
      if (a === 'ban') { if (!confirmBox('Ban ' + n + ' from the lobby?')) return; await set(ref(db, 'bans/' + u), { n, by: me.name, at: now }); await remove(ref(db, 'presence/' + u)).catch(() => { }); }
      if (a === 'unban') await remove(ref(db, 'bans/' + u));
      if (a === 'crOff') await set(ref(db, 'noCreate/' + u), { n, by: me.name, at: now });
      if (a === 'crOn') await remove(ref(db, 'noCreate/' + u));
      if (a === 'mod') await set(ref(db, 'mods/' + ukey(n)), true);
      if (a === 'unmod') await remove(ref(db, 'mods/' + ukey(n)));
      toast('Done: ' + ev.target.textContent.replace(/^\W+/, '') + ' · ' + n);
    } catch (x) { toast('Could not do that: ' + ((x && x.message) || x) + (/permission/i.test(String(x)) ? ' (the new database rules may not be published yet)' : '')); } };
});
function confirmBox(t) { return window.confirm(t); }
/* kicked from the event I am in: back to the lobby */
setInterval(() => { if (cur && cur.data && cur.data.kicked && cur.data.kicked[me.uid]) { const n = (cur.ev && cur.ev.name) || 'the event', kk = cur.data.kicked[me.uid]; try { if (playing) { playing = null; LS('sbLobbyRound', null); stopPlay(); } } catch (e) { } LS('sbLobbyEv', null); enterLobby(); kickBox(n, kk); } }, 1500);
/* DW 12-20 (GeauxTee, iPhone: "in the middle of hitting in derby and screen changed to lobby"): the host had kicked him mid-turn, and a toast
   was all he saw. Say plainly who removed him, and keep it up until he taps OK. */
function kickBox(evn, k) { try { const old = $('kickBox'); if (old) old.remove(); const by = (k && k.by) || 'The host or a moderator';
  const b = document.createElement('div'); b.id = 'kickBox'; b.style.cssText = 'position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:2147483000;background:#0f1722;border:2px solid #ff5a5a;border-radius:14px;color:#fff;padding:18px 22px;max-width:min(460px,92vw);font:16px Barlow,system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.7);text-align:center';
  b.innerHTML = '<div style="font-size:20px;font-weight:800;color:#ff6b6b;margin-bottom:6px">You were removed from ' + esc(evn) + '</div><div>' + esc(by) + ' removed you from this event, so your turn ended. You cannot join this event again, but you can join or create any other event.</div><button style="margin-top:12px;padding:8px 26px;font-weight:800">OK</button>';
  b.querySelector('button').onclick = () => b.remove(); document.body.appendChild(b); } catch (e) { toast('The host or a moderator removed you from ' + evn + '.'); } }
/* owner only: moderators, reserved-name invites (EW, DW2) and bans in one place */
function ownerPanelBtn() { if (!amMod() || $('ownMods')) return;   /* DW 12-19: every moderator gets the button (owner-only parts stay hidden for them) */ const b = document.createElement('button'); b.id = 'ownMods'; b.textContent = '🛡 Moderators'; b.title = amOwner ? 'Owner: moderators, reserved names (EW, DW2) and bans' : 'Moderators: who the moderators are, and bans'; b.onclick = ownerPanel; const a = $('myLg'); if (a) a.before(b); }
setInterval(ownerPanelBtn, 2000);
/* DW 12-22: "Don't pulse the moderators button unless there is something not responded to": the 🛡 Moderators button pulses only while a report or suggestion
   has no ✉ Reply yet (Done deletes it, so that stops it too). Owner only (only he can read reports). It looks at the same newest 50 the panel lists.
   Answers are kept in usersPrivate/<owner>/repRe/<report id>, so a reply on the computer also stops the pulse on the phone; sbRepRe_<id> is the old copy in one browser. */
let repKeys = null, repRe = null, repWatchOn = false;
const repAns = k => (repRe && repRe[k]) || LS('sbRepRe_' + k) || '', repReRef = k => ref(db, 'usersPrivate/' + me.uid + '/repRe' + (k ? '/' + k : '')), repQ = () => query(ref(db, 'reports'), orderByChild('at'), limitToLast(50));
const repSaveAns = (k, text) => { LS('sbRepRe_' + k, text); set(repReRef(k), text).catch(() => { }); };
function repPulse() { const b = $('ownMods'); if (!b) return; const n = amOwner && repKeys && repRe ? repKeys.filter(k => !repAns(k)).length : 0;
  b.classList.toggle('repNew', n > 0); if (amOwner) b.title = n ? n + ' report' + (n === 1 ? '' : 's') + ' or suggestion' + (n === 1 ? '' : 's') + ' not answered yet' : 'Owner: moderators, reserved names (EW, DW2) and bans'; }
setInterval(() => { try { if (!amOwner || !me || !me.uid) return; if (!repWatchOn) { repWatchOn = true;
  onValue(repReRef(), s => { repRe = s.val() || {}; repPulse(); }, () => { repRe = {}; });
  onValue(repQ(), s => { repKeys = []; s.forEach(x => { repKeys.push(x.key); }); repPulse(); }, () => { }); }
  if (repKeys && repRe) for (const k of repKeys) { const o = !repRe[k] && LS('sbRepRe_' + k); if (o) { repRe[k] = o; repSaveAns(k, o); } }   /* replies sent before this version */
  repPulse(); } catch (e) { } }, 2000);
async function ownerPanel() {
  let m = $('mMods'); if (!m) { m = document.createElement('div'); m.id = 'mMods'; m.className = 'modal'; document.body.appendChild(m); m.onclick = e => { if (e.target === m) show('mMods', false); }; }
  show('mMods'); if (!amOwner) return modPanel(m); const inv = (await get(ref(db, 'nameInvite')).catch(() => null))?.val() || {};
  m.innerHTML = '<div class="card" style="max-width:620px"><div style="display:flex;align-items:center;gap:10px"><h2 class="cond" style="font-size:26px;flex:1">🛡 Moderators</h2><button id="mModsX" title="Close">Close</button></div>' +
    '<h3 class="cond" style="margin:14px 0 4px">Problem reports and suggestions</h3><div id="repList" class="muted">Loading…</div>' +   /* DW 12-20: above the Lobby cards */
    '<h3 class="cond" style="margin:14px 0 4px">✉ Private messages</h3><div id="pmPanel"></div>' +
    '<h3 class="cond" style="margin:14px 0 4px">📣 Lobby cards</h3><div class="muted" style="margin-bottom:4px">The banner spot at the top of the lobby. Pictures and YouTube cards take turns every 20 seconds. A Google ad fills the whole box while it is on (Google does not allow swapping ads on a timer). A 728×90 strip ad shows above the lobby columns on computers. Pictures look best at 1280×720 (like the new fields banner). Tick <b>How to</b> to show a card under the ▶ How to button; untick <b>on</b> to take it out of the rotation.</div><div id="lcList"></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px"><select id="lcType"><option value="img">Picture + link</option><option value="yt">YouTube video or Short</option><option value="ad">Google ad (fills the card box)</option><option value="adbar">Google ad, 728×90 strip</option></select><input id="lcTitle" placeholder="Title (shown on hover / next to the video)">' +
      '<input id="lcSrc" placeholder="Picture address (https://...)" style="grid-column:1/3"><input id="lcLink" placeholder="Opens when clicked (https://...)" style="grid-column:1/3">' +
      '<label class="muted" style="font-size:12px">Start (optional)<input id="lcFrom" type="date"></label><label class="muted" style="font-size:12px">End (optional)<input id="lcTo" type="date"></label></div>' +
      '<button class="go" id="lcAdd" style="margin-top:6px">Add card</button> <span id="lcErr" class="muted"></span>' +
'<h3 class="cond" style="margin:14px 0 4px">Report a problem</h3><div class="muted" style="margin-bottom:4px">The email players see on Report a problem (type it yourself; leave empty to show none):</div>' +
    '<div style="display:flex;gap:8px"><input id="repMailIn" style="flex:1" placeholder="your email" value="' + esc(contactMail) + '"><button class="go" id="repMailGo">Save</button></div>' +
    '<h3 class="cond" style="margin:14px 0 4px">Sign-ups sheet</h3><div class="muted" style="margin-bottom:4px">New sign-ups go to the "Lobby Sign-ups" tab by themselves the moment they sign up, so you do not need this. This button only re-checks everyone and adds anyone missing; people already in the tab are skipped, so the tab only grows if someone was missing. With thousands of players it takes a long time; you can close this and it stops.</div><button class="go" id="sheetAll">Copy everyone to the sheet</button> <span id="sheetAllN" class="muted"></span>' +
    '<h3 class="cond" style="margin:18px 0 4px">🛡 Moderators, reserved names and bans</h3>' +
    '<div class="muted" style="margin:4px 0 8px">Moderators can mute, kick and ban by clicking a name in a chat, the online list or an event board. You (DW) always count as one.</div>' +
    '<div>' + (Object.keys(MODS).length ? Object.keys(MODS).map(k => '<div style="display:flex;gap:8px;align-items:center;margin:3px 0"><b style="flex:1">' + esc(k) + '</b><button data-unmod="' + esc(k) + '" title="No longer a moderator">Remove</button></div>').join('') : '<div class="muted">No moderators yet.</div>') + '</div>' +
    '<div style="display:flex;gap:8px;margin-top:6px"><input id="modAdd" placeholder="Username (e.g. EW, DW2, Eric\'s username)" style="flex:1" title="The username exactly as it shows in the lobby"><button class="go" id="modAddGo">Add moderator</button></div>' +
    '<h3 class="cond" style="margin:14px 0 4px">Reserved names</h3><div class="muted" style="margin-bottom:6px">Names starting with DW, and EW, are reserved. To let Evelyn take EW or David take DW2, type the name and the email they will sign up with.</div>' +
    '<div>' + Object.entries(inv).map(([k, em]) => '<div style="display:flex;gap:8px;margin:3px 0"><b style="width:90px">' + esc(k) + '</b><span style="flex:1;color:#8fa3bf">email on file</span><button data-uninv="' + esc(k) + '">Remove</button></div>').join('') + '</div>' +
    '<div style="display:flex;gap:8px;margin-top:6px"><input id="invName" placeholder="EW" style="width:110px"><input id="invEmail" placeholder="their email" style="flex:1"><button class="go" id="invGo">Allow</button></div>' +
    '<h3 class="cond" style="margin:14px 0 4px">Banned</h3>' + (Object.keys(BANS).length ? Object.entries(BANS).map(([u, b]) => '<div style="display:flex;gap:8px;margin:3px 0"><b style="flex:1">' + esc((b && b.n) || u) + '</b><span class="muted">by ' + esc((b && b.by) || '') + '</span><button data-unban="' + esc(u) + '">Unban</button></div>').join('') : '<div class="muted">Nobody.</div>') +
    '<div class="err" id="modErr"></div></div>';
  const err = x => { $('modErr').textContent = 'Could not save: ' + ((x && x.message) || x) + (/permission/i.test(String(x)) ? ' (publish the new rules first)' : ''); };
  $('mModsX').onclick = () => show('mMods', false);
  try { lcEditor(); } catch (e) { }
  try { pmPanelDraw(); } catch (e) { }
  $('repMailGo').onclick = () => { const v = $('repMailIn').value.trim(); if (v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { $('modErr').textContent = 'That email does not look right.'; return; } set(ref(db, 'siteConfig/contactEmail'), v || null).then(() => { contactMail = v; $('modErr').textContent = 'Saved.'; }, err); };
  get(repQ()).then(sn => { const r = []; sn.forEach(x => { r.push([x.key, x.val()]); }); r.reverse();
    $('repList').innerHTML = r.length ? r.map(([k, x]) => '<div style="border-top:1px solid var(--line);padding:6px 0' + (/^💡 SUGGESTION:/.test(x.t || '') ? '' : ';border-left:4px solid #ff5a5a;padding-left:8px;background:rgba(255,60,60,.07)') + '"><b>' + cuN(x.u, x.n) + '</b> <span class="muted" style="font-size:12px">' + esc(new Date(x.at || 0).toLocaleString()) + '</span> <button data-repdel="' + esc(k) + '" style="float:right;padding:2px 8px" title="Delete this report">Done</button><button data-reply="' + esc(k) + '" data-u="' + esc(x.u || '') + '" data-n="' + esc(x.n || '') + '" data-t="' + esc(String(x.t || '').slice(0, 300)) + '" style="float:right;padding:2px 8px;margin-right:6px" title="Answer this player: it goes out as an email and as a private message in the lobby">✉ Email/PM</button>' + (/^💡 SUGGESTION:/.test(x.t || '') ? '<div style="color:var(--ink);white-space:pre-wrap">' + esc(x.t) + '</div>' : '<div style="color:#ff5a5a;white-space:pre-wrap"><b>🆘 PROBLEM:</b> ' + esc(x.t) + '</div>') + '<div class="muted" style="font-size:11px">' + esc(x.info) + '</div>' + (repAns(k) ? '<div class="repRe" style="color:#7dffa8;font-size:13px;white-space:pre-wrap">✓ You replied: ' + esc(repAns(k)) + '</div>' : '') + '<div class="repBox"></div></div>').join('') : 'No reports.';
    $('repList').querySelectorAll('[data-reply]').forEach(b => b.onclick = () => repReplyBox(b));
    $('repList').querySelectorAll('[data-repdel]').forEach(b => b.onclick = () => remove(ref(db, 'reports/' + b.dataset.repdel)).then(() => { LS('sbRepRe_' + b.dataset.repdel, null); remove(repReRef(b.dataset.repdel)).catch(() => { }); ownerPanel(); }, err)); }, () => { $('repList').textContent = 'Reports show here once the new rules are published.'; });
  $('sheetAll').onclick = async () => { const n = $('sheetAllN'); if (!SHEET_URL) { n.textContent = 'The sheet link is not connected yet.'; return; } $('sheetAll').disabled = true; n.textContent = 'Working…'; let add = 0, have = 0, bad = 0, tot = 0, none = 0;   /* DW 2026-12-15; 12-21: count added vs already in the tab (DW thought the tab should grow) */
    const send = async (v, pv) => { try { const r = await fetch(SHEET_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ name: v.name, real: pv.real || '', email: pv.email, mail: !!pv.mail, date: new Date().toISOString() }) }); return (await r.text()).trim(); } catch (e) { return 'net'; } };
    const line = () => add + ' added, ' + have + ' already in the tab' + (bad ? ', ' + bad + ' failed' : '');
    try { const us = (await get(ref(db, 'users'))).val() || {}; const all = Object.entries(us).filter(([u, v]) => v && v.name); tot = all.length;
      for (const [u, v] of all) { if (!n.isConnected || $('mMods').classList.contains('hide')) return;   /* closed the panel = stop */ let pv = null; try { pv = (await get(ref(db, 'usersPrivate/' + u))).val(); } catch (e) { }
        if (!pv || !pv.email) { none++; continue; } const r = await send(v, pv); if (r === 'ok') add++; else if (r === 'dup') have++; else bad++;
        n.textContent = 'Checked ' + (add + have + bad + none) + ' of ' + tot + ': ' + line() + '…'; }
      n.textContent = 'Done: ' + line() + (none ? ' (' + none + ' have no email on file)' : '') + '. New rows are at the bottom of the "Lobby Sign-ups" tab.'; } catch (e) { n.textContent = 'Could not read the players: ' + e.message; }
    $('sheetAll').disabled = false; };
  $('modAddGo').onclick = () => { const k = ukey($('modAdd').value); if (k.length < 2) return; set(ref(db, 'mods/' + k), true).then(ownerPanel, err); };
  $('invGo').onclick = () => { const k = ukey($('invName').value), em = $('invEmail').value.trim().toLowerCase(); if (k.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { $('modErr').textContent = 'Type the name and a full email.'; return; } set(ref(db, 'nameInvite/' + k), em).then(ownerPanel, err); };
  m.querySelectorAll('[data-unmod]').forEach(b => b.onclick = () => remove(ref(db, 'mods/' + b.dataset.unmod)).then(ownerPanel, err));
  m.querySelectorAll('[data-uninv]').forEach(b => b.onclick = () => remove(ref(db, 'nameInvite/' + b.dataset.uninv)).then(ownerPanel, err));
  m.querySelectorAll('[data-unban]').forEach(b => b.onclick = () => remove(ref(db, 'bans/' + b.dataset.unban)).then(ownerPanel, err));
}
function modPanel(m) {   /* DW 12-19: moderators' view of the panel: the moderator list and bans (adding moderators, reserved names, emails, sign-ups and reports stay with DW) */
  m.innerHTML = '<div class="card" style="max-width:620px"><div style="display:flex;align-items:center;gap:10px"><h2 class="cond" style="font-size:26px;flex:1">🛡 Moderators</h2><button id="mModsX" title="Close">Close</button></div>' +
    '<div class="muted" style="margin:4px 0 8px">You are a moderator. Mute, kick or ban by clicking a name in a chat, the online list or an event board. Right-click a chat message to delete it.</div>' +
    '<h3 class="cond" style="margin:14px 0 4px">✉ Private messages</h3><div id="pmPanel"></div><h3 class="cond" style="margin:14px 0 4px">Moderators</h3>' +
    '<div>' + (Object.keys(MODS).length ? Object.keys(MODS).map(k => '<div style="margin:3px 0"><b>' + esc(k) + '</b></div>').join('') : '') + '</div>' +
    '<h3 class="cond" style="margin:14px 0 4px">Banned</h3>' + (Object.keys(BANS).length ? Object.entries(BANS).map(([u, b]) => '<div style="display:flex;gap:8px;margin:3px 0"><b style="flex:1">' + esc((b && b.n) || u) + '</b><span class="muted">by ' + esc((b && b.by) || '') + '</span><button data-unban="' + esc(u) + '">Unban</button></div>').join('') : '<div class="muted">Nobody is banned.</div>') +
    '<div id="modExtra"></div><div class="err" id="modErr"></div></div>';
  $('mModsX').onclick = () => show('mMods', false); try { pmPanelDraw(); } catch (e) { }
  m.querySelectorAll('[data-unban]').forEach(b => b.onclick = () => remove(ref(db, 'bans/' + b.dataset.unban)).then(() => ownerPanel(), x => { $('modErr').textContent = 'Could not save: ' + ((x && x.message) || x); }));
  try { if (window.__modExtra) window.__modExtra($('modExtra')); } catch (e) { } }
/* DW 2026-12-12: Report a problem: text or email DW (the contact he asked to show; kept in one place, REPORT below) */
/* DW 2026-12-12 23:10: only his email, plus a box to type the issue. Sent reports go to reports/<id> (only the owner reads them, in 🛡 Moderators).
   The email shown comes from siteConfig/contactEmail, which DW types himself in the 🛡 Moderators panel. */
let contactMail = ''; try { get(ref(db, 'siteConfig/contactEmail')).then(s => { contactMail = s.val() || ''; }, () => { }); } catch (e) { }
/* DW 2026-12-18: a Suggestion button (same box as Report a problem) with "Note: Full Game coming February 15th" */
$('report').onclick = () => repOpen(false); $('suggest').onclick = () => repOpen(true);
function repOpen(idea) {
  let m = $('mRep'); if (!m) { m = document.createElement('div'); m.id = 'mRep'; m.className = 'modal'; document.body.appendChild(m); m.onclick = e => { if (e.target === m) show('mRep', false); }; }
  const info = 'Username: ' + ((me && me.name) || '?') + (cur && cur.ev ? ' | Event: ' + (cur.ev.name || '') : '') + lagTxt() + pgTxt() + ' | Browser: ' + navigator.userAgent + ' | Screen: ' + innerWidth + 'x' + innerHeight + ' | ' + new Date().toString();
  m.innerHTML = '<div class="card" style="max-width:560px"><div style="display:flex;align-items:center;gap:10px"><h2 class="cond" style="font-size:26px;flex:1">' + (idea ? '💡 Suggestion box' : '🆘 Report a problem') + '</h2><button id="mRepX" title="Close">Close</button></div>' +
    (idea ? '<p style="font-size:17px;margin:10px 0 6px;padding:8px 10px;border:1px solid var(--gold);border-radius:8px;color:var(--gold)"><b>Note: Full Game coming February 15th.</b></p><p style="font-size:16px;margin:8px 0 6px">Have an idea for the game or the lobby? Type it here, then click <b>Send suggestion</b>.</p>' : '<p style="font-size:16px;margin:10px 0 6px">Something not working? Type what happened and what you were doing, then click <b>Send to DW</b>.</p>') +
    '<textarea id="repText" maxlength="1500" placeholder="' + (idea ? 'Your idea' : 'What happened?') + '" style="width:100%;height:120px;font-size:15px" title="Describe the problem"></textarea>' +
    '<div style="display:flex;gap:8px;align-items:center;margin-top:6px"><button class="go" id="repSend" title="Send this to DW">' + (idea ? 'Send suggestion' : 'Send to DW') + '</button><span id="repMsg" class="muted"></span></div>' +
    (contactMail && !idea ? '<p style="font-size:17px;margin:12px 0 4px">Or email DW: <b style="color:var(--gold)">' + esc(contactMail) + '</b></p>' : '') +
    '<div class="muted" style="font-size:12px">Your username, event and browser are sent along so DW can find the problem.</div></div>';
  show('mRep'); $('mRepX').onclick = () => show('mRep', false);
  $('repSend').onclick = async () => { const t = $('repText').value.trim(); if (t.length < 3) { $('repMsg').textContent = idea ? 'Please type your idea first.' : 'Please type what happened first.'; return; }
    const tt = (idea ? '💡 SUGGESTION: ' : '') + t;
    $('repSend').disabled = true; $('repMsg').textContent = 'Sending…';
    try { await push(ref(db, 'reports'), { u: me.uid, n: me.name || '', t: tt.slice(0, 1500), info: info.slice(0, 600), at: serverTimestamp() }); if (SHEET_URL && !idea) fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ type: 'report', name: me.name || '', text: tt.slice(0, 1500), info: info.slice(0, 600) }) }).catch(() => { }); $('repMsg').textContent = idea ? '✅ Sent. Thank you for the idea!' : '✅ Sent. Thank you! DW will look at it.'; $('repText').value = ''; }
    catch (e) { $('repMsg').textContent = 'Could not send it.' + (contactMail ? ' Please email DW at ' + contactMail + ' instead.' : ' Please try again in a minute.'); }
    finally { $('repSend').disabled = false; } }; }

/* ---------- DW 2026-12-12: daily and weekly leaders (derby wins, total home runs) and the official derby (nightly since 2026-12-16) ----------
   results/<eid> = {at, name, official, N, champ:{u,n}, rows:{uid:{n, hr, p}}} written once by the host when an event finishes.
   Only events with 2+ real players count. The Leaders box reads results from the last 8 days. */

/* phones don't save the wind at a homer: it counts as no wind only when the event had none at all (or was played with the new swing, which has no wind) */
const calmSetup = st => { st = st || {}; return st.wind !== 'city' && st.dir === 'calm' && !(+st.chg); };
async function resSave(d, st, cfg, ev) {
  if (resSave.busy === cur.eid) return; resSave.busy = cur.eid; const eid = cur.eid;
  try {
    const real = d.realPlayers || d.players || {}, places = finalPlaces(d, st), rows = {};
    for (const [e, p] of Object.entries(places)) { if (e === MACU || e === CP.BYE || p == null) continue; const u = own(e); if (!real[u]) continue; const r = rows[u] = rows[u] || { n: real[u].name || '', hr: 0, p: 999 }; r.p = Math.min(r.p, p); }
    for (const [rk, rr] of Object.entries(d.scores || {})) { if (rk === 'draft') continue; for (const [slot, x] of Object.entries(rr || {})) { const u = own(slot); if (slot === MACU || !rows[u]) continue; rows[u].hr += (x && x.hr) | 0; rows[u].hd = (rows[u].hd || 0) + Math.round((x && x.hd) || 0); if (x && (x.long | 0) > (rows[u].lg | 0)) { rows[u].lg = x.long | 0; rows[u].lh = String((d.assign || {})[slot] || '').slice(0, 40); rows[u].lw = String(x.lw || windShort(cfg.setup)).slice(0, 60); }
      if (x && (x.long | 0) > (rows[u].nw | 0) && (x.lw ? x.lw === 'no wind' : calmSetup(cfg.setup) || nsEv(d, ev))) { rows[u].nw = x.long | 0; rows[u].nh = String((d.assign || {})[slot] || '').slice(0, 40); } } }   /* longboards: nw/nh = his longest with no wind and the hitter */   /* DW 2026-12-16: hd = total HR feet, for Average distance */
    const us = Object.keys(rows); if (us.length < 2) { await update(ref(db, 'eventData/' + eid), { resSaved: true }); return; }
    const cu = us.find(u => rows[u].p === 1) || null;
    await set(ref(db, 'results/' + eid), { at: serverTimestamp(), name: ev.name || '', official: !!ev.official, ...(isPureCfg(cfg) ? { pure: true } : {}), N: us.length, pk: parkName(cfg.setup), bl: (cfg.setup || {}).ball || BDEF((cfg.setup || {}).park), champ: cu ? { u: cu, n: rows[cu].n } : null, rows });
    await update(ref(db, 'eventData/' + eid), { resSaved: true });
  } catch (e) { console.warn('results save', e); resSave.busy = null; if (ev.status !== 'done') macCountFail[eid] = 1; }
}
/* days and weeks run on Eastern time; a week starts Monday */
const ET = t => { const s = new Date(t).toLocaleString('en-US', { timeZone: 'America/New_York' }); return new Date(s); };
function etDayKey(t) { const d = ET(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function etWeekKey(t) { const d = ET(t); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
/* DW 2026-12-21 (DNGRZ's suggestions): 20+ events for Win % and 100+ home runs for Average distance. Official has far fewer events, so its Win % needs 10 (5 until 2026-12-28). */
const WP_MIN = { derby: 20, off: EV_MIN, pure: EV_MIN }, EV_NOTE = '<div class="muted" style="font-size:11px;margin-top:3px">' + EV_MIN + ' or more events.</div>', WP_NOTE = K => '<div class="muted" style="font-size:11px;margin-top:3px">Events won out of events played with 4+ players, ' + WP_MIN[K] + ' or more events.</div>';
const AVG_MIN = 100, AVG_NOTE = '<div class="muted" style="font-size:11px;margin-top:3px">Average home run distance, ' + AVG_MIN + ' or more home runs.</div>';
/* ---------- badges 2026-12-24 ----------
   DW: "Give everyone that won a 9 PM Official qualifier a badge and when someone hovers over it it says what its for" (golden ticket that says QUALIFIED), and
   "have one for official ratings leader and non official ratings leader" (gold and silver crown with a 1; they move by themselves when someone else takes first).
   bdg(uid) = the badges in front of a name. The pictures are drawn once (#bdgSvg) and reused. */
const BDG = { q: {}, off: null, derby: null, pure: null, daily: {} };
/* DW 2026-12-29: "Give badges to the top 10 average in the daily challenge. Have to have 10 days in to qualify. And the leader gets a special badge." daily = {uid: [place, average finish, days]} */
const DC_BDG_MIN = 10, DC_BDG_N = 10;
/* an event's id holds the time it was made; the 9 PM Official = made between 8 and 10 PM Eastern, not an hourly (H...) */
const evMade = id => { let t = 0; for (const c of id.slice(0, 8)) t = t * 64 + '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz'.indexOf(c); return t; };
const isNightly = id => id[0] === '-' && [20, 21].includes(ET(evMade(id)).getHours());
function bdg(u) { if (!u) return ''; const B = (k, w, tip) => '<span class="bdg" title="' + esc(tip) + '"><svg viewBox="0 0 ' + w + ' 40" style="width:' + (w / 40) + 'em" role="img" aria-label="' + esc(tip) + '"><use href="#bdg-' + k + '"/></svg></span>';
  const q = BDG.q[u]; let h = '';
  if (q && q.length) h += B('q', 136, 'QUALIFIED: won DW\'s 9 PM Official Derby on ' + q.map(t => ET(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })).join(' and ') + '. In the Championship on Wednesday, February 10, 2027.');
  if (u === BDG.off) h += B('off', 46, 'Official ratings leader: the highest Official rating in the game right now.');
  if (u === BDG.derby) h += B('derby', 46, 'Unofficial ratings leader: the highest Unofficial rating in the game right now.');
  const D = BDG.daily[u]; if (D) h += B('d' + D[0], D[0] === 1 ? 46 : 40, (D[0] === 1 ? 'Daily Challenge leader: the best average finish of all' : 'Number ' + D[0] + ' in the Daily Challenge by average finish') + ' (' + D[1].toFixed(1) + ' over ' + D[2] + ' days, at least ' + DC_BDG_MIN + ' days to qualify).');
  if (u === BDG.pure && pureEvOK()) h += B('pure', 46, 'Perfect Swing ratings leader: the highest Perfect Swing rating in the game right now.');   /* DW 12-29: the green crown */
  return h; }
function bdgArt() { if ($('bdgSvg')) return; const d = document.createElement('div'); d.id = 'bdgSvg'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.setAttribute('aria-hidden', 'true');
  const g = (id, a, b, c) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>';
  const crown = (id, f, st, ink, gem) => '<symbol id="bdg-' + id + '" viewBox="0 0 46 40"><path d="M6 36L3 11l10.500 7L23 4l9.500 14L43 11l-3 25z" fill="url(#' + f + ')" stroke="' + st + '" stroke-width="2" stroke-linejoin="round"/><circle cx="3.500" cy="9.500" r="2.800" fill="' + gem + '"/><circle cx="23" cy="3.800" r="2.800" fill="' + gem + '"/><circle cx="42.500" cy="9.500" r="2.800" fill="' + gem + '"/><path d="M19 21.500L24 18h2.800v15.500h-4.300V22.700L19 25z" fill="' + ink + '"/></symbol>';
  d.innerHTML = '<svg width="0" height="0"><defs>' + g('bgG', '#fff0a0', '#ffd23f', '#e09a10') + g('bgS', '#ffffff', '#cfdbe8', '#8fa3b8') + g('bgP', '#c9ffd6', '#4fe07a', '#149a45') + '</defs>' +
    '<symbol id="bdg-q" viewBox="0 0 136 40"><path d="M2 3H134V14a6 6 0 0 0 0 12V37H2V26a6 6 0 0 0 0-12z" fill="url(#bgG)" stroke="#8a5a00" stroke-width="2"/><path d="M13 6V34M123 6V34" stroke="#a86f00" stroke-width="1.600" stroke-dasharray="3 3"/><text x="68" y="30" text-anchor="middle" textLength="102" lengthAdjust="spacingAndGlyphs" font-family="\'Barlow Condensed\',Arial Narrow,Arial,sans-serif" font-weight="700" font-size="28" fill="#3a2400">QUALIFIED</text></symbol>' +
    crown('off', 'bgG', '#8a5a00', '#3a2400', '#ff4d4d') + crown('derby', 'bgS', '#4c6075', '#14202e', '#4aa8ff') + crown('pure', 'bgP', '#0b5a29', '#04260f', '#ffffff') +
    /* the leader: a gold calendar with a crown on top; 2 to 10: a red and white calendar with the place */
    '<symbol id="bdg-d1" viewBox="0 0 46 40"><rect x="4" y="13" width="38" height="25" rx="4.500" fill="url(#bgG)" stroke="#8a5a00" stroke-width="2"/><path d="M5 20V17.500a3.500 3.500 0 0 1 3.500-3.500H37.500a3.500 3.500 0 0 1 3.500 3.500V20z" fill="#e5322d"/><path d="M13 14L10.500 2.500l7 4.500L23 0l5.500 7 7-4.500L33 14z" fill="url(#bgG)" stroke="#8a5a00" stroke-width="1.600" stroke-linejoin="round"/><path d="M19 25.500L23.500 22H26.500V36.500H21.800V27L19 29z" fill="#3a2400"/></symbol>' +
    Array.from({ length: DC_BDG_N - 1 }, (_, i) => '<symbol id="bdg-d' + (i + 2) + '" viewBox="0 0 40 40"><rect x="3" y="6" width="34" height="31" rx="5" fill="#fff" stroke="#7a1010" stroke-width="2"/><path d="M4 15V11a4 4 0 0 1 4-4H32a4 4 0 0 1 4 4V15z" fill="#e5322d"/><path d="M12 2.500V9.500M28 2.500V9.500" stroke="#cfdbe8" stroke-width="3.600" stroke-linecap="round"/><text x="20" y="34.500" text-anchor="middle" font-family="\'Barlow Condensed\',Arial Narrow,Arial,sans-serif" font-weight="700" font-size="25" fill="#14202e">' + (i + 2) + '</text></symbol>').join('') + '</svg>';
  document.body.appendChild(d); }
/* the green crown: nightly-past.json (small, made each day) lists the best Perfect Swing ratings; only those few and mine are read again, so it is never a list of every user */
async function pureLead() { const P = await (await fetch('nightly-past.json?d=' + Math.floor(Date.now() / 3600e3))).json(), us = [...new Set([...(P.pr || []).slice(0, 8).map(x => x[0]), ...(BDG.pure ? [BDG.pure] : []), ...await modUids()])]; if (!us.length) return null; if (myR.pure && !us.includes(me.uid)) us.push(me.uid);
  const er = await eloRead(us, 'pure'), t = us.filter(u => er[u][1] >= EV_MIN).sort((a, b) => er[b][0] - er[a][0])[0]; return t || null; }
/* who has them: read when the lobby opens, then every 10 minutes, never during a turn. The nightly winners are kept on this device, so only new results are downloaded (the older ones come from nightly-past.json on our own server). */
async function bdgLoad() { if (BG || playing || hrPrac || Date.now() - (bdgLoad.at || 0) < 9.5 * 60e3) return; bdgLoad.at = Date.now(); bdgArt();
  const was = JSON.stringify(BDG);
  try { let c = {}; try { c = JSON.parse(LS('sbBdgQ') || '{}') || {}; } catch (e) { } if (!c.w || !c.at || !c.last || Date.now() - c.at > 7 * 864e5) { const P = await (await fetch('nightly-past.json?d=' + Math.floor(Date.now() / 3600e3))).json(); c = { at: Date.now(), last: '', w: {} }; for (const [id, u] of P.w) { c.w[id] = u; if (id > c.last) c.last = id; } }
    /* results made by a person have ids that start with "-" and sort before the hourly ones (H...) */
    const s = await get(query(ref(db, 'results'), orderByChild('official'), startAt(true, c.last ? c.last + '-' : '-'), endAt(true, 'A')));
    s.forEach(x => { const r = x.val() || {}, id = x.key; if (id > c.last && evMade(id) < Date.now() - 36 * 3600e3) c.last = id;   /* a day and a half back, so a long event that finishes late is never missed */ if (r.official && r.champ && r.champ.u && isNightly(id)) c.w[id] = r.champ.u; });
    LS('sbBdgQ', JSON.stringify(c)); BDG.q = {}; Object.keys(c.w).sort().forEach(id => (BDG.q[c.w[id]] = BDG.q[c.w[id]] || []).push(evMade(id))); } catch (e) { console.warn('badges', e && e.message); }
  for (const k of ['off', 'derby']) try { const x = (await ratedTop(k, 1, 2))[0]; if (x) BDG[k] = x.u; } catch (e) { }
  await dcAvgLoad(); BDG.daily = {}; (DC.avg || []).filter(x => x.d >= DC_BDG_MIN).slice(0, DC_BDG_N).forEach((x, i) => { BDG.daily[x.u] = [i + 1, x.avg, x.d]; });
  if (pureEvOK()) try { BDG.pure = await pureLead(); } catch (e) { }
  if (JSON.stringify(BDG) === was || playing || hrPrac) return;
  try { if (cur) { drawEvent(); drawEvOn(); } else drawLobby(); drawLChat(); } catch (e) { } }
setInterval(() => { try { if (me && me.name && !document.hidden) bdgLoad(); } catch (e) { } }, 60e3);
/* phones and iPads have no hover: a tap on a badge says what it is for */
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.bdg'); if (!b || matchMedia('(hover: hover)').matches) return; e.stopPropagation(); e.preventDefault(); toast(b.title); }, true);
/* DW 2026-12-24: "In the leaders also show the 8 qualifiers and how many were in their tournament." Only the nightly 9 PM Official derby qualifies: official, not an hourly one
   (ids H...), and made between 8 and 10 PM Eastern (same rule as the '9 PM Official Winners' sheet tab; DW 12-20: a late-night Official does not qualify). R = the official results. */
async function qualHtml(S) {
  const NM = {};
  const Q = S.nt.map(([id, at, name, N, i, n]) => [id, { at, name, N, champ: { u: S.U[i], n } }]).sort((a, b) => evMade(a[0]) - evMade(b[0]));
  await Promise.all(Q.map(async ([, r]) => { try { NM[r.champ.u] = (await get(ref(db, 'users/' + r.champ.u + '/name'))).val(); } catch (e) { } }));   /* today's username, if it was changed */
  return '<div id="ldQ"><h3 class="cond" style="margin-top:12px;font-size:22px;color:var(--gold)">🎟 Championship qualifiers (' + Q.length + ')</h3><div class="muted" style="margin-bottom:4px">Win the 9 PM Eastern Official derby and you are in the <b style="color:var(--ink)">Championship on Wednesday, February 10, 2027 at 9 PM Eastern</b>.</div>' +
    (Q.length ? '<table><thead><tr><th></th><th>Winner</th><th>Date</th><th class="n" title="How many players were in the derby they won">Players</th></tr></thead><tbody>' + Q.map(([id, r], i) => '<tr class="' + (r.champ.u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td style="overflow-wrap:anywhere"><b>' + cuN(r.champ.u, NM[r.champ.u] || r.champ.n) + '</b></td><td style="white-space:nowrap" title="' + esc(r.name || '') + '">' + esc(ET(evMade(id)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })) + '</td><td class="n"><b>' + (r.N | 0) + '</b></td></tr>').join('') + '</tbody></table>' : '<div class="muted">Nobody yet. The next one is at 9 PM Eastern.</div>') + '</div>';
}
/* ---------- longboards 2026-12-26 (DW: "another top 10 that clicks out to top 100, longest hr with each ball and put overall longest homer last and longest with any ball but no wind first") ----------
   results/<eid> keeps the ball (bl) and each player's longest with no wind (nw, nh) since Lobby 563. All of it is added up in lobby/leaders.js. A new ball in options.js gets its own board by itself. */
const LB_BALLS = OPTS.balls.filter(([k]) => k !== 'usa' || WDSON).map(([k, n]) => [k, n.replace(/\s*\(.*$/, '')]), lbBall = k => (LB_BALLS.find(x => x[0] === k) || [])[1] || '';
const lbPic = k => '<img src="../balls/pics/' + esc(k) + '.webp" alt="" width="20" height="20" style="vertical-align:-4px;margin-right:5px">';
function longBoards(S, K) { const B = { nw: {} }; for (const [k] of LB_BALLS) B[k] = {};
  for (const [b, m] of Object.entries(S.LB[K] || {})) if (B[b]) for (const [i, [lg, h, w, pk, bl]] of Object.entries(m)) B[b][S.U[i]] = { n: (S.T[K][i] || [])[0] || '', lg, h, w, pk, bl };
  return B; }
async function leadersOpen(tab) {   /* DW 2026-12-15: Official and Unofficial leaders, each with top 10 wins, home runs and rating */
  let m = $('mLead'); if (!m) { m = document.createElement('div'); m.id = 'mLead'; m.className = 'modal'; document.body.appendChild(m); m.onclick = e => { if (e.target === m) show('mLead', false); }; }
  /* DW 2026-12-16: opens on Unofficial, except from 9 PM to midnight Eastern (the official nightly derby) when it opens on Official */
  if (!tab) { let h = 0; try { h = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(new Date()); } catch (e) { } tab = 'derby'; }   /* DW 12-17: always Unofficial for now */
  if (tab === 'pure' && !pureEvOK()) tab = 'derby';
  const K = tab === 'derby' || tab === 'pure' ? tab : 'off', QT = tab === 'qual', tk = leadersOpen.tk = (leadersOpen.tk | 0) + 1, gone = () => tk !== leadersOpen.tk || !$('mLeadB');   /* gone: another tab was pressed while this one loaded */
  m.innerHTML = '<div class="card" style="max-width:960px"><div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px"><h2 class="cond" style="font-size:26px;flex:1 0 auto">🏅 Leaders</h2><button id="ldQual" class="rtTab' + (QT ? ' on' : '') + '" title="Everyone who won a 9 PM Official derby and is in the Championship">🎟 Qualifiers</button><button id="ldOff" class="rtTab' + (K === 'off' && !QT ? ' on' : '') + '">🏆 Official</button><button id="ldOpen" class="rtTab' + (K === 'derby' ? ' on' : '') + '">Unofficial</button>' + (pureEvOK() ? '<button id="ldPure" class="rtTab' + (K === 'pure' ? ' on' : '') + '" title="Perfect Swing events have their own leader boards. They don\'t count on the other two.">⚡ Perfect Swing</button>' : '') + '<button id="mLeadX" title="Close">Close</button></div><div id="mLeadB" class="muted">Loading…</div></div>';
  show('mLead'); $('mLeadX').onclick = () => show('mLead', false); $('ldOff').onclick = () => leadersOpen('off'); $('ldQual').onclick = () => leadersOpen('qual'); $('ldOpen').onclick = () => leadersOpen('derby'); if ($('ldPure')) $('ldPure').onclick = () => leadersOpen('pure');
  let S; try { S = await leadState(); } catch (e) { console.warn('leaders', e); if (!gone()) $('mLeadB').textContent = 'The leaders did not load. Close this and try again.'; return; }
  if (gone()) return;
  if (QT) { const h = await qualHtml(S); if (!gone()) $('mLeadB').outerHTML = h; return; }
  const all = [], T2 = {}, LONG = {};
  for (const [i, [n, ev, e4, w, hr, hd, hh, lg, lh, lw, pk, en]] of Object.entries(S.T[K] || {})) { const u = S.U[i]; all.push([u, { n, w, hr, ev, e4 }]); if (hh) T2[u] = { hd, hr: hh }; if (lg > 0) LONG[u] = { lg, n, h: lh, w: lw, pk, ev: en }; }
  const LB = longBoards(S, K);
  const NM = Object.fromEntries(all.map(([u, t]) => [u, t.n])), ballOf = (u, ft) => { const b = LB_BALLS.find(([k]) => LB[k][u] && LB[k][u].lg === ft); return b ? b[1] : ''; };
  const lbName = k => k === 'nw' ? 'Longest home run, no wind (any ball)' : 'Longest home run, ' + lbBall(k), lbPicOf = k => k === 'nw' ? '' : lbPic(k);
  const lbTop = (k, N) => Object.entries(LB[k]).sort((a, b) => b[1].lg - a[1].lg).slice(0, N), lbWho = (u, t) => '<b>' + cuN(u, NM[u] || t.n || '?') + '</b>';
  const lbRows = (top, info) => '<table><tbody>' + top.map(([u, t], i) => '<tr class="' + (u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td style="overflow-wrap:anywhere">' + lbWho(u, t) + '<div class="muted" style="font-size:12px">' + info(u, t).filter(Boolean).map(esc).join(' · ') + '</div></td><td class="n" style="white-space:nowrap"><b>' + t.lg + ' ft</b></td></tr>').join('') + '</tbody></table>';
  const PU = K === 'pure';   /* everyone hits with his own hitter and there is never wind: those two are left out there */
  const lbInfo = k => (u, t) => PU ? [t.pk] : [dn(t.h), k === 'nw' ? lbBall(t.bl) : t.w, t.pk], thin = innerWidth < 700;   /* a phone held tall: the wide tables would run off the side */
  const lbSmall = k => { const top = lbTop(k, 10);   /* the top 10: hitter, field and wind on a small second line */
    return '<div><h3 class="cond ldT" data-k="lb_' + k + '" title="Click for the top 100" style="margin:10px 0 4px;cursor:pointer">' + lbPicOf(k) + esc(lbName(k)) + ' <span class="muted" style="font-size:12px">top 100 ›</span></h3>' + (top.length ? lbRows(top, lbInfo(k)) : '<div class="muted">Nobody yet.</div>') + '</div>'; };
  const lbBig = k => '<h3 class="cond" style="margin:10px 0 4px">' + lbPicOf(k) + esc(lbName(k)) + ' (top 100)</h3>' + (thin ? lbRows(lbTop(k, 100), lbInfo(k)) : '<table><thead><tr><th></th><th class="n">Distance</th><th>Player</th>' + (PU ? '' : '<th>Hitter used</th>' + (k === 'nw' ? '<th>Ball</th>' : '<th>Wind</th>')) + '<th>Field</th></tr></thead><tbody>' + lbTop(k, 100).map(([u, t], i) => '<tr class="' + (u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td class="n"><b>' + t.lg + ' ft</b></td><td>' + lbWho(u, t) + '</td>' + (PU ? '' : '<td>' + esc(dn(t.h) || '–') + '</td><td>' + esc((k === 'nw' ? lbBall(t.bl) : t.w) || '–') + '</td>') + '<td class="muted">' + esc(t.pk || '–') + '</td></tr>').join('') + '</tbody></table>');
  const lgTable = N => { const top = Object.entries(LONG).sort((a, b) => b[1].lg - a[1].lg).slice(0, N);
    return '<h3 class="cond ldT" data-k="lg" title="Click for the top 100" style="margin:14px 0 4px;cursor:pointer">Longest home run overall <span class="muted" style="font-size:12px">top 100 ›</span></h3>' + (top.length ? thin ? lbRows(top, (u, t) => PU ? [ballOf(u, t.lg), t.pk] : [dn(t.h), ballOf(u, t.lg), t.w, t.pk]) : '<table><thead><tr><th></th><th class="n">Distance</th><th>Player</th>' + (PU ? '' : '<th>Hitter used</th>') + '<th>Ball</th>' + (PU ? '' : '<th>Wind</th>') + '<th>Field</th></tr></thead><tbody>' + top.map(([u, t], i) => '<tr class="' + (u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td class="n"><b>' + t.lg + ' ft</b></td><td><span class="cu" data-u="' + esc(u) + '" data-n="' + esc(t.n || '') + '">' + bdg(u) + esc(t.n || '?') + '</span></td>' + (PU ? '' : '<td>' + esc(dn(t.h) || '–') + '</td>') + '<td>' + esc(ballOf(u, t.lg) || '–') + '</td>' + (PU ? '' : '<td>' + esc(t.w || '–') + '</td>') + '<td class="muted" title="' + esc(t.ev) + '">' + esc(t.pk || '–') + '</td></tr>').join('') + '</tbody></table>' : '<div class="muted">Nobody yet.</div>'); };
  for (const [, t] of all) t.wp = t.e4 >= WP_MIN[K] ? Math.round(t.w / t.e4 * 1000) / 10 : 0;   /* DW 12-19: win % = wins / events with 4+ players */
  for (const [u, t] of all) { const q = T2[u]; t.ad = q && q.hr >= AVG_MIN ? Math.round(q.hd / q.hr) : 0; t.adn = q ? q.hr : 0; }
  const table = (rows, key, lab, N = 10) => { const top = rows.filter(([, t]) => t[key] > 0 && (key === 'ad' || t.ev >= EV_MIN)).sort((a, b) => b[1][key] - a[1][key] || b[1].hr - a[1].hr).slice(0, N);
    return '<h3 class="cond ldT" data-k="' + key + '" title="Click for the top 100" style="margin:10px 0 4px;cursor:pointer">' + lab + ' <span class="muted" style="font-size:12px">top 100 ›</span></h3>' + (top.length ? '<table><tbody>' + top.map(([u, t], i) => '<tr class="' + (u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td style="overflow-wrap:anywhere"><span class="cu" data-u="' + esc(u) + '" data-n="' + esc(t.n || '') + '">' + bdg(u) + esc(t.n) + '</span></td><td class="n" style="white-space:nowrap"><b>' + t[key] + (key === 'ad' ? ' ft' : key === 'wp' ? '%' : '') + '</b></td><td class="n muted" style="white-space:nowrap">' + (key === 'ad' ? t.adn + ' HR' : key === 'wp' ? t.w + ' of ' + t.e4 : t.ev + ' event' + (t.ev === 1 ? '' : 's')) + '</td></tr>').join('') + '</tbody></table>' : '<div class="muted">Nobody yet.</div>'); };
  const rateHtml = async N => { let rate = '<div class="muted">Nobody yet.</div>';
  try { const rows = await topRated(K, N);
    if (rows.length) rate = '<table><tbody>' + rows.map((x, i) => '<tr class="' + (x.u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td><span class="cu" data-u="' + esc(x.u) + '" data-n="' + esc(x.n || '') + '">' + bdg(x.u) + esc(x.n) + '</span></td><td class="n" style="white-space:nowrap" title="" data-rt="' + clsTip() + '"><b>' + rcB(x.r) + Math.round(x.r) + '</b></td><td class="n muted">' + x.e + ' event' + (x.e === 1 ? '' : 's') + '</td></tr>').join('') + '</tbody></table>'; } catch (e) { }
  return rate; };
  const rate = await rateHtml(10);
  const LAB = { wp: 'Win %', w: 'Most wins (events with 4+ players)', hr: 'Most home runs', ad: 'Average distance', r: 'Top rating' };
  const hook = () => { document.querySelectorAll('#ldJump button').forEach(b => b.onclick = () => { const k = b.dataset.j, t = k === 'q' ? $('ldQ') : document.querySelector('#mLead .ldT[data-k="' + k + '"]'); if (!t) return; const hd = document.querySelector('#mLead > .card > div'); t.style.scrollMarginTop = ((hd && hd.offsetHeight) || 50) + 6 + 'px'; /* the title bar stays on top */ t.scrollIntoView({ block: 'start' }); }); hookT(); };
  const hookT = () => document.querySelectorAll('#mLead .ldT').forEach(h => h.onclick = async () => { const k = h.dataset.k, box = h.closest('.ldGrid');   /* DW 2026-12-16: click a title for its top 100 */
    const body = k === 'r' ? '<h3 class="cond" style="margin:10px 0 4px">Top rating</h3>' + await rateHtml(100) : k === 'lg' ? lgTable(100) : k.startsWith('lb_') ? lbBig(k.slice(3)) : table(all, k, LAB[k], 100);
    { const j = $('ldJump'); if (j) j.remove(); } document.querySelectorAll('#mLead .ldGrid').forEach(g => { if (g !== box) g.remove(); });
    box.outerHTML = '<div class="ldGrid"><button id="ldBack" style="margin:6px 0">← All leaders</button><div style="max-height:60vh;overflow:auto">' + body.replace(/ <span class="muted"[^<]*top 100 ›<\/span>/, ' (top 100)') + '</div>' + (k === 'ad' ? AVG_NOTE : k === 'wp' ? WP_NOTE(K) : k === 'w' || k === 'hr' || k === 'r' ? EV_NOTE : '') + '</div>'; $('ldBack').onclick = () => leadersOpen(tab); });
  const lbKeys = K === 'pure' ? LB_BALLS.map(x => x[0]).filter(k => Object.keys(LB[k]).length) : ['nw', ...LB_BALLS.map(x => x[0])];   /* Perfect Swing never has wind, and only the balls used so far get a list */
  const grid = '<div class="ldGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px"><div>' + table(all, 'w', 'Most wins (events with 4+ players)') + EV_NOTE + '</div><div>' + table(all, 'wp', 'Win %') + WP_NOTE(K) + '</div><div>' + table(all, 'hr', 'Most home runs') + EV_NOTE + '</div><div><h3 class="cond ldT" data-k="r" title="Click for the top 100" style="margin:10px 0 4px;cursor:pointer">Top rating <span class="muted" style="font-size:12px">top 100 ›</span></h3>' + rate + EV_NOTE + '</div><div>' + table(all, 'ad', 'Average distance') + AVG_NOTE + '</div></div><div class="ldGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:18px;margin-top:8px">' + lbKeys.map(lbSmall).join('') + '</div><div class="ldGrid">' + lgTable(10) + '<div class="muted" style="font-size:11px;margin-top:3px">Each player\'s longest home run, any number of events.' + (PU ? '' : ' Wind is the wind at that home run (events before Dec 17 show the event\'s wind setting).') + '</div></div>';
  const qual = K === 'off' ? await qualHtml(S) : ''; if (gone()) return;
  /* DW 2026-12-26: "At the top of the leaderboards have a button for each leaderboard to jump to" */
  const jump = '<div id="ldJump" style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px">' + [['w', 'Most wins'], ['wp', 'Win %'], ['hr', 'Most home runs'], ['r', 'Top rating'], ['ad', 'Average distance'], ...(K === 'pure' ? [] : [['lb_nw', 'Longest, no wind']]), ...LB_BALLS.filter(([k]) => lbKeys.includes(k)).map(([k, n]) => ['lb_' + k, lbPic(k) + esc(n)]), ['lg', 'Longest overall'], ...(qual ? [['q', '🎟 Qualifiers']] : [])].map(([k, n]) => '<button data-j="' + k + '" title="Jump to this leaderboard" style="font-size:13px;padding:5px 9px">' + n + '</button>').join('') + '</div>';
  if (K === 'pure') { $('mLeadB').outerHTML = '<h2 class="cond" style="color:' + PG + '">⚡ Perfect Swing leaders (Perfect Swing events, all season)</h2>' + jump + grid + '<h2 class="cond" style="color:' + PG + ';margin-top:16px">Swing leaders</h2><div id="pureTop" class="muted">Loading…</div>' +
      '<div class="muted" style="font-size:12px;margin-top:6px">Perfect Swing events with 2 or more players. They don\'t count on the Official or Unofficial leaders. Everyone\'s Perfect Swing rating starts at 1,500.</div>'; hook(); pureTop(S); return; }
  if (K === 'derby') { $('mLeadB').outerHTML = '<h2 class="cond" style="color:var(--gold)">Unofficial leaders (HR Derby events, all season)</h2>' + jump + grid +
      '<div class="muted" style="font-size:12px;margin-top:6px">HR Derby events with 2 or more players. Practice events don\'t count. Everyone\'s rating starts at 1,500.</div>'; hook(); return; }
  $('mLeadB').outerHTML = '<h2 class="cond" style="color:var(--gold)">🏆 Official leaders (DW\'s Official Home Run Derby, all season)</h2>' + jump + grid +
    '<div class="muted" style="font-size:12px;margin-top:6px">Everyone\'s official rating starts at 1,500.</div>' + qual;
  hook();
}
/* the promo banner: the next official derby (every night 9 PM Eastern; DW 2026-12-16, was Wednesdays) */
function nextOfficial() { const n = ET(Date.now()), t = new Date(n); t.setHours(21, 0, 0, 0); let add = n > t ? 1 : 0;   /* DW 2026-12-16: every night */ t.setDate(t.getDate() + add); return { t, ms: t - n }; }
/* DW 2026-12-18: "make this editable to moderators ... just by clicking it": owner/mods click the gold banner and type; saved in siteConfig/promo for everyone. **text** = bold. */
const PROMO_D1 = 'Official Home Run Derby every night at 9 PM Eastern', PROMO_D2 = 'Winners qualify for the **Championship, Wed February 10, 2027, 9 PM ET**.';
const promoMd = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function promoEditOpen() { const el = $('offPromo'); if (!el || !amMod()) return; promoEdit = true;
  const v1 = (PROMO && PROMO.t1) || PROMO_D1, v2 = (PROMO && PROMO.t2) || PROMO_D2, inp = 'style="width:100%;box-sizing:border-box;margin:3px 0;padding:5px;background:#0d1117;color:var(--ink);border:1px solid #ffd13a;border-radius:5px" maxlength="200" autocomplete="off"';
  el.innerHTML = '<div style="font-weight:700">✏ Edit the banner (everyone sees it). Put ** around words for bold.</div><input id="prT1" ' + inp + '><input id="prT2" ' + inp + '>' +
    '<div class="muted" style="font-size:12px">The "Next one" countdown line stays automatic.</div><div style="margin-top:4px;display:flex;gap:6px"><button class="go" id="prSave">Save</button><button id="prCancel">Cancel</button><button id="prDef" title="Put back the original wording">Original wording</button></div>';
  $('prT1').value = v1; $('prT2').value = v2; $('prT1').focus();
  const done = () => { promoEdit = false; promoDraw(); };
  $('prCancel').onclick = e => { e.stopPropagation(); done(); };
  $('prDef').onclick = e => { e.stopPropagation(); $('prT1').value = PROMO_D1; $('prT2').value = PROMO_D2; };
  $('prSave').onclick = async e => { e.stopPropagation(); const t1 = $('prT1').value.trim().slice(0, 200), t2 = $('prT2').value.trim().slice(0, 200);
    try { await set(ref(db, 'siteConfig/promo'), { t1: t1 || PROMO_D1, t2, by: me.name, at: serverTimestamp() }); done(); } catch (x) { $('prSave').textContent = 'Could not save (rules not published?)'; } }; }
function promoDraw() { const el = $('offPromo'); if (!el || promoEdit) return; const { t, ms } = nextOfficial(); const live = Object.values(lobbyEvents || {}).find(e => e && e.official && !e.hourly && e.status !== 'done' && !(+e.startAt > evNow() + 1800e3) && Date.now() - (e.created || 0) < 6 * 3600e3);
  const h = Math.floor(ms / 3600e3), d = Math.floor(h / 24), mm = Math.floor(ms / 60000) % 60;
  el.innerHTML = live ? '🏆 <b>Tonight\'s Official Derby is on now:</b> ' + esc(live.name) + ' · <a href="#" id="offJoin" style="color:var(--gold)">Join or watch</a>' :
    '<div style="font-size:17px">🏆 <b>' + promoMd((PROMO && PROMO.t1) || PROMO_D1) + '</b></div>' + ((PROMO ? PROMO.t2 : PROMO_D2) ? '<div style="margin-top:4px">' + promoMd(PROMO ? PROMO.t2 : PROMO_D2) + '</div>' : '') + '<div style="margin-top:4px">Next one: <b>' + t.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + '</b> (' + (d ? d + 'd ' : '') + (h % 24) + 'h ' + mm + 'm) · <a href="#" id="offLead" style="color:var(--gold)">Winners and leaders</a></div>';
  const j = $('offJoin'); if (j) j.onclick = ev => { ev.preventDefault(); const id = Object.keys(lobbyEvents).find(k => lobbyEvents[k] === live); if (id) tryJoin(id); };
  const l = $('offLead'); if (l) l.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); leadersOpen(); }; if (j) { const o = j.onclick; j.onclick = ev => { ev.stopPropagation(); o(ev); }; }
  const mod = !live && amMod(); el.style.cursor = mod ? 'pointer' : ''; el.title = mod ? 'Moderators: click to edit this banner' : ''; el.onclick = mod ? () => promoEditOpen() : null; }
setInterval(promoDraw, 30000); setTimeout(promoDraw, 1500);

{ const b = document.createElement('button'); b.id = 'leadBtn'; b.textContent = '🏅 Leaders'; b.title = 'Daily and weekly leaders (derby wins, home runs) and the official nightly derby winners'; b.onclick = () => leadersOpen(); const a = $('myLg'); if (a) a.before(b); }

/* DW 2026-12-13 layout: big HIT NOW + CREATE EVENT, events, official banner, then a row of tabs: How to, My leagues, Leaders, Moderators.
   Account menu (⚙) holds Change username, Sign out, Check my computer and Light graphics. */
function evOrder() { const t = $('tabRow'); if (!t) return; for (const id of ['howTo', 'myLg', 'leadBtn', 'ownMods']) { const el = $(id); if (el && el.parentElement !== t) { const sp = $('modBp') || $('tabSp'); sp && sp.parentElement === t ? t.insertBefore(el, sp) : t.appendChild(el); } }   /* moves a button only when it is out of place (it used to re-append every 1.5 s) */
  const m = $('acctMenu'); if (m) { for (const id of ['rename', 'acOut']) { const el = $(id); if (el && el.parentElement !== m) m.appendChild(el); }
    const pc = document.querySelector('#vLobby .pcRow'), pr = $('playRow'), pcC = $('lbPcC'); if (pc && pcC) { if (pc.parentElement !== pcC) pcC.prepend(pc); } else if (pc && pr && pc.previousElementSibling !== pr) pr.after(pc); } }   /* lbnew 12-19: left column    /* DW 2026-12-16: Check my computer + Light graphics on the lobby screen, under HIT NOW */
setInterval(evOrder, 1500); setTimeout(evOrder, 300); setTimeout(evOrder, 1200);
$('acctBtn').onclick = e => { e.stopPropagation(); evOrder(); $('acctMenu').classList.toggle('hide'); };
document.addEventListener('click', e => { const m = $('acctMenu'); if (m && !m.classList.contains('hide') && !m.contains(e.target) && e.target !== $('acctBtn')) m.classList.add('hide'); });
/* HIT NOW pulse: a CSS animation now (no 12 s timer forcing a page re-layout) */

/* DW 2026-12-14: his computer went to sleep on the results screen. Keep the screen awake (Screen Wake Lock) while he is in an event,
   hitting, or in Hit Now; let it sleep normally in the plain lobby, and after 30 minutes with no mouse or key anywhere. */
const WL = { lock: null, last: Date.now() };
['mousemove', 'keydown', 'pointerdown', 'touchstart', 'wheel'].forEach(t => addEventListener(t, () => { WL.last = Date.now(); }, { passive: true }));
function wlWant() { return !!(cur || playing || hrPrac) && Date.now() - WL.last < 30 * 60e3 && document.visibilityState === 'visible'; }
async function wlSync() {
  try { const want = wlWant();
    if (want && !WL.lock && navigator.wakeLock) { WL.lock = await navigator.wakeLock.request('screen'); WL.lock.addEventListener('release', () => { WL.lock = null; }); }
    else if (!want && WL.lock) { const l = WL.lock; WL.lock = null; await l.release(); } } catch (e) { WL.lock = null; }
}
document.addEventListener('visibilitychange', wlSync); setInterval(wlSync, 15000); setTimeout(wlSync, 2000);

/* DW 2026-12-14: a turn lasts at most 5 minutes from when his game is ready (warm-ups included); then he gets whatever score he has.
   The clock shows bottom centre. S in the derby pauses the game and shows the event page (scores, bracket or standings); S or Esc goes back.
   While the game loads, a tip reminds him of the All volume slider and Light Graphics. */
const TURN_MS = 5 * 60e3;
const turnMs = () => playing ? turnFor(playing.pitches, playing.extra ? Math.max(0, ((playing.row || {}).sw | 0) + 1 - (playing.pitches | 0)) : 0) : TURN_MS;   /* DW 2026-12-18: a last-ball homer's extra pitches get clock time too */   /* turnclock 2026-12-17: by pitches (hit-offs: 3 = 1 minute) */   /* DW 2026-12-16: hit-off turns are 1 minute */
const turnLeft = () => playing && playing.t0 ? Math.max(turnMs() - (Date.now() - playing.t0), playing.xAt ? BONUS_MS - (Date.now() - playing.xAt) : 0, playing.outs && playing.swAt ? BONUS_MS - (Date.now() - playing.swAt) : 0) : turnMs();   /* outsclock: 10 Outs, the same after every swing or take */   /* bonusclock 2026-12-24: at least 90 s after every swing from his last pitch on */
let tipT = 0, tipAt = 0, tipEv = null;
function tipOn() { const t = $('loadTip'); if (!t) return; t.classList.remove('hide'); tipPut(); tipAt = Date.now(); clearTimeout(tipT); tipT = setTimeout(tipOff, 30000); }
function tipOff() { clearTimeout(tipT); if (tipDr) { tipLate = true; return; } const t = $('loadTip'); if (t) t.classList.add('hide'); }
/* tipmove 2026-12-30 (DW: "this should be moveable and rememberable"): drag the tips box anywhere; its middle is kept in sbXY_loadTip (shares of the window) and only a drag or a double-click changes it.
   It never goes away while it is held. Phones and iPads never show this box (the game is the whole page there). */
let tipDr = null, tipLate = false;
function tipPut(at) { const t = $('loadTip'); if (!t || t.classList.contains('hide')) return; let v = at; if (!v) try { v = JSON.parse(localStorage.getItem('sbXY_loadTip') || 'null'); } catch (e) { }
  const s = t.style; if (!Array.isArray(v) || !Number.isFinite(v[0]) || !Number.isFinite(v[1])) { s.left = s.top = s.bottom = s.transform = s.width = ''; return; }
  s.width = 'max-content'; s.transform = 'none'; s.bottom = 'auto'; const w = t.offsetWidth, h = t.offsetHeight;   /* max-content: near the right side it would get narrow and tall */
  s.left = Math.max(0, Math.min(innerWidth - w, v[0] * innerWidth - w / 2)) + 'px'; s.top = Math.max(0, Math.min(innerHeight - h, v[1] * innerHeight - h / 2)) + 'px'; }
{ const t = $('loadTip'); if (t) { t.title = 'Drag to move. Double-click to put it back.';
  t.addEventListener('pointerdown', e => { if (e.button || tipDr) return; const r = t.getBoundingClientRect(); tipDr = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - r.left - r.width / 2, dy: e.clientY - r.top - r.height / 2, mv: false }; try { t.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); });
  t.addEventListener('pointermove', e => { if (!tipDr || e.pointerId !== tipDr.id || !tipDr.mv && Math.hypot(e.clientX - tipDr.x, e.clientY - tipDr.y) < 5) return; tipDr.mv = true; tipPut([(e.clientX - tipDr.dx) / innerWidth, (e.clientY - tipDr.dy) / innerHeight]); });
  const end = e => { if (!tipDr || e.pointerId !== tipDr.id) return; const mv = tipDr.mv; tipDr = null;
    if (mv) { const r = t.getBoundingClientRect(); try { localStorage.setItem('sbXY_loadTip', JSON.stringify([+((r.left + r.width / 2) / innerWidth).toFixed(4), +((r.top + r.height / 2) / innerHeight).toFixed(4)])); } catch (er) { } }
    if (tipLate) { tipLate = false; tipOff(); } try { focusGame(); } catch (er) { } };   /* his swing keys go straight back to the game */
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => t.addEventListener(k, end));
  t.addEventListener('dblclick', () => { try { localStorage.removeItem('sbXY_loadTip'); } catch (e) { } tipPut(); });
  addEventListener('resize', () => { if (!tipDr) tipPut(); }); } }
function tipSoon() { const w = 9000 - (Date.now() - tipAt); clearTimeout(tipT); if (w > 0) tipT = setTimeout(tipOff, w); else tipOff(); }   /* the tip stays up at least 9 s */
setInterval(() => { const el = $('turnClock'); if (!el) return; const on = !!(playing && playing.t0 && !SIM && !(playing.outs && turnLeft() > 60e3));   /* outsclock: 10 Outs shows a clock only when he has stopped swinging */
  el.classList.toggle('hide', !on); if (!on) return; const ms = Math.max(0, turnLeft()), sec = Math.ceil(ms / 1000);
  el.textContent = '⏱ ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + ' left'; el.classList.toggle('low', ms < 60e3); el.classList.toggle('last', ms <= 30e3 && ms > 0); }, 500);   /* DW 2026-12-14: pulse in the last 30 s */
let peeking = false;
function peek(on) { if (on === peeking) return; if (on && !(playing && cur && !SIM)) return; peeking = on; $('play').classList.toggle('peek', on);
  try { const w = $('game').contentWindow; if (w && w.__setPaused) { if (on) { w.__qpAt = Date.now(); w.__setPaused(true); } else w.__setPaused(false); } } catch (e) { }
  if (on) { try { drawEvent(); drawChat(); drawEvOn(); } catch (e) { } } else focusGame(); }
setInterval(() => { if (!peeking) return; if (!playing) return peek(false); try { const w = $('game').contentWindow; if (w) { w.__qpAt = Date.now(); if (w.__setPaused && !w.__paused) w.__setPaused(true); } } catch (e) { } }, 1000);   /* the game's quiet auto-unpause must not end the pause */
function sKey(e) { const k = e.key; if (e.ctrlKey || e.altKey || e.metaKey) return; const t = e.target, tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
  if ((k === 's' || k === 'S') && playing && !SIM) { e.preventDefault(); e.stopImmediatePropagation(); peek(!peeking); }
  else if (k === 'Escape' && peeking) { e.preventDefault(); e.stopImmediatePropagation(); peek(false); } }
addEventListener('keydown', sKey, true);
setInterval(() => { try { const w = $('game').contentWindow; if (w && !w.__lbSKey) { w.__lbSKey = 1; w.addEventListener('keydown', sKey, true); } } catch (e) { } }, 1000);   /* the game page reloads between turns: hook each new one */
$('peekBack').onclick = () => peek(false);

/* DW 2026-12-14: phones and iPads. (1) One-time "Add to Home Screen" tip in iPhone/iPad Safari (the Home Screen icon opens full screen).
   (2) While a phone or iPad is hitting (event turn or Hit Now), the lobby and the game share one tab and its memory: leave voice and
   skip redrawing the hidden lobby, event list and chats; everything is redrawn when the turn ends. */
const MOB = !!window.__lbMob, IOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const phPlay = () => MOB && !!(playing || hrPrac);
/* DW 2026-12-17: remind iPhone users every visit (not just once) until they open the lobby from the Home Screen icon; ✕ hides it for this visit */
setTimeout(() => { try { const fb = IN_APP && MOB && window.__inAppShow; if (!(IOS || fb) || navigator.standalone || window.top !== window) return; let off = false; try { off = sessionStorage.getItem('sbA2hsOff') === '1'; } catch (e) { } if (off) return; const t = $('a2hs'); if (!t) return;
  if (fb) { t.childNodes.forEach(n => { if (n.id !== 'a2hsX') n.textContent = ''; }); t.insertAdjacentHTML('afterbegin', "📱 <b>You're inside another app.</b> The game runs better outside of it. <button type='button' id='a2hsHow' style='margin-left:4px;padding:4px 10px;border-radius:8px;border:0;background:#f5c84b;color:#1a1400;font-weight:700'>Show me how</button>"); $('a2hsHow').onclick = () => { t.classList.add('hide'); window.__inAppShow(); }; }   /* inappbox 2026-12-31: the Safari steps don't fit inside Facebook */

  const showIt = () => { if (fb && LS('sbInAppNever') === '1') return; if (phPlay()) return setTimeout(showIt, 20000); if (signUpUp()) return setTimeout(showIt, 2000); t.classList.remove('hide'); }; showIt();
  $('a2hsX').onclick = () => { t.classList.add('hide'); try { sessionStorage.setItem('sbA2hsOff', '1'); } catch (e) { } }; } catch (e) { } }, 4000);
let phWas = false;
setInterval(() => { const on = phPlay(); if (on === phWas) return; phWas = on;
  window.__phOn = on; document.body.classList.toggle('phPlay', on);
  if (on) { try { if (V.on) voiceLeave(); } catch (e) { } }
  else { try { drawLobby(); } catch (e) { } try { lChatKey = ''; drawLChat(); } catch (e) { } try { if (cur) drawChat(); } catch (e) { } } }, 1000);

/* DW 2026-12-14: phones and iPads. The lobby plus the game frame were too much memory for one iPhone tab ("a problem repeatedly occurred"),
   so on phones the game takes over the whole tab for a turn; lobby/phoneturn.js (loaded by the game when mpTop=1) posts the scores and comes back. */
/* DW 12-19 (Chris Howe, iPhone: "keeps switching between loading into a game and back to the lobby", closing the app brought it right back):
   whatever sends a phone back from its turn, the lobby used to open the same turn again at once, forever. Count automatic launches of the
   same turn; the 3rd one within 5 minutes with no new swing stops and waits for his tap on "Back to my round". The reason the game came
   back is saved on his account (users/<uid>/timing/phLoop) so DW can see it. */
var phNote = '';   /* var: drawEvent may read it before this line runs */
const phWhyTxt = w => ({ perm: 'the database would not take your score', auth: 'your phone was not signed in inside the game', notLive: 'the game thought your turn was already over', notStarted: 'the start of the event was not saved', bounced: 'the game page closed before your turn started', noT: 'the game lost the turn details' })[w] || '';
function phLoopTrip(k, why, L) { const w = (why && why.why) || '?';
  phNote = 'Your turn kept going back to the lobby' + (phWhyTxt(w) ? ' (' + phWhyTxt(w) + ')' : '') + '. Tap Try again.';
  try { let ls = 0; for (let i = 0; i < localStorage.length; i++) { const kk = localStorage.key(i); ls += kk.length + (localStorage.getItem(kk) || '').length; }
    if (me && me.uid) set(ref(db, 'users/' + me.uid + '/timing/phLoop'), { k: String(k).slice(0, 200), n: L.n | 0, why: w, gt: String(LS('sbGameType') || ''), ls, ua: String(navigator.userAgent || '').slice(0, 200), at: serverTimestamp() }).catch(() => { }); } catch (e) { }
  setTimeout(() => { try { if (playing && playing.key === k) finishPlay(false); dismissed = k; drawEvent(); } catch (e) { } }, 0); }
function phoneGo(turn, n, evname) {
  if (turn && turn.key && !turn.hitnow && startQ && startQ.wait && startQ.eid === turn.eid) { const q = startQ, t0 = Date.now(); let said = false;   /* startwait: the start must be saved before this page goes away */
    const iv = setInterval(() => { const mine = playing && !playing.practice && cur && cur.eid === turn.eid && String(playing.round) === String(turn.round) && playing.slot === turn.slot; if (!mine) return clearInterval(iv);
      if (q.wait) { if (!said && Date.now() - t0 > 4000) { said = true; toast('Saving the start of your event. Please keep this page open...'); } return; }
      clearInterval(iv); phoneGo({ ...turn, key: playing.key }, n, evname); }, 100); return; }
  if (turn && turn.key && !turn.hitnow) { let L = null; try { L = JSON.parse(LS('sbPhLoop') || 'null'); } catch (e) { }
    const sw = turn.base ? turn.base.sw | 0 : turn.sw0 | 0;
    if (!L || L.k !== turn.key || turn.daily || Date.now() - (+L.at || 0) > 300000 || sw > (L.sw | 0)) L = { k: turn.key, n: 0, sw };   /* dctap 2026-12-30 (Tdaddy_86): the Daily Challenge only ever opens on the player's own tap, so it can't loop by itself. Counting those taps locked him out, and every new tap started the 5 minutes again */
    L.n++; L.at = Date.now(); LS('sbPhLoop', JSON.stringify(L));
    if (L.n >= 3) { let why = null; try { why = JSON.parse(LS('sbPhWhy') || 'null'); } catch (e) { } return phLoopTrip(turn.key, why, L); }
    /* a full phone storage: the game page needs sbGameType=derby or it sends him straight back (index.html homeapp guard) */
    if (LS('sbGameType') !== 'derby') { try { ['sbGameSave1', 'sbBpSave1', 'sbDerbySave1', 'sbDerbyState'].forEach(x => localStorage.removeItem(x)); Object.keys(localStorage).forEach(x => { if (/^sbHrC_|^sbWuPrev_|^sbGfSaid_|^sbRepRe_/.test(x)) localStorage.removeItem(x); }); } catch (e) { } LS('sbGameType', 'derby'); } }
  try { sessionStorage.setItem('sbPhTurn', JSON.stringify(turn)); } catch (e) { }
  try { voiceLeave(); } catch (e) { }
  const emu = Q.get('emu');
  location.href = turnSnap('../index.html?home=0&mp=1&mpTop=1&dbn=' + n + '&evname=' + encodeURIComponent(evname || '') + (turn.hitnow ? '&hn=1' : '') + (turn.intro ? '&intro=' + encodeURIComponent(turn.intro) : '') + (turn.adv ? '&adv=' + encodeURIComponent(JSON.stringify(turn.adv)) : '') + (turn.tb || turn.noWU ? '&nowu=1' : '') + '&ptv=' + PTV + (emu ? '&emu=' + encodeURIComponent(emu) : '') + '&v=' + Date.now().toString(36));
}
const PTV = '209';
try { const k = sessionStorage.getItem('sbPhDismiss'); if (k) { dismissed = k; sessionStorage.removeItem('sbPhDismiss'); } } catch (e) { }   /* he closed the game mid-turn: don't send him straight back in */
/* DW 12-19: why did the phone come back? phoneturn.js leaves sbPhWhy; a turn still in sessionStorage means the game page left before phoneturn ran */
{ let why = null; try { why = JSON.parse(LS('sbPhWhy') || 'null'); } catch (e) { }
  try { const b = sessionStorage.getItem('sbPhTurn'); if (b) { sessionStorage.removeItem('sbPhTurn'); const t = JSON.parse(b); if (t && t.key && !t.hitnow) { why = { why: 'bounced', k: t.key, at: Date.now() }; LS('sbPhWhy', JSON.stringify(why)); } } } catch (e) { }
  /* the database refused his score (was: rulesErr 3 s later, but the lobby had often sent him back into the same turn before then = endless loop) */
  if (Q.get('phErr') && why && why.k) { dismissed = why.k; phNote = 'Your phone could not save your score for that turn. Tap Try again.'; } }

/* DW 2026-12-14: the announcer says who you are and who you're facing before the first pitch,
   and "X beat Y, 42 points to 30" when the matchup is decided (before the game closes, if it is still open). */
function matchOf(slot) { try { const d = cur.data, st = d.state || {}; if (!st.cp || st.mac) return null; const cp = st.cp, ids = st.tb && st.tb.mids ? st.tb.mids : ((cp.waves || [])[st.round] || []);
  const m = ids.map(id => cp.m[id]).find(x => x && (x.A === slot || x.B === slot)); if (!m) return null; const o = m.A === slot ? m.B : m.A; if (String(o).startsWith('~')) return null;
  return { m, o, name: ((d.players || {})[o] || {}).name || '', hit: (d.assign || {})[o] || '' }; } catch (e) { return null; } }
/* namesonce 2026-12-27 (DW): "after the 1st round against the same opponent don't repeat the hitters names. Even for the hitoffs": Brodie names the opponent's hitter
   the first time they meet; a hit-off or a later game against the same player says only the username. */
function metBefore(mo) { const ms = Object.values((((cur.data || {}).state || {}).cp || {}).m || {}), { A, B } = mo.m;
  return ms.some(x => x && x !== mo.m && x.w != null && !x.ff && ((x.A === A && x.B === B) || (x.A === B && x.B === A))); }
function introTxt(slot, hitter, w) { const nm = slot === MACU ? MAC : me.name; let mo = matchOf(slot);
  let hn = hitter; try { if (w && w.__hitName && slot !== MACU) hn = w.__hitName(hitter); } catch (e) { }   /* DW 12-18: every 3rd load, his nickname */
  const lv = playing && slot !== MACU ? hoLvOf(playing.round) : 0, st = (cur.data || {}).state || {}, big = lv && playing.pitches === BIG_SW;
  const farR = lv && st.cp && !st.mac && tbLast(st.cp, lv, big) ? " If you're still tied, the farthest hit wins, home run or not. It counts where the ball lands, not the roll." : '';   /* farhit (DW: "have Brodie announce this so they know"): said before the last hit-off */
  if (!mo && lv && !st.cp) { const o = (st.alive || []).filter(u => u !== slot); if (o.length === 1) mo = { name: (((cur.data || {}).players || {})[own(o[0])] || {}).name || '', hit: ((cur.data || {}).assign || {})[o[0]] || '' }; }   /* a tie for the title in a rounds event */
  const own1 = slot !== MACU && pureEv();   /* ownname 2027-01-01 (DW: "it says DW hitting as DW ... no need to say DW twice"): in Perfect Swing everyone is his own hitter, so no hitter names */
  if (mo && (own1 || lv || (mo.m && metBefore(mo)))) mo.hit = '';   /* namesonce */
  /* onceintro 2026-12-23 (DW): "We don't need to hear who our batter is after the 1st round": later rounds and hit-offs say only who he faces (nothing in a rounds event).
     His first turn of the event (warm-ups on, e.g. after a bye) and players with two or more hitters still hear which one is up. */
  if (slot !== MACU && playing && playing.noWU && (lv || (st.round | 0) > 0) && myEntries((cur || {}).data).length < 2)
    return (mo && mo.name ? nm + ", you're up against " + mo.name + (mo.hit ? ' and ' + mo.hit : '') + '.' : '') + (big ? ' This is a hit-off, five pitches each.' : lv > 1 ? ' This is another hit-off, one swing each.' : lv ? ' This is a hit-off, three swings each.' : '') + farR;
  return (own1 ? (mo && mo.name ? nm + ", you're up against " + mo.name + '.' : '') : nm + ", you're hitting as " + hn + (mo && mo.name ? ', against ' + mo.name + (mo.hit ? ' and ' + mo.hit : '') : '') + '.') + (big ? ' This is a hit-off, five pitches each.' : lv > 1 ? ' This is another hit-off, one swing each.' : lv ? ' This is a hit-off, three swings each.' : '') + farR + (slot === MACU ? '' : typeIntro()) + (playing && !playing.noWU && slot !== MACU ? ' You get two warm-up swings before we start pitching.' : ''); }   /* DW 2026-12-17 */
/* swff 2026-12-19 (DW yes: Blake fraker stopped after 2 swings and was forfeited twice): Brodie warns a hitter who has gone 45 s without a swing
   during his turn (counted from the start box showing, or from his last swing). Once per swing count. */
/* DW 12-19: "should play in the lobby if they left an event also": a player whose turn is running while he sits on the main lobby, or on the
   event page with the game closed, gets the same warning 45 s after the turn started or after his last swing. */
const swffPause = () => { try { return !!(($('play') && !$('play').classList.contains('hide')) || ($('mRes') && !$('mRes').classList.contains('hide')) || (window.__lbTalking && window.__lbTalking())); } catch (e) { return false; } };   /* DW 12-21: the game is open or loading, or the results are up */
function swffStill() { try { if (playing) { if (playing.practice || playing.mac || playing.isDone) return false; if (gameTalk() || !playing.pbAt) return false; const since = Math.max(playing.swAt || 0, playing.actAt || 0, playing.pbAt); return Date.now() - since >= (window.__lbSwFfMs || 45e3) - 1500; } return !swffPause(); } catch (e) { return true; } }
const SWF = window.__swf = {}; function swffNote(k, sw) { const kk = k + '|' + (sw | 0); if (!SWF[kk] || swffPause()) SWF[kk] = Date.now(); if (Date.now() - SWF[kk] >= (window.__lbSwFfMs || 45e3) && !SWF[kk + '!']) { SWF[kk + '!'] = 1; brSay('lg_swing_ff'); } }
setInterval(() => { try { if (playing || !cur || !me || (SIM && !Q.get('swfftest'))) return; const d = cur.data || {}, st = d.state || {}; if (st.status !== 'hitting' || st.mac) return;
  const sc = (d.scores || {})[skOf(st)] || {}, mine = myEntries(d).filter(e => (st.alive || []).includes(e) && !(sc[e] || {}).done && !gfIs(st, e)); if (!mine.length) return;
  swffNote(cur.eid + '/' + skOf(st) + '/' + (st.t || ''), mine.reduce((a, k) => a + ((sc[k] || {}).sw | 0) + ((sc[k] || {}).tk | 0), 0)); } catch (e) { } }, 2000);
setInterval(() => { if (!playing || playing.practice || playing.mac || playing.isDone || SIM && !Q.get('swfftest')) return;
  try { const w = gameWin(); if (w && !w.__lbActHook) { w.__lbActHook = 1; const mk = () => { if (playing) { playing.actAt = Date.now(); playing.actK = 1; } }; w.addEventListener('keydown', mk, true); w.addEventListener('pointerdown', mk, true); } } catch (e) { }   /* DW 12-20: any key or tap in the game counts as being here */
  try { if (gameTalk() || (window.__lbTalking && window.__lbTalking())) playing.actAt = Date.now(); } catch (e) { }   /* DW 12-20: time while the game or Brodie is talking (the pitcher waits) never counts */
  if (!playing.pbAt) { let pb = false; try { const w = gameWin(); pb = !!(w && w.document.querySelector('.playball')); } catch (e) { } if (pb || (!gate && window.__lbGateShownAt && Date.now() - window.__lbGateShownAt > 90e3)) playing.pbAt = Date.now(); else return; }   /* DW 12-21: "Timer should start after Play ball" */
  const since = Math.max(playing.swAt || 0, playing.actAt || 0, playing.pbAt); if (!since) return;
  if (Date.now() - since < (window.__lbSwFfMs || 45e3)) return;
  const k = playing.key + '|' + (playing.maxSw | 0); if (playing.ffWarned === k) return; playing.ffWarned = k; brSay('lg_swing_ff'); }, 1000);
/* upswing: a turn that opened while he looked away. The seconds count once the start box is gone; a key or tap in the game, or a swing, means he is here */
setInterval(() => { const p = playing; if (!p || !p.upW) return; if (p.maxSw || p.actK || (p.base && p.base.sw) || p.isDone) { p.upW = false; return; }
  if (gate) { p.upT = 0; return; } if (!p.upT) p.upT = Date.now(); if (Date.now() - p.upT >= UP_WAIT) { p.upW = false; upCall(p.key); } }, 1000);
window.__lbDbg = () => ({ dismissed, rulesErr, playing: !!playing });
window.__lbKey = () => (playing && !playing.practice ? playing.key : null);
setInterval(() => { if (!playing || playing.practice || SIM) return; const w = gameWin(); if (!w || w.__lbSet === playing.key) return; try { w.__lbSet = playing.key;   /* fix 12-18 (DW: "in the 3rd round the announcer said top 12 make the 2nd round"): a game kept open between turns got round 1's line; set it for every turn */ w.__wuOff = !!playing.noWU; w.__dbIntro = introTxt(playing.slot, playing.hitter, w);   /* DW 12-17: no warm-ups in hit-offs */ w.__lbClinch = lbClinch; w.__lbFF = lbFF; w.__lbAdv = advTxt(/^\d+$/.test(String(playing.round)) ? +playing.round : undefined) || { none: 1 }; }   /* the final / hit-offs: no "top N make" line */ catch (e) { } }, 200);   /* 2026-12-16: the game reloads its page when the derby starts, which wiped both lines: set them again on each new game window */
/* clinch 2026-12-24: the game asks this on a bonus pitch; p = its live count for this turn */
const lbFF = () => { try { return !!(playing && !playing.practice && !playing.mac && cur && cur.data && playing.key.startsWith(cur.eid + '/') && noShow(cur.data, playing.round, playing.slot)); } catch (e) { return false; } };
const lbClinch = p => { try { if (!playing || playing.practice || playing.mac || !cur || !cur.data || !playing.key.startsWith(cur.eid + '/')) return ''; const B = playing.base || {};
  return clinched(cur.data, playing.round, playing.slot, { pts: (B.pts | 0) + (p.pts != null ? p.pts | 0 : p.hr | 0), hr: (B.hr | 0) + (p.hr | 0), long: Math.max(B.long | 0, p.long | 0) }); } catch (e) { return ''; } };
/* advline 2026-12-16 (DW): the game's derby box and Brodie say how many make the next round. In a lobby turn the game only
   knows one hitter, so the lobby hands it the line as window.__lbAdv (phones: ?adv=), same shape as the game's __dbAdv: {txt, say}. */
/* DW 12-22 (9 PM Official: "always one banner behind"): the start button said how many hit IN the next round, not how many move on FROM it */
function startTxt(plan, r) { const n = plan[r] | 0, a = advTxt(r); if (r === plan.length - 1) return 'Start the final round' + (n > 1 ? ' (' + n + ' hitters)' : ''); return 'Start ' + roundName(plan, r) + (a ? ' (' + a.txt[0].toLowerCase() + a.txt.slice(1) + ')' : ''); }
function advTxt(rr) { try { const d = cur.data, st = d.state || {}, cfg = d.config || {}; if (st.mac) return null;
  if (st.cp) return { txt: 'Winner of each matchup moves on', say: 'In this derby, the winner of each matchup moves on.' };
  const pl = st.plan || [], r = rr != null ? rr : st.round | 0; if (!(r < pl.length - 1)) return null;   /* fix 12-18: the turn's own round (a turn can open before the board moves to it) */ const n = pl[r + 1] | 0; if (n < 1) return null;
  const fin = r + 1 === pl.length - 1, W = ['', 'one', 'two'];   /* 3 and up as a number: Brodie has clips for those, not for the words, so he used to skip them */
  return { txt: 'Top ' + n + ' make ' + (fin ? 'the finals' : 'round ' + (r + 2)), say: (n === 1 ? 'The top hitter makes ' : 'The top ' + n + ' make ') + (fin ? 'the finals' : 'round ' + (W[r + 2] || (r + 2))) + '.' }; } catch (e) { return null; } }

/* brall 2026-12-19 (DW: "I don't want to hear the computer voice announcer unless he is saying someone's username. Every other word should be Brodie."):
   a line the lobby says itself is cut into Brodie clips (phrases, numbers, distances; js/brphrases.js); only the usernames are said in the computer voice, in their turn. */
const LB_HAS = (() => { const s = new Set((window.__BR_PH_KEYS || []).concat(window.__BR_X_KEYS || [], ['name_mike_macenko'])); for (let n = 0; n <= 60; n++) s.add('num_' + n); for (let n = 300; n <= 600; n++) s.add('ft_c_' + n); s.add('ft_c_over600');   /* over490 2026-12-21 */
  try { for (const [, ns] of TEAMS) for (const n of ns) s.add('name_' + String(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')); } catch (e) { }   /* honames 2026-12-23: hitters' names are Brodie clips here too */ return s; })();
const brClip = k => new Promise(res => { let d = false; const f = () => { if (!d) { d = true; res(); } }; try { const a = brAudio('../sounds/announcer/brodie/' + k + '.mp3' + (/kyle_pearson/.test(k) ? '?r=1225k' : /ussery/.test(k) ? '?r=1223u' : /marable/.test(k) ? '?r=1224m' : /jarred/.test(k) ? '?r=1226j' : /matusik$/.test(k) ? '?r=1229m' : /follo$/.test(k) ? '?r=1228f' : '')); a.onended = f; a.onerror = f; const p = a.play(); if (p && p.catch) p.catch(f); } catch (e) { f(); } setTimeout(f, 6000); });   /* one clip from sounds/announcer/brodie/, resolves when it is over */
function lbBrodieSay(txt) { if (window.__phOn) return; const segs = window.__brSplit ? window.__brSplit(txt, k => LB_HAS.has(k)) : [{ t: txt }]; window.__lbSaidSegs = segs;
  annBusy = brQuiet().then(async () => { for (const sg of segs) {
    if (sg.k) await brClip(sg.k);
    else if (window.speechSynthesis) await new Promise(res => { let d = false; const f = () => { if (!d) { d = true; res(); } }; try { const u = new SpeechSynthesisUtterance(sg.t); u.onend = f; u.onerror = f; speechSynthesis.speak(u); } catch (e) { f(); } setTimeout(f, sg.t.length * 95 + 2500); }); } }).catch(() => { }); }
let annBusy = null; const saidRes = {}, ptsW = n => n + (n === 1 ? ' point' : ' points');
function resultSay() { try { if (!cur || !cur.data || SIM) return; const d = cur.data, st = d.state || {}; if (!st.cp || st.mac) return;
  const ME = (playing && playing.slot) || me.uid, mo = matchOf(ME); if (!mo) return;
  /* honames 2026-12-23: a hit-off that starts before the round is over (state/eh) keeps its own scores: they were never looked at, so its winner was never announced */
  const E = !st.tb && (st.eh || {})[mo.m.id], sks = E ? Array.from({ length: E.lv | 0 }, (_, i) => st.round + 'e' + mo.m.id + '_' + (i + 1)) : [skOf(st)];
  const sk = sks.reverse().find(k => { const s = (d.scores || {})[k] || {}; return (s[ME] || {}).done && (s[mo.o] || {}).done; }); if (!sk) return;
  const sc = d.scores[sk], a = sc[ME], b = sc[mo.o], lv = hoLvOf(sk);
  const pa = a.pts != null ? a.pts : (a.hr | 0), pb = b.pts != null ? b.pts : (b.hr | 0); if (pa === pb && (!lv || lv >= TB_MAX || (lv === 1 && bigDE(st.cp)) || st.cp.kind === 'rr')) return;   /* a tie goes to a hit-off; the last one: longSay */
  const k = cur.eid + '|' + sk + '|' + mo.m.g; if (saidRes[k]) return; saidRes[k] = 1;
  const myN = ME === MACU ? MAC : me.name, I = myN, O = mo.name;   /* namesonce: no hitters after a hit-off */
  const txt = lv ? (pa === pb ? 'Still tied, ' + ptsW(pa) + ' each. Another hit-off, one swing each.' : (pa > pb ? I + ' beat ' + O : O + ' beat ' + I) + ' in the hit-off, ' + ptsW(Math.max(pa, pb)) + ' to ' + Math.min(pa, pb) + '.') : (pa > pb ? myN + ' beat ' + mo.name + ', ' + ptsW(pa) + ' to ' + pb : mo.name + ' beat ' + myN + ', ' + ptsW(pb) + ' to ' + pa) + '.';
  const w = playing ? gameWin() : null;   /* honames: a game kept open between turns is muted */ if (w && typeof w.__annSay === 'function') { try { if (typeof w.__sbAudio === 'function') w.__sbAudio(); } catch (e) { } annBusy = Promise.resolve(w.__annSay(txt)).catch(() => { }); return; }
  lbBrodieSay(txt); } catch (e) { } }   /* brall 2026-12-19 */
setInterval(resultSay, 500);
/* DW 12-18: "in the tiebreaker we tied and it advanced me automatically ... the announcer should announce that": a hit-off that ends tied and is
   settled on the longest home run (11th hit-off, the big double-elim hit-off, round robin) gets its own call to both players. */
function longSay() { try { if (!cur || !cur.data) return; const d = cur.data, st = d.state || {}, cp = st.cp; if (!cp || st.mac) return;
  const ME = (playing && playing.slot) || me.uid, mo = matchOf(ME); if (!mo) return; const id = Object.keys(cp.m).find(k => cp.m[k] === mo.m); if (id == null) return;
  /* farhit: the newest hit-off both have finished (a dead-even one is already followed by the next, so not just the current one) */
  const inTb = st.tb && (st.tb.mids || []).map(String).includes(String(id)), e = inTb ? null : (st.eh || {})[id]; if (!inTb && !e) return;
  const kOf = l => inTb ? st.round + 't' + l : st.round + 'e' + id + '_' + l, two = l => { const s = (d.scores || {})[kOf(l)] || {}, a = s[ME], b = s[mo.o]; return a && b && a.done && b.done ? [a, b] : null; };
  let lv = (inTb ? st.tb.level : e.lv) | 0; while (lv > 0 && !two(lv)) lv--; if (!lv || !tbLast(cp, lv, lv === 1 && bigDE(cp))) return;
  const sk = kOf(lv), [a, b] = two(lv);
  const pa = a.pts != null ? a.pts : (a.hr | 0), pb = b.pts != null ? b.pts : (b.hr | 0); if (pa !== pb) return;
  const k = cur.eid + '|' + sk + '|' + id + '|long'; if (saidRes[k]) return; saidRes[k] = 1; LS('sbLostLong_' + cur.eid + '_' + id, '1');   /* lostlong: said here, not again in the main lobby */
  const myN = ME === MACU ? MAC : me.name, [la, lb] = farPair(a, b), wn = la > lb ? myN : mo.name, top = Math.max(la, lb);
  const txt = 'Still tied, ' + ptsW(pa) + ' each. ' + (la !== lb ? 'The farthest hit breaks the tie. ' + wn + ' wins with the farthest hit' + (top >= 300 ? ', ' + top + ' feet.' : '.') : 'Another hit-off, one swing each.');   /* farhit; he never says a distance under 300 (DW) */
  window.__lbLongSaid = txt; if (SIM) return;
  const w = playing ? gameWin() : null;   /* honames: a game kept open between turns is muted */ if (w && typeof w.__annSay === 'function') { try { if (typeof w.__sbAudio === 'function') w.__sbAudio(); } catch (e) { } annBusy = Promise.resolve(w.__annSay(txt)).catch(() => { }); return; }
  lbBrodieSay(txt); } catch (e) { } }   /* brall 2026-12-19 */
setInterval(longSay, 500);
/* lostlong 2026-12-19 (DW): "when a person loses a tie breaker by longest brodie needs to tell them why they lost even if they went to the lobby".
   In the main lobby, every 6 s: events he is in; a game of his that was tied, went to a hit-off that ended tied and was settled on the longest home run
   (or the higher seed), and he lost -> Brodie tells him. Said once per game (LS). On the event page longSay already says it to both. */
function lostLongTxt(d, st, m, mySlot) { try { const cp = st.cp, opp = m.A === mySlot ? m.B : m.A, last = (m.tbs || [])[m.tbs.length - 1]; if (!last || last[0] !== last[1] || m.ff) return null;
  const myW = (m.w === 0 ? m.A : m.B) === mySlot; if (myW) return null;
  /* the last hit-off's scores: the newest score key where both are done with these points */
  /* hit-off score keys: <round>t<level> or <round>e<game id>_<level>; take the highest level where both are done with these points */
  let la = 0, lb = 0, n = 0, best = -1, isF = false; for (const [rk, rr] of Object.entries(d.scores || {})) { if (!rr) continue; const mt = /^\d+t(\d+)$/.exec(rk) || new RegExp('^\\d+e' + m.id + '_(\\d+)$').exec(rk); if (!mt) continue;
    const a = rr[mySlot], b = rr[opp]; if (!a || !b || !a.done || !b.done || PTS(a) !== last[0] || PTS(b) !== last[0]) continue; const lv = +mt[1]; n = 1; if (lv > best) { best = lv; [la, lb] = farPair(a, b); isF = a.far != null && b.far != null; } }
  const myN = mySlot === MACU ? MAC : me.name, oN = ((d.players || {})[opp] || {}).name || 'your opponent';
  if (n === 1 && isF && la !== lb) return myN + ', you lost the tie on the farthest hit. ' + oN + ' wins with the farthest hit' + (lb >= 300 ? ', ' + lb + ' feet.' : '.') + (la >= 300 ? ' Yours went ' + la + ' feet.' : '');   /* farhit */
  if (n === 1 && la !== lb) return myN + ', ' + 'you lost the tie on the longest home run. ' + oN + ' wins with the longest home run, ' + lb + ' feet.' + (la >= 300 ? ' Yours went ' + la + ' feet.' : '');
  if (n === 1 && la === lb) return myN + ', you lost the tie. The longest home runs are tied too, so ' + oN + ' moves on as the higher seed.';
  return myN + ', you lost the tie on the longest home run.'; } catch (e) { return null; } }
window.__lbLostLongTxt = lostLongTxt;
async function lostLongCheck() { try { if (!me || !me.uid || cur || playing || window.__phOn || (SIM && !Q.get('lltest'))) return;
  const evs = Object.entries(lobbyEvents || {}).filter(([, e]) => e && (e.status === 'running' || e.status === 'done')).slice(-15);
  let seen = []; try { seen = JSON.parse(LS('sbLLDone') || '[]'); } catch (x) { } if (!Array.isArray(seen)) seen = [];
  for (const [eid, e] of evs) { const sk = me.uid.slice(0, 6) + eid; if (seen.includes(sk) || !(await myIn(eid, e))) continue; const X = MYIN[eid] || {}, fin = e.status === 'done';   /* a finished event is looked at once, a running one every 30 s */
    if (X.llAt && (X.noCp || Date.now() - X.llAt < 30e3) && !(fin && X.llSt !== 'done')) continue; X.llAt = Date.now(); X.llSt = e.status;
    const st = (await get(ref(db, 'eventData/' + eid + '/state'))).val() || {}, cp = st.cp; if (st.status && !cp) X.noCp = true; if (fin) { seen.push(sk); LS('sbLLDone', JSON.stringify(seen.slice(-40))); }
    if (!cp || st.mac) continue;
    const ms = (Array.isArray(cp.m) ? cp.m : Object.values(cp.m || {})).filter(m => m && m.w != null && m.tb === 'hitoff' && !m.ff && (own(m.A) === me.uid || own(m.B) === me.uid));
    for (const m of ms) { const mySlot = own(m.A) === me.uid ? m.A : m.B, k = 'sbLostLong_' + eid + '_' + m.id; if (LS(k)) continue;
      const last = (m.tbs || [])[m.tbs.length - 1]; if (!last || last[0] !== last[1] || (m.w === 0 ? m.A : m.B) === mySlot) { LS(k, '1'); continue; }
      const d = { players: (await get(ref(db, 'eventData/' + eid + '/players'))).val() || {}, scores: (await get(ref(db, 'eventData/' + eid + '/scores'))).val() || {} };
      const txt = lostLongTxt(d, st, m, mySlot); LS(k, '1'); if (!txt) continue; window.__lbLostLongSaid = txt; if (!SIM || Q.get('lltest')) lbBrodieSay(txt); X.llAt = 0; X.llSt = ''; LS('sbLLDone', JSON.stringify(seen.filter(z => z !== sk).slice(-40))); return; }   /* a second one in the same event comes next time */ } } catch (e) { } }
setInterval(lostLongCheck, 6000);

/* DW 2026-12-16: "Check my computer" runs a real test: it opens Hit Now (a practice hitter), waits for the pitches to start,
   runs the game's own 6-second smoothness check, closes the game and shows the result here, with Light graphics to tick.
   Phones keep the quick check (a phone turn takes the whole tab). */
let pcT = null;
function pcShow(html) { let p = $('pcRes'); if (!p) { p = document.createElement('div'); p.id = 'pcRes'; p.style.cssText = 'position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:2147483002;background:rgba(10,16,26,.98);color:#eef3f8;border:2px solid #4fc3f7;border-radius:12px;padding:14px 18px;width:min(500px,92vw);font:500 14px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6)'; document.body.appendChild(p); }
  p.innerHTML = '<h3 style="margin:0 0 6px;font:800 22px Barlow Condensed,system-ui,sans-serif;letter-spacing:.04em">CHECK MY COMPUTER/DEVICE</h3>' + html + '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="pcBtn" id="pcResX">Close</button></div>';
  $('pcResX').onclick = () => p.remove(); return p; }
window.__pcRunReal = () => {
  if (window.__lbMob) return window.__pcCheck && window.__pcCheck();
  if (playing || hrPrac || cur) { pcShow('<div>Finish or leave what you are doing first (an event or Hit Now), then check again from the lobby.</div>'); return; }
  $('hrPrac').onclick(); $('prType').value = 'prac'; $('prType').onchange(); $('prGo').onclick();
  pcT = { t0: Date.now(), ran: 0 }; const tag = document.createElement('div'); tag.id = 'pcTag'; tag.textContent = 'Checking your computer: the game is loading. Leave it on screen and don\'t touch anything.';
  tag.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:2147483001;background:rgba(12,22,36,.95);color:#cfe3f5;border:1px solid #4fc3f7;border-radius:8px;padding:6px 12px;font:600 13px system-ui,sans-serif;pointer-events:none';
  document.body.appendChild(tag); };
function pcEnd(html) { const t = $('pcTag'); if (t) t.remove(); pcT = null; document.querySelectorAll('.pcLiteBox').forEach(b => b.checked = LS('sbLite') === '1');   /* the game may have switched itself to Light graphics */ try { if (hrPrac) $('closeGame').onclick(); } catch (e) { } pcShow(html);
  const go = $('pcLiteGo'); if (go) go.onclick = () => { LS('sbLite', '1'); document.querySelectorAll('.pcLiteBox').forEach(b => b.checked = true); pcShow('<div><b style="color:#9fe39f">Light graphics is on.</b> The game uses it from your next turn. You can check again any time.</div>'); }; }
setInterval(() => { if (!pcT) return; try {
  if (!hrPrac) { const t = $('pcTag'); if (t) t.remove(); pcT = null; return; }   /* he closed the game himself */
  if (Date.now() - pcT.t0 > 120000) return pcEnd('<div>The game took too long to start, so nothing was measured. That alone points to a slow computer or connection: tick <b>Light graphics</b>, close other tabs, and try again.</div><button type="button" class="pcBtn" id="pcLiteGo" style="margin-top:8px">Turn on Light graphics</button>');
  const w = $('game').contentWindow; if (!w || !w.__smoothCheck) return;
  const D = w.__DB, p0 = D && D.st && D.st.list && D.st.list[0];
  if (!pcT.ran) { if (!p0 || (p0.sw | 0) < 1 || w.__paused) return; if (!pcT.go) pcT.go = Date.now(); if (Date.now() - pcT.go < 2500) return;
    pcT.ran = Date.now(); const t = $('pcTag'); if (t) t.textContent = 'Checking your computer: measuring for 6 seconds...'; w.__smoothCheck(); return; }
  if (Date.now() - pcT.ran < 7800) return;
  const pop = w.document.getElementById('smPop'), v = pop && pop.querySelector('.v'), vt = v ? v.textContent.trim() : '';
  const line = pop ? ((pop.querySelector('.v') || {}).nextElementSibling || {}).textContent || '' : '';
  const lite = LS('sbLite') === '1', good = vt === 'Smooth', col = good ? '#9fe39f' : vt === 'OK' ? '#ffd54a' : '#ff6b6b';
  let soft = false; try { soft = /graphics card/i.test(pop.textContent) && /not using the graphics card/i.test(pop.textContent); } catch (e) { }
  pcEnd(vt ? '<div style="font:800 28px Barlow Condensed,system-ui,sans-serif;color:' + col + '">' + esc(vt) + '</div><div>' + esc(line) + '</div><ul style="margin:6px 0 0 18px;padding:0">'
      + (soft ? '<li><b style="color:#ff8a80">Your browser is not using the graphics card.</b> Turn on graphics acceleration (Chrome: chrome://settings/system, Edge: edge://settings/system), then restart the browser. This is the biggest fix.</li>' : '')
      + (good ? '<li>Your computer runs the game smoothly' + (lite ? ' with Light graphics on.' : '.') + '</li>' : (lite ? '<li>Light graphics is already on.</li>' : '<li>Turn on <b>Light graphics</b> for smoother pitches.</li>') + '<li>Close other tabs and programs, and plug a laptop in (battery saver slows the graphics). Microsoft Edge often runs it smoother.</li>')
      + '</ul>' + (!good && !lite ? '<button type="button" class="pcBtn" id="pcLiteGo" style="margin-top:8px">Turn on Light graphics</button>' : '')
    : '<div>The check could not finish (the game was paused or in the background). Keep the game on screen and try again.</div>');
  try { const x = w.document.getElementById('smPop'); if (x) x.remove(); } catch (e) { } } catch (e) { console.error('pcTest', e); } }, 500);

/* DW 2026-12-16: "as they scroll the fields to pick show a thumbnail that can pop out of each field": a strip of field pictures under each
   field menu (Create event, Hit Now). Click a picture = pick that field; the ⤢ corner (or a double-click) opens it big. Pictures: lobby/fields/<id>.webp */
const FIELD_PICS = new Set(['ber', 'ber2', 'cin', 'cin2', 'tgtk', 'lv', 'lv2', 'fod', 'jack', 'mai', 'met', 'ana', 'arl', 'aubReal', 'cle', 'cleReal', 'colt', 'coltReal', 'cs3', 'dea', 'dea2Real', 'deaReal', 'fen', 'fen65Real', 'gvl', 'grif', 'hou', 'houReal', 'melDay', 'night', 'tig', 'tig2', 'osc', 'pap', 'pif', 'pif2', 'polo', 'ssp', 'ssp2Real', 'sspReal', 'swe', 'swe2', 'tok', 'tor', 'wvc', 'wvcReal', 'wds']);
const FPV = { cleReal: 2, pap: 4, jack: 3, ana: 2, arl: 2, cle: 2, wvc: 2, hou: 2, houReal: 2, tgtk: 2, lv2: 2, cin: 2, cin2: 2, deaReal: 2, dea2Real: 2, ssp: 2, sspReal: 2, ssp2Real: 2, wvcReal: 2, pif: 2 };   /* fieldpics 2026-12-18: re-shot pictures get a new number */
const fPic = v => 'fields/' + v + '.webp?v=' + (FPV[v] || 1);
function fieldBig(v, name) { let m = $('fBig'); if (!m) { m = document.createElement('div'); m.id = 'fBig'; m.onclick = () => m.classList.remove('on'); document.body.appendChild(m); }
  m.innerHTML = '<div class="fbIn"><img src="' + fPic(v) + '" alt=""><div class="fbN">' + esc(fName(name) || v) + '</div><div class="fhD">' + esc(fDims(name)) + '</div><div class="muted" style="font-size:13px">Click anywhere to close</div></div>'; m.classList.add('on'); }
/* DW 2026-12-17: hover a field picture = big pop-out with the dimensions at the bottom; labels keep (Real)/(Transformed)/(day) so twins differ */
const fName = t => String(t || '').replace(/\s*\((LF-[^)]*)\)\s*$/, '').replace(/\s*\(not ready\)\s*$/, '').trim();
const fDims = t => { const m = /\((LF-[^)]*)\)/.exec(String(t || '')); return m ? m[1].split(/,\s*/).map(x => x.replace('-', ' ')).join(' · ') + ' ft' : ''; };
let fHovT = 0;
function fieldHover(d, v, t, wait, over) { clearTimeout(fHovT); fHovT = setTimeout(() => { let m = $('fHov'); if (!m) { m = document.createElement('div'); m.id = 'fHov'; document.body.appendChild(m); }
  m.innerHTML = '<img src="' + fPic(v) + '" alt=""><div class="fhN">' + esc(fName(t)) + '</div><div class="fhD">' + esc(fDims(t)) + '</div>';
  const r = d.getBoundingClientRect(), W = Math.min(720, innerWidth - 24), H = W * 9 / 16 + 64; m.style.width = W + 'px';
  let T = over ? Math.min(innerHeight - H - 8, r.top + r.height / 2 - H / 2) : r.top - H - 10; if (T < 8 && !over) T = Math.min(innerHeight - H - 8, r.bottom + 10); let L = r.left + r.width / 2 - W / 2; L = Math.max(12, Math.min(innerWidth - W - 12, L));
  m.style.left = L + 'px'; m.style.top = Math.max(8, T) + 'px'; m.style.display = 'block'; }, wait || 250); }
function fieldHoverOff() { clearTimeout(fHovT); const m = $('fHov'); if (m) m.style.display = 'none'; }
document.addEventListener('mousedown', fieldHoverOff, true);
document.addEventListener('mouseover', e => { const f = e.target.closest && e.target.closest('.fLink'); if (f) { fieldHover(f, f.dataset.fv, f.dataset.ft); f.addEventListener('mouseleave', fieldHoverOff, { once: true }); } });
/* DW 12-27: "The fields don't pop out bigger if I hover over them for a second": the full screen picker (12-20) never got the hover the old strip had.
   Real mouse only; the big picture opens over the small one and lets clicks through. */
function fieldPop(d, v, t) { if (!FIELD_PICS.has(v) || window.__lbMob || !matchMedia('(hover: hover) and (pointer: fine)').matches) return; d.onmouseenter = () => fieldHover(d, v, t, 1000, true); d.onmouseleave = fieldHoverOff; }
/* DW 12-20: "in the field picker at least on a computer make that popout with a screen full of fields to pick from. Put all the baseball fields in one section and softball fields in the other. Sandy springs, deaconess, and softball world are the softball fields." */
const SOFTF = v => /^(ssp|dea|swe|lv|cin|pif)/.test(v), IN16 = v => /^pap/.test(v);   /* lv 12-21: Las Vegas is a softball field; Woodside is a baseball field with every ball (DW 2026-12-31) */
function fieldGrid(selId) { const sel = $(selId); if (!sel) return; let m = $('fGrid');
  if (!m) { m = document.createElement('div'); m.id = 'fGrid'; document.body.appendChild(m); m.addEventListener('scroll', () => { fieldHoverOff(); const d = m.querySelector('.fgC:hover'); if (d && d.onmouseenter) d.onmouseenter(); });   /* scrolled: start the second again for the field now under the mouse */
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fieldHoverOff(); if (e.key === 'Escape' && m.classList.contains('on')) m.classList.remove('on'); }); }
  const opts = [...sel.options].filter(o => !o.disabled), card = o => '<div class="fgC' + (o.value === sel.value ? ' on' : '') + '" data-v="' + esc(o.value) + '">' + (FIELD_PICS.has(o.value) ? '<img loading="lazy" src="' + fPic(o.value) + '" alt="">' : '<div class="fgNo"></div>') + '<b>' + esc(fName(o.textContent)) + '</b><i>' + esc(fDims(o.textContent)) + '</i></div>';
  const base = opts.filter(o => !SOFTF(o.value) && !IN16(o.value)), in16 = opts.filter(o => IN16(o.value)), soft = opts.filter(o => SOFTF(o.value));
  m.innerHTML = '<div class="fgTop"><h2>🏟 Pick a field</h2><span class="muted">Click a field to pick it</span><button id="fGridX">✕ Close</button></div>'
    + '<h3>⚾ Baseball fields (' + base.length + ')</h3><div class="fgL">' + base.map(card).join('') + '</div>'
    + '<h3>🥎 Softball fields (' + soft.length + ')</h3><div class="fgL">' + soft.map(card).join('') + '</div>'
    + (in16.length ? '<h3>🏟 16 inch fields (' + in16.length + ')</h3><div class="fgL">' + in16.map(card).join('') + '</div>' : '');   /* DW 12-27: below the softball fields */
  $('fGridX').onclick = () => m.classList.remove('on');
  m.querySelectorAll('.fgC').forEach(d => d.onclick = () => { sel.value = d.dataset.v; sel.dispatchEvent(new Event('change', { bubbles: true })); m.classList.remove('on'); });
  m.querySelectorAll('.fgC').forEach(d => { const o = opts.find(x => x.value === d.dataset.v); fieldPop(d, d.dataset.v, o && o.textContent); });
  m.classList.add('on'); m.scrollTop = 0; }
function fieldGridHook(selId) { const sel = $(selId); if (!sel || sel.__fg) return; sel.__fg = 1;
  
  /* on a computer, clicking the Field box opens the full screen picker instead of the long list (keyboard arrows still work) */
  sel.addEventListener('mousedown', e => { if (matchMedia('(hover: hover) and (pointer: fine)').matches && !window.__lbMob) { e.preventDefault(); sel.focus(); fieldGrid(selId); } }); }
function fieldStrip(selId) { const sel = $(selId); if (!sel) return; let st = $(selId + 'Pics');
  try { fieldGridHook(selId); } catch (e) { }
  if (!st) { st = document.createElement('div'); st.id = selId + 'Pics'; st.className = 'fStrip'; (sel.closest('.row') || sel.closest('div') || sel.parentElement).after(st);
    sel.addEventListener('change', () => mark(true)); sel.addEventListener('input', () => mark(true)); sel.addEventListener('keyup', () => mark(true)); }
  /* DW 12-20 "I thought we put the field selection popout in?": no sideways strip any more. One picture of the picked field + a big button; both open the full screen picker */
  { const cur0 = () => [...sel.options].find(o => o.value === sel.value);
    const paint = () => { const o = cur0(); st.className = 'fSelBox'; st.innerHTML = (o && FIELD_PICS.has(o.value) ? '<img src="' + fPic(o.value) + '" alt="">' : '') + '<div><b>' + esc(fName(o ? o.textContent : '')) + '</b><div class="muted" style="font-size:12px">' + esc(fDims(o ? o.textContent : '')) + '</div><button type="button" class="go fSelGo">🏟 Pick a field</button></div>'; st.onclick = () => fieldGrid(selId); };
    if (!sel.__fsel) { sel.__fsel = 1; sel.addEventListener('change', paint); } paint(); return; }
  const opts = [...sel.options].filter(o => !o.disabled && FIELD_PICS.has(o.value));
  st.innerHTML = opts.map(o => '<div class="fPic" data-v="' + esc(o.value) + '" title="' + esc(o.textContent) + ' (click to pick)"><img loading="lazy" src="' + fPic(o.value) + '" alt=""><span>' + esc(fName(o.textContent)) + '</span><b class="fz" title="Open it big">⤢</b></div>').join('');
  st.querySelectorAll('.fPic').forEach(d => { const o = opts.find(x => x.value === d.dataset.v);
    d.onclick = e => { if (e.target.classList.contains('fz')) { fieldBig(d.dataset.v, o && o.textContent); return; } sel.value = d.dataset.v; sel.dispatchEvent(new Event('change', { bubbles: true })); mark(false); };
    d.ondblclick = () => fieldBig(d.dataset.v, o && o.textContent); d.removeAttribute('title');
    if (matchMedia('(hover: hover)').matches) { d.onmouseenter = () => fieldHover(d, d.dataset.v, o && o.textContent); d.onmouseleave = fieldHoverOff; } });
  function mark(scroll) { st.querySelectorAll('.fPic').forEach(d => { const on = d.dataset.v === sel.value; d.classList.toggle('on', on); if (on && scroll) d.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }); }
  mark(true); }

/* DW 2026-12-16: "I dont want this white bubble ever": no browser autofill lists on any lobby text box (chat, names), also ones made later */
(function () { const off = r => { try { r.querySelectorAll('input:not([autocomplete]):not([type=checkbox]):not([type=radio]):not([type=range]),textarea:not([autocomplete])').forEach(i => i.setAttribute('autocomplete', 'off')); } catch (e) { } };
  off(document); let t = 0; new MutationObserver(() => { if (!t) t = setTimeout(() => { t = 0; off(document); }, 300); }).observe(document.body, { childList: true, subtree: true }); })();

/* DW 2026-12-17: "when someone clicks their name it should show scrolling history with gain loss of rating and position in event" */
const ORD = p => p + (p % 100 >= 11 && p % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][p % 10] || 'th');
async function histOpen(u, n, many) {
  let m = $('mHist'); if (!m) { m = document.createElement('div'); m.id = 'mHist'; m.className = 'modal'; m.innerHTML = '<div class="card" style="width:min(760px,100%)"><div style="display:flex;align-items:center;gap:10px"><h2 id="mHistT" style="flex:1;margin:0"></h2><button id="mHistX" title="Close">✕ Close</button></div><div id="mHistF" style="margin:8px 0 0"></div><div id="mHistTop" class="muted" style="margin:6px 0 8px"></div><div id="mHistB" style="max-height:62vh;overflow:auto"></div></div>'; document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) show('mHist', false); }); $('mHistX').onclick = () => show('mHist', false); }
  if ($('mEvR')) show('mEvR', false);   /* a name clicked in an event's results: his history comes to the front */
  show('mHist', true); $('mHistT').innerHTML = '📜 ' + bdg(u) + esc(n || 'Player') + ' · event history'; $('mHistF').innerHTML = frBtn(u, n); frPaint(); $('mHistTop').textContent = ''; $('mHistB').innerHTML = '<div class="muted">Loading…</div>'; const tok = histOpen.tok = {};
  try {
    const [, us] = [null, await get(ref(db, 'users/' + u + '/elo')).catch(() => null)];
    if (histOpen.tok !== tok) return;
    const el = (us && us.val()) || {}, rt = k => el[k] && el[k].r != null ? Math.round(el[k].r) : 1500, gm = k => (el[k] && el[k].n) | 0;
    $('mHistTop').innerHTML = 'Rating now: <b>' + rt('off') + '</b> official (' + gm('off') + ' event' + (gm('off') === 1 ? '' : 's') + ') · <b>' + rt('derby') + '</b> unofficial (' + gm('derby') + ' event' + (gm('derby') === 1 ? '' : 's') + ')' + (pureEvOK() && gm('pure') ? ' · <b style="color:' + PG + '">' + rt('pure') + '</b> Perfect Swing (' + gm('pure') + ' event' + (gm('pure') === 1 ? '' : 's') + ')' : '');
    /* leadlight 2026-12-26: only his own events are read (every event in his ratings' lists), the newest 25 first */
    const RS = {}, made = id => id[0] === 'H' ? Date.UTC(+id.slice(1, 5), id.slice(5, 7) - 1, +id.slice(7, 9), +id.slice(9, 11) + 5) : evMade(id), ids = [...new Set(Object.values(el).flatMap(k => Object.keys((k && k.seen) || {})))].sort((a, b) => made(b) - made(a)), want = ids.slice(0, many || 25);
    { const got = await Promise.all(want.map(k => get(ref(db, 'results/' + k)).then(x => x.val()).catch(() => null))); want.forEach((k, j) => { if (got[j]) RS[k] = got[j]; }); }
    if (histOpen.tok !== tok) return;
    const evs = []; Object.entries(RS).forEach(([key, v0]) => { const v = v0 || {}, r = (v.rows || {})[u]; if (r) evs.push({ eid: key, at: v.at || 0, name: v.name || '', off: !!v.official, pure: !!v.pure || !!((el.pure || {}).seen || {})[key], N: v.N | 0, p: r.p, hr: r.hr | 0, hd: r.hd | 0 }); });
    evs.sort((a, b) => b.at - a.at);
    if (!evs.length) { $('mHistB').innerHTML = '<div class="muted">No finished events yet (events with 2 or more players).</div>'; return; }
    const ers = await Promise.all(evs.map(e => get(ref(db, 'eventData/' + e.eid + '/elo/rows')).then(x => x.val()).catch(() => null)));
    const ds = ers.map(r => r && r[u] && r[u].d != null ? r[u].d : null), sv = ers.map(r => { const b = r ? Object.values(r).map(x => +(x || {}).b).filter(x => x > 0) : []; return b.length ? Math.round(b.reduce((a, c) => a + c, 0) / b.length) : null; });   /* DW 12-19: SOS per event */
    if (histOpen.tok !== tok) return;
    const wins = evs.filter(e => e.p === 1 && e.N >= 4).length, hrs = evs.reduce((a, e) => a + e.hr, 0);
    $('mHistTop').innerHTML += '<br>' + (want.length < ids.length ? 'Latest ' : '') + evs.length + ' event' + (evs.length === 1 ? '' : 's') + ' · ' + wins + ' win' + (wins === 1 ? '' : 's') + ' (events with 4+ players) · ' + hrs + ' home runs';
    $('mHistB').innerHTML = '<table style="width:100%"><thead><tr><th>Date</th><th>Event</th><th class="n" title="Finishing place">Place</th><th class="n" title="Home runs">HR</th><th class="n" title="Average home run distance">Avg ft</th><th class="n" title="Strength of Field: the average rating of the hitters in that event, before it started">SOF</th><th class="n" title="Rating gained or lost in this event">Rating</th></tr></thead><tbody>' +
      evs.map((e, i) => { const d = ds[i], dd = d == null ? '<span class="muted" title="Not shown (password event or not rated)">–</span>' : '<b style="color:' + (d > 0 ? '#5fd38a' : d < 0 ? '#ff6b6b' : '#ccc') + '">' + (d > 0 ? '+' : '') + Math.round(d) + '</b>';
        return '<tr class="hRow" tabindex="0" data-i="' + i + '" title="See the results of this event"' + (e.p === 1 ? ' style="background:rgba(255,209,58,.1)"' : '') + '><td style="white-space:nowrap">' + esc(ET(e.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })) + ' ' + esc(ET(e.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })) + '</td><td>' + (e.off ? '🏆 ' : e.pure ? '<span title="Perfect Swing event: it counts for the Perfect Swing rating">⚡ </span>' : '') + '<span class="hNm"' + (e.pure ? ' style="color:' + PG + '"' : '') + '>' + esc(e.name || 'Event') + '</span></td><td class="n">' + (e.p && e.p < 999 ? (e.p === 1 ? '🥇 ' : '') + ORD(e.p) + ' of ' + e.N : '–') + '</td><td class="n">' + e.hr + '</td><td class="n">' + (e.hr ? Math.round(e.hd / e.hr) : '–') + '</td><td class="n">' + (sv[i] ? sv[i] : '–') + '</td><td class="n">' + dd + '</td></tr>'; }).join('') + '</tbody></table>' + (want.length < ids.length ? '<button id="hMore" style="margin:10px 0">Show older events (' + (ids.length - want.length) + ')</button>' : '');
    if ($('hMore')) $('hMore').onclick = () => histOpen(u, n, want.length + 50);
    if (!$('hRowCss')) { const c = document.createElement('style'); c.id = 'hRowCss'; c.textContent = '.hRow{cursor:pointer}.hRow .hNm{color:#6cb6ff}.hRow:hover td,.hRow:focus-visible td{background:rgba(108,182,255,.14)}.hRow:hover .hNm{text-decoration:underline}'; document.head.appendChild(c); }
    $('mHistTop').innerHTML += '<br>Pick an event to see its results.';
    $('mHistB').querySelectorAll('.hRow').forEach(t => { const e = evs[+t.dataset.i], go = () => evResOpen(e.eid, RS[e.eid]); t.onclick = go; t.onkeydown = k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); go(); } }; });
  } catch (er) { if (histOpen.tok === tok) $('mHistB').innerHTML = '<div class="muted">Could not load the history: ' + esc(er.message || String(er)) + '</div>'; }
}
/* histres 2026-12-26 (DW: "make these clickable to see the results of each tournament"): final standings plus the bracket or every round, in a pop-up. It only reads:
   nobody joins the event or leaves the one he is in. The details (eventData) are erased after 30 days (oldClean) and a password event's are for its players only;
   then the standings kept in results/<eid> are shown. */
async function evResOpen(eid, res) {
  let m = $('mEvR'); if (!m) { m = document.createElement('div'); m.id = 'mEvR'; m.className = 'modal hide'; m.innerHTML = '<div class="card" style="width:min(1100px,100%)"><div style="display:flex;align-items:center;gap:10px"><h2 id="mEvRT" style="flex:1;margin:0"></h2><button id="mEvRX" title="Close">✕ Close</button></div><div id="mEvRTop" class="muted" style="margin:6px 0 10px"></div><div id="mEvRB" style="overflow-x:auto"></div></div>'; document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) show('mEvR', false); }); $('mEvRX').onclick = () => show('mEvR', false); }
  res = res || {}; const rows = res.rows || {}, at = ET(res.at || 0), tok = evResOpen.tok = {};
  $('mEvRT').textContent = (res.official ? '🏆 ' : '') + (res.name || 'Event') + ' · results';
  $('mEvRTop').textContent = [at.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), pkNow(res.pk), (res.N | 0) + ' players'].filter(Boolean).join(' · ');
  $('mEvRB').innerHTML = '<div class="muted">Loading…</div>'; show('mEvR'); m.querySelector('.card').scrollTop = 0;
  const C = evResOpen.c = evResOpen.c || {}; let x = C[eid], no = '';
  if (!x) try { const K = ['config', 'state', 'players', 'assign', 'scores', 'elo'], v = await Promise.all(K.map(k => get(ref(db, 'eventData/' + eid + '/' + k)).then(s => s.val())));   /* not the chat */
    if (v[1] && v[2]) { const data = {}; K.forEach((k, i) => { if (v[i] != null) data[k] = v[i]; }); x = C[eid] = { eid, ev: { name: res.name, official: !!res.official, status: 'done', created: res.at || 0 }, data: expand(data) }; } else no = 'The bracket and the round scores are kept for 30 days. After that only the final standings stay.';
  } catch (e) { no = /permission/i.test((e && (e.code || e.message)) || '') ? 'This event had a password, so only its players can see the bracket and the round scores.' : 'The bracket and the round scores could not be loaded. Close this and try again.'; }
  if (evResOpen.tok !== tok) return;
  let h = ''; if (x) { const was = cur; cur = x;   /* the drawing code reads the open event from cur: this one takes its place only while the text is made (nothing waits in between) */
    try { const d = x.data, st = d.state, cfg = d.config || {}, P = d.players || {}, A = d.assign || {}, so = standHtml(d, st, P, A);
      if (so) h = (st.champ ? '<div class="champ">🏆 ' + esc(dnC(st.champ)) + '</div>' : '') + (st.tieBy && !st.cp ? '<div style="text-align:center;color:#ffd23f;font-weight:700;margin-bottom:8px">' + esc(tieTxt(st.tieBy)) + '</div>' : '') + so + (isBr(cfg.fmt) || st.fmt === 'compass' ? compassHtml(d, st, P, A, cfg) : roundsHtml(d, st, P, A, cfg));
    } catch (e) { console.warn('histres', e); h = ''; } finally { cur = was; } }
  if (!h) { const us = Object.keys(rows).sort((a, b) => rows[a].p - rows[b].p || (rows[b].hr | 0) - (rows[a].hr | 0)), cnt = {}; us.forEach(u => cnt[rows[u].p] = (cnt[rows[u].p] || 0) + 1);
    h = '<h3 class="cond" style="font-size:21px;margin:0 0 6px">Final standings (' + us.length + ' players)</h3><table><thead><tr><th>Place</th><th>Player</th><th class="n" title="Home runs">HR</th><th class="n" title="Average home run distance">Avg ft</th><th class="n" title="Longest home run">Longest</th></tr></thead><tbody>' +
      us.map(u => { const r = rows[u]; return '<tr' + (u === me.uid ? ' class="me"' : '') + (r.p === 1 ? ' style="color:var(--gold);font-weight:700"' : '') + '><td>' + (r.p && r.p < 999 ? (cnt[r.p] > 1 ? 'T-' : '') + ORD(r.p) : '–') + '</td><td><span class="cu" data-u="' + esc(u) + '" data-n="' + esc(r.n || '') + '">' + bdg(u) + esc(r.n || '?') + '</span></td><td class="n">' + (r.hr | 0) + '</td><td class="n">' + (r.hr && r.hd ? Math.round(r.hd / r.hr) : '–') + '</td><td class="n">' + (r.lg ? r.lg + ' ft' : '–') + '</td></tr>'; }).join('') + '</tbody></table>' + (no ? '<div class="muted" style="margin-top:10px">' + esc(no) + '</div>' : ''); }
  $('mEvRB').innerHTML = h; requestAnimationFrame(bkLines);
}
try { const mn = $('meName'); if (mn) { mn.style.cursor = 'pointer'; mn.title = 'Your event history'; mn.addEventListener('click', () => { if (me && me.uid && !playing) histOpen(me.uid, me.name); }); } } catch (e) { }

/* DW 2026-12-17: "since it's a huge update have a flashing update button for everyone". lobby/version.json holds the newest lobby number;
   an older open lobby shows a pulsing button (top of the lobby, never while hitting). The what's-new box shows once after the update. */
const LOBBY_VER = 804, NOTE_ID = 'today-2026-12-23', NOTE_AT = Date.UTC(2026, 11, 23, 17, 10);   /* DW 12-18 OK'd showing the Dec 17-18 What's new once more */
/* DW 12-17: the button kept coming back. Show it only when the server really serves a newer page (index.html's lobby.js?v=), and reload with a fresh address so the browser can't hand back its old copy.
   If a reload still lands on the old page (server cache behind), wait 10 minutes before offering that same version again. */
async function servedVer() { try { const t = await (await fetch('index.html?t=' + Date.now(), { cache: 'no-store' })).text(); const m = t.match(/lobby\.js\?v=(\d+)/); return m ? +m[1] : 0; } catch (e) { return 0; } }
async function updCheck() { try { const v = await servedVer(); if (!(v > LOBBY_VER)) return;
  const tried = +(LS('sbUpdTry') || 0), at = +(LS('sbUpdAt') || 0); if (tried >= v && Date.now() - at < 600000) return;
  let b = $('updBtn'); if (!b) { b = document.createElement('button'); b.id = 'updBtn'; b.className = 'go pulseGo'; b.textContent = '🔄 New update! Click to get it'; b.title = 'A new version of the game and lobby is out. Click to reload.'; b.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top, 0px) + 8px);left:0;right:0;margin:0 auto;width:max-content;max-width:calc(100vw - 24px);z-index:95;font-size:17px;padding:8px 18px';   /* 12-24 (DW): on an upright iPhone it was behind the clock and half off the right side. No transform here: the pulse animation replaces it */
    b.onclick = () => { LS('sbNoteShow', '1'); LS('sbUpdTry', String(v)); LS('sbUpdAt', String(Date.now())); const u = new URL(location.href); u.searchParams.set('u', String(v)); location.replace(u.toString()); }; document.body.appendChild(b); }
  b.style.display = updShow() ? '' : 'none'; } catch (e) { } }
/* DW 12-20 + 12-27: the update button shows only on the main lobby page: never on an event page, a loading screen, the watch box, or anywhere in the game (a turn, Hit Now, the Daily Challenge) */
const updShow = () => !playing && !cur && !hrPrac && !$('vLobby').classList.contains('hide') && $('play').classList.contains('hide') && $('mWatch').classList.contains('hide');
function updVis() { const b = $('updBtn'); if (!b) return; const d = updShow() ? '' : 'none'; if (b.style.display !== d) b.style.display = d; }   /* show() calls it too, so it goes away the moment the screen changes */
setInterval(updVis, 1000);
setInterval(updCheck, 60000);
/* DW 12-17: shown ONCE per person, ever (any version counts): local flag + users/<uid>/timing/wnSeen on the account. The What's new link opens it any time. */
async function whatsNew(force) { if (playing) return;
  if (!force) { if (LS('sbSeenNote') === NOTE_ID) return; try { if (me && me.uid && (Number((await get(ref(db, 'users/' + me.uid + '/timing/wnSeen'))).val()) || 0) >= NOTE_AT) { LS('sbSeenNote', NOTE_ID); return; } } catch (e) { } if (playing) return; }
  LS('sbSeenNote', NOTE_ID); try { if (me && me.uid) set(ref(db, 'users/' + me.uid + '/timing/wnSeen'), Date.now()).catch(() => { }); } catch (e) { }
  let m = $('mNew'); if (!m) { m = document.createElement('div'); m.id = 'mNew'; m.className = 'modal'; m.innerHTML = '<div class="card" style="width:min(720px,100%);padding-top:0">' +
    '<div id="mNewTop" style="position:sticky;top:0;margin:0 0 6px;padding:10px 0;background:var(--panel);display:flex;align-items:center;gap:10px;z-index:2;border-bottom:1px solid var(--line)"><h2 style="margin:0;flex:1">🆕 New today (Dec 31)</h2><button class="go" id="mNewXTop" title="Close">✕ Close</button></div>' +   /* DW 12-20: a close button at the top (stays put while scrolling) */
    '<div><b>New field:</b> <b>Old Tiger Stadium</b> in Detroit (340-365-440-370-325) in real 3D, day and night, with two full decks. The upper deck in right field hangs over the grass like the real one, so a high fly ball can land in it. Balls off the flag pole and the deck poles clang, and some bounce away wildly. Hover a picture to see it big.</div>' +
    '<div class="wnF">' + [["tig", "Old Tiger Stadium Day (LF-340, LC-365, CF-440, RC-370, RF-325)"], ["tig2", "Old Tiger Stadium Night (LF-340, LC-365, CF-440, RC-370, RF-325)"]].map(([v, t]) => '<div class="fLink" data-fv="' + v + '" data-ft="' + esc(t) + '"><img src="' + fPic(v) + '" alt=""><div>' + esc(fName(t)) + '</div><div class="muted">' + esc(fDims(t)) + '</div></div>').join('') + '</div>' +
    '<ul style="margin:6px 0 0 18px;padding:0">' +
    '<li><b>1 new hitter</b> with his own real swing:<br><b>CutThroat:</b> Nick Thompson.</li>' +
    '<li><b>New swings for 13 hitters:</b> <br><b>Resmondo:</b> Heath Barnes, Cory Briggs, Daniel Cayton, Steele Lewis, Bubba Mack, Jason Matusik, Bradley Reckart, Everett Williams and Jeremy Yates.<br><b>Shore OL:</b> Carlos Abrigo, Joseph Capparelli, Chad Erickson and Marc Wik.</li>' +
    '<li><b>More realistic hitters:</b> 18 hitters on the men\'s Major teams have more real looking uniforms and skin, and 30 of them stand in a better spot in the batter\'s box. Phil Matte and Tyler Marshburn have bats of the right length, and Kyle Pearson 23 is a little bigger.</li>' +
    '<li><b>Your swing shows right away:</b> your ms, exit velocity and launch angle show the moment the bat meets the ball. Your home runs and points go up as the ball lands.</li>' +
    '<li><b>Boxes button on phones and iPads:</b> turn each box on the hitting screen on or off, like the timing box, score, wind or My swings. If you turn the timing box off, Brodie tells you your timing and distance instead of his home run calls. The timing box is also smaller on phones held sideways.</li>' +
    '<li><b>Strike calls</b> now match how your swing is graded. A pitch called down the middle is always graded as down the middle.</li>' +
    '<li><b>Big fields ask you first:</b> before you join an event at a field with a fence of 400 feet or more, or at either Fenway with its high wall, the lobby tells you that a perfect ms won\'t always go out there and asks if you still want to enter. It asks once a day for each field.</li>' +
    '<li><b>How rating points work:</b> press the button with your scores next to your name, then <b>How rating points work</b>, to see how you win and lose points, with examples. On a computer you can also hover any rating and click the link. The winner of an event always gains at least 5 points.</li>' +
    '<li><b>Rating classes:</b> your Official, Unofficial and Perfect Swing ratings now show a softball class, from Rec- all the way up to Elite+. Everyone starts at 1,500, which is a B+.</li>' +
    '<li><b>Career wins:</b> press the button with your scores next to your name in the lobby. Your career wins are at the top, split into Official, Unofficial and Perfect Swing.</li>' +
    '<li><b>Event page:</b> only the <b>Hide</b> / <b>Show</b> button opens and closes a section now, so a click next to it no longer hides it by accident.</li>' +
    '<li><b>Playing inside Facebook or Instagram on your phone?</b> The lobby now shows you how to open the game in Safari or Chrome and put it on your home screen, where it plays better.</li>' +
    '<li><b>Loading screen:</b> it now fits phones held sideways.</li>' +
    '<li><b>Uncle Jimmy &amp; Cousin Donnie Softball Tournament:</b> see the flyer on the event page of any event at Papa Magoo\'s. Click it to see it big.</li>' +
    '<li><b>Happy New Year!</b> The lobby and event pages have a New Year\'s look through the end of Jan 1.</li>' +
    '</ul>' +
    '<h2 style="margin:16px 0 6px">New Dec 30</h2>' +
    '<div><b>New field and ball:</b> <b>Woodside</b> in Mauston, Wisconsin (320-365-380-365-320) in real 3D, all turf, with its own woods and sky. It starts with the new <b>USA</b> ball (52/300), and you can pick any other 12 inch ball too. Hover the picture to see it big.</div>' +
    '<div class="wnF">' + [["wds", "Woodside (LF-320, LC-365, CF-380, RC-365, RF-320)"]].map(([v, t]) => '<div class="fLink" data-fv="' + v + '" data-ft="' + esc(t) + '"><img src="' + fPic(v) + '" alt=""><div>' + esc(fName(t)) + '</div><div class="muted">' + esc(fDims(t)) + '</div></div>').join('') + '</div>' +
    '<ul style="margin:6px 0 0 18px;padding:0">' +
    '<li><b>Perfect Swing (Video Game Mode)</b> is open to everyone. It is a new second mode, and the regular derby is still here. Build your own hitter, then swing for the right spot: a right swing within 32 ms is a home run. Press <b>Perfect Swing Practice</b> in the lobby to try it. To play others, make an event and pick the green <b>Perfect Swing</b> under Kind of event. It has its own leaderboards.</li>' +
    '<li><b>2 new hitters</b> with their own real swings:<br><b>GTL:</b> Wilkyns Jimenez.<br><b>Creator Team</b> (practice events and Hit Now only): Shane Carder.</li>' +
    '<li><b>1 round, winner takes all:</b> a new choice under How many rounds. Everyone hits one round and the top score wins. A tie for first is a hit-off.</li>' +
    '<li><b>10 Outs:</b> no more time limit while you keep swinging.</li>' +
    '<li><b>Your last pitch counts:</b> if the pitch is thrown before time runs out, it counts, in every event type.</li>' +
    '<li><b>Start within 1 minute:</b> if you don\'t start hitting within a minute of your game being ready, you forfeit the round. A hit-off always starts by itself, so nobody forfeits one from the start box.</li>' +
    '<li><b>Drafts:</b> you get 25 seconds a pick instead of 15 when there are more than 20 hitters to choose from.</li>' +
    '<li><b>Hidden until the start:</b> an event with a start time can stay out of the events list until 5 minutes before it starts (thanks Joe Conlon - DNGRZ!). League events start out that way.</li>' +
    '<li><b>Deleting events:</b> once 4 players are in your event, you can no longer delete it.</li>' +
    '<li><b>Hourly derbies:</b> Transformed fields come up about a quarter as often, and Everett Williams and Josh Riley are now in the list of 20 hitters.</li>' +
    '<li><b>What is making it slow?</b> The game now tells you if it is your internet, your device or our server. The lobby warns you in red when your internet is too weak to play safely. iPhones and iPads in Low Power Mode are told to turn it off.</li>' +
    '<li><b>Loading:</b> the game loads quietly while you wait in an event, so your turn opens faster. If loading gets stuck, a button lets you tap to load again.</li>' +
    '<li><b>The bat meets the ball:</b> the ball no longer looks like it goes past the bat before it is hit. Your ms is judged the same as before.</li>' +
    '<li><b>Brodie</b> says scores and other numbers in a smoother voice, names each banner only once a round, and now and then reminds you that the space bar pauses the game on a computer.</li>' +
    '<li><b>Tokyo Dome:</b> the upper deck by both foul poles is now real 3D with fans, and your homers can land on the steps.</li>' +
    '<li><b>Papa Magoo\'s:</b> the batter\'s eye is farther behind the fence, the flag is gone, the 16 inch ball sounds louder off the bat, and low homers are now called "Off the back wall!"</li>' +
    '<li><b>How to play:</b> the How to Play video and cards now show the new swing.</li>' +
    '<li><b>Lobby:</b> on computers and iPads, Crowd, Sound &amp; view and Brodie are now under one <b>Sounds</b> button. On a computer, you can drag the tips box that shows while a game loads.</li>' +
    '<li><b>Hitters:</b> Drew Hall\'s bat now sits in both hands, Sarah Davis is her real height, and Tyler Marshburn and Steele Lewis stand a little farther back in the box and closer to the plate.</li>' +
    '<li><b>Phone and iPad fixes:</b> no more black field behind the pitcher, no more getting stuck signing in and losing your turn, hitters\' heads are no longer cut off on the field view, your score saves faster after your round, and tapping the Daily Challenge again no longer locks you out. The crack of the bat should also come back after a phone call or another app.</li>' +
    '<li><b>More fixes:</b> perfect pushes no longer go foul in Timed derbies, the picture no longer shakes when the window isn\'t full screen, joining right before the start always gets you a hitter, closing the game after your last pitch saves your turn, and brackets that get stuck move on by themselves.</li>' +
    '</ul>' +
    '<h2 style="margin:16px 0 6px">New Dec 29</h2>' +
    '<div><b>New field and ball:</b> <b>Papa Magoo\'s Go Pro Sports Dome</b> (250 feet all the way around) in real 3D, indoors with no wind. It plays only the new <b>16 inch ball</b>, and no other field has that ball. A big steel sign hangs over center field: hit it and you hear it. Hover the picture to see it big.</div>' +
    '<div class="wnF">' + [["pap", "Papa Magoo's Go Pro Sports Dome (LF-250, LC-250, CF-250, RC-250, RF-250)"]].map(([v, t]) => '<div class="fLink" data-fv="' + v + '" data-ft="' + esc(t) + '"><img src="' + fPic(v) + '" alt=""><div>' + esc(fName(t)) + '</div><div class="muted">' + esc(fDims(t)) + '</div></div>').join('') + '</div>' +
    '<ul style="margin:6px 0 0 18px;padding:0">' +
    '<li><b>18 new hitters,</b> all with their own real swings:<br><b>Fishers</b> (new team): El Fisher, Luke Jess, Nathan Jess, Michael Kelbaugh, Matt Miller, Zac Perkins and Raymond Stoltzfus.<br><b>GTL:</b> Joe Acevedo, Chris Benigno, Alix Garcia, Mike Philp, Ty Smith and Justin Waldher.<br><b>Dirty Vegas:</b> Salvador Rivas Jr.<br><b>Primetime:</b> Jaquez Williams.<br><b>Worshams:</b> Jason Magnum, who swings two different DeMarini bats.<br><b>16 Inch Players</b> (new group, practice events and Hit Now only): Uncle Jimmie and Donnie.</li>' +
    '<li><b>⭐ Friends:</b> see when your friends are online and what they are doing (thanks Dboothe22!). Click a player\'s name and press <b>Add friend</b>, or type a username in the Friends box. Your list is private, and you can have up to 50 friends.</li>' +
    '<li><b>See the Hitters:</b> the purple button in the lobby shows every hitter in the game, team by team. Click one for the player page. On a computer, hover a name to see the hitter at the plate.</li>' +
    '<li><b>Watch other hitters:</b> on a computer, once your own turn in the round is over, press <b>👁 Watch</b> in the score list to see someone else hit.</li>' +
    '<li><b>Follow the ball:</b> if your camera stays at home plate, the lobby asks you once if it should follow your hits. Your choice is kept now, and the <b>Ball flight</b> button is always at the top on phones and iPads.</li>' +
    '<li><b>Controller buttons:</b> if you play with a game controller, pick which button does what. In the game open <b>Menu</b>, then <b>Controller buttons</b>.</li>' +
    '<li><b>Swing keys on computers:</b> pick your own keys for 7, 8 and 9 with the <b>Swing keys</b> button at the top of the game.</li>' +
    '<li><b>Move 7 8 9</b> is now always on the screen on phones and iPads, not only when you pause.</li>' +
    '<li><b>Know before you play:</b> the event page tells you in red when it is so hot and humid that the ball won\'t carry, or when the hitters are uneven. Griffith, the Polo Grounds and Colt ask you first, because low ms swings don\'t always go out there. Those three are also out of the hourly derbies.</li>' +
    '<li><b>Official derbies</b> now give out hitters from a list of 20 that DW picked. Starting Dec 31, the Daily Challenge uses only the top 50 home run hitters.</li>' +
    '<li><b>Daily Challenge:</b> your own line shows your average finish once you have 5 days. The top 10 averages with 10 or more days get a badge next to their name, and the leader\'s is gold with a crown.</li>' +
    '<li><b>Wind in Hit Now:</b> a side wind over 10 mph now changes the best moment to swing 8 on a pitch down the middle, and the ms you see counts from that new moment. A perfect pull or push into a strong wind can still sneak out right by the foul pole.</li>' +
    '<li><b>Events keep moving:</b> if the page running an event closes or falls asleep, another one takes over quickly, so rounds no longer sit and wait. If you made the event, you stay the host.</li>' +
    '<li><b>Timed derbies:</b> if you get cut off, your clock stops until your next pitch.</li>' +
    '<li><b>Phone lobby:</b> your name, ratings, Account and one <b>Sounds</b> button now share one line at the top. Player pages fit the screen, with no sliding sideways.</li>' +
    '<li><b>Events list:</b> events under way now show how many players are in them. When every hitter in an event swings the same company\'s bat, a big flashing line tells you.</li>' +
    '<li><b>Chat:</b> messages can now be up to 300 letters (it was 200).</li>' +
    '<li><b>Andy Purcell</b> throws a no-look pitch about once in every 10 pitches.</li>' +
    '<li><b>Brodie</b> keeps it simple on average homers and saves the big calls for the long ones. He names a banner only when you hit it on the fly or on one bounce, says "Off a tree!" less often, and says Jason Matusik\'s name right (Muh-two-sick).</li>' +
    '<li><b>New swings:</b> Bradley Jones and Terry Lambright.</li>' +
    '<li><b>Bats:</b> 66 hitters have fuller, cleaner bats, and Don Walsh and Drew Hall have a full-size bat through the whole swing. David Johnson no longer shows two bats.</li>' +
    '<li><b>Faster loading:</b> the game has less to download before you can hit.</li>' +
    '<li><b>Fixes:</b> hitters no longer blink or show up as a giant leg or shoe on phones, names in the lobby no longer flicker, the iPad page no longer jumps while you type in the chat, notes about slow graphics no longer cover a pitch, and events started from a phone no longer get lost or give the host a 0.</li>' +
    '</ul>' +
    '<h2 style="margin:16px 0 6px">New Dec 28</h2>' +
    '<div><b>The Jake</b> (325-370-405-375-325) is now in real 3D and replaces Cleveland (Real). The scoreboards work, there is a full crowd, and your homers can hit the seats, signs and boards. Hover the picture to see it big.</div>' +
    '<div class="wnF">' + [["cleReal", "The Jake (LF-325, LC-370, CF-405, RC-375, RF-325)"]].map(([v, t]) => '<div class="fLink" data-fv="' + v + '" data-ft="' + esc(t) + '"><img src="' + fPic(v) + '" alt=""><div>' + esc(fName(t)) + '</div><div class="muted">' + esc(fDims(t)) + '</div></div>').join('') + '</div>' +
    '<ul style="margin:6px 0 0 18px;padding:0">' +
    '<li><b>38 new hitters,</b> all with their own real swings:<br><b>ACS</b> (new team): Dalton Allen, Corey Armstrong, Jordan Blanchette, Garrett Brown, Brandon LeBlanc, Emilio Lovato, Chad Pearson, Gavin Tanner and Tyler Zinn.<br><b>CutThroat</b> (new team): Juan Castaneda, Ryan Dettman, Kolby Force, Daunte Freeman, Michael Gibson, Alexander Ginestra, Kyle Harmon, Dylan Husted, Joe Lewis, Ryan Murphy, Lukas Owens, Martin Soares Jr and Bryan Torres.<br><b>JPS</b> (new team): Tim Bowser, Rian Cellers, Jayden Darnell, Garrett Grisham, Luke Hendrixson, Caleb Horton, Jimmy Pannell, Colton Patterson, Ryan Taylor and Brendan Vasquez.<br><b>GTL</b> (new team): Nick Horsley, Blake Madewell and Eric Soto.<br><b>Primetime:</b> Jaquavius Cureton and Angel Ortega.<br><b>Greinert:</b> Spencer Davis.</li>' +
    '<li><b>No more waiting in brackets:</b> each game starts as soon as both of its hitters are ready, even while other games are still going. The championship does too.</li>' +
    '<li><b>⭐ My Top 10:</b> list your 10 favorite hitters in order (thanks Sgtellis18!). If you miss your pick, you get your highest favorite still left instead of a random hitter. The button is inside draft events and events where everyone picks their own hitter.</li>' +
    '<li><b>Close to new players:</b> if you host an event where everyone picks their own hitter, a new button stops more people from joining once you have enough. You can open it again.</li>' +
    '<li><b>New hitting screen on computers:</b> one box shows your timing (ms), exit velocity, launch angle, home runs, points, pitches and takes, with MY SWINGS under it. It is on the left for lefties and the right for righties. You can move or shrink both boxes.</li>' +
    '<li><b>Phones and iPads:</b> you now see your home runs, exit velocity, launch angle, the wind and which ball you are hitting. In a head-to-head game, one line shows your opponent\'s score live (thanks Dboothe22!). 10 Outs shows how many outs you have <b>left</b>.</li>' +
    '<li><b>Daily Challenge:</b> no time limit on any device. If you get cut off, press <b>FINISH DAILY CHALLENGE</b> the same day on the same device and pick up where you left off. Players with the same points now share the same place, and Best average finish needs 5 days.</li>' +
    '<li><b>Leaderboards:</b> wins, home runs and ratings now need at least 10 events. Win % for Unofficial events still needs 20, and the longest home run lists have no minimum.</li>' +
    '<li><b>Weather:</b> every field starts at 72 degrees and 60% humidity. Whoever makes an event can change it, but official events are always 72 degrees.</li>' +
    '<li><b>The clock waits for you:</b> in Timed derbies and on your turn, it starts with your first pitch, not while the game is loading.</li>' +
    '<li><b>Wind in Hit Now:</b> a wind blowing across the field now acts like real life. It hurts a ball hit into it and helps a ball hit with it. There are also no more surprise gusts: the wind you see is the wind your ball gets.</li>' +
    '<li><b>Trees:</b> about half of the balls that hit a tree now stay in the leaves. The rest drop out like before.</li>' +
    '<li><b>New banners in the parks:</b> team logos and colors on the walls of 15 parks, and Juno hitters with their own bats at Jack Murphy, Maimonides Park, the Metrodome, Tokyo Dome and Toronto.</li>' +
    '<li><b>Better looking fields:</b> sharper trees and palms, and stronger grass, dirt and shadows. PIF in the daytime has a dark green batter\'s eye in center that knocks balls down.</li>' +
    '<li><b>Bats and looks:</b> Greg Connell\'s Easton Hype Fire is redrawn, William Harris and Don Walsh have full-length bats, and 29 more hitters had their bats fixed to match everyone else\'s. Isaiah Worlow has his real size, number 40 and a blue Juno MR-3.</li>' +
    '<li><b>ACS hitters:</b> all 9 have sharper, cleaner uniforms in a more natural blue, and Dalton Allen\'s bat is the right length now.</li>' +
    '<li><b>Swings start on your button:</b> the newest hitters no longer lift their leg before you press.</li>' +
    '<li><b>Brodie</b> reads the matchups without choppy gaps, says Nicholas Follo\'s name right (FOH-low), and tells you "you are up to bat" only when your time is running and you haven\'t swung yet.</li>' +
    '<li><b>Voice:</b> only DW can talk in events now. When DW talks, you hear it automatically, with <b>Mute</b> and <b>Stop listening</b> buttons if you want quiet. The lobby has no voice chat.</li>' +
    '<li><b>Event page:</b> the event settings fold up after you finish round 1. Press Show to see them again.</li>' +
    '<li><b>Sandy Springs Park #3:</b> the two older (Built) versions are off the field lists. The real 3D day and night versions stay.</li>' +
    '<li><b>Fixes:</b> boxes stay where you put them on computers, Enter starts your round every time, warm-up homers no longer count on the Sandy Springs scoreboard, and Hit Now derby results on phones have a Back to lobby button.</li>' +
    '</ul>' +
    '<h2 style="margin:16px 0 6px">Event rules</h2>' +
    '<ul style="margin:6px 0 0 18px;padding:0">' +
    '<li><b>Champ Stadium:</b> the +1 / +2 bonus is for the scoreboard, video board and batter\'s eye above the fence and the sponsor flags in left field, not the fence itself.</li>' +
    '<li><b>Start hitting within 1 minute,</b> or you forfeit the round. The minute starts when your game has loaded. If you face somebody who doesn\'t start, your first home run wins the game.</li>' +
    '<li><b>If you leave during your round, you have 1 minute to come back and finish,</b> or you forfeit. It is less if there isn\'t enough time left for you to catch up. A forfeit is a loss, whatever the score. Only in the championship are you still the champion if you are ahead when the round ends.</li>' +
    '<li><b>Round time</b> is about 19 seconds a pitch plus 1 minute (8 pitches = 3.5 minutes; when a last-ball homer keeps you hitting, you always have at least 90 seconds for each extra pitch). Round 1: two warm-up swings. Later rounds: press the box or hit Enter to start.</li>' +
    '<li><b>Hit-offs</b> start as soon as both tied players are done, and show in a red box at the top of the event. Round robin: one hit-off of 3 swings. Double elimination with more than 16 players: one 5-pitch hit-off with a moneyball. If the last hit-off is still tied, the farthest hit wins, homer or not.</li>' +
    '<li><b>Draft:</b> 15 seconds a pick (25 when there are more than 20 hitters to choose from), or a hitter is picked for you: your favorites first if you set <b>⭐ My Top 10</b>, or a random one. While you wait you can pre-pick: click the hitter you want. Nobody sees it until your turn. If someone takes him first, pick again.</li></ul>' +
    '<div style="text-align:right;margin-top:12px"><button class="go" id="mNewX">Got it</button></div></div>'; document.body.appendChild(m); $('mNewX').onclick = () => show('mNew', false); $('mNewXTop').onclick = () => show('mNew', false); m.addEventListener('click', e => { if (e.target === m) show('mNew', false); }); }   /* DW 12-18: click off the box to close it */
  show('mNew', true); }
/* 2026-12-25 (Evan Lang could not sign up): this box and the iPhone tip opened on top of the sign-up form. They wait until he is in the lobby. */
setTimeout(function wn() { try { if (!inLobby()) return void setTimeout(wn, 2000); if (me && me.uid) whatsNew(); } catch (e) { } }, 6000); $('wnLink').onclick = () => whatsNew(true);

/* brodielobby 2026-12-18 (DW): "Can Brodie say in the lobby for people whats going on? ... have a volume slider and be able to mute him ... tell them whether they made it
   in the event on time or not and then whats going on with the event" + "describe the hit now button and all the buttons on the screen and what they do".
   Clips: sounds/announcer/lobby/<key>.mp3 (Runway TTS preset Brodie; text in /mnt/project-files/announcer/lobby_guide/lines.json). */
const BRL = { q: [], cur: null, said: {}, tour: null };
const brVolOf = () => { if (LS('sbBrodieMute') === '1') return 0; const v = parseInt(LS('sbBrodieVol') ?? '80', 10); return Math.max(0, Math.min(100, isNaN(v) ? 80 : v)) / 100; };
/* DW 12-18: "Brodie was louder than the announcer that says words Brodie couldn't say. That volume level should be the same": clips play at 60% of the slider
   (matches the game, where Brodie plays at the game's 50% volume), and the browser voice for words he has no clip for plays at full slider */
const brClipV = () => brVolOf() * 0.6;
try { if (window.speechSynthesis) { const ss = window.speechSynthesis, sp = ss.speak.bind(ss); ss.speak = u => { try { u.volume = Math.min(1, brVolOf() * 1.25); } catch (e) { } return sp(u); }; } } catch (e) { }
function brAudio(src) { const a = new Audio(src); a.volume = brClipV(); const p0 = a.play; a.play = function () { a.__st = Date.now(); LBA.add(a); setTimeout(() => LBA.delete(a), 15000); return p0.apply(a, arguments); }; const del = () => LBA.delete(a); a.addEventListener('playing', () => LBA.add(a)); ['ended', 'pause', 'error', 'abort'].forEach(t => a.addEventListener(t, del)); return a; }   /* every lobby Brodie call goes through this volume */
/* oneVoice 2026-12-18 (DW: "the announcers were talking all over each other as it loaded and when it got done loading"): the lobby's Brodie and the
   game's announcer take turns. The game waits while window.__lbTalking() (js/derby-tools.js talking()); every lobby line waits for the game to be quiet. */
const LBA = new Set();
window.__lbTalking = () => { for (const a of LBA) if (!a.ended && !(a.paused && a.__st && Date.now() - a.__st > 1500)) return true; try { return !!(window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)); } catch (e) { return false; } };
function gameTalk() { try { const w = gameWin(); if (!w || w === window) return false; const B = w.__BR, held = !!w.__lbHold;
    if (B && B.busy && B.busy()) return true; if (w.speechSynthesis && (w.speechSynthesis.speaking || w.speechSynthesis.pending)) return true; if ((w.__annForce | 0) > 0) return true;
    if (!held && (w.__pbTurn || (typeof w.__dbIntro === 'string' && w.__dbIntro.trim()))) return true;   /* Play ball / the intro are about to be said (not while the start box holds him) */
    if (playing && !playing.practice && !held && w.__gameReady && !w.__gameReady()) return true;   /* still loading: its first lines come next */
  } catch (e) { } return false; }
window.__lbGameTalk = gameTalk;
function brQuiet(cap = 15000) { const t0 = Date.now(); return new Promise(res => { (function f() { if ((!gameTalk() && !window.__lbTalking()) || Date.now() - t0 > cap) return res(); setTimeout(f, 150); })(); }); }
function brGo(a) { return brQuiet().then(() => { a.volume = brClipV(); const p = a.play(); if (p && p.catch) p.catch(() => { setTimeout(() => { try { const q = a.play(); if (q && q.catch) q.catch(() => { }); } catch (e) { } }, 500); }); }); }   /* everyword 2026-12-23: try once more, never the computer voice */
window.__brAudio = brAudio;
/* DW 12-20: "yes add the tip for smart phone and ipads or pads": Do Not Disturb tip on the event page, touch devices only, while he is in an event that hasn't finished; hidden for the day with the X */
function touchDev() { try { return !!window.__lbMob || (navigator.maxTouchPoints > 1 && matchMedia('(pointer: coarse)').matches) || /iPad|iPhone|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)); } catch (e) { return false; } }
setInterval(() => { try { const t = $('dndTip'); if (!t) return; if (!t.dataset.on) { t.dataset.on = '1'; $('dndX').onclick = () => { LS('sbDndTip', new Date().toDateString()); t.style.display = 'none'; }; }
  const mine = cur && cur.data && me && Object.keys(cur.data.players || {}).some(u => own(u) === me.uid);
  const show = touchDev() && !playing && mine && cur.ev && cur.ev.status !== 'done' && cur.ev.status !== 'closed' && LS('sbDndTip') !== new Date().toDateString();
  if ((t.style.display !== 'none') !== !!show) t.style.display = show ? '' : 'none'; } catch (e) { } }, 1000);
/* DW 12-20: "a spot for banners about the game, advertising for condensed games and reels, and google ads banners" = Lobby cards.
   siteConfig/cards/<id> {type:'img'|'yt'|'ad', t title, src (picture url | YouTube link | AdSense client ca-pub-...), link (click url | AdSense slot), on, from, to (yyyy-mm-dd), at}.
   Owners edit them in 🛡 Moderators. Pictures + YouTube take turns every 20 s; a Google ad gets its own box below and is never refreshed (AdSense rule). */
let LC = {}, lcI = 0, lcAt = 0, lcAdKey = '', lcSub = false, lcTop = '';
const lcPre = {};   /* DW 12-20: the lobby flickered on each card change (picture not loaded yet = box collapses); every card picture is loaded once up front and the box keeps its 16:9 size */
const ytId = u => { const m = String(u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/), id = m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(String(u || '')) ? u : ''); return id === 'E7IXsQeF49s' ? 'efPaA05RUKU' : id; };   /* howyt 2026-12-30 (DW): the How to Play card plays the new SW48 video; the saved card still has the old one's id */
const httpsOk = u => /^https:\/\/[^\s"'<>]+$/.test(String(u || ''));
function lcActive() { const d = new Date(), today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  return Object.entries(LC || {}).map(([k, c]) => ({ k, ...c })).filter(c => c && c.on !== false && (!c.from || c.from <= today) && (!c.to || c.to >= today) && (WDSON || !/woodside_field_1228/.test(c.src || ''))).sort((a, b) => isAdv(b) - isAdv(a) || (b.at || 0) - (a.at || 0)); }   /* DW 12-22: newest cards play first; DW 2027-01-01: after the advertiser's ("Juno is the only advertiser so make them the first card") */
/* DW 2026-12-30: "Make all lobby banners that are ads clickable": an ad card saved without a link opens its sponsor's website in a new tab. A new sponsor's card gets its link in 🛡 Moderators, or a line here */
const AD_LINKS = [[/\/lobby\/pics\/swing_juno_/, 'https://www.junoathletics.com/']];
const isAdv = c => AD_LINKS.some(x => x[0].test(c.src || '')) ? 1 : 0;
const adLink = c => String(c.link || '').trim() || (AD_LINKS.find(x => x[0].test(c.src || '')) || [])[1] || '';
function lcHtml(c) { if (c.type === 'yt') { const id = ytId(c.src); if (!id) return ''; return '<div class="lcYt" data-yt="' + esc(id) + '" title="Play the video"><img src="https://i.ytimg.com/vi/' + esc(id) + '/hqdefault.jpg" alt=""><div><b>▶ Watch</b><div>' + esc(c.t || 'Video') + '</div></div></div>'; }
  if (c.type === 'img' && httpsOk(c.src)) { const im = '<img class="lcImg" src="' + esc(picV(c.src)) + '" alt="' + esc(c.t || '') + '" title="' + esc(c.t || '') + '">'; const lk = adLink(c), yl = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(lk) ? ytId(lk) : '';   /* DW 12-20: #report / #suggest open those forms; a YouTube link plays in the lobby's video pop-up */
    if (lk === '#report' || lk === '#suggest') return '<div class="lcClk" data-lcrep="' + (lk === '#suggest' ? 1 : 0) + '" title="' + (lk === '#suggest' ? 'Send DW a suggestion' : 'Report a problem to DW') + '">' + im + '</div>';
    if (lk === '#points') return '<div class="lcClk" data-lcpts="1" role="button" tabindex="0" title="How rating points work">' + im + '</div>';   /* DW 2026-12-31: the rating points card opens that page */
    if (lk === '#fullgame') return '<div class="lcClk" data-lcfg="1" title="Tell me when the full game is out">' + im + '</div>';
    if (yl) return '<div class="lcClk" data-yt="' + esc(yl) + '" title="Play the video">' + im + '</div>';
    return httpsOk(lk) ? '<a href="' + esc(lk) + '" target="_blank" rel="noopener">' + im + '</a>' : im; } return ''; }
document.addEventListener('click', e => { const r = e.target.closest && e.target.closest('#lbCardRot [data-lcrep]'); if (!r) return; e.preventDefault(); lcAt = Date.now(); try { repOpen(r.dataset.lcrep === '1'); } catch (er) { } });
for (const ev of ['click', 'keydown']) document.addEventListener(ev, e => { if (ev === 'keydown' && e.key !== 'Enter') return; const r = e.target.closest && e.target.closest('#lbCardRot [data-lcpts]'); if (!r) return; e.preventDefault(); lcAt = Date.now() + 40000;   /* hold this card a minute while he reads */ try { ptsOpen(); } catch (er) { } });
/* DW 12-22: "put a 'Tell me when the full game is out' button in the lobby now, and a thumbnail card to click thru to tell me".
   users/<uid>/timing/fullGame = when he asked (deleted if he takes himself off). He gets ONE email, on release day (on or before Feb 15, 2027), at his sign-up address. The card's click address is #fullgame. */
let fgOn = false, fgUid = '';
function fgDraw() { const b = $('fgBtn'); if (!b) return; b.classList.toggle('fgOn', fgOn); b.textContent = fgOn ? "✅ You're on the full game list · on or before Feb 15" : '🔔 Tell me when the full game is out · on or before Feb 15'; b.title = fgOn ? 'You will get one email when the full game comes out. Click to see it or take yourself off.' : 'The full game comes out on or before February 15, 2027. Click once and you get an email the day it comes out.'; }
async function fgLoad() { if (!me || !me.uid || fgUid === me.uid) return; const u = me.uid; fgUid = u; fgOn = false; fgDraw(); try { const v = (await get(ref(db, 'users/' + u + '/timing/fullGame'))).val(); if (me && me.uid === u) { if (v) { fgOn = true; fgDraw(); } fgSheet(); } } catch (e) { if (fgUid === u) fgUid = ''; } }
/* DW 12-23: "are you listing the notify me ... in the google sheet": each change is also sent to his sheet (tab "Full Game List"). The script reads the answer and the email from the signed-in account itself.
   LS sbFgSheet = what the sheet last confirmed; anything not confirmed is sent again on the next visit. */
async function fgSheet() { const u = me && me.uid, want = u + (fgOn ? ':1' : ':0'), had = LS('sbFgSheet') || ''; if (!u || !SHEET_URL || !auth.currentUser || had === want || (!fgOn && !had.startsWith(u + ':'))) return; LS('sbFgSheet', u + ':?');
  try { const tok = await auth.currentUser.getIdToken(), res = await fetch(SHEET_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'fullgame', tok }) }); if ((await res.text()).trim() === 'ok' && me && me.uid === u && want === u + (fgOn ? ':1' : ':0')) LS('sbFgSheet', want); } catch (e) { } }
async function fgSet(on) { await dbRetry(() => set(ref(db, 'users/' + me.uid + '/timing/fullGame'), on ? serverTimestamp() : null)); fgUid = me.uid; fgOn = on; fgDraw(); fgSheet(); }
function fgBox(st) { let m = $('mFg'); if (!m) { m = document.createElement('div'); m.id = 'mFg'; m.className = 'modal hide'; document.body.appendChild(m); m.onclick = e => { if (e.target === m) show('mFg', false); }; }
  const T = { on: ["✅ You're on the list", 'The full game comes out <b>on or before February 15, 2027</b>. You will get one email the day it comes out, at the address you signed up with.'], off: ["You're off the list", 'You will not get the full game email. You can click the button again any time.'], err: ['That did not save', DENIED_HELP] }[st];
  m.innerHTML = '<div class="card" style="max-width:460px"><h2 style="margin-top:0">' + T[0] + '</h2><div style="font-size:16px;line-height:1.45">' + T[1] + '</div><div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="go" id="fgOk">OK</button>' + (st === 'on' ? '<button id="fgOff" title="Take me off the full game list">Take me off</button>' : '') + '</div></div>';
  $('fgOk').onclick = () => show('mFg', false); const o = $('fgOff'); if (o) o.onclick = async () => { o.disabled = true; try { await fgSet(false); fgBox('off'); } catch (e) { fgBox('err'); } }; show('mFg', true); }
let fgBusy = false;
async function fgGo() { if (fgBusy || playing || !me || !me.uid) return; fgBusy = true; try { if (!fgOn) await fgSet(true); fgBox('on'); } catch (e) { fgBox('err'); } finally { fgBusy = false; } }
if ($('fgBtn')) $('fgBtn').onclick = fgGo;
document.addEventListener('click', e => { const r = e.target.closest && e.target.closest('#lbCardRot [data-lcfg]'); if (!r) return; e.preventDefault(); lcAt = Date.now(); fgGo(); });
/* DW 12-20: "a google ad would take the whole box in the lobby not be under something. but also make space under for a 728x90 ad."
   A box ad (type ad) fills the whole card box while it is on; pictures/YouTube rotate only when no box ad is on (AdSense: an ad is never swapped out or hidden on a timer).
   A strip ad (type ad + bar) is a fixed 728x90 above the three columns, computers only. Each ad is made once and never refreshed. */
/* DW 12-20: "Never do anything to affect the smoothness": nothing here runs while he hits. The rotation and ad loading wait until playing is over, and html.lcPlay sets the card box + strip to display:none so ad frames stop drawing. */
const lcBusy = () => !!(playing || hrPrac || ($('play') && !$('play').classList.contains('hide')));   /* a derby turn or Hit Now is on screen */
function lcAdPut(el, ad, fixed) { const k = ad ? ad.src + '|' + ad.link : ''; if (el.__k === k) return; el.__k = k; el.innerHTML = ''; el.style.display = ad ? '' : 'none';
  if (!ad || !/^ca-pub-\d{6,20}$/.test(ad.src || '') || !/^\d{4,14}$/.test(ad.link || '')) return;
  if (!document.getElementById('adsJs')) { const sc = document.createElement('script'); sc.id = 'adsJs'; sc.async = true; sc.crossOrigin = 'anonymous'; sc.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(ad.src); document.head.appendChild(sc); }
  el.innerHTML = fixed ? '<ins class="adsbygoogle" style="display:inline-block;width:728px;height:90px" data-ad-client="' + esc(ad.src) + '" data-ad-slot="' + esc(ad.link) + '"></ins>'
    : '<ins class="adsbygoogle" style="display:block" data-ad-client="' + esc(ad.src) + '" data-ad-slot="' + esc(ad.link) + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
  try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { } }
function lcDraw(force) { const box = $('lbCards'), rot = $('lbCardRot'), adB = $('lbCardAd'), bar = $('lbAdBar'); if (!box) return; const A = lcActive(), R = A.filter(c => c.type !== 'ad' && lcHtml(c)), ad = A.find(c => c.type === 'ad' && !c.bar), adS = A.find(c => c.type === 'ad' && c.bar);
  if (bar) lcAdPut(bar, adS, true);
  if (!R.length && !ad) { box.style.display = 'none'; return; } box.style.display = '';
  if (ad) { rot.innerHTML = ''; rot.style.display = 'none'; adB.style.marginTop = '0'; lcAdPut(adB, ad, false); return; }
  lcAdPut(adB, null, false);
  if (force || Date.now() - lcAt >= 20000) { if (!force) lcI++; lcAt = Date.now(); R.forEach(x => { if (x.type === 'img' && x.src && !lcPre[x.src]) { const im = new Image(); im.src = x.src; lcPre[x.src] = im; } }); const k = ((lcI % R.length) + R.length) % R.length, c = R[k]; rot.innerHTML = lcHtml(c) + (R.length > 1 ? '<button class="lcArr lcPrev" data-lcd="-1" title="Previous card" aria-label="Previous card">&lsaquo;</button><button class="lcArr lcNext" data-lcd="1" title="Next card" aria-label="Next card">&rsaquo;</button><div class="lcDots">' + R.map((x, i) => i === k ? '●' : '○').join('') + '</div>' : ''); rot.style.display = ''; rot.classList.toggle('lcHasArr', R.length > 1); } }
setInterval(() => { try { if (!me || !me.uid) return; if (fgUid !== me.uid && me.name && !lcBusy()) fgLoad(); if (location.hash === '#points' && me.name && !lcBusy()) { history.replaceState(null, '', location.pathname + location.search); ptsOpen(); }   /* the same card on dwslowpitch.com leads here */ if (!lcSub) { lcSub = true; onValue(ref(db, 'siteConfig/cards'), s => { LC = s.val() || {}; const nw = (lcActive().find(c => c.type !== 'ad') || {}).k || ''; if (nw !== lcTop) { lcTop = nw; lcI = 0; }   /* a card just added goes up right away */ if (!lcBusy()) lcDraw(true); else lcAt = 0; try { lcEditor(); if (!$('mHow').classList.contains('hide')) howCards(); } catch (e) { } }, () => { }); } const bz = lcBusy(); document.documentElement.classList.toggle('lcPlay', bz); if (bz) { lcI = -1; lcAt = 0; }   /* back in the lobby: the first card again */ if (!document.hidden && !bz && !chatTyping()) lcDraw(false);   /* the next card can be taller or shorter: never while someone types in the chat under it */ } catch (e) { } }, 1000);
/* DW 12-20: big < > arrows on the Lobby cards; a click shows the next/previous card and restarts the 20 s timer */
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('#lbCardRot .lcArr'); if (!a) return; e.preventDefault(); e.stopPropagation(); lcI += Number(a.dataset.lcd) || 1; try { lcDraw(true); } catch (er) { } }, true);
document.addEventListener('click', e => { const y = e.target.closest && e.target.closest('#lbCardRot [data-yt],#howCards [data-yt]'); if (!y) return; lcAt = Date.now() + 600000;   /* hold this card while he watches */
  let m = $('mYt'); if (!m) { m = document.createElement('div'); m.id = 'mYt'; m.className = 'modal'; document.body.appendChild(m); m.onclick = ev => { if (ev.target === m || ev.target.id === 'mYtX') { m.innerHTML = ''; show('mYt', false); lcAt = Date.now(); } }; }
  m.innerHTML = '<div class="card" style="width:min(900px,100%)"><div style="text-align:right;margin-bottom:6px"><button id="mYtX">✕ Close</button></div><div style="position:relative;padding-top:56.25%"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(y.dataset.yt) + '?autoplay=1&rel=0" style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:8px" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div></div>'; show('mYt', true); });
function lcEditor() { const L = $('lcList'); if (!L || !amOwner) return; const all = Object.entries(LC || {}).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)), TY = { img: '🖼 Picture', yt: '▶ YouTube', ad: '💲 Google ad' }, tyOf = c => c.type === 'ad' && c.bar ? '💲 Google ad, 728×90 strip' : TY[c.type];
  L.innerHTML = all.length ? all.map(([k, c]) => '<div style="display:flex;gap:8px;align-items:center;padding:3px 0;border-bottom:1px solid #1d2c4d"><label style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-lcon="' + esc(k) + '"' + (c.on !== false ? ' checked' : '') + ' style="width:auto"> on</label><label style="display:flex;gap:4px;align-items:center" title="Show this card under the ▶ How to button (it stays there when the card is off)"><input type="checkbox" data-lchow="' + esc(k) + '"' + (c.how === true ? ' checked' : '') + (c.type === 'ad' ? ' disabled' : '') + ' style="width:auto"> How to</label><span style="flex:1">' + tyOf(c) + ' · ' + esc(c.t || c.src || '') + (c.from || c.to ? ' <span class="muted">(' + esc(c.from || '…') + ' to ' + esc(c.to || '…') + ')</span>' : '') + '</span><button data-lcdel="' + esc(k) + '" title="Delete this card">🗑</button></div>').join('') : '<div class="muted">No cards yet.</div>';
  L.querySelectorAll('[data-lcon]').forEach(x => x.onchange = () => set(ref(db, 'siteConfig/cards/' + x.dataset.lcon + '/on'), x.checked).catch(er => $('lcErr').textContent = 'Could not save: ' + er.message));
  L.querySelectorAll('[data-lchow]').forEach(x => x.onchange = () => set(ref(db, 'siteConfig/cards/' + x.dataset.lchow + '/how'), x.checked || null).catch(er => $('lcErr').textContent = 'Could not save: ' + er.message));
  L.querySelectorAll('[data-lcdel]').forEach(x => x.onclick = () => remove(ref(db, 'siteConfig/cards/' + x.dataset.lcdel)).catch(er => $('lcErr').textContent = 'Could not delete: ' + er.message));
  const ty = $('lcType'); if (ty && !ty.dataset.on) { ty.dataset.on = '1'; const ph = () => { const v = ty.value === 'adbar' ? 'ad' : ty.value; $('lcSrc').placeholder = v === 'img' ? 'Picture address (https://...)' : v === 'yt' ? 'YouTube link (Share > Copy link)' : 'AdSense client (ca-pub-...)'; $('lcLink').placeholder = v === 'img' ? 'Opens when clicked: https://..., a YouTube link, #report, #suggest or #fullgame (optional)' : v === 'yt' ? '(not needed for YouTube)' : 'AdSense ad slot number (data-ad-slot)'; $('lcLink').disabled = v === 'yt'; }; ty.onchange = ph; ph();
    $('lcAdd').onclick = async () => { const bar = ty.value === 'adbar', v = bar ? 'ad' : ty.value, c = { type: v, t: $('lcTitle').value.trim().slice(0, 80), src: $('lcSrc').value.trim(), link: v === 'yt' ? '' : $('lcLink').value.trim(), on: true, from: $('lcFrom').value || '', to: $('lcTo').value || '', at: Date.now() }; $('lcErr').textContent = '';
      if (v === 'img' && !httpsOk(c.src)) return $('lcErr').textContent = 'The picture address must start with https://';
      if (v === 'img' && c.link && !httpsOk(c.link) && c.link !== '#report' && c.link !== '#suggest' && c.link !== '#fullgame') return $('lcErr').textContent = 'The click address must start with https:// (or be #report, #suggest or #fullgame)';
      if (v === 'yt') { if (!ytId(c.src)) return $('lcErr').textContent = 'That does not look like a YouTube link.'; c.src = ytId(c.src); }
      if (bar) c.bar = true;
      if (v === 'ad' && (!/^ca-pub-\d{6,20}$/.test(c.src) || !/^\d{4,14}$/.test(c.link))) return $('lcErr').textContent = 'Google ad needs the client (ca-pub-...) and the slot number from your AdSense ad code.';
      try { await push(ref(db, 'siteConfig/cards'), c); ['lcTitle', 'lcSrc', 'lcLink', 'lcFrom', 'lcTo'].forEach(i => $(i).value = ''); $('lcErr').textContent = 'Added.'; } catch (er) { $('lcErr').textContent = 'Could not save: ' + er.message + ' (the new database rule may not be published yet)'; } }; } }
/* does this hitter still have a game to play in the bracket (after his result is in)? none = he just won the final */
function moreGames(cp, e) { return (cp.m || []).some(x => x && x.w == null && !x.bye && (x.A === e || x.B === e)); }
/* DW 12-20: "Nice round!" only when he dominated: 5+ points and he leads everyone else in the round (done or still hitting) by 3+, or he homered on 60% of his swings */
function roundDom(sc, mine) { try { const P = q => q.pts != null ? q.pts | 0 : q.hr | 0; let my = null; for (const e of mine) { const q = sc[e]; if (q && q.done && (!my || P(q) > P(my))) my = q; } if (!my) return false;
  const pts = P(my), sw = my.sw | 0, hr = my.hr | 0; if (pts < 5) return false; if (sw > 0 && hr / sw >= 0.6) return true;
  let best = null; for (const u in sc) { if (mine.includes(u)) continue; const q = sc[u]; if (q && (q.sw | 0) > 0) best = Math.max(best == null ? 0 : best, P(q)); }
  return best != null && pts >= best + 3; } catch (e) { return false; } }
const BR_TXT = { lg_perfect_ev: "This is a Perfect Swing event. Your chance of hitting a home run is based solely on your swing.", lg_woodside: 'Woodside starts with the USA ball, 52/300. You can change it to another ball if you want to.', lg_perfect: "You are going into Perfect Swing mode. The results are all on you!", lg_tie_next: "It's a tie, so it goes to the next longest home run!", lg_welcome: "Welcome to the lobby! To join a derby, click an event in the Events list, then click Join. Or make your own with the gold Create button.", lg_practice: "Want to warm up? Click Hit Now to take some practice swings.", lg_official: "The Official DW Derby starts at 9 PM Eastern. Find it in the Events list and click Join.", lg_bye: "You got a bye in the bracket! You'll hit in the next round.", lg_joined: "You're in! Waiting for the event creator to start the derby.", lg_too_late: "Sorry, this event has already started, so you can't join it. You can watch, or pick another event.", lg_host: "You made this event. When everyone is in, click Start.", lg_draft: "The draft is on. Pick your hitter when it's your turn.", lg_start: "The derby is starting. Get ready to hit!", lg_round_done: "Nice round! Waiting for the other hitters to finish.", lg_round_wait: "Waiting for the other hitters to finish.", lg_made_cut: "Congratulations, you made the next round!", lg_missed_cut: "Tough break, you didn't make the next round. Thanks for playing. Stick around and watch, or join another event.", lg_won_match: "You won your matchup! On to the next round.", lg_losers: "You lost this one, but you're not out. You drop to the losers bracket.", lg_out: "You've been knocked out. Thanks for playing!", lg_tied: "You're tied! Get ready for a hit-off.", lg_forfeit: "You were away from the event too long, so your round was forfeited.", lg_champ: "You won the derby! Congratulations, champ!", lg_over: "The derby is over. Check the final standings.", lg_mac: "Now the champion takes on Mike Macenko!", lg_mac_you: "You won the bracket! Now you take on Mike Macenko.", lg_chat_tip: "While you wait, say hi in the event chat.",
  t1: "Here's a quick tour of the lobby.", t2: "Hit Now lets you take practice swings with any hitter, any time. It doesn't count in any event.", t3: "Create makes your own derby. You pick the format, the field, the ball and how many pitches, and other players can join.", t4: "This is the Events list. Click an event to see what it's about, then click Join to get in.", t5: "The gold banner is the Official DW Derby, every night at 9 PM Eastern. Winners qualify for the Championship.", t6: "Leaders shows the top players: wins, home runs, ratings and longest home runs. Click a title to see the top 100.", t7: "This list shows who's in the lobby right now. Click a name to see that player's event history.", t8: "Use the lobby chat to talk to everyone, find opponents, or invite people to your event.", t10: "How to explains the keys and how to swing.", t11: "What's new shows the newest fields and rules.", t12: "If something goes wrong, click Report a problem and tell us what happened. The moderators will see it.", t13: "Have an idea? Put it in the Suggestion box.", t14: "Account is where you change your username or sign out.", t15: "Use this slider to turn me up or down, or mute me. Enjoy the derby!",
  e1: "This board shows every hitter's score as it happens.", e2: "The bracket shows who's playing who and who moves on.", e3: "The event chat on the left is just for this event.", e4: "Back to Lobby takes you out, but stay here while the event runs, or you could forfeit." };
/* play one clip; resolves when it ends (or after a safe time). Never while the player is hitting. */
/* DW 12-19: Brodie's clip said "join it from the gold banner at the top" (the banner is under Hit Now); new clip under a new name so no browser plays a cached old one */
Object.assign(BR_TXT, { lg_got: 'The hitters have been picked! You got...' });   /* gothitter 2026-12-26: his hitter's name clip follows */
Object.assign(BR_TXT, { lg_pick: "You're in! Now pick your hitter from the list, before the Dirby starts.", lg_pick_rem: "Hey, don't forget to pick your hitter from the list!", lg_pick_now: "The Dirby is about to start! Hurry, pick your hitter now!" });   /* picktime 2026-12-25 */
Object.assign(BR_TXT, { lg_prepick: "The draft is on! You can pre-pick your hitter while you wait. Nobody sees your pick until it's your turn. If someone takes him first, you'll have to pick again.", lg_pretaken: "Somebody just took your hitter! Pick another one." });
Object.assign(BR_TXT, {"lg_hotball_stadium": "Heads up! This Dirby uses the Thunder Z N Stadium ball. That's a hotter ball than this field normally uses.", "lg_hotball_b650": "Heads up! This Dirby uses the Launch 650 Long Haul Bombers ball. That's a hotter ball than this field normally uses.", "lg_hotball_evil": "Heads up! This Dirby uses the Evil Long Haul Bombers ball. That's a hotter ball than this field normally uses.", "lg_hotball_hardcore": "Heads up! This Dirby uses the Thunder Z N Hard Core ball. That's a hotter ball than this field normally uses.", "lg_hotball_prom": "Heads up! This Dirby uses the Thunder Z N Pro M ball. That's a hotter ball than this field normally uses.", "lg_wind_inL": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, in from left field.", "lg_wind_inLC": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, in from left center.", "lg_wind_inC": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, in from center field.", "lg_wind_inRC": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, in from right center.", "lg_wind_inR": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, in from right field.", "lg_wind_rl": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, across from right to left.", "lg_wind_lr": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, across from left to right.", "lg_wind_outL": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, out to left field.", "lg_wind_outLC": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, out to left center.", "lg_wind_outC": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, out to center field.", "lg_wind_outRC": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, out to right center.", "lg_wind_outR": "Heads up! The wind is blowing over 5 miles an hour in this Dirby, out to right field."});   /* DW 12-21 join warnings */
const BR_FILE = { lg_official: 'lg_official_d', lg_welcome: 'lg_welcome_d', lg_joined: 'lg_joined_d', lg_start: 'lg_start_d', lg_champ: 'lg_champ_d', lg_over: 'lg_over_d', t3: 't3_d', t5: 't5_d', t15: 't15_d' };   /* DW 12-19: Derby said DUR-bee ("Dirby" for Brodie): re-recorded under new names */
function brPlay(key) { return brQuiet().then(() => brPlay0(key)); }
function brPlay0(key) { return new Promise(res => { let done = false; const fin = () => { if (done) return; done = true; BRL.cur = null; res(); };
  window.__brLog = (window.__brLog || []).concat(key).slice(-40);
  const v = brVolOf(); if (!v || SIM) { setTimeout(fin, SIM ? 300 : 50); return; }
  try { const a = brAudio('../sounds/announcer/lobby/' + (BR_FILE[key] || key) + '.mp3'); BRL.cur = a; a.onended = () => setTimeout(fin, 350); a.onerror = fin; const p = a.play(); if (p && p.catch) p.catch(() => { BRL.no = key; fin(); }); } catch (e) { fin(); }
  setTimeout(fin, 3000 + (BR_TXT[key] || '').length * 90); }); }
function brJoinWarn(eid, st) { if (!st) return; const bl = ballOf(st);
  if (hotBall(st)) brSay('lg_hotball_' + bl, 'hotb_' + eid);
  if (!nsOn() && st.wind !== 'city' && st.dir && st.dir !== 'calm' && (+st.mph || 0) > 5 && !DOME(st.park)) brSay('lg_wind_' + st.dir, 'hotw_' + eid); }
function brSay(key, once) { if (once) { if (BRL.said[once]) return; BRL.said[once] = 1; } if (BRL.q.includes(key)) return; BRL.q.push(key); brPump(); }
/* advsay 2026-12-25 (DW: "Brodie never said you advanced to the next round"): these are also said while his finished turn is still on screen (the last hitter
   of a round goes straight from that turn into his next one). */
/* tiednow 2027-01-01 (DW: "after i won the hitoff it said you tied, get ready for a hitoff"): one of my hit-offs is still to be hit. Not once its game is decided
   (a bracket whose games start by themselves marks the winner on the game, never on the hit-off) and not once I have hit in it. */
function tiedNow(d, mine) { const st = (d || {}).state || {}, cp = st.cp, open = (k, u) => !(((d.scores || {})[k] || {})[u] || {}).done;
  if (st.status !== 'hitting') return false;
  if (!cp) return !!(st.tb && st.tb.top) && mine.some(u => (st.alive || []).includes(u) && open(skOf(st), u));
  const my = (id, k) => { const m = cp.m[id]; return !!m && m.w == null && mine.some(u => (m.A === u || m.B === u) && open(k, u)); };
  return (!!st.tb && (st.tb.mids || []).some(id => my(id, skOf(st)))) || Object.entries(st.eh || {}).some(([id, e]) => !!e && e.w == null && my(id, st.round + 'e' + id + '_' + e.lv)); }
const BR_OVER = ['lg_made_cut', 'lg_missed_cut', 'lg_won_match', 'lg_out'];
/* a Round by Round event whose round is over but not moved on yet (the results are up): who goes on, by the same rule as hostAdvance(); null = not decided */
function cutNow(d, st, ev) { const r = st.round ?? -1, plan = st.plan || [], al = st.alive || []; if (st.cp || st.mac || st.tb || ev.status !== 'running' || r < 0 || r >= plan.length - 1 || !al.length) return null;
  const sc = (d.scores || {})[r] || {}; if (st.status !== 'done' && !(st.status === 'hitting' && al.every(u => (sc[u] || {}).done || gfIs(st, u)))) return null;
  return movers(st, r, rankRows(al.map(u => ({ u, ...(sc[u] || {}) }))), plan[r + 1]).map(x => x.u); }
/* gothitter 2026-12-26 (DW): "when we have a big tournament and the event owner picks the random hitters, brodie should say who they get because you have to scroll so
   far to see the chat and you never see who you got until it loads in". Once the hitters are picked, each player hears his own hitter's name (once, also after a
   reload), and it stays at the top of his event page until round 1 starts. Pick-your-own and draft players already know theirs. */
function gotMine(d) { const c = (d || {}).config || {}, A = (d || {}).assign || {}; return !me || !me.uid || hpVal(c.hitPick) !== 'random' || isPureCfg(c) || ((d.state || {}).round ?? -1) > 0 ? [] : myEntries(d).map(e => A[e]).filter(Boolean); }
const gotKey = (eid, G) => eid + '/' + G.join('|');
function gotSay(eid, d) { const G = gotMine(d); if (G.length && LS('sbGotSaid') !== gotKey(eid, G) && !BRL.q.includes('lg_got')) { BRL.q.unshift('lg_got'); brPump(); } }   /* before any longer line still waiting: the owner may press Start right away */
async function gotPlay() { const G = cur ? gotMine(cur.data) : []; if (!G.length || LS('sbGotSaid') === gotKey(cur.eid, G)) return; const eid = cur.eid; await brQuiet(); if (!cur || cur.eid !== eid || (playing && !playing.practice)) return;   /* his turn is loading: the game's own first line says who he hits as */
  LS('sbGotSaid', gotKey(eid, G)); await brPlay0('lg_got'); if (!brVolOf() || SIM && !Q.get('brtest')) return;
  for (let i = 0; i < G.length; i++) { if (i && i === G.length - 1) await brClip('ph_and'); await brClip('name_' + G[i].toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')); } }
function drawGot(d, ev) { const b = $('gotBox'); if (!b) return; const G = ev.status === 'open' ? gotMine(d) : [], h = G.length ? '⚾ Your hitter' + (G.length > 1 ? 's' : '') + ': <b>' + G.map(x => esc(dn(x)) + bh(x)).join(', ') + '</b>' : '';
  if (b.__h !== h) { b.__h = h; b.innerHTML = h; } show('gotBox', !!h); }
/* stillplay 2026-12-26 (DW): a player who loses but still has games hears it (once per lost game), and a box on the event page says it for players with the sound off.
   Same rule on the game page for a phone's last hitter: advSay in phoneturn.js. The rule itself is cpStill in compass.js. */
const BR_STILL = {}; { const A = 'You lost that one, but you have ';   /* DW's wording 2026-12-27 */
  for (const [k, t] of [['double', 'losers'], ['drop', 'consolation'], ['compass', 'compass']]) BR_STILL['lg_still_' + k] = A + 'at least one more game in the ' + t + ' bracket.';
  BR_STILL.lg_still_more = A + 'more games in the round robin.'; for (let n = 1; n <= 15; n++) BR_STILL['lg_still_' + n] = A + n + ' more game' + (n > 1 ? 's' : '') + ' in the round robin.'; }
Object.assign(BR_TXT, BR_STILL);
/* bracket type 2026-12-27 (DW: "I was in a compass bracket and it never said i was in a compass bracket"): said once to each player before the start. If he came in too late to hear it,
   the game says it with his first turn's intro, before the pitcher starts (typeIntro). sbTypeSaid = event/type, so a reload doesn't repeat it and a type changed by the maker is said again.
   js/brphrases.js turns the first sentence into the whole clip in the game: keep both the same. */
const BR_TYPE = { lg_type_compass: 'This is a compass bracket. Win or lose, you keep hitting for a place.', lg_type_double: "This is a double elimination bracket. Lose once, and you drop to the losers bracket. Lose twice, and you're out.",
  lg_type_drop: 'This is a drop down bracket. Lose your first game, and you drop to the consolation bracket.', lg_type_single: "This is a single elimination bracket. Lose once, and you're out.", lg_type_rr: 'This is a round robin. Everybody hits against everybody once.' };
Object.assign(BR_TXT, BR_TYPE);
const typeOf = d => { const k = 'lg_type_' + ((d || {}).config || {}).fmt; return BR_TYPE[k] ? k : ''; }, typeKey = (eid, d) => eid + '/' + typeOf(d);
function typeSay(eid, d) { if (typeOf(d) && LS('sbTypeSaid') !== typeKey(eid, d)) brSay(typeOf(d)); }   /* marked as said in brPump, when it really starts */
let typeIn = '';   /* the turn whose intro has it (a game window that loads again asks again) */
function typeIntro() { if (!cur || !playing || playing.noWU || playing.practice || !typeOf(cur.data)) return ''; const key = typeKey(cur.eid, cur.data); if (LS('sbTypeSaid') === key && typeIn !== playing.key) return '';
  LS('sbTypeSaid', key); typeIn = playing.key; return ' ' + BR_TYPE[typeOf(cur.data)].split('.')[0] + '.'; }   /* the first sentence stands for the whole clip */
/* the bracket with the games of this round that are already decided on points filled in (no forfeit, no hit-off), like provWins but for every bracket type */
function stillCp(st, d) { const cp = JSON.parse(JSON.stringify(st.cp)), sc = (d.scores || {})[st.round] || {};
  if (st.status === 'hitting') for (const id of (cp.waves || [])[st.round] || []) { const m = cp.m[id]; if (!m || m.w != null || !m.A || !m.B || (st.gf && (st.gf[m.A] || st.gf[m.B])) || (st.eh && st.eh[id]) || (st.tb && (st.tb.mids || []).includes(id))) continue;
    const a = sc[m.A], b = sc[m.B]; if (a && b && a.done && b.done && PTS(a) !== PTS(b)) { m.w = PTS(a) > PTS(b) ? 0 : 1; if (st.flow) m.en = 9e15; } }
  CP.cpResolve(cp); return cp; }
function stillMine(d, ev) { const st = d.state || {}; if (!st.cp || st.mac || st.champ || ev.status !== 'running') return []; const cp = stillCp(st, d);
  return myEntries(d).map(u => { const s = CP.cpStill(cp, u); return { u, cp, s, begun: !!s && s.next.wv === st.round && !!((d.scores || {})[st.round] || {})[u] }; }).filter(x => x.s); }   /* begun = he is already hitting (or has hit) that next game */
function stillSay(eid, d, ev) { const st = d.state || {};
  for (const { s, begun } of stillMine(d, ev)) { const had = String(LS('sbStillSaid') || '').split('|'), key = 'm' + s.id; if (had[0] === eid && had.includes(key)) continue;
    if (!begun && playing && !playing.practice && !playing.ending && s.next.wv !== st.round) continue;   /* hitting with his other hitter: said after that turn */
    LS('sbStillSaid', (had[0] === eid ? had : [eid]).concat(key).join('|')); if (!begun && s.k) brSay(s.k); } }
function drawStill(d, ev) { const b = $('stillBox'), st = d.state || {}; if (!b) return; const L = stillMine(d, ev).filter(x => !x.begun), many = myEntries(d).length > 1;
  const h = L.map(({ u, cp, s }) => { const n = s.next, opp = n.A === u ? n.B : n.B === u ? n.A : null, br = n.br === 'L' ? ' You drop to the losers bracket.' : n.br === 'C' ? ' You drop to the Consolation bracket.' : '';
    const left = n.br === 'G' ? 'One more game, for the championship.' : s.min === s.max ? 'You still have <b>' + s.min + ' more game' + (s.min > 1 ? 's' : '') + '</b>.' : 'You still have <b>at least ' + s.min + ' more game' + (s.min > 1 ? 's' : '') + '</b>.';
    return '<div>⚾ ' + (many ? esc(dn((d.assign || {})[u] || '')) + ' lost, but is <b>not out!</b>' : 'You lost that one, but <b>you are not out!</b>') + br + ' ' + left + (n.g && !(st.flow && cp.kind === 'rr' && !n.op) ? ' Next: Game ' + n.g + (opp && opp !== CP.BYE ? ' against ' + esc(((d.players || {})[own(opp)] || {}).name || 'your next opponent') : '') + '.' : '') + ' Stay on this page.</div>'; }).join('');
  if (b.__h !== h) { b.__h = h; b.innerHTML = h; } show('stillBox', !!h); }
let brBusy = false; const BR_KEEP = ['lg_tied', 'lg_mac_you', 'lg_swing_ff', ...Object.keys(BR_STILL)];   /* DW 12-19: "when I load into a round I don't need to hear that I made it": made it / won are said when his game is decided, never as his next turn loads */   /* good news still said when his next turn opens right away (the start box holds the pitcher) */
async function brPump() { if (brBusy || BRL.tour) return; brBusy = true; try { while (BRL.q.length) { if (playing && !playing.practice) BRL.q = BRL.q.filter(k => BR_KEEP.includes(k) || (playing.ending && BR_OVER.includes(k))); if (!BRL.q.length) break; const k = BRL.q.shift(); if (/^lg_pick/.test(k) && !(cur && pickMine(cur.data))) continue;   /* he picked before it was his turn to be said */ if (k === 'lg_tied' && !(cur && cur.data && tiedNow(cur.data, myEntries(cur.data)))) continue; if (k === 'lg_got') { await gotPlay(); continue; } if (k === 'lg_rules') { await rulesSay(); continue; } if (BR_TYPE[k]) { if (!cur || typeOf(cur.data) !== k || LS('sbTypeSaid') === typeKey(cur.eid, cur.data)) continue; LS('sbTypeSaid', typeKey(cur.eid, cur.data)); } if (k === 'lg_swing_ff' && !swffStill()) continue;   /* DW 12-21: a warning queued earlier is dropped once he is loading in or has swung */ if ((k === 'lg_round_done' || k === 'lg_round_wait') && !brRoundOpen()) continue; await brPlay(k); } } finally { brBusy = false; } }
const brDay = () => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date()); } catch (e) { return new Date().toDateString(); } };
const brOnceDay = k => { const kk = 'sbBr_' + k; if (LS(kk) === brDay()) return false; LS(kk, brDay()); return true; };
/* volume slider + mute + tour button (lobby top bar and event top bar) */
function brCtl() { const w = document.createElement('span'); w.className = 'brCtl'; w.title = "Brodie the announcer: volume, mute, and a tour of the lobby";
  w.innerHTML = '<span style="font-weight:700">🔊 Brodie</span> <input type="range" min="0" max="100" step="5" class="brVol" aria-label="Brodie volume"> <button class="brMute" type="button"></button> <button class="brTourB" type="button">▶ Tour</button>';
  const sync = () => document.querySelectorAll('.brCtl').forEach(c => { c.querySelector('.brVol').value = String(Math.round((parseInt(LS('sbBrodieVol') ?? '80', 10) || 0))); c.querySelector('.brMute').textContent = LS('sbBrodieMute') === '1' ? '🔇 Unmute' : 'Mute'; c.classList.toggle('muted', LS('sbBrodieMute') === '1'); });
  w.querySelector('.brVol').addEventListener('input', e => { LS('sbBrodieVol', e.target.value); if (+e.target.value > 0 && LS('sbBrodieMute') === '1') LS('sbBrodieMute', null); if (BRL.cur) BRL.cur.volume = brClipV(); sync(); });
  w.querySelector('.brMute').addEventListener('click', () => { LS('sbBrodieMute', LS('sbBrodieMute') === '1' ? null : '1'); if (BRL.cur) BRL.cur.volume = brClipV(); sync(); });
  w.querySelector('.brTourB').addEventListener('click', () => { if (cur) evTour(); else brTour(); });
  setTimeout(sync, 0); return w; }
{ const st = document.createElement('style'); st.textContent = '.brCtl{display:inline-flex;align-items:center;gap:6px;font-size:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,209,58,.45);border-radius:10px;padding:4px 10px;margin:0 8px;white-space:nowrap}.brCtl .brVol{width:90px;accent-color:#ffd13a}.brCtl button{padding:3px 9px;font-size:13px}.brCtl.muted .brVol{opacity:.4}'
    + '.brGlow{outline:4px solid #ffd13a!important;outline-offset:4px;border-radius:8px;position:relative;z-index:30}.brGlow::after{--gl:0 0 22px 8px rgba(255,209,58,.55);animation-duration:1s}'
    + '#brCap{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9000;max-width:min(760px,92vw);background:#0f1722;border:2px solid #ffd13a;border-radius:12px;padding:10px 14px 10px 16px;color:#fff;font-size:17px;box-shadow:0 10px 30px rgba(0,0,0,.6);display:flex;gap:12px;align-items:center}#brCap b{color:#ffd13a}#brCap button{flex:none}';
  document.head.appendChild(st);
  try { const a = $('acctWrap'); if (a) a.before(brCtl()); } catch (e) { }
  try { const t = document.querySelector('#vEvent .top'), l = $('leave'); if (t) (l && l.parentElement === t ? l : null) ? l.after(brCtl()) : t.appendChild(brCtl()); } catch (e) { } }
/* the guided tours: each control glows while Brodie talks about it, with the words on screen; Skip stops it */
function brCap(txt, stop) { let c = $('brCap'); if (!txt) { if (c) c.remove(); return; } if (!c) { c = document.createElement('div'); c.id = 'brCap'; document.body.appendChild(c); }
  c.innerHTML = '<div style="flex:1"><b>Brodie:</b> ' + esc(txt) + '</div><button type="button" id="brSkip">Skip tour ✕</button>'; $('brSkip').onclick = stop; }
async function runTour(steps, tag) { if (BRL.tour) return; const T = BRL.tour = { stop: false }; BRL.q = []; try { if (BRL.cur) BRL.cur.pause(); } catch (e) { }
  const stop = () => { T.stop = true; try { if (BRL.cur) BRL.cur.pause(); } catch (e) { } };
  try { for (const [key, sel] of steps) { if (T.stop || (playing && !playing.practice)) break; if (window.__sndsMenu) __sndsMenu(key === 't15'); const el = sel ? secSpot(document.querySelector(sel)) : null; if (sel && (!el || !el.offsetParent)) continue;
      document.querySelectorAll('.brGlow').forEach(x => x.classList.remove('brGlow')); if (el) { el.classList.add('brGlow'); try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { } }
      brCap(BR_TXT[key], stop); await brPlay(key); if (!brVolOf()) await new Promise(r => setTimeout(r, 1500 + BR_TXT[key].length * 55)); }
  } finally { document.querySelectorAll('.brGlow').forEach(x => x.classList.remove('brGlow')); brCap(null); if (window.__sndsMenu) __sndsMenu(false); BRL.tour = null; window.__brTourDone = (window.__brTourDone | 0) + 1; brPump(); } }
/* touronce 2027-01-01 (DW: "Don't give the tour to each person more than once ever."): "had it" was kept only in the browser, so a browser that forgets (cookies cleared, another device, private window)
   played both tours again. Now it is on the account too: users/<uid>/timing/tour = {l: lobby tour, e: event tour}. Who signed up before TOUR_T has had them. Not sure (no answer) = no tour, asked again after 30 s.
   The Tour button always plays. tourDue: true = play it, null = not known yet, false = had it. */
const TOUR_T = Date.UTC(2027, 0, 1, 17, 50), TOUR = { uid: '', due: null, busy: false, next: 0 }, TOUR_LS = { l: 'sbTourDone', e: 'sbEvTourDone' };
function tourDue(k) { if (LS(TOUR_LS[k])) return false; const u = me.uid; if (TOUR.uid !== u) Object.assign(TOUR, { uid: u, due: null, busy: false, next: 0 });
  if (TOUR.due) return TOUR.due[k]; if (TOUR.busy || Date.now() < TOUR.next) return null; TOUR.busy = true;
  Promise.all([get(ref(db, 'users/' + u + '/at')), get(ref(db, 'users/' + u + '/timing/tour'))]).then(([a, t]) => { if (TOUR.uid !== u) return; const isNew = a.val() >= TOUR_T, had = t.val() || {}; TOUR.due = { l: isNew && !had.l, e: isNew && !had.e };
    for (const x in TOUR_LS) if (!TOUR.due[x]) LS(TOUR_LS[x], '1'); }).catch(e => { TOUR.next = Date.now() + 30000; console.warn('tour', e); }).finally(() => { if (TOUR.uid === u) TOUR.busy = false; });
  return null; }
function tourHad(k) { LS(TOUR_LS[k], '1'); if (TOUR.due) TOUR.due[k] = false; if (me && me.uid) dbRetry(() => set(ref(db, 'users/' + me.uid + '/timing/tour/' + k), Date.now())).catch(e => console.warn('tour save', e)); }
function brTour() { tourHad('l'); BRL.said.welcome = 1;
  runTour([['t1', null], ['t2', '#hrPrac'], ['t3', '#newEv'], ['t4', '#evList'], ['t5', '#offPromo'], ['t6', '#leadBtn'], ['t7', '#onTg'], ['t8', '#lChat'], ['t10', '#howTo'], ['t11', '#wnLink'], ['t12', '#report'], ['t13', '#suggest'], ['t14', '#acctBtn'], ['t15', '#vLobby .brCtl']], 'lobby'); }
function evTour() { tourHad('e');
  runTour([['e1', '#board'], ['e2', '#bracket'], ['e3', '#chat'], ['e4', '#leave']], 'event'); }
/* what's going on: checked every second */
let brEv = null;
setInterval(() => { try {
  if (BG || !me || !me.uid || SIM && !Q.get('brtest')) return;
  const modalUp = [...document.querySelectorAll('.modal')].some(m => m.offsetParent && !m.classList.contains('hide'));
  const lobbyOn = $('vLobby') && !$('vLobby').classList.contains('hide') && !cur;
  if (lobbyOn) { brEv = null; if (modalUp || BRL.tour) return;
    { const due = tourDue('l'); if (due) { brTour(); return; } if (due === null && TOUR.busy) return; }
    if (brOnceDay('welcome')) brSay('lg_welcome', 'welcome');
    if (brIsPhone() && brOnceDay('phone')) { if (!IN_APP) brSay('lg_phone', 'phone'); else if (sessionStorage.getItem('sbInAppSaid') !== '1' && LS('sbInAppNever') !== '1') brSay(IOS ? 'lg_inapp_ios' : 'lg_inapp_and', 'phone'); }   /* inappbox 2026-12-31: inside Facebook he says the steps for there, unless the box already did */   /* DW 12-19: remind phone users to type the address (not a Facebook link) and add it to the home screen */
    BRL.lobbyAt = BRL.lobbyAt || Date.now(); if (Date.now() - BRL.lobbyAt > 60000 && brOnceDay('practice')) brSay('lg_practice', 'practice');
    try { const hm = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).format(new Date()).split(':').map(Number); if (hm[0] === 20 && hm[1] >= 30 && brOnceDay('official')) brSay('lg_official', 'official'); } catch (e) { }
    return; }
  BRL.lobbyAt = 0; if (!cur || !cur.ev || !cur.data) return; const eid = cur.eid, ev = cur.ev, d = cur.data, st = d.state || {}, pl = d.players || {};
  if (!brEv || brEv.eid !== eid) brEv = { eid, at: Date.now(), r: st.round ?? -1, m: {}, s: {}, al: st.alive && (st.round | 0) > 0 ? myEntries(d).some(e => st.alive.includes(e)) : undefined };   /* already out when he arrives: no missed-cut call later */
  const S = brEv.s, once = k => { if (S[k]) return false; S[k] = 1; return true; };
  if (Date.now() - brEv.at < 1500 || modPeek === eid) return;
  const inEv = !!pl[me.uid] || myEntries(d).length > 0, isHost = ev.host === me.uid, mine = myEntries(d);
  if (ev.status === 'open') {
    /* picktime 2026-12-25 (DW): Brodie reminds a player who has not picked his hitter: when he comes in, again after 25 seconds, and when it is about to start.
       The long lines (hourly, ball and wind, the tour) wait until he has picked, or 12 seconds. */
    const toPick = inEv && pickMine(d), hostP = isHost && !hrAutoHost(), wait = toPick && Date.now() - brEv.at < 12000;
    if (toPick && pickBusy(st) && once('pickNow')) { S.pick = S.pick2 = 1; BRL.q = BRL.q.filter(k => !/^lg_pick/.test(k)); BRL.q.unshift('lg_pick_now'); brPump(); }
    else if (toPick && !hostP && !S.first && once('pick')) brSay('lg_pick');
    else if (toPick && Date.now() - brEv.at > (hostP ? 7000 : 25000) && once('pick2')) brSay('lg_pick_rem');
    if (!S.first && (!wait || hostP)) { S.first = 1; if (ev.hourly && ev.status === 'open') brSay('lg_hourly', 'hourly_' + eid); else if (isHost && !hrAutoHost()) brSay('lg_host'); else if (inEv && !S.pick) brSay('lg_joined'); }   /* DW 12-21: an open event can still be joined, so never "Sorry ... you can't join" here (he heard it right after creating one) */
    if (inEv && !wait && S.first) typeSay(eid, d);
    if (inEv && !wait && once('hotw')) brJoinWarn(eid, (d.config || {}).setup);   /* DW 12-21: warn on entering about a hotter ball than the field's own or wind over 5 mph */
    if (d.draft && !d.draft.done && !d.assign && inEv && once('draft')) { const D = draftState(d); brSay(D && D.turn && own(D.turn) !== me.uid && D.seq.some(e => own(e) === me.uid && !D.got[e]) ? 'lg_prepick' : 'lg_draft'); }   /* DW 12-22: Brodie tells the players waiting in line they can pre-pick; the one on the clock hears the old line */
    if (inEv && !toPick && !modalUp && !BRL.tour && !S.evTour && Date.now() - brEv.at > 4000) { const due = tourDue('e'); if (due !== null) S.evTour = 1; if (due) evTour(); }
    if (inEv && gotMine(d).length) { S.gotAt = S.gotAt || Date.now(); if (Date.now() - S.gotAt > 1900 && once('got')) gotSay(eid, d); }   /* 2 seconds later: Start hands out missing hitters a moment before the round begins, and then the game says it */
    if (inEv && Date.now() - brEv.at > 25000 && once('chat') && brOnceDay('chattip')) brSay('lg_chat_tip');
    return; }
  if (!S.first) { S.first = 1; if (!inEv && ev.status === 'running') brSay('lg_too_late'); }
  /* fwwatch 2026-12-25 (DW): "it did not play the fireworks at the end of the 9 pm official". He hosted without playing, and only players got them. Now everyone
     who had the event open while it was running sees them: a host who isn't playing, and anyone watching. Same wait for the saved champion as below. */
  if (ev.status === 'running') S.run = 1;
  if (!inEv || !mine.length) { if (S.run && ev.status === 'done' && st.status === 'done' && st.champ && once('done')) champFireworks(d, st); return; }
  const r = st.round ?? -1;
  if (ev.status === 'running' && r === 0 && once('start') && Date.now() - brEv.at < 60000) { brSay(st.cp && ((st.cp.waves || [])[0] || []).length && !((st.cp.waves || [])[0] || []).some(id => { const m = st.cp.m[id]; return m && mine.some(e => m.A === e || m.B === e); }) ? (BRL.byeAt = Date.now(), gotSay(eid, d), 'lg_bye') : 'lg_start'); if (Date.now() - (BRL.byeAt || 0) < 2000) typeSay(eid, d); }   /* sits out round 1: said here, everyone else hears it in the game's intro */   /* DW 12-19: a bye says so instead of 'the derby is starting' */
  /* forfeit */
  if (st.gf && mine.some(e => st.gf[e]) && once('gf' + skOf(st))) brSay('lg_forfeit');
  /* my round is done, others still going */
  const sc = (d.scores || {})[skOf(st)] || {}; if (!playing && ev.status === 'running' && !st.mac && mine.every(e => !sc[e] || sc[e].done) && mine.some(e => sc[e] && sc[e].done) && st.status === 'hitting' && brRoundOpen() && once('rd' + skOf(st))) brSay(roundDom(sc, mine) ? 'lg_round_done' : 'lg_round_wait');   /* DW 12-20: "I don't want to hear good round unless I dominated" */   /* DW 12-19: it said 'waiting for the others' when he was the last one and the champion was already up */
  /* advsay 2026-12-25: said as soon as the round is decided. It used to wait for the next round to start, and by then his next turn was loading, which drops the line. */
  { const go = brEv.cut !== r && !(playing && !playing.ending) ? cutNow(d, st, ev) : null;
    if (go) { brEv.cut = r; if (mine.some(e => (st.alive || []).includes(e)) && LS('sbCutSaid') !== eid + '/' + r) { const inNow = mine.some(e => go.includes(e)); brSay(inNow ? 'lg_made_cut' : 'lg_missed_cut'); window.__brCut = (window.__brCut || []).concat(inNow ? 'made' : 'missed'); } } }
  if (st.cp) { const cp = st.cp; stillSay(eid, d, ev);
    /* DW 12-19: say "you won" as soon as both hitters in his game are done and the scores differ (before the round ends) */
    if (!st.mac && !st.tb && cp.kind !== 'compass') for (const id of (cp.waves || [])[st.round] || []) { const m = cp.m[id]; if (!m || m.w != null || m.bye || !m.A || !m.B) continue; const me1 = mine.find(e => m.A === e || m.B === e); if (!me1) continue;
      const a = sc[m.A], b = sc[m.B]; if (!a || !b || !a.done || !b.done || PTS(a) === PTS(b) || (st.gf && (st.gf[m.A] || st.gf[m.B]))) continue; const k = 'm' + m.id; if (LS('sbCutSaid') === eid + '/' + k) brEv.m[k] = 1;   /* a phone said it on the game page */ if (brEv.m[k] || (playing && !playing.ending)) continue; brEv.m[k] = 1;   /* said once he is back at the bracket */
      if ((PTS(a) > PTS(b) ? m.A : m.B) === me1) { try { const c2 = JSON.parse(JSON.stringify(cp)); c2.m[m.id].w = PTS(a) > PTS(b) ? 0 : 1; CP.cpResolve(c2); if (!moreGames(c2, me1)) continue; } catch (e) { } brSay('lg_won_match'); continue; }   /* DW 12-20: won the final = no 'on to the next round' (the champion call comes instead) */
      /* DW 12-19: a loss is said right away too: out here, still playing in stillSay */
      if (cp.kind === 'rr') continue; try { const c2 = JSON.parse(JSON.stringify(cp)); c2.m[m.id].w = PTS(a) > PTS(b) ? 0 : 1; CP.cpResolve(c2); if (outIn(c2, me1)) brSay('lg_out'); } catch (e) { } }
    for (const m of cp.m || []) { const me1 = mine.find(e => m.A === e || m.B === e); if (!me1 || m.w == null) continue; const k = 'm' + m.id; if (brEv.m[k]) continue; brEv.m[k] = 1; if (Date.now() - brEv.at < 3000) continue;   /* only results that happen while he is here */
      const won = (m.w === 0 ? m.A : m.B) === me1, eid0 = eid;
      setTimeout(() => { try { if (!cur || cur.eid !== eid0) return; const st2 = (cur.data || {}).state || {}; if (cur.ev.status === 'done' || st2.champ || st2.mac) return;   /* the final: champ / derby over is said instead */
        const cp2 = st2.cp || cp; if (m.bye) { if (!m.reset && Date.now() - (BRL.byeAt || 0) > 120000) { BRL.byeAt = Date.now(); brSay('lg_bye'); } return; } if (won) { if (cp2.kind !== 'compass' && moreGames(cp2, me1)) brSay('lg_won_match'); } else if (cp2.kind !== 'rr' && outIn(cp2, me1)) brSay('lg_out'); } catch (e) { } }, 3000); }
    if (tiedNow(d, mine) && !playing && once('tb' + skOf(st) + JSON.stringify(Object.keys(st.eh || {})))) brSay('lg_tied');
  } else if (st.tb && st.tb.top && tiedNow(d, mine) && once('tbr' + skOf(st))) { brSay('lg_tied');   /* DW 12-21: Brodie calls the championship hit-off */
  } else if (r !== brEv.r) { const was = brEv.r, wasIn = brEv.al !== false, alive = st.alive || [], nowIn = mine.some(e => alive.includes(e)); brEv.r = r; brEv.al = nowIn;
    /* DW 2026-12-18: "It should only do that the first time you get knocked out": missed-cut only when he was still in the round before */
    if (was >= 0 && r > was && !st.mac && wasIn && brEv.cut !== was) { brSay(nowIn ? 'lg_made_cut' : 'lg_missed_cut'); window.__brCut = (window.__brCut || []).concat(nowIn ? 'made' : 'missed'); } }
  let champMe = !!(st.champU && own(st.champU) === me.uid); try { if (!champMe && ev.status === 'done') { const pl1 = finalPlaces(d, st); champMe = mine.some(e => pl1[e] === 1); } } catch (e) { }
  if (st.mac && once('mac')) brSay(champMe ? 'lg_mac_you' : 'lg_mac');
  if (st.cutBy && !st.cp && st.cutBy.i >= 2 && once('cutby' + st.cutBy.r) && Date.now() - brEv.at > 3000) brSay('lg_tie_next');   /* DW 12-21 */
  if (ev.status === 'done' && st.tieBy && !st.cp && once('tieby') && Date.now() - brEv.at > 3000) brSay('lg_tie_next');   /* DW 12-21 */
  /* DW 12-22: "it showed WW as winner with the fireworks but he finished 2nd": right after a turn the event says done up to a second before its
     results arrive (evSnap), so wait for the saved champion. After 15 s without one, only 'derby over' is said. */
  if (ev.status === 'done') { S.doneAt = S.doneAt || Date.now(); const ok = st.status === 'done' && st.champ != null;
    if ((ok || Date.now() - S.doneAt > 15000) && once('done') && Date.now() - brEv.at > 3000) { brSay(ok && champMe && !st.mac ? 'lg_champ' : 'lg_over'); try { if (ok) champFireworks(d, st); } catch (e) { } } }
} catch (e) { } }, 1000);

/* ---------- DW 2026-12-18: "For the official 9 pm eastern tournaments that I host can you make it so I can talk to everyone in the lobby?" + "just me".
   Walkie-talkie: only the owner gets the 📣 button. Click, talk (up to 30 s), click Send: the clip goes to bcast/<key> (rules: owners only) and
   plays for everyone in the lobby or on an event page. Someone hitting an event turn hears it when the turn ends (kept 3 min). Brodie waits while DW talks. */
const BC = { rec: null, t0: 0, timer: null, seen: {}, q: [], first: true, busy: false, sending: false, cur: null, cancel: false };
const BC_MAX = 30;
/* the first key Firebase could give something saved at this moment (its keys start with the time) */
function keyAt(t) { const C = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz'; let k = ''; for (let i = 0; i < 8; i++) { k = C[t % 64] + k; t = Math.floor(t / 64); } return k; }
function bcDraw() { document.querySelectorAll('.bcCtl').forEach(w => { const b = w.querySelector('.bcGo'), x = w.querySelector('.bcX');
    if (BC.rec) { const t = Math.floor((Date.now() - BC.t0) / 1000); b.textContent = '■ Send to everyone (' + t + ' / ' + BC_MAX + ' s)'; b.className = 'bcGo red'; x.style.display = ''; }
    else { b.textContent = BC.sending ? 'Sending…' : '📣 Talk to everyone'; b.className = 'bcGo'; x.style.display = 'none'; } }); }
function bcCtl() { const w = document.createElement('span'); w.className = 'bcCtl'; w.title = 'DW only: talk to everyone in the lobby. Click, talk, then click Send.';
  w.innerHTML = '<button type="button" class="bcGo"></button> <button type="button" class="bcX" style="display:none" title="Throw this one away">✕</button>';
  w.querySelector('.bcGo').onclick = () => { if (BC.rec) bcStop(false); else if (!BC.sending) bcStart(); };
  w.querySelector('.bcX').onclick = () => bcStop(true); return w; }
async function bcStart() { if (BC.rec) return; let s;
  if (!navigator.mediaDevices || !window.MediaRecorder) { alert('This browser cannot record. Use Chrome or Edge.'); return; }
  try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { alert('Allow the microphone (the icon at the right of the address bar) to talk to everyone.'); return; }
  const mt = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  const r = new MediaRecorder(s, mt ? { mimeType: mt, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 }), chunks = [];
  r.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  r.onstop = () => { s.getTracks().forEach(t => t.stop()); if (BC.cancel) { BC.cancel = false; return; } bcSend(new Blob(chunks, { type: r.mimeType || mt || 'audio/webm' })); };
  r.start(250); BC.rec = r; BC.t0 = Date.now(); clearInterval(BC.timer); BC.timer = setInterval(() => { if (BC.rec && Date.now() - BC.t0 >= BC_MAX * 1000) bcStop(false); bcDraw(); }, 250); bcDraw(); }
function bcStop(cancel) { if (!BC.rec) return; BC.cancel = !!cancel; clearInterval(BC.timer); const r = BC.rec; BC.rec = null; try { r.stop(); } catch (e) { } bcDraw(); }
async function bcSend(b) { if (!b || b.size < 600) return; BC.sending = true; bcDraw();
  try { const d = await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = rej; f.readAsDataURL(b); });
    if (d.length > 400000) throw new Error('too long');
    const k = push(ref(db, 'bcast')).key; BC.seen[k] = 1;
    const e = bcEid(); if (!e) throw new Error('not official');
    await set(ref(db, 'bcast/' + k), { a: d, u: me.uid, by: me.name, e, at: serverTimestamp() });
    let ks = []; try { ks = JSON.parse(LS('sbBcKeys') || '[]'); } catch (e) { } ks.push(k); while (ks.length > 3) remove(ref(db, 'bcast/' + ks.shift())).catch(() => { }); LS('sbBcKeys', JSON.stringify(ks));
    setTimeout(() => { remove(ref(db, 'bcast/' + k)).catch(() => { }); }, 120e3);   /* bcnew: everyone here has it by now; a player who is hitting keeps his own copy until his turn ends */
    bcToast('📣 Sent. Everyone in this event hears it now.');
  } catch (e) { bcToast(String(e && e.message).includes('not official') ? 'Only works inside your Official event.' : String(e && e.message).includes('too long') ? 'Too long to send. Keep it under 30 seconds.' : 'Could not send (the new Firebase rules are not published yet).'); }
  BC.sending = false; bcDraw(); }
function bcToast(t) { let c = $('bcToast'); if (!c) { c = document.createElement('div'); c.id = 'bcToast'; document.body.appendChild(c); } c.textContent = t; c.style.display = ''; clearTimeout(c.__t); c.__t = setTimeout(() => { c.style.display = 'none'; }, 4000); }
function bcSnap(s) { const v = s.val() || {}, E = Object.entries(v);
  if (BC.first) E.slice(0, -1).forEach(([k]) => { BC.seen[k] = 1; });   /* on arrival: only the newest */
  for (const [k, m] of E) { if (BC.seen[k]) continue; BC.seen[k] = 1;
    if (!m || typeof m.a !== 'string' || m.u === (me && me.uid) || !m.e || !cur || cur.eid !== m.e) continue;   /* DW: only inside his Official event */
    if (BC.first && !(typeof m.at === 'number' && Math.abs(Date.now() - m.at) < 45000)) continue;   /* on arrival: only a clip from the last 45 s */
    BC.q.push({ k, a: m.a, by: m.by || 'DW', e: m.e, t: Date.now() }); }
  BC.first = false; bcPump(); }
window.__bcSnap = bcSnap;
async function bcPump() { if (BC.busy) return; BC.busy = true;
  try { while (BC.q.length) { BC.q = BC.q.filter(c => Date.now() - c.t < 180000 && cur && cur.eid === c.e); if (!BC.q.length) break;
      if (playing && !playing.practice) { await new Promise(r => setTimeout(r, 1500)); continue; }   /* hitting: after the turn */
      const c = BC.q.shift(); await brQuiet(8000); await bcPlay(c); } } finally { BC.busy = false; } }
function bcPlay(c) { return new Promise(res => { let done = false; const fin = () => { if (done) return; done = true; bcCap(null); BC.cur = null; res(); };
    try { const a = brAudio(c.a); a.volume = 1; BC.cur = a; window.__bcLog = (window.__bcLog || []).concat(c.k).slice(-20);
      a.addEventListener('ended', fin); a.addEventListener('error', () => { bcCap('📣 ' + c.by + ' talked to everyone, but this browser could not play it.'); setTimeout(fin, 5000); });
      bcCap('📣 <b>' + esc(c.by) + '</b> is talking to everyone…', fin);
      const p = a.play(); if (p && p.catch) p.catch(() => { bcCap('📣 <b>' + esc(c.by) + '</b> talked to everyone. <button type="button" id="bcPlayB">▶ Play</button>', fin); const pb = $('bcPlayB'); if (pb) pb.onclick = () => { a.play().catch(() => { }); bcCap('📣 <b>' + esc(c.by) + '</b> is talking to everyone…', fin); }; });
      setTimeout(fin, (BC_MAX + 15) * 1000);
    } catch (e) { fin(); } }); }
function bcCap(html, stop) { let c = $('bcCap'); if (!html) { if (c) c.remove(); return; } if (!c) { c = document.createElement('div'); c.id = 'bcCap'; document.body.appendChild(c); }
  c.innerHTML = '<div style="flex:1">' + html + '</div>' + (stop ? '<button type="button" id="bcStopB" title="Stop">✕</button>' : '');
  const sb = $('bcStopB'); if (sb) sb.onclick = () => { try { BC.cur && BC.cur.pause(); } catch (e) { } stop(); }; }
{ const st = document.createElement('style'); st.textContent = '.bcCtl{display:inline-flex;gap:4px;margin:0 6px}.bcCtl .bcGo{font-weight:700;background:#1d6b3a;border-color:#3fbf6a}.bcCtl .bcGo.red{background:#b3261e;border-color:#ff6b5e}.bcCtl .bcGo.red::after{--gl:0 0 22px 8px rgba(255,209,58,.55);animation-duration:1s}'
    + '#bcCap{position:fixed;left:50%;top:calc(env(safe-area-inset-top, 0px) + 14px);transform:translateX(-50%);z-index:9001;max-width:min(640px,92vw);background:#0f1722;border:2px solid #3fbf6a;border-radius:12px;padding:8px 12px 8px 16px;color:#fff;font-size:17px;box-shadow:0 10px 30px rgba(0,0,0,.6);display:flex;gap:12px;align-items:center}#bcCap b{color:#7dffa8}'
    + '#bcToast{position:fixed;left:50%;top:calc(env(safe-area-inset-top, 0px) + 14px);transform:translateX(-50%);z-index:9002;background:#1d6b3a;color:#fff;border-radius:10px;padding:8px 14px;font-size:16px;box-shadow:0 8px 24px rgba(0,0,0,.5)}';
  document.head.appendChild(st); }
/* DW 2026-12-18: "I only want it inside the OFFICIAL Events that I create": the button shows only on the event page of an Official event he made */
function bcEid() { const ev = cur && cur.ev; return amOwner && ev && ev.official && (ev.by || ev.host) === me.uid ? cur.eid : null; }
setInterval(() => { const show = !!bcEid() && !SIM;
  document.querySelectorAll('#vEvent .brCtl').forEach(c => { const has = c.previousElementSibling && c.previousElementSibling.classList.contains('bcCtl');
    if (show && !has) { c.before(bcCtl()); bcDraw(); } else if (!show && has) c.previousElementSibling.remove(); }); }, 1000);

/* DW 2026-12-18: "Allow moderators to delete chat comments by right clicking and selecting delete" (lobby chat and event chat; rules already let owner/mods delete) */
function chatMenuOff() { const m = $('chatDelMenu'); if (m) m.remove(); }
document.addEventListener('contextmenu', e => { const line = e.target.closest && e.target.closest('#lChat [data-cp], #chat [data-cp]'); if (!line || !amMod()) return;
  e.preventDefault(); chatMenuOff(); const p = line.dataset.cp, m = document.createElement('div'); m.id = 'chatDelMenu';
  m.style.cssText = 'position:fixed;z-index:9500;background:#0f1722;border:1px solid #ff6b5e;border-radius:8px;padding:4px;box-shadow:0 8px 24px rgba(0,0,0,.6);left:' + Math.min(e.clientX, innerWidth - 190) + 'px;top:' + Math.min(e.clientY, innerHeight - 50) + 'px';
  m.innerHTML = '<button type="button" class="red" style="padding:6px 12px;font-size:14px">🗑 Delete message</button>';
  m.querySelector('button').onclick = () => { chatMenuOff(); line.style.opacity = '.35'; remove(ref(db, p)).then(() => { window.__chatDel = (window.__chatDel || 0) + 1; }).catch(() => { line.style.opacity = ''; toast('Could not delete that message.'); }); };
  document.body.appendChild(m); });
document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('#chatDelMenu')) chatMenuOff(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') chatMenuOff(); });

/* DW 12-20: "In the moderators screen when its a problem put it in red so I distinguish it from a suggestions": problem reports (anything not starting "💡 SUGGESTION:") get red text, a red left bar and a "🆘 PROBLEM:" tag in Problem reports. */
/* DW 2026-12-18: "I should be able to respond to errors and suggestions and it sends them an email." The owner's ✉ Reply sends the answer to the
   sign-up sheet's Apps Script (SHEET_URL), which checks his Firebase sign-in is the owner and emails the player who sent that report. */
/* DW 2026-12-24: "when I hit email then make the button email/pm and it goes to both": one press sends the email and a private message. The two are
   sent on their own, so a player with no email on file still gets the message; pressing again after a failure only sends the half that did not go. */
function repReplyBox(b) { const box = b.parentElement.querySelector('.repBox'); if (box.innerHTML) { box.innerHTML = ''; return; }
  const rid = b.dataset.reply, u = b.dataset.u, name = b.dataset.n || '', about = b.dataset.t || ''; let mailed = false, pmed = false;
  box.innerHTML = '<textarea class="repTxt" rows="3" maxlength="3000" style="width:100%;margin-top:6px" placeholder="Your answer. This player gets it as an email and as a private message in the lobby."></textarea><div style="display:flex;gap:8px;align-items:center;margin-top:4px;flex-wrap:wrap"><button type="button" class="repSend" title="Sends your answer both ways: by email, and in a box only this player sees in the lobby">✉ Send Email/PM</button><button type="button" class="repCancel" title="Close without sending">Cancel</button><span class="repNote muted" style="font-size:13px"></span></div>';
  const ta = box.querySelector('.repTxt'), note = box.querySelector('.repNote'), go = box.querySelector('.repSend'); ta.focus();
  box.querySelector('.repCancel').onclick = () => { box.innerHTML = ''; };
  go.onclick = async () => { const text = ta.value.trim(); if (!text) { note.textContent = 'Type your answer first.'; return; }
    go.disabled = true; ta.readOnly = true; note.textContent = 'Sending…';
    const mail = async () => { if (mailed) return 'ok'; if (!SHEET_URL) return 'nosheet';
      try { const tok = await auth.currentUser.getIdToken(); const res = await fetch(SHEET_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'reply', tok, u, rid, text }) }); return (await res.text()).trim(); } catch (e) { return 'net'; } };
    const pm = async () => { if (pmed) return ''; try { await pmSend(u, name, text, about); return ''; } catch (e) { return pmErr(e); } };
    const [r, pe] = await Promise.all([mail(), pm()]); mailed = r === 'ok'; pmed = !pe;
    const M = { nosheet: 'the sheet link is not connected', noemail: 'this player has no email on file', notowner: 'only the owner account can email', noreport: 'that report is gone', auth: 'sign-in check failed, reload and try again', bad: 'the sheet refused it', net: 'could not reach the sheet' };
    const why = M[r] || r.slice(0, 60);
    if (mailed || pmed) { repSaveAns(rid, text.slice(0, 600)); repPulse(); window.__repSent = (window.__repSent || 0) + 1; }
    if (pmed && (mailed || r === 'noemail')) { box.innerHTML = '<div style="color:#7dffa8;font-size:13px;white-space:pre-wrap">✓ ' + (mailed ? 'Emailed and sent as a private message: ' : 'Sent as a private message (no email on file): ') + esc(text) + '</div>'; try { pmPanelDraw(); } catch (e) { } return; }
    go.disabled = false; if (!mailed && !pmed) ta.readOnly = false;   /* one half is out: the text stays as sent, so both halves say the same */
    note.textContent = (pmed ? '✓ Private message sent. Email not sent: ' + why : mailed ? '✓ Emailed. Private message not sent: ' + pe : 'Not sent. Email: ' + why + '. Private message: ' + pe) + '. Press Send to try ' + (mailed || pmed ? 'that part ' : '') + 'again.'; }; }

/* ---------- private messages (DW 2026-12-24: "Is there a way to pm people in the game so only they see the message when they come into the lobby") ----------
   pm/<player>/<id> = { f: sender uid, n: sender name, t: text, at, re?: the report it answers, r?: when he pressed OK }. The rules let only that player and the
   sender read it, and only moderators send. pmSent/<sender>/<id> is the sender's own list, so the Moderators box can show who has read what.
   The box opens on the main lobby page only: never on an event page, during a turn or in Hit Now. It stays until OK. */
const PM_MAX = 3000, pmErr = e => /permission/i.test(String((e && e.message) || e)) ? 'the new database rules are not published yet' : String((e && e.message) || e).slice(0, 80);
async function pmSend(u, n, text, about) { const id = push(ref(db, 'pm/' + u)).key, t = String(text).trim().slice(0, PM_MAX), re = String(about || '').trim().slice(0, 300);
  await update(ref(db), { ['pm/' + u + '/' + id]: { f: me.uid, n: me.name, t, at: serverTimestamp(), ...(re ? { re } : {}) }, ['pmSent/' + me.uid + '/' + id]: { u, n: n || '?', t, at: serverTimestamp() } }); return id; }
const pmHtml = t => esc(t).replace(/https:\/\/[^\s<]+[^\s<.,!?)]/g, x => '<a href="' + x + '" target="_blank" rel="noopener" style="color:#ffd13a">' + x + '</a>');
let pmIn = {}, pmFor = '', pmGot = '';   /* pmGot: '' while the messages load, 'ok', or 'err' */
function pmTick() { if (BG || SIM || !me || !me.uid || !me.name) return;
  if (pmFor !== me.uid) { const u = pmFor = me.uid; pmIn = {}; pmGot = ''; pmListDraw(); onValue(ref(db, 'pm/' + u), s => { if (u === me.uid) { pmIn = s.val() || {}; pmGot = 'ok'; pmListDraw(); pmTick(); } }, () => { if (u === me.uid) { pmGot = 'err'; pmListDraw(); } }); }
  const box = $('pmBox'), can = !playing && !cur && !hrPrac && !$('vLobby').classList.contains('hide'), L = Object.entries(pmIn).filter(([, m]) => m && m.t && !m.r).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
  if (!can || !L.length) { if (box) box.remove(); return; }
  if (box && L.some(([k]) => k === box.dataset.id)) { const w = box.querySelector('.pmMore'); if (w) w.textContent = L.length > 1 ? L.length - 1 + ' more after this one' : ''; return; }
  if (box) box.remove(); const [id, m] = L[0], b = document.createElement('div'); b.id = 'pmBox'; b.dataset.id = id; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Private message');
  b.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:16px';
  b.innerHTML = '<div style="background:#0f1722;border:2px solid #ffd13a;border-radius:14px;color:#fff;padding:18px 20px;width:min(500px,100%);max-height:88vh;display:flex;flex-direction:column;font:16px Barlow,system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.7)">' +
    '<div style="font-size:21px;font-weight:800;color:#ffd13a">✉ Private message from ' + esc(m.n || 'a moderator') + '</div><div class="muted" style="font-size:13px;margin:2px 0 10px">' + esc(new Date(m.at || Date.now()).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })) + ' · Only you can see this</div>' +
    '<div style="overflow:auto;overflow-wrap:anywhere">' + (m.re ? '<div style="border-left:3px solid #2f4a85;padding:2px 10px;margin-bottom:10px;color:#8fa3bf;font-size:14px;white-space:pre-wrap">You wrote: ' + esc(m.re) + '</div>' : '') + '<div class="pmText" style="white-space:pre-wrap;line-height:1.4">' + pmHtml(m.t) + '</div></div>' +
    '<div style="display:flex;align-items:center;gap:12px;margin-top:14px"><button class="go pmOk" style="padding:9px 34px;font-weight:800" title="I read it">OK</button><span class="muted pmMore" style="font-size:13px">' + (L.length > 1 ? L.length - 1 + ' more after this one' : '') + '</span></div></div>';
  b.querySelector('.pmOk').onclick = () => { m.r = Date.now(); b.remove(); set(ref(db, 'pm/' + pmFor + '/' + id + '/r'), serverTimestamp()).catch(() => { }); setTimeout(pmTick, 50); };
  document.body.appendChild(b); try { b.querySelector('.pmOk').focus({ preventScroll: true }); } catch (e) { } }
setInterval(() => { try { pmTick(); } catch (e) { } }, 1000);
/* My messages (DW 2026-12-26: "make it so they can read their pm's by clicking a button to see a list of them"): every private message sent to you, newest first, read or not */
function pmListDraw() { const L = Object.values(pmIn).filter(m => m && m.t).sort((a, b) => (b.at || 0) - (a.at || 0)), btn = $('myPm'), el = $('mMsgB');
  if (btn) btn.textContent = '✉ My messages' + (L.length ? ' (' + L.length + ')' : '');
  if (!el || $('mMsg').classList.contains('hide')) return;
  el.innerHTML = L.length ? L.map(m => '<div class="pmMsg" style="border-top:1px solid var(--line);padding:10px 0"><div>From <b>' + cuN(m.f, m.n || 'a moderator') + '</b> <span class="muted" style="font-size:13px">' + esc(new Date(m.at || Date.now()).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })) + '</span></div>' +
    (m.re ? '<div style="border-left:3px solid #2f4a85;padding:2px 10px;margin:6px 0;color:#8fa3bf;font-size:14px;white-space:pre-wrap">You wrote: ' + esc(m.re) + '</div>' : '') + '<div style="white-space:pre-wrap;line-height:1.4;margin-top:4px">' + pmHtml(m.t) + '</div></div>').join('')
    : '<div class="muted" style="padding:6px 0">' + (pmGot === 'ok' ? 'No messages yet. When a moderator sends you one, it shows here.' : pmGot === 'err' ? 'Could not load your messages. Reload the page to try again.' : 'Loading…') + '</div>'; }
function pmListOpen() { if (!$('mMsg')) { const m = document.createElement('div'); m.id = 'mMsg'; m.className = 'modal hide';
    m.innerHTML = '<div class="card" style="max-width:560px"><div style="display:flex;align-items:center;gap:10px"><h2 class="cond" style="flex:1;margin:0;font-size:24px">✉ My messages</h2><button id="mMsgX" title="Close">✕ Close</button></div><div class="muted" style="font-size:13px;margin:2px 0 8px">Private messages sent to you, newest first. Only you can see them here.</div><div id="mMsgB" style="overflow-wrap:anywhere"></div></div>';
    document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m) show('mMsg', false); }); $('mMsgX').onclick = () => show('mMsg', false); }
  show('mMsg'); pmListDraw(); }
{ const a = $('mySw'); if (a) { const b = document.createElement('button'); b.id = 'myPm'; b.textContent = '✉ My messages'; b.title = 'Read every private message sent to you'; b.onclick = pmListOpen; a.after(b); } }
/* moderators: click a name > ✉ Private message */
function pmCompose(u, n) { const old = $('mPm'); if (old) old.remove(); const m = document.createElement('div'); m.id = 'mPm'; m.className = 'modal hide';
  m.innerHTML = '<div class="card" style="max-width:500px"><h2 class="cond" style="font-size:24px">✉ Private message to ' + esc(n) + '</h2><div class="muted" style="margin:4px 0 8px">Only ' + esc(n) + ' sees it, in a box on the main lobby page. If he is not here now, he gets it the next time he comes in.</div><textarea id="pmTxt" rows="5" maxlength="' + PM_MAX + '" style="width:100%" placeholder="Type your message"></textarea><div style="display:flex;gap:8px;align-items:center;margin-top:8px"><button class="go" id="pmGo">Send</button><button id="pmNo" title="Close without sending">Cancel</button><span id="pmNote" class="muted" style="font-size:13px"></span></div></div>';
  document.body.appendChild(m); show('mPm'); $('pmTxt').focus(); $('pmNo').onclick = () => m.remove();
  $('pmGo').onclick = async () => { const t = $('pmTxt').value.trim(); if (!t) { $('pmNote').textContent = 'Type a message first.'; return; } $('pmGo').disabled = true; $('pmNote').textContent = 'Sending…';
    try { await pmSend(u, n, t); m.remove(); toast('Private message sent to ' + n + '.'); if ($('pmPanel')) pmPanelDraw(); } catch (e) { $('pmGo').disabled = false; $('pmNote').textContent = 'Not sent: ' + pmErr(e) + '.'; } }; }
/* the Private messages part of the 🛡 Moderators box: write one, and see who has read yours */
async function pmPanelDraw() { const el = $('pmPanel'); if (!el) return;
  if (!$('pmTo')) { el.innerHTML = '<div class="muted" style="margin-bottom:6px">Only that player sees it, the next time he is in the lobby. You can also click any name and pick ✉ Private message.</div><div style="display:flex;gap:8px"><input id="pmTo" list="pmNames" autocomplete="off" placeholder="Username" style="flex:1" title="The username exactly as it shows in the lobby"><datalist id="pmNames"></datalist><button class="go" id="pmToGo">Write message</button></div><div class="err" id="pmToErr"></div><div id="pmOut" style="margin-top:6px"></div>';
    prAll().then(P => { if ($('pmNames')) $('pmNames').innerHTML = Object.entries(P).filter(([u, p]) => u !== me.uid && p && p.name).map(([, p]) => '<option value="' + esc(p.name) + '">').join(''); }).catch(() => { });
    const go = async () => { const e = $('pmToErr'), k = ukey($('pmTo').value); e.textContent = ''; if (k.length < 2) { e.textContent = 'Type a username first.'; return; }
      try { const u = (await get(ref(db, 'usernames/' + k))).val(); if (!u) { e.textContent = 'No player has that username.'; return; } pmCompose(u, (await get(ref(db, 'users/' + u + '/name'))).val() || $('pmTo').value.trim()); } catch (x) { e.textContent = 'Could not look that up: ' + pmErr(x); } };
    $('pmToGo').onclick = go; $('pmTo').onkeydown = e => { if (e.key === 'Enter') go(); }; }
  try { const L = []; (await get(query(ref(db, 'pmSent/' + me.uid), limitToLast(20)))).forEach(x => { L.push([x.key, x.val()]); }); L.reverse();
    const st = await Promise.all(L.map(([k, x]) => get(ref(db, 'pm/' + x.u + '/' + k + '/r')).then(s => s.val(), () => null))), out = $('pmOut'); if (!out) return;
    const when = t => new Date(t || 0).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    out.innerHTML = L.length ? '<div class="muted" style="font-size:13px">Your last ' + (L.length === 1 ? 'message' : L.length + ' messages') + ':</div><div style="max-height:260px;overflow:auto">' + L.map(([k, x], i) => '<div class="pmRow" style="border-top:1px solid var(--line);padding:6px 0"><button data-pmdel="' + esc(k) + '" data-u="' + esc(x.u) + '" style="float:right;padding:2px 8px" title="' + (st[i] ? 'Remove it from this list' : 'Take it back before he reads it') + '">' + (st[i] ? 'Remove' : 'Take back') + '</button><b>' + cuN(x.u, x.n) + '</b> <span class="muted" style="font-size:12px">' + esc(when(x.at)) + '</span> ' + (st[i] ? '<span style="color:#7dffa8;font-size:13px">✓ Read ' + esc(when(st[i])) + '</span>' : '<span style="color:#ffd13a;font-size:13px">Not read yet</span>') + '<div style="white-space:pre-wrap;overflow-wrap:anywhere">' + esc(x.t) + '</div></div>').join('') + '</div>' : '';
    out.querySelectorAll('[data-pmdel]').forEach(b => b.onclick = () => { b.disabled = true; update(ref(db), { ['pm/' + b.dataset.u + '/' + b.dataset.pmdel]: null, ['pmSent/' + me.uid + '/' + b.dataset.pmdel]: null }).then(pmPanelDraw, e => { b.disabled = false; $('pmToErr').textContent = 'Could not remove it: ' + pmErr(e); }); });
  } catch (e) { const o = $('pmOut'); if (o) o.innerHTML = '<span class="muted">Your sent messages show here once ' + (/permission/i.test(String(e)) ? 'the new rules are published.' : 'the lobby reconnects.') + '</span>'; } }

/* DW 2026-12-19: "On griffith when someone picks it for a derby say 'Remember Griffith is built for lefties'": Brodie + a note under the field box (Create event, Hit Now) */
BR_TXT.lg_grif = "Remember, Griffith is built for lefties!";
function grifWatch(id) { const sel = $(id); if (!sel || sel.__grif) return; sel.__grif = 1;
  const note = document.createElement('div'); note.className = 'grifNote'; note.style.cssText = 'display:none;margin:4px 0;color:#ffd13a;font-weight:700'; note.textContent = '⚾ Remember: Griffith is built for lefties!'; sel.after(note);
  const upd = said => { const on = sel.value === 'grif'; note.style.display = on ? '' : 'none'; if (on && said && sel.__grifLast !== 'grif') brSay('lg_grif'); sel.__grifLast = sel.value; };
  sel.__grifUpd = upd; setInterval(() => upd(false), 1000); }
document.addEventListener('change', ev => { const t = ev.target; if (!t || (t.id !== 'cPark' && t.id !== 'prPark')) return; grifWatch(t.id); if (t.__grifUpd) t.__grifUpd(true); }, true);
setInterval(() => { try { grifWatch('cPark'); grifWatch('prPark'); } catch (e) { } }, 1000);

/* DW 12-19: drop a queued 'waiting for the others' line once the round or event is over */
function brRoundOpen() { try { const d = cur && cur.data, st = (d && d.state) || {}, ev = (cur && cur.ev) || {}; if (ev.status === 'done' || st.status !== 'hitting' || st.champ) return false; const sc = (d.scores || {})[skOf(st)] || {}, mg = st.flow ? (st.myGame != null ? st.cp.m[st.myGame] : null) : 0; if (mg === null) return false;   /* flow: only the hitter I face can keep me waiting */ return (mg ? [mg.A, mg.B] : st.alive || []).some(u => own(u) !== me.uid && !(sc[u] || {}).done && !gfIs(st, u)); } catch (e) { return true; } }

BR_TXT.lg_swing_ff = "Swing, or you'll forfeit!";
BR_TXT.lg_hourly = "This is an hourly OFFICIAL Derby, run by the game. It shows up five minutes before the hour, and starts by itself, right on the hour. It counts toward your Official rating, but it is not a qualifier for the Championship.";   /* DW 12-20 */
BR_TXT.lg_daily = "Welcome to the Daily Challenge! Everybody gets the same field, the same wind, the same hitter, and the same pitches today. You only get one shot. Don't miss your chance to let it fly.";
BR_FILE.lg_daily = 'lg_daily_rap1';   /* DW 12-21: rapped 'let it fly' take 1 over a beat. New file name for every change (Cloudflare keeps old ones) */
BR_TXT.dc_lead = "You're in the lead! That's the top score in today's Daily Challenge!"; BR_TXT.dc_place_more = "Your score is on the board. Check the leaderboard to see where you stand in today's Daily Challenge.";
["", "", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth", "twentieth"].forEach((o, n) => { if (o) BR_TXT['dc_place_' + n] = "Your score puts you in " + o + " place in today's Daily Challenge."; });
BR_TXT.lg_inapp_ios = "You're playing inside another app, and the game runs better outside of it. Tap the three dots at the top right, and open it in Safari. Then add it to your home screen, and it plays full screen. Or, play on a computer.";
BR_TXT.lg_inapp_and = "You're playing inside another app, and the game runs better outside of it. Tap the three dots at the top right, and open it in Chrome. Then add it to your home screen, and it plays full screen. Or, play on a computer.";
BR_TXT.lg_phone = "Playing on a phone? Type play dot D W slowpitch dot com into your browser. Don't play through a Facebook link. Then add it to your home screen, and it plays full screen.";
function brIsPhone() { try { const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone; return !standalone && (!!window.__lbMob || !!(window.matchMedia && matchMedia('(pointer: coarse)').matches)); } catch (e) { return false; } }

/* DW 2026-12-19: "Whoever hits the 100,000th home run post their username and what they did in the chat every half hour for the rest of the day".
   siteConfig/hrLive counts every event home run as it is hit (+1 each, transaction). The hitter whose +1 makes it 100,000 writes siteConfig/hr100k. */
const HR_GOAL = 100000; let HR_LIVE = null, HR100K = null; const hrWatch = setInterval(() => { if (!me || !me.uid) return; clearInterval(hrWatch); try { onValue(ref(db, 'siteConfig/hrLive'), s => { HR_LIVE = s.val(); }); onValue(ref(db, 'siteConfig/hr100k'), s => { HR100K = s.val(); try { drawLChat(); } catch (e) { } if (s.exists()) isOwner().then(ok => { if (ok) remove(ref(db, 'siteConfig/hr100k')).catch(() => { }); }); });   /* DW 12-20 "don't chat about the 100,000 home run anymore": an owner's lobby deletes the record, so lobbies still running old code stop showing the line too */ } catch (e) { } }, 1000);   /* after sign-in (siteConfig needs it) */   /* keeps the counter cached so a transaction's first guess is right */
function hrCount(eid, r, slot, hr, info) {
  return;   /* DW 12-20: 100,000th home run is over; stop counting */
  const k = 'sbHrC_' + eid + '_' + r + '_' + slot, had = Number(LS(k) || 0); if (!(hr > had) || HR_LIVE == null) return; LS(k, String(hr));
  for (let i = had; i < hr; i++) runTransaction(ref(db, 'siteConfig/hrLive'), v => v == null ? -1 : v < 0 ? undefined : v + 1, { applyLocally: false }).then(res => {
    if (!res.committed || res.snapshot.val() !== HR_GOAL) return;
    set(ref(db, 'siteConfig/hr100k'), { u: me.uid, n: me.name, h: info.h || '', ev: info.ev || '', eid, at: serverTimestamp() }).catch(() => { });
  }).catch(() => { });
}
/* oldclean 2026-12-19 (DW yes: "build and test the cleanup idea"): the owner's lobby deletes the play-by-play of events created more than 30 days
   ago (events/<eid>, eventData/<eid>, eventSecrets/<eid>, rp/<eid>). results/, Leaders, ratings (users, eloGot) and player stats are never touched.
   Once a day, up to 300 events a run, one at a time. Never an event that is still running and was active in the last 6 hours. */
async function oldClean() { try { if (!amOwner || (SIM && !Q.get('cleantest'))) return; const day = new Date().toISOString().slice(0, 10); if (LS('sbOldClean') === day && !Q.get('cleantest')) return;
  const cut = Date.now() + srvOff - (window.__lbCleanDays != null ? window.__lbCleanDays : 30) * 864e5;
  const s = await get(query(ref(db, 'events'), orderByChild('created'), endAt(cut), limitToFirst(300))); const ids = []; s.forEach(x => { const e = x.val() || {}; if (typeof e.created === 'number' && e.created <= cut) ids.push([x.key, e]); });
  let n = 0; for (const [eid, e] of ids) { if (e.status === 'running') { let hb = 0; try { hb = Number((await get(ref(db, 'eventData/' + eid + '/hb'))).val()) || 0; } catch (x) { } if (Date.now() + srvOff - hb < 6 * 3600e3) continue; }
    try { await remove(ref(db, 'eventData/' + eid)); await remove(ref(db, 'eventSecrets/' + eid)).catch(() => { }); await remove(ref(db, 'rp/' + eid)).catch(() => { }); await remove(ref(db, 'events/' + eid)); n++; } catch (x) { console.warn('oldclean', eid, x && x.message); }
    await new Promise(r => setTimeout(r, 150)); }
  window.__lbCleaned = n; LS('sbOldClean', day); } catch (e) { console.warn('oldclean', e); } }
setTimeout(() => { oldClean(); setInterval(oldClean, 3600e3); }, Q.get('cleantest') ? 8000 : 90000);
/* rpclean 2026-12-23 (DW: "clear saved pitches whenever you need to"): the saved pitches (rp/<eid>, only for watching a hitter live) were most of the database.
   The host's browser deletes an event's own 3 minutes after it finishes. The owner's lobby clears whatever is left from events over 12 hours old, 20 at a
   time and never during a turn. It remembers how far it got, so each one is asked for once. */
const RPD = { seen: {}, busy: false };
setInterval(() => { try { if (!me || !me.uid || BG) return; for (const [eid, e] of Object.entries(lobbyEvents)) { if (!e || e.host !== me.uid || (e.status !== 'done' && e.status !== 'closed') || RPD.seen[eid] === 1) continue;
  if (!RPD.seen[eid]) { RPD.seen[eid] = Date.now(); continue; } if (Date.now() - RPD.seen[eid] < (window.__rpWait || 180e3)) continue; RPD.seen[eid] = 1; remove(ref(db, 'rp/' + eid)).catch(() => { }); } } catch (e) { } }, 20000);
async function rpClean() { if (RPD.busy || BG || !amOwner || (SIM && !Q.get('cleantest'))) return; RPD.busy = true; let n = 0;
  try { const cut = evNow() - 12 * 3600e3;
    for (;;) { if (playing || hrPrac) break; const from = Number(LS('sbRpClean')) || 0, s = await get(query(ref(db, 'events'), orderByChild('created'), startAt(from + 1), endAt(cut), limitToFirst(20)));
      const up = {}; let last = from; s.forEach(x => { const e = x.val() || {}; last = Math.max(last, e.created || 0); if (e.status !== 'open' && e.status !== 'running') up['rp/' + x.key] = null; }); if (last === from) break;
      const c = Object.keys(up).length; if (c) await update(ref(db), up); n += c; LS('sbRpClean', String(last)); await new Promise(r => setTimeout(r, 400)); }
  } catch (e) { console.warn('rpclean', e && e.message); } RPD.busy = false; window.__lbRpCleaned = n; }
setTimeout(() => { rpClean(); setInterval(rpClean, 900e3); }, Q.get('cleantest') ? 9000 : 60000);
/* chat line every half hour for the rest of that day (Eastern), shown locally to everyone in the lobby chat */
function hr100kLine() { return null;   /* DW 12-20: "don't post about the 100,000 anymore" (banner, What's New line and chat line all off) */
  const x = HR100K; if (!x || !x.at) return null;
  const day = t => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t));
  if (day(Date.now()) !== day(x.at)) return null;
  return '🎉 ' + x.n + ' hit the 100,000th home run in DW\'s Slowpitch 27' + (x.h ? ' with ' + dn(x.h) : '') + (x.ev ? ' in ' + x.ev : '') + '!'; }

/* DW 2026-12-19: "I won my match it should show me advancing or if I lost dropping to the losers bracket when I am done": in the bracket picture a game counts as decided
   as soon as both hitters are done and the points differ (no forfeit, no hit-off), before the rest of the round finishes. The real result is still written when the round ends. */
function provWins(cp, curWave, hitting) { if (!hitting || curWave == null || curWave < 0 || cp.kind === 'compass' || cp.kind === 'rr') return;
  const d = (cur && cur.data) || {}, st = d.state || {}; if (st.tb || st.mac) return; const sc = (d.scores || {})[skOf(st)] || {};
  for (const id of (cp.waves || [])[curWave] || []) { const m = cp.m[id]; if (!m || m.w != null || !m.A || !m.B) continue;
    const a = sc[m.A], b = sc[m.B]; if (!a || !b || !a.done || !b.done || PTS(a) === PTS(b)) continue;
    if (st.gf && (st.gf[m.A] || st.gf[m.B])) continue; if (st.eh && st.eh[id]) continue;
    m.w = PTS(a) > PTS(b) ? 0 : 1; m.prov = true; } }

/* DW 2026-12-19: "auto start when you get to x amount of hitters ... but make sure nobody left": the host's lobby starts the event once N players are in and here.
   Players who left the event page are taken out first (dropGone), so a gone player never holds a spot. */
let autoStartBusy = false, autoStartSaid = '', autoReadyAt = 0, autoReadyKey = '';
setInterval(async () => { try { if (autoStartBusy || !cur || !cur.ev || !cur.data || cur.ev.status !== 'open' || cur.ev.host !== me.uid) return;
  const d = cur.data, cfg = d.config || {}, N = cfg.autoN | 0, st = d.state || {}; if (N <= 0 || schedOpen(cur.ev) || (st.round ?? -1) >= 0 || (d.draft && d.draft.order && !d.draft.done)) return;
  const us = Object.keys(d.players || {}); if (us.length < N) { autoReadyAt = 0; return; }
  autoStartBusy = true;
  if (us.some(u => goneU(u) && !(lobbyPeople || {})[own(u)])) { autoReadyAt = 0; await dropGone(); autoStartBusy = false; return; }   /* someone is offline: wait; dropGone frees the spot once he is gone 45 s (DW 12-20: a reload is not leaving) */
  const key = us.sort().join(','); if (autoReadyKey !== key) { autoReadyKey = key; autoReadyAt = Date.now(); } if (Date.now() - autoReadyAt < (anyOpen(d) && us.some(u => anyPicks(d, u).some(h => !h)) ? 30000 : 8000)) { autoStartBusy = false; return; }   /* the same N players, all here, for 8 seconds (30 while someone still has to pick his hitter) */
  const b = ['hDraft', 'hStart'].map(id => $(id)).find(x => x && x.offsetParent && !x.disabled);
  if (b) { if (autoStartSaid !== cur.eid) try { autoStartSaid = cur.eid; await push(ref(db, 'eventData/' + cur.eid + '/chat'), { u: me.uid, n: me.name, t: '🚀 ' + N + ' players are in: the event starts now.', at: serverTimestamp() }); } catch (e) { } b.click(); }
  setTimeout(() => { autoStartBusy = false; }, 8000); } catch (e) { autoStartBusy = false; } }, 2000);

/* ---------- DW 2026-12-20: automatic hourly OFFICIAL derbies ("Top of the Hour").
   hourly = {cfg:{on, off, mode:'order'|'random', open (min), minN, hours:[24 bools, Eastern]}, slots:[{name, setup, hitters, pitches, fmt, size, cuts, hitPick, days:'all'|'wkd'|'wke', from, to, pool}]}
   Owners + moderators edit it (⏰ Hourly Derbies in 🛡 Moderators, or the tab for moderators). No server: every lobby works out the same slot for
   each hour. From <open> minutes before the hour the slot shows in the Events list; the first player who clicks Join makes the event
   (id H<yyyymmddhh Eastern>, so only one can exist) and is its host. On the hour the host's lobby starts it, or closes it if fewer than minN
   joined. If the host leaves before the start, the first joined player who is online takes over (database rule for hourly events). */
const HR = { v: null, sub: false, busy: {}, said: {} };
const HR_DEF_CFG = { on: false, off: true, rot: true, mods: true, mode: 'order', open: 5, minN: 4, hours: Array.from({ length: 24 }, (_, h) => h !== 21) };
const HR_NAMES = ['Top of the Hour', 'Hourly Heat', 'On the Hour Derby', 'Clock Tower Classic', 'Short Porch Hour', 'Wind Out Hour'];
function hrET(t) { const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', weekday: 'short' }).formatToParts(new Date(t)).forEach(x => { p[x.type] = x.value; });
  const h = (+p.hour) % 24; return { key: p.year + p.month + p.day + String(h).padStart(2, '0'), h, wkd: !/Sat|Sun/.test(p.weekday) }; }
const hrHourTxt = h => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM');
const hrNow = () => Date.now() + (typeof srvOff === 'number' ? srvOff : 0) + (window.__hrShift || 0);   /* __hrShift: tests only */
function hrCfg() { const c = Object.assign({}, HR_DEF_CFG, (HR.v && HR.v.cfg) || {}); if ((c.v | 0) < 3) c.open = 5; return c; }   /* DW 12-20: sign-ups open 5 minutes before */
function hrSlots() { const s = (HR.v && HR.v.slots) || []; return (Array.isArray(s) ? s : Object.values(s)).filter(Boolean); }
function hrHash(k) { let h = 2166136261; for (const c of String(k)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function hrFits(s, et) { if (s.days === 'wkd' && !et.wkd) return false; if (s.days === 'wke' && et.wkd) return false;
  const f = s.from == null || s.from < 0 ? -1 : s.from | 0, to = s.to == null || s.to < 0 ? -1 : s.to | 0; if (f < 0 || to < 0) return true;
  return f <= to ? et.h >= f && et.h <= to : et.h >= f || et.h <= to; }
/* DW 12-20 redesign: one row per hour of the day (hourly/hrs/h0..h23), each with its own name and rules. Older setups (rotation slots) are turned into rows. */
/* DW 2026-12-24 "fix all the hourlies to be standard": rows saved before cfg.v 4 all read as Round by Round with the Standard cuts. The next save on the Hourly Derbies page stores them (v 4), and from then on each hour keeps what the moderators pick. */
const hrStd = r => r ? { ...r, fmt: 'rounds', cutPct: 'std' } : r;
function hrRows() { const r = hrRows0().map(s => s && s.setup && PGONE[s.setup.park] ? { ...s, setup: { ...s.setup, park: pNow(s.setup.park) } } : s); return (hrCfg().v | 0) < 4 ? r.map(hrStd) : r; }
function hrRows0() { const v = HR.v || {}; if (v.hrs) return Array.from({ length: 24 }, (_, h) => v.hrs['h' + h] || null);
  const sl = hrSlots(), c = hrCfg(), defs = hrDefSlots(); return Array.from({ length: 24 }, (_, h) => { const b = JSON.parse(JSON.stringify(sl.length ? sl[h % sl.length] : defs[h % defs.length])); delete b.days; delete b.from; delete b.to; delete b.pool; b.on = h !== 21 && !!(c.hours || [])[h]; return b; }); }
/* DW 12-21: every night after the midnight hourly, each setup moves 4 spots later so the same setups don't land at the same times each day.
   Spots run 1 AM ... 8 PM, 10 PM, 11 PM, 12 AM (9 PM is the nightly Official, not a spot). A "day" runs 1 AM to the next 12 AM.
   No database writes: hourly/hrs stays the base order (Dec 20 = shift 0) and every lobby works out the day's order from the date.
   The hour's on/off tick stays with the hour; the setup (name, field, ball, wind, format, pitches, hitters) moves. cfg.rot false = no moving. */
const HR_SPOTS = [...Array.from({ length: 20 }, (_, i) => i + 1), 22, 23, 0], HR_ROT_STEP = 4, HR_ROT_BASE = Date.UTC(2026, 11, 20);
function hrRotN(t) { if (hrCfg().rot === false) return 0; const k = hrET(t - 3600e3).key; return Math.round((Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)) - HR_ROT_BASE) / 864e5); }
function hrSrc(h, n) { const i = HR_SPOTS.indexOf(h); if (i < 0) return h; const L = HR_SPOTS.length; return HR_SPOTS[(((i - HR_ROT_STEP * n) % L) + L) % L]; }
/* DW 2026-12-29: "take polo grounds, griffith, and colt out of the hourlies" (PNO): the game never picks them (hrPlaces), the Hourly Derbies page doesn't offer them (hrPage), and an hour that was saved with one plays the field below */
const HR_BIG = { colt: 'hou', coltReal: 'houReal', grif: 'cleReal', polo: 'met' };
const hrNoBig = s => s && s.setup && HR_BIG[s.setup.park] ? { ...s, setup: { ...s.setup, park: HR_BIG[s.setup.park] } } : s;
function hrRowsN(n) { const b = hrRows().map(hrNoBig); if (!n) return b; return b.map((r, h) => { const s = b[hrSrc(h, n)]; return s ? { ...s, on: !!(r && r.on) } : r; }); }
const hrRowsAt = t => hrRowsN(hrRotN(t));
/* DW 2026-12-24: "Moderators pick" (cfg.mods). Unticked, the game picks each hour: a field, its own ball or the next one up (60/40), no wind, Round by Round with
   the Standard cuts (DW 12-24) and 10 or 12 pitches (50/50). Nothing is saved: the picks come from the day and the hour, so every lobby works out the same ones. The hour's
   on/off tick, hitters and other rules stay the moderators', and their own picks are kept for when the box is ticked again.
   Fields: one place per hour from a shuffled list (24 places, 23 hours), so no place comes up twice in a day; then one of its versions (day, night, real...). */
const HR_UP = { weak: 'prom', usa: 'prom', prom: 'stadium', stadium: 'hardcore', hardcore: 'evil', evil: 'b650' };   /* the next ball up in DW's order (12-23), best first: women's 11 inch, Launch 650, Evil, Hard Core, Stadium, Pro-M, Classic-M, 16 inch */
const hrDayKey = t => hrET(t - 3600e3).key.slice(0, 8);   /* a day runs 1 AM to the next 12 AM */
function hrPlaces() { const g = {}; DERBY_FIELDS.filter(v => !OFFP(v) && v !== 'pap' && !PNO(v) && (v !== 'wds' || Date.now() >= WDS_HR)).forEach(v => { const k = v === 'melDay' ? 'night' : v.replace(/Real$/, '').replace(/\d+$/, ''); (g[k] = g[k] || []).push(v); }); return g; }
/* lesstf (DW 2026-12-30): "Only use the transformed fields 1/4th of the amount of time you are using them now for the hourly official". From the day that starts Dec 31, 1 AM Eastern.
   A place that is only (Transformed) (Anaheim, Arlington) gets a turn on 1 day in 4, else it goes to the end of the day's list, past the 23 hours; a place that also has other versions
   gives its Transformed one a quarter of the turns it had. A new Transformed field joins by its name in options.js. */
const TF_DAY = '20261231', TF_CUT = 0.25, hrTF = v => / \(Transformed\)/.test(((OPTS.parks || []).find(x => x[0] === v) || [])[1] || '');
function hrShuffle(day) { const R = dcRng(dcHash('hrfields' + day)), P = hrPlaces(), a = Object.keys(P).sort(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  if (day < TF_DAY) return a; const out = a.filter(k => P[k].every(hrTF) && dcRng(dcHash('hrtf' + day + k))() >= TF_CUT); return a.filter(k => !out.includes(k)).concat(out); }
function hrVer(vs, day, u) { const tf = vs.filter(hrTF), ot = vs.filter(v => !hrTF(v)); if (day < TF_DAY || !tf.length || !ot.length) return vs[Math.floor(u * vs.length)];
  const c = tf.length / vs.length * TF_CUT; return u < c ? tf[Math.floor(u / c * tf.length)] : ot[Math.floor((u - c) / (1 - c) * ot.length)]; }
function hrGamePick(r, day, h) { const i = HR_SPOTS.indexOf(h); if (!r || i < 0) return r;
  const a = hrShuffle(day), y = new Date(Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6, 8)) - 864e5).toISOString().slice(0, 10).replace(/-/g, '');
  if (a[0] === hrShuffle(y)[HR_SPOTS.length - 1]) [a[0], a[12]] = [a[12], a[0]];   /* 1 AM is never the same place as midnight */
  const R = dcRng(dcHash('hrpick' + day + 'h' + h)), vs = hrPlaces()[a[i % a.length]], park = hrVer(vs, day, R()), own = BDEF(park); let up = HR_UP[own]; while (up && !BALLOK(up, park)) up = HR_UP[up];   /* 12-24: the next ball up this field allows (PIF: Hard Core) */
  const ball = R() < 0.6 || !up || !BALLOK(up, park) ? own : up, skip = R(), pitches = R() < 0.5 ? 10 : 12, o = r.setup || {}, wx = PWX(park);
  const setup = { ...o, park, ball, wind: 'pick', dir: 'calm', mph: 0, chg: 0, temp: wx[0], hum: wx[1], bonus: /^cs/.test(park), money: o.outs || o.timed ? true : o.money !== false }; ['outs', 'timed', 'rand', 'shift'].forEach(k => delete setup[k]);
  return hrStd({ ...r, name: HR_NAMES[0], setup, pitches, cuts: [4, 2] }); }   /* DW 12-24: always Standard. skip = the old rounds/single elimination draw, still taken so the hour's pitches stay the same */
function hrPlanFor(t, force) { const c = hrCfg(); if (!c.on && !force) return null; const et = hrET(t); if (et.h === 21) return null;
  let s = hrRowsAt(t)[et.h]; if (!s || !s.on) return null; if (c.mods === false) s = hrGamePick(s, hrDayKey(t), et.h);
  return { t, key: et.key, eid: 'H' + et.key, slot: s, name: ('OFFICIAL: ' + (s.name || HR_NAMES[et.h % HR_NAMES.length])).slice(0, 40), et }; }
function hrDayTxt(t) { try { return new Date(t - 3600e3).toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' }); } catch (e) { return ''; } }
const hrNextTop = () => (Math.floor(hrNow() / 3600e3) + 1) * 3600e3;
function hrClock(t) { try { return new Date(t).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }) + ' Eastern'; } catch (e) { return ''; } }
function hrLeft(t) { const ms = Math.max(0, t - hrNow()), m = Math.floor(ms / 60000), s = Math.floor(ms % 60000 / 1000); return m + ':' + String(s).padStart(2, '0'); }
function hrSub(e) { return 'Starts ' + hrClock(e.startAt) + ' (in <b data-hrt="' + (+e.startAt || 0) + '">' + hrLeft(e.startAt) + '</b>) · needs ' + hrCfg().minN + ' players'; }
function hrFmtTxt(s) { const o = [...($('cFmt') || { options: [] }).options].find(x => x.value === s.fmt); return o ? o.textContent.replace(/\s*\(.*$/, '') : s.fmt || ''; }
function hrWindTxt(st) { st = st || {}; if (hrNextTop() >= NS_T) return 'no wind'; if (st.wind === 'rand') return 'random wind'; if (st.wind === 'city') return 'real weather'; return windShort(st); }
function hrSummary(s) { const st = s.setup || {}; return [parkName(st), BSHORT(((OPTS.balls.find(x => x[0] === ballOf(st)) || [])[1]) || ''), hrWindTxt(st), hrFmtTxt(s) + (s.fmt === 'compass' ? ' ' + (s.size || 8) : s.fmt === 'rounds' ? (s.cutPct ? ' (' + cutShort(cutKey(s.cutPct)) + ')' : s.hourly !== false ? ' (' + cutShort('half') + ')' : ' (' + ((s.cuts || []).length + 1) + ' rounds)') : ''), (st.timed ? Math.round(tCap(st.timed) / 60) + '-min clock' : st.outs ? st.outs + ' outs' : (s.pitches || 8) + ' pitches'), st.cls ? st.cls + ' only' : '', (s.hitters || []).length + ' hitters'].filter(Boolean).join(' · '); }
/* subscribe once signed in */
setInterval(() => { if (HR.sub || !me || !me.uid) return; HR.sub = true;
  onValue(ref(db, 'hourly'), s => { HR.v = s.val() || null; try { if (!cur) drawLobby(); } catch (e) { } if ($('mHourly') && !$('mHourly').classList.contains('hide') && !HR.editing) hrPage(); }, () => { HR.sub = false; }); }, 1500);
/* countdowns */
__lbEvery(() => { document.querySelectorAll('[data-hrt]').forEach(el => { const t = hrLeft(+el.dataset.hrt); if (el.textContent !== t) el.textContent = t; }); }, 1000);
function __lbEvery(fn, ms) { return setInterval(() => { try { fn(); } catch (e) { } }, ms); }
/* the Events list: the hourly derby whose sign-ups are open but nobody has joined yet (the event is made by the first Join) */
function hrListRow() { const el = $('evList'); if (!el || !me) return; const t = hrNextTop(), p = hrPlanFor(t); el.querySelectorAll('.hrRow').forEach(x => x.remove()); if (!p) return;
  const c = hrCfg(), openAt = t - (c.open | 0 || 5) * 60e3, ex = lobbyEvents[p.eid];
  if (ex) return;   /* the real event shows in the list */
  let h;
  if (hrNow() >= openAt) h = '<div class="ev hrRow" style="border-color:#ffd13a"><div class="nm"><b>⏰ ' + esc(p.name) + '</b><div class="sub">Sign-ups open · starts ' + hrClock(t) + ' (in <b data-hrt="' + t + '">' + hrLeft(t) + '</b>) · needs ' + c.minN + ' players<br>' + esc(hrSummary(p.slot)) + '</div>' + rulesBtn('id="hrRules"') + '</div><span class="evAct"><button class="go" id="hrJoin">Join</button><small>Sign-ups open</small></span></div>';
  else h = '<div class="ev hrRow muted" style="font-size:13px;padding:6px 10px">⏰ Next hourly derby: <b style="color:var(--gold)">' + esc(p.name) + '</b> at ' + hrClock(t) + '. Sign-ups open ' + (c.open | 0 || 5) + ' minutes before. ' + rulesBtn('id="hrRules"') + '</div>';
  el.insertAdjacentHTML('afterbegin', h); el.querySelectorAll(':scope > .muted').forEach(x => { if (/^No events yet/.test(x.textContent)) x.remove(); });
  if ($('hrRules')) $('hrRules').onclick = () => evRulesOpen(p.eid, lobbyEvents[p.eid] ? null : { cfg: hrCfgOf(p), e: { name: p.name, status: 'open', hourly: true, startAt: p.t }, join: hrNow() >= openAt ? () => hrJoin(p) : null });
  if ($('hrJoin')) $('hrJoin').onclick = () => hrJoin(p); }
__lbEvery(() => { const p = hrPlanFor(hrNextTop()); if (!p || cur) return; const has = !!document.querySelector('#evList .hrRow'), want = hrNow() >= p.t - (hrCfg().open | 0 || 5) * 60e3 && !lobbyEvents[p.eid], isJoin = !!$('hrJoin');
  if (!has || want !== isJoin) { try { drawLobby(); } catch (e) { } } }, 5000);   /* flip from "next" line to Join at sign-up time */
async function hrJoin(p) { if (!me || !me.uid) return; if (!(await bigAsk(p.eid, p.slot.setup))) return;   /* bigfield: asked before the event is made */
  const b = $('hrJoin'); if (b) b.disabled = true;
  try { if (!lobbyEvents[p.eid] && !(await get(ref(db, 'events/' + p.eid))).exists()) await hrCreate(p); } catch (e) { console.warn('hourly create', e && e.message); }
  if (!(await get(ref(db, 'events/' + p.eid)).catch(() => null))?.exists()) { toast('Could not open the hourly derby (the new database rules may not be published yet).'); if (b) b.disabled = false; return; }
  tryJoin(p.eid); }
/* the settings an hourly derby gets when it is made (also shown by its Rules button before anyone joins) */
/* off20 2026-12-29 (DW: "take Kyle Pearson 23 and Henry Campbell out of the officials and go with the top 20 besides them"): the 20 hitters who won most often per use in the officials of Dec 16 to 29.
   DW 2026-12-30: "Take out filip washington and tyler storey"; the next two by wins per use (Everett Williams, Josh Riley) came in.
   The hourlies hand out only these (hr20) and the Create form ticks them for a new Official. An hour saved on the Hourly Derbies page after this (hl) keeps the list the moderator ticked. The Daily Challenge (dcPlan) uses the top 50 home run hitters (dc50). */
const OFF20 = ['Travis Clark', 'John Radich', 'Joseph Capparelli', 'Andrew Collins', 'Phil Matte', 'Johnathon Williams', 'Daniel Cayton', 'Bradley Jones', 'Austyn Dawe', 'Arlis Miller', 'Tyler Ervine', 'Steele Lewis', 'Tyler Marshburn', 'Ryan Honeycutt', 'Mason Farmer', 'Jason Matusik', 'Ryan Harvey', 'Buddy Wolf', 'Everett Williams', 'Josh Riley'];
const hr20 = s => s.hl ? s.hitters || [] : OFF20.slice();
/* a new Official: tick the 20 when the kind is changed to Official, or when the form opens on Official and none was made with this list yet (after that the last list is remembered, like every other setting) */
function off20Tick(user) { if (editEid || hrSlotId != null || $('cLg').value !== 'official' || (!user && LS('sbOff20'))) return; document.querySelectorAll('.cH').forEach(x => { x.checked = OFF20.includes(x.value) && !x.disabled; }); try { poSync(); } catch (e) { } }
function hrCfgOf(p) { const s = p.slot; let setup = JSON.parse(JSON.stringify(s.setup || {})); if (p.t >= NS_T) setup = nsCalm(setup); windRandom(setup); off72(setup); if (!s.w60 || DOME(setup.park)) setup.hum = WX_DEF[1];   /* def7260: an hour saved before Dec 30 only held an old default */
  const pct = (s.fmt === 'rounds' && s.cutPct) || null, cuts = !pct && Array.isArray(s.cuts) ? s.cuts : [];   /* DW 12-23: "By percent" hours (planFor works the cuts out at the start) */
  return { kind: 'derby', hitters: hr20(s), per: 1, pitches: s.pitches || 8, cut2: cuts[0] || 0, cutF: cuts.length > 1 ? cuts[cuts.length - 1] : 0, cuts, cutPct: pct, fmt: s.fmt || 'single', size: s.fmt === 'compass' ? s.size || 8 : null, autoN: 0, macBy: 'host', hostPlays: true, mac: false, setup, league: null, leagueName: null, pracEv: false, hitPick: hpVal(s.hitPick), hourly: true }; }
async function hrCreate(p) { const c = hrCfg(), conf = hrCfgOf(p);
  await set(ref(db, 'events/' + p.eid), { name: p.name, host: me.uid, by: me.uid, hostName: me.name, hasPw: false, created: serverTimestamp(), status: 'open', kind: 'derby', hourly: true, startAt: p.t, ...(c.off ? { official: true } : {}) });
  await set(ref(db, 'eventData/' + p.eid + '/config'), conf);
  await set(ref(db, 'eventData/' + p.eid + '/hb'), serverTimestamp()).catch(() => { }); }
function hrHalves(n) { if (n <= 4) return [2]; const c = []; let k = Math.ceil(n / 2); while (k > 5) { c.push(k); k = Math.ceil(k / 2); } c.push(4); return c; }   /* DW 12-24: 13 went straight to 4, it has to be 13 -> 7 -> 4. 74 -> 37, 19, 10, 4; 20 -> 10, 4; 11-15 -> 6-8, 4; 5-10 -> 4 (no round just to drop from 5 to 4); 4 or fewer -> 2 */
/* the host's lobby (from any screen): on the hour start it, or close it when too few joined. Players take over a gone host before the start. */
__lbEvery(async () => { if (!me || !me.uid) return; const now = hrNow(), c = hrCfg();
  for (const [eid, e] of Object.entries(lobbyEvents || {})) { if (!e || !e.hourly || e.status !== 'open' || HR.busy[eid] || (BG && eid !== BG)) continue; HR.busy[eid] = 1;
    try {
      if (e.host === me.uid) { if (now < (e.startAt || 0)) continue;
        const pl = (cur && cur.eid === eid && cur.data && cur.data.players) || (await get(ref(db, 'eventData/' + eid + '/players'))).val() || {}, n = Object.keys(pl).length;
        if (n < (c.minN | 0 || 4)) { await update(ref(db, 'events/' + eid), { status: 'closed', closedWhy: 'Skipped: ' + n + ' joined, ' + (c.minN | 0 || 4) + ' needed' });
          await push(ref(db, 'eventData/' + eid + '/chat'), { u: me.uid, n: me.name, sys: 1, t: '📣 Only ' + n + ' joined (' + (c.minN | 0 || 4) + ' needed), so this hourly derby was skipped. See you at the top of the next hour!', at: serverTimestamp() }).catch(() => { }); continue; }
        if (!cur || cur.eid !== eid) { if (!pl[me.uid]) { bgKeep(eid); continue; }   /* bgkeep: he isn't in it, so it starts in the background */
          if (playing && !playing.practice) continue; if (playing) { try { stopPlay(); } catch (x) { } playing = null; } await openEvent(eid); continue; }
        const d = cur.data || {}; if (((d.state || {}).round ?? -1) >= 0) continue;
        /* DW 12-20: Round by Round hourly derbies cut the hitters in half each round until the final has 4 (not the By percent ones) */
        if ((d.config || {}).fmt === 'rounds' && !d.config.cutPct && HR.cut !== eid + ':' + n) { const cuts = hrHalves(n); HR.cut = eid + ':' + n;
          await update(ref(db, 'eventData/' + eid + '/config'), { cuts, cut2: cuts[0] || 0, cutF: cuts.length > 1 ? cuts[cuts.length - 1] : 0 }); continue; }
        const b = ['hDraft', 'hStart'].map(id => $(id)).find(x => x && !x.classList.contains('hide') && x.style.display !== 'none' && !x.disabled);
        if (b) { if (!HR.said[eid]) { HR.said[eid] = 1; await push(ref(db, 'eventData/' + eid + '/chat'), { u: me.uid, n: me.name, sys: 1, t: '⏰ It\'s ' + hrClock(e.startAt).replace(' Eastern', '') + ': ' + n + ' players are in, the derby starts now!', at: serverTimestamp() }).catch(() => { }); } b.click(); }
        continue; }
      /* host gone before the start: the first joined player who is online takes over */
      const rn = Date.now() + (typeof srvOff === 'number' ? srvOff : 0); if (rn < (e.created || 0) + 60e3) continue; const hb = (await get(ref(db, 'eventData/' + eid + '/hb'))).val() || 0; if (hb && rn - hb < 60e3) continue;
      const pl = (await get(ref(db, 'eventData/' + eid + '/players'))).val() || {}; if (!pl[me.uid]) continue;
      const onP = await prGet(Object.keys(pl)), on = Object.keys(pl).filter(u => u === me.uid || onP[u]).sort(); if (on[0] !== me.uid) continue;
      await update(ref(db, 'events/' + eid), { host: me.uid, hostName: me.name }); await set(ref(db, 'eventData/' + eid + '/hb'), serverTimestamp()).catch(() => { });
      /* DW 12-21: no player ever takes over hosting: this browser only keeps the hourly running in the background (Host: Automatic), with no chat line */
    } catch (x) { console.warn('hourly tick', eid, x && x.message); } finally { setTimeout(() => { delete HR.busy[eid]; }, 4000); } } }, 2000);
/* the ⏰ Hourly Derbies button goes at the top of the 🛡 Moderators window (owner, and moderators once they have that window) */
function hrModBtn(card) { if (!card || card.querySelector('#hrOpenBtn')) return; const b = document.createElement('button'); b.id = 'hrOpenBtn'; b.className = 'go'; b.style.margin = '4px 0 6px'; b.textContent = '⏰ Hourly Derbies'; b.title = 'Set up the automatic hourly OFFICIAL derbies'; b.onclick = () => { show('mMods', false); hrPage(); }; const h = card.firstElementChild; if (h) h.after(b); else card.prepend(b); }
__lbEvery(() => { const m = $('mMods'); if (m && !m.classList.contains('hide')) hrModBtn(m.querySelector('.card')); }, 300);
/* moderators without the 🛡 Moderators button get a tab button */
__lbEvery(() => { if ($('hrTab') && $('ownMods')) $('hrTab').remove(); if (!me || !me.name || amOwner || !amMod() || $('hrTab') || $('ownMods')) return; const b = document.createElement('button'); b.id = 'hrTab'; b.textContent = '⏰ Hourly Derbies'; b.title = 'Moderators: set up the automatic hourly OFFICIAL derbies'; b.onclick = hrPage; const a = $('myLg'); if (a) a.before(b); }, 2000);
/* ---- the setup page ---- */
async function hrSave(W) { const v = hrPack(W); HR.v = v; try { await set(ref(db, 'hourly'), v); if ($('hrMsg')) $('hrMsg').textContent = 'Saved ✓'; } catch (e) { if ($('hrMsg')) $('hrMsg').textContent = 'Could not save: ' + e.message + (/permission/i.test(String(e)) ? ' (publish the new database rules first)' : ''); } }
function hrWork() { const n = hrRotN(hrNextTop()); return { cfg: hrCfg(), n, rows: JSON.parse(JSON.stringify(hrRowsN(n))) }; }   /* the page shows the order of the next hourly's day */
function hrPack(W) { const hrs = {}, n = W.n | 0; let base = W.rows;
  if (n) { base = new Array(24).fill(null); W.rows.forEach((r, h) => { if (r) base[hrSrc(h, n)] = { ...r }; }); W.rows.forEach((r, h) => { if (base[h]) base[h].on = !!(r && r.on); }); }   /* edits follow the setup back to its base spot */
  base.forEach((r, h) => { if (r) hrs['h' + h] = r; }); return { cfg: { ...W.cfg, v: 4 }, hrs }; }
function hrDefSlots() { let hs = null; try { hs = JSON.parse(LS('sbLobbyHitters') || 'null'); } catch (e) { }
  if (!Array.isArray(hs) || !hs.length) hs = [...new Set(TEAMS.flatMap(([, ns]) => ns))].filter(n => !PRAC_ONLY.has(n));
  const S = (park, x) => ({ wind: 'pick', dir: 'calm', mph: 0, chg: 0, same: true, strikes: true, money: true, extra: false, bonus: /^cs/.test(park), ann: 'brodie', music: false, crowd: true, park, ball: BDEF(park), pitcher: '', temp: PWX(park)[0], hum: PWX(park)[1], date: '2026-06-15', ...(x || {}) });
  const B = (name, park, fmt, x, sx) => ({ name, setup: S(park, sx), hitters: hs, pitches: 8, fmt, size: 8, cuts: [4, 2], hitPick: 'random', days: 'all', from: -1, to: -1, pool: true, ...(x || {}) });
  return [B('Top of the Hour', 'cs3', 'single'), B('Hourly Heat', 'cs3', 'rounds', {}, { wind: 'rand' }), B('On the Hour Derby', 'night', 'compass'), B('Clock Tower Classic', 'cs3', 'double'),
    B('Short Porch Hour', 'deaReal', 'single'), B('Wind Out Hour', 'cs3', 'rounds', {}, { dir: 'outC', mph: 15 })]; }
function hrPage() { HR.editing = false; let m = $('mHourly'); if (!m) { m = document.createElement('div'); m.id = 'mHourly'; m.className = 'modal'; document.body.appendChild(m); m.onclick = e => { if (e.target === m) show('mHourly', false); }; }
  show('mHourly'); const W = hrWork(), c = W.cfg, defs = hrDefSlots();
  W.rows = W.rows.map((r, h) => r || Object.assign(JSON.parse(JSON.stringify(defs[h % defs.length])), { on: false }));
  const O = (list, v) => list.map(([k, t]) => '<option value="' + esc(k) + '"' + (String(k) === String(v) ? ' selected' : '') + (SOON(k) ? ' disabled' : '') + '>' + esc(t) + '</option>').join('');
  const parks = OPTS.parks.filter(([v]) => (DERBY_FIELDS.includes(v) || v === 'cs3') && !OFFP(v) && v !== 'pap' && !PNO(v)).map(([v, t]) => [v, String(t).replace(/\s*\(LF.*$/, '')]);
  const balls = BALLS_ALL.map(([v, t]) => [v, BSHORT(t)]);
  const winds = [['calm', 'No wind'], ['rand', 'Random wind']].concat(OPTS.wind.filter(([v]) => !/city|random|calm/.test(v)).map(([v, t]) => [v, t]));
  const fmts = [...($('cFmt') || { options: [] }).options].filter(o => o.value !== 'mvy' && !FMT_ALIAS[o.value]).flatMap(o => o.value === 'rounds' ? [...Object.keys(CUTS).map(k => ['r:' + k, cutShort(k)]), ['rounds', cutShort('half')], ['r:pct', cutShort('pct')]] : [[o.value, o.textContent.replace(/\s*\(.*$/, '').replace(/ bracket$/, '')]]);   /* r:<key> = rounds + cutPct */
  const pits = [4, 5, 8, 10, 12, 15, 20].map(v => [v, v + ' pitches']).concat([['o10', '10 Outs'], ['t120', '2-min clock'], ['t180', '3-min clock']]), mphs = [5, 10, 15, 20].map(v => [v, v + ' mph']);
  const wOf = st => st.wind === 'rand' ? 'rand' : (!st.dir || st.dir === 'calm' || !st.mph) ? 'calm' : st.dir;
  const gp = c.mods === false, gDay = hrDayKey(hrNextTop()), lock = gp ? ' disabled' : '';   /* the game picks: its picks are shown, locked */
  const sel = (k, h, list, v, w, tip) => '<select' + lock + ' data-k="' + k + '" data-h="' + h + '" style="width:' + w + 'px;padding:4px 6px;font-size:13px" title="' + tip + '">' + O(list, v) + '</select>';
  const rows = W.rows.map((r0, h) => { const r = gp ? hrGamePick(r0, gDay, h) : r0, st = r.setup || {}, w = wOf(st), nine = h === 21;
    return '<tr' + (nine ? ' style="opacity:.45"' : r.on ? '' : ' style="opacity:.6"') + '><td style="white-space:nowrap"><label style="display:inline-flex;gap:6px;align-items:center;color:var(--ink)"><input type="checkbox" data-k="on" data-h="' + h + '" style="width:auto"' + (r.on && !nine ? ' checked' : '') + (nine ? ' disabled' : '') + '> <b>' + hrHourTxt(h) + '</b></label></td>' +
      (nine ? '<td colspan="8" class="muted">Your nightly Official (you host it)</td></tr>' :
      '<td><span style="color:var(--gold);font-size:12px">OFFICIAL:</span> <input' + lock + ' data-k="name" data-h="' + h + '" maxlength="30" value="' + esc(r.name || '') + '" style="width:210px;padding:4px 6px;font-size:13px" title="The name players see (after OFFICIAL:)"></td>' +
      '<td>' + sel('park', h, parks, st.park || 'cs3', 230, 'Field') + '</td><td>' + sel('ball', h, balls.filter(([v]) => SOON(v) || BALLOK(v, st.park)), ballOf(st), 215, 'Ball') + '</td>' +
      '<td>' + (DOME(st.park) ? '<span class="muted" title="Dome: no wind, 72°F / 60%">🏟 Dome, no wind</span>' : sel('wind', h, winds, w, 150, 'Wind') + (w === 'calm' || w === 'rand' ? '' : ' ' + sel('mph', h, mphs, [5, 10, 15, 20].includes(st.mph | 0) ? st.mph | 0 : 10, 72, 'Wind speed'))) + '</td>' +
      '<td>' + sel('fmt', h, fmts, r.fmt === 'rounds' && r.cutPct ? 'r:' + cutKey(r.cutPct) : r.fmt || 'single', 230, 'Format') + '</td><td>' + sel('pitches', h, pits, st.timed ? 't' + tCap(st.timed) : st.outs ? 'o' + st.outs : r.pitches || 8, 112, 'Each turn: pitches, 10 Outs or a Timed clock') + '</td>' +
      '<td><button' + lock + ' data-ed="' + h + '" style="padding:4px 8px;font-size:12px" title="More settings: hitters (' + (r.hitters || []).length + '), rounds and cut-offs, bracket size, strikes only, moneyball, weather...">More…</button></td></tr>'); }).join('');
  m.innerHTML = '<div class="card" style="max-width:none;width:calc(100vw - 32px);max-height:96vh"><div style="display:flex;align-items:center;gap:10px"><label style="display:inline-flex;gap:7px;align-items:center;margin:0;color:var(--gold);font-weight:700;font-size:16px" title="Ticked: the hourly derbies use the picks below. Unticked: the game picks the field, ball, format and pitches for every hour"><input type="checkbox" id="hrMods" style="width:auto"' + (gp ? '' : ' checked') + '> Moderators pick</label><h2 class="cond" style="font-size:26px;flex:1">⏰ Hourly OFFICIAL Derbies</h2><span id="hrMsg" class="muted"></span><button id="hrX">Close</button></div>' +
    '<div class="muted" style="margin:4px 0 8px;font-size:13px">' + (gp ? '<b style="color:var(--gold)">The game picks every hour:</b> a random field, that field\'s own ball or the next one up (60/40), no wind, Round by Round with the Standard cuts (20/35/50%), 10 or 12 pitches. Shown: its picks from 1 AM ' + hrDayTxt(hrNextTop()) + ' to the next 12 AM. You can still tick the hours that run. The moderators\' own picks are kept: tick "Moderators pick" to use or change them (hitters are in More…).' : 'One line for each hour (Eastern). Tick the hours that run, type the name and pick the rules. Sign-ups open before the hour, the derby starts on the hour by itself, and it is skipped if too few join. Changes save as you make them.') + (gp || c.rot === false ? '' : ' <span style="color:var(--gold)">Shown: the order from 1 AM ' + hrDayTxt(hrNextTop()) + ' to the next 12 AM. After each midnight hourly every setup moves 4 spots later (9 PM skipped); an edit moves with its setup.</span>') + '</div>' +
    '<div class="row" style="flex-wrap:wrap"><div><label>Hourly derbies</label><select id="hrOn"><option value="0">Off</option><option value="1"' + (c.on ? ' selected' : '') + '>On</option></select></div>' +
    '<div><label>Counts toward</label><select id="hrOff"><option value="1">Official rating</option><option value="0"' + (c.off ? '' : ' selected') + '>Unofficial rating</option></select></div>' +
    '<div><label>Sign-ups open</label><select id="hrOpen">' + [5, 10, 15, 20, 30, 45].map(v => '<option value="' + v + '"' + ((c.open | 0) === v ? ' selected' : '') + '>' + v + ' min before</option>').join('') + '</select></div>' +
    '<div><label>Move setups each night</label><select id="hrRot"' + lock + ' title="After the midnight hourly, every setup moves 4 spots later (9 PM is skipped), so the same ones don\'t land at the same times each day"><option value="1">4 spots later</option><option value="0"' + (c.rot === false ? ' selected' : '') + '>Off (same every day)</option></select></div>' +
    '<div><label>Skip if fewer than</label><select id="hrMin">' + [2, 3, 4, 5, 6, 8].map(v => '<option value="' + v + '"' + ((c.minN | 0) === v ? ' selected' : '') + '>' + v + ' players</option>').join('') + '</select></div>' +
    '<div style="align-self:end"><button id="hrAll" style="padding:6px 10px">Tick all hours</button> <button id="hrNone" style="padding:6px 10px">Untick all</button></div></div>' +
    '<div style="overflow-x:auto"><table class="hrTbl" style="border-collapse:collapse;width:100%;font-size:13px"><thead><tr style="text-align:left;color:#8fa3bf"><th>Hour</th><th>Name</th><th>Field</th><th>Ball</th><th>Wind' + (nsOn() ? ' <span style="color:#ffd13a;font-size:11px">(temporarily turned off for testing)</span>' : '') + '</th><th>Format</th><th>Pitches</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  if (!document.getElementById('hrTblCss')) { const cs = document.createElement('style'); cs.id = 'hrTblCss'; cs.textContent = '.hrTbl td,.hrTbl th{padding:3px 4px;border-top:1px solid var(--line);vertical-align:middle;white-space:nowrap}'; document.head.appendChild(cs); }
  m.querySelectorAll('select[data-k=ball]').forEach(ballPic);   /* ballpick 2026-12-24 */
  const save = () => hrSave(W), redraw = () => { save(); };
  $('hrX').onclick = () => show('mHourly', false);
  $('hrMods').onchange = () => { W.cfg.mods = $('hrMods').checked; hrSave(W).then(() => hrPage()); };
  $('hrOn').onchange = () => { W.cfg.on = $('hrOn').value === '1'; save(); }; $('hrOff').onchange = () => { W.cfg.off = $('hrOff').value === '1'; save(); };
  $('hrOpen').onchange = () => { W.cfg.open = +$('hrOpen').value; save(); }; $('hrMin').onchange = () => { W.cfg.minN = +$('hrMin').value; save(); };
  $('hrRot').onchange = () => { const W2 = { cfg: W.cfg, n: 0, rows: hrRows() }; W2.cfg.rot = $('hrRot').value === '1'; hrSave(W2).then(() => hrPage()); };
  $('hrAll').onclick = () => { W.rows.forEach((r, h) => { r.on = h !== 21; }); save(); }; $('hrNone').onclick = () => { W.rows.forEach(r => { r.on = false; }); save(); };
  m.querySelectorAll('[data-k]').forEach(x => x.onchange = () => { const r = W.rows[+x.dataset.h], st = r.setup = r.setup || {}, k = x.dataset.k;
    if (k === 'on') r.on = x.checked; else if (k === 'name') r.name = x.value.trim().replace(/^official:\s*/i, '').slice(0, 30);
    else if (k === 'park') { st.park = x.value; st.ball = BDEF(x.value); st.bonus = /^cs/.test(x.value) && st.bonus !== false; if (DOME(x.value)) Object.assign(st, { wind: 'pick', dir: 'calm', mph: 0, chg: 0, temp: 72, hum: 60 }); }
    else if (k === 'ball') st.ball = x.value;
    else if (k === 'wind') { if (x.value === 'rand') { st.wind = 'rand'; } else if (x.value === 'calm') { st.wind = 'pick'; st.dir = 'calm'; st.mph = 0; st.chg = 0; } else { st.wind = 'pick'; st.dir = x.value; if (!st.mph) st.mph = 10; } }
    else if (k === 'mph') st.mph = +x.value;
    else if (k === 'fmt') { const ck = /^r:/.test(x.value) ? cutVal(x.value.slice(2)) : null; r.fmt = ck ? 'rounds' : x.value; if (ck) r.cutPct = ck; else delete r.cutPct; if (x.value === 'compass' && !r.size) r.size = 8; if (r.fmt === 'rounds' && !(r.cuts || []).length) r.cuts = [4, 2]; }
    else if (k === 'pitches') { const v = x.value, su = { ...(r.setup || {}) }; delete su.outs; delete su.timed; if (/^o/.test(v)) su.outs = +v.slice(1); else if (/^t/.test(v)) su.timed = +v.slice(1); else r.pitches = +v; if (su.outs || su.timed) { su.money = false; su.extra = false; } if (su.timed) su.bonus = false; r.setup = su; }   /* formats 2026-12-20 */
    redraw(); });
  m.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => hrSlotEdit(W, +b.dataset.ed));
}
/* a slot is edited in the normal Create-an-event window (same fields), saved into the hourly list instead of making an event */
let hrSlotId = null, hrSlotW = null;
const HR_HIDE = ['cLgRow', 'cWhenRow', 'cPwOn', 'cAuto', 'cPlay'];
function hrSlotUI(on) { $('mCreate').classList.toggle('hrSlot', !!on);   /* DW 12-20: the round count and cut boxes are not used by hourly derbies (they halve to a final 4), so hide them */
  if (!document.getElementById('hrSlotCss')) { const cs = document.createElement('style'); cs.id = 'hrSlotCss'; cs.textContent = '#mCreate.hrSlot #cCutRow{display:none!important}#mCreate:not(.hrSlot) #hrCutNote{display:none}'; document.head.appendChild(cs); }
  if (!$('hrCutNote') && $('cCutRow')) { const n = document.createElement('div'); n.id = 'hrCutNote'; n.className = 'muted dOnly'; n.style.cssText = 'font-size:13px;margin:-2px 0 8px;color:var(--gold)'; n.innerHTML = '<label for="hrCutSel">Round by Round cuts (set by how many join)</label><select id="hrCutSel">' + Object.keys(CUTS).map(k => '<option value="' + k + '">' + cutShort(k) + '</option>').join('') + '' + ['half', 'pct'].map(k => '<option value="' + k + '">' + cutShort(k) + '</option>').join('') + '</select>'; $('cCutRow').after(n); } HR_HIDE.forEach(id => { const e = $(id); if (!e) return; const box = /Row$/.test(id) ? e : e.closest('label') || e.parentElement; if (box) box.style.display = on ? 'none' : ''; });
  if (!on) { hrSlotId = null; $('cName').maxLength = 40; } }
function hrSlotEdit(W, i) { const s = W.rows[i]; HR.editing = true; show('mHourly', false);
  $('newEv').onclick(); hrSlotUI(true); hrSlotId = i; hrSlotW = W; $('cName').maxLength = 30;
  $('cTitle').textContent = 'Hourly derby: ' + hrHourTxt(i) + ' Eastern'; $('cGo').textContent = 'Save slot'; $('cGoTop').textContent = 'Save slot';
  $('cName').value = s.name || ''; $('cPwOn').value = '0'; $('cPwRow').style.display = 'none';
  document.querySelectorAll('.cH').forEach(x => x.checked = hr20(s).includes(x.value)); poSync();
  const put = (id, v) => { if (v != null && [...$(id).options].some(x => x.value === String(v))) $(id).value = String(v); };
  put('cFmt', s.fmt); put('cSize', s.size || 8); put('cPitches', s.pitches || 8); $('cHitPick').value = hpVal(s.hitPick); pureForm(true);
  { const cs = Array.isArray(s.cuts) && s.cuts.length ? s.cuts : [4, 2]; roundsSet(cs); } if ($('hrCutSel')) $('hrCutSel').value = s.fmt === 'rounds' ? cutKey(s.cutPct) || 'half' : 'std'; $('cFmt').onchange();
  const keep = LS('sbLobbySetup2'); LS('sbLobbySetup2', JSON.stringify({ ...(s.setup || {}), temp: 72, hum: s.w60 && s.setup && s.setup.hum != null ? s.setup.hum : WX_DEF[1], w60: 1 })); fillSetup(); LS('sbLobbySetup2', keep); put('cPitches', s.pitches || 8);
  $('cErr').textContent = 'Shown in the lobby as "OFFICIAL: ' + (s.name || '') + '".'; }
async function hrSlotSave(name, hitters, pitches, setup) {
  if (setup.dist || setup.lball) { $('cErr').textContent = 'An hourly derby can\'t be a one-round event. Pick another event type.'; return; }
  if (!name) { $('cErr').textContent = 'Give the slot a name.'; return; } if (badWords(name)) { $('cErr').textContent = 'Please keep rude words out of the name.'; return; }
  if (!hitters.length) { $('cErr').textContent = 'Tick at least one hitter.'; return; }
  const W = hrSlotW, i = hrSlotId, old = W.rows[i] || {};
  W.rows[i] = { ...old, name: name.replace(/^official:\s*/i, '').slice(0, 30), setup, hitters, pitches, fmt: fmtV(), size: fmtV() === 'compass' ? parseInt($('cSize').value) || 8 : null, cuts: cutsVal(), cutPct: fmtV() === 'rounds' && $('hrCutSel') ? cutVal($('hrCutSel').value) : null, hitPick: $('cHitPick').value, hl: 1, w60: 1 };
  hrSlotUI(false); show('mCreate', false); await hrSave(W); hrPage(); }
['cCancel', 'cCancelTop'].forEach(id => { const b = $(id); if (b) b.addEventListener('click', () => { if (hrSlotId != null) { hrSlotUI(false); hrPage(); } }); });

/* DW 12-20: "just run it automatically if a mod doesn't click takeover. We don't want a random person running it."
   Without a server, the browser of one player in the event still moves the hourly derby along in the background (start, rounds, hit-offs),
   but that player gets no host buttons (start, end round, edit, delete, kick/mute) and the event shows "Host: Automatic".
   The owner and moderators use "Take over hosting (moderator)" and then run it with the normal host buttons. */
const autoEv = () => !!(cur && cur.ev && (cur.ev.hourly || (((cur.data || {}).config || {}).autoHost)));   /* DW 12-21: hourly, or a running event a player took over */
function hrAutoHost() { try { return !!(cur && autoEv() && cur.ev.host === me.uid && !(((cur.data || {}).config || {}).modTook)); } catch (e) { return false; } }
__lbEvery(() => { const on = hrAutoHost(); document.documentElement.classList.toggle('hrAuto', on);
  if (!document.getElementById('hrAutoCss')) { const cs = document.createElement('style'); cs.id = 'hrAutoCss'; cs.textContent = 'html.hrAuto #hostBar,html.hrAuto #mResGo,html.hrAuto #evReopen,html.hrAuto .hostOnly,html.hrAuto #dAuto,html.hrAuto #dCancel{display:none!important}'; document.head.appendChild(cs); }
}, 1000);   /* moderators and the owner already get "Take over hosting (moderator)" (ownerTake) on every event page */

/* DW 12-20 (the 11 PM hourly never crowned a champion): "make sure the hourly's are moderated at all times and close out".
   A running hourly derby is moved along by its host's lobby. If that host's heartbeat is over a minute old, one lobby that is online takes over
   and opens the event page, so the rounds, hit-offs and the crowning (and the results / ratings save) still happen. Who: a moderator first,
   then a player in that event, then anyone in the lobby who isn't hitting; lowest id in that group, so only one lobby does it.
   (Database rule: anyone signed in may take over a RUNNING hourly event whose heartbeat is 45+ s old.) */
const HRK = { t: {}, busy: false };
/* the hidden frame that runs an hourly derby for a browser that isn't on its page. Closed when he opens the event himself, bats or practices (another lobby takes over),
   the host changes, or a minute after it ends (results and ratings are saved by then). */
const BGK = { eid: null, fr: null, at: 0, end: 0 };
function bgStop() { if (BGK.fr) try { BGK.fr.remove(); } catch (e) { } BGK.eid = BGK.fr = null; BGK.end = 0; }
function bgKeep(eid) { if (BG || playing || hrPrac || BGK.eid) return;
  const u = new URL(location.href); u.hash = ''; ['event', 'u'].forEach(k => u.searchParams.delete(k)); u.searchParams.set('bg', eid);
  const f = document.createElement('iframe'); f.id = 'bgKeep'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.style.display = 'none'; f.src = u.toString(); document.body.appendChild(f);
  BGK.eid = eid; BGK.fr = f; BGK.at = Date.now(); BGK.end = 0; }
__lbEvery(() => { if (!BGK.eid) return; const e = (lobbyEvents || {})[BGK.eid]; let done = false; try { done = !!BGK.fr.contentWindow.__bgDone; } catch (x) { }
  if (done || playing || hrPrac || !me || !me.uid || (cur && cur.eid === BGK.eid) || !e || (e.host !== me.uid && Date.now() - BGK.at > 10e3)) return bgStop();
  if (e.status === 'done' || e.status === 'closed') { BGK.end = BGK.end || Date.now(); if (Date.now() - BGK.end > 60e3) bgStop(); } }, 1000);
__lbEvery(async () => { if (BG || BGK.eid || HRK.busy || !me || !me.uid || !me.name || playing || hrPrac) return;
  const rn = Date.now() + (typeof srvOff === 'number' ? srvOff : 0);
  for (const [eid, e] of Object.entries(lobbyEvents || {})) { if (!e || !e.hourly || e.status !== 'running' || (cur && cur.eid === eid) || rn - (e.created || 0) > 6 * 3600e3) continue;
    if (HRK.t[eid] && Date.now() - HRK.t[eid] < 10e3) continue; HRK.t[eid] = Date.now(); HRK.busy = true;
    try { const hb = (await get(ref(db, 'eventData/' + eid + '/hb'))).val() || 0; if (hb && rn - hb < 60e3) continue;
      const rp = (await get(ref(db, 'eventData/' + eid + '/realPlayers')).catch(() => null))?.val() || (await get(ref(db, 'eventData/' + eid + '/players')).catch(() => null))?.val() || {};
      const ppl = Object.entries(await prAll()).filter(([u, p]) => p && !p.h && (u !== e.host || u === me.uid)), rank = ([u, p]) => MODS[ukey(p.name || '')] || /^dw$/i.test(p.name || '') ? 0 : rp[u] ? 1 : 2;
      ppl.sort((a, b) => rank(a) - rank(b) || (a[0] < b[0] ? -1 : 1)); { const i = ppl.findIndex(x => x[0] === me.uid); if (i < 0 || (hb && rn - hb - 60e3 < Math.min(120e3, i * 10e3))) continue; }   /* roundstuck: a sleeping first one is skipped */
      await update(ref(db, 'events/' + eid), { host: me.uid, hostName: me.name }); await set(ref(db, 'eventData/' + eid + '/hb'), serverTimestamp()).catch(() => { });
      /* DW 12-21: silent, nobody is shown as host */
      console.log('hourly keeper: took over', eid);
      bgKeep(eid);   /* bgkeep: in the background, his screen stays where it is */
    } catch (x) { console.warn('hourly keeper', eid, x && x.message); } finally { HRK.busy = false; } } }, 5000);

/* ---------- formats 2026-12-20 (DW): Daily Challenge ----------
   One park, wind and pitch set each day (Eastern), one shot per player, with a leaderboard that takes the top spot in the Leaders box.
   The day's setup is one of the hourly derby lines (same field, ball, pitcher, wind and weather), picked from the date, with DOUBLE its pitches.
   Everyone hits with the same Hitter of the Day (picked from that line's hitters) and gets the same pitches in the same order (setup.seed).
   daily/<yyyymmdd>/<uid> = {n, h, pts, hr, sw, long, hd, done, at}: written the moment the shot starts, so a reload can't give a second shot. */
const DC = { rows: null, at: 0, day: '', play: null, busy: false };
const dcDay = () => hrET(hrNow()).key.slice(0, 8);
const dcHash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const dcRng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* dc50 2026-12-30 (DW: "Daily Challenge should only use top 50 home run hitters"): from Dec 31 the hitter comes from the top 50 of HR_RANK (no Legends, no practice-only hitters), whatever the hourly line's own list says.
   Each name gets its own number for the day and the highest one hits, so a new hitter added to HR_RANK during the day almost never changes who it is. */
const dcDraw = (day, L) => L.map(n => [dcRng(dcHash('dch' + day + n))(), n]).sort((a, b) => b[0] - a[0])[0][1];
function dcPlan(day) { day = day || dcDay(); let rows = []; try { rows = hrRows().map((r, h) => ({ r, h })).filter(x => x.r && x.h !== 21 && x.r.setup && x.r.setup.park); } catch (e) { }
  if (!rows.length) return null; const on = rows.filter(x => x.r.on), L = on.length ? on : rows, R = dcRng(dcHash('dc' + day)), x = L[Math.floor(R() * L.length)].r;
  const su = JSON.parse(JSON.stringify(x.setup)); delete su.outs; delete su.timed; delete su.cls; delete su.shift;
  { const mr = Math.random; Math.random = R; try { windRandom(su); } finally { Math.random = mr; } } su.chg = 0; delete su.shift;
  if (DOME(su.park)) Object.assign(su, { wind: 'pick', dir: 'calm', mph: 0, temp: 72, hum: 50 });
  if (String(day) >= '20261231') { su.temp = WX_DEF[0]; su.hum = x.w60 && !DOME(su.park) ? su.hum : WX_DEF[1]; }   /* def7260: from Dec 31, so everyone gets the same air in the Dec 30 challenge */
  su.seed = 1 + dcHash('seed' + day) % 2000000000; su.money = false; su.extra = false;
  const pool = (x.hitters || []).filter(n => !PRAC_ONLY.has(n)), t50 = String(day) >= '20261231' ? topOf(50)(HR_RANK.filter(n => !PRAC_ONLY.has(n))) : [], hitter = t50.length ? dcDraw(day, t50) : pool.length ? pool[Math.floor(R() * pool.length)] : 'Ryan Harvey';
  if (String(day) >= '20261224') Object.assign(su, nsCalm(su)); else su.__o = 1;   /* newswing: the Dec 23 challenge stays as it started for everyone */
  return { day, setup: su, hitter, pitches: 2 * ((x.pitches | 0) || 8) }; }
/* dclight 2026-12-26: every open lobby used to read everybody's shot (0.14 MB) once a minute, and every past day (1 MB) on each load. Now: the best 30 (ties are settled by the longest homer), every 3 minutes
   (kept on this device between page loads), and the past days added up in daily-past.json on our own server. Needs the database rule ".indexOn": "pts" on daily/<day>. */
const dcTop = async (day, N) => { const s = await get(query(ref(db, 'daily/' + day), orderByChild('pts'), limitToLast(N))), v = {}; s.forEach(x => { v[x.key] = x.val(); }); return v; };
function dcAvgLoad() { const day = dcDay(); if (DC.avgDay !== day) { DC.avgDay = day; DC.avgP = (async () => { try { const r = await fetch('daily-past.json?r=3&d=' + day + Math.floor(Date.now() / 6 / 3600e3)); if (r.ok) DC.avg = dcAvg(await r.json()); } catch (e) { } })(); } return DC.avgP; }   /* once a day, for the list and the badges */
async function dcLoad(force) { const day = dcDay(), age = Date.now() - DC.at; if (DC.day === day && age < (force ? 15e3 : 180e3)) { dcAllLoad(force); return; } if (DC.busy || !me || !me.uid) return; DC.busy = true;
  let c = null; try { c = JSON.parse(LS('sbDcTop') || 'null'); } catch (e) { }
  if (!force && c && c.day === day && Date.now() - c.at < 180e3) { DC.rows = c.rows; DC.day = day; DC.at = c.at; }
  else try { DC.rows = await dcTop(day, 30); DC.day = day; DC.at = Date.now(); LS('sbDcTop', JSON.stringify({ day, at: DC.at, rows: DC.rows })); } catch (e) { console.warn('daily list', e && e.message); DC.rows = DC.day === day && DC.rows || {}; DC.day = day; DC.at = Date.now(); }
  await dcAvgLoad(); dcAllLoad(force);
  DC.busy = false; if (lbLdK === 'daily') lbLdDraw(); }
/* DW 2026-12-28: "if someone ties in daily challenge they get credit for that position along with everyone else that tied": same points = same place (19 18 17 17 17 16 = 1 2 3 3 3 6).
   The longest homer only decides who is listed first. tools/leaders_past.mjs counts the averages the same way. */
const dcPl = rows => { rows.forEach((r, i) => { r.pl = i && (rows[i - 1].pts | 0) === (r.pts | 0) ? rows[i - 1].pl : i + 1; }); return rows; };
/* dcplace 2027-01-01 (DW had 13 and saw no place: "It should say what place you are in that day"): the list holds only the best 30, so a lower score needs everybody's points to be counted.
   Asked for only by a player who has taken today's shot and isn't among the 30, every 10 minutes at most, with the same question from everyone, so DW's server answers from its one copy. Only the points are kept. */
const dcMine = day => DC.mineDay === day && dcTook(DC.mine) ? DC.mine : null;
function dcPlace(day) { const m = dcMine(day); if (!m) return 0; const pt = m.pts | 0, above = L => 1 + L.filter(x => x > pt).length;
  const top = DC.day === day && DC.rows ? Object.entries(DC.rows).filter(([u, r]) => r && r.n && u !== me.uid).map(x => x[1].pts | 0) : null; if (top && (Object.keys(DC.rows).length < 30 || DC.rows[me.uid] || top.some(x => x <= pt))) return above(top);
  return DC.all && DC.all.day === day && DC.all.u === me.uid ? above(DC.all.p) : 0; }
async function dcAllLoad(force) { const day = dcDay(), m = dcMine(day); if (!m || DC.day !== day) return; const A = DC.all; DC.all = null; const near = dcPlace(day); DC.all = A; if (near) return;
  const ok = a => a && a.day === day && a.u === me.uid && Date.now() - a.at < (force ? 60e3 : 600e3); if (ok(DC.all)) return;
  try { const c = JSON.parse(LS('sbDcAll') || 'null'); if (ok(c)) { DC.all = c; return; } } catch (e) { }
  if (Date.now() - (DC.allTry || 0) < 60e3) return; DC.allTry = Date.now();
  try { const u = me.uid, v = await dcTop(day, 3000); DC.all = { day, u, at: Date.now(), p: Object.entries(v).filter(([k, r]) => r && r.n && k !== u).map(x => x[1].pts | 0) }; LS('sbDcAll', JSON.stringify(DC.all)); if (lbLdK === 'daily') lbLdDraw(); } catch (e) { console.warn('daily place', e && e.message); } }
const dcTh = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const DC_AVG_MIN = 5;   /* days played before a player shows in Best average finish (DW 2026-12-28: at least 5, was 3) */
function dcAvg(P) { return Object.entries(P.t || {}).map(([u, [n, sum, d]]) => ({ u, n, sum, d, avg: sum / d })).sort((a, b) => a.avg - b.avg || b.d - a.d); }   /* best average finishing place, past days only (DW 12-20) */
/* DW 2026-12-29: "this should show your average if you have 5 or more daily challenges": my average finish on my own line, from the past days already loaded (nothing extra is read) */
function dcMyAvg() { const m = (DC.avg || []).find(x => me && x.u === me.uid);
  return m && m.d >= DC_AVG_MIN ? ' · <span style="white-space:nowrap" title="Your average place in past Daily Challenges (1 = first), ' + m.d + ' days. Today counts after midnight Eastern.">average finish <b>' + m.avg.toFixed(1) + '</b></span>' : ''; }
function dcHtml() { const P = dcPlan(); if (!P) return '<div class="muted">Today\'s Daily Challenge shows here once the hourly derbies are set up.</div>';
  dcWatchMine(); const myRow = DC.mineDay === P.day && dcTook(DC.mine) ? { u: me.uid, n: me.name, ...DC.mine } : null;
  const rows = Object.entries(DC.day === P.day ? DC.rows || {} : {}).map(([u, r]) => ({ u, ...r })).filter(r => r.n && r.u !== me.uid); if (myRow) rows.push(myRow); const mine = myRow, open = dcOpen(P, mine);
  rows.sort((a, b) => (b.pts | 0) - (a.pts | 0) || (b.long | 0) - (a.long | 0) || (b.hr | 0) - (a.hr | 0)); dcPl(rows); const rk = dcPlace(P.day);
  const st = P.setup, park = parkName(st), wind = hrWindTxt(st);
  return '<div style="font-size:13px;color:#cfe6ff;margin-bottom:6px">' + esc(park) + ' · ' + esc(wind) + ' · <b>' + esc(dn(P.hitter)) + '</b>' + bh(P.hitter) + ' · ' + P.pitches + ' pitches · one shot</div>' +
    (mine ? '<div style="font-size:14px;margin-bottom:6px">' + cuN(me.uid, me.name || 'You') + ': <b style="color:var(--gold)">' + (mine.pts | 0) + (mine.done ? '' : ' so far') + '</b>' + ctS(mine, st) + ' (' + (mine.hr | 0) + ' HR)' + (rk ? ' · <b style="white-space:nowrap" title="Your place in today\'s Daily Challenge. Players with the same points share the same place.">' + dcTh(rk) + ' place today</b>' : '') + dcMyAvg() + '</div>' + (open ? '<button class="go pulseGo" id="dcGo" style="width:100%;margin-bottom:8px" title="Your shot was cut off. Pick it up where you left it.">⚾ Finish your daily shot (' + dcLeft(P, open) + ' left)</button>' : '')
      : !(DC.mineOk && DC.mineDay === P.day) ? '<div class="muted" style="margin-bottom:8px">Checking your shot…</div>' : '<button class="go pulseGo" id="dcGo" style="width:100%;margin-bottom:8px" title="Everyone gets the same field, wind, hitter and pitches today. One shot a day.">⚾ Take your daily shot</button>') +
    (rows.length ? rows.slice(0, 10).map(r => '<div class="lr"><i>' + r.pl + '</i><span>' + cuN(r.u, r.n) + '</span><b>' + (r.pts | 0) + (r.done ? '' : '…') + ctS(r, st) + '</b></div>').join('') : '<div class="muted">Nobody has taken today\'s shot yet.</div>') + dcAvgHtml(); }
function dcAvgHtml() { const L = DC.avg || [], q = L.filter(x => x.d >= DC_AVG_MIN), mine = L.find(x => me && x.u === me.uid);
  return '<div style="display:flex;align-items:center;gap:8px;margin:10px 0 4px"><div style="flex:1;font-weight:700;color:#cfe6ff;font-size:13px" title="Average place in past Daily Challenges (1 = first). Players with ' + DC_AVG_MIN + '+ days.">🎯 Best average finish in the Daily Challenge <small class="muted" style="font-weight:400">(' + DC_AVG_MIN + ' or more days)</small></div>' +
    (q.length ? '<button id="dcTop" style="flex:none;font-size:12px;padding:3px 9px" title="See the top 100 average finishes in the Daily Challenge">Top 100</button>' : '') + '</div>' +
    (q.length ? q.slice(0, 10).map((x, i) => '<div class="lr"><i>' + (i + 1) + '</i><span>' + cuN(x.u, x.n) + ' <small class="muted">(' + x.d + ' days)</small></span><b>' + x.avg.toFixed(1) + '</b></div>').join('') : '<div class="muted">Shows once players have ' + DC_AVG_MIN + ' days in.</div>') +
    (mine ? '<div class="muted" style="font-size:12px">You: ' + mine.avg.toFixed(1) + ' average over ' + mine.d + ' day' + (mine.d === 1 ? '' : 's') + (mine.d < DC_AVG_MIN ? ' (' + DC_AVG_MIN + ' days to get on the list)' : '') + '</div>' : ''); }
/* yourswings 2026-12-24 (DW: "add just one button next to how to. Your Swings"): the last Daily Challenge, derby and Hit Now, every swing with its exact ms (js/swing-list.js).
   All three are kept on the device they were hit on. The Daily Challenge is also saved once, when the shot ends, to users/<uid>/timing/dcSw = {day, s, at}, so it shows on his other devices
   (not in daily/, which every lobby reads). Nothing is read or worked out until the button is clicked. */
function dcSwSave(day, s) { try { if (!s) { const o = window.__swList.last(me && me.uid).daily; s = o && o.k === 'daily/' + day ? o.s : ''; } if (!s || !me || !me.uid) return; update(ref(db, 'users/' + me.uid + '/timing'), { dcSw: { day: String(day), s, at: Date.now() } }).catch(() => { }); } catch (e) { } }
let swTab = '', swR = {};
function swDraw() { const m = $('mSwings'), T = [['daily', 'Daily Challenge'], ['derby', 'Last derby'], ['hit', 'Hit Now']], o = swR[swTab], dt = (t, x) => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', ...x });
  const when = !o ? '' : swTab === 'daily' ? dt(Date.UTC(+o.k.slice(6, 10), +o.k.slice(10, 12) - 1, +o.k.slice(12, 14)), { timeZone: 'UTC' }) : [swTab === 'derby' ? o.n : '', o.at ? dt(o.at, { hour: 'numeric', minute: '2-digit' }) : ''].filter(Boolean).join(' · ');
  m.querySelector('#swTabs').innerHTML = T.map(([k, n]) => '<button data-sw="' + k + '" style="flex:1' + (k === swTab ? ';border-color:var(--gold);color:var(--gold)' : '') + '" title="Your swings in your latest ' + (k === 'daily' ? 'Daily Challenge' : k === 'derby' ? 'online derby' : 'Hit Now') + '">' + n + '</button>').join('');
  m.querySelector('#swBody').innerHTML = o ? (when ? '<div class="muted" style="margin-bottom:4px">' + esc(when) + '</div>' : '') + window.__swList.html(o.s)
    : '<div class="muted" style="padding:14px 2px;line-height:1.5">No swings here yet. ' + (swTab === 'daily' ? 'Take today\'s Daily Challenge shot and they will show here.' : 'Your next ' + (swTab === 'derby' ? 'derby' : 'Hit Now') + ' on this device will show here.') + (swTab === 'hit' ? ' Perfect Swing is not included.' : '') + '</div>';
  m.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => { swTab = b.dataset.sw; swDraw(); }); }
async function swOpen() { if (!window.__swList) return; let m = $('mSwings');
  if (!m) { m = document.createElement('div'); m.id = 'mSwings'; m.className = 'modal hide'; document.body.appendChild(m);
    m.innerHTML = '<div class="card" style="max-width:560px;background:#0d1622"><div style="display:flex;align-items:center;gap:10px"><h2 class="cond" style="font-size:22px;flex:1">Your Swings</h2><button id="swX" title="Close">Close</button></div><div id="swTabs" style="display:flex;gap:6px;margin:8px 0"></div><div id="swBody"></div></div>'; $('swX').onclick = () => show('mSwings', false); }
  swR = window.__swList.last(me && me.uid); const best = () => { swTab = ['daily', 'derby', 'hit'].filter(k => swR[k]).sort((a, b) => swR[b].at - swR[a].at)[0] || 'daily'; }; best(); const first = swTab; swDraw(); show('mSwings');
  if (me && me.uid) try { const v = (await get(ref(db, 'users/' + me.uid + '/timing/dcSw'))).val(), o = swR.daily; if (v && v.s && /^\d{8}$/.test(v.day) && (!o || +v.day > +o.k.slice(6))) { swR.daily = { k: 'daily/' + v.day, at: v.at || 0, s: v.s }; if (swTab === first) best(); swDraw(); } } catch (e) { } }
{ const b = $('mySw'); if (b) b.onclick = swOpen; }
/* waitbp 2026-12-31 (DW): batting practice in a small window while waiting (waitbp.js). Moderators on computers only until DW opens it to everyone: BP_ALL = true. */
const BP_ALL = false;
const bpCan = () => { if (window.__lbMob || BG || !cur || !cur.data || !me || !me.uid || playing || hrPrac || rulesErr || !(BP_ALL || amMod()) || LS('sbXLite') === '1') return false;   /* not with Extra Light graphics: a second game is too much there */
  const d = cur.data, ev = cur.ev || {}; if (!/^(open|running)$/.test(ev.status || '') || ['bp', 'psb'].includes((d.config || {}).kind) || !(d.config || {}).setup || !(d.realPlayers || d.players || {})[me.uid]) return false;
  if (d.draft && d.draft.order && !d.draft.done) return false;   /* the draft clock is running */
  return !oweTurn() && !ehTurn(d, d.state || {}); };
const bpHitter = () => { const d = cur.data, e = myEntries(d).find(x => (d.assign || {})[x]); return e ? d.assign[e] : ((d.config || {}).setup || {}).pure ? pureNm(me.name) : LS('sbPracHitter') || 'Ryan Harvey'; };
/* the event's own setup, with random pitches and plain scoring. applySetup writes this browser's settings, and the game waiting for his next turn reads them, so everything is put back in the same moment */
function bpSeed() { const keys = [...new Set([...GAMEKEYS, 'sbSwU'])], was = keys.map(k => LS(k)), SS = ['sbTurnSet', 'sbHomeWind'], ss = SS.map(k => sessionStorage.getItem(k)), o = {};
  try { applySetup({ ...cur.data.config.setup, same: false, money: false, extra: false, bonus: false, outs: 0, timed: 0, seed: 0, dist: 0, lball: 0, music: false, crowd: false }, (cur.data.state || {}).round); GAMEKEYS.forEach(k => { o[k] = LS(k) ?? null; }); const w = sessionStorage.getItem('sbHomeWind'); o.__ss = { sbTurnSet: null, ...(w ? { sbHomeWind: w } : {}) }; }
  finally { keys.forEach((k, i) => LS(k, was[i] ?? null)); SS.forEach((k, i) => { if (ss[i] == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, ss[i]); }); }
  for (const k of ['sbDerbyState', 'sbDerbySave1', 'sbDbMac', 'sbDbSet', 'sbDbSeed', 'sbDerbyTarget', 'sbFinal', 'sbTurnB', 'sbTurnC', 'sbTurnG', 'sbTurnL', 'sbLobbyRound', 'sbLobbyKeep', 'sbLayout', 'sbTrail', 'sbPitchMark', 'sbPitchCall', 'sbSwQ']) o[k] = null;
  return Object.assign(o, { sbGameType: 'derby', sbDerbyPlayers: JSON.stringify([bpHitter()]), sbDerbyCut2: '0', sbDerbyCutF: '0', sbDbN: '999' }); }
function bpBtn() { let b = $('bpBtn'); const on = bpCan(); if (!b) { if (!on) return; b = document.createElement('button'); b.id = 'bpBtn'; b.className = 'go'; b.style.cssText = 'font-size:16px;padding:6px 14px'; b.title = 'Batting practice in a small window until you are up. Nothing counts.'; b.onclick = () => { bpOpen() ? bpClose() : bpStart(); }; $('bdHead').appendChild(b); }
  const t = bpOpen() ? '✕ Close BP' : '⚾ Take BP while you wait'; if (b.textContent !== t) b.textContent = t; b.classList.toggle('hide', !on); }
bpInit({ LS, can: bpCan, seed: bpSeed, name: () => dn(bpHitter()), changed: bpBtn }); setInterval(() => { try { bpBtn(); } catch (e) { } }, 1000);
frInit({ uid: () => (me && me.uid && me.name && !BG && me.uid) || '', LS, esc, rowKeep, toast,
  read: async () => (await get(ref(db, 'friends/' + me.uid))).val() || '', write: t => set(ref(db, 'friends/' + me.uid), t),
  watch: (u, cb) => onValue(ref(db, 'presence/' + u), s => cb(s.val()), () => { }),
  find: async n => { const u = (await get(ref(db, 'usernames/' + (ukey(n) || '-')))).val(); return typeof u === 'string' ? { u, n: (await get(ref(db, 'users/' + u + '/name'))).val() || n } : null; },
  here: () => !cur && !playing && !hrPrac && !document.hidden && !$('vLobby').classList.contains('hide'), all: () => PR.fullOk ? PR.all : null,
  line: (u, n, p) => '<span class="cu' + (p ? ' frOn' : ' frOff') + '" data-u="' + esc(u) + '" data-n="' + esc(p ? p.name : n) + '"><i class="frDot" aria-hidden="true"></i>' + bdg(u) + esc(p ? p.name : n) + ' <i class="doing">' + (p ? esc(doingTxt(p)) : p === null ? 'not online' : '...') + '</i></span>',
  changed: () => { try { if (cur) drawEvOn(); else drawLobby(); } catch (e) { } } });
rosInit({ esc, dn, bh, teams: TEAMS, prac: PRAC_ONLY, show });
ptsInit({ show, turn: () => !!(playing || hrPrac), classes: clsTable, pure: pureEvOK, mine: () => [['Official', myR.off], ['Unofficial', myR.derby], ...(pureEvOK() ? [['Perfect Swing', myR.pure]] : [])].map(([k, x]) => ({ k, r: x && x.r != null ? +x.r : null, n: (x || {}).n | 0 })) });
favInit({ uid: () => (me && me.uid) || '', LS, esc, dn, bh, btns: hitBtns, show, all: () => [...new Set(TEAMS.flatMap(([, ns]) => ns))].filter(n => !PRAC_ONLY.has(n)),
  read: async u => (await get(ref(db, 'users/' + u + '/timing/fav'))).val() || '', write: t => { (myR.tm = myR.tm || {}).fav = t; return set(ref(db, 'users/' + me.uid + '/timing/fav'), t); }, acct: () => ((myR || {}).tm || {}).fav || '',
  changed: () => { if (cur && !playing) try { drawEvent(); } catch (e) { } } });
/* DW 12-23: "best average finish in the daily challenge and also have a top 100 button" */
function dcTopOpen() { const q = (DC.avg || []).filter(x => x.d >= DC_AVG_MIN), my = q.findIndex(x => me && x.u === me.uid);
  let m = $('mDcTop'); if (!m) { m = document.createElement('div'); m.id = 'mDcTop'; m.className = 'modal hide'; document.body.appendChild(m); }
  const row = (x, i) => '<tr class="' + (i === my ? 'me' : '') + '"><td>' + (i + 1) + '</td><td style="overflow-wrap:anywhere">' + cuN(x.u, x.n) + '</td><td class="n"><b>' + x.avg.toFixed(1) + '</b></td><td class="n muted" style="white-space:nowrap">' + x.d + ' days</td></tr>';
  m.innerHTML = '<div class="card" style="max-width:520px"><div style="display:flex;align-items:center;gap:10px"><h2 class="cond" style="font-size:22px;flex:1">🎯 Best average finish in the Daily Challenge (top 100)</h2><button id="dcTopX" title="Close">Close</button></div>' +
    '<div class="muted" style="font-size:12px;margin:4px 0 8px">Average place in past Daily Challenges (1 = first), for players with ' + DC_AVG_MIN + ' or more days. Tied players share the same place. Today counts after midnight Eastern.</div>' +
    '<div style="max-height:65vh;overflow:auto"><table><thead><tr><th></th><th>Player</th><th class="n">Average finish</th><th class="n">Played</th></tr></thead><tbody>' + q.slice(0, 100).map(row).join('') + (my >= 100 ? row(q[my], my) : '') + '</tbody></table></div></div>';
  $('dcTopX').onclick = () => show('mDcTop', false); show('mDcTop'); }
/* DW 2026-12-24: "I don't remember brodie saying I get 2" warm-ups: he now says it before the first one, as in the derbies (clip ph_warmups) */
const DC_WU = 'You get two warm-up swings before we start pitching.';
/* dcresume 2026-12-28 (spoono: "Anyone else have problems with the daily challenge backing you out mid derby?"): a shot that was cut off (page closed, phone ran out of memory, Close game)
   could not be opened again, about 1 in 8 every day. Now the button goes back into it with the pitches that are left. Only on the same device: its own count (sbTurnG, with the pitch that was
   in the air) must be at least the saved one, so leaving never gives a pitch back. dcHold keeps that count when another turn starts in between. */
function dcHold() { try { const g = LS('sbTurnG'), b = LS('sbTurnB'); if (g && b && /^daily\//.test(JSON.parse(g).k || '')) LS('sbDcG', JSON.stringify({ g, b })); } catch (e) { } }
function dcTg(k, h) { const tg = tgPrev(k, h); if (tg) return tg; try { const o = JSON.parse(LS('sbDcG') || 'null'); return o && tgPrev(k, h, o.g, o.b); } catch (e) { return null; } }
function dcOpen(P, m) { if (!P || !m || m.done || !((m.sw | 0) > 0 || (m.hr | 0) > 0)) return null; const k = 'daily/' + P.day + '/' + me.uid + '/d'; const tg = dcTg(k, P.hitter); return tg && (tg.p.sw | 0) >= (m.sw | 0) && (tg.p.hr | 0) >= (m.hr | 0) ? tg : null; }
const dcLeft = (P, tg) => Math.max(1, P.pitches - (tg.p.sw | 0));
async function dcGo() { if (playing || hrPrac || cur) { toast('Finish or leave what you are doing first, then take your Daily Challenge shot.'); return; }
  const P = dcPlan(); if (!P) return; const path = 'daily/' + P.day + '/' + me.uid; let fresh = false, wuSay = '', sw0 = 0;
  try { const ex = (await get(ref(db, path))).val();   /* DW 12-21: a shot that never got a pitch in (page reloaded while loading) can be started again */
    const go = dcOpen(P, ex);
    if (ex && !go && (ex.done || (ex.sw | 0) > 0 || (ex.hr | 0) > 0)) { toast(ex.done ? 'You already took today\'s Daily Challenge shot. A new one starts at midnight Eastern.' : 'You already started today\'s Daily Challenge shot. It can only be finished on the device you started it on.'); dcLoad(true); return; }
    if (go && (go.p.sw | 0) >= P.pitches) {   /* the pitch in the air when he left was his last one */
      await update(ref(db, path), { ...fitRow({ pts: go.p.pts | 0, hr: go.p.hr | 0, sw: go.p.sw | 0, long: go.p.long | 0, hd: Math.round(go.p.hd || 0), ...(go.p.ct ? { ct: go.p.ct | 0 } : {}) }), done: true }); toast('Your last pitch was already thrown, so your Daily Challenge shot is finished: ' + (go.p.pts | 0) + ' points.'); dcLoad(true); return; }
    fresh = !ex; if (!ex) await set(ref(db, path), { n: me.name, h: P.hitter, pts: 0, hr: 0, sw: 0, long: 0, hd: 0, done: false, at: serverTimestamp() }); }
  catch (e) { toast('Could not start the Daily Challenge' + (/permission/i.test(String(e)) ? ' (the new database rules are not published yet).' : '.')); return; }
  { const k = 'daily/' + P.day + '/' + me.uid + '/d', tg = fresh ? null : dcTg(k, P.hitter); if (tg) { delete tg.p.ord; sw0 = tg.p.sw | 0; }   /* dcreset 2026-12-23: no record = a new shot (or DW reset it): don't bring back the old shot's pitches from this browser */   /* turnguard: a reload during the first pitch doesn't give it back */
    if (!tg || !((tg.p.wu | 0) || (tg.p.sw | 0) || (tg.p.tkAll | 0))) wuSay = DC_WU;   /* not when he comes back to a shot whose warm-ups are used */
    LS('sbDcG', null); LS('sbTurnG', tg ? JSON.stringify({ k, h: P.hitter, p: tg.p, e: null }) : null);   /* dcresume: still there if he is cut off again before the next pitch */
    LS('sbTurnC', tg ? JSON.stringify({ k, p: tg.p }) : null); LS('sbTurnB', JSON.stringify({ k, b: null, n: P.pitches })); }
  if (!LS('sbLobbyKeep')) { const keep = {}; GAMEKEYS.forEach(k => keep[k] = LS(k)); LS('sbLobbyKeep', JSON.stringify(keep)); }
  applySetup({ ...P.setup, ann: P.setup.ann || 'brodie' }, null, String(P.day) >= '20261224'); LS('sbDbDist', null); LS('sbDbLong', null); LS('sbDbOuts', null); LS('sbDbTimed', null);
  LS('sbGameType', 'derby'); LS('sbDerbyPlayers', JSON.stringify([P.hitter])); LS('sbDerbyCut2', '0'); LS('sbDerbyCutF', '0'); LS('sbDbMac', null); LS('sbDerbyState', null); LS('sbDerbySave1', null); LS('sbDerbyTarget', null);
  /* DW 12-20: Brodie explains the Daily Challenge when you get in it. PCs: said while the game loads (it never holds the first pitch).
     Phones leave this page for the game, so the line is said first (at most 11 s), then the game opens. */
  if (sw0) toast('📅 Daily Challenge: back to your shot, ' + (P.pitches - sw0) + ' pitch' + (P.pitches - sw0 === 1 ? '' : 'es') + ' left.');   /* dcresume: no welcome line twice */
  else if (window.__lbMob) { try { toast('📅 Daily Challenge: loading your shot…'); await Promise.race([brPlay('lg_daily'), new Promise(r => setTimeout(r, 11000))]); } catch (e) { } }
  else { BRL.q = BRL.q.filter(k => k !== 'lg_daily'); BRL.q.unshift('lg_daily'); brPump(); }
  if (window.__lbMob) return phoneGo({ key: 'daily/' + P.day, daily: P.day, round: 'daily', slot: me.uid, hitter: P.hitter, left: P.pitches, pitches: P.pitches, name: me.name, intro: wuSay, sw0 }, P.pitches, 'Daily Challenge');
  DC.play = { path, N: P.pitches, last: '', maxSw: 0, best: null, done: false };
  hrPrac = true; $('play').classList.add('hrprac'); show('play');
  $('game').src = turnSnap('../index.html?home=0&mp=1&dbn=' + P.pitches + '&evname=' + encodeURIComponent('Daily Challenge') + (wuSay ? '&intro=' + encodeURIComponent(wuSay) : '') + '&v=' + Date.now().toString(36));
  setTimeout(() => { try { focusGame(); } catch (e) { } }, 1500); }
setInterval(() => { const D = DC.play; if (!D) return; if (!hrPrac) { DC.play = null; if (D.best && !D.done && (D.best.sw | 0) > 0) { /* dcresume: Close game leaves the shot open, he can finish it later today */ dcSwSave(D.path.split('/')[1], ''); } lbLdK = 'daily'; dcLoad(true); return; }
  let s = null; try { const w = $('game').contentWindow; if (w && w.__wuLive && w.__wuLive()) return; const Db = w && w.__DB; if (Db && Db.on && Db.st && Db.st.list && Db.st.list[0]) s = Db.st; } catch (e) { } if (!s) return;
  const p = s.list[0]; let row = fitRow({ pts: p.pts != null ? p.pts | 0 : p.hr | 0, hr: p.hr | 0, sw: p.sw | 0, long: p.long | 0, hd: Math.round(p.hd || 0), ph: phOf($('game').contentWindow), ...(p.ct ? { ct: p.ct | 0 } : {}) }); row.done = (!!s.over || row.sw >= D.N) && row.sw > 0;   /* batload 2026-12-23 (Debo'sChickenShack): backing out before the first pitch used to close the day's shot for good */
  if (row.sw < D.maxSw) return; D.maxSw = row.sw; D.best = row; const j = JSON.stringify(row); if (j === D.last || D.done) return; D.last = j;
  update(ref(db, D.path), row).catch(() => { });
  if (row.done) { D.done = true; let sl = ''; try { sl = $('game').contentWindow.__NSW.str(); } catch (e) { } dcSwSave(D.path.split('/')[1], sl); LS('sbDcSay', dcDay()); setTimeout(dcSayPlace, 1200); setTimeout(() => { if (DC.play === D) { try { $('closeGame').onclick(); } catch (e) { } } }, 7000); } }, 500);
/* DW 12-20: at the end of his shot Brodie says "You're in the lead!" or "Your score puts you in Nth place" (clips dc_lead, dc_place_2..20, dc_place_more).
   Phones finish on the game page: it leaves sbDcSay set, and the lobby says it when he comes back. */
async function dcSayPlace() { const day = LS('sbDcSay'); LS('sbDcSay', null); if (!day || day !== dcDay() || !me || !me.uid) return;
  try { const v = await dcTop(day, 40);
    const rows = Object.entries(v).map(([u, r]) => ({ u, ...r })).filter(r => r.n); rows.sort((a, b) => (b.pts | 0) - (a.pts | 0) || (b.long | 0) - (a.long | 0) || (b.hr | 0) - (a.hr | 0));
    const rk = (dcPl(rows).find(r => r.u === me.uid) || {}).pl || 0; const k = rk === 1 ? 'dc_lead' : rk && rk <= 20 ? 'dc_place_' + rk : 'dc_place_more';
    BRL.q = BRL.q.filter(x => !/^dc_/.test(x)); BRL.q.unshift(k); brPump(); try { if (lbLdK === 'daily') lbLdDraw(); } catch (e) { } } catch (e) { } }
setTimeout(() => { try { if (LS('sbDcSay')) dcSayPlace(); } catch (e) { } }, 6000);
/* the Leaders box: Daily Challenge tab first and on by default */
{ const tabs = $('lbLdTabs'); if (tabs && !tabs.querySelector('[data-k="daily"]')) { const b = document.createElement('button'); b.dataset.k = 'daily'; b.textContent = '📅 Daily Challenge'; b.title = 'Same field, wind, hitter and pitches for everyone today. One shot a day.'; tabs.prepend(b); b.onclick = () => { lbLdK = 'daily'; lbLdDraw(); dcLoad(true); }; }
  lbLdK = 'daily'; }
{ const _d = lbLdDraw; lbLdDraw = function () { if (lbLdK !== 'daily') return _d.apply(this, arguments); const box = $('lbLdRows'); if (!box) return; const h = dcHtml(); if (box.innerHTML !== h) box.innerHTML = h; box.classList.remove('muted');
    document.querySelectorAll('#lbLdTabs button').forEach(b => b.classList.toggle('on', b.dataset.k === lbLdK)); const g = $('dcGo'); if (g) g.onclick = dcGo; const t = $('dcTop'); if (t) t.onclick = dcTopOpen; }; }
__lbEvery(() => { if (lbLdK === 'daily' && !playing && !hrPrac && document.visibilityState === 'visible') { dcLoad(false); lbLdDraw(); } }, 5000);
/* DW 12-20: "If I click off of create event it should close": a click on the dark area around a pop-up closes it like its Cancel/Close button.
   Only when the press also started outside the window (dragging a slider out of it doesn't close). The results window (mRes) stays: it drives the next turn. */
(function () { const BK = { mCreate: 'cCancel', mHave: 'haveX', mWatch: 'mWatchX', mBp: 'bpX', mPrac: 'prCancel', mHow: 'howClose', mLg: 'mLgX', mPw: 'pwCancel', mDcTop: 'dcTopX', mSwings: 'swX', mFav: 'favX' }; let downOn = null;
  document.addEventListener('mousedown', e => { downOn = e.target; }, true);
  document.addEventListener('click', e => { const m = e.target; if (!m || !m.id || !BK[m.id] || downOn !== m || m.classList.contains('hide')) return; const b = $(BK[m.id]); if (b) b.click(); else show(m.id, false); }); })();

/* DW 12-20: "Daily Challenge will just be a button in the lobby that pulses if they have not taken today's challenge" */
/* DW 12-20 bug: the button pulsed after he had taken today's shot (the day's list only refreshed on the Daily tab, and not after a shot on another device).
   His own record is now watched live, the same record the click checks: daily/<day ET>/<uid>. */
const dcTook = m => !!(m && (m.done || (m.sw | 0) > 0 || (m.hr | 0) > 0));   /* DW 12-21: a shot that never got a pitch in (reload while loading) isn't taken yet */
function dcWatchMine() { try { if (!me || !me.uid) return; const day = dcDay(); if (DC.wKey === day + '/' + me.uid) return; if (DC.wOff) { try { DC.wOff(); } catch (e) { } }
  DC.wKey = day + '/' + me.uid; DC.mineOk = false; DC.mine = null; DC.mineDay = day;
  DC.wOff = onValue(ref(db, 'daily/' + day + '/' + me.uid), s => { DC.mine = s.val() || null; DC.mineDay = day; DC.mineOk = true; try { if (lbLdK === 'daily') lbLdDraw(); } catch (e) { } try { window.__dcSync && window.__dcSync(); } catch (e) { } }, () => { }); } catch (e) { } }
(function () { const b = $('dcBtn'); if (!b) return;
  b.onclick = () => { const P = dcPlan(), mine = P && DC.mineDay === P.day && dcTook(DC.mine) && DC.mine;
    if (mine && !dcOpen(P, mine)) { try { lbLdK = 'daily'; lbLdDraw(); const c = $('lbLdC'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { } toast((mine.done ? 'You already took today\'s shot: ' : 'Today\'s shot was started on another device: ') + (mine.pts | 0) + ' points. A new Daily Challenge starts at midnight Eastern.'); return; }
    dcGo(); };
  const sync = () => { const P = dcPlan(); b.style.display = P ? '' : 'none'; if (!P) return; dcWatchMine(); const loaded = DC.mineOk && DC.mineDay === P.day, open = loaded && dcOpen(P, DC.mine), took = !!(loaded && !open && dcTook(DC.mine));
    b.classList.toggle('dcPulse', !!loaded && !took); b.classList.toggle('dcDone', took); b.textContent = took ? '📅 DAILY CHALLENGE ✓' : open ? '📅 FINISH DAILY CHALLENGE' : '📅 DAILY CHALLENGE'; };
  window.__dcSync = sync; __lbEvery(sync, 2000); setTimeout(sync, 1500); })();

/* DW 12-21: "Can you make so just i (DW) can hover over a player username and see his full name and email?"
   Owner only: usersPrivate/<uid> is readable only by owners in the database rules, so nobody else can get it even from the page. */
(() => { const pv = {}, tip = document.createElement('div'); let curEl = null;
  tip.id = 'ownTip'; tip.style.cssText = 'position:fixed;z-index:99999;display:none;pointer-events:none;background:#111c;border:1px solid #6cb6ff;border-radius:6px;padding:5px 8px;color:#fff;font-size:13px;line-height:1.35;max-width:320px;box-shadow:0 2px 8px #0008';
  const put = (el, e) => { const v = pv[el.__ownU]; if (!v || curEl !== el) return; tip.innerHTML = v === 'none' ? '<i>No private info saved</i>' : '<b>' + esc(v.real || '(no real name)') + '</b><br>' + esc(v.email || '(no email)'); tip.style.display = 'block'; };
  const pos = e => { tip.style.left = Math.min(innerWidth - 330, e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 16) + 'px'; };
  document.addEventListener('mouseover', async e => { if (!amOwner || window.__phOn || playing) return; const el = e.target && e.target.closest && e.target.closest('[data-u],[data-n]'); if (!el) return; if (!tip.isConnected) document.body.appendChild(tip);
    curEl = el; pos(e); let u = el.getAttribute('data-u') || ''; if (!u) { const n = el.getAttribute('data-n') || ''; if (!n) return; try { u = (await get(ref(db, 'usernames/' + ukey(n)))).val() || ''; } catch (x) { } if (!u) return; }
    el.__ownU = u; if (pv[u]) return put(el, e);
    try { pv[u] = (await get(ref(db, 'usersPrivate/' + u))).val() || 'none'; } catch (x) { return; } put(el, e); }, true);
  document.addEventListener('mousemove', e => { if (!curEl) return; const el = e.target && e.target.closest && e.target.closest('[data-u],[data-n]'); if (!el) { curEl = null; tip.style.display = 'none'; } else pos(e); }, true);   /* the chat redraws its lines, so hide on moving off any name, not on mouseout */
  document.addEventListener('mouseleave', () => { curEl = null; tip.style.display = 'none'; });
})();

/* 12-21 (Bcourty28 via DW): "Is there a way to mute the crowd ... It makes it harder for those on mobile".
   A Crowd on/off button in the lobby's top bar, for this player on this device, phones included. It sets the game's own
   crowd volume (localStorage sbVol.crowd, the same one as the game's Crowd slider), so every turn after it uses it too. */
(function () {
  const rd = () => { try { return JSON.parse(localStorage.getItem('sbVol') || '{}') || {}; } catch (e) { return {}; } };
  const on = () => { const v = rd(); return v.crowd == null || +v.crowd > 0; };
  const draw = () => { const b = document.getElementById('crowdTgl'); if (!b) return; const o = on(); b.textContent = (o ? '🔊' : '🔇') + ' Crowd: ' + (o ? 'On' : 'Off'); b.setAttribute('aria-pressed', o ? 'true' : 'false'); };
  const flip = () => { const v = rd(), o = on();
    if (o) { v.crowdWas = v.crowd == null ? 1 : +v.crowd; v.crowd = 0; } else { v.crowd = +v.crowdWas > 0 ? +v.crowdWas : 1; delete v.crowdWas; }
    try { localStorage.setItem('sbVol', JSON.stringify(v)); } catch (e) { }
    try { const gw = document.getElementById('game') && document.getElementById('game').contentWindow; if (gw && gw.__VOL) { gw.__VOL.crowd = v.crowd; if (gw.__sndRefresh) gw.__sndRefresh(); } } catch (e) { }
    draw(); };
  const wire = () => { const b = document.getElementById('crowdTgl'); if (!b) return setTimeout(wire, 300); b.onclick = e => { flip(); e.currentTarget.blur(); }; draw(); };
  wire(); window.addEventListener('storage', e => { if (e.key === 'sbVol') draw(); });
})();

/* 12-21 (Bcourty28's suggestion, DW OK'd): "Sound & view" box, works on phones. Volume sliders write the game's own
   localStorage sbVol (same as the game's top-bar sliders, which phones don't show); ball trail (sbTrail) and camera
   (sbFollowCam) are what the game reads when a turn loads. Changes also reach a game that is open right now. */
(function () {
  const rd = () => { try { return JSON.parse(localStorage.getItem('sbVol') || '{}') || {}; } catch (e) { return {}; } };
  const DEF = { master: 0.5, music: 0, crowd: 1, ann: 1, fx: 1 };
  const val = (v, k) => { const x = +v[k]; return v[k] != null && isFinite(x) ? Math.max(0, Math.min(1, x)) : DEF[k]; };
  const gw = () => { try { const g = document.getElementById('game'); return g && g.contentWindow; } catch (e) { return null; } };
  const ROWS = [['master', '🔊 All sound'], ['ann', '🎙 Announcer (Brodie)'], ['crowd', '👥 Crowd'], ['music', '🎵 Music'], ['fx', '⚾ Bat and ball sounds']];
  function open() {
    let m = document.getElementById('mSnd');
    if (!m) { m = document.createElement('div'); m.id = 'mSnd'; m.className = 'modal hide'; document.body.appendChild(m);
      m.addEventListener('click', e => { if (e.target === m) m.classList.add('hide'); }); }
    const v = rd(), cam = (() => { try { return localStorage.getItem('sbFollowCam') || '0'; } catch (e) { return '0'; } })(),
      tr = (() => { try { return localStorage.getItem('sbTrail') === '1'; } catch (e) { return false; } })();
    m.innerHTML = '<div class="card" style="width:min(460px,100%)"><h2 class="cond" style="margin:0 0 8px">🎚 Sound &amp; view</h2>'
      + '<div class="muted" style="font-size:13px;margin-bottom:8px">Saved on this device for every turn. Works on phones too.</div>'
      + ROWS.map(([k, l]) => '<div style="display:flex;align-items:center;gap:10px;margin:8px 0"><label for="snd_' + k + '" style="flex:0 0 46%">' + l + '</label><input type="range" id="snd_' + k + '" data-k="' + k + '" min="0" max="100" step="5" value="' + Math.round(val(v, k) * 100) + '" style="flex:1"><span id="sndv_' + k + '" style="width:40px;text-align:right">' + Math.round(val(v, k) * 100) + '%</span></div>').join('')
      + '<h3 class="cond" style="margin:14px 0 4px">After you hit the ball</h3><div class="muted" style="font-size:12px;margin-bottom:6px">For computers, phones and iPads.</div>'
      + '<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="sndTrail" style="width:auto;flex:0 0 auto;margin:0"' + (tr ? ' checked' : '') + '><span style="flex:1">Ball trail (a line behind the ball in the field view)</span></label>'
      + '<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><label for="sndCam">Field camera on a hit</label><select id="sndCam"><option value="0">Stays home</option><option value="1">Follows the ball</option><option value="zoom">Zooms on the ball</option></select></div>'
      + '<div style="text-align:right;margin-top:12px"><button id="sndDone" class="go">Done</button></div></div>';
    m.querySelector('#sndCam').value = cam === '1' || cam === 'zoom' ? cam : '0';
    m.querySelectorAll('input[type=range]').forEach(r => r.oninput = () => { const k = r.dataset.k, x = (+r.value) / 100, v2 = rd(); v2[k] = x; if (k === 'crowd') delete v2.crowdWas;
      try { localStorage.setItem('sbVol', JSON.stringify(v2)); } catch (e) { } document.getElementById('sndv_' + k).textContent = r.value + '%';
      try { const w = gw(); if (w && w.__VOL) { w.__VOL[k] = x; if (w.__sndRefresh) w.__sndRefresh(); } } catch (e) { }
      const cb = document.getElementById('crowdTgl'); if (cb) { const on = rd().crowd == null || +rd().crowd > 0; cb.textContent = (on ? '🔊' : '🔇') + ' Crowd: ' + (on ? 'On' : 'Off'); } });
    m.querySelector('#sndTrail').onchange = e => { const on = e.target.checked; try { localStorage.setItem('sbTrail', on ? '1' : '0'); } catch (x) { }
      try { const w = gw(); if (w && w.FIELD3D && w.FIELD3D.setTrail) w.FIELD3D.setTrail(on); } catch (x) { } };
    m.querySelector('#sndCam').onchange = e => { try { localStorage.setItem('sbFollowCam', e.target.value); } catch (x) { } };
    m.querySelector('#sndDone').onclick = () => m.classList.add('hide');
    m.classList.remove('hide');
  }
  const wire = () => { const b = document.getElementById('sndBtn'); if (!b) return setTimeout(wire, 300); b.onclick = e => { open(); e.currentTarget.blur(); }; };
  wire(); window.__sndBox = open;
})();

/* DW 2026-12-30: Crowd, Sound & view and Brodie sit under one "Sounds" button on every device (phones only since 2026-12-29).
   Phones (Q1): name + ratings + Account + Sounds are one line right under the title; on anything wider #meRow is display:contents. */
(function () {
  const top = document.querySelector('#vLobby .top'), nm = $('meName'), ac = $('acctWrap'); if (!top || !nm || !ac) return;
  const Q1 = '(max-width:600px),(max-width:1000px) and (max-height:500px)';
  const row = document.createElement('div'); row.id = 'meRow'; nm.before(row);
  const parts = ['#crowdTgl', '#sndBtn', '.brCtl'].map(s => top.querySelector(s)).filter(Boolean);
  row.append(nm); if ($('myStats')) row.append($('myStats')); row.append(ac);
  const w = document.createElement('span'); w.id = 'sndsWrap'; w.innerHTML = '<button id="sndsBtn" title="Crowd, sound and view, and Brodie" aria-expanded="false">🔊 Sounds<span class="acAr"> ▾</span></button><div id="sndsMenu" class="hide"></div>'; row.append(w);
  const btn = $('sndsBtn'), menu = $('sndsMenu'), ab = $('acctBtn'); ab.innerHTML = '⚙ Account<span class="acAr"> ▾</span>'; menu.append(...parts);
  const open = o => { o = !!o; menu.classList.toggle('hide', !o); btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    menu.style.transform = ''; if (o) { const l = menu.getBoundingClientRect().left; if (l < 8) menu.style.transform = 'translateX(' + Math.ceil(8 - l) + 'px)'; } };   /* iPad held tall: the button can wrap to the left edge */
  btn.onclick = () => open(menu.classList.contains('hide'));
  menu.addEventListener('click', e => { if (e.target.closest('#sndBtn,.brTourB')) open(false); });
  document.addEventListener('click', e => { if (!w.contains(e.target)) open(false); }, true);
  const st = document.createElement('style'); st.textContent = '#meRow{display:contents}#sndsWrap{position:relative}#vLobby .ttl .cond{white-space:nowrap}#lobbyExit.exS{font-size:12px!important;line-height:1.2;letter-spacing:0;padding:5px 8px!important;margin-left:10px;vertical-align:middle}'
    + '#sndsMenu{position:absolute;right:0;top:calc(100% + 6px);z-index:70;background:#0f1722;border:1px solid var(--line);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;box-sizing:border-box;box-shadow:0 10px 30px rgba(0,0,0,.6)}#sndsMenu.hide{display:none}#sndsMenu > button{text-align:left}#sndsMenu .brCtl{margin:0;padding:8px 10px}#sndsMenu .brCtl button{padding:6px 9px}'
    + '@media ' + Q1 + '{#vLobby .top{position:relative;gap:10px}#vLobby .top .ttl{flex:1 0 100%!important}#vLobby .top h1{font-size:min(38px,7.3vw)}#vLobby .top .ttl .cond{display:none}'   /* DW: no "Home Run Derby Lobby" line on phones; Exit lobby sits beside the title */
    + '#meRow{display:flex;flex:0 1 auto;max-width:100%;min-width:0;align-items:stretch;gap:6px;position:relative}#meRow button{white-space:nowrap}'
    + '#meRow #meName{flex:0 0 auto;max-width:36%;box-sizing:border-box;font-size:14px;line-height:1.1;padding:4px 8px;display:flex;align-items:center;overflow:hidden;overflow-wrap:anywhere}#meRow #meName.lng{font-size:11.5px;letter-spacing:0}'
    + '#meRow #meName + #myStats{flex:0 1 auto;min-width:0;margin-left:-6px!important;font-size:12px;line-height:1.15;padding:3px 7px!important;white-space:normal}#meRow:has(.lng){gap:4px}#meRow #meName:has(+ .lng){max-width:21%;padding:4px 5px;font-size:10.5px}#meRow #meName + #myStats.lng{flex:none;width:min-content;font-size:10.5px;padding:3px 5px!important}'
    + '#acctWrap,#sndsWrap{position:static!important}#acctWrap,#sndsWrap{display:flex;flex:none}#acctBtn,#sndsBtn{font-size:13px;padding:9px 7px}.acAr{display:none}'
    + '#sndsMenu{max-width:100%}'
    + '#vLobby #lobbyExit{position:absolute;right:0;top:calc(min(38px,7.3vw)*.525 - 15px);font-size:12px;padding:6px 9px}}';
  document.head.appendChild(st); window.__sndsMenu = open;
  /* laptops and iPads: Exit lobby would wrap to a line of its own, so there it stands beside "Home Run Derby Lobby" */
  const mid = matchMedia('(min-width:601px) and (max-width:1535px) and (min-height:501px)'), sub = top.querySelector('.ttl .cond');
  const exitAt = () => { const x = $('lobbyExit'); if (!x || !sub) return; x.classList.toggle('exS', mid.matches); if (mid.matches) sub.append(x); else if (x.parentElement === sub) top.append(x); };
  exitAt(); mid.addEventListener('change', exitAt);
})();

/* DW 12-21: "The event chat and the regular chat should always be scrolled down to the most recent message unless the person scrolled up."
   Each chat box remembers whether the player is at the bottom (a scroll he makes up turns it off, scrolling back down turns it on).
   While it is on, the box is kept at the newest line: after every redraw, when the box first shows (phone tabs, back from an event),
   and when its size changes. */
function chatStick(el) { if (!el) return; if (el.__stick === undefined) el.__stick = true; if (el.__stick && el.clientHeight > 0) { const want = el.scrollHeight - el.clientHeight; if (want - el.scrollTop > 1) { el.__auto = true; el.scrollTop = want; } } }
(function () {
  const wire = () => { ['chat', 'lChat'].forEach(id => { const el = document.getElementById(id); if (!el || el.__stW) return; el.__stW = 1; if (el.__stick === undefined) el.__stick = true;
      el.addEventListener('scroll', () => { if (el.__auto) { el.__auto = false; return; } if (el.clientHeight > 0) el.__stick = el.scrollHeight - el.scrollTop - el.clientHeight < 40; }, { passive: true });
      try { new ResizeObserver(() => chatStick(el)).observe(el); } catch (e) { } }); };
  wire(); setTimeout(wire, 1500);
  setInterval(() => { ['chat', 'lChat'].forEach(id => { const el = document.getElementById(id); if (el && el.__stick && el.clientHeight > 0 && el.scrollHeight - el.scrollTop - el.clientHeight > 2) chatStick(el); }); }, 400);
})();

/* chatkeep, DW 2026-12-26: "on phone when i ever type in lobby chat it jumps me to the bottom where i can't see what i am typing".
   An iPhone zooms in on a box with letters under 16px (now 16px in index.html), and Safari does not hold the page still when the list of
   events or the cards above the chat get taller or shorter. So while a chat box is being typed in, on touch screens, it is kept in the part
   of the screen the keyboard leaves free. If the player scrolls away himself it stays where he put it until he types again. */
function chatTyping() { const a = document.activeElement; return !!a && (a.id === 'lChatIn' || a.id === 'chatIn') && touchDev(); }
/* ipadjump, flippinGeo 2026-12-29 (iPad): "screen is spasing out, jumping up and down. Continues even after closing keyboard". The old check
   moved the page 4 times a second for as long as the box was the active one, also when Safari put the page right back or gave old numbers
   after the keyboard closed (closing the keyboard on an iPad leaves the box active). Now the page is moved only while the keyboard is up, once
   for each real change on the page (or while typing), and never again for that tap if a move does not hold. */
(function () {
  let el = null, iv = 0, away = false, dead = false, seen = '', done = '', miss = 0, moves = [], fw = 0, fh = 0;
  const kbUp = () => { const V = window.visualViewport, w = Math.round(V ? V.width : innerWidth), h = V ? V.height : innerHeight;
    if (w !== fw) { fw = w; fh = 0; } fh = Math.max(fh, h, document.documentElement.clientHeight); return h < fh * .8; };
  const spot = () => { let y = 0, n = el; while (n) { y += n.offsetTop; n = n.offsetParent; } return y + '|' + Math.round((window.visualViewport ? visualViewport.height : innerHeight) / 20); };   /* where the box is on the page, whatever the scrolling is */
  const keep = typed => { if (!el || away || dead) return; const V = window.visualViewport; if (V && V.scale > 1.05) return;   /* he zoomed in himself */
    if (!kbUp()) { seen = done = ''; return; }
    const k = spot(), still = k === seen; seen = k; if (!typed && (!still || k === done)) return;   /* wait until the page stands still, then once per change */
    const r = el.getBoundingClientRect(), top = V ? V.offsetTop : 0, bot = top + (V ? V.height : innerHeight); if (!r.height) return;
    const d = r.bottom > bot - 10 ? r.bottom - bot + 10 : r.top < top + 10 ? r.top - top - 10 : 0, again = k === done; done = k; if (Math.abs(d) <= 1) { miss = 0; return; }
    const t = Date.now(); moves = moves.filter(x => t - x < 4000); if ((again && ++miss > 1) || moves.length >= 5) { dead = true; return; }
    moves.push(t); scrollBy(0, d); };
  const off = () => { el = null; clearInterval(iv); iv = 0; };
  document.addEventListener('focusin', e => { off(); kbUp(); if (!chatTyping()) return; el = e.target; away = dead = false; seen = done = ''; miss = 0; moves = []; iv = setInterval(keep, 250); });
  document.addEventListener('focusout', off);
  const mine = () => { away = true; miss = 0; }; document.addEventListener('touchmove', mine, { passive: true }); document.addEventListener('wheel', mine, { passive: true });
  document.addEventListener('input', e => { if (el && e.target === el) { away = false; keep(true); } });
  kbUp();
})();

/* ---------- newswing 2026-12-23 (DW): the banner about the new swing. Once per person, from NS_T on (local flag + users/<uid>/timing/nsSeen); a thin line at the top says it is coming before that. ---------- */
(function () {
  const css = document.createElement('style'); css.textContent = '#nsBan{position:fixed;inset:0;z-index:10000;background:rgba(4,9,15,.82);display:flex;align-items:center;justify-content:center;padding:12px}#nsBan>div{width:min(680px,100%);max-height:96vh;overflow:auto;background:linear-gradient(180deg,#14304d,#0c1826);border:3px solid #ffd13a;border-radius:14px;padding:16px 22px 18px;color:#fff;font-size:18px;line-height:1.38;box-shadow:0 12px 50px #000}#nsBan h2{margin:0 0 8px;color:#ffd13a;font-size:clamp(23px,4.6vw,34px);line-height:1.08;text-align:center}#nsBan .gw{color:#6dff8a;font-weight:900;font-size:clamp(28px,6.4vw,50px);line-height:1.05;text-align:center;text-transform:uppercase;letter-spacing:.01em}#nsBan p{margin:8px 0}#nsBan .k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}#nsBan .k div{background:#0a1420;border:1px solid #3b5f86;border-radius:9px;padding:8px 6px;text-align:center;line-height:1.2}#nsBan .k b{display:block;color:#6dff8a;font-size:20px}#nsBan button{display:block;margin:14px auto 0;font-size:20px;padding:11px 28px}@media(max-height:480px){#nsBan>div{font-size:14.5px;padding:8px 16px 10px;line-height:1.25}#nsBan h2{font-size:18px;margin-bottom:1px}#nsBan .gw{font-size:22px}#nsBan p{margin:3px 0}#nsBan .k{margin:3px 0}#nsBan .k div{padding:2px 4px}#nsBan .k b{font-size:16px}#nsBan button{margin-top:4px;font-size:15px;padding:5px 22px}}#nsSoon{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:90;max-width:94vw;background:#14304d;color:#fff;border:2px solid #ffd13a;border-radius:9px;padding:6px 16px;font-weight:700;font-size:15px;text-align:center}'; document.head.appendChild(css);
  let known = null, asked = '', el = null;
  const free = () => !!(me && me.uid && me.name) && !playing && !hrPrac && $('play').classList.contains('hide');
  function done() { LS('sbNsSeen', '1'); known = true; if (el) { el.remove(); el = null; } try { set(ref(db, 'users/' + me.uid + '/timing/nsSeen'), Date.now()).catch(() => { }); } catch (e) { } }
  function draw() { el = document.createElement('div'); el.id = 'nsBan'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div><h2>⚾ THE NEW SWING IS HERE</h2><div class="gw">Go with the pitch!</div><p>Home runs now depend on two things: <b>swinging on time</b> and <b>picking the right swing for the pitch</b>.</p>' +
      '<div class="k"><div>Inside strike<b>Pull Power (7)</b></div><div>Middle strike<b>Middle Power (8)</b></div><div>Outside strike<b>Push Power (9)</b></div></div>' +
      '<p><b>Lefties:</b> it is the other way around. Pull with <b>9</b> and push with <b>7</b>.</p>' +
      '<p><b>PERFECT TIMING:</b> the right swing within 5 ms is a home run when there is no wind, unless the heat or a very deep fence keeps it in.</p>' +
      '<p><b>Tip:</b> save your two takes for the tougher pitches: outside strikes (harder to time), flat strikes (harder to lift) and very high strikes.</p>' +
      '<p><b>No wind</b> in derbies for a while, so we can see how the new swing plays. An event that started before 4:30 PM Eastern finishes with the original swing.</p>' +
      '<p>Questions? Ask in the lobby chat.</p><button class="go" id="nsOk">Yes, I understand</button></div>';
    document.body.appendChild(el); $('nsOk').onclick = done; try { $('nsOk').focus(); } catch (e) { } }
  async function tick() {
    const soon = $('nsSoon'), wantSoon = !nsOn() && free() && !cur;
    if (wantSoon && !soon) { const b = document.createElement('div'); b.id = 'nsSoon'; b.textContent = '⚾ The swing changes today at 4:30 PM Eastern. GO WITH THE PITCH, and swing on time! No wind for a while.'; document.body.appendChild(b); } else if (!wantSoon && soon) soon.remove();
    if (!nsOn() || known) return; if (!free()) { if (el) { el.remove(); el = null; } return; } if (el) return;
    if (LS('sbNsSeen') === '1') { known = true; return; }
    if (asked !== me.uid) { const u = me.uid; let v = null; try { v = (await get(ref(db, 'users/' + u + '/timing/nsSeen'))).val(); } catch (e) { } asked = u; if (v) { LS('sbNsSeen', '1'); known = true; return; } if (!free() || el) return; }
    draw(); }
  setInterval(() => { tick().catch(() => { }); }, 1000);
  /* the wind boxes are locked on "no wind" while it is off (not for the hourly slots, which are kept for later) */
  /* windnote 2026-12-26 (DW): says so in words beside every wind choice that is off (a title is never seen on a phone). Hit Now's own Wind box keeps working and has no note */
  setInterval(() => { const l = document.querySelector('label[for=cWind]'); let n = $('cWindOff'); if (l && !n) { n = document.createElement('span'); n.id = 'cWindOff'; n.style.cssText = 'margin-left:7px;color:#ffd13a;font-weight:700;font-size:12px'; n.textContent = 'Temporarily turned off for testing'; l.appendChild(n); } if (n) n.classList.toggle('hide', !nsOn());
    if (!nsOn()) return; const ev = hrSlotId == null; for (const [id, v, on] of [['cWind', 'pick', ev], ['cDir', 'calm', ev], ['cMph', '0', ev], ['cChg', '0', ev]]) { const w = $(id); if (!w || (!w.offsetParent && !w.dataset.ns)) continue;
      if (!on) { if (w.dataset.ns) { w.disabled = false; delete w.dataset.ns; } continue; } if (w.value !== v) { w.value = v; if (w.onchange) w.onchange(); if (w.oninput) w.oninput(); } if (!w.disabled) { w.disabled = true; w.dataset.ns = '1'; w.title = 'No wind for now, while we see how the new swing plays.'; } } }, 400);
})();
/* liverelay 2026-12-28: DW sees which way the live data comes, next to the lobby number */
setInterval(() => { try { const L = window.__LR, v = $('lbVer'); if (!L || !L.on || !v || !amOwner) return; const t = L.last === 'server' ? ' · your server' : L.last ? ' · Firebase' : ''; if (v.dataset.lr !== t) { v.dataset.lr = t; v.textContent = v.textContent.replace(/ · (your server|Firebase)$/, '') + t; } } catch (e) { } }, 3000);
